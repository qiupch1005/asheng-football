// 首页逻辑
const { callFunction } = require('../../utils/request');
const { formatMatchTime, formatMatchStatus, isMatchLive, formatDateSmart } = require('../../utils/format');

Page({
  data: {
    hotMatches: [],
    moreMatches: [],
    searchKeyword: '',
    searchSuggestions: [],
    hasAd: {
      homeBottom: false,
    },
    adUnitId: {
      homeBottom: '',
    },
  },

  onLoad() {
    this.loadMatches();
    this.checkAdConfig();
  },

  onShow() {
    // 每次回到首页刷新数据
    this.loadMatches();
  },

  onPullDownRefresh() {
    this.loadMatches().then(() => {
      wx.stopPullDownRefresh();
    });
  },

  /**
   * 加载比赛数据
   */
  async loadMatches() {
    try {
      // 后期接入云函数
      // const result = await callFunction('get-matches', {
      //   date: 'today',
      //   status: 'all'
      // });

      // 开发期模拟数据
      const mockData = this.getMockMatches();
      const hot = mockData.slice(0, 2);
      const more = mockData.slice(2);

      this.setData({
        hotMatches: hot,
        moreMatches: more,
      });
    } catch (err) {
      console.error('加载比赛失败:', err);
    }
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
    wx.navigateTo({
      url: `/pages/match-detail/match-detail?id=${match.id}`
    });
  },

  /**
   * 跳转到全部比赛
   */
  goAllMatches() {
    wx.navigateTo({
      url: '/pages/match-list/match-list'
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

    // 从所有比赛中筛选匹配项
    const allMatches = [...this.data.hotMatches, ...this.data.moreMatches];
    const suggestions = allMatches
      .filter(m => {
        const text = (m.homeName + m.awayName + m.leagueName).toLowerCase();
        return text.includes(keyword.toLowerCase());
      })
      .sort((a, b) => {
        // 未开赛排前面，按时间从近到远
        if (a.status !== b.status) return a.status - b.status;
        return (a.timestamp || 0) - (b.timestamp || 0);
      })
      .slice(0, 6); // 最多显示6条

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

  /**
   * 模拟比赛数据（开发期使用，后期删除）
   */
  getMockMatches() {
    const leagues = [
      { id: 1, name: '英超', logo: '' },
      { id: 2, name: '西甲', logo: '' },
      { id: 3, name: '意甲', logo: '' },
      { id: 4, name: '法甲', logo: '' },
      { id: 5, name: '德甲', logo: '' },
      { id: 6, name: '欧冠', logo: '' },
    ];
    const teams = [
      { name: '曼联', logo: '' }, { name: '利物浦', logo: '' },
      { name: '曼城', logo: '' }, { name: '切尔西', logo: '' },
      { name: '巴萨', logo: '' }, { name: '皇马', logo: '' },
      { name: '拜仁', logo: '' }, { name: '多特', logo: '' },
      { name: '国米', logo: '' }, { name: 'AC米兰', logo: '' },
      { name: '巴黎', logo: '' }, { name: '马赛', logo: '' },
    ];
    const matches = [];
    const now = new Date();
    for (let i = 0; i < 10; i++) {
      const time = new Date(now.getTime() + (i - 3) * 3600000 * 2);
      const status = i < 2 ? 3 : (i === 3 ? 1 : 0);
      const home = teams[i * 2 % teams.length];
      const away = teams[(i * 2 + 1) % teams.length];
      const league = leagues[i % leagues.length];
      matches.push({
        id: i + 1,
        leagueId: league.id,
        leagueName: league.name,
        homeName: home.name,
        homeLogo: home.logo || '/static/icons/default-team.png',
        awayName: away.name,
        awayLogo: away.logo || '/static/icons/default-team.png',
        status: status,
        statusText: formatMatchStatus(status, status === 1 ? 65 : 0),
        statusClass: status === 1 ? 'live' : (status === 3 ? 'finished' : 'not-started'),
        homeScore: status >= 1 ? Math.floor(Math.random() * 4) : null,
        awayScore: status >= 1 ? Math.floor(Math.random() * 3) : null,
        matchTime: formatMatchTime(time.toISOString(), 'full'),
        timestamp: time.getTime(),
        minute: status === 1 ? Math.floor(Math.random() * 90 + 1) : 0,
        isLive: status === 1,
      });
    }
    return matches;
  },
});
