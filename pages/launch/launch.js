// 启动页逻辑
Page({
  data: {
    countdown: 5,
    timer: null,
  },

  onLoad() {
    // 启动倒计时
    this.startCountdown();

    // 检查是否是第一次打开（后续可加开屏广告）
    this.checkFirstOpen();
  },

  onUnload() {
    if (this.data.timer) clearInterval(this.data.timer);
  },

  /**
   * 倒计时跳转首页
   */
  startCountdown() {
    let count = 5;
    const timer = setInterval(() => {
      count--;
      this.setData({ countdown: count });
      if (count <= 0) {
        clearInterval(timer);
        this.navigateToHome();
      }
    }, 1000);
    this.setData({ timer });
  },

  /**
   * 点击跳过
   */
  skipLaunch() {
    if (this.data.timer) clearInterval(this.data.timer);
    this.navigateToHome();
  },

  /**
   * 跳转首页（带开屏广告逻辑预留）
   */
  navigateToHome() {
    const isFirstOpen = wx.getStorageSync('isFirstOpen') !== false;
    if (isFirstOpen) {
      wx.setStorageSync('isFirstOpen', false);
      // 后期可在此展示开屏广告
      // showSplashAd().then(() => {
      //   wx.switchTab({ url: '/pages/home/home' });
      // });
    }
    wx.switchTab({ url: '/pages/home/home' });
  },

  /**
   * 检查首次打开
   */
  checkFirstOpen() {
    // 后期接入开屏广告逻辑
  },
});
