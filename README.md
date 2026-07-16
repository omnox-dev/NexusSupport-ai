# NexusSupport AI — AI-Powered Customer Support & Ticketing Console

NexusSupport AI is a high-performance customer service helpdesk and ticketing platform. It features a conversational support portal, team collaboration tools, live security audits, and a real-time **AI Copilot** powered by Gemini for sentiment analysis, thread summarization, and suggested agent reply drafts.

---

## 🚀 Key Features

* **Role-Based Access Control (RBAC)**: Support for distinct views and dashboards tailored for **Customers**, **Agents**, and **Administrators**.
* **AI Copilot (Gemini)**:
  * **Real-time Customer Sentiment Analysis**: Classifies customer feedback as *Satisfied, Neutral, Frustrated, or Angry* to flag high-priority queries.
  * **Automated TL;DR Summaries**: Instantly extracts the core customer problem from long chat threads.
  * **Smart Suggested Replies**: Generates drafted agent replies based on ticket context, which agents can auto-insert, edit, and send with one click.
* **Internal Team Notes**: Agents can write private annotations on tickets that are visible to other support representatives but hidden from customers.
* **Security & Compliance Audit Logs**: Tracks every system event (such as status updates, ticket claiming, agent changes, and sentiment shifts) with structured JSON diff outputs.
* **BI Dashboard & Analytics**: Visual metrics powered by **Recharts** displaying daily ticket inflow, category distributions, sentiment curves, and an agent resolution leaderboard.
* **Role Simulator Widget**: A developer-friendly simulator menu in the interface that lets reviewers swap roles (Customer, Agent, Admin) instantly to verify workflows on-the-fly.

---

## 🛠️ Technology Stack

* **Backend**: Django 5.x, Django REST Framework (DRF), SimpleJWT (Token Auth), SQLite (Local database).
* **AI/NLP**: Gemini API via Google GenAI SDK (with rule-based keyword fallback for offline/development runs).
* **Frontend**: React 18, TypeScript, Tailwind CSS, Vite, Recharts, Lucide Icons.
* **DevOps**: Docker, Docker Compose, multi-container PostgreSQL configuration.

---

## 💻 Local Installation & Setup

### Prerequisites
* Python 3.10+
* Node.js 18+

### 1. Clone & Set Up Backend
Navigate to the `backend/` directory and install the dependencies:
```bash
# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py makemigrations authentication tickets
python manage.py migrate
```

#### Set up Gemini API (Optional)
If you have a Gemini API key, configure it as an environment variable:
* **Windows (Cmd)**: `set GEMINI_API_KEY=your_key_here`
* **Windows (PowerShell)**: `$env:GEMINI_API_KEY="your_key_here"`
* **Linux/macOS**: `export GEMINI_API_KEY="your_key_here"`

*If no key is configured, the system uses a smart rule-based keyword fallback parser to simulate AI outputs, ensuring 100% functionality out of the box.*

#### Seeding Database (Optional)
If you want to pre-load mock tickets and users to populate the analytics dashboard:
```bash
python seed_data.py
```
*To clear database back to a clean slate, run `python clear_data.py`.*

#### Launch Backend Server
```bash
python manage.py runserver
```
The server will start at [http://127.0.0.1:8000/](http://127.0.0.1:8000/).

---

### 2. Set Up Frontend
Navigate to the `frontend/` directory, install packages, and start the development server:
```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Launch Vite development server
npm run dev
```
The app will start at [http://localhost:5173/](http://localhost:5173/).

---

## 👥 Seed Accounts for Testing
If you seeded the database using `python seed_data.py`, you can test with these default credentials:

* **Administrator**: `admin` / `admin123`
* **Support Agent**: `agent_john` / `agent123`
* **Customer**: `cust_neha` / `cust123`
