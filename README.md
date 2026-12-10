# Enterprise AI Platform

![CI](https://github.com/ayushp2563/enterprise_ai/actions/workflows/ci.yml/badge.svg)

Document Q&A platform with RAG, built with FastAPI, LangChain, SentenceTransformers and PostgreSQL with pgvector. Answers come back with source citations. Personal project; runs locally with Docker Compose.

## 🎯 Features

- **RAG Q&A**: Questions are answered from ingested documents, and responses include source citations
- **Document ingestion**: PDF, DOCX, TXT, and Markdown files are split into chunks with LangChain and embedded with SentenceTransformers
- **Vector search**: Embeddings are stored in PostgreSQL with pgvector, and retrieval uses similarity search
- **LLM**: Answers are generated with Groq (`llama-3.3-70b-versatile` by default)
- **REST API**: FastAPI endpoints for document Q&A, with pytest tests
- **Access control**: JWT login, three roles (`company_admin`, `hr_manager`, `employee`), and `require_role` checks in `app/security/auth.py`
- **Workflow helpers**: Ticket creation and report summarization (these routes still accept the legacy API key)
- **Web UI**: Next.js app in `frontend/` with login and admin, HR, and employee pages. Docker Compose starts PostgreSQL and the API; run the UI from `frontend/` separately

## 🛠️ Tech Stack

- **Backend**: Python 3.11, FastAPI
- **Chunking**: LangChain `RecursiveCharacterTextSplitter`
- **LLM**: Groq (`llama-3.3-70b-versatile`)
- **Database**: PostgreSQL 16 with pgvector
- **Embeddings**: SentenceTransformers (`all-MiniLM-L6-v2`)
- **Local runtime**: Docker Compose (PostgreSQL and the API)
- **UI**: Next.js in `frontend/`

## 📋 Prerequisites

- Docker and Docker Compose
- Groq API key ([Get one here](https://console.groq.com))

## 🚀 Quick Start

### 1. Clone and Setup

```bash
git clone https://github.com/ayushp2563/enterprise_ai.git
cd enterprise_ai
```

### 2. Configure Environment

Copy the example environment file and add your Groq API key:

```bash
cp .env.example .env
```

Edit `.env` and set your Groq API key:
```
GROQ_API_KEY=your_groq_api_key_here
API_KEY=your_secure_api_key_here
SECRET_KEY=your_secret_key_here
```

`SECRET_KEY` signs JWTs. `API_KEY` is only for the legacy workflow routes.

### 3. Start Services

```bash
cd docker
docker-compose up -d
```

This will start:
- PostgreSQL with pgvector on port 5432
- FastAPI application on port 8000

### 4. Initialize Database

Wait for services to be healthy, then initialize the database:

```bash
docker-compose exec app python scripts/init_db.py
```

### 5. Verify Installation

```bash
curl http://localhost:8000/health
```

You should see: `{"status":"healthy","service":"enterprise-ai-assistant"}`

## 📚 API Documentation

Once running, visit:
- **Interactive API Docs**: http://localhost:8000/docs
- **Alternative Docs**: http://localhost:8000/redoc

### Authentication

`POST /api/auth/login` checks the email and password and returns a JWT access token and a refresh token. Document, query, user, and HR routes expect that access token:

```bash
Authorization: Bearer <access_token>
```

`/` and `/health` do not require a token. Workflow routes (`/api/workflows/execute`) still accept the legacy API key:

```bash
X-API-Key: your_api_key_here
```

Login:

```bash
curl -X POST "http://localhost:8000/api/auth/login" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "you@example.com",
    "password": "your_password"
  }'
```

### Key Endpoints

#### 1. Upload Document

Requires `company_admin` or `hr_manager`.

```bash
curl -X POST "http://localhost:8000/api/documents/upload" \
  -H "Authorization: Bearer <access_token>" \
  -F "file=@document.pdf" \
  -F "title=Company Policy"
```

#### 2. Query Documents (RAG)

Any of the three roles can call this after login.

```bash
curl -X POST "http://localhost:8000/api/query/" \
  -H "Authorization: Bearer <access_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "question": "What is our vacation policy?",
    "top_k": 5
  }'
```

#### 3. Create Ticket (Workflow)

This route still uses the legacy API key.

```bash
curl -X POST "http://localhost:8000/api/workflows/execute" \
  -H "X-API-Key: your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "workflow_type": "ticket_creation",
    "parameters": {
      "title": "Bug in login page",
      "description": "Users cannot log in with SSO",
      "priority": "high",
      "category": "bug"
    }
  }'
```

#### 4. Summarize Report (Workflow)

```bash
curl -X POST "http://localhost:8000/api/workflows/execute" \
  -H "X-API-Key: your_api_key_here" \
  -H "Content-Type: application/json" \
  -d '{
    "workflow_type": "report_summary",
    "parameters": {
      "report_text": "Your long report text here...",
      "max_length": 500
    }
  }'
```

#### 5. List Documents

Any logged-in role. Results are limited to that user's company.

```bash
curl -X GET "http://localhost:8000/api/documents/" \
  -H "Authorization: Bearer <access_token>"
```

## 🏗️ Project Structure

```
enterprise_ai/
├── app/
│   ├── main.py
│   ├── config.py
│   ├── models/
│   │   ├── auth.py                  # company_admin, hr_manager, employee
│   │   ├── documents.py
│   │   └── workflows.py
│   ├── services/
│   │   ├── auth_service.py          # JWT access and refresh tokens
│   │   ├── document_ingestion.py    # LangChain chunking, SentenceTransformers
│   │   ├── vector_store.py          # PostgreSQL pgvector
│   │   ├── llm_service.py           # Groq
│   │   ├── rag_engine.py            # RAG and source citations
│   │   └── workflow_automation.py
│   ├── api/
│   │   ├── auth.py                  # login
│   │   ├── query.py
│   │   ├── documents.py
│   │   ├── users.py
│   │   ├── hr.py
│   │   └── workflows.py             # legacy API key
│   └── security/
│       └── auth.py                  # get_current_user, require_role
├── frontend/                        # Next.js UI
├── docker/
│   ├── Dockerfile
│   └── docker-compose.yml
├── scripts/
│   └── init_db.py
├── tests/
├── requirements.txt
├── .env.example
└── README.md
```

## 🧪 Development

### Install Dependencies Locally

```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### Run Tests

**Backend** (uses mocked auth/LLM/HR services; no live Groq key required):

```bash
export $(grep -v '^#' .env.example | xargs)  # or copy .env.example to .env
pytest tests/ -v --cov=app
```

**Frontend:**

```bash
cd frontend
npm ci
npm run lint
npm run typecheck
npm run build
```

GitHub Actions runs the same checks on push and pull requests (see `.github/workflows/ci.yml`).

### Accessibility

Public pages are checked with axe-core and Playwright:

```bash
cd frontend
npm run a11y:audit
```

See [docs/accessibility.md](docs/accessibility.md) for audit scope and findings.

### View Logs

```bash
docker-compose logs -f app
```

### Stop Services

```bash
docker-compose down
```

### Reset Database

```bash
docker-compose down -v
docker-compose up -d
docker-compose exec app python scripts/init_db.py
```

## 🔒 Security

Login (`POST /api/auth/login`) returns a JWT access token. `get_current_user` in `app/security/auth.py` accepts that bearer token, requires token type `access`, and loads the active user.

Users have one of three roles: `company_admin`, `hr_manager`, and `employee`.

`require_role(*allowed_roles)` in `app/security/auth.py` returns 403 when the caller's role is not in the allowed set. Route dependencies in the same file enforce fixed sets:

- `require_admin` allows `company_admin` (update or deactivate a user)
- `require_hr_or_admin` allows `company_admin` or `hr_manager` (document upload and delete, HR routes, inviting users)
- `get_current_user` allows any of the three roles after login (document Q&A and listing documents)

`require_role` is the checker for an explicit list of roles. `require_admin` and `require_hr_or_admin` repeat that check for their fixed sets, and those are the dependencies the routes use.

Workflow routes still accept the legacy `X-API-Key` header through `verify_api_key`. A `rate_limit_per_minute` setting exists in config and is not applied on requests.

## 📝 License

MIT License - feel free to use this for your portfolio!

## 🤝 Contributing

This is a personal project. Suggestions are welcome. Open an issue or submit a pull request.

## Author

Ayush Prajapati

- Portfolio: https://prajapatiayush.in
- GitHub: https://github.com/ayushp2563
