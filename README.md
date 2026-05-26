# MediFlow AI

MediFlow AI is an MVP foundation for a multi-clinic smart queue and clinic operations SaaS platform. This repository includes:

- A premium React landing site and interactive clinic command-center dashboard.
- A FastAPI backend with JWT authentication, role-aware endpoints, patient/appointment/queue/billing APIs and analytics.
- Seeded demonstration data for rapid product reviews and UI iteration.

## Structure

```text
frontend/   React + Vite + Tailwind CSS + Framer Motion
backend/    FastAPI API scaffold with in-memory MVP datastore
```

## Quick Start

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

### Backend

```bash
cd backend
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Open API docs at `http://localhost:8000/docs`.

Demo credentials:

| Role | Email | Password |
| --- | --- | --- |
| Clinic Admin | `admin@mediflow.ai` | `demo123` |
| Doctor | `doctor@mediflow.ai` | `demo123` |
| Receptionist | `desk@mediflow.ai` | `demo123` |

## Included MVP Capabilities

- SaaS-style public website with hero, feature, AI, pricing, testimonial, contact and CTA sections.
- Responsive operations dashboard with role views for administrators, doctors, receptionists and patients.
- Live-queue presentation, estimated waiting times, appointments, revenue indicators and AI insights.
- REST endpoints for authentication, patients, appointments, queue, billing and analytics.
- JWT-protected WebSocket endpoint for queue snapshots at `/ws/queue/{clinic_id}?access_token=<jwt>`.
- Role-based access checks and audit event recording for mutating operations.

## Production Roadmap

This foundation intentionally does not claim production medical readiness. Before launch, add PostgreSQL persistence and migrations, tenant isolation, OTP/provider integrations, encrypted document storage, clinical review of AI features, consent flows, complete audit retention, WhatsApp Business integration, payment reconciliation, monitoring and deployment security hardening.
