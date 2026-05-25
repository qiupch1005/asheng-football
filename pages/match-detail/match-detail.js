// 对阵详情页逻辑
const { formatMatchTime, formatMatchStatus, isMatchLive } = require('../../utils/format');

Page({
  data: {
    matchId: '',
    match: {},
    liveEvents: [],
    isFollowed: false,
    hasAd: false,
  },

  onLoad(options) {
    const matchId = options.id || '1';
    this.setData({ matchId });
    this.loadMatchDetail();
  },

  onShow() {
    // 进行中比赛定时刷新
    if (this.data.match.isLive) {
      this.startLiveRefresh();
    }
  },

  onHide() {
    this.stopLiveRefresh();
  },

  onUnload() {
    this.stopLiveRefresh();
  },

  /**
   * 加载比赛详情
   */
  async loadMatchDetail() {
    try {
      // 后期接入云函数
      // const result = await callFunction('get-match-detail', { match_id: this.data.matchId });

      // 模拟数据
      const mock = {
        id: this.data.matchId,
        leagueName: '英超',
        homeName: '曼联',
        homeLogo: '',
        awayName: '利物浦',
        awayLogo: '',
        status: 0,
        statusText: '未开赛',
        statusClass: 'upcoming',
        homeScore: null,
        awayScore: null,
        matchTime: formatMatchTime(new Date(Date.now() + 3600000 * 3).toISOString(), 'full'),
        minute: 0,
        isLive: false,
      };
      this.setData({ match: mock });
    } catch (err) {
      console.error('加载详情失败:', err);
    }
  },

  /**
   * 进行中比赛定时刷新
   */
  startLiveRefresh() {
    this.liveTimer = setInterval(() => {
      this.loadMatchDetail();
      this.loadLiveEvents();
    }, 30000); // 每30秒刷新
  },

  stopLiveRefresh() {
    if (this.liveTimer) {
      clearInterval(this.liveTimer);
      this.liveTimer = null;
    }
  },

  /**
   * 加载实时事件
   */
  async loadLiveEvents() {
    // 后期接入云函数
    // const result = await callFunction('get-match-events', { match_id: this.data.matchId });
  },

  /**
   * 关注/取消关注
   */
  async toggleFollow() {
    if (this.data.isFollowed) {
      this.setData({ isFollowed: false });
      wx.showToast({ title: '已取消关注', icon: 'none' });
    } else {
      this.setData({ isFollowed: true });
      wx.showToast({ title: '已关注', icon: 'none' });
    }
    // 后期接入云函数
    // await callFunction('user-follow', {
    //   action: this.data.isFollowed ? 'add' : 'remove',
    //   target_type: 'match',
    //   target_id: this.data.matchId,
    // });
  },

  /**
   * 跳转各子页面
   */
  goTeamInfo(e) {
    const team = e.currentTarget.dataset.team;
    const teamId = team === 'home' ? 'home' : 'away';
    wx.navigateTo({
      url: `/pages/team-info/team-info?matchId=${this.data.matchId}&side=${teamId}`
    });
  },

  goPlayerInfo() {
    wx.navigateTo({
      url: `/pages/player-info/player-info?matchId=${this.data.matchId}`
    });
  },

  goStadium() {
    wx.navigateTo({
      url: `/pages/stadium/stadium?matchId=${this.data.matchId}`
    });
  },

  goH2H() {
    wx.navigateTo({
      url: `/pages/h2h/h2h?matchId=${this.data.matchId}`
    });
  },

  goStrength() {
    wx.navigateTo({
      url: `/pages/strength/strength?matchId=${this.data.matchId}`
    });
  },

  goAIPredict() {
    wx.navigateTo({
      url: `/pages/ai-predict/ai-predict?matchId=${this.data.matchId}`
    });
  },

  /**
   * 分享（微信自带）
   */
  onShareAppMessage() {
    return {
      title: `${this.data.match.homeName} vs ${this.data.match.awayName} - A胜球赛`,
      path: `/pages/match-detail/match-detail?id=${this.data.matchId}`,
    };
  },
});
