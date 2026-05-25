/**
 * 数据格式化工具
 */

/**
 * 格式化比赛时间
 * @param {string} dateStr - 日期字符串
 * @param {string} format - 格式类型：full / time / date
 */
function formatMatchTime(dateStr, format = 'full') {
  const date = new Date(dateStr);
  if (isNaN(date.getTime())) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hour = String(date.getHours()).padStart(2, '0');
  const minute = String(date.getMinutes()).padStart(2, '0');

  if (format === 'time') return `${hour}:${minute}`;
  if (format === 'date') return `${month}-${day}`;
  return `${month}-${day} ${hour}:${minute}`;
}

/**
 * 格式化比赛状态
 * @param {number} status - 状态码
 * @param {number} minute - 当前分钟
 */
function formatMatchStatus(status, minute = 0) {
  const statusMap = {
    0: '未开赛',
    1: `${minute}'`,
    2: '中场',
    3: '已结束',
    4: '延期',
    5: '取消',
    6: '中断',
  };
  return statusMap[status] || '未知';
}

/**
 * 判断比赛是否进行中
 */
function isMatchLive(status) {
  return status === 1 || status === 2; // 进行中或中场
}

/**
 * 格式化比分
 */
function formatScore(home, away) {
  if (home === null || home === undefined) return 'VS';
  return `${home} : ${away}`;
}

/**
 * 格式化身价（欧元）
 * @param {number} value - 身价值（欧元）
 */
function formatMarketValue(value) {
  if (!value) return '--';
  if (value >= 100000000) return `${(value / 100000000).toFixed(1)}亿`;
  if (value >= 1000000) return `${(value / 1000000).toFixed(0)}万`;
  if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return String(value);
}

/**
 * 格式化日期（今日/明日/昨日）
 */
function formatDateSmart(dateStr) {
  const date = new Date(dateStr);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  const diff = (target - today) / (1000 * 60 * 60 * 24);

  if (diff === 0) return '今天';
  if (diff === 1) return '明天';
  if (diff === -1) return '昨天';

  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${month}-${day} ${weekDays[date.getDay()]}`;
}

module.exports = {
  formatMatchTime,
  formatMatchStatus,
  isMatchLive,
  formatScore,
  formatMarketValue,
  formatDateSmart,
};
