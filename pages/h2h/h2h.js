// pages/h2h/h2h.js
const format = require('../../utils/format');

Page({
  data: {
    matchId: '',
    homeTeam: '曼联',
    awayTeam: '利物浦',
    // 胜平负统计
    winCount: 4,
    drawCount: 3,
    loseCount: 3,
    winPercent: 40,
    drawPercent: 30,
    losePercent: 30,
    // 交锋记录
    h2hList: [
      { id: 'm1', date: '2025-12-20', homeTeam: '曼联', awayTeam: '利物浦', homeScore: 2, awayScore: 1, league: '英超第17轮', homeWin: true, awayWin: false },
      { id: 'm2', date: '2025-08-17', homeTeam: '利物浦', awayTeam: '曼联', homeScore: 1, awayScore: 1, league: '英超第1轮', homeWin: false, awayWin: false },
      { id: 'm3', date: '2025-04-07', homeTeam: '利物浦', awayTeam: '曼联', homeScore: 3, awayScore: 0, league: '英超第32轮', homeWin: true, awayWin: false },
      { id: 'm4', date: '2024-12-15', homeTeam: '曼联', awayTeam: '利物浦', homeScore: 0, awayScore: 0, league: '英超第16轮', homeWin: false, awayWin: false },
      { id: 'm5', date: '2024-08-20', homeTeam: '曼联', awayTeam: '利物浦', homeScore: 1, awayScore: 2, league: '英超第1轮', homeWin: false, awayWin: true },
      { id: 'm6', date: '2024-03-17', homeTeam: '利物浦', awayTeam: '曼联', homeScore: 2, awayScore: 2, league: '英超第30轮', homeWin: false, awayWin: false },
      { id: 'm7', date: '2023-12-12', homeTeam: '曼联', awayTeam: '利物浦', homeScore: 3, awayScore: 1, league: '英超第16轮', homeWin: true, awayWin: false },
      { id: 'm8', date: '2023-08-23', homeTeam: '利物浦', awayTeam: '曼联', homeScore: 1, awayScore: 0, league: '英超第2轮', homeWin: true, awayWin: false },
      { id: 'm9', date: '2023-03-05', homeTeam: '曼联', awayTeam: '利物浦', homeScore: 1, awayScore: 1, league: '英超第26轮', homeWin: false, awayWin: false },
      { id: 'm10', date: '2022-08-22', homeTeam: '曼联', awayTeam: '利物浦', homeScore: 2, awayScore: 3, league: '英超第3轮', homeWin: false, awayWin: true },
    ],
    // AI 总结
    aiSummary: '曼联在近期交锋中略占优势(4胜3平3负)，但在利物浦主场作战时近3场仅取得1平2负，主场优势明显弱于对手。历史交锋中双方进球数较多，有7场比赛双方均有进球，预示本场可能出现大球(>2.5球)。曼联近期主场对阵利物浦已连续2场不败，心理层面有所提升。',
  },

  onLoad(options) {
    if (options.matchId) {
      this.setData({ matchId: options.matchId });
      // 后期接入云函数：获取历史交锋数据
      // wx.cloud.callFunction({
      //   name: 'get-h2h',
      //   data: { matchId: options.matchId },
      //   success: (res) => { this.setData({ ... }); }
      // });
    }
  },

  onTapMatch(e) {
    const matchId = e.currentTarget.dataset.id;
    if (matchId) {
      wx.navigateTo({ url: `/pages/match-detail/match-detail?matchId=${matchId}` });
    }
  },

  onShareAppMessage() {
    return {
      title: `${this.data.homeTeam} vs ${this.data.awayTeam} - 历史交锋`,
      path: `/pages/h2h/h2h?matchId=${this.data.matchId}`,
    };
  },
});
