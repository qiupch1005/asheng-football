// 比赛列表页逻辑
const { formatMatchTime, formatMatchStatus, formatDateSmart } = require('../../utils/format');

Page({
  data: {
    leagueId: '',
    leagueName: '',
    activeTab: 'upcoming',
    matches: [],
    selectedDate: '',
    selectedDateLabel: '今天',
    loading: false,
    refreshing: false,
    hasAd: false,
  },

  onLoad(options) {
    this.setData({
      leagueId: options.leagueId || '',
      leagueName: options.leagueName || '全部比赛',
    });
    const today = new Date().toISOString().split('T')[0];
    this.setData({ selectedDate: today });
    this.loadMatches();
  },

  /**
   * 切换 Tab
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.activeTab) return;
    this.setData({ activeTab: tab, matches: [] });
    this.loadMatches();
  },

  /**
   * 加载比赛列表
   */
  async loadMatches() {
    this.setData({ loading: true });
    try {
      // 后期接入云函数
      // const result = await callFunction('get-matches', {
      //   league_id: this.data.leagueId,
      //   date: this.data.selectedDate,
      //   status: this.data.activeTab,
      // });

      // 模拟数据
      const mock = this.getMockMatches();
      this.setData({ matches: mock, loading: false });
    } catch (err) {
      this.setData({ loading: false });
      console.error('加载比赛失败:', err);
    }
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({ refreshing: true });
    this.loadMatches().then(() => {
      this.setData({ refreshing: false });
    });
  },

  /**
   * 日期选择
   */
  showDatePicker() {
    // 后期实现日期选择器
    wx.showToast({ title: '日期选择（开发中）', icon: 'none' });
  },

  /**
   * 跳转比赛详情
   */
  goMatchDetail(e) {
    const match = e.currentTarget.dataset.match;
    wx.navigateTo({
      url: `/pages/match-detail/match-detail?id=${match.id}`
    });
  },

  getMockMatches() {
    const tab = this.data.activeTab;
    const teams = [
      { name: '曼联', logo: '' }, { name: '利物浦', logo: '' },
      { name: '曼城', logo: '' }, { name: '巴萨', logo: '' },
      { name: '皇马', logo: '' }, { name: '拜仁', logo: '' },
      { name: '国米', logo: '' }, { name: '巴黎', logo: '' },
    ];
    const statusMap = {
      upcoming: 0,
      live: 1,
      finished: 3,
    };
    const status = statusMap[tab];
    const count = tab === 'live' ? 3 : 5;
    const matches = [];
    for (let i = 0; i < count; i++) {
      const time = new Date(Date.now() + i * 7200000);
      matches.push({
        id: `${tab}-${i}`,
        leagueId: this.data.leagueId,
        leagueName: this.data.leagueName,
        homeName: teams[i * 2 % teams.length].name,
        homeLogo: '',
        awayName: teams[(i * 2 + 1) % teams.length].name,
        awayLogo: '',
        status: status,
        statusText: formatMatchStatus(status, 60 + i * 10),
        homeScore: status >= 1 ? Math.floor(Math.random() * 3) : null,
        awayScore: status >= 1 ? Math.floor(Math.random() * 3) : null,
        matchTime: formatMatchTime(time.toISOString(), 'full'),
        minute: status === 1 ? 60 + i * 10 : 0,
        isLive: status === 1,
      });
    }
    return matches;
  },
});
