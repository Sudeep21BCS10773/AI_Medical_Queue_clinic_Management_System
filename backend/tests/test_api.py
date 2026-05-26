import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app.main import app


client = TestClient(app)


def login(email: str) -> dict[str, str]:
    response = client.post("/api/auth/login", json={"email": email, "password": "demo123"})
    assert response.status_code == 200
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def test_health_endpoint() -> None:
    assert client.get("/health").json()["status"] == "healthy"


def test_admin_can_read_queue_and_create_patient() -> None:
    headers = login("admin@mediflow.ai")
    queue = client.get("/api/queue", headers=headers)
    assert queue.status_code == 200
    assert queue.json()["now_serving"] == "A-21"

    patient = client.post(
        "/api/patients",
        headers=headers,
        json={"full_name": "Devika Jain", "phone": "9876543210", "age": 29, "gender": "Female"},
    )
    assert patient.status_code == 201
    assert patient.json()["id"].startswith("MF-")


def test_doctor_cannot_create_invoice() -> None:
    headers = login("doctor@mediflow.ai")
    response = client.post("/api/billing", headers=headers, json={"patient_id": "MF-00021", "amount": 700})
    assert response.status_code == 403


def test_queue_socket_requires_authentication() -> None:
    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect("/ws/queue/clinic_sunrise"):
            pass


def test_authenticated_queue_socket_returns_snapshot() -> None:
    token = login("admin@mediflow.ai")["Authorization"].split(" ", 1)[1]
    with client.websocket_connect(f"/ws/queue/clinic_sunrise?access_token={token}") as socket:
        assert socket.receive_json()["now_serving"] == "A-21"
