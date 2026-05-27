const { callServer, callFunction } = require('../../utils/request');
const { formatMatchTime, formatMatchStatus, isMatchLive, formatDateSmart } = require('../../utils/format');
const { getLeagueWeight, HOT_THRESHOLD, isValidMatchYear } = require('../../config/league-weights');
const { mapApiMatch } = require('../../utils/match');
const { cachedServerGet, formatAge, CACHE_TTL } = require('../../utils/cache');

Page({
  data: {
    hotMatches: [],
    recentFinished: [],  // 近期完赛
    moreMatches: [],
    searchKeyword: '',
    searchSuggestions: [],
    loading: false,
    lastUpdateTime: '',  // 上次数据更新时间
    fromCache: false,    // 是否来自缓存
    hasAd: {
      homeBottom: false,
    },
    adUnitId: {
      homeBottom: '',
    },
  },

  onLoad() {
    // 清除旧的 fixtures 缓存，避免空数据缓存干扰
    const { remove } = require('../../utils/cache');
    try {
      const keys = wx.getStorageInfoSync().keys || [];
      keys.forEach(k => {
        if (k.startsWith('home_fixtures_')) remove(k);
      });
      console.log('[首页] 已清除 fixtures 缓存');
    } catch (e) {}

    this.loadMatches();
    this.checkAdConfig();
  },

  onShow() {
    // 每次回到首页刷新数据
    this.loadMatches();
  },

  onPullDownRefresh() {
    this.loadMatches(true).then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 加载比赛数据（带本地缓存）
   * @param {boolean} forceRefresh - 是否强制刷新（下拉刷新时传 true）
   */
  async loadMatches(forceRefresh = false) {
    this.setData({ loading: true });
    try {
      // 前3天 + 后3天（首页只展示近期赛事，范围太大会导致数据量爆炸）
      const today = new Date();
      const from = new Date(today.getTime() - 3 * 86400000);
      const to = new Date(today.getTime() + 3 * 86400000);
      const fromStr = from.getFullYear() + '-' + String(from.getMonth()+1).padStart(2,'0') + '-' + String(from.getDate()).padStart(2,'0');
      const toStr = to.getFullYear() + '-' + String(to.getMonth()+1).padStart(2,'0') + '-' + String(to.getDate()).padStart(2,'0');

      // 使用缓存请求
      const cacheKey = 'home_fixtures_' + fromStr + '_' + toStr;
      const url = `/api/football/fixtures?from=${fromStr}&to=${toStr}${forceRefresh ? '&refresh=1' : ''}`;
      console.log('[首页] 请求:', url);
      const { data: raw, fromCache } = await cachedServerGet(cacheKey, url, CACHE_TTL.fixtures, forceRefresh);

      console.log('[首页] 数据来源:', fromCache ? '缓存' : '网络', '原始数据类型:', typeof raw, Array.isArray(raw) ? '数组长度:' + raw.length : '');
      if (raw && !Array.isArray(raw)) {
        console.log('[首页] 原始数据 keys:', Object.keys(raw));
      }

      const arr = Array.isArray(raw) ? raw : (raw?.data || []);
      console.log('[首页] 解析后数组长度:', arr.length);
      if (arr.length > 0) {
        console.log('[首页] 原始第一条:', JSON.stringify(arr[0]).slice(0, 300));
      }

      let allMatches = arr.map(m => mapApiMatch(m)).filter(Boolean);
      console.log('[首页] mapApiMatch 后:', allMatches.length);

      // 过滤过期脏数据：超过48小时前但状态仍是未开赛(status=0)的，直接扔掉
      const now = Date.now();
      const STALE_HOURS = 48;
      const beforeStale = allMatches.length;
      allMatches = allMatches.filter(m => {
        const isStale = (now - m.timestamp) > (STALE_HOURS * 3600000) && m.status === 0;
        if (isStale) console.log('[首页] 过滤过期比赛:', m.leagueName, m.matchTime, 'status=', m.status);
        return !isStale;
      });
      if (beforeStale !== allMatches.length) {
        console.log('[首页] 过期过滤前:', beforeStale, '过滤后:', allMatches.length);
      }

      // 过滤跨年份脏数据（API 经常返回去年/明年的数据）
      const beforeYearFilter = allMatches.length;
      allMatches = allMatches.filter(m => {
        const valid = isValidMatchYear(m.timestamp, 1);
        if (!valid) console.log('[首页] 过滤跨年份数据:', m.leagueName, m.matchTime, 'timestamp=', m.timestamp);
        return valid;
      });
      if (beforeYearFilter !== allMatches.length) {
        console.log('[首页] 年份过滤前:', beforeYearFilter, '过滤后:', allMatches.length);
      }

      console.log('[首页] 合并后比赛数:', allMatches.length);
      if (allMatches.length > 0) {
        console.log('[首页] 第一条数据:', JSON.stringify(allMatches[0]).slice(0, 300));
      }

      // 分离：未完赛 vs 已完赛
      const upcoming = allMatches.filter(m => m.status !== 3);
      const finished = allMatches.filter(m => m.status === 3);

      // 第一步：筛选热门联赛（权重 > 5）
      let hotMatches = upcoming.filter(m => (m.leagueWeight || 0) > HOT_THRESHOLD);

      // 兜底：没有热门赛事时，取时间最近的10场（不限联赛）
      if (hotMatches.length === 0 && upcoming.length > 0) {
        console.log('[首页] 无热门赛事，启用兜底逻辑：取最近10场');
        upcoming.sort((a, b) => Math.abs((a.timestamp || 0) - now) - Math.abs((b.timestamp || 0) - now));
        hotMatches = upcoming.slice(0, 10);
      }

      // 第二步：排序 - 进行中优先，同状态按时间最近
      hotMatches.sort((a, b) => {
        if (a.isLive && !b.isLive) return -1;
        if (!a.isLive && b.isLive) return 1;
        const distA = Math.abs((a.timestamp || 0) - now);
        const distB = Math.abs((b.timestamp || 0) - now);
        return distA - distB;
      });

      // 第三步：近期完赛 — 按时间从近到远，取最多8场
      finished.sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
      const recentFinished = finished.slice(0, 8);

      console.log('[首页] 热门赛事数:', hotMatches.length, '近期完赛数:', recentFinished.length);
      this.setData({
        hotMatches: hotMatches.slice(0, 2),
        recentFinished,
        loading: false,
        lastUpdateTime: fromCache ? '缓存数据' : '刚刚更新',
        fromCache: fromCache,
      });
      return;
    } catch (e) {
      console.warn('[首页] 实时数据加载失败:', e.message, e.stack);
      // 错误只记日志，不弹技术信息给用户
    }
    // 空数据或失败，显示空状态
    console.log('[首页] 无有效赛事数据');
    this.setData({
      hotMatches: [],
      recentFinished: [],
      loading: false,
    });
  },

  /**
   * 检查广告配置
   */
  checkAdConfig() {
    // 后期从云函数获取广告配置
    // const result = await callFunction('get-ad-config');
    // this.setData({ hasAd: result.hasAd, adUnitId: result.adUnitId });
  },

  /**
   * 跳转到分类页
   */
  goCategory(e) {
    const type = e.currentTarget.dataset.type;
    const nameMap = { football: '足球', basketball: '篮球', other: '其他球赛' };
    wx.navigateTo({
      url: `/pages/category/category?type=${type}&name=${nameMap[type]}`
    });
  },

  /**
   * 跳转到比赛详情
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

  /**
   * 跳转到全部比赛
   */
  goAllMatches() {
    const now = new Date();
    const from = new Date(now.getTime() - 14 * 86400000);
    const to = new Date(now.getTime() + 7 * 86400000);
    const fromStr = from.getFullYear() + '-' + String(from.getMonth()+1).padStart(2,'0') + '-' + String(from.getDate()).padStart(2,'0');
    const toStr = to.getFullYear() + '-' + String(to.getMonth()+1).padStart(2,'0') + '-' + String(to.getDate()).padStart(2,'0');
    wx.navigateTo({
      url: `/pages/match-list/match-list?from=${fromStr}&to=${toStr}`
    });
  },

  /**
   * 搜索输入（实时提示）
   */
  onSearchInput(e) {
    const keyword = e.detail.value.trim();
    this.setData({ searchKeyword: keyword });

    if (!keyword) {
      this.setData({ searchSuggestions: [] });
      return;
    }

    const allMatches = [...this.data.hotMatches, ...this.data.recentFinished, ...this.data.moreMatches];
    const suggestions = allMatches
      .filter(m => {
        const text = (m.homeName + m.awayName + m.leagueName).toLowerCase();
        return text.includes(keyword.toLowerCase());
      })
      .sort((a, b) => {
        if (a.status !== b.status) return a.status - b.status;
        return (a.timestamp || 0) - (b.timestamp || 0);
      })
      .slice(0, 6);

    this.setData({ searchSuggestions: suggestions });
  },

  /**
   * 清空搜索
   */
  clearSearch() {
    this.setData({
      searchKeyword: '',
      searchSuggestions: [],
    });
  },

  /**
   * 搜索确认
   */
  onSearchConfirm() {
    const { searchKeyword, searchSuggestions } = this.data;
    if (searchSuggestions.length > 0) {
      // 直接跳转到第一条匹配的比赛
      this.goMatchDetail({ currentTarget: { dataset: { match: searchSuggestions[0] } } });
    }
    this.setData({ searchSuggestions: [] });
  },

});
