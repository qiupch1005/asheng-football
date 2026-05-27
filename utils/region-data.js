/**
 * 国家 → 大洲 映射表
 * 覆盖 AIStat 返回的主要足球国家
 */
const COUNTRY_TO_CONTINENT = {
  // 欧洲
  'England': '欧洲', 'United Kingdom': '欧洲', 'UK': '欧洲',
  'Spain': '欧洲', 'Italy': '欧洲', 'Germany': '欧洲',
  'France': '欧洲', 'Portugal': '欧洲', 'Netherlands': '欧洲',
  'Russia': '欧洲', 'Turkey': '欧洲', 'Belgium': '欧洲',
  'Scotland': '欧洲', 'Austria': '欧洲', 'Switzerland': '欧洲',
  'Sweden': '欧洲', 'Norway': '欧洲', 'Denmark': '欧洲',
  'Finland': '欧洲', 'Poland': '欧洲', 'Greece': '欧洲',
  'Czech Republic': '欧洲', 'Czechia': '欧洲', 'Croatia': '欧洲',
  'Serbia': '欧洲', 'Ukraine': '欧洲', 'Hungary': '欧洲',
  'Romania': '欧洲', 'Bulgaria': '欧洲', 'Slovakia': '欧洲',
  'Slovenia': '欧洲', 'Iceland': '欧洲', 'Ireland': '欧洲',
  'Wales': '欧洲', 'Northern Ireland': '欧洲',
  'Belarus': '欧洲', 'Estonia': '欧洲', 'Latvia': '欧洲',
  'Lithuania': '欧洲', 'Moldova': '欧洲', 'Albania': '欧洲',
  'Bosnia and Herzegovina': '欧洲', 'Montenegro': '欧洲',
  'North Macedonia': '欧洲', 'Kosovo': '欧洲', 'Malta': '欧洲',
  'Cyprus': '欧洲', 'Luxembourg': '欧洲', 'Faroe Islands': '欧洲',
  'Gibraltar': '欧洲', 'Andorra': '欧洲', 'Liechtenstein': '欧洲',
  'San Marino': '欧洲', 'Monaco': '欧洲', 'Kazakhstan': '欧洲',
  'Azerbaijan': '欧洲', 'Armenia': '欧洲', 'Georgia': '欧洲',
  'Israel': '欧洲',
  // 中文别名
  '英格兰': '欧洲', '西班牙': '欧洲', '意大利': '欧洲',
  '德国': '欧洲', '法国': '欧洲', '葡萄牙': '欧洲',
  '荷兰': '欧洲', '俄罗斯': '欧洲', '土耳其': '欧洲',
  '比利时': '欧洲', '苏格兰': '欧洲', '奥地利': '欧洲',
  '瑞士': '欧洲', '瑞典': '欧洲', '挪威': '欧洲',
  '丹麦': '欧洲', '芬兰': '欧洲', '波兰': '欧洲',
  '希腊': '欧洲', '捷克': '欧洲', '克罗地亚': '欧洲',
  '塞尔维亚': '欧洲', '乌克兰': '欧洲', '匈牙利': '欧洲',
  '罗马尼亚': '欧洲', '保加利亚': '欧洲', '斯洛伐克': '欧洲',
  '斯洛文尼亚': '欧洲', '冰岛': '欧洲', '爱尔兰': '欧洲',
  '威尔士': '欧洲', '北爱尔兰': '欧洲', '白俄罗斯': '欧洲',
  '爱沙尼亚': '欧洲', '拉脱维亚': '欧洲', '立陶宛': '欧洲',
  '摩尔多瓦': '欧洲', '阿尔巴尼亚': '欧洲', '波黑': '欧洲',
  '黑山': '欧洲', '北马其顿': '欧洲', '科索沃': '欧洲',
  '马耳他': '欧洲', '塞浦路斯': '欧洲', '卢森堡': '欧洲',
  '法罗群岛': '欧洲', '直布罗陀': '欧洲', '安道尔': '欧洲',
  '列支敦士登': '欧洲', '圣马力诺': '欧洲', '摩纳哥': '欧洲',
  '哈萨克斯坦': '欧洲', '阿塞拜疆': '欧洲', '亚美尼亚': '欧洲',
  '格鲁吉亚': '欧洲', '以色列': '欧洲',

  // 亚洲
  'China': '亚洲', 'Japan': '亚洲', 'South Korea': '亚洲',
  'Saudi Arabia': '亚洲', 'Iran': '亚洲', 'Qatar': '亚洲',
  'UAE': '亚洲', 'United Arab Emirates': '亚洲', 'Australia': '亚洲',
  'Thailand': '亚洲', 'Vietnam': '亚洲', 'Malaysia': '亚洲',
  'Indonesia': '亚洲', 'India': '亚洲', 'Uzbekistan': '亚洲',
  'Iraq': '亚洲', 'Jordan': '亚洲', 'Syria': '亚洲',
  'Lebanon': '亚洲', 'Kuwait': '亚洲', 'Bahrain': '亚洲',
  'Oman': '亚洲', 'Palestine': '亚洲', 'Yemen': '亚洲',
  'Singapore': '亚洲', 'Philippines': '亚洲', 'Myanmar': '亚洲',
  'Cambodia': '亚洲', 'Laos': '亚洲', 'Brunei': '亚洲',
  'Timor-Leste': '亚洲', 'Nepal': '亚洲', 'Bhutan': '亚洲',
  'Bangladesh': '亚洲', 'Sri Lanka': '亚洲', 'Maldives': '亚洲',
  'Pakistan': '亚洲', 'Afghanistan': '亚洲', 'Tajikistan': '亚洲',
  'Turkmenistan': '亚洲', 'Kyrgyzstan': '亚洲', 'Mongolia': '亚洲',
  'North Korea': '亚洲', 'Chinese Taipei': '亚洲', 'Hong Kong': '亚洲',
  'Macau': '亚洲', 'Guam': '亚洲',
  // 中文别名
  '中国': '亚洲', '日本': '亚洲', '韩国': '亚洲',
  '沙特阿拉伯': '亚洲', '沙特': '亚洲', '伊朗': '亚洲',
  '卡塔尔': '亚洲', '阿联酋': '亚洲', '澳大利亚': '亚洲',
  '泰国': '亚洲', '越南': '亚洲', '马来西亚': '亚洲',
  '印尼': '亚洲', '印度尼西亚': '亚洲', '印度': '亚洲',
  '乌兹别克斯坦': '亚洲', '伊拉克': '亚洲', '约旦': '亚洲',
  '叙利亚': '亚洲', '黎巴嫩': '亚洲', '科威特': '亚洲',
  '巴林': '亚洲', '阿曼': '亚洲', '巴勒斯坦': '亚洲',
  '也门': '亚洲', '新加坡': '亚洲', '菲律宾': '亚洲',
  '缅甸': '亚洲', '柬埔寨': '亚洲', '老挝': '亚洲',
  '文莱': '亚洲', '东帝汶': '亚洲', '尼泊尔': '亚洲',
  '不丹': '亚洲', '孟加拉': '亚洲', '斯里兰卡': '亚洲',
  '马尔代夫': '亚洲', '巴基斯坦': '亚洲', '阿富汗': '亚洲',
  '塔吉克斯坦': '亚洲', '土库曼斯坦': '亚洲', '吉尔吉斯斯坦': '亚洲',
  '蒙古': '亚洲', '朝鲜': '亚洲', '中国台湾': '亚洲',
  '中国香港': '亚洲', '中国澳门': '亚洲', '关岛': '亚洲',

  // 南美洲
  'Brazil': '南美洲', 'Argentina': '南美洲', 'Uruguay': '南美洲',
  'Chile': '南美洲', 'Colombia': '南美洲', 'Peru': '南美洲',
  'Paraguay': '南美洲', 'Ecuador': '南美洲', 'Bolivia': '南美洲',
  'Venezuela': '南美洲', 'Guyana': '南美洲', 'Suriname': '南美洲',
  'French Guiana': '南美洲',
  // 中文别名
  '巴西': '南美洲', '阿根廷': '南美洲', '乌拉圭': '南美洲',
  '智利': '南美洲', '哥伦比亚': '南美洲', '秘鲁': '南美洲',
  '巴拉圭': '南美洲', '厄瓜多尔': '南美洲', '玻利维亚': '南美洲',
  '委内瑞拉': '南美洲', '圭亚那': '南美洲', '苏里南': '南美洲',
  '法属圭亚那': '南美洲',

  // 北美洲
  'USA': '北美洲', 'United States': '北美洲', 'Mexico': '北美洲',
  'Canada': '北美洲', 'Costa Rica': '北美洲', 'Panama': '北美洲',
  'Honduras': '北美洲', 'Guatemala': '北美洲', 'El Salvador': '北美洲',
  'Jamaica': '北美洲', 'Trinidad and Tobago': '北美洲', 'Cuba': '北美洲',
  'Haiti': '北美洲', 'Dominican Republic': '北美洲', 'Nicaragua': '北美洲',
  'Belize': '北美洲', 'Barbados': '北美洲', 'Saint Lucia': '北美洲',
  'Grenada': '北美洲', 'Saint Vincent and the Grenadines': '北美洲',
  'Antigua and Barbuda': '北美洲', 'Dominica': '北美洲',
  'Saint Kitts and Nevis': '北美洲',
  // 中文别名
  '美国': '北美洲', '墨西哥': '北美洲', '加拿大': '北美洲',
  '哥斯达黎加': '北美洲', '巴拿马': '北美洲', '洪都拉斯': '北美洲',
  '危地马拉': '北美洲', '萨尔瓦多': '北美洲', '牙买加': '北美洲',
  '特立尼达和多巴哥': '北美洲', '古巴': '北美洲', '海地': '北美洲',
  '多米尼加': '北美洲', '尼加拉瓜': '北美洲', '伯利兹': '北美洲',
  '巴巴多斯': '北美洲', '圣卢西亚': '北美洲', '格林纳达': '北美洲',
  '圣文森特和格林纳丁斯': '北美洲', '安提瓜和巴布达': '北美洲',
  '多米尼克': '北美洲', '圣基茨和尼维斯': '北美洲',

  // 非洲
  'Egypt': '非洲', 'Nigeria': '非洲', 'South Africa': '非洲',
  'Morocco': '非洲', 'Tunisia': '非洲', 'Algeria': '非洲',
  'Senegal': '非洲', 'Ghana': '非洲', 'Cameroon': '非洲',
  'Ivory Coast': '非洲', 'Cote d\'Ivoire': '非洲', 'Mali': '非洲',
  'Burkina Faso': '非洲', 'DR Congo': '非洲', 'Democratic Republic of the Congo': '非洲',
  'Guinea': '非洲', 'Zambia': '非洲', 'Zimbabwe': '非洲',
  'Kenya': '非洲', 'Uganda': '非洲', 'Tanzania': '非洲',
  'Angola': '非洲', 'Mozambique': '非洲', 'Libya': '非洲',
  'Sudan': '非洲', 'Ethiopia': '非洲', 'Madagascar': '非洲',
  'Gabon': '非洲', 'Congo': '非洲', 'Togo': '非洲',
  'Benin': '非洲', 'Niger': '非洲', 'Chad': '非洲',
  'Central African Republic': '非洲', 'Equatorial Guinea': '非洲',
  'Rwanda': '非洲', 'Burundi': '非洲', 'Malawi': '非洲',
  'Botswana': '非洲', 'Namibia': '非洲', 'Lesotho': '非洲',
  'Eswatini': '非洲', 'Swaziland': '非洲', 'Mauritius': '非洲',
  'Seychelles': '非洲', 'Comoros': '非洲', 'Cape Verde': '非洲',
  'Sao Tome and Principe': '非洲', 'Guinea-Bissau': '非洲',
  'Sierra Leone': '非洲', 'Liberia': '非洲', 'Gambia': '非洲',
  'Mauritania': '非洲', 'Western Sahara': '非洲', 'Somalia': '非洲',
  'Djibouti': '非洲', 'Eritrea': '非洲', 'South Sudan': '非洲',
  // 中文别名
  '埃及': '非洲', '尼日利亚': '非洲', '南非': '非洲',
  '摩洛哥': '非洲', '突尼斯': '非洲', '阿尔及利亚': '非洲',
  '塞内加尔': '非洲', '加纳': '非洲', '喀麦隆': '非洲',
  '科特迪瓦': '非洲', '马里': '非洲', '布基纳法索': '非洲',
  '刚果民主共和国': '非洲', '刚果金': '非洲', '几内亚': '非洲',
  '赞比亚': '非洲', '津巴布韦': '非洲', '肯尼亚': '非洲',
  '乌干达': '非洲', '坦桑尼亚': '非洲', '安哥拉': '非洲',
  '莫桑比克': '非洲', '利比亚': '非洲', '苏丹': '非洲',
  '埃塞俄比亚': '非洲', '马达加斯加': '非洲', '加蓬': '非洲',
  '刚果': '非洲', '多哥': '非洲', '贝宁': '非洲',
  '尼日尔': '非洲', '乍得': '非洲', '中非': '非洲',
  '赤道几内亚': '非洲', '卢旺达': '非洲', '布隆迪': '非洲',
  '马拉维': '非洲', '博茨瓦纳': '非洲', '纳米比亚': '非洲',
  '莱索托': '非洲', '斯威士兰': '非洲', '毛里求斯': '非洲',
  '塞舌尔': '非洲', '科摩罗': '非洲', '佛得角': '非洲',
  '圣多美和普林西比': '非洲', '几内亚比绍': '非洲',
  '塞拉利昂': '非洲', '利比里亚': '非洲', '冈比亚': '非洲',
  '毛里塔尼亚': '非洲', '西撒哈拉': '非洲', '索马里': '非洲',
  '吉布提': '非洲', '厄立特里亚': '非洲', '南苏丹': '非洲',

  // 大洋洲
  'New Zealand': '大洋洲', 'Papua New Guinea': '大洋洲',
  'Fiji': '大洋洲', 'Solomon Islands': '大洋洲', 'Vanuatu': '大洋洲',
  'Samoa': '大洋洲', 'Tonga': '大洋洲', 'Kiribati': '大洋洲',
  'Tuvalu': '大洋洲', 'Nauru': '大洋洲', 'Palau': '大洋洲',
  'Marshall Islands': '大洋洲', 'Micronesia': '大洋洲',
  'Cook Islands': '大洋洲', 'Niue': '大洋洲', 'Tokelau': '大洋洲',
  'French Polynesia': '大洋洲', 'New Caledonia': '大洋洲',
  'Wallis and Futuna': '大洋洲', 'American Samoa': '大洋洲',
  'Northern Mariana Islands': '大洋洲',
  // 中文别名
  '新西兰': '大洋洲', '巴布亚新几内亚': '大洋洲', '斐济': '大洋洲',
  '所罗门群岛': '大洋洲', '瓦努阿图': '大洋洲', '萨摩亚': '大洋洲',
  '汤加': '大洋洲', '基里巴斯': '大洋洲', '图瓦卢': '大洋洲',
  '瑙鲁': '大洋洲', '帕劳': '大洋洲', '马绍尔群岛': '大洋洲',
  '密克罗尼西亚': '大洋洲', '库克群岛': '大洋洲', '纽埃': '大洋洲',
  '托克劳': '大洋洲', '法属波利尼西亚': '大洋洲', '新喀里多尼亚': '大洋洲',
  '瓦利斯和富图纳': '大洋洲', '美属萨摩亚': '大洋洲',
  '北马里亚纳群岛': '大洋洲',
};

/**
 * 大洲排序权重
 */
const CONTINENT_ORDER = {
  '欧洲': 1,
  '亚洲': 2,
  '南美洲': 3,
  '北美洲': 4,
  '非洲': 5,
  '大洋洲': 6,
};

/**
 * 根据联赛名称判断性别（男足/女足）
 * @param {string} name - 联赛名称（中文或英文）
 * @returns {'men'|'women'}
 */
function getLeagueGender(name) {
  if (!name) return 'men';
  const lower = name.toLowerCase();
  const womenKeywords = [
    "women", "women's", "woman", "female", "ladies",
    '女足', '女子', '女', 'women',
  ];
  for (const kw of womenKeywords) {
    if (lower.includes(kw.toLowerCase())) return 'women';
  }
  return 'men';
}

/**
 * 根据国家名获取大洲
 * @param {string} country
 * @returns {string}
 */
function getContinentByCountry(country) {
  if (!country) return '其他';
  return COUNTRY_TO_CONTINENT[country] || '其他';
}

/**
 * 获取大洲排序权重
 * @param {string} continent
 * @returns {number}
 */
function getContinentOrder(continent) {
  return CONTINENT_ORDER[continent] || 99;
}

/**
 * 国家名中文映射（英文名 → 中文名）
 */
const COUNTRY_NAME_MAP = {
  // === 欧洲 ===
  'England': '英格兰', 'United Kingdom': '英国', 'UK': '英国',
  'Spain': '西班牙', 'Italy': '意大利', 'Germany': '德国',
  'France': '法国', 'Portugal': '葡萄牙', 'Netherlands': '荷兰',
  'Russia': '俄罗斯', 'Turkey': '土耳其', 'Belgium': '比利时',
  'Scotland': '苏格兰', 'Austria': '奥地利', 'Switzerland': '瑞士',
  'Sweden': '瑞典', 'Norway': '挪威', 'Denmark': '丹麦',
  'Finland': '芬兰', 'Poland': '波兰', 'Greece': '希腊',
  'Czech Republic': '捷克', 'Czechia': '捷克', 'Croatia': '克罗地亚',
  'Serbia': '塞尔维亚', 'Ukraine': '乌克兰', 'Hungary': '匈牙利',
  'Romania': '罗马尼亚', 'Bulgaria': '保加利亚', 'Slovakia': '斯洛伐克',
  'Slovenia': '斯洛文尼亚', 'Iceland': '冰岛', 'Ireland': '爱尔兰',
  'Wales': '威尔士', 'Northern Ireland': '北爱尔兰',
  'Belarus': '白俄罗斯', 'Estonia': '爱沙尼亚', 'Latvia': '拉脱维亚',
  'Lithuania': '立陶宛', 'Moldova': '摩尔多瓦', 'Albania': '阿尔巴尼亚',
  'Bosnia and Herzegovina': '波黑', 'Montenegro': '黑山',
  'North Macedonia': '北马其顿', 'Kosovo': '科索沃', 'Malta': '马耳他',
  'Cyprus': '塞浦路斯', 'Luxembourg': '卢森堡', 'Faroe Islands': '法罗群岛',
  'Gibraltar': '直布罗陀', 'Andorra': '安道尔', 'Liechtenstein': '列支敦士登',
  'San Marino': '圣马力诺', 'Monaco': '摩纳哥', 'Kazakhstan': '哈萨克斯坦',
  'Azerbaijan': '阿塞拜疆', 'Armenia': '亚美尼亚', 'Georgia': '格鲁吉亚',
  'Israel': '以色列',
  // === 亚洲 ===
  'China': '中国', 'Japan': '日本', 'South Korea': '韩国',
  'Saudi Arabia': '沙特阿拉伯', 'Iran': '伊朗', 'Qatar': '卡塔尔',
  'UAE': '阿联酋', 'United Arab Emirates': '阿联酋', 'Australia': '澳大利亚',
  'Thailand': '泰国', 'Vietnam': '越南', 'Malaysia': '马来西亚',
  'Indonesia': '印度尼西亚', 'India': '印度', 'Uzbekistan': '乌兹别克斯坦',
  'Iraq': '伊拉克', 'Jordan': '约旦', 'Syria': '叙利亚',
  'Lebanon': '黎巴嫩', 'Kuwait': '科威特', 'Bahrain': '巴林',
  'Oman': '阿曼', 'Palestine': '巴勒斯坦', 'Yemen': '也门',
  'Singapore': '新加坡', 'Philippines': '菲律宾', 'Myanmar': '缅甸',
  'Cambodia': '柬埔寨', 'Laos': '老挝', 'Brunei': '文莱',
  'Timor-Leste': '东帝汶', 'Nepal': '尼泊尔', 'Bhutan': '不丹',
  'Bangladesh': '孟加拉', 'Sri Lanka': '斯里兰卡', 'Maldives': '马尔代夫',
  'Pakistan': '巴基斯坦', 'Afghanistan': '阿富汗', 'Tajikistan': '塔吉克斯坦',
  'Turkmenistan': '土库曼斯坦', 'Kyrgyzstan': '吉尔吉斯斯坦', 'Mongolia': '蒙古',
  'North Korea': '朝鲜', 'Chinese Taipei': '中国台湾',
  'Hong Kong': '中国香港', 'Macau': '中国澳门', 'Guam': '关岛',
  // === 南美洲 ===
  'Brazil': '巴西', 'Argentina': '阿根廷', 'Uruguay': '乌拉圭',
  'Chile': '智利', 'Colombia': '哥伦比亚', 'Peru': '秘鲁',
  'Paraguay': '巴拉圭', 'Ecuador': '厄瓜多尔', 'Bolivia': '玻利维亚',
  'Venezuela': '委内瑞拉', 'Guyana': '圭亚那', 'Suriname': '苏里南',
  'French Guiana': '法属圭亚那',
  // === 北美洲 ===
  'USA': '美国', 'United States': '美国', 'Mexico': '墨西哥',
  'Canada': '加拿大', 'Costa Rica': '哥斯达黎加', 'Panama': '巴拿马',
  'Honduras': '洪都拉斯', 'Guatemala': '危地马拉', 'El Salvador': '萨尔瓦多',
  'Jamaica': '牙买加', 'Trinidad and Tobago': '特立尼达和多巴哥', 'Cuba': '古巴',
  'Haiti': '海地', 'Dominican Republic': '多米尼加', 'Nicaragua': '尼加拉瓜',
  'Belize': '伯利兹', 'Barbados': '巴巴多斯', 'Saint Lucia': '圣卢西亚',
  'Grenada': '格林纳达', 'Saint Vincent and the Grenadines': '圣文森特和格林纳丁斯',
  'Antigua and Barbuda': '安提瓜和巴布达', 'Dominica': '多米尼克',
  'Saint Kitts and Nevis': '圣基茨和尼维斯',
  // === 非洲 ===
  'Egypt': '埃及', 'Nigeria': '尼日利亚', 'South Africa': '南非',
  'Morocco': '摩洛哥', 'Tunisia': '突尼斯', 'Algeria': '阿尔及利亚',
  'Senegal': '塞内加尔', 'Ghana': '加纳', 'Cameroon': '喀麦隆',
  'Ivory Coast': '科特迪瓦', 'Cote d\'Ivoire': '科特迪瓦', 'Mali': '马里',
  'Burkina Faso': '布基纳法索', 'DR Congo': '刚果金',
  'Democratic Republic of the Congo': '刚果金', 'Guinea': '几内亚',
  'Zambia': '赞比亚', 'Zimbabwe': '津巴布韦', 'Kenya': '肯尼亚',
  'Uganda': '乌干达', 'Tanzania': '坦桑尼亚', 'Angola': '安哥拉',
  'Mozambique': '莫桑比克', 'Libya': '利比亚', 'Sudan': '苏丹',
  'Ethiopia': '埃塞俄比亚', 'Madagascar': '马达加斯加', 'Gabon': '加蓬',
  'Congo': '刚果', 'Togo': '多哥', 'Benin': '贝宁', 'Niger': '尼日尔',
  'Chad': '乍得', 'Central African Republic': '中非',
  'Equatorial Guinea': '赤道几内亚', 'Rwanda': '卢旺达', 'Burundi': '布隆迪',
  'Malawi': '马拉维', 'Botswana': '博茨瓦纳', 'Namibia': '纳米比亚',
  'Lesotho': '莱索托', 'Eswatini': '斯威士兰', 'Swaziland': '斯威士兰',
  'Mauritius': '毛里求斯', 'Seychelles': '塞舌尔', 'Comoros': '科摩罗',
  'Cape Verde': '佛得角', 'Sao Tome and Principe': '圣多美和普林西比',
  'Guinea-Bissau': '几内亚比绍', 'Sierra Leone': '塞拉利昂',
  'Liberia': '利比里亚', 'Gambia': '冈比亚', 'Mauritania': '毛里塔尼亚',
  'Western Sahara': '西撒哈拉', 'Somalia': '索马里',
  'Djibouti': '吉布提', 'Eritrea': '厄立特里亚', 'South Sudan': '南苏丹',
  // === 大洋洲 ===
  'New Zealand': '新西兰', 'Papua New Guinea': '巴布亚新几内亚',
  'Fiji': '斐济', 'Solomon Islands': '所罗门群岛', 'Vanuatu': '瓦努阿图',
  'Samoa': '萨摩亚', 'Tonga': '汤加', 'Kiribati': '基里巴斯',
  'Tuvalu': '图瓦卢', 'Nauru': '瑙鲁', 'Palau': '帕劳',
  'Marshall Islands': '马绍尔群岛', 'Micronesia': '密克罗尼西亚',
  'Cook Islands': '库克群岛', 'Niue': '纽埃', 'Tokelau': '托克劳',
  'French Polynesia': '法属波利尼西亚', 'New Caledonia': '新喀里多尼亚',
  'Wallis and Futuna': '瓦利斯和富图纳', 'American Samoa': '美属萨摩亚',
  'Northern Mariana Islands': '北马里亚纳群岛',
};

/**
 * 国家名 → 中文
 * @param {string} name
 * @returns {string}
 */
function toChineseCountry(name) {
  if (!name) return '其他';
  return COUNTRY_NAME_MAP[name] || name;
}

// ===== 联赛名 → 国家推导（AIStat country 为空时的兜底） =====
const LEAGUE_TO_COUNTRY = [
  // 英格兰
  { keywords: ['英超','足总杯','社区盾','英冠','英联杯','England','English'], country: '英格兰' },
  // 西班牙
  { keywords: ['西甲','国王杯','西超杯','西乙','Spain','Spanish','La Liga'], country: '西班牙' },
  // 意大利
  { keywords: ['意甲','意大利杯','意乙','Italy','Italian','Serie A'], country: '意大利' },
  // 德国
  { keywords: ['德甲','德国杯','德超杯','德乙','Germany','German','Bundesliga'], country: '德国' },
  // 法国
  { keywords: ['法甲','法国杯','法联杯','法国超级杯','法乙','France','French','Ligue 1'], country: '法国' },
  // 葡萄牙
  { keywords: ['葡超','葡超杯','Portugal','Portuguese','Primeira Liga'], country: '葡萄牙' },
  // 荷兰
  { keywords: ['荷甲','Netherlands','Dutch','Eredivisie'], country: '荷兰' },
  // 比利时
  { keywords: ['比甲','Belgium','Belgian','Jupiler'], country: '比利时' },
  // 苏格兰
  { keywords: ['苏超','苏总杯','Scotland','Scottish'], country: '苏格兰' },
  // 瑞士
  { keywords: ['瑞士超','Switzerland','Swiss'], country: '瑞士' },
  // 奥地利
  { keywords: ['奥甲','Austria','Austrian'], country: '奥地利' },
  // 俄罗斯
  { keywords: ['俄超','Russia','Russian'], country: '俄罗斯' },
  // 土耳其
  { keywords: ['土超','Turkey','Turkish','Süper Lig'], country: '土耳其' },
  // 瑞典
  { keywords: ['瑞典超','Sweden','Swedish','Allsvenskan'], country: '瑞典' },
  // 挪威
  { keywords: ['挪威超','挪超','Norway','Norwegian','Eliteserien'], country: '挪威' },
  // 丹麦
  { keywords: ['丹麦超','Denmark','Danish','Superliga'], country: '丹麦' },
  // 芬兰
  { keywords: ['芬超','Finland','Finnish','Veikkausliiga'], country: '芬兰' },
  // 希腊
  { keywords: ['希腊超','Greece','Greek','Super League 1'], country: '希腊' },
  // 捷克
  { keywords: ['捷克甲','Czech'], country: '捷克' },
  // 波兰
  { keywords: ['波兰甲','Poland','Polish','Ekstraklasa'], country: '波兰' },
  // 克罗地亚
  { keywords: ['克罗地亚甲','Croatia','Croatian'], country: '克罗地亚' },
  // 乌克兰
  { keywords: ['乌超','Ukraine','Ukrainian'], country: '乌克兰' },
  // 塞尔维亚
  { keywords: ['塞尔维亚超','Serbia','Serbian'], country: '塞尔维亚' },
  // 罗马尼亚
  { keywords: ['罗马尼亚甲','Romania','Romanian'], country: '罗马尼亚' },
  // 中国
  { keywords: ['中超','中甲','中乙','中国足协杯','足协杯','超级杯','Chinese Super'], country: '中国' },
  // 日本
  { keywords: ['日职联','日职','J1 League','J.League','J-League','Japan','Japanese','天皇杯'], country: '日本' },
  // 韩国
  { keywords: ['韩职联','韩职','K-League','K League','Korea','Korean'], country: '韩国' },
  // 沙特
  { keywords: ['沙特联','沙特','Saudi','Saudi Pro League'], country: '沙特阿拉伯' },
  // 澳大利亚
  { keywords: ['澳超','Australia','Australian','A-League'], country: '澳大利亚' },
  // 泰国
  { keywords: ['泰超','泰甲','Thailand','Thai','泰'], country: '泰国' },
  // 巴西
  { keywords: ['巴甲','Brazil','Brasileirão'], country: '巴西' },
  // 阿根廷
  { keywords: ['阿甲','Argentina','Argentine'], country: '阿根廷' },
  // 乌拉圭
  { keywords: ['乌拉圭甲','Uruguay','Uruguayan'], country: '乌拉圭' },
  // 智利
  { keywords: ['智利甲','Chile','Chilean'], country: '智利' },
  // 哥伦比亚
  { keywords: ['哥伦比亚甲','Colombia','Colombian'], country: '哥伦比亚' },
  // 美国
  { keywords: ['美职联','MLS','USA','United States','American'], country: '美国' },
  // 墨西哥
  { keywords: ['墨超','Liga MX','Mexico','Mexican','墨'], country: '墨西哥' },
  // 加拿大
  { keywords: ['加拿大超','Canada','Canadian'], country: '加拿大' },
  // 埃及
  { keywords: ['埃及超','Egypt','Egyptian'], country: '埃及' },
  // 南非
  { keywords: ['南非超','South Africa'], country: '南非' },
  // 摩洛哥
  { keywords: ['摩洛哥超','Morocco','Moroccan'], country: '摩洛哥' },
  // 尼日利亚
  { keywords: ['尼日利亚超','Nigeria','Nigerian'], country: '尼日利亚' },
];

/**
 * 根据联赛名称推导所属国家（兜底）
 * @param {string} name
 * @returns {string} 国家中文名，推导不出返回空字符串
 */
function inferCountryFromLeagueName(name) {
  if (!name) return '';
  for (const item of LEAGUE_TO_COUNTRY) {
    for (const kw of item.keywords) {
      if (name.includes(kw)) return item.country;
    }
  }
  return '';
}

// ===== 真正的洲际赛事关键词 =====
const INTERCONTINENTAL_KEYWORDS = [
  // === 欧洲 ===
  // 欧冠
  '欧冠','Champions League','UCL',
  // 欧联 / 欧联杯 / 欧协联
  '欧联','Europa League','UEL','欧联杯',
  '欧会杯','欧协联','Conference League','UEFA Europa Conference','UECL',
  '欧会','Europa Conference','欧会联赛',
  // 欧国联
  '欧国联','Nations League','UNL',
  // 欧洲杯（洲际正赛）
  '欧洲杯','European Championship','Euro','欧锦赛',
  // 欧洲超级杯
  '欧洲超级杯','UEFA Super Cup',
  // 欧洲青年/女足（也算洲际）
  'UEFA Women',"Women's Euro",'女足欧洲杯',
  'UEFA U21','欧洲U21',
  // === 亚洲 ===
  '亚冠','AFC Champions','亚冠精英',
  '亚冠二级','AFC Cup','亚协杯',
  '亚足联杯','AFC Cup',
  '亚洲杯','AFC Asian Cup',
  '亚运','Asian Games','亚运足球',
  // === 南美洲 ===
  '解放者杯','Libertadores','Copa Libertadores',
  '南美杯','Sudamericana','Copa Sudamericana',
  '南美优胜者杯','Recopa Sudamericana',
  // === 北美洲 ===
  '中北美冠军杯','CONCACAF Champions','中北美冠',
  '中北美联赛','CONCACAF League',
  '中北美金杯','CONCACAF Gold Cup','金杯',
  '中北美国家联赛','CONCACAF Nations League',
  // === 非洲 ===
  '非洲冠军联赛','CAF Champions','CAF Champions League',
  '非洲联盟杯','CAF Confederation Cup',
  '非洲杯','Africa Cup of Nations','AFCON',
  '非洲国家联赛','CAF Nations League',
  // === 大洋洲 ===
  '大洋洲冠军联赛','OFC Champions League',
  '大洋洲杯','OFC Nations Cup',
  // === 真正国际赛事 ===
  '世界杯','World Cup','FIFA World Cup',
  '世俱杯','Club World Cup','FIFA Club World Cup',
  '联合会杯','Confederations Cup',
  '奥运','Olympic','Olympic Games','奥运会足球',
  '世青赛','FIFA U20','U20 World Cup',
  '世少赛','FIFA U17','U17 World Cup',
  '洲际杯','Intercontinental Cup',
];

/**
 * 判断是否为真正的洲际/跨国赛事
 * @param {string} name
 * @returns {boolean}
 */
/**
 * 判断是否为真正的洲际/跨国赛事
 * @param {string} name  - 中文名
 * @param {string} [nameEn] - 英文名（可选，提高识别率）
 * @returns {boolean}
 */
function isIntercontinentalLeague(name, nameEn) {
  if (!name && !nameEn) return false;
  const lower   = (name   || '').toLowerCase();
  const lowerEn = (nameEn || '').toLowerCase();
  return INTERCONTINENTAL_KEYWORDS.some(kw => {
    const k = kw.toLowerCase();
    return lower.includes(k) || lowerEn.includes(k);
  });
}

/**
 * 根据洲际赛事名称推断所属大洲
 * @param {string} name  - 中文名
 * @param {string} [nameEn] - 英文名
 * @returns {string} 大洲名称
 */
function inferContinentFromLeagueName(name, nameEn) {
  const n = (name || '') + ' ' + (nameEn || '');
  const lower = n.toLowerCase();

  // 欧洲
  if (/champions league|europa league|conference league|nations league|european championship|euro|uefa|欧国联|欧冠|欧联|欧会|欧协|欧洲杯/.test(lower))
    return '欧洲';

  // 亚洲
  if (/afc champions|afc cup|afc asian|asian games|亚冠|亚协|亚洲杯|亚运/.test(lower))
    return '亚洲';

  // 南美洲
  if (/libertadores|sudamericana|recopa|解放者杯|南美杯|南美优胜者杯/.test(lower))
    return '南美洲';

  // 北美洲
  if (/concacaf|中北美冠军|中北美金杯|中北美国家联赛/.test(lower))
    return '北美洲';

  // 非洲
  if (/caf champions|caf confederation|afcon|africa cup|非洲冠军|非洲联盟杯|非洲杯/.test(lower))
    return '非洲';

  // 大洋洲
  if (/ofc champions|ofc nations|大洋洲冠军|大洋洲杯/.test(lower))
    return '大洋洲';

  // 全球/国际
  if (/world cup|club world cup|fifa|olympic|世俱杯|世界杯|联合会杯|奥运|世青赛|世少赛/.test(lower))
    return '其他';  // 全球赛事不归入单一大洲

  return '其他';
}

module.exports = {
  COUNTRY_TO_CONTINENT,
  COUNTRY_NAME_MAP,
  CONTINENT_ORDER,
  getLeagueGender,
  getContinentByCountry,
  getContinentOrder,
  toChineseCountry,
  inferCountryFromLeagueName,
  isIntercontinentalLeague,
  inferContinentFromLeagueName,
};
