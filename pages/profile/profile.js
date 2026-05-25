// 我的 Tab 页逻辑
const app = getApp();

Page({
  data: {
    userInfo: {},
    isVip: false,
    vipExpireText: '',
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  /**
   * 加载用户信息
   */
  loadUserInfo() {
    // 后期接入云函数
    // const result = await callFunction('user-login', {});
    const userInfo = wx.getStorageSync('userInfo') || {};
    this.setData({
      userInfo,
      isVip: app.globalData.isVip,
      vipExpireText: app.globalData.vipExpire
        ? new Date(app.globalData.vipExpire).toLocaleDateString('zh-CN')
        : '',
    });
  },

  /**
   * 获取用户头像昵称
   */
  getUserProfile() {
    wx.getUserProfile({
      desc: '用于展示用户信息',
      success: (res) => {
        const userInfo = res.userInfo;
        wx.setStorageSync('userInfo', userInfo);
        this.setData({ userInfo });
      },
      fail: () => {},
    });
  },

  goMyFollows() {
    wx.showToast({ title: '我的关注（开发中）', icon: 'none' });
  },

  goSubscribe() {
    wx.showToast({ title: '订阅提醒（开发中）', icon: 'none' });
  },

  goPurchaseHistory() {
    wx.showToast({ title: '购买记录（开发中）', icon: 'none' });
  },

  goVipCenter() {
    wx.showToast({ title: '会员中心（开发中）', icon: 'none' });
  },

  goFeedback() {
    wx.showToast({ title: '意见反馈（开发中）', icon: 'none' });
  },

  goAbout() {
    wx.showModal({
      title: '关于 A胜球赛',
      content: 'A胜球赛 v1.0.0\n\nAI驱动的体育赛事分析小程序\n趣味观球 · 辅助观球\n\n⚠️ 本应用所有分析内容均由AI生成，仅供参考，不构成任何投注建议。严禁违法赌博。',
      showCancel: false,
    });
  },
});
