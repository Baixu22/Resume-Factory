# 简历工厂 (Resume Factory)

> AI 驱动的简历构建器，采用离线优先架构，支持实时预览和智能优化。

[![版本](https://img.shields.io/badge/version-2.0.5-blue.svg)](https://github.com/your-org/resume-factory)
[![许可证](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack%20Start-1.160-red.svg)](https://tanstack.com/start)

---

## ✨ 功能特性

### AI 智能简历优化

- **智能语法检查** — 内置语法检测，提供专业的修改建议
- **AI 润色** — 一键简历优化，支持多种 AI 提供商（OpenAI、Claude、Gemini 等）
- **JD 匹配** — 将您的简历与职位描述匹配，提高针对性
- **简历体检** — 全面的简历分析和改进建议
- **求职信生成** — 自动生成量身定制的求职信
- **项目符号优化** — 用影响力导向的语言优化您的经历描述

### 本地优先架构

- **隐私优先** — 所有简历数据完全存储在您的本地设备上
- **SQLite 客户端数据库** — 基于 sql.js + IndexedDB 持久化
- **离线访问** — 无需网络连接即可完整使用
- **数据导出** — 导出简历为 JSON 格式，方便备份和迁移

### 专业模板

- **多种模板** — Modern、Elegant、Cambridge、Timeline、Sidebar Pro、Editorial
- **实时预览** — 编辑与预览同步进行
- **一键切换** — 更换模板无需重新排版
- **PDF 导出** — 像素级精准的 PDF 生成

### 高级工作台

- **可停靠面板** — 灵活的面板布局，包含侧边栏、编辑器和预览面板
- **浮动窗口** — 可将任意面板弹出为独立浮动窗口
- **键盘快捷键** — 完整的键盘导航支持
- **版本历史** — 追踪修改记录，随时恢复历史版本

### 访问追踪与分析

- **访问日志** — 追踪您分享的简历被查看的情况
- **设备绑定** — 使用设备 UUID 和二级密码保护账户安全
- **分享链接分析** — 监控分享链接的点击率和互动情况
- **仪表盘洞察** — 可视化的简历活动数据分析

### 跨设备同步

- **云端备份** — 可选的服务器端同步，支持多设备访问
- **冲突解决** — 自动合并并发编辑
- **版本同步** — 保持各设备间简历版本一致

---

## 🚀 快速开始

### 环境要求

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

### 安装

```bash
# 克隆仓库
git clone https://github.com/your-org/resume-factory.git
cd resume-factory

# 安装依赖
npm install

# 启动开发服务器
npm run dev
```

应用将在 `http://localhost:3000` 上可用。

### 生产构建

```bash
# 构建应用
npm run build

# 启动生产服务器
npm start
```

---

## 🏗️ 架构设计

### 技术栈

| 层级                 | 技术                                    |
| -------------------- | --------------------------------------- |
| **框架**             | TanStack Start + Vite                   |
| **UI**               | React 18 + Tailwind CSS + Framer Motion |
| **数据库（客户端）** | sql.js + IndexedDB                      |
| **数据库（服务端）** | better-sqlite3 / @libsql/client (Turso) |
| **编辑器**           | TipTap（富文本）                        |
| **布局**             | dockview-react（可停靠面板）            |
| **状态管理**         | Zustand + React Query                   |
| **国际化**           | 自定义翻译系统（中/英）                 |
| **PDF**              | html2pdf.js + pdfjs-dist                |

### 项目结构

```
resume-factory/
├── src/
│   ├── app/                    # TanStack Start 路由
│   │   ├── (public)/           # 公开页面（首页、多语言）
│   │   └── app/                # 受保护的应用
│   │       ├── dashboard/      # 仪表盘页面
│   │       └── workbench/      # 简历编辑器
│   ├── components/
│   │   ├── dockview/           # 面板管理系统
│   │   ├── editor/             # 简历编辑器组件
│   │   ├── home/               # 首页区块
│   │   └── ui/                 # 可复用 UI 组件
│   ├── lib/
│   │   ├── database/           # SQLite 实现
│   │   │   ├── client/         # 客户端（sql.js）
│   │   │   └── server/         # 服务端（better-sqlite3）
│   │   ├── services/           # 业务逻辑服务
│   │   ├── sync/               # 同步队列与冲突解决
│   │   └── crypto/             # 密码哈希（Web Crypto API）
│   ├── hooks/                  # 自定义 React Hooks
│   ├── stores/                 # Zustand 状态存储
│   ├── i18n/                   # 国际化
│   └── styles/                 # 全局样式与主题
├── public/
│   ├── features/svg/           # 功能插图资源
│   ├── fonts/                  # 中文字体文件
│   └── sql.js/                 # 本地化 sql.js WASM 文件
└── data/                       # 服务端 SQLite 数据库（已忽略提交）
```

---

## 🗄️ SQLite 实现与应用

简历工厂在客户端和服务端均使用 SQLite 进行数据存储，实现了**离线优先**架构，并支持可选的云端同步。

### 客户端数据库（浏览器端）

**技术栈**: sql.js（编译为 WebAssembly 的 SQLite）+ IndexedDB

**初始化流程**:

```
initClientDatabase()
  ├── 从 /public/sql.js/ 加载 sql.js WASM
  ├── 检查 IndexedDB 中是否存在已有数据库
  ├── 创建新数据库或加载已有数据库
  ├── 执行迁移（schema v1, v2）
  └── 返回数据库实例
```

**数据表**:
| 表名 | 用途 |
|------|------|
| `visit_logs` | 记录简历访问历史 |
| `resume_versions` | 每个简历的版本历史 |
| `device_info` | 设备 UUID 和绑定信息 |
| `sync_metadata` | 同步状态追踪 |

**持久化机制**:

- 数据库导出为 `Uint8Array` 并通过 `idb-keyval` 保存到 IndexedDB
- 自动保存时机：页面可见性变化、页面关闭前、以及显式调用 `persist()`
- 支持可选的 **absurd-sql + OPFS** 模式以获得更高性能（需设置 `VITE_USE_ABSURD_SQL=true`）

**使用示例**:

```typescript
import { initClientDatabase, getClientDatabase } from "@/lib/database/client";

// 初始化（在应用启动时调用一次）
const db = await initClientDatabase();

// 初始化完成后可在任何地方使用
const clientDb = getClientDatabase();
clientDb.run("INSERT INTO visit_logs (id, uuid, visit_date) VALUES (?, ?, ?)", [
  crypto.randomUUID(),
  deviceUuid,
  new Date().toISOString(),
]);
```

### 服务端数据库（Node.js）

**技术栈**: better-sqlite3（本地）或 @libsql/client（Turso 云端）

**初始化流程**:

```
initServerDatabase()
  ├── 创建 /data 目录（如不存在）
  ├── 打开 better-sqlite3 数据库 data/resume-factory-server.db
  ├── 启用 WAL 模式以支持并发访问
  └── 执行迁移（schema v1, v2, v3）
```

**数据表**:
| 表名 | 用途 |
|------|------|
| `visit_logs` | 汇总来自客户端的访问数据 |
| `device_bindings` | 设备 UUID + 二级密码哈希 |
| `resumes` | 简历元数据和当前版本 |
| `resume_versions` | 完整的版本历史（含差异） |
| `sync_records` | 同步操作追踪 |
| `share_links` | 分享的简历链接及访问控制 |
| `jd_matches` | 职位描述匹配结果 |

**两种模式**:

1. **本地模式**（默认）：使用 `better-sqlite3`，同步 API
2. **Turso 模式**：设置 `TURSO_DATABASE_URL` 环境变量以使用云端数据库

**使用示例**:

```typescript
import { initServerDatabase, getServerDatabase } from "@/lib/database/server";

// 初始化（在 API 路由或服务启动时调用）
initServerDatabase();

const db = getServerDatabase();
const visits = db.prepare("SELECT * FROM visit_logs WHERE uuid = ?").all(uuid);
```

### 数据流

```
┌─────────────────┐     ┌──────────────────┐
│   浏览器         │     │   服务端 (Node)  │
│                 │     │                  │
│  sql.js +       │     │  better-sqlite3  │
│  IndexedDB      │◄───►│  / Turso         │
│                 │     │                  │
│  客户端数据库:   │     │  服务端数据库:    │
│  - visit_logs   │     │  - visit_logs    │
│  - resume_vers  │     │  - device_bind   │
│  - device_info  │     │  - resumes       │
│  - sync_meta    │     │  - resume_vers   │
│                 │     │  - sync_records  │
│                 │     │  - share_links   │
└─────────────────┘     └──────────────────┘
         │                        │
         └──── 同步队列 ──────────┘
              (fetch API)
```

### 迁移系统

客户端和服务端均使用版本化迁移：

```typescript
// 客户端迁移
export const CLIENT_MIGRATIONS = [
  { version: 1, name: "initial_schema", sql: CLIENT_SCHEMA },
  { version: 2, name: "resume_versions_unique_constraint", sql: MIGRATION_V2 },
];

// 服务端迁移
export const SERVER_MIGRATIONS = [
  { version: 1, name: "initial_schema", sql: SERVER_SCHEMA },
  { version: 2, name: "rate_limiting_fields", sql: MIGRATION_V2 },
  { version: 3, name: "jd_matches", sql: MIGRATION_V3 },
];
```

迁移在数据库初始化时自动执行。通过检查 `sync_metadata` 表中的当前版本号来检测新迁移。

---

## 🔧 配置

### 环境变量

| 变量                  | 描述                         | 默认值                      |
| --------------------- | ---------------------------- | --------------------------- |
| `TURSO_DATABASE_URL`  | Turso 云端数据库 URL         | （使用本地 better-sqlite3） |
| `TURSO_AUTH_TOKEN`    | Turso 认证令牌               | （可选）                    |
| `VITE_USE_ABSURD_SQL` | 启用 OPFS 模式的客户端数据库 | `false`                     |

### AI 提供商配置

在仪表盘 设置 > AI 服务商 中配置 AI 提供商：

- **OpenAI** — `gpt-4`、`gpt-3.5-turbo`
- **Claude** — `claude-3-opus`、`claude-3-sonnet`
- **Gemini** — `gemini-pro`、`gemini-ultra`
- **DeepSeek**、**Qwen（通义千问）**、**Zhipu（智谱）**、**Moonshot（月之暗面）**、**SiliconFlow（硅基流动）** 等

---

## 🌐 国际化

简历工厂支持多种语言：

- **English** (`en`) — 默认
- **简体中文** (`zh`) — 中文

语言从浏览器区域设置自动检测，可在设置中更改。

---

## 📝 可用脚本

| 命令                                  | 描述                          |
| ------------------------------------- | ----------------------------- |
| `npm run dev`                         | 启动开发服务器                |
| `npm run build`                       | 构建生产版本                  |
| `npm start`                           | 启动生产服务器                |
| `npm run preview`                     | 预览生产构建                  |
| `npm run release`                     | 创建新版本发布                |
| `npm run generate:template-snapshots` | 生成模板预览图                |
| `npm run install:playwright`          | 安装 Playwright 用于 E2E 测试 |

---

## 🛡️ 安全性

- **本地存储** — 默认情况下所有简历数据保留在您的设备上
- **Web Crypto API** — 使用 PBKDF2 进行密码哈希（客户端）
- **bcrypt** — 服务端密码哈希
- **设备绑定** — 可选的二级密码保护设备访问
- **速率限制** — 失败登录尝试追踪和锁定

---

## 📄 许可证

MIT 许可证 — 详见 [LICENSE](LICENSE)

---

## 🤝 贡献

1. Fork 本仓库
2. 创建您的特性分支 (`git checkout -b feature/amazing-feature`)
3. 提交您的更改 (`git commit -m 'Add amazing feature'`)
4. 推送到分支 (`git push origin feature/amazing-feature`)
5. 提交 Pull Request

---

## 📮 支持

- **问题反馈**: [GitHub Issues](https://github.com/your-org/resume-factory/issues)
- **讨论区**: [GitHub Discussions](https://github.com/your-org/resume-factory/discussions)

---

<p align="center">由简历工厂团队用 ❤️ 打造</p>
