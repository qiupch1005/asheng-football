/**
 * 支付工具
 * 微信支付封装（转企业主体后启用）
 */

/**
 * 创建支付订单
 * @param {string} type - single / monthly
 * @param {string} matchId - 比赛 ID（单次购买时需要）
 */
async function createPayment(type, matchId = '') {
  // 后期接入微信支付
  // const result = await callFunction('payment-create', {
  //   type: type,
  //   match_id: matchId,
  // });
  // 调用 wx.requestPayment 拉起支付
  // wx.requestPayment({
  //   timeStamp: result.timeStamp,
  //   nonceStr: result.nonceStr,
  //   package: result.package,
  //   signType: 'MD5',
  //   paySign: result.paySign,
  //   success: () => { /* 支付成功 */ },
  //   fail: () => { /* 支付失败 */ },
  // });

  // 开发期模拟
  wx.showModal({
    title: '支付（开发中）',
    content: `类型：${type === 'single' ? '单次购买 ¥0.5' : '月度会员 ¥10'}`,
    showCancel: false,
  });
}

/**
 * 检查用户是否有权限查看付费内容
 */
async function checkAccess(matchId) {
  // 后期接入
  return false;
}

/**
 * 记录激励视频解锁
 */
async function recordVideoReward(matchId) {
  // 后期接入
  // await callFunction('ad-reward', { match_id: matchId });
  wx.showToast({ title: '解锁成功', icon: 'success' });
}

/**
 * 记录转发解锁
 */
async function recordShareReward(matchId) {
  // 后期接入
  // await callFunction('share-reward', { match_id: matchId });
  wx.showToast({ title: '解锁成功', icon: 'success' });
}

module.exports = {
  createPayment,
  checkAccess,
  recordVideoReward,
  recordShareReward,
};
