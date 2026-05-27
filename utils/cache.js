/**
 * 缓存管理工具
 * 本地缓存 + 云端数据结合
 * 支持 stale-while-revalidate 模式：先返回缓存，后台静默刷新
 */

// ========== 缓存过期时间配置（秒）==========
const CACHE_TTL = {
  fixtures: 15 * 60,      // 赛程数据：15分钟
  liveMatches: 60,         // 实时比分：1分钟（AIStat 约10-30秒更新）
  matchDetail: 3 * 60,    // 比赛详情：3分钟
  leagueList: 60 * 60,    // 联赛列表：1小时
  odds: 5 * 60,           // 赔率：5分钟
  intel: 5 * 60,          // 情报：5分钟
  lottery: 5 * 60,        // 竞彩：5分钟
  teamInfo: 10 * 60,      // 球队信息：10分钟
};

/**
 * 设置本地缓存
 */
function set(key, data, expireSeconds = 0) {
  try {
    const value = expireSeconds > 0
      ? { data, expire: Date.now() + expireSeconds * 1000, savedAt: Date.now() }
      : data;
    wx.setStorageSync(key, value);
  } catch (e) {
    console.error('缓存写入失败:', key, e);
  }
}

/**
 * 获取本地缓存
 * @returns {{ data, isExpired, age }} | null
 *   - data: 缓存数据
 *   - isExpired: 是否已过期（用于 stale-while-revalidate）
 *   - age: 缓存年龄（毫秒）
 */
function getWithMeta(key) {
  try {
    const value = wx.getStorageSync(key);
    if (!value || !value.data) return null;

    const isExpired = value.expire ? Date.now() > value.expire : false;
    const age = Date.now() - (value.savedAt || Date.now());

    if (isExpired) {
      // 已过期，删除缓存，但返回数据让调用者决定是否先用旧数据
      wx.removeStorageSync(key);
      return { data: value.data, isExpired: true, age };
    }

    return { data: value.data, isExpired: false, age };
  } catch (e) {
    return null;
  }
}

/**
 * 获取本地缓存（简单版，返回数据或默认值）
 */
function get(key, defaultVal = null) {
  const meta = getWithMeta(key);
  if (!meta || meta.isExpired) return defaultVal;
  return meta.data;
}

/**
 * 删除缓存
 */
function remove(key) {
  try {
    wx.removeStorageSync(key);
  } catch (e) {}
}

/**
 * 清除所有缓存
 */
function clear() {
  try {
    wx.clearStorageSync();
  } catch (e) {}
}

/**
 * 获取带缓存的云函数调用
 * 先读本地缓存，过期则调云函数并更新缓存
 */
async function cachedCall(key, functionName, data = {}, expireSeconds = 300) {
  const cached = get(key);
  if (cached && cached._mock !== true) return cached;

  const result = await require('./request').callFunction(functionName, data, { loading: false });
  set(key, result, expireSeconds);
  return result;
}

/**
 * 带缓存的云托管请求（stale-while-revalidate 模式）
 *
 * 策略：
 * 1. 有未过期缓存 → 直接返回，不请求网络
 * 2. 有过期缓存 → 立即返回旧数据，同时在后台静默刷新
 * 3. 无缓存 → 请求网络，写入缓存后返回
 *
 * @param {string} cacheKey - 缓存 key
 * @param {string} path - 云托管接口路径
 * @param {number} ttl - 缓存时间（秒）
 * @param {boolean} forceRefresh - 强制刷新（下拉刷新时用）
 * @returns {Promise<any>}
 */
async function cachedServerGet(cacheKey, path, ttl = CACHE_TTL.fixtures, forceRefresh = false) {
  const meta = getWithMeta(cacheKey);

  // 强制刷新：跳过缓存
  if (forceRefresh) {
    const result = await require('./request').callServer(path, null, 'GET');
    set(cacheKey, result, ttl);
    return { data: result, fromCache: false };
  }

  // 命中未过期缓存：直接返回
  if (meta && !meta.isExpired) {
    console.log('[缓存] 命中:', cacheKey, '年龄:', Math.round(meta.age / 1000) + 's');
    return { data: meta.data, fromCache: true };
  }

  // 有过期缓存：先返回旧数据，后台刷新
  if (meta && meta.isExpired) {
    console.log('[缓存] 过期，后台刷新:', cacheKey);
    // 静默刷新（不 await，让旧数据先渲染）
    require('./request').callServer(path, null, 'GET').then(freshData => {
      set(cacheKey, freshData, ttl);
      console.log('[缓存] 后台刷新完成:', cacheKey);
    }).catch(err => {
      console.warn('[缓存] 后台刷新失败:', cacheKey, err.message);
    });
    return { data: meta.data, fromCache: true };
  }

  // 无缓存：请求网络
  const result = await require('./request').callServer(path, null, 'GET');
  set(cacheKey, result, ttl);
  return { data: result, fromCache: false };
}

/**
 * 格式化缓存年龄为友好文字
 * @param {number} ms - 毫秒
 * @returns {string} 如 "刚刚" / "3分钟前" / "1小时前"
 */
function formatAge(ms) {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return '刚刚';
  const min = Math.floor(sec / 60);
  if (min < 60) return min + '分钟前';
  const hr = Math.floor(min / 60);
  if (hr < 24) return hr + '小时前';
  return Math.floor(hr / 24) + '天前';
}

module.exports = { set, get, getWithMeta, remove, clear, cachedCall, cachedServerGet, CACHE_TTL, formatAge };
