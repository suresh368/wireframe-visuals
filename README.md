# Wireframe Visuals

Wireframe Visuals is a full-stack monorepo for the platform’s user-facing dashboard, admin dashboard, and backend services. The project is designed for a modern web application workflow with a React + Vite frontend, a FastAPI backend, and a production-ready GitHub structure.

## Overview

This repository brings together three main application tiers:

- User frontend for customer-facing experiences
- Admin frontend for internal operations and management
- Backend API and services for authentication, data processing, and integrations

## Features

- Responsive Vite frontend applications for user and admin experiences
- Modern React user interface components
- FastAPI backend with structured routes and services
- Environment-based configuration
- Secure middleware and authentication flow
- File upload and email service support
- Modular monorepo architecture for deployment flexibility

## Architecture

```text
Wireframe-Visuals/
├── user/                 # User-facing frontend
├── admin/                # Admin-facing frontend
├── backend/              # FastAPI backend services
├── README.md             # Project overview and usage docs
├── LICENSE               # Project license
├── .gitignore            # Ignore generated and local files
├── package.json          # Optional root scripts / tooling
├── requirements.txt      # Root Python dependencies (if used)
└── docs/                 # Optional project documentation
```

## Tech Stack

### User Frontend
- React
- Vite
- Tailwind CSS
- Framer Motion
- GSAP
- Three.js / React Three Fiber

### Admin Frontend
- React
- Vite
- Tailwind CSS
- Framer Motion
- GSAP

### Backend
- Python
- FastAPI
- Uvicorn
- Pydantic
- MongoDB via PyMongo
- JWT / Passlib authentication

## Folder Structure

```text
user/
├── src/
├── public/
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
├── index.html
└── .gitignore

admin/
├── src/
├── public/
├── package.json
├── package-lock.json
├── vite.config.js
├── eslint.config.js
├── index.html
└── .gitignore

backend/
├── config/
├── middleware/
├── models/
├── routes/
├── services/
├── uploads/
├── main.py
├── requirements.txt
├── .env.example
├── .gitignore
└── start.sh
```

## Installation

### Prerequisites

- Node.js 18+
- npm
- Python 3.10+
- pip
- Git

### Install frontend dependencies

```bash
cd user && npm install
cd ../admin && npm install
```

### Install backend dependencies

```bash
cd backend
pip install -r requirements.txt
```

## Run the applications

### User dashboard

```bash
cd user
npm run dev
```

### Admin dashboard

```bash
cd admin
npm run dev
```

### Backend

```bash
cd backend
uvicorn main:app --reload --port 8000
```

## Environment variables

Create local environment files before running the backend or apps as needed.

Example:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET_KEY=your_secret_key
SMTP_HOST=your_smtp_host
SMTP_PORT=587
SMTP_USER=your_email
SMTP_PASSWORD=your_password
```

The backend includes a sample [.env.example](backend/.env.example) for configuration.

## Deployment Guide

### User frontend
- Platform: Vercel
- Root Directory: user
- Framework: Vite
- Build Command: npm run build
- Output Directory: dist

### Admin frontend
- Platform: Vercel
- Root Directory: admin
- Framework: Vite
- Build Command: npm run build
- Output Directory: dist

### Backend
- Platform: Render
- Root Directory: backend
- Build Command: pip install -r requirements.txt
- Start Command: uvicorn main:app --host 0.0.0.0 --port 10000

## Screenshots

Add screenshots of the user dashboard, admin dashboard, and backend API flows here as the product evolves.

## Future Improvements

- Add CI/CD workflows for frontend and backend checks
- Add automated tests for API endpoints and UI behavior
- Add production deployment pipelines for Vercel and Render
- Add monitoring and observability for backend services
- Improve documentation for environment configuration and release notes

## Contributing

Contributions are welcome. Please keep changes focused, update documentation when needed, and ensure that no generated artifacts or local environment files are committed.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Developer Information

- Project: Wireframe Visuals
- Repository: https://github.com/suresh368/wireframe-visuals
- Maintainer: suresh368
