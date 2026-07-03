# 职业拼图 - AI 职业认知镜子

一个帮助大学生把零散实习/项目经历沉淀为「职业版图」、并生成 AI 优化简历与面试题的 AI Agent 产品。

## 产品功能

- **聊天式经历录入**：像和朋友聊天一样输入实习、项目、社团经历。
- **AI 自动分类 / 关键词兜底**：优先调用 DeepSeek API 进行经历解析与板块归类；未配置 API Key 时自动使用内置关键词分类器，保证产品可用。
- **地图 + 拼图可视化**：固定 9 块职业拼图（3×3），每段经历点亮最匹配的一块；界面简洁、稳定、不再有多块大陆。
- **个人经历数据库**：所有经历持久化存储，可随时回顾、补录。
- **AI 简历生成**：选择目标岗位，自动提取相关经历并生成可编辑的简历。
- **面试准备**：基于目标岗位与个人经历生成模拟面试题与回答思路。

## 技术栈

- 前端：原生 HTML / CSS / JavaScript（SPA，hash 路由）
- 后端：Node.js + Express
- 数据库：SQLite（通过 sql.js 实现，零原生依赖，单文件存储）
- AI：DeepSeek API（可选，未配置时启用关键词兜底）
- 认证：JWT + bcryptjs

## 目录结构

```
career-puzzle-prod/
├── client/              # 前端静态资源
│   ├── index.html
│   ├── css/
│   └── js/
│       ├── services/    # API、状态、认证、职业数据
│       ├── components/  # 拼图地图、底部导航、消息组件
│       └── views/       # 登录、引导、聊天、版图、简历、面试、个人中心
├── server/              # 后端服务
│   ├── server.js        # 入口
│   ├── routes/          # 认证、经历、板块、简历接口
│   ├── services/        # DeepSeek 服务
│   ├── utils/           # 数据库、职业数据、关键词分类器
│   ├── scripts/         # 数据库初始化
│   └── .env             # 环境变量
└── README.md
```

## 快速开始

### 1. 环境要求

- Node.js 18+
- 一个 DeepSeek API Key（可选，用于更强的 AI 分析）

### 2. 安装依赖

```bash
cd career-puzzle-prod/server
npm install
```

### 3. 配置环境变量

复制示例配置文件：

```bash
cp .env.example .env
```

编辑 `.env`：

```env
PORT=3000
NODE_ENV=development

# 可选：配置 DeepSeek API Key 后启用更强的 AI 分析
DEEPSEEK_API_KEY=your_deepseek_api_key_here
DEEPSEEK_API_URL=https://api.deepseek.com/chat/completions

# JWT 密钥，生产环境请更换
JWT_SECRET=your_super_secret_jwt_key_change_in_production

# SQLite 数据库文件路径
DB_PATH=./data/career_puzzle.db
```

### 4. 初始化数据库

```bash
npm run setup
```

### 5. 启动服务

```bash
npm start
```

服务默认运行在 http://localhost:3000，打开浏览器即可使用。

## 开发与调试

```bash
# 使用 nodemon 热重载
npm run dev
```

## 生产部署建议

1. 将 `.env` 中的 `JWT_SECRET` 替换为强随机字符串。
2. 配置真实的 `DEEPSEEK_API_KEY`。
3. 使用 Nginx / Caddy 等反向代理，并启用 HTTPS。
4. 将 `NODE_ENV` 设为 `production`。
5. 定期备份 `data/career_puzzle.db` 文件。
6. 如需更高并发，可将 sql.js 替换为 better-sqlite3 或 PostgreSQL，并相应调整 `utils/db.js`。

## 主要接口

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | /api/auth/register | 注册 |
| POST | /api/auth/login | 登录 |
| GET  | /api/auth/me | 当前用户 |
| PUT  | /api/auth/me | 更新资料 |
| GET  | /api/career-data | 职业版图数据 |
| GET  | /api/experiences | 获取经历列表 |
| POST | /api/experiences | 创建经历（AI 分类） |
| DELETE | /api/experiences/:id | 删除经历 |
| GET  | /api/blocks/unlocked | 已点亮拼图 |
| GET  | /api/blocks/stats | 板块统计 |
| POST | /api/resumes/generate | 生成简历 |
| GET  | /api/resumes | 简历历史 |
| POST | /api/resumes/interview | 生成面试题 |

## 使用流程

1. 注册账号并登录。
2. 选择 1-2 个专业/兴趣方向，生成专属职业版图。
3. 在「记录」页输入经历，观察 AI 回复与点亮的拼图。
4. 在「版图」页查看地图，点击拼图查看相关经历。
5. 在「简历」页选择目标岗位，生成并编辑简历。
6. 在「面试」页生成针对岗位与经历的模拟面试题。
7. 在「我的」页查看统计、修改方向或退出登录。

## 许可证

MIT
