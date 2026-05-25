// pages/ai-predict/ai-predict.js
Page({
  data: {
    matchId: '',
    homeTeam: '曼联',
    awayTeam: '利物浦',
    league: '英超',
    matchTime: '2026-05-25 21:00',

    // 意见分歧提示
    showDivergence: true,

    // ===== 免费层 - DeepSeek =====
    freeDsWin: 52,
    freeDsDraw: 24,
    freeDsLose: 24,
    freeDsScore: '2:1',
    freeDsAnalysis: '曼联主场优势明显，近5个主场取得4胜1平保持不败。哈兰德近期状态出色连续破门，中场控制力强于对手。利物浦虽整体实力强劲，但主力中卫范戴克停赛，防线存在隐患。预测曼联主场小胜，比分2:1。',

    // ===== 免费层 - 豆包 =====
    freeDbWin: 48,
    freeDbDraw: 28,
    freeDbLose: 24,
    freeDbScore: '2:2',
    freeDbAnalysis: '利物浦近期状态极佳，近5场3胜1平1负，攻击火力强劲（场均2.8球）。曼联中场核心德布劳内出场时间受限，组织能力下降，防线近期失球偏多（场均2.4球）。预测双方对攻，大概率打出大球，利物浦客场有能力拿分。',

    // ===== 付费解锁状态 =====
    unlocked: false,   // 开发期可改为 true 方便预览
    shareCount: 0,      // 已分享次数（今日）
    showShareGuide: false,  // 分享引导弹窗

    // ===== 付费层 - 合并预测 =====
    mergedWin: 50,
    mergedDraw: 26,
    mergedLose: 24,
    mergedScore: '2:1',
    confidenceStars: '★★★★☆',

    // ===== 付费层 - 角球预测 =====
    cornerHome: 6,
    cornerAway: 5,
    cornerTotal: 11,

    // ===== 付费层 - 黄红牌预测 =====
    yellowHome: 2,
    yellowAway: 3,
    redRisk: true,

    // ===== 付费层 - 阵容排列 =====
    homeFormation: '4-2-3-1',
    awayFormation: '4-3-3',
    formationAnalysis: '曼联预计采用4-2-3-1阵型，双后腰保护防线，前场哈兰德顶在锋线最前。利物浦延续4-3-3攻击阵型，两翼齐飞。曼联双后腰设置对利物浦中路渗透有一定克制作用。',
    suspensionNote: '利物浦主力中卫范戴克累积黄牌停赛，本场由科纳特顶替首发，防线高度和经验有所下降。',

    // ===== 付费层 - 战术对抗 =====
    homeTactic: '防守反击 + 定位球战术',
    awayTactic: '高位压迫 + 两翼齐飞',
    tacticAnalysis: '曼联预计采取防守反击策略，利用利物浦压上进攻时身后留下的空档。利物浦的高位压迫对曼联后场出球制造压力，但曼联长传找哈兰德的战术如果奏效，将直接威胁利物浦球门。关键对位：阿诺德 vs 拉什福德（左路）。',

    // ===== 付费层 - 关键球员 =====
    keyPlayers: [
      { name: '哈兰德', team: '曼联', note: '近期状态火热，连续3场破门，本场是曼联最可信的得分点。利物浦顶替范戴克的科纳特速度偏慢，哈兰德有望利用这点。' },
      { name: '萨拉赫', team: '利物浦', note: '利物浦最稳定的得分点，本赛季已打入28球。曼联右路防守相对薄弱，萨拉赫有望在这一侧制造威胁。' },
      { name: '德布劳内', team: '曼联', note: '曼联中场发动机，但近期出场时间受限，状态存疑。如果他能踢满全场，曼联的创造力将大幅提升。' },
      { name: '麦卡利斯特', team: '利物浦', note: '利物浦中场屏障，本场停赛范戴克后，他的中场拦截尤为重要。如果他在中场失控，利物浦防线将直接暴露。' },
    ],

    // ===== 付费层 - 换人分析 =====
    homeSubs: '预计60分钟换上加纳乔加强边路突破；75分钟换上埃里克森加强控球；85分钟换上马奎尔加强防守（领先时）。',
    awaySubs: '预计60分钟换上若塔加强进攻；70分钟换上远藤航加强中场防守；80分钟换上努涅斯做最后冲击。',
    subAnalysis: '曼联换人策略偏向稳守反击，领先时倾向于加强防守锁定胜局。利物浦换人更积极，全场保持进攻压迫性。如果比赛进行到70分钟后仍是平局，双方换人后将进入最后冲刺阶段，此时体能下降可能导致更多进球机会。'
  },

  onLoad: function (options) {
    // 开启朋友圈权限（让"..."菜单里出现"分享到朋友圈"选项）
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
    if (options.matchId) {
      this.setData({ matchId: options.matchId });
      var dsWin = this.data.freeDsWin;
      var dbWin = this.data.freeDbWin;
      if (Math.abs(dsWin - dbWin) > 15) {
        this.setData({ showDivergence: true });
      }
    }
  },

  // ===== 单次解锁 ¥0.5 =====
  onUnlockPayOnce: function () {
    if (this.data.unlocked) return;
    wx.showToast({ title: '微信支付 ¥0.5\n（需转企业主体后开通）', icon: 'none', duration: 2500 });
  },

  // ===== 包月解锁 ¥10 =====
  onUnlockPayMonth: function () {
    if (this.data.unlocked) return;
    wx.showToast({ title: '微信支付 ¥10/月\n（需转企业主体后开通）', icon: 'none', duration: 2500 });
  },

  // ===== 看激励视频解锁 =====
  onUnlockVideo: function () {
    if (this.data.unlocked) return;
    wx.showToast({ title: '激励视频广告\n（需流量主权限）', icon: 'none', duration: 2000 });
  },

  // ===== 点击"分享朋友圈免费"按钮 → 弹出引导弹窗 =====
  onGuideShareTimeline: function () {
    if (this.data.unlocked) return;
    if (this.data.shareCount >= 3) {
      wx.showToast({ title: '今日分享次数已用完', icon: 'none' });
      return;
    }
    this.setData({ showShareGuide: true });
  },

  // ===== 关闭引导弹窗 =====
  onCloseShareGuide: function () {
    this.setData({ showShareGuide: false });
  },

  // ===== 分享给好友（从"..."菜单触发） =====
  onShareAppMessage: function () {
    return {
      title: this.data.homeTeam + ' vs ' + this.data.awayTeam + ' AI分析 | A胜球赛',
      path: '/pages/ai-predict/ai-predict?matchId=' + this.data.matchId
    };
  },

  // ===== 分享到朋友圈（用户从"..."菜单手动触发后回调） =====
  onShareTimeline: function () {
    // 用户真正发了朋友圈，执行解锁
    if (!this.data.unlocked && this.data.shareCount < 3) {
      var newCount = this.data.shareCount + 1;
      this.setData({
        shareCount: newCount,
        unlocked: true,
        showShareGuide: false
      });
      wx.showToast({ title: '深度分析已解锁！', icon: 'success' });
    }
    return {
      title: this.data.homeTeam + ' vs ' + this.data.awayTeam + ' AI分析 | A胜球赛',
      query: 'matchId=' + this.data.matchId
    };
  }
});
