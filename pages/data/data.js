// 数据 Tab 页逻辑
Page({
  data: {
    leagues: [
      { id: 1, name: '英超' },
      { id: 2, name: '西甲' },
      { id: 3, name: '意甲' },
      { id: 4, name: '德甲' },
      { id: 5, name: '法甲' },
      { id: 6, name: '欧冠' },
    ],
    activeLeague: 1,
    activeSubTab: 'schedule',
    standings: [],
    scorers: [],
    schedule: [],
    teamStats: [],
    hasAd: false,
    isPreviewData: true,  // 标记当前为预览数据

  onLoad() {
    this.loadData();
  },

  onShow() {
    this.loadData();
  },

  /**
   * 选择联赛
   */
  selectLeague(e) {
    const league = e.currentTarget.dataset.league;
    if (league.id === this.data.activeLeague) return;
    this.setData({ activeLeague: league.id, activeSubTab: 'schedule' });
    this.loadData();
  },

  /**
   * 切换子 Tab
   */
  switchSubTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ activeSubTab: tab });
  },

  /**
   * 加载数据
   */
  async loadData() {
    // 后期接入云函数
    // const standing = await callFunction('get-standing', { league_id: this.data.activeLeague });
    // const scorers = await callFunction('get-top-scorers', { league_id: this.data.activeLeague });
    const standings = this.getMockStandings();
    const scorers = this.getMockScorers();
    const { upcomingMatches, finishedMatches } = this.getMockSchedule();
    this.setData({ standings, scorers, upcomingMatches, finishedMatches });
  },

  getMockStandings() {
    const teams = [
      { name: '曼城', played: 35, wins: 26, draws: 7, losses: 2, goalsFor: 85, goalsAgainst: 30, points: 85 },
      { name: '阿森纳', played: 35, wins: 25, draws: 8, losses: 2, goalsFor: 82, goalsAgainst: 28, points: 83 },
      { name: '利物浦', played: 35, wins: 24, draws: 7, losses: 4, goalsFor: 78, goalsAgainst: 35, points: 79 },
      { name: '维拉', played: 35, wins: 20, draws: 7, losses: 8, goalsFor: 70, goalsAgainst: 42, points: 67 },
      { name: '热刺', played: 35, wins: 19, draws: 5, losses: 11, goalsFor: 68, goalsAgainst: 52, points: 62 },
      { name: '切尔西', played: 35, wins: 17, draws: 9, losses: 9, goalsFor: 65, goalsAgainst: 48, points: 60 },
      { name: '纽卡', played: 35, wins: 17, draws: 6, losses: 12, goalsFor: 72, goalsAgainst: 50, points: 57 },
      { name: '曼联', played: 35, wins: 16, draws: 5, losses: 14, goalsFor: 50, goalsAgainst: 48, points: 53 },
      { name: '布莱顿', played: 35, wins: 12, draws: 10, losses: 13, goalsFor: 52, goalsAgainst: 55, points: 46 },
      { name: '伯恩利', played: 35, wins: 4, draws: 8, losses: 23, goalsFor: 30, goalsAgainst: 68, points: 20 },
    ];
    return teams.map((t, i) => ({
      ...t,
      rank: i + 1,
      zone: i < 4 ? 'ucl' : (i < 6 ? 'uel' : (i >= teams.length - 3 ? 'relegation' : '')),
    }));
  },

  getMockScorers() {
    return [
      { rank: 1, name: '哈兰德', team: '曼城', goals: 28, assists: 5 },
      { rank: 2, name: '萨拉赫', team: '利物浦', goals: 22, assists: 11 },
      { rank: 3, name: '沃特金斯', team: '维拉', goals: 18, assists: 10 },
      { rank: 4, name: '孙兴慜', team: '热刺', goals: 16, assists: 8 },
      { rank: 5, name: '福登', team: '曼城', goals: 14, assists: 11 },
      { rank: 6, name: '帕尔默', team: '切尔西', goals: 13, assists: 9 },
      { rank: 7, name: '伊萨克', team: '纽卡', goals: 13, assists: 4 },
      { rank: 8, name: '萨卡', team: '阿森纳', goals: 12, assists: 8 },
    ];
  },

  getMockSchedule() {
    // 欧冠：小组赛 + 淘汰赛
    if (this.data.activeLeague === 6) {
      const upcomingMatches = [
        { id: 1, home: '皇马', away: '拜仁', time: '05-28 03:00', stage: '半决赛' },
        { id: 2, home: '曼城', away: '巴黎', time: '05-29 03:00', stage: '半决赛' },
      ];
      const finishedMatches = [
        { id: 3, home: '皇马', away: '曼城', homeScore: 1, awayScore: 0, time: '05-10 03:00', stage: '八强赛' },
        { id: 4, home: '拜仁', away: '阿森纳', homeScore: 2, awayScore: 1, time: '05-10 03:00', stage: '八强赛' },
        { id: 5, home: '巴黎', away: '巴萨', homeScore: 3, awayScore: 2, time: '05-09 03:00', stage: '八强赛' },
        { id: 6, home: '多特', away: '马竞', homeScore: 1, awayScore: 0, time: '05-09 03:00', stage: '八强赛' },
      ];
      return { upcomingMatches, finishedMatches };
    }

    // 联赛：按轮次
    const upcomingMatches = [
      { id: 10, home: '曼城', away: '阿森纳', time: '05-26 20:30', stage: '第36轮' },
      { id: 11, home: '利物浦', away: '热刺', time: '05-26 23:00', stage: '第36轮' },
      { id: 12, home: '阿森纳', away: '曼联', time: '06-02 22:00', stage: '第37轮' },
      { id: 13, home: '切尔西', away: '纽卡', time: '06-02 22:00', stage: '第37轮' },
    ];
    const finishedMatches = [
      { id: 14, home: '曼城', away: '富勒姆', homeScore: 3, awayScore: 1, time: '05-20 22:00', stage: '第35轮' },
      { id: 15, home: '阿森纳', away: '埃弗顿', homeScore: 2, awayScore: 0, time: '05-20 22:00', stage: '第35轮' },
      { id: 16, home: '利物浦', away: '维拉', homeScore: 3, awayScore: 3, time: '05-19 20:30', stage: '第35轮' },
      { id: 17, home: '曼联', away: '纽卡', homeScore: 0, awayScore: 1, time: '05-18 23:00', stage: '第35轮' },
    ];
    return { upcomingMatches, finishedMatches };
  },

  getMockTeamStats() {
    return [
      { name: '曼城', goalsFor: 85, goalsAgainst: 30, attackPct: 100, defensePct: 90 },
      { name: '阿森纳', goalsFor: 82, goalsAgainst: 28, attackPct: 96, defensePct: 92 },
      { name: '利物浦', goalsFor: 78, goalsAgainst: 35, attackPct: 92, defensePct: 85 },
      { name: '维拉', goalsFor: 70, goalsAgainst: 42, attackPct: 82, defensePct: 78 },
      { name: '热刺', goalsFor: 68, goalsAgainst: 52, attackPct: 80, defensePct: 70 },
      { name: '切尔西', goalsFor: 65, goalsAgainst: 48, attackPct: 76, defensePct: 74 },
    ];
  },
});
