/**
 * 联赛权重配置
 * 权重 > 5 的联赛才会出现在「近期赛事」列表中
 * 首页只显示权重最高的2场最近的比赛
 *
 * 支持 API-FOOTBALL（英文名）和 AIStat（中文名）两种数据源
 * 用 includes 做模糊匹配，覆盖各种可能的名称变体
 */

const LEAGUE_WEIGHTS = [
  // === 10 分：顶级赛事 ===
  { keywords: ['World Cup', '世界杯'], weight: 10 },
  { keywords: ['European Championship', 'Euro', 'UEFA Euro', '欧洲杯'], weight: 10 },
  { keywords: ['UEFA Champions League', 'Champions League', '欧冠'], weight: 10 },
  { keywords: ['Copa America', '美洲杯'], weight: 10 },

  // === 8 分：五大联赛 + 友谊赛 ===
  { keywords: ['Premier League', '英超'], weight: 8 },
  { keywords: ['La Liga', '西甲'], weight: 8 },
  { keywords: ['Serie A', '意甲'], weight: 8 },
  { keywords: ['Bundesliga', '德甲'], weight: 8 },
  { keywords: ['Ligue 1', '法甲'], weight: 8 },
  { keywords: ['Friendly', 'Friendlies', '国际友谊赛', '友谊赛'], weight: 8 },

  // === 6 分：主流联赛/杯赛 ===
  { keywords: ['UEFA Europa League', 'Europa League', '欧联杯', '欧联'], weight: 6 },
  { keywords: ['UEFA Nations League', 'Nations League', '欧国联'], weight: 6 },
  { keywords: ['Chinese Super League', '中超', '中国足球超级联赛'], weight: 8 },
  { keywords: ['FA Cup', '足总杯'], weight: 6 },
  { keywords: ['Copa del Rey', '国王杯'], weight: 6 },
  { keywords: ['Coppa Italia', '意大利杯'], weight: 6 },
  { keywords: ['DFB-Pokal', 'DFB Cup', '德国杯'], weight: 6 },
  { keywords: ['Coupe de France', '法国杯'], weight: 6 },
  { keywords: ['Community Shield', '社区盾'], weight: 6 },
  { keywords: ['UEFA Super Cup', '欧洲超级杯'], weight: 6 },
  { keywords: ['FIFA Club World Cup', 'Club World Cup', '世俱杯'], weight: 10 },
  { keywords: ['Brasileirão', '巴甲', '巴西甲'], weight: 6 },
  { keywords: ['Argentine Primera', '阿甲', '阿根廷甲级'], weight: 4 },
  { keywords: ['CONMEBOL Libertadores', 'Copa Libertadores', '解放者杯', '南美解放者杯'], weight: 6 },
  { keywords: ['CONMEBOL Sudamericana', '南美杯'], weight: 5 },
  { keywords: ['Veikkausliiga', 'Finnish', '芬超'], weight: 4 },
  { keywords: ['CONCACAF Champions Cup', '中北美冠军杯'], weight: 6 },
  { keywords: ['MLS', '美职联'], weight: 6 },
  { keywords: ['Liga MX', '墨西哥超'], weight: 6 },
  { keywords: ['Primeira Liga', 'Liga Portugal', '葡超'], weight: 6 },
  { keywords: ['Eredivisie', '荷甲'], weight: 6 },
  { keywords: ['Turkish Super Lig', 'Süper Lig', 'Super Lig', '土超'], weight: 6 },
  { keywords: ['Scottish Premiership', '苏超'], weight: 6 },
  { keywords: ['Belgian Pro League', 'Jupiler Pro League', '比甲'], weight: 6 },
  { keywords: ['Austrian Bundesliga', '奥甲'], weight: 6 },
  { keywords: ['NBA'], weight: 6 },  // 篮球
  { keywords: ['亚冠精英联赛', '亚冠联赛', 'AFC Champions'], weight: 6 },
  { keywords: ['亚冠二级联赛', 'AFC Cup'], weight: 6 },

  // === 4 分：次级/夏季联赛 ===
  { keywords: ['Eliteserien', 'Norwegian', '挪威超', '挪超'], weight: 4 },
  { keywords: ['Allsvenskan', 'Swedish', '瑞典超'], weight: 4 },
  { keywords: ['Superliga', 'Danish Superliga', '丹麦超'], weight: 4 },
  { keywords: ['J1 League', 'J.League', 'J-League', 'Japan', '日职联', '日职', '日本职业联赛'], weight: 4 },
  { keywords: ['K-League', 'K League', 'Korea', '韩职联', '韩职', '韩国职业联赛'], weight: 4 },
  { keywords: ['中甲', '中国足球甲级联赛'], weight: 4 },
  { keywords: ['中乙', '中国足球乙级联赛'], weight: 3 },
  { keywords: ['英冠', 'Championship', 'EFL Championship'], weight: 4 },
  { keywords: ['英联杯', 'Carabao Cup', 'League Cup'], weight: 4 },
  { keywords: ['西乙', 'Segunda'], weight: 3 },
  { keywords: ['意乙', 'Serie B'], weight: 3 },
  { keywords: ['德乙', '2. Bundesliga'], weight: 3 },
  { keywords: ['法乙', 'Ligue 2'], weight: 3 },
];

/**
 * 获取联赛权重
 * @param {string} leagueName - 联赛名称
 * @returns {number} 权重分数，未匹配返回 0
 */
function getLeagueWeight(leagueName) {
  if (!leagueName) return 0;
  const name = leagueName.toLowerCase();
  for (const item of LEAGUE_WEIGHTS) {
    for (const kw of item.keywords) {
      if (name.includes(kw.toLowerCase())) {
        return item.weight;
      }
    }
  }
  return 0;
}

/**
 * 判断是否为热门联赛（权重 > 5）
 * @param {string} leagueName
 * @returns {boolean}
 */
function isHotLeague(leagueName) {
  return getLeagueWeight(leagueName) > 5;
}

/**
 * 中文联赛名 → 关键词数组（用于客户端过滤 API 返回的错误联赛数据）
 * 注意：AIStat 返回的是中文名，必须同时包含中英文关键词
 */
const LEAGUE_NAME_MAP = {
  '英超': ['Premier League', '英超'],
  '西甲': ['La Liga', '西甲'],
  '意甲': ['Serie A', '意甲'],
  '德甲': ['Bundesliga', '德甲'],
  '法甲': ['Ligue 1', '法甲'],
  '欧冠': ['Champions League', 'UEFA Champions League', '欧冠'],
  '欧联': ['Europa League', 'UEFA Europa League', '欧联'],
  '中超': ['Chinese Super League', '中超'],
  '世界杯': ['World Cup', '世界杯'],
  '欧洲杯': ['European Championship', 'Euro', 'UEFA Euro', '欧洲杯'],
  '日职联': ['J1 League', 'J.League', 'J-League', '日职联', '日职'],
  '韩职联': ['K-League', 'K League', '韩职联', '韩职'],
  '挪威超': ['Eliteserien', 'Norwegian', '挪威超', '挪超'],
  '瑞典超': ['Allsvenskan', 'Swedish', '瑞典超'],
  '丹麦超': ['Superliga', 'Danish Superliga', '丹麦超'],
  '芬超': ['Veikkausliiga', 'Finnish', '芬超'],
  '荷甲': ['Eredivisie', '荷甲'],
  '葡超': ['Primeira Liga', 'Liga Portugal', '葡超'],
  '土超': ['Turkish Super Lig', 'Super Lig', '土超'],
  '苏超': ['Scottish Premiership', '苏超'],
  '比甲': ['Belgian Pro League', 'Jupiler Pro League', '比甲'],
  '奥甲': ['Austrian Bundesliga', '奥甲'],
  '巴甲': ['Brasileirão', '巴甲', '巴西甲'],
  '阿甲': ['Argentine Primera', '阿甲', '阿根廷甲级'],
  '美职联': ['MLS', '美职联'],
  '墨超': ['Liga MX', '墨超'],
  '解放者杯': ['CONMEBOL Libertadores', 'Copa Libertadores', '解放者杯', '南美解放者杯'],
};

/**
 * 根据中文联赛名获取对应的英文关键词数组
 * @param {string} chineseName
 * @returns {string[]}
 */
function getLeagueKeywords(chineseName) {
  return LEAGUE_NAME_MAP[chineseName] || [];
}

/**
 * 检查比赛数据年份是否合理（过滤 API 返回的跨年份脏数据）
 * @param {number} timestamp
 * @param {number} [maxYearDiff=1] 允许的最大年份差
 * @returns {boolean}
 */
function isValidMatchYear(timestamp, maxYearDiff = 1) {
  if (!timestamp || isNaN(timestamp)) return false;
  const currentYear = new Date().getFullYear();
  const matchYear = new Date(timestamp).getFullYear();
  return Math.abs(matchYear - currentYear) <= maxYearDiff;
}

/**
 * 热门赛事最低权重
 */
const HOT_THRESHOLD = 5;

module.exports = {
  LEAGUE_WEIGHTS,
  getLeagueWeight,
  isHotLeague,
  getLeagueKeywords,
  isValidMatchYear,
  HOT_THRESHOLD,
};
