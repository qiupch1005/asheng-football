/**
 * 比赛数据映射工具
 * 统一将 API-FOOTBALL / AIStat 原始数据映射为前端标准格式
 *
 * status 统一为数字：0=未开赛 1=进行中 2=中场 3=已结束
 * timestamp 统一为毫秒时间戳
 */

const { getLeagueWeight } = require('../config/league-weights');
const { toChineseName } = require('./league-filter');

/**
 * API-FOOTBALL 状态字符串 → 数字
 */
const STATUS_MAP = {
  'Finished': 3,
  'Not Started': 0,
  'Live': 1,
  'HT': 2,
  'Postponed': 0,
  'Cancelled': 0,
  'AET': 3,       // 加时赛后
  'PEN': 3,       // 点球后
  'AWD': 3,       // 判定胜
  'WO': 3,        // 对手弃权
  'Cancl': 0,     // 取消（简写）
};

/**
 * 数字 status → 中文
 */
const STATUS_TEXT_MAP = {
  0: '未开赛',
  1: '进行中',
  2: '中场',
  3: '已结束',
};

/**
 * 数字 status → CSS class
 */
const STATUS_CLASS_MAP = {
  0: 'not-started',
  1: 'live',
  2: 'live',
  3: 'finished',
};

/**
 * 将 API-FOOTBALL 原始比赛数据映射为前端标准格式
 * 适用于 home.js、match-list.js、match-detail.js 共用
 *
 * @param {object} m - API 原始数据
 * @param {string} [fallbackId] - 兜底 match_id（match-detail 页面用）
 * @returns {object|null} 标准化后的比赛对象，无效数据返回 null
 */
function mapApiMatch(m, fallbackId) {
  if (!m || typeof m !== 'object') {
    return null;
  }

  // === 1. 状态 ===
  const rawStatus = m.match_status || m.fixture?.status?.short || '';
  const status = STATUS_MAP[rawStatus] ?? (typeof rawStatus === 'number' ? rawStatus : 0);
  const isLive = status === 1 || status === 2;
  const statusText = STATUS_TEXT_MAP[status] || '未知';
  const statusClass = STATUS_CLASS_MAP[status] || 'not-started';

  // === 2. 时间 ===
  const matchDate = m.match_date || m.fixture?.date || '';
  const matchTime = m.match_time || '00:00';
  const dateStr = matchDate ? (matchDate + 'T' + matchTime + ':00') : '';
  const timestamp = dateStr ? new Date(dateStr.replace(' ', 'T')).getTime() : 0;

  // === 3. 联赛（强制中文） ===
  const rawLeagueName = m.league_name || m.league?.name || '';
  const rawLeagueNameEn = m.league_name_en || m.league?.name_en || '';
  const leagueName = toChineseName(rawLeagueName, rawLeagueNameEn);
  const leagueId = m.league_id || m.league?.id || '';

  // === 4. 比分（严格处理 null/undefined/空字符串） ===
  const rawHome = m.match_hometeam_score;
  const rawAway = m.match_awayteam_score;
  const homeScore = (rawHome !== null && rawHome !== undefined && rawHome !== '')
    ? parseInt(rawHome) : (m.goals?.home ?? null);
  const awayScore = (rawAway !== null && rawAway !== undefined && rawAway !== '')
    ? parseInt(rawAway) : (m.goals?.away ?? null);

  // === 5. 球队 ===
  const homeName = m.match_hometeam_name || m.teams?.home?.name || '待定';
  const awayName = m.match_awayteam_name || m.teams?.away?.name || '待定';
  const homeLogo = m.team_home_badge || m.teams?.home?.logo || '/static/icons/default-team.png';
  const awayLogo = m.team_away_badge || m.teams?.away?.logo || '/static/icons/default-team.png';

  // === 6. 比赛分钟（仅进行中） ===
  const minute = isLive ? (m.match_live || '') : '';

  return {
    id: m.match_id || m.fixture?.id || m.id || fallbackId || '',
    leagueId,
    leagueName,
    leagueLogo: m.league_logo || m.league?.logo || '',
    leagueWeight: getLeagueWeight(leagueName),
    homeName,
    homeLogo,
    awayName,
    awayLogo,
    homeScore,
    awayScore,
    status,
    statusText,
    statusClass,
    matchTime: matchDate ? (matchDate + ' ' + matchTime) : '',
    timestamp: isNaN(timestamp) ? 0 : timestamp,
    minute,
    isLive,
    // match-detail 额外字段
    venue: m.venue || m.fixture?.venue?.name || '',
    referee: m.referee || '',
    homeRedCards: m.cards?.home?.red || 0,
    awayRedCards: m.cards?.away?.red || 0,
  };
}

module.exports = {
  mapApiMatch,
  STATUS_MAP,
  STATUS_TEXT_MAP,
  STATUS_CLASS_MAP,
};
