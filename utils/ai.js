/**
 * AI 调用封装
 * 通过微信云托管 callContainer 调用，无需配置合法域名，API Key 安全存于服务端
 */
const cache = require('./cache');

// 云托管配置
const CLOUD_ENV = 'prod-d9grr1fxj6b00f030';
const CLOUD_SERVICE = 'express-lxtz';

/**
 * 通用云托管请求（callContainer 方式）
 * @param {string} path - 接口路径，如 '/api/ai/deepseek'
 * @param {object} data - 请求数据
 * @returns {Promise<any>}
 */
function callServer(path, data) {
  return new Promise((resolve, reject) => {
    wx.cloud.callContainer({
      config: { env: CLOUD_ENV },
      path: path,
      header: {
        'X-WX-SERVICE': CLOUD_SERVICE,
        'Content-Type': 'application/json',
      },
      method: 'POST',
      data: data,
      success(res) {
        if (res.data && res.data.success) {
          resolve(res.data.content || res.data.data);
        } else {
          reject(new Error(res.data?.error || '服务请求失败'));
        }
      },
      fail(err) {
        reject(new Error('云托管请求失败: ' + err.errMsg));
      },
    });
  });
}

/**
 * 调用 DeepSeek（通过云托管）
 * @param {string} prompt - 提示词
 * @param {object} options - { maxTokens, temperature, cacheKey, cacheExpire }
 * @returns {Promise<string>}
 */
function callDeepSeek(prompt, options = {}) {
  const { maxTokens, temperature, cacheKey = '', cacheExpire = 3600 } = options;

  if (cacheKey) {
    const cached = cache.get(cacheKey);
    if (cached) return Promise.resolve(cached);
  }

  return callServer('/api/ai/deepseek', { prompt, maxTokens, temperature }).then(text => {
    if (cacheKey) cache.set(cacheKey, text, cacheExpire);
    return text;
  });
}

/**
 * 调用豆包（通过云托管，预留）
 */
function callDoubao(prompt, options = {}) {
  const { maxTokens, temperature, cacheKey = '', cacheExpire = 3600 } = options;

  if (cacheKey) {
    const cached = cache.get(cacheKey);
    if (cached) return Promise.resolve(cached);
  }

  return callServer('/api/ai/doubao', { prompt, maxTokens, temperature }).then(text => {
    if (cacheKey) cache.set(cacheKey, text, cacheExpire);
    return text;
  });
}

/**
 * 生成球员/教练详情（履历+风评，一次请求）
 * @param {object} info - { name, nationality, position, club, type }
 * @returns {Promise<{ careerText: string, funText: string }>}
 */
function generatePlayerDetail(info) {
  const cacheKey = `detail_${info.name}_${info.type}`;
  const cached = cache.get(cacheKey);
  if (cached) return Promise.resolve(cached);

  return callServer('/api/ai/player-detail', info).then(data => {
    cache.set(cacheKey, data, 86400);
    return data;
  });
}

module.exports = {
  callDeepSeek,
  callDoubao,
  generatePlayerDetail,
};
