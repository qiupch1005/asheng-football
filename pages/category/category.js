// 分类页逻辑
Page({
  data: {
    type: '',
    typeName: '',
    leagues: [],
    hasAd: false,
  },

  onLoad(options) {
    const typeMap = {
      football: '足球',
      basketball: '篮球',
      other: '其他球赛',
    };
    this.setData({
      type: options.type || 'football',
      typeName: options.name || typeMap[options.type] || '足球',
    });
    this.loadLeagues();
  },

  async loadLeagues() {
    // 后期接入云函数
    // const result = await callFunction('get-leagues', { type: this.data.type });

    // 模拟数据
    const leaguesMap = {
      football: [
        { id: 1, name: '英超', logo: '' },
        { id: 2, name: '西甲', logo: '' },
        { id: 3, name: '意甲', logo: '' },
        { id: 4, name: '法甲', logo: '' },
        { id: 5, name: '德甲', logo: '' },
        { id: 6, name: '欧冠', logo: '' },
        { id: 7, name: '欧联', logo: '' },
        { id: 8, name: '世界杯', logo: '' },
        { id: 9, name: '欧洲杯', logo: '' },
        { id: 10, name: '中超', logo: '' },
        { id: 11, name: '日职联', logo: '' },
        { id: 12, name: '韩职联', logo: '' },
      ],
      basketball: [
        { id: 101, name: 'NBA', logo: '' },
        { id: 102, name: 'CBA', logo: '' },
        { id: 103, name: '欧冠篮球', logo: '' },
        { id: 104, name: 'NBA季前赛', logo: '' },
      ],
      other: [
        { id: 201, name: '网球', logo: '' },
        { id: 202, name: '乒乓球', logo: '' },
        { id: 203, name: '排球', logo: '' },
      ],
    };
    this.setData({ leagues: leaguesMap[this.data.type] || [] });
  },

  goMatchList(e) {
    const league = e.currentTarget.dataset.league;
    wx.navigateTo({
      url: `/pages/match-list/match-list?leagueId=${league.id}&leagueName=${league.name}`
    });
  },
});
