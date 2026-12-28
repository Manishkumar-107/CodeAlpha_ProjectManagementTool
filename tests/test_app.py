import os
os.environ["DB_PATH"] = ":memory:"
from fastapi.testclient import TestClient
from main import app

c = TestClient(app)


def user(name):
    r = c.post("/api/register", json={"username": name, "password": "secret123"}).json()
    return r, {"Authorization": "Bearer " + r["token"]}


def test_collaboration_flow():
    (_, a), (bob, b) = user("alice"), user("bob")
    pid = c.post("/api/projects", json={"name": "Demo"}, headers=a).json()["id"]
    assert c.get(f"/api/projects/{pid}", headers=b).status_code == 404  # outsider
    with c.websocket_connect("/ws") as ws:
        ws.send_text(bob["token"])
        c.get("/api/projects", headers=b)
        import time; time.sleep(0.2)
        c.post(f"/api/projects/{pid}/members", json={"name": "bob"}, headers=a)
        assert ws.receive_json()["type"] == "notify"
    tid = c.post(f"/api/projects/{pid}/tasks", json={"title": "Design", "assignee_id": bob["id"]}, headers=a).json()["id"]
    assert c.post(f"/api/tasks/{tid}/comments", json={"body": "On it"}, headers=b).status_code == 200
    assert c.get(f"/api/tasks/{tid}/comments", headers=a).json()[0]["body"] == "On it"
    assert len(c.get("/api/notifications", headers=b).json()) == 2
