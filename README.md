# Resume Factory

> AI-powered resume builder with offline-first architecture, real-time preview, and intelligent enhancement.

[![Version](https://img.shields.io/badge/version-2.0.5-blue.svg)](https://github.com/your-org/resume-factory)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://react.dev/)
[![TanStack Start](https://img.shields.io/badge/TanStack%20Start-1.160-red.svg)](https://tanstack.com/start)

---

## ✨ Features

### AI-Powered Resume Enhancement

- **Smart Grammar Check** — Built-in grammar detection with professional modification suggestions
- **AI Polish** — One-click resume optimization with multiple AI providers (OpenAI, Claude, Gemini, etc.)
- **JD Matching** — Match your resume against job descriptions for better targeting
- **Resume Diagnosis** — Comprehensive resume analysis and improvement recommendations
- **Cover Letter Generation** — Auto-generate tailored cover letters
- **Bullet Point Optimization** — Enhance your experience bullets with impact-focused language

### Local-First Architecture

- **Privacy First** — All resume data stored locally on your device
- **SQLite Client Database** — Powered by sql.js with IndexedDB persistence
- **Offline Access** — Full functionality without internet connection
- **Data Export** — Export resumes as JSON for backup and portability

### Professional Templates

- **Multiple Templates** — Modern, Elegant, Cambridge, Timeline, Sidebar Pro, Editorial
- **Real-time Preview** — Edit and preview simultaneously
- **One-click Switch** — Change template without reformatting
- **PDF Export** — Pixel-perfect PDF generation

### Advanced Workbench

- **Dockable Panels** — Flexible layout with sidebar, editor, and preview panels
- **Floating Windows** — Pop out any panel into independent floating windows
- **Keyboard Shortcuts** — Full keyboard navigation support
- **Version History** — Track changes and restore previous versions

### Visit Tracking & Analytics

- **Visit Logging** — Track when your shared resume is viewed
- **Device Binding** — Secure your account with device UUID and secondary password
- **Share Link Analytics** — Monitor clicks and engagement on shared links
- **Dashboard Insights** — Visual analytics for resume activity

### Cross-Device Sync

- **Cloud Backup** — Optional server-side sync for multi-device access
- **Conflict Resolution** — Automatic merge of concurrent edits
- **Version Sync** — Keep resume versions consistent across devices

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** >= 18.0.0
- **npm** >= 9.0.0

### Installation

```bash
# Clone the repository
git clone https://github.com/your-org/resume-factory.git
cd resume-factory

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`.

### Build for Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

---

## 🏗️ Architecture

### Tech Stack

| Layer                 | Technology                              |
| --------------------- | --------------------------------------- |
| **Framework**         | TanStack Start + Vite                   |
| **UI**                | React 18 + Tailwind CSS + Framer Motion |
| **Database (Client)** | sql.js + IndexedDB                      |
| **Database (Server)** | better-sqlite3 / @libsql/client (Turso) |
| **Editor**            | TipTap (Rich Text)                      |
| **Layout**            | dockview-react (Dockable Panels)        |
| **State**             | Zustand + React Query                   |
| **i18n**              | Custom translation system (EN/ZH)       |
| **PDF**               | html2pdf.js + pdfjs-dist                |

### Project Structure

```
resume-factory/
├── src/
│   ├── app/                    # TanStack Start routes
│   │   ├── (public)/           # Public pages (landing, locale)
│   │   └── app/                # Protected app
│   │       ├── dashboard/      # Dashboard pages
│   │       └── workbench/      # Resume editor
│   ├── components/
│   │   ├── dockview/           # Panel management system
│   │   ├── editor/             # Resume editor components
│   │   ├── home/               # Landing page sections
│   │   └── ui/                 # Reusable UI components
│   ├── lib/
│   │   ├── database/           # SQLite implementation
│   │   │   ├── client/         # Client-side (sql.js)
│   │   │   └── server/         # Server-side (better-sqlite3)
│   │   ├── services/           # Business logic services
│   │   ├── sync/               # Sync queue & conflict resolution
│   │   └── crypto/             # Password hashing (Web Crypto API)
│   ├── hooks/                  # Custom React hooks
│   ├── stores/                 # Zustand stores
│   ├── i18n/                   # Internationalization
│   └── styles/                 # Global styles & themes
├── public/
│   ├── features/svg/           # Feature illustration assets
│   ├── fonts/                  # CJK font files
│   └── sql.js/                 # Localized sql.js WASM files
└── data/                       # Server SQLite databases (git-ignored)
```

---

## 🗄️ SQLite Implementation

Resume Factory uses SQLite for both client-side and server-side data storage, implementing an **offline-first** architecture with optional cloud sync.

### Client Database (Browser)

**Technology**: sql.js (SQLite compiled to WebAssembly) + IndexedDB

**Initialization Flow**:

```
initClientDatabase()
  ├── Load sql.js WASM from /public/sql.js/
  ├── Check IndexedDB for existing database
  ├── Create new or load existing database
  ├── Run migrations (schema v1, v2)
  └── Return database instance
```

**Tables**:
| Table | Purpose |
|-------|---------|
| `visit_logs` | Track resume visit history |
| `resume_versions` | Version history for each resume |
| `device_info` | Device UUID and binding info |
| `sync_metadata` | Sync state tracking |

**Persistence**:

- Database is exported as `Uint8Array` and saved to IndexedDB via `idb-keyval`
- Auto-saves on: page visibility change, before unload, and explicit `persist()` calls
- Supports optional **absurd-sql + OPFS** mode for higher performance (requires `VITE_USE_ABSURD_SQL=true`)

**Usage Example**:

```typescript
import { initClientDatabase, getClientDatabase } from "@/lib/database/client";

// Initialize (call once at app startup)
const db = await initClientDatabase();

// Use anywhere after initialization
const clientDb = getClientDatabase();
clientDb.run("INSERT INTO visit_logs (id, uuid, visit_date) VALUES (?, ?, ?)", [
  crypto.randomUUID(),
  deviceUuid,
  new Date().toISOString(),
]);
```

### Server Database (Node.js)

**Technology**: better-sqlite3 (local) or @libsql/client (Turso cloud)

**Initialization Flow**:

```
initServerDatabase()
  ├── Create /data directory if not exists
  ├── Open better-sqlite3 at data/resume-factory-server.db
  ├── Enable WAL mode for concurrent access
  └── Run migrations (schema v1, v2, v3)
```

**Tables**:
| Table | Purpose |
|-------|---------|
| `visit_logs` | Aggregated visit data from clients |
| `device_bindings` | Device UUID + secondary password hashes |
| `resumes` | Resume metadata and current version |
| `resume_versions` | Full version history with diffs |
| `sync_records` | Sync operation tracking |
| `share_links` | Shared resume links with access control |
| `jd_matches` | Job description matching results |

**Two Modes**:

1. **Local Mode** (default): `better-sqlite3` with synchronous API
2. **Turso Mode**: Set `TURSO_DATABASE_URL` env var to use cloud database

**Usage Example**:

```typescript
import { initServerDatabase, getServerDatabase } from "@/lib/database/server";

// Initialize (called in API routes or server startup)
initServerDatabase();

const db = getServerDatabase();
const visits = db.prepare("SELECT * FROM visit_logs WHERE uuid = ?").all(uuid);
```

### Data Flow

```
┌─────────────────┐     ┌──────────────────┐
│   Browser       │     │   Server (Node)  │
│                 │     │                  │
│  sql.js +       │     │  better-sqlite3  │
│  IndexedDB      │◄───►│  / Turso         │
│                 │     │                  │
│  Client DB:     │     │  Server DB:      │
│  - visit_logs   │     │  - visit_logs    │
│  - resume_vers  │     │  - device_bind   │
│  - device_info  │     │  - resumes       │
│  - sync_meta    │     │  - resume_vers   │
│                 │     │  - sync_records  │
│                 │     │  - share_links   │
└─────────────────┘     └──────────────────┘
         │                        │
         └──── Sync Queue ────────┘
              (fetch API)
```

### Migration System

Both client and server use versioned migrations:

```typescript
// Client migrations
export const CLIENT_MIGRATIONS = [
  { version: 1, name: "initial_schema", sql: CLIENT_SCHEMA },
  { version: 2, name: "resume_versions_unique_constraint", sql: MIGRATION_V2 },
];

// Server migrations
export const SERVER_MIGRATIONS = [
  { version: 1, name: "initial_schema", sql: SERVER_SCHEMA },
  { version: 2, name: "rate_limiting_fields", sql: MIGRATION_V2 },
  { version: 3, name: "jd_matches", sql: MIGRATION_V3 },
];
```

Migrations run automatically on database initialization. New migrations are detected by checking the `sync_metadata` table for the current version.

---

## 🔧 Configuration

### Environment Variables

| Variable              | Description                    | Default                     |
| --------------------- | ------------------------------ | --------------------------- |
| `TURSO_DATABASE_URL`  | Turso cloud database URL       | (uses local better-sqlite3) |
| `TURSO_AUTH_TOKEN`    | Turso authentication token     | (optional)                  |
| `VITE_USE_ABSURD_SQL` | Enable OPFS mode for client DB | `false`                     |

### AI Provider Configuration

Configure AI providers in the dashboard Settings > AI Config:

- **OpenAI** — `gpt-4`, `gpt-3.5-turbo`
- **Claude** — `claude-3-opus`, `claude-3-sonnet`
- **Gemini** — `gemini-pro`, `gemini-ultra`
- **DeepSeek**, **Qwen**, **Zhipu**, **Moonshot**, **SiliconFlow**, and more

---

## 🌐 Internationalization

Resume Factory supports multiple languages:

- **English** (`en`) — Default
- **Chinese** (`zh`) — 简体中文

Language is detected from browser locale and can be changed in Settings.

---

## 📝 Available Scripts

| Command                               | Description                        |
| ------------------------------------- | ---------------------------------- |
| `npm run dev`                         | Start development server           |
| `npm run build`                       | Build for production               |
| `npm start`                           | Start production server            |
| `npm run preview`                     | Preview production build           |
| `npm run release`                     | Create a new version release       |
| `npm run generate:template-snapshots` | Generate template preview images   |
| `npm run install:playwright`          | Install Playwright for E2E testing |

---

## 🛡️ Security

- **Local Storage** — All resume data stays on your device by default
- **Web Crypto API** — Password hashing using PBKDF2 (client-side)
- **bcrypt** — Server-side password hashing
- **Device Binding** — Optional secondary password for device access
- **Rate Limiting** — Failed login attempt tracking and lockout

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📮 Support

- **Issues**: [GitHub Issues](https://github.com/your-org/resume-factory/issues)
- **Discussions**: [GitHub Discussions](https://github.com/your-org/resume-factory/discussions)

---

<p align="center">Made with ❤️ by the Resume Factory team</p>
