# A胜球赛 - 云托管部署指南

## 部署步骤

1. 进入微信云托管控制台，找到已部署的 Express.js 服务
2. 将 `cloud-server/` 目录下的所有文件上传（或通过 Git 拉取）
3. 安装依赖：云托管会自动执行 `npm install`
4. **设置环境变量**（重要！）：

| 环境变量 | 值 | 说明 |
|---|---|---|
| `DEEPSEEK_API_KEY` | `sk-4c31bc4f2b9e4943b288ad308ed2900b` | DeepSeek API Key |
| `DOUBAO_API_KEY` | （暂不填） | 豆包 API Key，拿到后填写 |
| `DOUBAO_API_URL` | （暂不填） | 豆包 API 地址 |
| `DOUBAO_MODEL` | `doubao-pro-32k` | 豆包模型名 |

## API 接口

| 接口 | 方法 | 说明 |
|---|---|---|
| `/api/health` | GET | 健康检查 |
| `/api/ai/deepseek` | POST | DeepSeek 通用调用 |
| `/api/ai/doubao` | POST | 豆包通用调用（预留） |
| `/api/ai/player-detail` | POST | 生成球员/教练详情（履历+风评） |

## 以后加新 AI

1. 拿到新 AI 的 API Key
2. 在云托管控制台添加环境变量
3. 在 index.js 里加一个路由（参考 doubao 的写法）
4. 前端 utils/ai.js 加一个调用方法即可

## 注意

- ⚠️ API Key 只存在于云托管环境变量，**绝对不要写在前端代码里**
- ⚠️ 正式上线前删除 config/config.js 里的 API Key
