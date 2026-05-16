# 📘 LMS Project — Complete Setup & Operations Guide

> **Cloud Institution Learning Management System**
> Full-stack application: React (Vite) + Node.js (Express) + MongoDB Atlas

---

## Table of Contents

1. [Project Overview](#1--project-overview)
2. [Prerequisites](#2--prerequisites)
3. [Project Structure](#3--project-structure)
4. [Method 1: Manual Setup](#4--method-1-manual-setup-without-docker)
5. [Method 2: Docker Setup](#5--method-2-docker-setup-one-command)
6. [API Endpoints Reference](#6--api-endpoints-reference)
7. [Login Credentials](#7--login-credentials)
8. [Environment Variables Explained](#8--environment-variables-explained)
9. [Troubleshooting](#9--troubleshooting)
10. [Daily Workflow](#10--daily-workflow)

---

## 1 — Project Overview

| Component | Technology | Port |
|-----------|-----------|------|
| Frontend | React 19 + Vite 8 + TailwindCSS 3 | `5173` |
| Backend | Node.js 20 + Express 4 + Mongoose 7 | `5000` |
| Database | MongoDB Atlas (cloud) | Remote |
| Auth | JWT (7-day expiry) | — |
| Email | Nodemailer + Gmail | — |

### Key Features

| Module | Admin | Student |
|--------|-------|---------|
| Dashboard | ✅ Analytics & stats | ✅ Personal overview |
| Courses | ✅ CRUD management | ✅ View enrolled |
| Assessments | ✅ Create quizzes | ✅ Attempt quizzes |
| Programming | ✅ Create tasks | ✅ Practice coding |
| Schedule | ✅ Manage timetable | ✅ View schedule |
| Attendance | ✅ Mark attendance | ✅ View records |
| Company Questions | ✅ Manage Q&A | ✅ Practice |
| Notifications | ✅ Send alerts | — |
| Reports | ✅ Export analytics | — |
| Settings/Profile | ✅ Manage teachers | ✅ Edit profile |

---

## 2 — Prerequisites

### Software to Install

| Software | Required For | Download |
|----------|-------------|----------|
| **Node.js 20 LTS** | Manual method | https://nodejs.org |
| **Docker Desktop** | Docker method | https://docker.com |
| **VS Code** | Code editing | https://code.visualstudio.com |
| **Git** | Version control | https://git-scm.com |

### Cloud Services (Free, No Local Install)

| Service | Purpose |
|---------|---------|
| **MongoDB Atlas** | Database (always online) |
| **Gmail** | OTP emails via Nodemailer |

### Verify Installation

```powershell
# Check Node.js
node --version        # Should show v20.x.x

# Check npm
npm --version         # Should show 10.x.x

# Check Docker
docker --version      # Should show 29.x.x
docker compose version # Should show v5.x.x

# Check Git
git --version         # Should show 2.x.x
```

---

## 3 — Project Structure

```
C:\Users\India\Desktop\lms-project\
└── lms-project\                          ← PROJECT ROOT
    ├── docker-compose.yml                ← Docker orchestration
    ├── .env                              ← Shared env for Docker
    ├── .gitignore
    │
    ├── lms-client\                       ← FRONTEND
    │   ├── Dockerfile
    │   ├── .dockerignore
    │   ├── .env                          ← Frontend env (VITE_API_URL)
    │   ├── package.json
    │   ├── vite.config.js
    │   └── src\
    │       ├── main.jsx                  ← Entry point
    │       ├── App.jsx                   ← Routes
    │       ├── App.css                   ← Global styles
    │       ├── index.css                 ← Base CSS
    │       ├── components\               ← Sidebar, Layout, Navbar
    │       ├── context\                  ← AuthContext
    │       ├── routes\                   ← ProtectedRoute
    │       ├── services\                 ← API (axios) config
    │       └── pages\
    │           ├── auth\                 ← Login page
    │           ├── admin\                ← All admin pages
    │           └── student\              ← All student pages
    │
    └── lms-server\
        └── lms-project\
            └── lms-server\               ← BACKEND
                ├── Dockerfile
                ├── .dockerignore
                ├── .env                  ← Backend env (MongoDB, JWT, etc.)
                ├── package.json
                └── src\
                    ├── server.js          ← Entry: connects DB & starts server
                    ├── app.js             ← Express app: routes & middleware
                    ├── config\            ← DB connection
                    ├── middleware\         ← auth, error handler
                    ├── utils\             ← Helpers
                    └── modules\
                        ├── auth\          ← Login, register, settings, profile
                        ├── students\      ← Student CRUD, enrollments
                        ├── courses\       ← Course management
                        ├── assessments\   ← Quizzes & attempts
                        ├── programming\   ← Coding tasks
                        ├── schedule\      ← Timetable
                        ├── attendance\    ← Attendance tracking
                        ├── company-questions\ ← Company Q&A
                        ├── notifications\ ← Push notifications
                        └── reports\       ← Analytics & exports
```

> [!IMPORTANT]
> The backend is nested at `lms-server\lms-project\lms-server\`. All backend commands must be run from that directory.

---

## 4 — Method 1: Manual Setup (Without Docker)

### Step 1: Open Two Terminals in VS Code

Press `` Ctrl+` `` to open the terminal panel, then click the **+** icon to create a second terminal. Label them **Backend** and **Frontend**.

---

### Step 2: Install Backend Dependencies

In **Terminal 1 (Backend)**:

```powershell
cd C:\Users\India\Desktop\lms-project\lms-project\lms-server\lms-project\lms-server
npm install
```

This installs all 13 dependencies:

| Package | Purpose |
|---------|---------|
| express | Web framework |
| mongoose | MongoDB ODM |
| bcryptjs | Password hashing |
| jsonwebtoken | JWT auth tokens |
| cors | Cross-origin requests |
| helmet | Security headers |
| morgan | HTTP request logging |
| dotenv | Environment variables |
| multer | File uploads |
| nodemailer | Email sending |
| exceljs | Excel export |
| qrcode | QR code generation |
| express-rate-limit | API rate limiting |

---

### Step 3: Configure Backend Environment

The `.env` file already exists at the backend root. Verify it:

```powershell
cat .env
```

You should see:

```env
PORT=5000
MONGODB_URI=mongodb+srv://lmsadmin:lms%40123@cluster0.ey6xocr.mongodb.net/lmsdb?retryWrites=true&w=majority
JWT_SECRET=lms_super_secret_jwt_key_2024
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Email Configuration
EMAIL_USER=your_gmail@gmail.com
EMAIL_PASS=your_gmail_app_password
EMAIL_FROM=Cloud Institution <your_gmail@gmail.com>
```

> [!TIP]
> To enable OTP emails, replace `EMAIL_USER` and `EMAIL_PASS` with your actual Gmail credentials. You need a Gmail **App Password** (not your regular password). Generate one at: https://myaccount.google.com/apppasswords

---

### Step 4: Start the Backend Server

```powershell
npm run dev
```

**Expected output:**

```
[nodemon] 2.0.22
[nodemon] watching path(s): *.*
[nodemon] starting `node src/server.js`
MongoDB Connected: ac-jd9wppj-shard-00-02.ey6xocr.mongodb.net
Server running on http://localhost:5000
```

> [!NOTE]
> `npm run dev` uses **nodemon** which auto-restarts the server when you edit any `.js` file.
> `npm start` uses plain `node` — no auto-restart (use for production).

---

### Step 5: Verify Backend is Running

Open a **new terminal** and run:

```powershell
Invoke-RestMethod -Uri http://localhost:5000/api/health | ConvertTo-Json
```

**Expected response:**

```json
{
    "status": "ok",
    "message": "LMS API fully operational",
    "database": "connected"
}
```

If `database` shows `"disconnected"`, check your MongoDB Atlas connection string and ensure IP `0.0.0.0/0` is whitelisted.

---

### Step 6: Install Frontend Dependencies

In **Terminal 2 (Frontend)**:

```powershell
cd C:\Users\India\Desktop\lms-project\lms-project\lms-client
npm install
```

---

### Step 7: Configure Frontend Environment

The `.env` file already exists. Verify it:

```powershell
cat .env
```

```env
VITE_API_URL=http://localhost:5000/api
```

> [!IMPORTANT]
> Vite requires env variables to start with `VITE_` to be exposed to the browser.

---

### Step 8: Start the Frontend Dev Server

```powershell
npm run dev
```

**Expected output:**

```
VITE v8.0.10  ready in 500 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

---

### Step 9: Open the Application

Open your browser and navigate to:

```
http://localhost:5173
```

You should see the **LMS Login Page**.

---

### Manual Startup — Quick Reference

| Action | Terminal | Command | Directory |
|--------|----------|---------|-----------|
| Start Backend | 1 | `npm run dev` | `lms-server\lms-project\lms-server` |
| Start Frontend | 2 | `npm run dev` | `lms-client` |
| Stop Either | — | `Ctrl+C` | Respective terminal |

### Complete Copy-Paste Block (Manual)

```powershell
# ─── Terminal 1: Backend ─────────────────────────────────────────
cd C:\Users\India\Desktop\lms-project\lms-project\lms-server\lms-project\lms-server
npm install
npm run dev

# ─── Terminal 2: Frontend ────────────────────────────────────────
cd C:\Users\India\Desktop\lms-project\lms-project\lms-client
npm install
npm run dev
```

---

## 5 — Method 2: Docker Setup (One Command)

### Why Use Docker?

| Without Docker | With Docker |
|----------------|-------------|
| Open 2 terminals manually | One command starts everything |
| Install Node.js on your machine | Node.js runs inside containers |
| Run `npm install` separately | Dependencies auto-installed |
| Manage 2 `.env` files | Single `.env` file |
| Different versions per machine | Identical on every machine |

---

### Step 1: Ensure Docker Desktop is Running

Open **Docker Desktop** from your Start Menu. Wait until it shows **"Docker Desktop is running"** in the system tray.

If Docker Desktop won't start:

```powershell
# Run as Administrator
wsl --install
wsl --set-default-version 2
# Restart your PC, then open Docker Desktop
```

---

### Step 2: Navigate to the Project Root

```powershell
cd C:\Users\India\Desktop\lms-project\lms-project
```

This is where `docker-compose.yml` lives.

---

### Step 3: Build and Start (First Time)

```powershell
docker compose up --build
```

**What happens:**

```
Step 1/6 : FROM node:20-alpine        ← Downloads Node.js image
Step 3/6 : COPY package*.json ./       ← Copies dependency list
Step 4/6 : RUN npm install             ← Installs all packages
Step 5/6 : COPY . .                    ← Copies your source code

[+] Building backend...  ✓
[+] Building frontend... ✓

lms-backend   | MongoDB Connected: cluster0.ey6xocr.mongodb.net
lms-backend   | Server running on http://localhost:5000

lms-frontend  | VITE v8.0.10  ready in 271 ms
lms-frontend  |   ➜  Local:   http://localhost:5173/
lms-frontend  |   ➜  Network: http://172.18.0.3:5173/
```

> [!NOTE]
> First build takes 1–3 minutes (downloading Node.js image + npm install). Subsequent starts take ~10 seconds.

---

### Step 4: Open the Application

```
http://localhost:5173
```

---

### Docker Commands — Complete Reference

#### Starting & Stopping

```powershell
# Start (after first build)
docker compose up

# Start in background (detached mode)
docker compose up -d

# Stop everything
docker compose down

# Stop and delete uploaded files
docker compose down -v
```

#### Rebuilding

```powershell
# Rebuild after changing package.json
docker compose up --build

# Full clean rebuild (nuclear option)
docker compose down --rmi all -v
docker compose up --build
```

#### Monitoring

```powershell
# See running containers
docker compose ps

# See all logs (live)
docker compose logs -f

# See only backend logs
docker compose logs -f backend

# See only frontend logs
docker compose logs -f frontend

# See last 50 lines of backend logs
docker compose logs backend --tail=50

# Check health status
docker inspect lms-backend --format="{{.State.Health.Status}}"

# Check resource usage (CPU, memory)
docker stats
```

#### Debugging

```powershell
# Enter backend container shell
docker exec -it lms-backend sh

# Enter frontend container shell
docker exec -it lms-frontend sh

# Run a command inside backend container
docker exec -it lms-backend node -e "console.log('hello')"
```

---

### How Docker Hot-Reload Works

Your source code directories are **mounted as volumes** into the containers:

```
Your PC                          →  Container
lms-client/src/                  →  /app/src/
lms-client/public/               →  /app/public/
lms-server/.../src/              →  /app/src/
```

When you edit a file in VS Code:
- **Frontend**: Vite detects the change → browser auto-refreshes
- **Backend**: Nodemon detects the change → server auto-restarts

> [!TIP]
> On Windows, file watching uses **polling** (configured in `vite.config.js` with `usePolling: true`). This is required because Docker on Windows uses WSL2 which doesn't support native filesystem events.

---

### Docker File Explained: docker-compose.yml

```yaml
services:
  backend:
    build:
      context: ./lms-server/lms-project/lms-server  # Path to Dockerfile
    ports:
      - "5000:5000"          # Host:Container port mapping
    environment:              # Env vars injected from root .env
      MONGODB_URI: ${MONGODB_URI}
      JWT_SECRET: ${JWT_SECRET}
      ...
    volumes:
      - ./lms-server/.../src:/app/src   # Hot-reload source mount
      - lms-uploads:/app/uploads        # Persistent upload storage
    healthcheck:              # Docker checks if backend is healthy
      test: wget http://localhost:5000/api/health
      interval: 30s

  frontend:
    build:
      context: ./lms-client
    ports:
      - "5173:5173"
    depends_on:
      backend:
        condition: service_healthy  # Waits for backend to be ready
    volumes:
      - ./lms-client/src:/app/src
      - /app/node_modules          # Prevents overwriting container deps
```

---

## 6 — API Endpoints Reference

**Base URL:** `http://localhost:5000/api`

### Health & Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/health` | — | Server + DB status |
| POST | `/auth/login` | — | Login (email + password) |
| POST | `/auth/register` | — | Register new user |
| POST | `/auth/forgot-password` | — | Send OTP email |
| POST | `/auth/reset-password` | — | Reset via OTP |

### Settings & Profile

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/settings/profile` | Any | Get current user profile |
| PUT | `/settings/profile` | Any | Update name, phone, bio |
| PUT | `/settings/change-password` | Any | Change password |
| GET | `/settings/student-profile` | Student | Full student dashboard data |
| GET | `/settings/teachers` | Admin | List all teachers |
| POST | `/settings/teachers` | Admin | Create teacher account |
| DELETE | `/settings/teachers/:id` | Admin | Delete teacher |

### Students, Courses, Assessments

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/students` | Admin | List all students |
| GET | `/courses` | Any | List all courses |
| GET | `/assessments` | Any | List assessments |
| GET | `/programming` | Any | List programming tasks |
| GET | `/attendance/my-attendance` | Student | Student's attendance |
| GET | `/companies` | Any | List company questions |
| GET | `/schedule` | Any | View schedule |
| GET | `/notifications` | Admin | List notifications |
| GET | `/reports` | Admin | Analytics & reports |

---

## 7 — Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `sneha@gmail.com` | `me@123` |
| **Student** | *(registered students)* | *(their password)* |

### After Login

| Role | Redirect To |
|------|-------------|
| Admin/Teacher | `/admin/dashboard` |
| Student | `/student/dashboard` |

---

## 8 — Environment Variables Explained

### Backend `.env`

| Variable | Value | Purpose |
|----------|-------|---------|
| `PORT` | `5000` | Server port |
| `MONGODB_URI` | `mongodb+srv://...` | Atlas connection string |
| `JWT_SECRET` | `lms_super_secret_jwt_key_2024` | Token signing key |
| `JWT_EXPIRES_IN` | `7d` | Token validity (7 days) |
| `CLIENT_URL` | `http://localhost:5173` | CORS allowed origin |
| `EMAIL_USER` | Gmail address | Sender email |
| `EMAIL_PASS` | Gmail app password | Sender auth |
| `EMAIL_FROM` | Display name | Email "From" field |

### Frontend `.env`

| Variable | Value | Purpose |
|----------|-------|---------|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend API base URL |

---

## 9 — Troubleshooting

### Problem: "Port already in use"

```powershell
# Find what's using port 5000
netstat -ano | findstr :5000

# Kill it by PID (replace 12345 with actual PID)
taskkill /PID 12345 /F

# Or change port in docker-compose.yml
ports:
  - "5001:5000"    # Use port 5001 instead
```

### Problem: "MongoDB connection failed"

1. Go to [MongoDB Atlas](https://cloud.mongodb.com) → Network Access
2. Add IP Address: `0.0.0.0/0` (allow from anywhere)
3. Verify username/password in the connection string
4. Ensure `lmsdb` is at the end of the URI

### Problem: "Frontend can't reach backend"

- Make sure `VITE_API_URL=http://localhost:5000/api` (not `http://backend:5000`)
- Make sure the backend is running and healthy
- Check browser console for CORS errors

### Problem: "File changes not reflecting (Docker)"

Ensure `vite.config.js` has polling enabled:

```js
server: {
  host: '0.0.0.0',
  watch: {
    usePolling: true,
    interval: 1000,
  },
}
```

Then restart: `docker compose down && docker compose up`

### Problem: "npm install fails"

```powershell
# Delete node_modules and reinstall
Remove-Item -Recurse -Force node_modules
Remove-Item package-lock.json
npm install
```

### Problem: "Docker Desktop not starting"

```powershell
# Run as Administrator
wsl --install
wsl --set-default-version 2
# Restart PC, then open Docker Desktop
```

---

## 10 — Daily Workflow

### Manual Method

```powershell
# Morning — Open 2 terminals and start

# Terminal 1:
cd C:\Users\India\Desktop\lms-project\lms-project\lms-server\lms-project\lms-server
npm run dev

# Terminal 2:
cd C:\Users\India\Desktop\lms-project\lms-project\lms-client
npm run dev

# Evening — Press Ctrl+C in both terminals
```

### Docker Method

```powershell
# Morning — one command
cd C:\Users\India\Desktop\lms-project\lms-project
docker compose up

# Work on code in VS Code — hot reload is automatic

# Evening — one command
docker compose down
```

---

### Access Points Summary

| Service | URL |
|---------|-----|
| **LMS Application** | http://localhost:5173 |
| **Backend API** | http://localhost:5000/api |
| **Health Check** | http://localhost:5000/api/health |

---

> **You do NOT need** PostgreSQL, Redis, Nginx, or any other database locally.
> Everything runs with just Node.js (manual) or Docker Desktop (containerized) + MongoDB Atlas (cloud).
