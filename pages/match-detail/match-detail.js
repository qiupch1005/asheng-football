// 对阵详情页逻辑
const { callServer } = require('../../utils/request');
const { formatMatchTime, formatMatchStatus, isMatchLive } = require('../../utils/format');
const { getLeagueWeight } = require('../../config/league-weights');
const { mapApiMatch } = require('../../utils/match');

Page({
  data: {
    matchId: '',
    match: {},
    liveEvents: [],
    isFollowed: false,
    hasAd: false,
    loading: true,
    errorMsg: '',
  },

  onLoad(options) {
    const matchId = options.id || '';
    this.setData({ matchId });
    if (!matchId) {
      this.setData({ loading: false, errorMsg: '缺少比赛ID' });
      return;
    }
    // 先从 app 缓存读取（避免 API-FOOTBALL 单条查询 404）
    const app = getApp();
    const cached = app.globalData.matchCache?.[matchId];
    if (cached) {
      console.log('[比赛详情] 命中缓存:', cached.homeName, 'vs', cached.awayName);
      this.setData({ match: cached, loading: false });
      // 缓存命中也尝试刷新（静默），但用短超时
      this.loadMatchDetail(true);
    } else {
      this.loadMatchDetail();
    }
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
   * @param {boolean} silent - 静默刷新（不显示 loading）
   */
  async loadMatchDetail(silent = false) {
    if (!silent) this.setData({ loading: true, errorMsg: '' });
    try {
      const raw = await callServer(`/api/football/fixture/${this.data.matchId}`, null, 'GET');
      console.log('[比赛详情] 原始返回:', typeof raw, JSON.stringify(raw).slice(0, 400));

      if (raw && raw.error) {
        throw new Error(raw.error);
      }

      const m = raw?.data || raw;
      if (!m) {
        throw new Error('返回数据为空');
      }

      const match = mapApiMatch(m, this.data.matchId);
      // 更新缓存
      const app = getApp();
      app.globalData.matchCache = app.globalData.matchCache || {};
      app.globalData.matchCache[this.data.matchId] = match;
      this.setData({ match, loading: false });
    } catch (err) {
      console.error('[比赛详情] 加载失败:', err.message);
      // 静默刷新失败不显示错误（已经有缓存数据）
      if (!silent) {
        this.setData({ loading: false, errorMsg: '加载失败，点击重试' });
      }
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
