# Smart Interview System

AI-powered technical interview platform with multi-language support, built with Next.js 16 + FastAPI.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16, React 19, TypeScript, TailwindCSS v4, shadcn/ui, Zustand |
| **Backend** | Python 3.11+, FastAPI, SQLAlchemy 2.0 (async), Pydantic 2 |
| **Database** | MySQL 8 (utf8mb4) |
| **Cache/Queue** | Redis 7, Celery 5.4 |
| **AI** | LiteLLM 1.50 (unified gateway: GPT-4o, Claude, Qwen, Ollama, etc.) |
| **Deployment** | Docker Compose |

## Features

- **AI-Powered Interviews** — Real-time questioning with contextual follow-ups via streaming (SSE)
- **Multi-Language Support** — Choose interview language (中文 / English) when creating a session; the AI interviewer communicates entirely in the selected language
- **Multi-Model Support** — Switch between GPT-4o, Claude, Qwen, Ollama, or any LiteLLM-compatible model
- **Automated Evaluation** — Post-interview scoring across technical depth, communication, and problem-solving with hire/no-hire recommendations
- **Question Bank** — CRUD management with categories, tags, difficulty levels (easy/medium/hard), and multiple question types
- **Analytics Dashboard** — Score distributions, pass rates, and session statistics via Recharts
- **Full i18n** — Frontend UI supports zh-CN / en-US with localStorage persistence and auto-detection

## Quick Start

### Prerequisites

- Docker & Docker Compose (recommended) **or**
- Node.js 18+, Python 3.11+, MySQL 8, Redis 7 (local development)

### Option 1: Docker (Recommended)

```bash
# Clone and enter the project
cd interview_system

# Copy environment templates
cp backend/.env.example backend/.env
# Edit backend/.env with your LLM API key and database credentials

# Start all services
docker compose up -d

# Frontend:  http://localhost:3000
# Backend:   http://localhost:8000
# API Docs:  http://localhost:8000/docs
```

### Option 2: Local Development

#### 1. Database Setup

```bash
# Create the database (MySQL)
mysql -u root -p -e "CREATE DATABASE interview_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"

# Seed initial data
mysql -u root -p interview_db < init_db.sql
```

#### 2. Backend

```bash
cd backend

# Create virtual environment
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS/Linux

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env — set LLM_API_KEY, DATABASE_URL, etc.

# Run migrations (add language column to interview_sessions)
set PYTHONPATH=.
alembic upgrade head

# Start the API server
uvicorn app.main:app --reload --port 8000
```

#### 3. Frontend

```bash
cd frontend

npm install
# or
pnpm install

# Configure (optional — defaults to localhost:8000)
cp .env.example .env.local

npm run dev
# Open http://localhost:3000
```

#### 4. Celery Worker (optional)

```bash
cd backend
set PYTHONPATH=.
celery -A app.tasks.celery_app worker --loglevel=info
```

## Project Structure

```
interview_system/
├── backend/                      # FastAPI backend
│   ├── app/
│   │   ├── api/                  # Route handlers (auth, interviews, questions)
│   │   ├── core/                 # Config, database, security utilities
│   │   ├── models/               # SQLAlchemy ORM models
│   │   ├── schemas/              # Pydantic request/response schemas
│   │   ├── services/             # Business logic (LLM, interview engine)
│   │   ├── tasks/                # Celery background tasks
│   │   └── main.py               # FastAPI application entry
│   ├── alembic/                  # Database migrations
│   ├── alembic.ini               # Alembic configuration
│   ├── requirements.txt
│   └── .env.example
├── frontend/                     # Next.js 16 frontend
│   ├── src/
│   │   ├── app/                  # App Router pages & layouts
│   │   │   ├── (auth)/           # Login & Register
│   │   │   └── (dashboard)/      # Dashboard, Interviews, Questions, Results, Analytics
│   │   ├── components/ui/        # shadcn/ui primitive components
│   │   ├── lib/                  # API client, i18n, utilities
│   │   └── store/                # Zustand stores
│   ├── package.json
│   └── .env.local
├── docker-compose.yml            # Full-stack orchestration
├── init_db.sql                   # Database schema + seed data
└── README.md
```

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current user profile |

### Questions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/questions` | List questions (paginated, filterable) |
| POST | `/api/questions` | Create a new question |
| PUT | `/api/questions/:id` | Update a question |
| DELETE | `/api/questions/:id` | Delete a question |
| GET | `/api/questions/categories` | List all categories |
| POST | `/api/questions/categories` | Create a category |

### Interviews

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/interviews` | List all interview sessions |
| GET | `/api/interviews/:id` | Get session details |
| POST | `/api/interviews` | **Create session** (includes `language` field) |
| POST | `/api/interviews/:id/start` | Start interview, get first AI question |
| POST | `/api/interviews/:id/message` | Send candidate answer, get AI response |
| POST | `/api/interviews/:id/stream` | SSE streaming AI response |
| POST | `/api/interviews/:id/end` | End interview and generate evaluation |
| GET | `/api/interviews/:id/messages` | Get conversation history |

### Evaluations

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/evaluations` | List all evaluation reports |
| GET | `/api/evaluations/:id` | Get a single evaluation |
| GET | `/api/evaluations/session/:id` | Get evaluation for a session |
| GET | `/api/evaluations/analytics` | Aggregate analytics summary |

## Environment Variables

### Backend (`.env`)

Copy `backend/.env.example` to `backend/.env` and fill in your values:

```bash
cp backend/.env.example backend/.env
```

| Variable | Default | Description |
|----------|---------|-------------|
| `DATABASE_URL` | `mysql+aiomysql://...` | Async database connection (for the app) |
| `DATABASE_URL_SYNC` | `mysql+pymysql://...` | Sync database connection (for Alembic migrations) |
| `REDIS_URL` | `redis://localhost:6379/0` | Redis connection |
| `CELERY_BROKER_URL` | `redis://localhost:6379/1` | Celery message broker |
| `CELERY_RESULT_BACKEND` | `redis://localhost:6379/2` | Celery result storage |
| `SECRET_KEY` | `your-secret-key-change-in-production` | JWT signing key — **change this for production** |
| `ALGORITHM` | `HS256` | JWT algorithm |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `1440` | Token expiry (24 hours) |
| `DEFAULT_LLM_MODEL` | `openai/gpt-4o` | LiteLLM model identifier |
| `LLM_API_KEY` | *(empty)* | Your LLM provider API key |
| `LLM_TEMPERATURE` | `0.7` | Generation temperature |
| `LLM_MAX_TOKENS` | `2048` | Max output tokens |
| `HOST` | `0.0.0.0` | Bind address |
| `PORT` | `8000` | Server port |

#### Configuring the LLM

The system uses [LiteLLM](https://docs.litellm.ai/docs/providers) as a unified gateway, so you can switch between providers easily.

**OpenAI (default)**
```env
DEFAULT_LLM_MODEL=openai/gpt-4o
LLM_API_KEY=sk-xxx
```

**Anthropic (Claude)**
```env
DEFAULT_LLM_MODEL=anthropic/claude-3-5-sonnet-20241022
LLM_API_KEY=sk-ant-xxx
```

**Qwen (阿里云 DashScope)**
```env
DEFAULT_LLM_MODEL=dashscope/qwen-max
LLM_API_KEY=sk-xxx
```

**Ollama (本地模型)**
```env
# Uncomment in .env.example, then:
# OLLAMA_BASE_URL=http://localhost:11434
# LOCAL_LLM_MODEL=ollama/qwen2.5:7b
# DEFAULT_LLM_MODEL=ollama/qwen2.5:7b
```

> **Tip:** LiteLLM supports many more providers. The model identifier format is `{provider}/{model_name}` — see [LiteLLM providers docs](https://docs.litellm.ai/docs/providers) for the full list.

#### Configuring the Database

Make sure MySQL is running and create the database first:
```sql
CREATE DATABASE interview_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Then set the connection strings in `.env`:
```env
DATABASE_URL=mysql+aiomysql://root:your_password@localhost:3306/interview_db
DATABASE_URL_SYNC=mysql+pymysql://root:your_password@localhost:3306/interview_db
```

Replace `root`, `your_password`, and `interview_db` with your actual credentials.

### Frontend (`.env.local`)

| Variable | Default | Description |
|----------|---------|-------------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:8000/api` | Backend API base URL |

Usually no changes needed for local development. If your backend runs on a different port, update this value.

## Database Schema

Six tables:

| Table | Purpose |
|-------|---------|
| `users` | Authentication — interviewer and candidate accounts |
| `categories` | Question organization (e.g., Data Structures, System Design) |
| `questions` | Question bank with type, difficulty, tags, scoring rubrics |
| `interview_sessions` | Active interview instances with language, difficulty, and status |
| `conversation_messages` | Chat history (interviewer ↔ candidate) |
| `evaluation_reports` | Final assessment with scores and hiring recommendation |

## Multi-Language Support

When creating an interview session, select a language:

- **中文 (zh-CN)** — AI interviewer uses Chinese throughout
- **English (en-US)** — AI interviewer uses English throughout

The language choice affects:
1. The LLM system prompt (interviewer persona and rules)
2. The evaluation prompt (scoring instructions)
3. The interview flow — all questions, follow-ups, and feedback are in the selected language

## Running Tests

```bash
# Backend
cd backend
pytest

# Frontend
cd frontend
npm test
```

## Deployment

### Docker Compose

```bash
docker compose up -d --build
```

All services (MySQL, Redis, Backend, Celery Worker, Frontend) are orchestrated in [docker-compose.yml](docker-compose.yml).

### Production Checklist

1. Change `SECRET_KEY` to a strong random value
2. Set `LLM_API_KEY` to your production API key
3. Use a production database (not MySQL container)
4. Enable HTTPS (reverse proxy: nginx, Cloudflare)
5. Set `CORS_ORIGINS` to your production domain
6. Run Alembic migrations before deploying: `alembic upgrade head`

## Troubleshooting

### Frontend

**`Next.js package not found` / 构建报错**

通常是 `.next` 缓存损坏或 `node_modules` 不完整导致的。

```bash
cd frontend
# 清除构建缓存
Remove-Item -Recurse -Force .next          # Windows
rm -rf .next                               # macOS/Linux
# 重新安装依赖（如果 node_modules 缺失）
npm install
# 重新启动
npm run dev
```

**`node_modules` 缺失或损坏**

Windows 上杀毒软件有时会误删文件。如果遇到 `package not found` 类错误：

```bash
cd frontend
Remove-Item -Recurse -Force node_modules
Remove-Item -Force package-lock.json
npm install
```

**端口 3000 被占用**

```bash
# 指定其他端口启动
npm run dev -- -p 3001
```

### Backend

**数据库连接失败**

确认 MySQL 正在运行，且 `.env` 中的 `DATABASE_URL` 和 `DATABASE_URL_SYNC` 填写正确。

**Alembic 迁移失败**

```bash
cd backend
# 查看当前迁移状态
alembic current
# 如果有悬空迁移，尝试 downgrade 再 upgrade
alembic downgrade base
alembic upgrade head
```

## License

MIT
