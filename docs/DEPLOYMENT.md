# Deployment Guide

## Local Docker Run

Create a `.env` file at the project root with a long random `MEDIFLOW_SECRET_KEY`, then run:

```bash
docker compose up --build
```

The website is served at `http://localhost:5173` and the API documentation at `http://localhost:8000/docs`.

## Recommended Production Topology

- Deploy the frontend build to Vercel or static hosting behind a CDN.
- Deploy FastAPI in a container service such as AWS ECS or Render.
- Use managed PostgreSQL with automated backups and private connectivity.
- Place encrypted reports and prescriptions in private object storage using KMS-managed encryption.
- Use a background worker and queue for WhatsApp reminders, PDF creation and AI analysis.
- Put TLS, web application firewall protection, rate limits and observability in front of all public traffic.

## Environment Configuration

| Variable | Purpose |
| --- | --- |
| `MEDIFLOW_SECRET_KEY` | JWT signing key; must be unique and secret in production |
| `MEDIFLOW_ALLOWED_ORIGINS` | Comma-separated frontend origins allowed by CORS |
| `MEDIFLOW_TOKEN_MINUTES` | Access token lifetime |

## Go-live Checklist

1. Migrate the in-memory API storage to PostgreSQL with migrations and backups.
2. Implement tenant isolation tests, secure OTP and password-reset flows.
3. Complete privacy, consent, retention, audit and Indian healthcare regulatory review.
4. Validate AI prompts and outputs with clinicians and maintain human approval.
5. Configure production WhatsApp and payment providers with webhook verification.
6. Run penetration, load, recovery and accessibility testing before onboarding patients.
