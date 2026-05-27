const app = getApp();

Page({
  data: {
    leagues: [],
    loading: true,
  },

  onLoad() {
    // 从全局联赛列表中筛选权重 0 的（非热门联赛）
    const allLeagues = app.globalData.allLeagues || [];
    const others = allLeagues.filter(l => l.weight === 0);
    this.setData({
      leagues: others,
      loading: false,
    });
    console.log('[其他联赛页] 总联赛:', allLeagues.length, '其他联赛:', others.length);
  },

  goMatchList(e) {
    const league = e.currentTarget.dataset.league;
    const now = new Date();
    const from = new Date(now.getTime() - 5 * 86400000);
    const to = new Date(now.getTime() + 5 * 86400000);
    const fromStr = from.getFullYear() + '-' + String(from.getMonth()+1).padStart(2,'0') + '-' + String(from.getDate()).padStart(2,'0');
    const toStr = to.getFullYear() + '-' + String(to.getMonth()+1).padStart(2,'0') + '-' + String(to.getDate()).padStart(2,'0');
    wx.navigateTo({
      url: `/pages/match-list/match-list?leagueId=${league.id}&leagueName=${encodeURIComponent(league.name)}&from=${fromStr}&to=${toStr}`
    });
  },
});
