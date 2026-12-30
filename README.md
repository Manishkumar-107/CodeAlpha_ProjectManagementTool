# CodeAlpha_ProjectManagementTool
A Trello-style collaborative task board (CodeAlpha Task 3).

## Features
- AI chat assistant (Google Gemini) that answers questions about your tasks. Set the `GEMINI_API_KEY` environment variable to enable it
- Project timeline / Gantt-style schedule and hours tracking per task\n- Timesheets module for logging hours against projects and tasks
- Four-column board with labels, sidebar navigation and animations
- Separate login page, dashboard (stats, projects, your tasks) and board page
- Register and log in (scrypt-hashed passwords, token sessions)
- Group projects with members added by email
- Board with To do / In progress / Done, drag and drop
- Task assignment, comments, descriptions, priorities and due dates (overdue highlighted)
- Search, "My tasks" filter and progress bar
- Dark mode
- Notifications and real-time updates with Socket.IO

## Stack
Node.js, Express, Socket.IO, SQLite (`node:sqlite`), HTML/CSS/JavaScript

## Run
Needs Node 22.13 or newer.

    npm install
    npm start

Open http://localhost:3000.\n\nTo enable the AI assistant, set `GEMINI_API_KEY` in your environment before starting the server. The timesheets module is available from the left navigation. To try live updates, log in as two users in two different browsers.

## API
| Method | Route | Purpose |
|---|---|---|
| POST | /api/register, /api/login | Auth |
| GET, POST | /api/projects | List, create |
| GET | /api/projects/:id | Board data |
| POST | /api/projects/:id/members | Add member |
| POST | /api/projects/:id/tasks | Add task |
| PATCH, DELETE | /api/tasks/:id | Edit or delete task |
| GET, POST | /api/tasks/:id/comments | Comments |
| GET | /api/notes | Notifications |
