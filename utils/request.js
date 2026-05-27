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

// 云托管配置
const CLOUD_ENV = 'prod-d9grr1fxj6b00f030';
const CLOUD_SERVICE = 'express-lxtz';

/**
 * 通用云托管请求（callContainer 方式）
 * @param {string} path - 接口路径
 * @param {object} data - 请求数据（GET时传null）
 * @param {string} method - 请求方法，默认 POST
 * @returns {Promise<any>}
 */
function callServer(path, data, method = 'POST') {
  return new Promise((resolve, reject) => {
    const options = {
      config: { env: CLOUD_ENV },
      path: path,
      header: {
        'X-WX-SERVICE': CLOUD_SERVICE,
        'Content-Type': 'application/json',
      },
      method: method,
      success(res) {
        if (res.data && res.data.success !== undefined) {
          if (res.data.success) {
            resolve(res.data.content || res.data.data);
          } else {
            reject(new Error(res.data.error || '服务请求失败'));
          }
        } else if (res.statusCode >= 400) {
          // HTTP 错误码但没有 success 字段（如服务端 500 直接返回 {error: "xxx"}）
          reject(new Error(res.data?.error || `HTTP ${res.statusCode}`));
        } else {
          resolve(res.data);
        }
      },
      fail(err) {
        reject(new Error('云托管请求失败: ' + err.errMsg));
      },
    };
    if (data && method === 'POST') options.data = data;
    wx.cloud.callContainer(options);
  });
}

module.exports = {
  callFunction,
  request,
  callServer,
};
