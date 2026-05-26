# TaskFlow — Performance-Driven Task Management System

A web-based internal task and performance management system with role-based access control for administrators, managers, and employees.

Built as a final-year BIM project at Tribhuvan University, KIST College.

## Features

- **Role-Based Access Control** — Separate dashboards for Admin, Manager, and Employee roles
- **Task Management** — Create, assign, update, and track tasks with priority and deadline control
- **Progress Tracking** — Employees update subtask progress; managers monitor team workload in real time
- **Risk Assessment** — Automated rule-based risk scoring based on deadline pressure, priority, and progress gap
- **Performance Dashboards** — Visual charts showing task distribution and team performance metrics
- **Authentication** — Google OAuth via Supabase Auth

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, TypeScript, Vite |
| UI | Tailwind CSS, shadcn/ui |
| Backend | Supabase (PostgreSQL + Row Level Security) |
| Auth | Google OAuth via Supabase |

## Dashboards

**Employee** — View assigned tasks, update progress, manage subtask status

**Manager** — Assign tasks to team members, monitor progress, view at-risk tasks

**Admin** — Manage users and roles, view system-wide performance metrics

## Project Status

> Live demo unavailable — Supabase instance inactive. Screenshots below.

## Screenshots

![Landing Page](screenshots/landing.png)
![Login](screenshots/login.png)
![Admin Dashboard](screenshots/admin-dashboard.png)
![Manager Dashboard](screenshots/manager-dashboard.png)
![Task Creation and Assignment](screenshots/task-creation-and-assignment.png)
![Risk Detection](screenshots/risk-detection.png)

## Setup

```bash
git clone https://github.com/SudeepNeupane42/taskflow-final
cd taskflow-final
npm install
# Add your Supabase credentials to .env
npm run dev
```

## Environment Variables

Create a `.env` file in the root directory:

```
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```