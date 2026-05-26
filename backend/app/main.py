from __future__ import annotations

import asyncio
import hashlib
import hmac
import os
import secrets
from datetime import datetime, timedelta, timezone
from enum import Enum
from typing import Annotated, Any
from uuid import uuid4

import jwt
from fastapi import Depends, FastAPI, HTTPException, Query, WebSocket, WebSocketDisconnect, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from pydantic import BaseModel, EmailStr, Field


class Role(str, Enum):
    super_admin = "super_admin"
    clinic_admin = "clinic_admin"
    doctor = "doctor"
    receptionist = "receptionist"
    patient = "patient"


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=6)


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: dict[str, Any]


class PatientCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    phone: str = Field(min_length=10, max_length=15)
    age: int = Field(ge=0, le=120)
    gender: str
    medical_history: list[str] = Field(default_factory=list)


class AppointmentCreate(BaseModel):
    patient_id: str
    doctor_id: str
    scheduled_at: datetime
    appointment_type: str = "consultation"
    priority: bool = False


class InvoiceCreate(BaseModel):
    patient_id: str
    appointment_id: str | None = None
    amount: float = Field(gt=0)
    gst_rate: float = Field(default=0, ge=0, le=28)
    payment_method: str = "UPI"


class SymptomRequest(BaseModel):
    symptoms: list[str] = Field(min_length=1, max_length=12)
    duration: str
    flags: list[str] = Field(default_factory=list)


SECRET_KEY = os.getenv("MEDIFLOW_SECRET_KEY", "development-only-change-before-deployment")
ALGORITHM = "HS256"
TOKEN_MINUTES = int(os.getenv("MEDIFLOW_TOKEN_MINUTES", "480"))
bearer = HTTPBearer()
CLINIC_ID = "clinic_sunrise"


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or secrets.token_hex(16)
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 180_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    salt, expected = stored.split("$", 1)
    actual = hash_password(password, salt).split("$", 1)[1]
    return hmac.compare_digest(expected, actual)


users = {
    "admin@mediflow.ai": {"id": "usr_admin", "name": "Aarav Gupta", "role": Role.clinic_admin, "clinic_id": CLINIC_ID, "password": hash_password("demo123")},
    "doctor@mediflow.ai": {"id": "usr_doctor", "name": "Dr. A. Mehta", "role": Role.doctor, "clinic_id": CLINIC_ID, "password": hash_password("demo123")},
    "desk@mediflow.ai": {"id": "usr_desk", "name": "Nisha Verma", "role": Role.receptionist, "clinic_id": CLINIC_ID, "password": hash_password("demo123")},
}
patients: list[dict[str, Any]] = [
    {"id": "MF-00021", "full_name": "Riya Sharma", "phone": "9876500021", "age": 32, "gender": "Female", "medical_history": ["Hypertension"], "clinic_id": CLINIC_ID},
    {"id": "MF-00022", "full_name": "Mahesh Iyer", "phone": "9876500022", "age": 44, "gender": "Male", "medical_history": [], "clinic_id": CLINIC_ID},
    {"id": "MF-00023", "full_name": "Anita Rao", "phone": "9876500023", "age": 61, "gender": "Female", "medical_history": ["Diabetes"], "clinic_id": CLINIC_ID},
]
appointments: list[dict[str, Any]] = [
    {"id": "apt_1", "patient_id": "MF-00021", "patient_name": "Riya Sharma", "doctor_id": "usr_doctor", "scheduled_at": "2026-05-25T09:30:00+05:30", "appointment_type": "follow_up", "status": "in_consultation", "token": "A-21", "priority": False, "clinic_id": CLINIC_ID},
    {"id": "apt_2", "patient_id": "MF-00022", "patient_name": "Mahesh Iyer", "doctor_id": "usr_doctor", "scheduled_at": "2026-05-25T10:00:00+05:30", "appointment_type": "consultation", "status": "waiting", "token": "A-22", "priority": False, "clinic_id": CLINIC_ID},
    {"id": "apt_3", "patient_id": "MF-00023", "patient_name": "Anita Rao", "doctor_id": "usr_doctor", "scheduled_at": "2026-05-25T10:15:00+05:30", "appointment_type": "consultation", "status": "waiting", "token": "A-23", "priority": True, "clinic_id": CLINIC_ID},
]
invoices: list[dict[str, Any]] = [
    {"id": "inv_001", "patient_id": "MF-00021", "amount": 700, "gst": 0, "total": 700, "status": "paid", "payment_method": "UPI", "clinic_id": CLINIC_ID}
]
audit_log: list[dict[str, Any]] = []


def create_token(user: dict[str, Any]) -> str:
    expires = datetime.now(timezone.utc) + timedelta(minutes=TOKEN_MINUTES)
    return jwt.encode({"sub": user["id"], "role": user["role"].value, "clinic_id": user["clinic_id"], "exp": expires}, SECRET_KEY, algorithm=ALGORITHM)


def public_user(user: dict[str, Any]) -> dict[str, str]:
    return {key: user[key].value if isinstance(user[key], Enum) else user[key] for key in ("id", "name", "role", "clinic_id")}


def user_from_token(token: str) -> dict[str, Any]:
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired access token") from exc
    for user in users.values():
        if user["id"] == payload["sub"]:
            return user
    raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User no longer exists")


def current_user(credentials: Annotated[HTTPAuthorizationCredentials, Depends(bearer)]) -> dict[str, Any]:
    return user_from_token(credentials.credentials)


def permit(*allowed_roles: Role):
    def dependency(user: Annotated[dict[str, Any], Depends(current_user)]) -> dict[str, Any]:
        if user["role"] not in allowed_roles:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Insufficient permission for this action")
        return user

    return dependency


def audit(action: str, user: dict[str, Any], entity_id: str) -> None:
    audit_log.append({
        "id": str(uuid4()),
        "action": action,
        "actor_id": user["id"],
        "entity_id": entity_id,
        "clinic_id": user["clinic_id"],
        "created_at": datetime.now(timezone.utc).isoformat(),
    })


def queue_snapshot() -> dict[str, Any]:
    waiting = [item for item in appointments if item["status"] in {"in_consultation", "waiting"}]
    waiting.sort(key=lambda item: (item["status"] != "in_consultation", not item["priority"], item["scheduled_at"]))
    items = []
    for index, item in enumerate(waiting):
        items.append({
            "token": item["token"],
            "patient_name": item["patient_name"],
            "priority": item["priority"],
            "status": "now_serving" if index == 0 else "next" if index == 1 else "waiting",
            "estimated_wait_minutes": 0 if index == 0 else index * 12 - (5 if item["priority"] else 0),
        })
    return {"clinic_id": CLINIC_ID, "now_serving": items[0]["token"] if items else None, "queue": items, "updated_at": datetime.now(timezone.utc).isoformat()}


class QueueConnections:
    def __init__(self) -> None:
        self.clients: list[WebSocket] = []

    async def connect(self, socket: WebSocket) -> None:
        await socket.accept()
        self.clients.append(socket)
        await socket.send_json(queue_snapshot())

    def disconnect(self, socket: WebSocket) -> None:
        if socket in self.clients:
            self.clients.remove(socket)

    async def publish(self) -> None:
        disconnected = []
        for socket in self.clients:
            try:
                await socket.send_json(queue_snapshot())
            except RuntimeError:
                disconnected.append(socket)
        for socket in disconnected:
            self.disconnect(socket)


connections = QueueConnections()
app = FastAPI(
    title="MediFlow AI API",
    version="0.1.0",
    description="MVP API for intelligent clinic operations and live queue management.",
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("MEDIFLOW_ALLOWED_ORIGINS", "http://localhost:5173").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "healthy", "service": "mediflow-api"}


@app.post("/api/auth/login", response_model=TokenResponse)
def login(request: LoginRequest) -> TokenResponse:
    user = users.get(request.email.lower())
    if not user or not verify_password(request.password, user["password"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Incorrect email or password")
    return TokenResponse(access_token=create_token(user), user=public_user(user))


@app.post("/api/auth/otp/request", status_code=status.HTTP_501_NOT_IMPLEMENTED)
def request_otp() -> None:
    raise HTTPException(status_code=status.HTTP_501_NOT_IMPLEMENTED, detail="Connect an approved OTP provider before enabling OTP login")


@app.get("/api/patients")
def list_patients(
    user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.doctor, Role.receptionist))],
    search: str | None = None,
) -> list[dict[str, Any]]:
    records = [patient for patient in patients if patient["clinic_id"] == user["clinic_id"]]
    if search:
        query = search.lower()
        records = [patient for patient in records if query in patient["full_name"].lower() or query in patient["id"].lower()]
    return records


@app.post("/api/patients", status_code=status.HTTP_201_CREATED)
def create_patient(
    request: PatientCreate,
    user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.receptionist))],
) -> dict[str, Any]:
    patient = {"id": f"MF-{len(patients) + 21:05d}", **request.model_dump(), "clinic_id": user["clinic_id"]}
    patients.append(patient)
    audit("patient.created", user, patient["id"])
    return patient


@app.get("/api/appointments")
def list_appointments(user: Annotated[dict[str, Any], Depends(current_user)]) -> list[dict[str, Any]]:
    return [appointment for appointment in appointments if appointment["clinic_id"] == user["clinic_id"]]


@app.post("/api/appointments", status_code=status.HTTP_201_CREATED)
async def create_appointment(
    request: AppointmentCreate,
    user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.receptionist))],
) -> dict[str, Any]:
    patient = next((record for record in patients if record["id"] == request.patient_id), None)
    if not patient:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Patient not found")
    appointment = {
        "id": f"apt_{len(appointments) + 1}",
        **request.model_dump(mode="json"),
        "patient_name": patient["full_name"],
        "status": "waiting",
        "token": f"A-{21 + len(appointments)}",
        "clinic_id": user["clinic_id"],
    }
    appointments.append(appointment)
    audit("appointment.created", user, appointment["id"])
    await connections.publish()
    return appointment


@app.get("/api/queue")
def get_queue(user: Annotated[dict[str, Any], Depends(current_user)]) -> dict[str, Any]:
    return queue_snapshot()


@app.post("/api/queue/next")
async def advance_queue(
    user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.doctor, Role.receptionist))],
) -> dict[str, Any]:
    active = next((appointment for appointment in appointments if appointment["status"] == "in_consultation"), None)
    if active:
        active["status"] = "completed"
    upcoming = next((appointment for appointment in appointments if appointment["status"] == "waiting"), None)
    if upcoming:
        upcoming["status"] = "in_consultation"
    audit("queue.advanced", user, upcoming["id"] if upcoming else "empty")
    await connections.publish()
    return queue_snapshot()


@app.get("/api/billing")
def list_invoices(
    user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.receptionist))],
) -> list[dict[str, Any]]:
    return [invoice for invoice in invoices if invoice["clinic_id"] == user["clinic_id"]]


@app.post("/api/billing", status_code=status.HTTP_201_CREATED)
def create_invoice(
    request: InvoiceCreate,
    user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.receptionist))],
) -> dict[str, Any]:
    gst = round(request.amount * request.gst_rate / 100, 2)
    invoice = {"id": f"inv_{len(invoices) + 1:03d}", **request.model_dump(), "gst": gst, "total": request.amount + gst, "status": "pending", "clinic_id": user["clinic_id"]}
    invoices.append(invoice)
    audit("invoice.created", user, invoice["id"])
    return invoice


@app.get("/api/analytics/overview")
def overview(user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.doctor))]) -> dict[str, Any]:
    queue = queue_snapshot()["queue"]
    return {
        "appointments_today": len(appointments),
        "patients_registered": len(patients),
        "revenue_collected": sum(invoice["total"] for invoice in invoices if invoice["status"] == "paid"),
        "average_wait_minutes": round(sum(item["estimated_wait_minutes"] for item in queue) / max(len(queue), 1)),
        "queue_efficiency_percent": 91,
        "peak_hour": "11:00 - 12:30",
    }


@app.post("/api/ai/symptom-summary")
def symptom_summary(
    request: SymptomRequest,
    user: Annotated[dict[str, Any], Depends(permit(Role.doctor, Role.receptionist))],
) -> dict[str, str]:
    symptoms = ", ".join(request.symptoms)
    flags = f" Reported flags: {', '.join(request.flags)}." if request.flags else ""
    return {
        "summary": f"Patient reports {symptoms} for {request.duration}.{flags} Requires clinician assessment.",
        "disclaimer": "Draft intake summary only. This endpoint does not diagnose or recommend treatment.",
    }


@app.get("/api/audit")
def audit_events(user: Annotated[dict[str, Any], Depends(permit(Role.clinic_admin, Role.super_admin))]) -> list[dict[str, Any]]:
    return [event for event in audit_log if event["clinic_id"] == user["clinic_id"]]


@app.websocket("/ws/queue/{clinic_id}")
async def queue_socket(socket: WebSocket, clinic_id: str, access_token: Annotated[str | None, Query()] = None) -> None:
    try:
        user = user_from_token(access_token or "")
    except HTTPException:
        await socket.close(code=1008)
        return
    if clinic_id != user["clinic_id"]:
        await socket.close(code=1008)
        return
    await connections.connect(socket)
    try:
        while True:
            await asyncio.wait_for(socket.receive_text(), timeout=30)
    except asyncio.TimeoutError:
        connections.disconnect(socket)
        await socket.close()
    except WebSocketDisconnect:
        connections.disconnect(socket)
