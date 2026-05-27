/**
 * A胜球赛 - 小程序入口
 */

App({
  onLaunch() {
    // 初始化云开发环境
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'prod-d9grr1fxj6b00f030',
        traceUser: true,
      });
    }
    // 用户登录
    this.userLogin();
  },

  globalData: {
    userInfo: null,
    openid: null,
    isVip: false,
    vipExpire: null,
    baseUrl: '', // 云函数基础URL，部署后填入
    matchCache: {}, // 比赛详情缓存（避免单条查询 404）
  },

  /**
   * 用户静默登录，获取 openid
   */
  userLogin() {
    wx.login({
      success: (res) => {
        if (res.code) {
          // 调用云函数 user-login 获取 openid
          // 后期接入云函数后取消注释
          // wx.cloud.callFunction({
          //   name: 'user-login',
          //   data: { code: res.code },
          //   success: (loginRes) => {
          //     this.globalData.openid = loginRes.result.openid;
          //     this.globalData.isVip = loginRes.result.is_vip;
          //     this.globalData.vipExpire = loginRes.result.vip_expire;
          //   }
          // });
          console.log('登录code:', res.code);
        }
      }
    });
  }
});
