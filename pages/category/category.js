// 分类页逻辑 - 精简版：只展示顶级赛事 + 热门联赛 + 其他联赛入口
const app = getApp();
const { cachedServerGet, CACHE_TTL } = require('../../utils/cache');
const { processLeaguesStrict, processLeaguesFull } = require('../../utils/league-filter');

Page({
  data: {
    type: '',
    typeName: '',
    loading: true,
    errorMsg: '',
    topLeagues: [],      // 权重 10
    hotLeagues: [],      // 权重 8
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
    this.setData({ loading: true, errorMsg: '' });
    try {
      if (this.data.type === 'basketball') {
        this.setData({
          topLeagues: [],
          hotLeagues: [{ id: 'nba', name: 'NBA', logo: '', country: '美国', weight: 8 }],
          loading: false,
        });
        return;
      }

      if (this.data.type === 'other') {
        this.setData({
          topLeagues: [],
          hotLeagues: [
            { id: 'tennis', name: '网球', logo: '', country: '国际', weight: 8 },
            { id: 'badminton', name: '羽毛球', logo: '', country: '国际', weight: 8 },
            { id: 'tabletennis', name: '乒乓球', logo: '', country: '国际', weight: 8 },
            { id: 'billiards', name: '台球', logo: '', country: '国际', weight: 8 },
            { id: 'volleyball', name: '排球', logo: '', country: '国际', weight: 8 },
          ],
          loading: false,
        });
        return;
      }

      // 足球：从 AIStat 获取联赛列表（带缓存1小时）
      const cacheKey = 'category_leagues_all';
      const { data: raw } = await cachedServerGet(cacheKey, '/api/football/leagues', CACHE_TTL.leagueList);
      console.log('[分类页] AIStat 原始返回:', Array.isArray(raw) ? raw.length : '非数组');

      let allComps = [];
      if (Array.isArray(raw)) {
        allComps = raw;
      } else if (raw?.data && Array.isArray(raw.data)) {
        allComps = raw.data;
      }

      // 严格白名单过滤：只给 category 页展示用（顶级+热门）
      const displayLeagues = processLeaguesStrict(allComps);
      const topLeagues = displayLeagues.filter(l => l.weight >= 10);
      const hotLeagues = displayLeagues.filter(l => l.weight === 8);

      // 全量过滤：给 explorer 页用（所有权重>0的联赛）
      const allLeagues = processLeaguesFull(allComps);

      console.log('[分类页] 展示:', displayLeagues.length, '顶级:', topLeagues.length, '热门:', hotLeagues.length, '全量:', allLeagues.length);

      // 存全局，给 explorer 用
      app.globalData.allLeagues = allLeagues;

      this.setData({
        topLeagues,
        hotLeagues,
        loading: false,
      });
    } catch (err) {
      console.warn('[分类页] 加载失败:', err.message);
      this.setData({
        loading: false,
        errorMsg: '加载失败，点击重试',
      });
    }
  },

  goMatchList(e) {
    const league = e.currentTarget.dataset.league;
    const now = new Date();
    const from = new Date(now.getTime() - 14 * 86400000);
    const to = new Date(now.getTime() + 7 * 86400000);
    const fromStr = from.getFullYear() + '-' + String(from.getMonth()+1).padStart(2,'0') + '-' + String(from.getDate()).padStart(2,'0');
    const toStr = to.getFullYear() + '-' + String(to.getMonth()+1).padStart(2,'0') + '-' + String(to.getDate()).padStart(2,'0');

    wx.navigateTo({
      url: `/pages/match-list/match-list?leagueId=${league.id}&leagueName=${encodeURIComponent(league.name)}&from=${fromStr}&to=${toStr}`
    });
  },

  goLeagueExplorer() {
    wx.navigateTo({
      url: '/pages/league-explorer/league-explorer'
    });
  },
});
