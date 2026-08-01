# Wireframe Visuals

Wireframe Visuals is a full-stack monorepo for a creative digital studio and recruitment platform. It combines an admin dashboard for managing applications and meetings, a public-facing website for visitors, and a FastAPI backend for authentication, application processing, resume uploads, and business automation.

## Features

- Modern admin dashboard for internal operations
- Public landing experience for prospective clients and applicants
- Google OAuth-based admin authentication
- Application form with PDF resume upload support
- Meeting request intake and management
- FastAPI backend with MongoDB integration
- JWT-based admin session handling
- Vite-based frontend builds for both deployment targets
- Monorepo-friendly structure for independent deployment

## Architecture

The project is organized as a monorepo with three deployable units:

- `admin-dashboard/` — React + Vite admin panel
- `Users-dashboard/` — React + Vite public-facing website
- `backend/` — FastAPI REST API with MongoDB and email services

## Folder Structure

```text
Wireframe-Visuals/
├── admin-dashboard/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── Users-dashboard/
│   ├── src/
│   ├── public/
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
├── backend/
│   ├── config/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── main.py
│   ├── requirements.txt
│   ├── start.sh
│   └── .env.example
├── .gitignore
├── .env.example
├── README.md
├── LICENSE
├── package.json
├── package-lock.json
└── requirements.txt
```

## Tech Stack

### Frontend
- React
- Vite
- JavaScript / JSX
- Tailwind CSS
- Framer Motion
- GSAP
- React Three Fiber / Drei

### Backend
- Python
- FastAPI
- Pydantic
- MongoDB Atlas / PyMongo
- JWT Authentication
- Google OAuth
- python-dotenv

### DevOps / Deployment
- GitHub
- Vercel (frontend deployment)
- Render (backend deployment)
- npm for frontend package management
- pip for backend dependency management

## Installation

### Prerequisites

- Node.js 18+
- npm or pnpm
- Python 3.10+
- MongoDB Atlas connection or local MongoDB instance
- Git

### Root workspace

```bash
git clone <repository-url>
cd Wireframe-Visuals
npm install
```

## Running Admin Dashboard

```bash
cd admin-dashboard
npm install
npm run dev
```

The app runs on the default Vite port:

- http://localhost:5173

## Running User Dashboard

```bash
cd "Users-dashboard"
npm install
npm run dev
```

The app runs on the default Vite port:

- http://localhost:5174

## Running Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

The API runs on:

- http://localhost:8000

Health check:

- http://localhost:8000/health

## Environment Variables

Create a local environment file before running the backend and frontend apps.

### Backend

```env
MONGO_URI=mongodb://localhost:27017
JWT_SECRET_KEY=your-secret-key
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173,http://localhost:5174,http://localhost:5175
FRONTEND_URL=http://localhost:5174
BACKEND_URL=http://localhost:8000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
ALLOWED_ADMINS=admin@wireframevisuals.com
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email
SMTP_PASSWORD=your-app-password
SMTP_FROM=your-email
```

### Frontend

```env
VITE_API_BASE_URL=http://localhost:8000
```

If your frontend is deployed on Vercel, set these in the project environment variables section instead of using a local file.

## Deployment Guide

### Vercel Deployment — Admin Dashboard

1. Import the repository into Vercel.
2. Set the project root directory to `admin-dashboard`.
3. Set the build command to:

```bash
npm install && npm run build
```

4. Set the output directory to:

```text
dist
```

5. Add environment variables if needed, for example:

```env
VITE_API_BASE_URL=https://your-backend-url
```

### Vercel Deployment — User Dashboard

1. Import the repository again as a separate Vercel project.
2. Set the root directory to `Users-dashboard`.
3. Use:

```bash
npm install && npm run build
```

4. Set the output directory to:

```text
dist
```

### Render Deployment — Backend

1. Create a new Render Web Service.
2. Set the root directory to `backend`.
3. Use the build command:

```bash
pip install -r requirements.txt
```

4. Use the start command:

```bash
uvicorn main:app --host 0.0.0.0 --port 10000
```

5. Add environment variables in Render using the backend `.env.example` values.

## Screenshots Placeholder

![Landing Page Placeholder](https://via.placeholder.com/1200x600?text=Wireframe+Visuals+Landing+Page)

![Admin Dashboard Placeholder](https://via.placeholder.com/1200x600?text=Admin+Dashboard)

![Application Workflow Placeholder](https://via.placeholder.com/1200x600?text=Application+Workflow)

## License

This project is licensed under the MIT License. See the LICENSE file for details.

## Developer Information

- Project: Wireframe Visuals
- Maintainer: Wireframe Visuals Team
- Repository: GitHub repository to be configured after final review

## Future Scope

- Role-based admin workflows
- CRM integration for leads and applications
- Automated candidate pipeline management
- Advanced analytics and dashboard reporting
- AI-assisted resume screening
- Multi-brand deployment support

## Contributing

Contributions are welcome. Please follow these steps:

1. Fork the repository.
2. Create a feature branch.
3. Commit your changes.
4. Open a pull request with a clear summary.

## Security Notes

- Never commit `.env` files or secrets.
- Keep Google OAuth credentials and JWT secrets in deployment environment variables.
- Use secure SMTP credentials and rotate them regularly.
- Validate user uploads and restrict file types where necessary.

## Production Readiness Checklist

- [x] Monorepo structure is separated by deployment target
- [x] Frontend and backend use their own package/dependency management
- [x] Root-level ignore rules protect generated files and secrets
- [x] Deployment configuration is documented
- [x] Environment variables are externalized
- [x] Source code remains clean and ready for Git commit
