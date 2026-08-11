# ⚡ NexusSupport AI — Next-Gen Customer Support & Intelligence Console

[![Python](https://img.shields.io/badge/Python-3.10%2B-blue?logo=python&logoColor=white)](https://python.org)
[![Django](https://img.shields.io/badge/Django-5.0%2B-092E20?logo=django&logoColor=white)](https://djangoproject.com)
[![Django REST Framework](https://img.shields.io/badge/DRF-3.15%2B-red?logo=django&logoColor=white)](https://www.django-rest-framework.org/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)](https://reactjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Google Gemini AI](https://img.shields.io/badge/Google_Gemini-2.5--Flash-8E75B2?logo=google-gemini&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

**NexusSupport AI** is an enterprise-grade customer service helpdesk and intelligence console. It bridges customer inquiry management with real-time **AI-driven Sentiment Analysis**, **Automated Ticket Summarization**, and **Smart Agent Draft Generation** powered by Google's `gemini-2.5-flash` model (`google.genai` SDK), backed by a dual-engine architecture with a deterministic offline fallback engine.

---

## 📌 Table of Contents

- [✨ Key Features](#-key-features)
- [🛡️ Role-Based Access Control (RBAC)](#️-role-based-access-control-rbac)
- [🏗️ System Architecture & Data Flow](#️-system-architecture--data-flow)
- [🤖 AI Copilot & Dual-Engine Triage](#-ai-copilot--dual-engine-triage)
- [🛠️ Technology Stack](#️-technology-stack)
- [📂 Project Structure](#-project-structure)
- [⚙️ Environment Configuration](#️-environment-configuration)
- [🚀 Quick Start Guide](#-quick-start-guide)
  - [Option A: Local Manual Setup](#option-a-local-manual-setup)
  - [Option B: Docker Compose Setup](#option-b-docker-compose-setup)
- [🔑 Demo Credentials](#-demo-credentials)
- [🔍 System Health & Diagnostics](#-system-health--diagnostics)
- [📡 API Reference](#-api-reference)
- [🧪 Automated Testing](#-automated-testing)
- [❓ Troubleshooting & FAQ](#-troubleshooting--faq)
- [📜 License](#-license)

---

## ✨ Key Features

* 🎭 **Multi-Role Workspace & Live Role Simulator**: Dedicated dashboard views for **Customers**, **Agents**, and **Admins**. Includes an interactive top-nav Role Simulator widget for instant runtime role swapping during development & demonstrations.
* 🤖 **Real-Time Gemini AI Copilot**:
  * **Customer Sentiment Tracking**: Automatically classifies tickets and incoming messages into *SATISFIED*, *NEUTRAL*, *FRUSTRATED*, or *ANGRY*.
  * **Automated TL;DR Summaries**: Generates single-sentence problem statements from long conversation threads.
  * **One-Click Agent Draft Replies**: Generates context-aware, empathetic reply drafts that support agents can review, modify, and insert into the chat feed with one click.
  * **Smart Auto-Triage**: Auto-categorizes tickets into *TECHNICAL*, *BILLING*, *ACCOUNT*, or *GENERAL*, adjusting urgency levels dynamically.
* 🔒 **Internal Team Notes**: Support agents can post internal private notes (annotated in yellow) that remain hidden from customers while visible across support teams.
* 📊 **BI Dashboard & Analytics**: Interactive charts powered by **Recharts** displaying 7-day ticket volume trends, sentiment breakdown curves, category distributions, and an agent resolution leaderboard.
* 📜 **Immutable Security & Audit Logs**: Comprehensive event trail recording status changes, agent assignments, internal notes, and AI sentiment shifts with structured JSON diff tracking.
* 🔔 **In-App Notification Center**: Real-time notifications alerting customers of status changes and agents of unassigned or high-priority inquiries.
* 🩺 **Connection Diagnostics**: Native CLI commands and REST health check endpoints verifying SQLite/PostgreSQL database connectivity and external Gemini API latency.

---

## 🛡️ Role-Based Access Control (RBAC)

The system enforces strict permission boundaries across backend API views and frontend navigation:

| Feature / Action | 👤 Customer | 🎧 Support Agent | 👑 Administrator |
|---|:---:|:---:|:---:|
| **Create & View Own Tickets** | ✅ | ✅ | ✅ |
| **View All Workspace Tickets** | ❌ | ✅ | ✅ |
| **Claim / Assign Ticket (`assign_to_me`)** | ❌ | ✅ | ✅ |
| **Post Internal Agent Notes** | ❌ | ✅ | ✅ |
| **Trigger AI Copilot Response Drafts** | ❌ | ✅ | ✅ |
| **Access BI Analytics Dashboard** | ❌ | ✅ | ✅ |
| **View Audit Logs & System Diffs** | ❌ | ✅ | ✅ |
| **Role Simulator Widget (Dev Toolbar)** | ✅ | ✅ | ✅ |

---

## 🏗️ System Architecture & Data Flow

### Overall System Architecture

```mermaid
graph TD
    Client["React 18 + TypeScript SPA (Vite)"]
    API["Django REST Framework API"]
    DB[("Database (SQLite / PostgreSQL)")]
    AI["Google Gemini API (gemini-2.5-flash)"]
    Fallback["Rule-Based Local Heuristics Engine"]

    Client <-->|JWT Auth / REST JSON| API
    API <-->|ORM Queries| DB
    API -->|1. Try API Call| AI
    AI -- Timeout / Error / No Key --> Fallback
    AI -->|JSON Sentiment & Draft| API
    Fallback -->|Keyword Heuristics| API
```

### Ticket Life Cycle & Automated Triage Sequence

```mermaid
sequenceDiagram
    autonumber
    actor C as Customer
    participant FE as Frontend React SPA
    participant BE as Django Backend REST API
    participant AI as AICopilotService (Gemini / Fallback)
    participant DB as Database & AuditLog
    actor A as Agent

    C->>FE: Submit New Support Ticket
    FE->>BE: POST /api/tickets/ (Title, Description)
    BE->>AI: analyze_message(description)
    AI-->>BE: Return { sentiment, category, priority, summary }
    BE->>DB: Save Ticket with Sentiment & AI Summary
    BE->>DB: Record AuditLog (TICKET_CREATED) & Create Agent Notifications
    BE-->>FE: Return Created Ticket Data

    A->>FE: View Ticket Detail & Click "AI Draft Reply"
    FE->>BE: POST /api/ai-draft/ { ticket_id }
    BE->>AI: analyze_message(latest_msg, history)
    AI-->>BE: Return { sentiment, summary, suggested_reply }
    BE-->>FE: Return Drafted Response
    A->>FE: Review/Edit Draft & Send Message
    FE->>BE: POST /api/ticket-messages/
    BE->>DB: Save Message & Update Audit Log
```

---

## 🤖 AI Copilot & Dual-Engine Triage

NexusSupport AI features a **resilient dual-engine architecture** for NLP tasks:

```
                  ┌───────────────────────────────┐
                  │   Incoming Ticket / Message   │
                  └──────────────┬────────────────┘
                                 │
                   Has GEMINI_API_KEY set?
                                 │
                 ┌───────────────┴───────────────┐
                YES                              NO
                 │                               │
    ┌────────────▼────────────┐     ┌────────────▼────────────┐
    │  Google Gemini API      │     │  Local Rule Engine      │
    │  (gemini-2.5-flash)     │     │  (Keyword Heuristics)   │
    └────────────┬────────────┘     └────────────┬────────────┘
                 │ (On Error/Fail)               │
                 └──────────────► ◄──────────────┘
                                 │
                    ┌────────────▼────────────┐
                    │ Structured JSON Output  │
                    │ - Sentiment             │
                    │ - Category & Priority   │
                    │ - 1-Sentence Summary    │
                    │ - Agent Draft Reply     │
                    └─────────────────────────┘
```

1. **Primary Engine**: Google Gemini AI (`gemini-2.5-flash` model via the `google-genai` SDK) delivering contextual sentiment evaluation, automated thread summarization, and tone-adjusted reply drafting.
2. **Fallback Engine**: Deterministic local regex and keyword heuristics engine. Ensures **zero downtime** and full developer velocity during offline development or when working without an active API key.

---

## 🛠️ Technology Stack

### Backend
* **Framework**: [Django 5.x](https://www.djangoproject.com/) & [Django REST Framework (DRF)](https://www.django-rest-framework.org/)
* **Authentication**: [SimpleJWT](https://django-rest-framework-simplejwt.readthedocs.io/) (JSON Web Tokens)
* **Database**: Dual support for SQLite (default) and PostgreSQL (`psycopg2-binary`)
* **AI Integration**: Google `google-genai` SDK (`gemini-2.5-flash`)
* **CORS**: `django-cors-headers`

### Frontend
* **Core Library**: [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
* **Build Tool**: [Vite](https://vitejs.dev/)
* **Styling**: [Tailwind CSS](https://tailwindcss.com/)
* **Data Visualization**: [Recharts](https://recharts.org/)
* **Icons**: [Lucide React](https://lucide.dev/)

### Infrastructure & DevOps
* **Containerization**: Docker & Docker Compose
* **Cache / Message Broker**: Redis container integration ready

---

## 📂 Project Structure

```
django-e0/
├── .env                       # Local environment variables configuration
├── .env.example               # Example environment variable template
├── docker-compose.yml         # Multi-container Docker orchestration file
├── README.md                  # Comprehensive documentation
├── resume.tex                 # Project documentation / resume context
├── backend/                   # Django REST Framework application root
│   ├── Dockerfile             # Backend container definition
│   ├── manage.py              # Django management CLI wrapper
│   ├── requirements.txt       # Python dependency manifest
│   ├── seed_data.py           # Database seeder (users, tickets, audit logs)
│   ├── clear_data.py          # Clean slate database purge utility
│   ├── authentication/        # Custom User model & role definition app
│   │   └── models.py          # Extended User model (ADMIN, AGENT, CUSTOMER)
│   ├── nexus_support/         # Django project settings & URL router
│   │   └── settings.py        # Environment-aware Django configurations
│   └── tickets/               # Core domain application
│       ├── ai_copilot.py      # Dual-engine AI Service (Gemini + Local Fallback)
│       ├── connection_checker.py # System connection inspection logic
│       ├── models.py          # Ticket, TicketMessage, AuditLog, Notification models
│       ├── serializers.py     # DRF serializers with nested relationships
│       ├── views.py           # TicketViewSet, Analytics, Health & AI Draft views
│       ├── urls.py            # API routing mapping
│       ├── tests.py           # Automated DRF test suite
│       └── management/
│           └── commands/
│               └── check_connections.py # Custom Django CLI command
└── frontend/                  # React + TypeScript + Vite SPA root
    ├── Dockerfile             # Frontend container definition
    ├── package.json           # Node.js dependencies & scripts
    ├── tailwind.config.js     # Tailwind CSS design system config
    ├── vite.config.ts         # Vite build configuration
    └── src/
        ├── App.tsx            # Main application layout, routing & Role Simulator
        ├── index.css          # Global Tailwind directives & custom CSS
        ├── pages/
        │   ├── Auth.tsx       # JWT Authentication & Login page
        │   ├── Dashboard.tsx  # BI Analytics & KPI metrics overview
        │   ├── TicketsList.tsx# Role-filtered ticket list with search & filters
        │   ├── TicketDetailView.tsx # Interactive thread viewer & AI Copilot drawer
        │   └── AuditLogs.tsx  # System audit trail viewer with JSON diff inspector
        └── services/
            └── api.ts         # Axios API client & token interceptors
```

---

## ⚙️ Environment Configuration

Create a `.env` file in the project root directory (or copy from [`.env.example`](.env.example)):

```env
# Gemini API Key for AI Copilot (Leave blank to use local rule-based fallback engine)
GEMINI_API_KEY=your_gemini_api_key_here

# Database Engine Selection (Set USE_POSTGRES=True for PostgreSQL, or False for SQLite)
USE_POSTGRES=False

# PostgreSQL Connection Settings (Only required if USE_POSTGRES=True)
POSTGRES_DB=nexus_db
POSTGRES_USER=nexus_user
POSTGRES_PASSWORD=nexus_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
```

---

## 🚀 Quick Start Guide

### Option A: Local Manual Setup

#### Prerequisites
* **Python**: `3.10` or higher (`py` or `python`)
* **Node.js**: `18` or higher (`node` and `npm`)

#### 1. Backend Setup

```bash
# Navigate to the backend directory
cd backend

# Install Python dependencies
pip install -r requirements.txt

# Run database migrations
py manage.py migrate

# (Optional) Verify system connectivity & health
py manage.py check_connections

# (Recommended) Seed database with demo accounts & sample tickets
py seed_data.py

# Start the Django development server
py manage.py runserver
```

> 🌐 Backend API will run at: **`http://127.0.0.1:8000/`**

#### 2. Frontend Setup

Open a **new terminal window**:

```bash
# Navigate to the frontend directory
cd frontend

# Install Node modules
npm install

# Launch Vite development server
npm run dev
```

> 🌐 Frontend Application will run at: **`http://localhost:5173/`**

---

### Option B: Docker Compose Setup

Launch the full production-ready environment (PostgreSQL + Redis + Django Backend + Vite Frontend) with a single command:

```bash
docker-compose up --build
```

* **Frontend Console**: [`http://localhost:5173`](http://localhost:5173)
* **Backend REST API**: [`http://localhost:8000`](http://localhost:8000)

To bring down services and volumes:

```bash
docker-compose down -v
```

---

## 🔑 Demo Credentials

If you seeded the database using `py seed_data.py`, use any of the following accounts:

| Role | Username | Password | Email | Access Scope |
|---|---|---|---|---|
| 👑 **Admin** | `admin` | `admin123` | `admin@nexus.ai` | Full System Access, Audit Trail, Analytics |
| 🎧 **Agent** | `agent_john` | `agent123` | `john.doe@nexus.ai` | Ticket Handling, AI Copilot, Leaderboard |
| 🎧 **Agent** | `agent_emma` | `agent123` | `emma.watson@nexus.ai` | Ticket Handling, AI Copilot, Leaderboard |
| 👤 **Customer** | `cust_neha` | `cust123` | `neha@gmail.com` | Customer Support Portal, Own Tickets |
| 👤 **Customer** | `cust_alex` | `cust123` | `alex@corp.com` | Customer Support Portal, Own Tickets |

> 💡 **Pro-Tip**: Use the **Role Simulator** dropdown in the top navigation bar to seamlessly switch between Customer, Agent, and Admin views without re-logging in!

---

## 🔍 System Health & Diagnostics

NexusSupport AI includes built-in connection checking for proactive infrastructure monitoring.

### 1. Command Line Interface (CLI)

```bash
cd backend
py manage.py check_connections
```

**Example Output:**
```
==================================================
  NEXUS SUPPORT AI — SYSTEM HEALTH & CONNECTION CHECK
==================================================

[+] DATABASE CONNECTION:
    - Status: CONNECTED
    - Engine: sqlite (django.db.backends.sqlite3)
    - Database: c:\Users\Om\Documents\django-e0\backend\db.sqlite3
    - Latency: 1.25 ms

[+] GOOGLE GEMINI AI SERVICE:
    - Status: CONNECTED
    - Model: gemini-2.5-flash
    - Mode: Active Gemini API
    - Latency: 340.12 ms

==================================================
  OVERALL SYSTEM STATUS: HEALTHY
==================================================
```

### 2. REST API Health Check

```http
GET /api/health/
```

**Response Payload:**
```json
{
  "status": "HEALTHY",
  "timestamp": "2026-08-11T16:49:55Z",
  "services": {
    "database": {
      "status": "CONNECTED",
      "engine": "sqlite",
      "database": "db.sqlite3",
      "host": "localhost",
      "response_time_ms": 1.25,
      "error": null
    },
    "ai_service": {
      "status": "CONNECTED",
      "provider": "Google Gemini AI",
      "model": "gemini-2.5-flash",
      "mode": "Active Gemini API",
      "response_time_ms": 340.12,
      "error": null
    }
  }
}
```

---

## 📡 API Reference

### Authentication Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|:---:|
| `POST` | `/api/auth/login/` | Obtain JWT Access and Refresh Tokens | 🔓 Public |
| `POST` | `/api/auth/token/refresh/` | Refresh expired JWT access token | 🔓 Public |

### Support Ticket Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|:---:|
| `GET` | `/api/tickets/` | List tickets (Customer sees own; Agent/Admin sees all) | 🔒 Auth |
| `POST` | `/api/tickets/` | Create a new support ticket (Triggers AI auto-triage) | 🔒 Auth |
| `GET` | `/api/tickets/{id}/` | Retrieve full ticket detail and message thread | 🔒 Auth |
| `PATCH` | `/api/tickets/{id}/` | Update ticket status, priority, or assigned agent | 🔒 Auth |
| `POST` | `/api/tickets/{id}/assign_to_me/` | Claim ticket and set status to `IN_PROGRESS` | 🎧 Agent/Admin |

### AI Copilot & Analytics Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|:---:|
| `POST` | `/api/ai-draft/` | Generate Gemini AI suggested reply & sentiment summary | 🎧 Agent/Admin |
| `GET` | `/api/analytics/` | Fetch high-level KPIs, sentiment timeline, and leaderboard | 🎧 Agent/Admin |
| `GET` | `/api/audit-logs/` | Fetch immutable audit trail history and action diffs | 🎧 Agent/Admin |
| `GET` | `/api/notifications/` | Fetch user notification drawer list | 🔒 Auth |
| `POST` | `/api/notifications/mark_all_read/` | Mark all unread user notifications as read | 🔒 Auth |
| `GET` | `/api/health/` | System diagnostic & DB/Gemini health check | 🔓 Public |

---

## 🧪 Automated Testing

The backend includes a Django REST Framework test suite covering authentication, RBAC permission barriers, AI auto-parsing, and internal note privacy.

To execute the test suite:

```bash
cd backend
py manage.py test tickets
```

**Test Coverage Highlights:**
* ✅ `test_customer_ticket_creation_and_ai_parsing`: Tests automatic sentiment evaluation on ticket creation.
* ✅ `test_rbac_restrictions_on_claiming_tickets`: Asserts customers receive `403 Forbidden` on agent actions.
* ✅ `test_internal_note_visibility`: Asserts internal notes are filtered out from customer view models.

---

## ❓ Troubleshooting & FAQ

<details>
<summary><b>1. Gemini AI API Key isn't working or throwing quota errors?</b></summary>
<br />
Don't worry! NexusSupport AI has an automatic local fallback mechanism. If <code>GEMINI_API_KEY</code> is invalid, empty, or exceeds rate limits, the system seamlessly uses the local rule engine without breaking any core application features.
</details>

<details>
<summary><b>2. How do I switch from SQLite to PostgreSQL?</b></summary>
<br />
Update your <code>.env</code> file:
<pre><code>USE_POSTGRES=True
POSTGRES_DB=nexus_db
POSTGRES_USER=nexus_user
POSTGRES_PASSWORD=nexus_password
POSTGRES_HOST=localhost
POSTGRES_PORT=5432</code></pre>
Then run <code>py manage.py migrate</code> and <code>py seed_data.py</code>.
</details>

<details>
<summary><b>3. How do I reset all data to a clean state?</b></summary>
<br />
Run the clear data script in the backend directory:
<pre><code>cd backend
py clear_data.py
py seed_data.py</code></pre>
</details>

---

## 📜 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<p align="center">
  <b>NexusSupport AI</b> — Built with ❤️ using Django, React, and Google Gemini AI.
</p>

