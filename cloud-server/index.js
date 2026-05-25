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

// ========== 路由 ==========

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
