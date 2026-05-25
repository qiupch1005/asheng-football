/**
 * 网络请求封装
 * 统一处理请求拦截、错误处理、loading
 */

const app = getApp();

/**
 * 云函数调用封装
 * @param {string} name - 云函数名称
 * @param {object} data - 请求参数
 * @param {object} options - 配置项 { loading, showError }
 * @returns {Promise}
 */
function callFunction(name, data = {}, options = {}) {
  const { loading = false, showError = true } = options;

  if (loading) {
    wx.showLoading({ title: '加载中...', mask: true });
  }

  return new Promise((resolve, reject) => {
    // 云函数调用（后期接入后启用）
    // wx.cloud.callFunction({
    //   name: name,
    //   data: data,
    //   success: (res) => {
    //     if (loading) wx.hideLoading();
    //     if (res.result && res.result.code === 0) {
    //       resolve(res.result.data);
    //     } else {
    //       const errMsg = res.result?.msg || '请求失败';
    //       if (showError) wx.showToast({ title: errMsg, icon: 'none' });
    //       reject(new Error(errMsg));
    //     }
    //   },
    //   fail: (err) => {
    //     if (loading) wx.hideLoading();
    //     if (showError) wx.showToast({ title: '网络错误', icon: 'none' });
    //     reject(err);
    //   }
    // });

    // 开发期模拟数据（后期删除）
    setTimeout(() => {
      if (loading) wx.hideLoading();
      resolve({ _mock: true });
    }, 300);
  });
}

/**
 * GET 请求（用于外部 API，如 API-FOOTBALL）
 * 注意：小程序只能请求 HTTPS 接口，且需要在后台配置域名白名单
 */
function request(url, method = 'GET', data = {}) {
  return new Promise((resolve, reject) => {
    wx.request({
      url: url,
      method: method,
      data: data,
      header: {
        'Content-Type': 'application/json',
      },
      success: (res) => {
        if (res.statusCode === 200) {
          resolve(res.data);
        } else {
          reject(new Error(`HTTP ${res.statusCode}`));
        }
      },
      fail: (err) => {
        reject(err);
      }
    });
  });
}

module.exports = {
  callFunction,
  request,
};
