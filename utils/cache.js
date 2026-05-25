/**
 * 缓存管理工具
 * 本地缓存 + 云端数据结合
 */

/**
 * 设置本地缓存
 */
function set(key, data, expireSeconds = 0) {
  try {
    const value = expireSeconds > 0
      ? { data, expire: Date.now() + expireSeconds * 1000 }
      : data;
    wx.setStorageSync(key, value);
  } catch (e) {
    console.error('缓存写入失败:', key, e);
  }
}

/**
 * 获取本地缓存
 */
function get(key, defaultVal = null) {
  try {
    const value = wx.getStorageSync(key);
    if (!value) return defaultVal;

    // 检查是否过期
    if (value.expire && Date.now() > value.expire) {
      wx.removeStorageSync(key);
      return defaultVal;
    }

    return value.data || value;
  } catch (e) {
    return defaultVal;
  }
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

module.exports = { set, get, remove, clear, cachedCall };
