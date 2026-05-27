// 联赛分级浏览页：洲 → 国家 → 联赛（分男女足）
const { getContinentByCountry, getContinentOrder, getLeagueGender, toChineseCountry, inferCountryFromLeagueName, isIntercontinentalLeague, inferContinentFromLeagueName } = require('../../utils/region-data');

Page({
  data: {
    viewMode: 'continent', // continent | country | league
    allLeagues: [],
    continents: [],        // 大洲列表
    currentContinent: '',  // 当前选中的大洲
    currentCountry: '',    // 当前选中的国家
    majorLeagues: [],      // 当前大洲的大联赛（权重6）
    countries: [],         // 当前大洲的国家列表
    menLeagues: [],        // 当前国家的男足联赛
    womenLeagues: [],      // 当前国家的女足联赛
    loading: true,
  },

  onLoad() {
    this.loadData();
  },

  loadData() {
    const app = getApp();
    let leagues = app.globalData.allLeagues || [];

    // 如果没加载过，尝试从缓存读取并清洗
    if (!leagues.length) {
      try {
        const cache = wx.getStorageSync('category_leagues_all');
        if (cache && cache.data) {
          const raw = Array.isArray(cache.data) ? cache.data : (cache.data.data || []);
          const { processLeaguesFull } = require('../../utils/league-filter');
          leagues = processLeaguesFull(raw);
        }
      } catch (e) {
        console.warn('[league-explorer] 缓存读取失败:', e.message);
      }
    }

    // 过滤掉顶级(10)和热门(8)，这些在category页已展示
    const otherLeagues = leagues.filter(l => l.weight < 8);

    // === 按大洲分组：洲际赛事 vs 国家联赛 ===
    const continentMap = {};
    otherLeagues.forEach(l => {
      // 1) country 为空时从联赛名推导（覆盖 AIStat 错误数据）
      if (!l.country || l.country === '其他') {
        const inferred = inferCountryFromLeagueName(l.name);
        if (inferred) l.country = inferred;
      }

      // 2) 判断是否为洲际赛事（跨国，无国家归属）
      const isIC = isIntercontinentalLeague(l.name, l.nameEn || l.name);

      // 3) 英文国家名 → 中文（国家级联赛）
      l.country = toChineseCountry(l.country);

      // 4) 判断大洲：洲际赛事按名称推断大洲
      let continent;
      if (isIC) {
        continent = inferContinentFromLeagueName(l.name, l.nameEn || l.name);
      } else {
        continent = getContinentByCountry(l.country);
      }
      if (!continentMap[continent]) {
        continentMap[continent] = { intercontinental: [], countries: {} };
      }

      // 4) 真正的洲际赛事单独放，国家联赛归到国家下
      if (isIntercontinentalLeague(l.name, l.nameEn || l.name)) {
        continentMap[continent].intercontinental.push(l);
      } else {
        const country = l.country || '其他';
        if (!continentMap[continent].countries[country]) {
          continentMap[continent].countries[country] = [];
        }
        continentMap[continent].countries[country].push(l);
      }
    });

    // 构建大洲列表
    const continents = Object.keys(continentMap)
      .sort((a, b) => getContinentOrder(a) - getContinentOrder(b))
      .map(name => {
        const data = continentMap[name];
        const countryCount = Object.keys(data.countries).length;
        const leagueCount = data.intercontinental.length +
          Object.values(data.countries).reduce((sum, arr) => sum + arr.length, 0);
        return {
          name,
          countryCount,
          leagueCount,
          intercontinental: data.intercontinental,  // 真正的洲际赛事
          countries: data.countries,
        };
      });

    this.setData({
      allLeagues: otherLeagues,
      continents,
      loading: false,
    });

    console.log('[league-explorer] 大洲数:', continents.length);
    continents.forEach(c => {
      const icCount = c.intercontinental.length;
      console.log(`  ${c.name}: ${c.countryCount}国, ${c.leagueCount}联赛, 洲际赛事${icCount}`);
    });
  },

  /**
   * 点击大洲：进入该洲的详情页
   */
  onContinentTap(e) {
    const idx = e.currentTarget.dataset.index;
    const continent = this.data.continents[idx];

    // 构建国家列表（按联赛数量降序）
    const countries = Object.keys(continent.countries)
      .sort((a, b) => {
        const countDiff = continent.countries[b].length - continent.countries[a].length;
        if (countDiff !== 0) return countDiff;
        return a.localeCompare(b, 'zh');
      })
      .map(name => ({
        name,
        leagueCount: continent.countries[name].length,
      }));

    this.setData({
      viewMode: 'country',
      currentContinent: continent.name,
      majorLeagues: continent.intercontinental || [],  // 真正的洲际赛事
      countries,
    });
  },

  /**
   * 点击国家：展开该国联赛（分男女足）
   */
  onCountryTap(e) {
    const idx = e.currentTarget.dataset.index;
    const country = this.data.countries[idx];
    const continentName = this.data.currentContinent;

    // 找到该大洲数据
    const continent = this.data.continents.find(c => c.name === continentName);
    if (!continent) return;

    const countryLeagues = continent.countries[country.name] || [];

    // 分男女足
    const menLeagues = countryLeagues.filter(l => getLeagueGender(l.name) === 'men');
    const womenLeagues = countryLeagues.filter(l => getLeagueGender(l.name) === 'women');

    this.setData({
      viewMode: 'league',
      currentCountry: country.name,
      menLeagues,
      womenLeagues,
    });
  },

  /**
   * 返回大洲列表
   */
  backToContinents() {
    this.setData({
      viewMode: 'continent',
      currentContinent: '',
      currentCountry: '',
    });
  },

  /**
   * 返回国家列表
   */
  backToCountries() {
    this.setData({
      viewMode: 'country',
      currentCountry: '',
    });
  },

  /**
   * 点击联赛：进入赛事列表
   */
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
});
