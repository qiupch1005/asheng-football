/**
 * 联赛数据清洗工具 - 严格白名单版
 * 只保留明确在白名单内的联赛，其他全部丢弃
 */

// ===== 垃圾关键词黑名单 =====
const JUNK_KEYWORDS = [
  '指南', '攻略', '预测', '推荐', '分析', '资讯', '新闻',
  '直播', '回放', '集锦', '赛程', '积分榜', '射手榜',
  '转会', '动态', '热点', '焦点', '专题', '评论',
  'guide', 'prediction', 'preview', 'analysis', 'news',
  'schedule', 'standing', 'table', 'transfer', 'highlight',
];

// ===== 严格白名单：只显示这些联赛 =====
const LEAGUE_WHITELIST = {
  // 顶级赛事 (权重10)
  'World Cup':            { zh: '世界杯', weight: 10 },
  'FIFA World Cup':       { zh: '世界杯', weight: 10 },
  'European Championship':{ zh: '欧洲杯', weight: 10 },
  'UEFA Euro':            { zh: '欧洲杯', weight: 10 },
  'UEFA Champions League':{ zh: '欧冠',   weight: 10 },
  'Champions League':     { zh: '欧冠',   weight: 10 },
  'Copa America':         { zh: '美洲杯', weight: 10 },
  'FIFA Club World Cup':  { zh: '世俱杯', weight: 10 },
  'Club World Cup':       { zh: '世俱杯', weight: 10 },

  // 热门联赛 (权重8)
  'Premier League':       { zh: '英超', weight: 8 },
  'English Premier League':{ zh: '英超', weight: 8 },
  'La Liga':              { zh: '西甲', weight: 8 },
  'Primera Division':     { zh: '西甲', weight: 8 },
  'Serie A':              { zh: '意甲', weight: 8 },
  'Bundesliga':           { zh: '德甲', weight: 8 },
  'Ligue 1':              { zh: '法甲', weight: 8 },
  'Chinese Super League': { zh: '中超', weight: 8 },
  '中超':                 { zh: '中超', weight: 8 },

  // 友谊赛
  'Friendly':             { zh: '友谊赛', weight: 8 },
  'Friendlies':           { zh: '友谊赛', weight: 8 },
  'International Friendly': { zh: '友谊赛', weight: 8 },
  'Club Friendly':        { zh: '友谊赛', weight: 8 },
};

// 中文名称映射表（英文名 → 中文名，用于 processLeaguesFull 兜底）
// 尽量覆盖 AIStat 可能返回的英文 league_name
const ZH_NAME_MAP = {
  // === 顶级赛事 ===
  'FIFA World Cup': '世界杯',
  'World Cup': '世界杯',
  'UEFA European Championship': '欧洲杯',
  'European Championship': '欧洲杯',
  'Euro': '欧洲杯',
  'UEFA Euro': '欧洲杯',
  'UEFA Champions League': '欧冠',
  'Champions League': '欧冠',
  'Copa America': '美洲杯',
  'America Cup': '美洲杯',
  'FIFA Club World Cup': '世俱杯',
  'Club World Cup': '世俱杯',

  // === 五大联赛 ===
  'Premier League': '英超',
  'English Premier League': '英超',
  'La Liga': '西甲',
  'Primera Division': '西甲',
  'Serie A': '意甲',
  'Italian Serie A': '意甲',
  'Bundesliga': '德甲',
  'German Bundesliga': '德甲',
  'Ligue 1': '法甲',
  'French Ligue 1': '法甲',

  // === 中超 ===
  'Chinese Super League': '中超',
  'CSL': '中超',

  // === 欧战 ===
  'UEFA Europa League': '欧联杯',
  'Europa League': '欧联杯',
  'UEFA Nations League': '欧国联',
  'Nations League': '欧国联',
  'UEFA Super Cup': '欧洲超级杯',
  'UEFA Europa Conference League': '欧会杯',
  'Europa Conference League': '欧会杯',

  // === 国内杯赛（英格兰）===
  'FA Cup': '足总杯',
  'English FA Cup': '足总杯',
  'FA Community Shield': '社区盾',
  'Community Shield': '社区盾',
  'EFL Cup': '英联杯',
  'Carabao Cup': '英联杯',
  'League Cup': '英联杯',
  'Championship': '英冠',
  'English Championship': '英冠',

  // === 国内杯赛（西班牙）===
  'Copa del Rey': '国王杯',
  'Spanish Copa del Rey': '国王杯',
  'Segunda Division': '西乙',
  'La Liga 2': '西乙',

  // === 国内杯赛（意大利）===
  'Coppa Italia': '意大利杯',
  'Italian Coppa Italia': '意大利杯',
  'Serie B': '意乙',

  // === 国内杯赛（德国）===
  'DFB-Pokal': '德国杯',
  'DFB Cup': '德国杯',
  '2. Bundesliga': '德乙',

  // === 国内杯赛（法国）===
  'Coupe de France': '法国杯',
  'French Cup': '法国杯',
  'Ligue 2': '法乙',

  // === 葡超 ===
  'Primeira Liga': '葡超',
  'Liga Portugal': '葡超',
  'Liga Portugal 1': '葡超',

  // === 荷甲 ===
  'Eredivisie': '荷甲',
  'Dutch Eredivisie': '荷甲',

  // === 土超 ===
  'Süper Lig': '土超',
  'Turkish Super Lig': '土超',
  'Super Lig': '土超',

  // === 苏超 ===
  'Scottish Premiership': '苏超',
  'Scottish Premiership': '苏超',

  // === 比甲 ===
  'Belgian Pro League': '比甲',
  'Jupiler Pro League': '比甲',
  'Belgian First Division A': '比甲',

  // === 奥甲 ===
  'Austrian Bundesliga': '奥甲',
  'Austrian Football Bundesliga': '奥甲',

  // === 巴甲 ===
  'Brasileirão': '巴甲',
  'Campeonato Brasileiro Série A': '巴甲',
  'Brazilian Serie A': '巴甲',

  // === 阿甲 ===
  'Argentine Primera Division': '阿甲',
  'Argentine Primera': '阿甲',
  'Liga Profesional': '阿甲',

  // === 美职联 ===
  'Major League Soccer (MLS)': '美职联',
  'MLS': '美职联',
  'USA MLS': '美职联',

  // === 墨超 ===
  'Liga MX': '墨超',
  'Mexican Liga MX': '墨超',

  // === 日职联 ===
  'J1 League': '日职联',
  'J.League': '日职联',
  'Japan J1 League': '日职联',
  'J-League': '日职联',
  'J League': '日职联',
  'Japan Professional Football League': '日职联',
  'MEIJI YASUDA J1 LEAGUE': '日职联',

  // === 日职乙 ===
  'J2 League': '日职乙',
  'Japan J2 League': '日职乙',

  // === 韩职联 ===
  'K League 1': '韩职联',
  'K-League': '韩职联',
  'K League': '韩职联',
  'South Korea K League 1': '韩职联',
  'K-League 1': '韩职联',

  // === 韩职乙 ===
  'K League 2': '韩职乙',
  'K-League 2': '韩职乙',

  // === 挪威超 ===
  'Eliteserien': '挪威超',
  'Norwegian Eliteserien': '挪威超',
  'Norwegian Premier League': '挪威超',

  // === 瑞典超 ===
  'Allsvenskan': '瑞典超',
  'Swedish Allsvenskan': '瑞典超',

  // === 丹麦超 ===
  'Danish Superliga': '丹麦超',
  'Superliga': '丹麦超',
  'Danish Superliga': '丹麦超',

  // === 芬超 ===
  'Veikkausliiga': '芬超',
  'Finnish Veikkausliiga': '芬超',

  // === 解放者杯 ===
  'Copa Libertadores': '解放者杯',
  'CONMEBOL Libertadores': '解放者杯',

  // === 南美杯 ===
  'Copa Sudamericana': '南美杯',
  'CONMEBOL Sudamericana': '南美杯',

  // === 中北美冠军杯 ===
  'CONCACAF Champions Cup': '中北美冠军杯',
  'CONCACAF Champions League': '中北美冠军杯',

  // === 亚冠 ===
  'AFC Champions League': '亚冠精英联赛',
  'AFC Champions League Elite': '亚冠精英联赛',
  'AFC Cup': '亚冠二级联赛',

  // === 中国联赛 ===
  'China League One': '中甲',
  'China League Two': '中乙',
  'Chinese FA Cup': '中国足协杯',

  // === 女子赛事 ===
  'FIFA Women\'s World Cup': '女足世界杯',
  'UEFA Women\'s Champions League': '女足欧冠',
  'Women\'s Super League': '女超',
  'WSL': '女超',
  'FA Women\'s Super League': '女超',
  'UEFA Women\'s European Championship': '女足欧洲杯',
  'Women\'s European Championship': '女足欧洲杯',

  // === 友谊赛 ===
  'Friendly': '友谊赛',
  'Friendlies': '友谊赛',
  'International Friendly': '友谊赛',
  'Club Friendly': '友谊赛',

  // === 其他国家联赛（常用英文名）===
  'Premier League of Bosnia and Herzegovina': '波黑超',
  'Ekstraklasa': '波兰超',
  'Polish Ekstraklasa': '波兰超',
  'Ligue 1 (Cameroon)': '喀麦隆甲级联赛',
  'Egyptian Premier League': '埃及超',
  'South African Premier Division': '南非超',
  'Nigerian Professional Football League': '尼日利亚超',
  'Moroccan Botola Pro': '摩洛超',
  'Tunisian Ligue Profesionnelle 1': '突尼斯超',
  'Algerian Ligue Profesionnelle 1': '阿尔及利亚超',
};

/**
 * 判断是否为垃圾条目
 */
function isJunkEntry(name) {
  if (!name) return true;
  const lower = name.toLowerCase();
  return JUNK_KEYWORDS.some(kw => lower.includes(kw.toLowerCase()));
}

/**
 * 尝试匹配白名单，返回标准化信息
 * @returns {{zh:string, weight:number}|null}
 */
function matchWhitelist(name, nameEn) {
  const candidates = [name, nameEn].filter(Boolean);

  for (const cand of candidates) {
    const lower = cand.toLowerCase();

    // 1) 英文白名单精确匹配（includes）
    for (const [enKey, info] of Object.entries(LEAGUE_WHITELIST)) {
      if (lower.includes(enKey.toLowerCase())) {
        return info;
      }
    }

    // 2) 中文映射匹配（双向：cand 包含 key/value，或 value 包含 cand）
    for (const [enKey, zhVal] of Object.entries(ZH_NAME_MAP)) {
      if (cand.includes(enKey) || cand.includes(zhVal) || zhVal.includes(cand)) {
        // 找到中文映射后，从白名单取权重
        for (const [wlKey, info] of Object.entries(LEAGUE_WHITELIST)) {
          if (info.zh === zhVal) return info;
        }
        return { zh: zhVal, weight: 6 };
      }
    }
  }

  return null; // 不在白名单
}

/**
 * 清洗联赛数据 — 严格白名单过滤
 * @param {Array} rawList - AIStat原始数据
 * @returns {Array} 标准化后的联赛列表（已去重）
 */
function processLeaguesStrict(rawList) {
  const seen = new Set();
  const result = [];

  for (const c of rawList) {
    const name = c.league_name || c.name || '';
    const nameEn = c.nameEn || '';

    // 1) 黑名单过滤
    if (isJunkEntry(name) || isJunkEntry(nameEn)) continue;

    // 2) 白名单匹配
    const matched = matchWhitelist(name, nameEn);
    if (!matched) continue;

    const id = String(c.league_id || c.id);

    // 3) 去重（按中文名）
    if (seen.has(matched.zh)) continue;
    seen.add(matched.zh);

    result.push({
      id,
      name: matched.zh,
      nameEn: nameEn || name,
      logo: c.logo || c.league_logo || '',
      country: c.country || '',
      weight: matched.weight,
      type: c.type || '',
    });
  }

  // 按权重降序
  result.sort((a, b) => b.weight - a.weight);

  return result;
}

/**
 * 清洗联赛数据 — 全量版（给 explorer 用）
 * 核心策略：league_name 是 AIStat 返回的中文字段，优先直接用
 * @param {Array} rawList - AIStat原始数据
 * @returns {Array} 标准化后的全部联赛列表（全部中文名称）
 */
function processLeaguesFull(rawList) {
  const { getLeagueWeight } = require('../config/league-weights');
  const seen = new Set();
  const result = [];

  // 中文后缀垃圾词（出现在 league_name 末尾的干扰词）
  const JUNK_SUFFIXES = [
    '赛程', '积分', '射手', '助攻', '红黄牌', '数据',
    '直播', '高清', '录像', '集锦', '回放',
    '预测', '分析', '推荐', '情报', '资讯',
    '小组赛', '淘汰赛', '附加赛', '预选赛',
  ];

  for (const c of rawList) {
    // AIStat 原始字段
    const rawNameZh   = (c.league_name || '').trim();
    const rawNameEn   = (c.name || c.nameEn || '').trim();
    const rawCountry   = (c.country || '').trim();
    const rawId        = String(c.league_id || c.id || '');

    // 1) 黑名单过滤（中英文都查）
    if (isJunkEntry(rawNameZh) || isJunkEntry(rawNameEn)) continue;
    if (!rawId) continue;

    // 2) 确定显示名称 —— 优先用 league_name（AIStat 中文名）
    let zhName = '';

    // 策略A：league_name 含中文 → 直接用
    if (rawNameZh && /[\u4e00-\u9fff]/.test(rawNameZh)) {
      zhName = rawNameZh;
      // 清洗末尾垃圾后缀
      for (const suffix of JUNK_SUFFIXES) {
        while (zhName.endsWith(suffix)) {
          zhName = zhName.slice(0, -suffix.length).trim();
        }
      }
    }

    // 策略B：league_name 是英文或未空 → 查白名单映射
    if (!zhName) {
      const wl = matchWhitelist(rawNameZh, rawNameEn);
      if (wl) {
        zhName = wl.zh;
      }
    }

    // 策略C：白名单没匹配 → 在 ZH_NAME_MAP 里做 includes 查找
    if (!zhName) {
      const lowerEn = rawNameEn.toLowerCase();
      for (const [enKey, zhVal] of Object.entries(ZH_NAME_MAP)) {
        if (lowerEn.includes(enKey.toLowerCase())) {
          zhName = zhVal;
          break;
        }
      }
    }

    // 策略D：以上都失败 → 尝试更激进的模糊匹配
    if (!zhName) {
      // 先把英文名的常见变体做标准化
      const normalized = rawNameEn
        .replace(/\(.*?\)/g, '')       // 去括号内容
        .replace(/\|.*$/g, '')           // 去 | 后缀
        .replace(/ - .*$/g, '')         // 去 - 后缀
        .trim()
        .toLowerCase();

      // 在 ZH_NAME_MAP 的 key 里做模糊匹配（normalized 包含 key，或 key 包含 normalized）
      for (const [enKey, zhVal] of Object.entries(ZH_NAME_MAP)) {
        const enKeyLower = enKey.toLowerCase();
        if (normalized.includes(enKeyLower) || enKeyLower.includes(normalized)) {
          zhName = zhVal;
          break;
        }
      }
    }

    // 策略E：真的一点匹配不上 → 不再返回英文，而是标记为"待补充"并记录
    if (!zhName) {
      zhName = rawNameEn || '未知联赛';
      console.warn('[league-filter] 未找到中文名，保留英文:', rawNameEn, '| league_id:', rawId);
    }

    // 3) 计算权重
    const weight = Math.max(getLeagueWeight(rawNameZh), getLeagueWeight(rawNameEn));
    if (weight <= 0) continue;  // 不认识的联赛丢弃

    // 4) 去重（按中文名）
    if (seen.has(zhName)) continue;
    seen.add(zhName);

    result.push({
      id:      rawId,
      name:    zhName,
      nameEn:  rawNameEn || rawNameZh,
      logo:    c.logo || c.league_logo || '',
      country: rawCountry,
      weight,
      type:    c.type || '',
    });
  }

  // 按权重降序
  result.sort((a, b) => b.weight - a.weight);
  return result;
}



/**
 * 将任意联赛名（中文/英文）统一为中文名
 * 供 mapApiMatch 调用，确保全站联赛名都是中文
 */
function toChineseName(rawName, rawNameEn) {
  if (!rawName && !rawNameEn) return '未知联赛';

  // 已经含中文 → 直接返回（清洗末尾垃圾后缀）
  if (rawName && /[一-鿿]/.test(rawName)) {
    let name = rawName.trim();
    const SUFFIXES = ['赛程','积分','射手','助攻','红黄牌','数据','直播','高清','录像','集锦','回放','预测','分析','推荐','情报','资讯','小组赛','淘汰赛','附加赛','预选赛'];
    for (const s of SUFFIXES) {
      while (name.endsWith(s)) name = name.slice(0, -s.length).trim();
    }
    return name || rawName.trim();
  }

  const nameEn = (rawNameEn || rawName || '').trim();

  // 白名单匹配
  const wl = matchWhitelist(rawName || '', nameEn);
  if (wl) return wl.zh;

  // ZH_NAME_MAP 查找
  const lowerEn = nameEn.toLowerCase();
  for (const [enKey, zhVal] of Object.entries(ZH_NAME_MAP)) {
    if (lowerEn.includes(enKey.toLowerCase()) || enKey.toLowerCase().includes(lowerEn)) {
      return zhVal;
    }
  }

  return rawName || rawNameEn || '未知联赛';
}


module.exports = {
  isJunkEntry,
  processLeaguesStrict,
  processLeaguesFull,
  LEAGUE_WHITELIST,
  JUNK_KEYWORDS,
  toChineseName,
};
