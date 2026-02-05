# RiskGuard 后端 API

跨境项目风险智控管理系统的后端服务，使用 Node.js + Express + SQLite 构建。

## 技术栈

- **Node.js** + **TypeScript**
- **Express** - Web 框架
- **SQLite** (better-sqlite3) - 数据库
- **JWT** - 身份认证
- **bcryptjs** - 密码加密

## 快速开始

### 1. 安装依赖

```bash
cd server
npm install
```

### 2. 初始化数据库

```bash
npm run init-db
```

这会在 `server` 目录下创建 `database.sqlite` 文件。

### 3. 配置环境变量

创建 `.env` 文件（参考 `.env.example`）：

```env
PORT=3001
JWT_SECRET=your-secret-key-change-this-in-production
NODE_ENV=development
GEMINI_API_KEY=your-gemini-api-key-here
```

> **注意**: 需要设置 `GEMINI_API_KEY` 环境变量才能使用风险分析功能。你可以从 [Google AI Studio](https://makersuite.google.com/app/apikey) 获取 API 密钥。

### 4. 启动开发服务器

```bash
npm run dev
```

服务器将在 `http://localhost:3001` 启动。

### 5. 构建生产版本

```bash
npm run build
npm start
```

## API 端点

### 认证

- `POST /api/auth/register` - 注册新用户
- `POST /api/auth/login` - 用户登录
- `GET /api/auth/me` - 获取当前用户信息（需要认证）

### 项目管理

- `GET /api/projects` - 获取所有项目（需要认证）
- `GET /api/projects/:id` - 获取项目详情（需要认证）
- `POST /api/projects` - 创建新项目（需要认证）
- `PUT /api/projects/:id` - 更新项目（需要认证）
- `DELETE /api/projects/:id` - 删除项目（需要认证）
- `POST /api/projects/:id/risk-analysis` - 添加风险分析（需要认证）

### 预警管理

- `GET /api/alerts` - 获取所有预警（需要认证）
- `GET /api/alerts/:id` - 获取预警详情（需要认证）
- `POST /api/alerts` - 创建新预警（需要认证）
- `PUT /api/alerts/:id/status` - 更新预警状态（需要认证）
- `DELETE /api/alerts/:id` - 删除预警（需要认证）

### 风险分析

- `POST /api/risk-analysis/analyze` - 使用 Gemini AI 进行风险分析（需要认证）
  - 请求体: `{ description: string, region?: string, projectId?: string }`
  - 如果提供了 `projectId`，分析结果会自动保存到项目历史记录中

## 数据库结构

- **users** - 用户表
- **projects** - 项目表
- **risk_alerts** - 风险预警表
- **risk_analysis_history** - 风险分析历史表
- **project_milestones** - 项目里程碑表
- **project_documents** - 项目文档表

## 认证

所有需要认证的 API 请求需要在请求头中包含 JWT token：

```
Authorization: Bearer <your-token>
```

## 开发

- 开发模式使用 `tsx` 进行热重载
- TypeScript 配置在 `tsconfig.json`
- 数据库文件位于 `server/database.sqlite`

