# ✅ TaskFlow: Project Management Tool

CodeAlpha Internship, Task 3. A collaborative Trello-style board.

## Features
- Register and log in (salted PBKDF2 password hashing, expiring tokens)
- Group projects with members
- Task cards with assignee, due date and drag and drop
- Comments inside tasks
- Notifications and real-time updates over WebSockets

## Tech stack
Python, FastAPI, SQLite, WebSockets, HTML, CSS, JavaScript

## Run
```bash
pip install -r requirements.txt
uvicorn main:app --reload
```
Open http://127.0.0.1:8000. To try teamwork, log in as a second user in a private window.

## Test
```bash
python -m pytest -q
```

## Deploy (Render)
Build: `pip install -r requirements.txt`
Start: `uvicorn main:app --host 0.0.0.0 --port $PORT`

On free hosting the SQLite data may be erased on restart. Run a single server process.
