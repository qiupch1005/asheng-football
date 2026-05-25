/**
 * 登录鉴权工具
 */

const app = getApp();

/**
 * 检查用户是否登录
 */
function isLoggedIn() {
  return !!app.globalData.openid;
}

/**
 * 检查用户是否为 VIP
 */
function isVip() {
  if (!app.globalData.vipExpire) return false;
  return new Date(app.globalData.vipExpire) > new Date();
}

/**
 * 检查用户是否有权限查看某场比赛的付费预测
 * @param {string} matchId - 比赛 ID
 * @returns {Promise<boolean>}
 */
async function checkPremiumAccess(matchId) {
  // 如果是 VIP 直接通过
  if (isVip()) return true;

  // 检查是否单次购买过此比赛
  // 后期接入云函数后启用
  // const result = await callFunction('ai-predict-premium', { match_id: matchId });
  // return result.has_access;
  return false;
}

/**
 * 获取用户 openid（确保已登录）
 */
async function ensureLogin() {
  if (app.globalData.openid) return app.globalData.openid;

  return new Promise((resolve) => {
    wx.login({
      success: (res) => {
        if (res.code) {
          // 后期接入云函数
          // wx.cloud.callFunction({
          //   name: 'user-login',
          //   data: { code: res.code },
          //   success: (loginRes) => {
          //     app.globalData.openid = loginRes.result.openid;
          //     resolve(loginRes.result.openid);
          //   },
          //   fail: () => resolve(null)
          // });
          resolve(res.code);
        } else {
          resolve(null);
        }
      },
      fail: () => resolve(null)
    });
  });
}

module.exports = {
  isLoggedIn,
  isVip,
  checkPremiumAccess,
  ensureLogin,
};
