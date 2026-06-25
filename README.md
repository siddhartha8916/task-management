# TaskFlow - Full-Stack Task Management App

A modern, full-stack Task Management application featuring a beautifully minimal and performant user interface with a robust and scalable backend. 

## Features
- **User Authentication:** Secure JWT-based authentication (Register/Login).
- **Task Management:** Create, Read, Update, and Delete tasks. 
- **Filtering & Pagination:** Status filters, sorting by date, and paginated lists.
- **Dashboard Analytics:** High-level KPIs mapping your productivity.
- **Elegant UI:** Professional, clean, and highly responsive design built with standard CSS variables and a custom design system. Light and Dark themes supported.
- **Robust Backend:** Express REST API with input validation using Zod and a PostgreSQL database using Prisma ORM.

## Tech Stack
- **Frontend**: React, Vite, TypeScript, TanStack React Query, React Router DOM, Vanilla CSS.
- **Backend**: Node.js, Express, TypeScript, Prisma ORM, PostgreSQL, Zod, Vitest.

## Quick Start

### 1. Database Setup
Ensure you have PostgreSQL installed and running. Create a database for the project:
```bash
createdb taskdb
```

### 2. Backend Setup
Navigate to the `backend` directory, install dependencies, and configure your environment variables:
```bash
cd backend
npm install
cp .env.example .env
```
Update `.env` with your PostgreSQL credentials. 

Run database migrations and start the development server:
```bash
npm run db:migrate
npm run dev
```
The API will run on `http://localhost:3000`.

### 3. Frontend Setup
Navigate to the `frontend` directory, install dependencies, and setup the environment:
```bash
cd frontend
npm install
cp .env.example .env
```
The `.env` should have `VITE_API_URL=http://localhost:3000/api/v1`.

Start the frontend server:
```bash
npm run dev
```
The web app will run on `http://localhost:5174` (or whatever port Vite assigns). Open it in your browser and enjoy!
