// 球员介绍页
const format = require('../../utils/format');
const ai = require('../../utils/ai');

Page({
  data: {
    matchId: '',
    // 主教练
    coach: {
      name: '鲁本·阿莫林',
      nationality: '🇵🇹 葡萄牙',
      style: '高位压迫 + 快速转换',
      since: '2024年11月',
      avatar: '',
    },
    // 核心球员
    corePlayers: [
      { name: 'B费', nationality: '🇵🇹 葡萄牙', club: '曼联', position: '前腰', number: 8, avatar: '', marketValue: '9000万€', goals: 10, assists: 8, appearances: 32 },
      { name: '拉什福德', nationality: '🏴󠁧󠁢󠁥󠁮󠁧󠁿 英格兰', club: '曼联', position: '左边锋', number: 10, avatar: '', marketValue: '8000万€', goals: 8, assists: 5, appearances: 30 },
      { name: '霍伊伦', nationality: '🇩🇰 丹麦', club: '曼联', position: '中锋', number: 11, avatar: '', marketValue: '6500万€', goals: 12, assists: 3, appearances: 34 },
      { name: '卡塞米罗', nationality: '🇧🇷 巴西', club: '曼联', position: '后腰', number: 18, avatar: '', marketValue: '5000万€', goals: 2, assists: 2, appearances: 28 },
      { name: '加纳乔', nationality: '🇦🇷 阿根廷', club: '曼联', position: '右边锋', number: 17, avatar: '', marketValue: '4000万€', goals: 7, assists: 6, appearances: 33 },
    ],
    // 停赛球员
    suspendedPlayers: [
      {
        name: '利桑德罗',
        position: '中后卫',
        number: 6,
        avatar: '',
        type: 'red',
        typeLabel: '红牌停赛',
        reason: '上轮直接红牌罚下，停赛1场',
      },
      {
        name: '达洛特',
        position: '右后卫',
        number: 20,
        avatar: '',
        type: 'yellow',
        typeLabel: '累积黄牌停赛',
        reason: '累积5张黄牌，停赛1场',
      },
    ],
    // 伤病球员
    injuredPlayers: [
      {
        name: '卢克·肖',
        position: '左后卫',
        number: 23,
        avatar: '',
        injury: '腿筋拉伤',
        absent: '2-3周',
      },
      {
        name: '马拉西亚',
        position: '左后卫',
        number: 12,
        avatar: '',
        injury: '膝盖术后恢复',
        absent: '4-6周',
      },
    ],
    // 全队名单（按身价排序）
    fullRoster: [
      { name: 'B费', position: '前腰', number: 8, marketValue: 90000000, marketValueText: '9000万€' },
      { name: '拉什福德', position: '左边锋', number: 10, marketValue: 80000000, marketValueText: '8000万€' },
      { name: '霍伊伦', position: '中锋', number: 11, marketValue: 65000000, marketValueText: '6500万€' },
      { name: '卡塞米罗', position: '后腰', number: 18, marketValue: 50000000, marketValueText: '5000万€' },
      { name: '利桑德罗', position: '中后卫', number: 6, marketValue: 50000000, marketValueText: '5000万€' },
      { name: '加纳乔', position: '右边锋', number: 17, marketValue: 40000000, marketValueText: '4000万€' },
      { name: '达洛特', position: '右后卫', number: 20, marketValue: 35000000, marketValueText: '3500万€' },
      { name: '梅努', position: '中场', number: 37, marketValue: 30000000, marketValueText: '3000万€' },
      { name: '马奎尔', position: '中后卫', number: 5, marketValue: 25000000, marketValueText: '2500万€' },
      { name: '埃里克森', position: '中场', number: 14, marketValue: 20000000, marketValueText: '2000万€' },
      { name: '奥纳纳', position: '门将', number: 24, marketValue: 40000000, marketValueText: '4000万€' },
      { name: '安东尼', position: '右边锋', number: 21, marketValue: 28000000, marketValueText: '2800万€' },
    ],
    // 教练切换
    coachExpanded: false,
  },

  onLoad(options) {
    const matchId = options.matchId || '1';
    this.setData({ matchId });
    // 后期接入云函数
    // this.loadPlayerInfo(matchId);
    // 预生成所有球员和教练的 AI 内容（静默，不走缓存才调接口）
    this.preGenerateAll();
  },

  /**
   * 预生成所有球员和教练的 AI 详情内容
   * 用户点进详情页时直接读缓存，避免重复消耗 token
   */
  preGenerateAll() {
    const { coach, corePlayers } = this.data;
    // 构建预生成列表
    const list = [];
    // 教练
    list.push({
      name: coach.name,
      nationality: coach.nationality,
      club: '曼联',
      type: 'coach',
    });
    // 核心球员
    corePlayers.forEach(p => {
      list.push({
        name: p.name,
        nationality: p.nationality,
        position: p.position,
        club: p.club,
        type: 'player',
      });
    });
    // 逐个预生成（有缓存会直接跳过，不消耗 token）
    list.forEach(item => {
      ai.generatePlayerDetail(item).catch(err => {
        console.warn('预生成失败:', item.name, err.message);
      });
    });
  },

  /**
   * 展开/收起教练信息
   */
  toggleCoach() {
    this.setData({ coachExpanded: !this.data.coachExpanded });
  },

  /**
   * 跳转教练详情页
   */
  goCoachDetail() {
    const { coach } = this.data;
    wx.navigateTo({
      url: `/pages/player-detail/player-detail?name=${encodeURIComponent(coach.name)}&nationality=${encodeURIComponent(coach.nationality)}&club=曼联&type=coach`,
    });
  },

  /**
   * 跳转球员详情页
   */
  goPlayerDetail(e) {
    const player = e.currentTarget.dataset.player;
    wx.navigateTo({
      url: `/pages/player-detail/player-detail?name=${encodeURIComponent(player.name)}&nationality=${encodeURIComponent(player.nationality)}&position=${encodeURIComponent(player.position)}&club=${encodeURIComponent(player.club)}&number=${player.number}&type=player`,
    });
  },

  /**
   * 加载球员信息（预留）
   */
  async loadPlayerInfo(matchId) {
    // 后期接入云函数
    // const result = await wx.cloud.callFunction({
    //   name: 'getPlayerInfo',
    //   data: { matchId }
    // });
    // this.setData(result.data);
  },
});
