// 近期赛事列表页 - 前后5天赛程，支持 tab 分类和日期筛选
const { callServer } = require('../../utils/request');
const { formatMatchTime, formatMatchStatus, formatDateSmart } = require('../../utils/format');
const { getLeagueWeight, HOT_THRESHOLD, getLeagueKeywords, isValidMatchYear } = require('../../config/league-weights');
const { mapApiMatch } = require('../../utils/match');
const { cachedServerGet, formatAge, CACHE_TTL } = require('../../utils/cache');

/**
 * 本地时区日期格式化（避免 toISOString 的 UTC 偏移问题）
 */
function toLocalDateStr(date) {
  return date.getFullYear() + '-' + String(date.getMonth()+1).padStart(2,'0') + '-' + String(date.getDate()).padStart(2,'0');
}

Page({
  data: {
    leagueId: '',
    leagueName: '近期赛事',
    activeTab: 'upcoming',
    matches: [],
    allMatches: [],  // 全量数据（前后5天）
    selectedDate: '',
    selectedDateLabel: '全部',
    loading: false,
    refreshing: false,
    hasAd: false,
    errorMsg: '',
    seasonNotStarted: false, // 联赛未开赛标记
    noDataInRange: false,    // 查询范围内暂无数据
    lastUpdateTime: '',      // 上次更新时间
  },

  onLoad(options) {
    const leagueId = options.leagueId || '';
    const leagueName = options.leagueName ? decodeURIComponent(options.leagueName) : '近期赛事';
    // 本地时区日期计算（避免 toISOString 时区偏移）
    if (options.from && options.to) {
      this.from = options.from;
      this.to = options.to;
    } else {
      const now = new Date();
      const from = new Date(now.getTime() - 7 * 86400000);
      const to = new Date(now.getTime() + 7 * 86400000);
      this.from = from.getFullYear() + '-' + String(from.getMonth()+1).padStart(2,'0') + '-' + String(from.getDate()).padStart(2,'0');
      this.to = to.getFullYear() + '-' + String(to.getMonth()+1).padStart(2,'0') + '-' + String(to.getDate()).padStart(2,'0');
    }
    this.setData({ leagueId, leagueName, seasonNotStarted: false, noDataInRange: false });
    this.loadAllMatches();
  },

  /**
   * 切换 Tab（前端过滤，不重复请求API）
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;
    this.setData({ activeTab: tab });
    this.filterMatches();
  },

  /**
   * 拉取前后5天全量数据，带本地缓存
   */
  async loadAllMatches(forceRefresh = false) {
    this.setData({ loading: true, errorMsg: '' });
    try {
      const refreshParam = forceRefresh ? '&refresh=1' : '';
      const leagueParam = this.data.leagueId ? `&league_id=${this.data.leagueId}` : '';
      const url = `/api/football/fixtures?from=${this.from}&to=${this.to}${leagueParam}${refreshParam}`;
      console.log('[赛事列表] 请求:', url);

      // 使用缓存请求
      const cacheKey = 'matchlist_' + this.from + '_' + this.to + (this.data.leagueId ? '_' + this.data.leagueId : '');
      const { data: raw, fromCache } = await cachedServerGet(cacheKey, url, CACHE_TTL.fixtures, forceRefresh);
      console.log('[赛事列表] 数据来源:', fromCache ? '缓存' : '网络');

      const arr = Array.isArray(raw) ? raw : (raw?.data || []);
      console.log('[赛事列表] 解析条数:', arr.length);
      if (arr.length > 0) {
        console.log('[赛事列表] 第一条原始数据:', JSON.stringify(arr[0]).slice(0, 400));
      }
      let allMatches = arr.map(m => mapApiMatch(m)).filter(Boolean);

      const isLeagueQuery = !!this.data.leagueId;

      // 过滤过期脏数据：超过48小时前但状态仍是未开赛(status=0)的，直接扔掉
      const now = Date.now();
      const STALE_HOURS = 48;
      allMatches = allMatches.filter(m => {
        const isStale = (now - m.timestamp) > (STALE_HOURS * 3600000) && m.status === 0;
        if (isStale) console.log('[赛事列表] 过滤过期比赛:', m.leagueName, m.matchTime, 'status=', m.status);
        return !isStale;
      });

      // 过滤跨年份脏数据（API 经常返回去年/明年的数据）
      const beforeYearFilter = allMatches.length;
      allMatches = allMatches.filter(m => {
        const valid = isValidMatchYear(m.timestamp, 1);
        if (!valid) console.log('[赛事列表] 过滤跨年份数据:', m.leagueName, m.matchTime);
        return valid;
      });
      if (beforeYearFilter !== allMatches.length) {
        console.log('[赛事列表] 年份过滤前:', beforeYearFilter, '过滤后:', allMatches.length);
      }

      // 指定联赛：增加客户端按联赛名过滤（防止 API league_id 参数失效或 ID 映射错误）
      if (isLeagueQuery) {
        const expectedKeywords = getLeagueKeywords(this.data.leagueName);
        if (expectedKeywords.length > 0) {
          const beforeLeagueFilter = allMatches.length;
          allMatches = allMatches.filter(m => {
            const leagueName = (m.leagueName || '').toLowerCase();
            const matched = expectedKeywords.some(kw => leagueName.includes(kw.toLowerCase()));
            if (!matched) console.log('[赛事列表] 过滤非目标联赛:', m.leagueName, '(期望:', expectedKeywords.join('/'), ')');
            return matched;
          });
          if (beforeLeagueFilter !== allMatches.length) {
            console.log('[赛事列表] 联赛过滤前:', beforeLeagueFilter, '过滤后:', allMatches.length);
          }
        }
      }

      // 指定联赛查不到任何比赛 → 根据查询时间范围显示不同提示
      if (isLeagueQuery && allMatches.length === 0) {
        console.log('[赛事列表] 指定联赛范围内无比赛');
        const today = toLocalDateStr(new Date());
        const isQueryingFuture = this.to > today;
        this.setData({
          allMatches: [],
          matches: [],
          loading: false,
          seasonNotStarted: isQueryingFuture,
          noDataInRange: !isQueryingFuture,
        });
        return;
      }

      // 第一步：筛选热门联赛（权重 > 5），但如果是从分类页进来（指定了leagueId），不过滤
      let hotMatches = this.data.leagueId
        ? allMatches
        : allMatches.filter(m => (m.leagueWeight || 0) > HOT_THRESHOLD);

      // 兜底：如果5天跨度内没有热门赛事，按权重从高到低取10场
      if (hotMatches.length === 0 && allMatches.length > 0) {
        console.log('[赛事列表] 5天无热门赛事，启用兜底逻辑');
        allMatches.sort((a, b) => (b.leagueWeight || 0) - (a.leagueWeight || 0));
        hotMatches = allMatches.slice(0, 10);
      }

      // 第二步：排序 - 进行中优先，未完赛按时间从近到远，已完赛按时间从远到近
      hotMatches.sort((a, b) => {
        if (a.isLive && !b.isLive) return -1;
        if (!a.isLive && b.isLive) return 1;
        const aFinished = a.status === 3;
        const bFinished = b.status === 3;
        if (!aFinished && bFinished) return -1;
        if (aFinished && !bFinished) return 1;
        if (!aFinished) {
          return (a.timestamp || 0) - (b.timestamp || 0);
        }
        return (b.timestamp || 0) - (a.timestamp || 0);
      });

      this.setData({
        allMatches: hotMatches,
        lastUpdateTime: fromCache ? '缓存数据' : '刚刚更新',
      });
      this.filterMatches();
    } catch (err) {
      console.warn('[赛事列表] 加载失败:', err.message);
      const isLeagueQuery = !!this.data.leagueId;
      if (isLeagueQuery) {
        // 指定联赛查询失败：区分 API 错误 vs 无数据
        const isApiError = err.message && (err.message.includes('API-FOOTBALL') || err.message.includes('HTTP') || err.message.includes('超时'));
        if (isApiError) {
          this.setData({ loading: false, seasonNotStarted: false, noDataInRange: false, errorMsg: '数据源暂时不可用' });
        } else {
          this.setData({ loading: false, seasonNotStarted: true, noDataInRange: false, errorMsg: '' });
        }
      } else {
        this.setData({ loading: false, seasonNotStarted: false, noDataInRange: false, errorMsg: '加载失败，点击重试' });
      }
    }
  },

  /**
   * 根据 activeTab 和 selectedDate 从 allMatches 中过滤
   */
  filterMatches() {
    const { activeTab, allMatches, selectedDate } = this.data;
    let filtered = allMatches;

    // 按日期过滤（选了具体日期时）
    if (selectedDate) {
      filtered = filtered.filter(m => {
        const dateStr = toLocalDateStr(new Date(m.timestamp));
        return dateStr === selectedDate;
      });
    }

    // 按 tab 过滤
    if (activeTab === 'upcoming') {
      filtered = filtered.filter(m => !m.isLive && m.status !== 3);
    } else if (activeTab === 'live') {
      filtered = filtered.filter(m => m.isLive);
    } else if (activeTab === 'finished') {
      filtered = filtered.filter(m => m.status === 3);
    }

    this.setData({ matches: filtered, loading: false });
  },

  /**
   * 下拉刷新（绕过缓存，重新拉API）
   */
  onPullDownRefresh() {
    this.setData({ refreshing: true, selectedDate: '', selectedDateLabel: '全部' });
    this.loadAllMatches(true).then(() => {
      this.setData({ refreshing: false });
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 日期选择
   */
  showDatePicker() {
    const { selectedDate } = this.data;
    const now = new Date();
    const fromDate = new Date(this.from);
    const toDate = new Date(this.to);

    // 生成日期列表（从 from 到 to）
    const dates = [];
    const cur = new Date(fromDate);
    while (cur <= toDate) {
      const d = toLocalDateStr(cur);
      const today = toLocalDateStr(now);
      const yesterday = toLocalDateStr(new Date(now.getTime() - 86400000));
      const label = d === today ? '今天' : (d === yesterday ? '昨天' : d.slice(5));
      dates.push({ date: d, label });
      cur.setDate(cur.getDate() + 1);
    }

    wx.showActionSheet({
      itemList: ['全部', ...dates.map(d => d.label)],
      success: (res) => {
        if (res.tapIndex === 0) {
          this.setData({ selectedDate: '', selectedDateLabel: '全部' });
        } else {
          const chosen = dates[res.tapIndex - 1];
          this.setData({ selectedDate: chosen.date, selectedDateLabel: chosen.label });
        }
        this.filterMatches();
      },
    });
  },

  /**
   * 跳转比赛详情
   */
  goMatchDetail(e) {
    const match = e.currentTarget.dataset.match;
    const app = getApp();
    app.globalData.matchCache = app.globalData.matchCache || {};
    app.globalData.matchCache[match.id] = match;
    wx.navigateTo({
      url: `/pages/match-detail/match-detail?id=${match.id}`
    });
  },

});
