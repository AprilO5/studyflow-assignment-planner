# StudyFlow Student Assignment Planner

StudyFlow is a full-stack productivity application that helps students organize
courses, track assignments, and schedule focused study sessions. Users can sign
up, log in, and manage only their own school records. The dashboard turns
deadlines and progress into a clear view of what needs attention next.

## Features

- Dashboard summaries for due, overdue, and completed assignments
- User signup, login, logout, and session-based authentication
- Ownership-based authorization for user records
- Full CRUD for assignments
- Full CRUD for courses
- Courses related to assignments
- Study sessions related to assignments
- Search and status filtering
- Loading, empty, validation, and error states
- Responsive, component-based React interface
- Flask API backed by SQLAlchemy with PostgreSQL support

## Technology

- React and Vite
- React Router
- Flask
- Flask-SQLAlchemy
- PostgreSQL-ready SQLAlchemy configuration
- SQLite local fallback for development
- Pytest

## Project Structure

```text
student-assignment-planner/
├── server/
│   ├── app.py
│   ├── models.py
│   ├── seed.py
│   └── test_app.py
├── src/
│   ├── api/
│   ├── components/
│   ├── context/
│   ├── pages/
│   ├── App.jsx
│   └── main.jsx
├── package.json
└── requirements.txt
```

## Local Setup

From the project folder, install frontend dependencies:

```bash
npm install
```

Create a Python virtual environment and install backend dependencies:

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
```

Copy the example environment file if you want to customize local secrets or the
database connection:

```bash
cp .env.example .env
```

Seed and start the Flask API:

```bash
python -m server.seed
python -m server.app
```

The seed file creates a demo account:

```text
Email: april@example.com
Password: password123
```

In a second terminal, start React:

```bash
npm run dev
```

Open the local URL printed by Vite.

## Verification

```bash
pytest
npm run build
npm test
```

## API Routes

- `POST /api/signup`, `POST /api/login`, `DELETE /api/logout`, and `GET /api/me`
- `GET/POST /api/courses` and `PATCH/DELETE /api/courses/<id>`
- `GET/POST /api/assignments` and `PATCH/DELETE /api/assignments/<id>`
- `GET/POST /api/study-sessions` and `PATCH/DELETE /api/study-sessions/<id>`
- `GET /api/dashboard`

All course, assignment, study-session, and dashboard routes require a logged-in
session. The backend checks ownership before returning, updating, or deleting
records.

## PostgreSQL Configuration

For local development, StudyFlow falls back to SQLite so the app can run
quickly. For PostgreSQL, set a `DATABASE_URL` environment variable before
starting Flask:

```bash
export DATABASE_URL="postgresql://username:password@localhost:5432/studyflow"
python -m server.seed
python -m server.app
```

The app also reads `SECRET_KEY` from the environment for session security.

## Data Relationships

- A `User` has many `Courses`.
- A `Course` belongs to one `User` and has many `Assignments`.
- An `Assignment` belongs to one `Course` and has many `StudySessions`.
- A `StudySession` belongs to one `Assignment`.
