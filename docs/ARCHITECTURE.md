# MediFlow AI Architecture

## MVP Boundary

This repository is an investor-ready, runnable product foundation. The frontend presents the complete workflow concept; the API implements high-value operational flows against seeded memory-backed data. Medical records, payments, messaging and AI modules require production provider and compliance work before clinical usage.

## Target Architecture

```mermaid
flowchart LR
  Web["React Web App"] --> API["FastAPI REST API"]
  Queue["Queue Display Panel"] <--> WS["WebSocket Gateway"]
  WS <--> API
  API --> DB["PostgreSQL Tenant Data"]
  API --> Store["Encrypted Document Storage"]
  API --> Jobs["Background Jobs"]
  Jobs --> WhatsApp["WhatsApp Business API"]
  Jobs --> AI["Reviewed AI Services"]
  API --> Audit["Immutable Audit Log"]
```

## Domain Modules

| Module | MVP status | Production evolution |
| --- | --- | --- |
| Auth and RBAC | JWT login and endpoint role checks | OTP provider, refresh rotation, session revocation, SSO |
| Clinic and patients | Seeded tenant and patient APIs | PostgreSQL models, clinic onboarding, consent |
| Appointments and queue | Token assignment, queue actions, WebSocket snapshots | Slot engine, priority policy, event stream |
| Billing | Invoice APIs and GST calculation | UPI/payment provider reconciliation, PDF invoices |
| EMR and prescriptions | UI concept only | Encrypted object storage, signed PDFs, versioning |
| AI | Intake summary endpoint and insight UI | Approved model gateway, evaluation, human review |
| Communication | UI concept only | WhatsApp templates, opt-in and delivery logging |

## Security Baseline

- Use separate tenant-scoped database rows for each clinic and enforce tenant filtering at repository level.
- Store medical files encrypted at rest with narrowly scoped signed URLs.
- Replace the development secret and seed users before deploying.
- Keep AI outputs as drafts requiring clinician review; never present diagnosis or treatment as autonomous output.
- Log reads and writes involving protected health data in an immutable audit store.

