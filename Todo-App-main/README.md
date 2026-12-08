Full-Stack Todo App

React (Vite) + Node.js/Express + PostgreSQL. Create, view, edit, complete and delete todos with persistent storage.

Prerequisites
- Node.js 
- PostgreSQL v19

Setup

1. Database
Create a database:
sql
CREATE DATABASE todo_db;


2. Backend
bash
cd backend
npm install
cp .env.example .env     # Windows: copy .env.example .env
# Edit .env and set your PostgreSQL password in DATABASE_URL
npm run db:init          # creates the todos table
npm run dev              # runs on http://localhost:5000
```

3. Frontend
bash
cd frontend
npm install
npm run dev              # runs on http://localhost:5173

The Vite dev server proxies /api to the backend on port 5000.

API
| Method | Endpoint | Description | Status |
|---|---|---|---|
| POST | /api/todos | Create todo | 201 |
| GET | /api/todos | List todos (?completed=true\|false) | 200 |
| GET | /api/todos/:id | Get one todo | 200 |
| PATCH | /api/todos/:id | Update title / description / is_completed | 200 |
| DELETE | /api/todos/:id | Delete todo | 204 |

Structure
- backend/ Express API, schema.sql, .env.example
- frontend/ React app
