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
        // GET 接口可能直接返回数组，没有 success 字段
        if (res.data && res.data.success !== undefined) {
          if (res.data.success) {
            resolve(res.data.content || res.data.data);
          } else {
            reject(new Error(res.data.error || '服务请求失败'));
          }
        } else {
          // 直接返回数据（如数组）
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

// ========== NBA 数据接口（ESPN，免费）==========

/**
 * 获取 NBA 今日/指定日期比赛
 * @param {string} dates - 日期格式 YYYYMMDD，默认今天
 * @returns {Promise<Array>}
 */
function getNBAScoreboard(dates) {
  const d = dates || new Date().getFullYear() + String(new Date().getMonth()+1).padStart(2,'0') + String(new Date().getDate()).padStart(2,'0');
  return callServer(`/api/nba/scoreboard?dates=${d}`, null, 'GET');
}

/**
 * 获取 NBA 球队信息
 * @param {string} abbr - 球队缩写，如 LAL, GSW
 * @returns {Promise<object>}
 */
function getNBATeam(abbr) {
  return callServer(`/api/nba/team/${abbr}`, null, 'GET');
}

// ========== API-FOOTBALL 数据接口（已迁移到 AIStat）==========

/**
 * 获取实时比赛列表
 * @returns {Promise<Array>}
 */
function getLiveMatches() {
  return callServer('/api/football/live', null, 'GET');
}

/**
 * 获取指定日期比赛
 * @param {string} from - 开始日期 YYYY-MM-DD
 * @param {string} to - 结束日期 YYYY-MM-DD
 * @param {number} league_id - 联赛ID（可选）
 * @returns {Promise<Array>}
 */
function getFixtures(from, to, league_id) {
  let path = '/api/football/fixtures?';
  const params = [];
  if (from) params.push(`from=${from}`);
  if (to) params.push(`to=${to}`);
  if (league_id) params.push(`league_id=${league_id}`);
  path += params.join('&');
  return callServer(path, null, 'GET');
}

/**
 * 获取比赛详情
 * @param {number} matchId - 比赛ID
 * @returns {Promise<object>}
 */
function getFixtureDetail(matchId) {
  return callServer(`/api/football/fixture/${matchId}`, null, 'GET');
}

/**
 * 获取联赛列表
 * @param {number} country_id - 国家ID（可选）
 * @returns {Promise<Array>}
 */
function getLeagues(country_id) {
  let path = '/api/football/leagues';
  if (country_id) path += `?country_id=${country_id}`;
  return callServer(path, null, 'GET');
}

/**
 * 获取球队信息
 * @param {number} teamId - 球队ID
 * @returns {Promise<object>}
 */
function getTeam(teamId) {
  return callServer(`/api/football/team/${teamId}`, null, 'GET');
}

/**
 * 获取球员信息
 * @param {number} playerId - 球员ID
 * @returns {Promise<object>}
 */
function getPlayer(playerId) {
  return callServer(`/api/football/player/${playerId}`, null, 'GET');
}

/**
 * 获取比赛事件
 * @param {number} fixtureId - 比赛ID
 * @returns {Promise<Array>}
 */
function getFixtureEvents(fixtureId) {
  return callServer(`/api/football/events/${fixtureId}`, null, 'GET');
}

/**
 * 获取比赛统计
 * @param {number} fixtureId - 比赛ID
 * @returns {Promise<Array>}
 */
function getFixtureStats(fixtureId) {
  return callServer(`/api/football/stats/${fixtureId}`, null, 'GET');
}

/**
 * 搜索球队
 * @param {string} keyword - 搜索关键词
 * @returns {Promise<Array>}
 */
function searchTeams(keyword) {
  return callServer(`/api/football/search/teams?search=${encodeURIComponent(keyword)}`, null, 'GET');
}

/**
 * 搜索球员
 * @param {string} keyword - 搜索关键词
 * @returns {Promise<Array>}
 */
function searchPlayers(keyword) {
  return callServer(`/api/football/search/players?search=${encodeURIComponent(keyword)}`, null, 'GET');
}

// ========== AIStat 专属接口（竞彩/赔率/情报/阵容/积分榜）==========

/**
 * 获取指数赔率（欧赔/亚盘/大小球）
 * @param {string} date - 日期 YYYYMMDD（可选，默认今天）
 * @param {number} competitionId - 赛事ID（可选）
 * @returns {Promise<Array>}
 */
function getOdds(date, competitionId) {
  let path = '/api/football/odds?';
  const params = [];
  if (date) params.push(`date=${date}`);
  if (competitionId) params.push(`competitionId=${competitionId}`);
  path += params.join('&');
  return callServer(path, null, 'GET');
}

/**
 * 获取竞彩足球赔率
 * @returns {Promise<Array>}
 */
function getLotteryOdds() {
  return callServer('/api/football/lottery', null, 'GET');
}

/**
 * 获取情报数据（伤停/战力分析等）
 * @param {string} date - 日期 YYYYMMDD（可选，默认今天）
 * @returns {Promise<Array>}
 */
function getIntel(date) {
  let path = '/api/football/intel';
  if (date) path += `?date=${date}`;
  return callServer(path, null, 'GET');
}

/**
 * 获取预测首发阵容
 * @param {string} matchIds - 比赛ID，多个用逗号分隔
 * @returns {Promise<Array>}
 */
function getLineup(matchIds) {
  return callServer(`/api/football/lineup?matchIds=${matchIds}`, null, 'GET');
}

/**
 * 获取积分榜
 * @param {number} competitionId - 赛事ID
 * @param {string} season - 赛季，如 "25-26"（可选）
 * @returns {Promise<Array>}
 */
function getLeagueTable(competitionId, season) {
  let path = `/api/football/table?competitionId=${competitionId}`;
  if (season) path += `&season=${season}`;
  return callServer(path, null, 'GET');
}

module.exports = {
  callDeepSeek,
  callDoubao,
  generatePlayerDetail,
  getLiveMatches,
  getFixtures,
  getFixtureDetail,
  getLeagues,
  getTeam,
  getPlayer,
  getFixtureEvents,
  getFixtureStats,
  searchTeams,
  searchPlayers,
  getNBAScoreboard,
  getNBATeam,
  // AIStat 专属
  getOdds,
  getLotteryOdds,
  getIntel,
  getLineup,
  getLeagueTable,
};
