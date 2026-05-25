// 赛场简介页
const format = require('../../utils/format');

Page({
  data: {
    matchId: '',
    stadium: {
      name: '老特拉福德球场',
      nickname: '"梦剧场"',
      image: '',
      capacity: 74310,
      turfType: '天然草皮（Desso GrassMaster）',
      location: '英格兰 大曼彻斯特郡 老特拉福德',
      opened: '1910年',
      record: '76,098人（1939年足总杯半决赛）',
    },
    atmosphere: '老特拉福德球场被称为"梦剧场"，是英格兰第二大俱乐部球场。每当比赛日，超过7万名球迷涌入场内，《光荣属于曼联》的歌声响彻云霄。斯特雷特福德看台是球队死忠的聚集地，他们用震耳欲聋的呐喊为红魔助威。在这里，无数传奇诞生，无数经典被铭记。这座百年球场的每一块砖石都在诉说着曼联的辉煌历史。',
    weather: {
      temp: '14°C',
      condition: '多云',
      wind: '西北风 3级',
      humidity: '72%',
    },
  },

  onLoad(options) {
    const matchId = options.matchId || '1';
    this.setData({ matchId });
    // 后期接入云函数
    // this.loadStadiumInfo(matchId);
  },

  /**
   * 加载赛场信息（预留）
   */
  async loadStadiumInfo(matchId) {
    // 后期接入云函数
    // const result = await wx.cloud.callFunction({
    //   name: 'getStadiumInfo',
    //   data: { matchId }
    // });
    // this.setData(result.data);
  },
});
