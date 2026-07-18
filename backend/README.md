# Backend - Smart Interview System

AI-powered technical interview platform with real-time streaming, automatic evaluation, and Celery async task processing.

## Tech Stack

- **Python 3.12** + **FastAPI**
- **SQLAlchemy 2.0** (async ORM)
- **MySQL** (aiomysql / pymysql)
- **Redis** (Celery broker + result backend)
- **Celery** (async task queue)
- **LiteLLM** (multi-model LLM gateway — OpenAI, Ollama, etc.)
- **Pydantic V2** (request/response validation)
- **Alembic** (database migrations)
- **JWT** (python-jose + passlib/bcrypt)
- **SSE** (sse-starlette for streaming responses)

## Prerequisites

- Python 3.12+
- MySQL 8.0+
- Redis 7.0+
- LLM API key (OpenAI, Anthropic, etc.) or local Ollama instance

## Quick Start

```bash
cd backend

# 1. Create and activate virtual environment
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS/Linux

# 2. Install dependencies
pip install -r requirements.txt

# 3. Configure environment
cp .env.example .env
# Edit .env — set database credentials, LLM_API_KEY, etc.

# 4. Run database migrations
alembic upgrade head

# 5. Start the server
uvicorn app.main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`.

## Environment Variables

Copy `.env.example` to `.env` and adjust the values:

```bash
cp .env.example .env
```

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | Async MySQL connection string | `mysql+aiomysql://root:password@localhost:3306/interview_db` |
| `DATABASE_URL_SYNC` | Sync MySQL connection string (for Alembic) | `mysql+pymysql://root:password@localhost:3306/interview_db` |
| `REDIS_URL` | Redis URL for caching | `redis://localhost:6379/0` |
| `CELERY_BROKER_URL` | Celery message broker | `redis://localhost:6379/1` |
| `CELERY_RESULT_BACKEND` | Celery result backend | `redis://localhost:6379/2` |
| `SECRET_KEY` | JWT signing key — **change this for production** | `your-secret-key-change-in-production` |
| `ALGORITHM` | JWT algorithm | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token expiry in minutes | `1440` |
| `DEFAULT_LLM_MODEL` | Default LLM model identifier | `openai/gpt-4o` |
| `LLM_API_KEY` | LLM provider API key (required) | *(empty)* |
| `LLM_TEMPERATURE` | LLM generation temperature | `0.7` |
| `LLM_MAX_TOKENS` | LLM max output tokens | `2048` |
| `OPENAI_API_BASE` | Custom OpenAI-compatible API base URL | *(none)* |
| `OLLAMA_BASE_URL` | Local Ollama endpoint | `http://localhost:11434` |
| `LOCAL_LLM_MODEL` | Local model identifier (e.g. `qwen2.5:7b`) | `qwen2.5:7b` |
| `HOST` | Server bind address | `0.0.0.0` |
| `PORT` | Server port | `8000` |
| `CORS_ORIGINS` | Allowed CORS origins | `["http://localhost:3000", "http://localhost:3001"]` |

## Running Celery Worker

In a separate terminal:

```bash
celery -A app.tasks.celery_app worker --loglevel=info --concurrency=4
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login and receive JWT token |
| GET | `/api/auth/me` | Get current user profile |
| GET | `/api/questions` | List questions (filtered, paginated) |
| GET | `/api/questions/{id}` | Get a single question |
| POST | `/api/questions` | Create a question |
| PUT | `/api/questions/{id}` | Update a question |
| DELETE | `/api/questions/{id}` | Delete a question |
| POST | `/api/questions/generate` | Generate questions via AI (placeholder) |
| GET | `/api/questions/categories` | List question categories |
| POST | `/api/questions/categories` | Create a category |
| PUT | `/api/questions/categories/{id}` | Update a category |
| DELETE | `/api/questions/categories/{id}` | Delete a category |
| GET | `/api/interviews` | List interview sessions |
| POST | `/api/interviews` | Create an interview session |
| GET | `/api/interviews/{id}` | Get session details |
| POST | `/api/interviews/{id}/start` | Start an interview (AI generates first question) |
| POST | `/api/interviews/{id}/message` | Send a candidate message (non-streaming) |
| POST | `/api/interviews/{id}/stream` | Stream AI responses via SSE |
| POST | `/api/interviews/{id}/end` | End interview and generate evaluation |
| GET | `/api/interviews/{id}/messages` | Get all conversation messages |
| GET | `/api/evaluations` | List all evaluation reports |
| GET | `/api/evaluations/{id}` | Get a single evaluation |
| GET | `/api/evaluations/session/{session_id}` | Get evaluation for a session |
| GET | `/api/evaluations/analytics` | Get analytics summary |
| GET | `/health` | Health check |

> **Note:** All routes are prefixed with `/api` in the frontend integration. The routers above define their own prefixes (`/auth`, `/questions`, `/interviews`, `/evaluations`).

## Authentication

The API uses JWT Bearer tokens. Obtain a token via login:

```bash
curl -X POST http://localhost:8000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com", "password": "secret"}'
```

Include the token in subsequent requests:

```
Authorization: Bearer <access_token>
```

## Project Structure

```
backend/
├── alembic/              # Database migrations
│   ├── versions/         # Migration scripts
│   └── env.py            # Alembic configuration
├── alembic.ini           # Alembic CLI config
├── app/
│   ├── api/              # Route handlers (FastAPI routers)
│   │   ├── auth.py       # Registration, login, profile
│   │   ├── evaluations.py # Evaluation reports & analytics
│   │   ├── interviews.py  # Interview session management + SSE
│   │   └── questions.py   # Question bank CRUD
│   ├── core/             # Configuration, security, database
│   │   ├── config.py     # Pydantic Settings (env-driven)
│   │   ├── database.py   # Async engine & session factory
│   │   └── security.py   # JWT creation & password hashing
│   ├── models/           # SQLAlchemy ORM models
│   │   ├── category.py
│   │   ├── evaluation.py
│   │   ├── interview.py
│   │   ├── message.py
│   │   ├── question.py
│   │   └── user.py
│   ├── schemas/          # Pydantic request/response models
│   │   ├── evaluation.py
│   │   ├── interview.py
│   │   ├── question.py
│   │   └── user.py
│   ├── services/         # Business logic
│   │   ├── interview_service.py  # Interview orchestration
│   │   └── llm_service.py        # LiteLLM unified interface
│   ├── tasks/            # Celery background tasks
│   │   ├── celery_app.py
│   │   └── interview_tasks.py
│   └── main.py           # FastAPI application entrypoint
├── .env.example           # Environment variable template
├── requirements.txt       # Python dependencies
└── README.md
```

## Development

### Database Migrations

```bash
# Generate a new migration after model changes
alembic revision --autogenerate -m "description"

# Apply migrations
alembic upgrade head

# Rollback one step
alembic downgrade -1

# Check current revision
alembic current
```

### Code Quality

```bash
# Format code
ruff format app/

# Lint
ruff check app/
```

### Testing

```bash
pytest
pytest --cov=app --cov-report=html  # HTML coverage report
```

### API Documentation

Once the server is running, visit:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

## LLM Configuration

The system uses **LiteLLM** as a unified gateway, supporting multiple providers. Set `DEFAULT_LLM_MODEL` and `LLM_API_KEY` in `.env` to switch providers.

### OpenAI (default)

```env
DEFAULT_LLM_MODEL=openai/gpt-4o
LLM_API_KEY=sk-xxx
```

### Anthropic (Claude)

```env
DEFAULT_LLM_MODEL=anthropic/claude-3-5-sonnet-20241022
LLM_API_KEY=sk-ant-xxx
```

### Qwen (阿里云 DashScope)

```env
DEFAULT_LLM_MODEL=dashscope/qwen-max
LLM_API_KEY=sk-xxx
```

### Ollama (local model)

Uncomment the Ollama lines in `.env.example` and set:

```env
DEFAULT_LLM_MODEL=ollama/qwen2.5:7b
# LLM_API_KEY is not required for local models
```

Make sure Ollama is running locally (`ollama serve`) and the model is pulled (`ollama pull qwen2.5:7b`).

### Custom OpenAI-compatible API

For proxies like vLLM, LM Studio, or other OpenAI-compatible endpoints:

```env
DEFAULT_LLM_MODEL=openai/your-model-name
OPENAI_API_BASE=https://your-proxy/v1
LLM_API_KEY=xxx
```

> **Tip:** LiteLLM supports many more providers. The model identifier format is `{provider}/{model_name}` — see the [LiteLLM providers docs](https://docs.litellm.ai/docs/providers) for the full list.

## Production Deployment

1. Set a strong `SECRET_KEY` in `.env`
2. Use a production ASGI server (e.g., `gunicorn` with `uvicorn.workers`)
3. Run Alembic migrations before deploying: `alembic upgrade head`
4. Start Celery workers on separate machines if needed
5. Use a reverse proxy (nginx/Traefik) in front of uvicorn

Example with Gunicorn:

```bash
gunicorn app.main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```
