/**
 * A胜球赛 - 云托管后端服务
 * 
 * 所有 AI 调用统一通过此服务中转
 * API Key 存在环境变量中，前端不可见
 * 
 * 环境变量（在云托管控制台设置）：
 * - DEEPSEEK_API_KEY: DeepSeek API Key
 * - DOUBAO_API_KEY: 豆包 API Key（后续使用）
 * - DOUBAO_API_URL: 豆包 API 地址（后续使用）
 */

const express = require('express');
const cors = require('cors');
const https = require('https');
const http = require('http');

const app = express();
const PORT = process.env.PORT || 80;

// 中间件
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ========== 通用 HTTP 请求封装（替代 node-fetch）==========

function httpRequest(url, options) {
  return new Promise((resolve, reject) => {
    const req = https.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, json: () => Promise.resolve(json) });
        } catch (e) {
          resolve({ ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, text: () => Promise.resolve(data) });
        }
      });
    });
    req.on('error', reject);
    if (options.body) req.write(options.body);
    req.end();
  });
}

/**
 * 通用 LLM 调用
 * @param {string} apiUrl - API 地址
 * @param {string} apiKey - API Key
 * @param {string} model - 模型名
 * @param {Array} messages - 消息数组
 * @param {object} options - 额外参数
 */
async function callLLM(apiUrl, apiKey, model, messages, options = {}) {
  const { maxTokens = 500, temperature = 0.7 } = options;

  const response = await httpRequest(apiUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: maxTokens,
      temperature,
    }),
    timeout: 30000,
  });

  if (!response.ok) {
    const errData = await response.json().catch(() => ({}));
    throw new Error(`API 返回 ${response.status}: ${errData.error?.message || '未知错误'}`);
  }

  const data = await response.json();
  if (!data.choices || !data.choices[0]) {
    throw new Error('API 返回数据格式异常');
  }

  return data.choices[0].message.content;
}

// ========== AIStat 数据对接 ==========

const AISTAT_KEY = process.env.AISTAT_API_KEY || 'ZQSJtpPrCY7SJpXEp9BZ';

// AIStat 不同数据模块的 Base URL
const AISTAT_BASES = {
  match: 'http://data43.aistat.cn',    // 赛程/实时/球队
  lottery: 'http://data36.aistat.cn',  // 足彩/竞彩/北单
  zhishu: 'http://data61.aistat.cn',   // 指数赔率/情报
};

/**
 * AIStat 通用请求封装
 * @param {string} basePath - 模块名 'match' | 'lottery' | 'zhishu'
 * @param {string} path - API 路径，如 /competitions/queryFixtureByDate
 * @param {object} params - 查询参数
 * @param {object} options - { timeout, parseArray } 额外选项
 * @returns {Promise<object>} AIStat 返回的 JSON 数据
 */
async function callAIStat(basePath, path, params = {}, options = {}) {
  const baseUrl = AISTAT_BASES[basePath] || AISTAT_BASES.match;
  const allParams = { key: AISTAT_KEY, ...params };
  const queryStr = new URLSearchParams(allParams).toString();
  const url = `${baseUrl}${path}?${queryStr}`;

  // 日志（隐藏 key）
  const logParams = new URLSearchParams({ key: '***', ...params }).toString();
  const logUrl = `${baseUrl}${path}?${logParams}`;
  console.log(`[AIStat] 请求: ${logUrl}`);

  const timeout = options.timeout || 15000;

  return new Promise((resolve, reject) => {
    const req = http.request(url, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' },
      timeout,
    }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.state === 'success' || json.code === 0) {
            console.log(`[AIStat] 成功 ${path}`);
            resolve(json);
          } else {
            console.error(`[AIStat] 错误 ${path}:`, JSON.stringify(json).slice(0, 300));
            reject(new Error(`AIStat 错误: ${json.message || json.msg || JSON.stringify(json).slice(0, 200)}`));
          }
        } catch (e) {
          console.error(`[AIStat] 解析失败:`, data.slice(0, 200));
          reject(new Error('AIStat 返回数据解析失败'));
        }
      });
    });
    req.on('error', (err) => {
      console.error(`[AIStat] 请求失败:`, err.message);
      reject(err);
    });
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('AIStat 请求超时'));
    });
    req.end();
  });
}

/**
 * 将 AIStat 比赛数据映射为前端 mapApiMatch() 期望的格式
 * 前端 mapApiMatch() 识别的字段：
 *   match_id, match_date, match_time, match_hometeam_name, match_awayteam_name,
 *   match_hometeam_score, match_awayteam_score, match_status, match_live,
 *   league_id, league_name, league_logo, team_home_badge, team_away_badge,
 *   venue, referee, cards
 *
 * @param {object} m - AIStat 原始比赛数据
 * @returns {object} 映射后的比赛对象
 */
function mapAIStatMatch(m) {
  if (!m || typeof m !== 'object') return null;

  // AIStat status: 0=未开始, 1=进行中, 2=已结束, 3=延期, 4=中断, 5=取消
  // 前端 STATUS_MAP 识别: 'Finished'=3, 'Not Started'=0, 'Live'=1, 'HT'=2
  const statusMap = { 0: 'Not Started', 1: 'Live', 2: 'Finished', 3: 'Postponed', 4: 'Cancelled', 5: 'Cancelled' };
  const matchStatus = statusMap[m.status] ?? 'Not Started';
  const isLive = m.status === 1;

  // AIStat startTime 格式: "2026-05-27 19:00:00"
  const startTime = m.startTime || '';
  const dateParts = startTime.split(' ');
  const matchDate = dateParts[0] || '';    // "2026-05-27"
  const matchTime = (dateParts[1] || '').slice(0, 5); // "19:00"

  // 比分：AIStat 用 fullTimeScore 格式如 "3 : 1" 或 "3-1"，也可能后缀如 "3 : 1 (加时)"
  let homeScore = null, awayScore = null;
  if (m.fullTimeScore) {
    // 只取纯比分部分（数字和分隔符），去掉后缀说明
    const scorePart = m.fullTimeScore.replace(/\s/g, '').match(/^(\d+)[\-:](\d+)/);
    if (scorePart) {
      homeScore = parseInt(scorePart[1]);
      awayScore = parseInt(scorePart[2]);
    }
  }
  if (homeScore === null && m.homeScore !== undefined) homeScore = parseInt(m.homeScore);
  if (awayScore === null && m.awayScore !== undefined) awayScore = parseInt(m.awayScore);

  return {
    match_id: m.id || '',
    match_date: matchDate,
    match_time: matchTime || '00:00',
    match_hometeam_name: m.homeTeamName || '',
    match_awayteam_name: m.awayTeamName || '',
    match_hometeam_score: (homeScore !== null && !isNaN(homeScore)) ? homeScore : '',
    match_awayteam_score: (awayScore !== null && !isNaN(awayScore)) ? awayScore : '',
    match_status: matchStatus,
    match_live: isLive ? (m.minute || '') : '',
    league_id: m.competitionId || '',
    league_name: m.competitionName || '',
    league_logo: m.competitionLogo || '',
    team_home_badge: m.homeTeamLogo || '/static/icons/default-team.png',
    team_away_badge: m.awayTeamLogo || '/static/icons/default-team.png',
    venue: m.venue || '',
    referee: m.referee || '',
    // 额外保留原始字段供 match-detail 使用
    _aistat_raw: {
      halfTimeScore: m.halfTimeScore || '',
      stage: m.stage || '',
      season: m.season || '',
      homeRedCards: m.homeRedCards || 0,
      awayRedCards: m.awayRedCards || 0,
    },
  };
}

// ========== 内存缓存层（减少重复 API 调用）==========

const cache = {};

function getCacheKey(action, params) {
  return `${action}:${JSON.stringify(params)}`;
}

function getCached(key, ttlMs = 300000) {
  const item = cache[key];
  if (!item) return null;
  if (Date.now() - item.time > ttlMs) {
    delete cache[key];
    return null;
  }
  return item.data;
}

function setCache(key, data) {
  cache[key] = { data, time: Date.now() };
}

/**
 * 智能缓存：支持 forceRefresh（下拉刷新用）
 * forceRefresh 时：缓存不满 freshMs 才直接返回，否则重新拉API
 * 这样短时间内多人下拉，只有第一个会真正调API，其他读缓存
 */
function getSmartCached(key, ttlMs, freshMs, isForceRefresh) {
  if (!isForceRefresh) return getCached(key, ttlMs);
  // 强制刷新模式：缓存够新鲜就直接返回
  return getCached(key, freshMs || 30000);
}

// ========== AIStat 路由 ==========

/**
 * 诊断接口 - 测试 AIStat 连接
 * GET /api/football/debug
 */
app.get('/api/football/debug', async (req, res) => {
  const result = {};

  // 1. 查环境变量Key前8位
  const apiKey = AISTAT_KEY || '';
  result.keyPrefix = apiKey ? apiKey.slice(0, 8) + '...' : '未配置';
  result.keyLength = apiKey.length;

  // 2. 测试赛事列表接口
  try {
    const testData = await callAIStat('match', '/competitions/infos', {}, { timeout: 10000 });
    result.competitions = testData.state === 'success' ? `${(testData.competitions || []).length} 个赛事` : '失败';
  } catch (e) {
    result.competitions = '失败: ' + e.message;
  }

  // 3. 测试赛程接口
  try {
    const today = dateToYmd(new Date());
    const fixtureData = await callAIStat('match', '/competitions/queryFixtureByDate', { beginDate: today, endDate: today });
    result.fixtures = fixtureData.state === 'success' ? `${(fixtureData.matchs || []).length} 场比赛` : '失败';
  } catch (e) {
    result.fixtures = '失败: ' + e.message;
  }

  // 4. 测试实时接口
  try {
    const liveData = await callAIStat('match', '/matchs/v2/liveTeamStats');
    result.live = liveData.state === 'success' ? `${(liveData.matchs || []).length} 场进行中` : '失败';
  } catch (e) {
    result.live = '失败: ' + e.message;
  }

  // 5. 测试竞彩接口
  try {
    const lotteryData = await callAIStat('lottery', '/lotteries/jczqOdds');
    result.lottery = lotteryData.state === 'success' ? `${(lotteryData.jczqOdds || []).length} 条竞彩` : '失败';
  } catch (e) {
    result.lottery = '失败: ' + e.message;
  }

  res.json({ success: true, debug: result });
});

/**
 * 获取实时比赛列表（livescore）
 * GET /api/football/live
 */
app.get('/api/football/live', async (req, res) => {
  try {
    const cacheKey = getCacheKey('live_matches', {});
    let data = getCached(cacheKey, 60000); // 实时比赛缓存60秒（AIStat更新频率约10-30秒）
    if (!data) {
      const raw = await callAIStat('match', '/matchs/v2/liveTeamStats');
      // AIStat liveTeamStats 返回所有进行中比赛
      const matchs = (raw.matchs || []).map(m => mapAIStatMatch(m)).filter(Boolean);
      data = matchs;
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取实时比赛失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取指定日期的比赛列表
 * GET /api/football/fixtures?from=2026-05-26&to=2026-05-26&league_id=39
 *
 * 重要：AIStat API 不支持超过3天的日期范围，超出返回 state=error
 * 所以后端自动将大范围拆分为多个3天窗口，并行请求后合并
 */
app.get('/api/football/fixtures', async (req, res) => {
  try {
    const { date, from, to, league_id, refresh } = req.query;

    // 前端传 YYYY-MM-DD 格式，AIStat 需要 YYYYMMDD
    let beginDate, endDate;
    if (date) {
      beginDate = endDate = date.replace(/-/g, '');
    } else {
      beginDate = from ? from.replace(/-/g, '') : dateToYmd(new Date());
      endDate = to ? to.replace(/-/g, '') : beginDate;
    }

    const competitionId = league_id || '';
    const params = { beginDate, endDate, competitionId };
    const cacheKey = getCacheKey('queryFixtureByDate', params);
    const isForceRefresh = refresh === '1';
    let data = getSmartCached(cacheKey, 300000, 30000, isForceRefresh);
    if (!data) {
      // 将日期范围拆分为最多3天的窗口
      const windows = splitDateRange(beginDate, endDate, 3);
      console.log(`[Fixtures] 日期范围 ${beginDate}~${endDate}，拆分为 ${windows.length} 个窗口`);

      // 并行请求所有窗口
      const results = await Promise.all(windows.map(([wBegin, wEnd]) => {
        const wParams = { beginDate: wBegin, endDate: wEnd };
        if (competitionId) wParams.competitionId = competitionId;
        return callAIStat('match', '/competitions/queryFixtureByDate', wParams);
      }));

      // 合并所有窗口的结果
      const allMatchs = [];
      for (const raw of results) {
        const matchs = raw.matchs || [];
        allMatchs.push(...matchs);
      }
      // 按 ID 去重
      const seen = new Set();
      data = allMatchs
        .filter(m => { if (seen.has(m.id)) return false; seen.add(m.id); return true; })
        .map(m => mapAIStatMatch(m))
        .filter(Boolean)
        // 列表视图去掉冗余原始数据，减小体积
        .map(m => { delete m._aistat_raw; return m; });

      // 按日期接近今天排序（最近的比赛优先），并限制返回数量避免超 1MB
      const todayTs = Date.now();
      data.sort((a, b) => {
        const ta = new Date(`${a.match_date}T${a.match_time || '00:00'}`).getTime() || 0;
        const tb = new Date(`${b.match_date}T${b.match_time || '00:00'}`).getTime() || 0;
        return Math.abs(ta - todayTs) - Math.abs(tb - todayTs);
      });
      const MAX_FIXTURES = 400;
      const beforeLimit = data.length;
      if (data.length > MAX_FIXTURES) {
        data = data.slice(0, MAX_FIXTURES);
        console.log(`[Fixtures] 数据量过大(${beforeLimit})，截断为 ${MAX_FIXTURES} 场`);
      }

      setCache(cacheKey, data);
      console.log(`[Fixtures] ${isForceRefresh ? '强制刷新' : '缓存过期'}，拉取 ${data.length} 场比赛`);
    } else {
      console.log(`[Fixtures] 命中缓存，直接返回`);
    }
    console.log(`[Fixtures] 返回 ${data.length} 场比赛，${beginDate} ~ ${endDate}`);
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取比赛列表失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * YYYYMMDD -> Date（本地时区，避免 toISOString 时区偏移）
 */
function ymdToDate(ymd) {
  return new Date(
    parseInt(ymd.slice(0, 4)),
    parseInt(ymd.slice(4, 6)) - 1,
    parseInt(ymd.slice(6, 8))
  );
}

/**
 * Date -> YYYYMMDD（本地时区）
 */
function dateToYmd(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}${m}${d}`;
}

/**
 * 将日期范围拆分为多个最多 maxDays 天的窗口
 * @param {string} beginDate - YYYYMMDD
 * @param {string} endDate - YYYYMMDD
 * @param {number} maxDays - 每个窗口最多天数
 * @returns {Array<[string, string]>} 窗口数组
 */
function splitDateRange(beginDate, endDate, maxDays = 3) {
  const windows = [];
  let current = beginDate;
  let safety = 0;
  while (current <= endDate && safety < 100) {
    safety++;
    const startDate = ymdToDate(current);
    const endWindow = new Date(startDate);
    endWindow.setDate(endWindow.getDate() + maxDays - 1);
    const endLimit = ymdToDate(endDate);
    if (endWindow > endLimit) {
      endWindow.setTime(endLimit.getTime());
    }
    const wBegin = current;
    const wEnd = dateToYmd(endWindow);
    windows.push([wBegin, wEnd]);
    // 移动到下一个窗口
    const nextDate = new Date(endWindow);
    nextDate.setDate(nextDate.getDate() + 1);
    current = dateToYmd(nextDate);
  }
  return windows;
}

/**
 * 获取比赛详情
 * GET /api/football/fixture/:id
 */
app.get('/api/football/fixture/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = getCacheKey('match_detail', { match_id: id });
    let data = getCached(cacheKey, 180000); // 比赛详情缓存3分钟
    if (!data) {
      const raw = await callAIStat('match', '/competitions/fixture', { matchId: id });
      const matchs = raw.matchs || [];
      if (matchs.length === 0) {
        return res.status(404).json({ error: '未找到该比赛' });
      }
      data = mapAIStatMatch(matchs[0]);
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取比赛详情失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取联赛列表
 * GET /api/football/leagues?country_id=41
 */
app.get('/api/football/leagues', async (req, res) => {
  try {
    const cacheKey = getCacheKey('get_leagues', {});
    let data = getCached(cacheKey, 3600000); // 联赛列表缓存1小时
    if (!data) {
      const raw = await callAIStat('match', '/competitions/infos');
      // AIStat 返回 { competitions: [...] }
      // competitionType 是字符串 'league'/'cup'，当前接口全部是体育赛事
      const allComps = raw.competitions || [];
      const footballComps = allComps.map(c => ({
        league_id: c.id,
        league_name: c.name,
        nameEn: c.nameEn || '',
        country: c.country || '',
        logo: c.logo || '',
        type: c.competitionType,
        currSeason: c.currSeason || '',
      }));
      data = footballComps;
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取联赛列表失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取球队信息
 * GET /api/football/team/:id
 * 注意：AIStat 没有专门的球队详情接口，返回基本信息
 */
app.get('/api/football/team/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const cacheKey = getCacheKey('team_info', { team_id: id });
    let data = getCached(cacheKey, 600000);
    if (!data) {
      // AIStat 没有独立球队接口，通过赛事中的球队信息获取
      // 返回提示信息，前端可后续用 AI 生成球队详情
      data = { team_id: id, message: '球队详情暂由AI生成' };
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取球队信息失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取球员信息
 * GET /api/football/player/:id
 * 注意：AIStat 没有专门的球员接口，由前端 AI 生成
 */
app.get('/api/football/player/:id', async (req, res) => {
  try {
    const { id } = req.params;
    res.json({ success: true, data: { player_id: id, message: '球员详情暂由AI生成' } });
  } catch (err) {
    console.error('获取球员信息失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取比赛事件（进球/红黄牌/换人）
 * GET /api/football/events/:fixtureId
 */
app.get('/api/football/events/:fixtureId', async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const cacheKey = getCacheKey('match_events', { match_id: fixtureId });
    let data = getCached(cacheKey, 60000); // 比赛事件缓存1分钟
    if (!data) {
      // 通过比赛详情获取事件信息
      const raw = await callAIStat('match', '/competitions/fixture', { matchId: fixtureId });
      const matchs = raw.matchs || [];
      data = matchs.length > 0 ? matchs[0] : {};
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取比赛事件失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取比赛统计（射门/控球率等）
 * GET /api/football/stats/:fixtureId
 */
app.get('/api/football/stats/:fixtureId', async (req, res) => {
  try {
    const { fixtureId } = req.params;
    const cacheKey = getCacheKey('match_stats', { match_id: fixtureId });
    let data = getCached(cacheKey, 60000); // 比赛统计缓存1分钟
    if (!data) {
      const raw = await callAIStat('match', '/matchs/v2/liveTeamStats', { matchId: fixtureId });
      const matchs = raw.matchs || [];
      data = matchs.length > 0 ? matchs[0] : {};
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取比赛统计失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 搜索球队（AIStat 无搜索接口，返回提示）
 */
app.get('/api/football/search/teams', async (req, res) => {
  try {
    const { search } = req.query;
    if (!search) return res.status(400).json({ error: '缺少 search 参数' });
    // AIStat 没有搜索接口，返回空数组，前端可用 AI 替代
    res.json({ success: true, data: [] });
  } catch (err) {
    console.error('搜索球队失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 搜索球员（AIStat 无搜索接口，返回提示）
 */
app.get('/api/football/search/players', async (req, res) => {
  try {
    const { search } = req.query;
    if (!search) return res.status(400).json({ error: '缺少 search 参数' });
    // AIStat 没有搜索接口，返回空数组
    res.json({ success: true, data: [] });
  } catch (err) {
    console.error('搜索球员失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ========== ESPN NBA 对接 ==========

/**
 * ESPN NBA 通用请求封装
 * 免费，无需 API Key
 * @param {string} path - API 路径，如 /apis/site/v2/sports/basketball/nba/scoreboard?dates=20260525
 */
function callESPNBA(path) {
  const url = `https://site.api.espn.com${path}`;
  console.log('[ESPNBA] 请求:', path);
  return new Promise((resolve, reject) => {
    const req = https.get(url, { headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          resolve(json);
        } catch (e) {
          console.error('[ESPNBA] 解析失败:', data.slice(0, 300));
          reject(new Error('ESPN 返回数据解析失败'));
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(15000, () => { req.destroy(); reject(new Error('ESPN 请求超时')); });
    req.end();
  });
}

/**
 * 将 ESPN 比赛数据映射为前端统一格式
 */
function mapESPNGame(e) {
  const c = e.competitions?.[0];
  if (!c) return null;
  const teams = {};
  (c.competitors || []).forEach(t => {
    const side = t.homeAway === 'home' ? 'home' : 'away';
    teams[side] = t.team;
  });
  const status = e.status?.type?.state || 0;
  // status: 0=未开始, 1=进行中, 2=已结束, 3=推迟/取消
  const isLive = status === 1;
  const isFinished = status === 2;
  const homeScore = c.competitors?.[0]?.score ? parseInt(c.competitors[0].score) : null;
  const awayScore = c.competitors?.[1]?.score ? parseInt(c.competitors[1].score) : null;
  return {
    id: e.id || e.uid || '',
    leagueId: 'nba',
    leagueName: 'NBA',
    homeName: teams.home?.displayName || teams.home?.name || '',
    homeLogo: teams.home?.logo || '',
    awayName: teams.away?.displayName || teams.away?.name || '',
    awayLogo: teams.away?.logo || '',
    status: isLive ? 1 : (isFinished ? 3 : 0),
    statusText: isLive ? '进行中' : (isFinished ? '已结束' : '未开始'),
    statusClass: isLive ? 'live' : (isFinished ? 'finished' : 'not-started'),
    homeScore: isFinished || isLive ? homeScore : null,
    awayScore: isFinished || isLive ? awayScore : null,
    matchTime: (e.date || '').replace('T', ' ').slice(0, 16),
    timestamp: new Date(e.date || '').getTime(),
    minute: isLive ? (e.status?.displayClock || '') : '',
    isLive: isLive,
  };
}

// ========== ESPN NBA 路由 ==========

/**
 * 获取 NBA 今日/指定日期比赛
 * GET /api/nba/scoreboard?dates=20260525
 * dates 格式: YYYYMMDD
 */
app.get('/api/nba/scoreboard', async (req, res) => {
  try {
    const { dates } = req.query;
    const dateStr = dates || dateToYmd(new Date());
    const cacheKey = getCacheKey('nba_scoreboard', { date: dateStr });
    let data = getCached(cacheKey, 30000); // NBA 比分板缓存30秒
    if (!data) {
      data = await callESPNBA(`/apis/site/v2/sports/basketball/nba/scoreboard?dates=${dateStr}`);
      setCache(cacheKey, data);
    }
    const events = (data.events || []).map(e => mapESPNGame(e)).filter(Boolean);
    res.json({ success: true, data: events });
  } catch (err) {
    console.error('[NBA] 获取比分板失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取 NBA 球队信息
 * GET /api/nba/team/:abbr - abbr 如 LAL, GSW
 */
app.get('/api/nba/team/:abbr', async (req, res) => {
  try {
    const { abbr } = req.params;
    const cacheKey = getCacheKey('nba_team', { abbr });
    let data = getCached(cacheKey, 600000); // NBA 球队缓存10分钟
    if (!data) {
      data = await callESPNBA(`/apis/site/v2/sports/basketball/nba/teams/${abbr.toLowerCase()}`);
      setCache(cacheKey, data);
    }
    res.json({ success: true, data: data.team || data });
  } catch (err) {
    console.error('[NBA] 获取球队失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ========== AIStat 专属路由（赔率/竞彩/情报/阵容/积分榜）==========

/**
 * 获取指数赔率（欧赔/亚盘/大小球）
 * GET /api/football/odds?date=20260527&competitionId=1
 */
app.get('/api/football/odds', async (req, res) => {
  try {
    const { date, competitionId } = req.query;
    const dateStr = date || dateToYmd(new Date());
    const params = { date: dateStr };
    if (competitionId) params.competitionId = competitionId;

    const cacheKey = getCacheKey('mainOdds', params);
    let data = getCached(cacheKey, 300000); // 赔率缓存5分钟
    if (!data) {
      const raw = await callAIStat('zhishu', '/zhishu/v1/mainOdds', params);
      data = raw.mainOdds || [];
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取指数赔率失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取竞彩足球赔率
 * GET /api/football/lottery
 */
app.get('/api/football/lottery', async (req, res) => {
  try {
    const cacheKey = getCacheKey('jczqOdds', {});
    let data = getCached(cacheKey, 300000); // 竞彩缓存5分钟
    if (!data) {
      const raw = await callAIStat('lottery', '/lotteries/jczqOdds');
      data = raw.jczqOdds || [];
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取竞彩赔率失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取情报数据（伤停/战力分析等）
 * GET /api/football/intel?date=20260527
 */
app.get('/api/football/intel', async (req, res) => {
  try {
    const { date } = req.query;
    const dateStr = date || dateToYmd(new Date());

    const cacheKey = getCacheKey('qingbao', { date: dateStr });
    let data = getCached(cacheKey, 300000);
    if (!data) {
      const raw = await callAIStat('zhishu', '/qingbao/infos', { date: dateStr });
      data = raw.qingbao || [];
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取情报数据失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取预测首发阵容
 * GET /api/football/lineup?matchIds=768331,768332
 */
app.get('/api/football/lineup', async (req, res) => {
  try {
    const { matchIds } = req.query;
    if (!matchIds) return res.status(400).json({ error: '缺少 matchIds 参数' });

    const cacheKey = getCacheKey('previewStarters', { matchIds });
    let data = getCached(cacheKey, 300000);
    if (!data) {
      const raw = await callAIStat('match', '/matchs/previewStarters', { matchIds });
      data = raw.matchs || [];
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取首发阵容失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 获取积分榜
 * GET /api/football/table?competitionId=1&season=25-26
 */
app.get('/api/football/table', async (req, res) => {
  try {
    const { competitionId, season } = req.query;
    if (!competitionId) return res.status(400).json({ error: '缺少 competitionId 参数' });

    const params = { competitionId };
    if (season) params.season = season;

    const cacheKey = getCacheKey('leagueTables', params);
    let data = getCached(cacheKey, 600000); // 积分榜缓存10分钟
    if (!data) {
      const raw = await callAIStat('match', '/competitions/leagueTables', params);
      data = raw.leagueTables || [];
      setCache(cacheKey, data);
    }
    res.json({ success: true, data });
  } catch (err) {
    console.error('获取积分榜失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ========== 缓存管理路由 ==========

/**
 * 查看缓存状态（调试用，上线前删除）
 */
app.get('/api/cache/status', (req, res) => {
  const keys = Object.keys(cache);
  res.json({
    cacheCount: keys.length,
    keys: keys,
    entries: keys.map(k => ({ key: k, age: Date.now() - cache[k].time + 'ms' })),
  });
});

/**
 * 清除缓存（调试用，上线前删除）
 */
app.get('/api/cache/clear', (req, res) => {
  Object.keys(cache).forEach(k => delete cache[k]);
  res.json({ success: true, message: '缓存已清除' });
});

/**
 * API 直连调试
 * GET /api/debug/football-test?endpoint=/competitions/queryFixtureByDate&beginDate=20260527&endDate=20260527
 */
app.get('/api/debug/football-test', async (req, res) => {
  try {
    const endpoint = req.query.endpoint || '/competitions/infos';
    const extraParams = { ...req.query };
    delete extraParams.endpoint;
    const data = await callAIStat('match', endpoint, extraParams);
    res.json({ success: true, endpoint, params: extraParams, data });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ========== 路由 ==========

/**
 * 版本标记（用于确认部署是否生效）
 */
const DEPLOY_VERSION = '2026-05-28-v7-size-limit';
app.get('/api/version', (req, res) => {
  res.json({
    version: DEPLOY_VERSION,
    nodeEnv: process.env.NODE_ENV || 'unknown',
    hasSplitDateRange: typeof splitDateRange === 'function',
    time: new Date().toISOString(),
  });
});

/**
 * 健康检查
 */
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

/**
 * DeepSeek AI 调用
 * POST /api/ai/deepseek
 * Body: { prompt, systemPrompt?, maxTokens?, temperature? }
 */
app.post('/api/ai/deepseek', async (req, res) => {
  try {
    const apiKey = process.env.DEEPSEEK_API_KEY || 'sk-4c31bc4f2b9e4943b288ad308ed2900b';
    if (!apiKey) {
      return res.status(500).json({ error: 'DeepSeek API Key 未配置' });
    }

    const { prompt, systemPrompt, maxTokens, temperature } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: '缺少 prompt 参数' });
    }

    const messages = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    } else {
      messages.push({
        role: 'system',
        content: '你是一位资深体育解说员和足球评论员，擅长用简洁有趣的方式介绍球员和教练。',
      });
    }
    messages.push({ role: 'user', content: prompt });

    const result = await callLLM(
      'https://api.deepseek.com/v1/chat/completions',
      apiKey,
      'deepseek-chat',
      messages,
      { maxTokens: maxTokens || 500, temperature: temperature || 0.7 }
    );

    res.json({ success: true, content: result });
  } catch (err) {
    console.error('DeepSeek 调用失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 豆包 AI 调用（预留）
 * POST /api/ai/doubao
 * Body: { prompt, systemPrompt?, maxTokens?, temperature? }
 */
app.post('/api/ai/doubao', async (req, res) => {
  try {
    const apiKey = process.env.DOUBAO_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: '豆包 API Key 未配置，请在云托管控制台设置 DOUBAO_API_KEY 环境变量' });
    }

    const apiUrl = process.env.DOUBAO_API_URL || 'https://ark.cn-beijing.volces.com/api/v3/chat/completions';
    const model = process.env.DOUBAO_MODEL || 'doubao-pro-32k';

    const { prompt, systemPrompt, maxTokens, temperature } = req.body;
    if (!prompt) {
      return res.status(400).json({ error: '缺少 prompt 参数' });
    }

    const messages = [];
    if (systemPrompt) {
      messages.push({ role: 'system', content: systemPrompt });
    }
    messages.push({ role: 'user', content: prompt });

    const result = await callLLM(
      apiUrl,
      apiKey,
      model,
      messages,
      { maxTokens: maxTokens || 500, temperature: temperature || 0.7 }
    );

    res.json({ success: true, content: result });
  } catch (err) {
    console.error('豆包调用失败:', err.message);
    res.status(500).json({ error: err.message });
  }
});

/**
 * 生成球员/教练详情（职业履历 + 趣味风评）
 * POST /api/ai/player-detail
 * Body: { name, nationality, position?, club?, type: 'player'|'coach' }
 */
app.post('/api/ai/player-detail', async (req, res) => {
  try {
    const { name, nationality, position, club, type } = req.body;

    // ===== 输入校验 + 日志 =====
    console.log('收到 player-detail 请求:', JSON.stringify(req.body));

    if (!name || typeof name !== 'string' || !name.trim()) {
      return res.status(400).json({ error: '缺少或无效的 name 参数' });
    }

    // 安全截断，防止超长输入
    const safeStr = (v, maxLen = 50) => (v && typeof v === 'string') ? v.trim().slice(0, maxLen) : '';

    const safeName       = safeStr(name, 30);
    const safeNationality = safeStr(nationality, 30);
    const safePosition   = safeStr(position, 20);
    const safeClub       = safeStr(club, 50);
    const safeType       = (type === 'coach') ? 'coach' : 'player';

    const apiKey = process.env.DEEPSEEK_API_KEY || 'sk-4c31bc4f2b9e4943b288ad308ed2900b';
    if (!apiKey) {
      return res.status(500).json({ error: 'DEEPSEEK_API_KEY 未配置' });
    }

    const typeLabel = safeType === 'coach' ? '教练' : '球员';
    const baseInfo  = `${typeLabel}：${safeName}，国籍：${safeNationality}`
      + (safePosition ? `，位置：${safePosition}` : '')
      + (safeClub     ? `，所属俱乐部：${safeClub}` : '');

    console.log('构造 baseInfo:', baseInfo);

    // 并行生成两段内容
    const [careerText, funText] = await Promise.all([
      // ===== 职业履历（时间线分段，纯客观） =====
      callLLM(
        'https://api.deepseek.com/v1/chat/completions',
        apiKey,
        'deepseek-chat',
        [
          {
            role: 'system',
            content: '你是一位严谨的体育数据编辑，擅长整理运动员履历。你只写客观事实，不加入任何主观评价和个人感情色彩。',
          },
          {
            role: 'user',
            content: `请为以下${typeLabel}整理一份职业履历（300字以内）：\n${baseInfo}\n\n格式要求（严格遵守）：\n- 第一行：基本信息（出生年份、国籍、身高、位置等，一句话概括）\n- 之后每一行一个时间段，格式：年份 - 球队/赛事：关键事件\n- 每个时间段只写客观事实：转会、进球数、冠军、个人奖项等\n- 每条必须换行，绝对不要写成一段连续的散文\n- 绝对不要写"他是伟大的球员"、"他展现了卓越的天赋"这类主观评价\n- 绝对不要用感叹号、修辞手法、感情色彩的词语\n- 只输出正文，不要标题`,
          },
        ],
        { maxTokens: 500, temperature: 0.5 }
      ),
      // ===== 趣味风评（多人点评合集） =====
      callLLM(
        'https://api.deepseek.com/v1/chat/completions',
        apiKey,
        'deepseek-chat',
        [
          {
            role: 'system',
            content: '你是一位脑洞大开的足球文化博主，对足球圈的名人名言、球迷梗、经典吐槽如数家珍。',
          },
          {
            role: 'user',
            content: `请为以下${typeLabel}写一段趣味风评（300字以内），必须严格遵守以下格式：\n${baseInfo}\n\n格式要求（非常重要）：\n- 输出4条点评，每条占一行，每条格式为：【角色名】点评内容\n- 4个角色分别从以下选择：解说员（如贺炜/黄健翔）、退役球星、对手球迷、疯狂死忠粉、路人、足坛评论员\n- 每条点评1句话，15-30字，风格要不同：有人专业、有人毒舌、有人搞笑、有人真情实感\n- 必须提到球迷圈内的绰号或经典梗\n- 最后一行单独写：一句话总结：xxxx\n- 绝对不要输出其他任何多余内容，严格遵守格式`,
          },
        ],
        { maxTokens: 500, temperature: 0.85 }
      ),
    ]);

    console.log('AI 生成成功，career 长度:', careerText.length, 'fun 长度:', funText.length);

    res.json({
      success: true,
      data: { careerText, funText },
    });

  } catch (err) {
    console.error('人物详情生成失败:', err.message, err.stack);
    res.status(500).json({ error: err.message });
  }
});

// 启动服务
app.listen(PORT, () => {
  console.log(`A胜球赛服务已启动，端口: ${PORT}`);
});
