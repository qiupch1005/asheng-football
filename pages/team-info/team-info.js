// 球队介绍页
const format = require('../../utils/format');

Page({
  data: {
    matchId: '',
    side: 'home',
    currentTab: 'home', // home / away
    teams: {
      home: {
        name: '曼联',
        logo: '',
        aiTag: '⚔️ 攻击型豪门',
        basicInfo: {
          founded: '1878年',
          city: '曼彻斯特',
          stadium: '老特拉福德球场',
          coach: '鲁本·阿莫林',
          kitColor: '红色上衣 / 白色短裤',
        },
        intro: '曼彻斯特联足球俱乐部，绰号"红魔"，是英格兰足球历史上最成功的俱乐部之一。球队以快速反击和边路进攻著称，近年来在英超联赛中保持强劲竞争力。球队拥有深厚的历史底蕴和庞大的全球球迷基础，老特拉福德球场被誉为"梦剧场"。',
        keyPlayers: [
          { name: 'B费', position: '中场', number: 8, avatar: '', desc: '核心组织者，传球精准' },
          { name: '拉什福德', position: '前锋', number: 10, avatar: '', desc: '速度型前锋，突破能力强' },
          { name: '卡塞米罗', position: '后腰', number: 18, avatar: '', desc: '防守铁闸，经验丰富' },
          { name: '加纳乔', position: '边锋', number: 17, avatar: '', desc: '新星边锋，技术细腻' },
          { name: '利桑德罗', position: '后卫', number: 6, avatar: '', desc: '后防中坚，出球能力强' },
        ],
      },
      away: {
        name: '利物浦',
        logo: '',
        aiTag: '🔴 高压逼抢之王',
        basicInfo: {
          founded: '1892年',
          city: '利物浦',
          stadium: '安菲尔德球场',
          coach: '阿恩·斯洛特',
          kitColor: '红色上衣 / 红色短裤',
        },
        intro: '利物浦足球俱乐部是英格兰最具传奇色彩的俱乐部之一，历史上获得过多次欧冠和英超冠军。球队以高压逼抢和快速转换的战术风格闻名，安菲尔德球场的"你永远不会独行"歌声令人动容。',
        keyPlayers: [
          { name: '萨拉赫', position: '前锋', number: 11, avatar: '', desc: '埃及法老，进球机器' },
          { name: '范戴克', position: '后卫', number: 4, avatar: '', desc: '后防领袖，头球能力出众' },
          { name: '阿利松', position: '门将', number: 1, avatar: '', desc: '世界级门将，扑救稳定' },
          { name: '索博斯洛伊', position: '中场', number: 8, avatar: '', desc: '中场发动机，远射出色' },
          { name: '迪亚斯', position: '边锋', number: 7, avatar: '', desc: '突破犀利，速度快' },
        ],
      },
    },
  },

  onLoad(options) {
    const matchId = options.matchId || '1';
    const side = options.side || 'home';
    this.setData({ matchId, side, currentTab: side });
    // 后期接入云函数
    // this.loadTeamInfo(matchId, side);
  },

  /**
   * 切换 Tab
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    if (tab === this.data.currentTab) return;
    this.setData({ currentTab: tab });
    // 后期接入云函数
    // this.loadTeamInfo(this.data.matchId, tab);
  },

  /**
   * 加载球队信息（预留）
   */
  async loadTeamInfo(matchId, side) {
    // 后期接入云函数
    // const result = await wx.cloud.callFunction({
    //   name: 'getTeamInfo',
    //   data: { matchId, side }
    // });
    // this.setData({ ['teams.' + side]: result.data });
  },
});
