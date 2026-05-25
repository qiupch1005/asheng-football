// pages/strength/strength.js
const format = require('../../utils/format');

Page({
  data: {
    matchId: '',
    homeTeam: '曼联',
    awayTeam: '利物浦',

    // 数据对比
    compareData: [
      { label: '近5场战绩', homeValue: '1胜2负2平', awayValue: '3胜1负1平', homePercent: 40, awayPercent: 60, homeBetter: false, awayBetter: true },
      { label: '近10场战绩', homeValue: '4胜3负3平', awayValue: '7胜2负1平', homePercent: 40, awayPercent: 60, homeBetter: false, awayBetter: true },
      { label: '场均进球', homeValue: '1.6', awayValue: '3.0', homePercent: 35, awayPercent: 65, homeBetter: false, awayBetter: true },
      { label: '场均失球', homeValue: '2.4', awayValue: '1.2', homePercent: 65, awayPercent: 35, homeBetter: false, awayBetter: true },
      { label: '控球率', homeValue: '48%', awayValue: '56%', homePercent: 46, awayPercent: 54, homeBetter: false, awayBetter: true },
      { label: '射正率', homeValue: '42%', awayValue: '51%', homePercent: 45, awayPercent: 55, homeBetter: false, awayBetter: true },
    ],

    // 主客场表现
    homeHomeWins: 5,
    homeHomeDraws: 3,
    homeHomeLosses: 2,
    homeHomeWinRate: 50,
    awayAwayWins: 6,
    awayAwayDraws: 2,
    awayAwayLosses: 2,
    awayAwayWinRate: 60,

    // AI 优劣势分析
    homeAdvantages: [
      '主场作战能力较强，本赛季主场胜率达55%',
      '进攻端哈兰德状态火热，近期连续破门',
      '历史交锋最近2次主场对阵利物浦保持不败',
    ],
    homeDisadvantages: [
      '防线近期不稳，近5场场均失球2.4个',
      '多名主力后卫伤病，防线轮换捉襟见肘',
      '中场核心德布劳内出场时间受限，组织能力下降',
    ],
    awayAdvantages: [
      '近期状态极佳，近5场3胜1负1平保持不败',
      '攻击火力强劲，萨拉赫+努涅斯组合场均贡献1.8球',
      '客场表现稳定，本赛季客场胜率60%',
    ],
    awayDisadvantages: [
      '关键后卫范戴克累积黄牌停赛，本场缺阵',
      '门将阿利松近期状态下滑，扑救成功率下降',
      '上次客场对阵曼联失利，心理层面稍处劣势',
    ],

    // AI 综合判断
    aiVerdict: '综合近期状态、主客场表现及伤病情况分析：利物浦整体状态更佳，攻击火力明显强于曼联，但曼联主场优势不可忽视。关键变量在于利物浦主力中卫范戴克停赛，可能给曼联的进攻线留下可乘之机。预测本场比赛双方均有进球，利物浦小胜或双方打平的可能性较高。',
  },

  onLoad(options) {
    if (options.matchId) {
      this.setData({ matchId: options.matchId });
      // 后期接入云函数：获取实力对比数据
      // wx.cloud.callFunction({
      //   name: 'get-strength',
      //   data: { matchId: options.matchId },
      //   success: (res) => { this.setData({ ... }); }
      // });
    }
  },

  onShareAppMessage() {
    return {
      title: `${this.data.homeTeam} vs ${this.data.awayTeam} - 实力对比`,
      path: `/pages/strength/strength?matchId=${this.data.matchId}`,
    };
  },
});
