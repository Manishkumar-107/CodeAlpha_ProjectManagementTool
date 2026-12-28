"""TaskFlow: run with  uvicorn main:app --reload"""
import hashlib, hmac, os, secrets, sqlite3, time
from typing import Literal, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse
from pydantic import BaseModel, Field

db = sqlite3.connect(os.getenv("DB_PATH", "taskflow.db"), check_same_thread=False)
db.row_factory = sqlite3.Row
db.executescript("""
PRAGMA foreign_keys=ON;
CREATE TABLE IF NOT EXISTS users(id INTEGER PRIMARY KEY, username TEXT UNIQUE COLLATE NOCASE, salt BLOB, hash BLOB);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, user_id INT REFERENCES users, expires REAL);
CREATE TABLE IF NOT EXISTS projects(id INTEGER PRIMARY KEY, name TEXT, owner_id INT REFERENCES users);
CREATE TABLE IF NOT EXISTS members(project_id INT REFERENCES projects ON DELETE CASCADE, user_id INT REFERENCES users, PRIMARY KEY(project_id,user_id));
CREATE TABLE IF NOT EXISTS tasks(id INTEGER PRIMARY KEY, project_id INT REFERENCES projects ON DELETE CASCADE, title TEXT, description TEXT, assignee_id INT REFERENCES users, status TEXT, due TEXT);
CREATE TABLE IF NOT EXISTS comments(id INTEGER PRIMARY KEY, task_id INT REFERENCES tasks ON DELETE CASCADE, user_id INT REFERENCES users, body TEXT, created REAL);
CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, user_id INT REFERENCES users, body TEXT, seen INT DEFAULT 0);
""")
if "priority" not in [r[1] for r in db.execute("PRAGMA table_info(tasks)")]:
    db.execute("ALTER TABLE tasks ADD COLUMN priority TEXT DEFAULT 'medium'")
app = FastAPI(title="TaskFlow")
sockets: dict[int, set[WebSocket]] = {}


def q(sql, *args):
    with db:
        return [dict(r) for r in db.execute(sql, args).fetchall()]


def run(sql, *args):
    with db:
        return db.execute(sql, args).lastrowid


class Login(BaseModel):
    username: str = Field(min_length=3, max_length=30, pattern=r"^\w+$")
    password: str = Field(min_length=8, max_length=100)


class Name(BaseModel):
    name: str = Field(min_length=1, max_length=60)


class Task(BaseModel):
    title: str = Field(min_length=1, max_length=120)
    description: str = Field("", max_length=2000)
    assignee_id: Optional[int] = None
    status: Literal["todo", "doing", "done"] = "todo"
    due: str = Field("", max_length=10)
    priority: Literal["low", "medium", "high"] = "medium"


class Comment(BaseModel):
    body: str = Field(min_length=1, max_length=1000)


def pw_hash(password, salt):
    return hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 200_000)


def session_user(token):
    rows = q("SELECT u.id,u.username FROM sessions s JOIN users u ON u.id=s.user_id WHERE token=? AND expires>?", token, time.time())
    return rows[0] if rows else None


def auth(authorization: str = Header("")):
    user = session_user(authorization.removeprefix("Bearer "))
    if not user:
        raise HTTPException(401, "Please log in")
    return user


def member(pid, user):
    rows = q("SELECT p.* FROM projects p JOIN members m ON m.project_id=p.id WHERE p.id=? AND m.user_id=?", pid, user["id"])
    if not rows:
        raise HTTPException(404, "Project not found")
    return rows[0]


def task_for(tid, user):
    rows = q("SELECT * FROM tasks WHERE id=?", tid)
    if not rows:
        raise HTTPException(404, "Task not found")
    member(rows[0]["project_id"], user)
    return rows[0]


async def send(uid, message):
    for ws in list(sockets.get(uid, ())):
        try:
            await ws.send_json(message)
        except Exception:
            sockets[uid].discard(ws)


async def changed(pid, also=()):
    ids = {r["user_id"] for r in q("SELECT user_id FROM members WHERE project_id=?", pid)}
    for uid in ids | set(also):
        await send(uid, {"type": "changed", "project": pid})


async def notify(uid, actor, text):
    if uid and uid != actor["id"]:
        run("INSERT INTO notes(user_id,body) VALUES(?,?)", uid, text)
        await send(uid, {"type": "notify", "text": text})


def new_session(uid, username):
    token = secrets.token_urlsafe(32)
    run("INSERT INTO sessions VALUES(?,?,?)", token, uid, time.time() + 7 * 86400)
    return {"token": token, "id": uid, "username": username}


@app.post("/api/register")
async def register(d: Login):
    salt = os.urandom(16)
    try:
        uid = run("INSERT INTO users(username,salt,hash) VALUES(?,?,?)", d.username, salt, pw_hash(d.password, salt))
    except sqlite3.IntegrityError:
        raise HTTPException(409, "Username is taken")
    return new_session(uid, d.username)


@app.post("/api/login")
async def login(d: Login):
    rows = q("SELECT * FROM users WHERE username=?", d.username)
    if not rows or not hmac.compare_digest(rows[0]["hash"], pw_hash(d.password, rows[0]["salt"])):
        raise HTTPException(401, "Wrong username or password")
    return new_session(rows[0]["id"], rows[0]["username"])


@app.post("/api/logout")
async def logout(authorization: str = Header("")):
    run("DELETE FROM sessions WHERE token=?", authorization.removeprefix("Bearer "))


@app.get("/api/projects")
async def projects(user=Depends(auth)):
    return q("SELECT p.* FROM projects p JOIN members m ON m.project_id=p.id WHERE m.user_id=? ORDER BY p.id", user["id"])


@app.get("/api/dashboard")
async def dashboard(user=Depends(auth)):
    return q("SELECT t.*, p.name AS project FROM tasks t JOIN projects p ON p.id=t.project_id "
             "JOIN members m ON m.project_id=p.id WHERE m.user_id=?", user["id"])


@app.post("/api/projects")
async def create_project(d: Name, user=Depends(auth)):
    pid = run("INSERT INTO projects(name,owner_id) VALUES(?,?)", d.name, user["id"])
    run("INSERT INTO members VALUES(?,?)", pid, user["id"])
    return {"id": pid}


@app.get("/api/projects/{pid}")
async def board(pid: int, user=Depends(auth)):
    return {**member(pid, user),
            "members": q("SELECT u.id,u.username FROM users u JOIN members m ON m.user_id=u.id WHERE m.project_id=?", pid),
            "tasks": q("SELECT * FROM tasks WHERE project_id=? ORDER BY id", pid)}


@app.post("/api/projects/{pid}/members")
async def add_member(pid: int, d: Name, user=Depends(auth)):
    project = member(pid, user)
    if project["owner_id"] != user["id"]:
        raise HTTPException(403, "Only the owner can add members")
    found = q("SELECT id FROM users WHERE username=?", d.name)
    if not found:
        raise HTTPException(404, "No user with that username")
    run("INSERT OR IGNORE INTO members VALUES(?,?)", pid, found[0]["id"])
    await notify(found[0]["id"], user, f"{user['username']} added you to {project['name']}")
    await changed(pid)


def check_assignee(pid, uid):
    if uid and not q("SELECT 1 FROM members WHERE project_id=? AND user_id=?", pid, uid):
        raise HTTPException(400, "Assignee must be a project member")


@app.post("/api/projects/{pid}/tasks")
async def create_task(pid: int, d: Task, user=Depends(auth)):
    member(pid, user)
    check_assignee(pid, d.assignee_id)
    tid = run("INSERT INTO tasks(project_id,title,description,assignee_id,status,due,priority) VALUES(?,?,?,?,?,?,?)",
              pid, d.title, d.description, d.assignee_id, d.status, d.due, d.priority)
    await notify(d.assignee_id, user, f"{user['username']} assigned you: {d.title}")
    await changed(pid)
    return {"id": tid}


@app.put("/api/tasks/{tid}")
async def update_task(tid: int, d: Task, user=Depends(auth)):
    old = task_for(tid, user)
    check_assignee(old["project_id"], d.assignee_id)
    run("UPDATE tasks SET title=?,description=?,assignee_id=?,status=?,due=?,priority=? WHERE id=?",
        d.title, d.description, d.assignee_id, d.status, d.due, d.priority, tid)
    if d.assignee_id != old["assignee_id"]:
        await notify(d.assignee_id, user, f"{user['username']} assigned you: {d.title}")
    await changed(old["project_id"])


@app.delete("/api/tasks/{tid}")
async def delete_task(tid: int, user=Depends(auth)):
    task = task_for(tid, user)
    run("DELETE FROM tasks WHERE id=?", tid)
    await changed(task["project_id"])


@app.get("/api/tasks/{tid}/comments")
async def comments(tid: int, user=Depends(auth)):
    task_for(tid, user)
    return q("SELECT c.body,c.created,u.username FROM comments c JOIN users u ON u.id=c.user_id WHERE task_id=? ORDER BY c.id", tid)


@app.post("/api/tasks/{tid}/comments")
async def add_comment(tid: int, d: Comment, user=Depends(auth)):
    task = task_for(tid, user)
    run("INSERT INTO comments(task_id,user_id,body,created) VALUES(?,?,?,?)", tid, user["id"], d.body, time.time())
    people = {r["user_id"] for r in q("SELECT user_id FROM comments WHERE task_id=?", tid)} | {task["assignee_id"]}
    for uid in people:
        await notify(uid, user, f"{user['username']} commented on: {task['title']}")
    await changed(task["project_id"])


@app.get("/api/notifications")
async def notifications(user=Depends(auth)):
    return q("SELECT * FROM notes WHERE user_id=? ORDER BY id DESC LIMIT 20", user["id"])


@app.post("/api/notifications/read")
async def read_notifications(user=Depends(auth)):
    run("UPDATE notes SET seen=1 WHERE user_id=?", user["id"])


@app.websocket("/ws")
async def live(ws: WebSocket):
    await ws.accept()
    try:
        user = session_user(await ws.receive_text())  # token sent as first message, not in the URL
        if not user:
            return await ws.close(code=1008)
        sockets.setdefault(user["id"], set()).add(ws)
        try:
            while True:
                await ws.receive_text()
        finally:
            sockets[user["id"]].discard(ws)
    except WebSocketDisconnect:
        pass


@app.get("/")
async def index():
    return FileResponse(os.path.join(os.path.dirname(__file__), "static", "index.html"))
