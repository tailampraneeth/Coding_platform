# Coding Contest Platform

An institute-focused coding contest platform with a React/Vite frontend and an Express backend. Students can register, browse programming problems, submit code for judging, view submissions and profiles, while teachers/admins can create problems and review analytics. The backend also includes contest, AI-assistance, authentication, rate-limiting and sandbox/judge services, with Supabase used for persistence and authentication.

## Project structure

- `frontend/` — React UI built with Vite, Tailwind CSS, Monaco Editor and Recharts.
- `backend/` — Express REST API, authentication, problem/contest/submission services and code runner.
- `schema.sql` — Supabase/PostgreSQL schema.
- `backend/docs/API.md` — API endpoint reference.

## Prerequisites

- Node.js 18 or newer
- npm
- A Supabase project and its URL/service key

## Setup

1. Install dependencies in both `frontend/` and `backend/` with `npm install`.
2. Create `backend/.env` from `backend/.env.example` and fill in the real Supabase values. Never commit that file.
3. Apply `schema.sql` to the Supabase database.

## Demo student account

The database seed includes this student profile:

- Email: `student@institute.edu`
- Password: `password123`

Because authentication is handled by Supabase Auth, create the same account in Supabase Auth (or register it from the app) after applying the schema. The seeded `users` row by itself is not sufficient for login.

## Run locally

Start the backend with `cd backend && npm run dev`, then start the frontend in another terminal with `cd frontend && npm run dev`. The API defaults to `http://localhost:5000`.

## Validation

Run `cd frontend && npm run build` to validate the production frontend build. The backend currently has no automated test script; its connection/signup files are manual checks requiring configured Supabase credentials.

## Git and security notes

Environment files, dependencies, build output, logs, local runtime data and sandbox artifacts are ignored. Review `git diff` and `git status` before the first commit, and never commit Supabase service-role keys.
