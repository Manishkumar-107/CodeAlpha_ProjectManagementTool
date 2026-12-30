<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:090B1A,45:5636C9,100:20B8D5&height=190&section=header&text=NEXUS%20AI&fontSize=58&fontColor=FFFFFF&fontAlignY=38&desc=Project%20Management%20Workspace&descAlignY=60&descSize=18&animation=fadeIn" width="100%" alt="Nexus AI banner" />

<img src="https://readme-typing-svg.demolab.com?font=JetBrains+Mono&weight=600&size=19&duration=2800&pause=700&color=9B8CFF&center=true&vCenter=true&width=700&lines=Plan+smarter.+Build+together.;Projects%2C+tasks+and+teams+in+one+place.;Your+workflow%2C+with+an+AI+assistant." alt="Animated typing introduction" />

<br/>

<a href="#-features"><img src="https://img.shields.io/badge/FEATURES-Explore-8B5CF6?style=for-the-badge" alt="Features" /></a>
<a href="#-getting-started"><img src="https://img.shields.io/badge/GETTING_STARTED-Run_locally-2563EB?style=for-the-badge" alt="Getting started" /></a>
<a href="#-technology-stack"><img src="https://img.shields.io/badge/STACK-Node.js-0891B2?style=for-the-badge" alt="Technology stack" /></a>

<br/><br/>

<a href="https://nexus-ai-project-c4jv.onrender.com/" target="_blank">
  <img src="https://img.shields.io/badge/LIVE_DEMO-Visit_Nexus_AI-16A34A?style=for-the-badge&logo=render&logoColor=white" alt="Visit live Nexus AI website" />
</a>

**Live website:** [https://nexus-ai-project-c4jv.onrender.com/](https://nexus-ai-project-c4jv.onrender.com/)

<br/>

**A collaborative project workspace to organize work, track progress, and get help from AI.**

</div>

---

## ✨ Overview

**Nexus AI Project Management Tool** is a web-based workspace for student teams and small project groups. It brings project boards, task assignments, team collaboration, timelines, time tracking, and an AI project assistant into one application.

The interface is designed around a modern dark visual style with animated accents and a responsive layout.

## 🚀 Features

<table>
<tr>
<td width="50%" valign="top">

### 🗂️ Project workspace
- Create and manage projects
- Organize work on a task board
- Drag and drop tasks between workflow columns
- View project progress and task summaries

### ✅ Task management
- Create, assign, edit, and delete tasks
- Set priorities, labels, descriptions, and due dates
- Track task status and estimated/recorded hours
- Search and filter your tasks

</td>
<td width="50%" valign="top">

### 🤝 Team collaboration
- Register and log in securely
- Add teammates to projects by email
- Comment on tasks
- Receive notifications
- See live updates with Socket.IO

### 🤖 Nexus AI assistant
- Ask questions about project work
- Get help prioritizing tasks and deadlines
- Receive planning suggestions based on project tasks
- Powered by the Google Gemini API when configured

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 📅 Planning and insights
- Project timeline / Gantt-style schedule
- Dashboard summaries
- Reports and team views
- Task progress indicators

</td>
<td width="50%" valign="top">

### ⏱️ Timesheets
- Log hours against projects and tasks
- Review your time entries
- Keep task hour totals in sync with logged entries

</td>
</tr>
</table>

## 🖥️ Technology stack

| Layer | Technology |
|---|---|
| Backend | Node.js, Express |
| Frontend | HTML, CSS, JavaScript |
| Real-time updates | Socket.IO |
| Database | SQLite (`node:sqlite`) |
| AI assistant | Google Gemini API |
| Runtime | Node.js 22.13 or newer |

## ⚡ Getting started

### 1. Requirements

Install **Node.js 22.13 or newer**. Check your versions:

```bash
node --version
npm --version
```

### 2. Clone the repository

```bash
git clone https://github.com/Manishkumar-107/CodeAlpha_ProjectManagementTool.git
cd CodeAlpha_ProjectManagementTool
```

### 3. Install dependencies

```bash
npm install
```

**Windows PowerShell tip:** If PowerShell blocks `npm.ps1`, use:

```powershell
npm.cmd install
```

### 4. Configure the AI assistant (optional)

Set your Gemini API key before starting the server.

**Windows PowerShell:**

```powershell
$env:GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

**macOS / Linux:**

```bash
export GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
```

Keep your API key private. Do not commit it to GitHub or place it in frontend JavaScript.

### 5. Start the application

```bash
npm start
```

Or, in Windows PowerShell:

```powershell
npm.cmd start
```

Open your browser at:

```text
http://localhost:3000
```

The server creates the SQLite database file automatically. By default, it uses `data.db` in the project working directory. You can set `DB_PATH` to use another database location.

## 🌐 Deployment notes

This application has a Node.js backend and SQLite database, so it needs a host that can run a Node.js web service. A static-only host such as GitHub Pages cannot run the API or database.

For a Render Web Service, typical commands are:

| Setting | Value |
|---|---|
| Runtime | Node |
| Build command | `npm install` |
| Start command | `npm start` |
| Environment variable | `GEMINI_API_KEY` (optional, for AI chat) |

**Database persistence:** Configure persistent storage for the SQLite database on your hosting provider and set `DB_PATH` to a file inside that persistent mount. Without persistent storage, database contents may be lost when the service is redeployed or restarted.

## 🔐 Security and configuration

- Passwords are stored as salted scrypt hashes.
- Authenticated API routes require a session token.
- The Gemini API key is read by the server from an environment variable.
- Never publish secrets, API keys, or real user credentials in this repository.

## 🧭 Main project structure

```text
CodeAlpha_ProjectManagementTool/
├── public/
│   ├── index.html          # Landing page
│   ├── login.html          # Login and registration
│   ├── dashboard.html      # Dashboard
│   ├── board.html          # Project board
│   ├── tasks.html          # My tasks
│   ├── team.html           # Team workspace
│   ├── timeline.html       # Project timeline
│   ├── reports.html        # Reports
│   ├── timesheets.html     # Time tracking
│   ├── chat.js             # AI assistant interface
│   ├── style.css           # Shared application styles
│   └── landing.css         # Landing page styles
├── server.js               # Express API and Socket.IO server
├── package.json
└── README.md
```

## 🛣️ Roadmap

- [ ] Add project-level activity history
- [ ] Expand reporting and export options
- [ ] Add configurable notification preferences
- [ ] Add richer AI-assisted project summaries

## 👨‍💻 Author

**Manish Kumar V**

- GitHub: [@Manishkumar-107](https://github.com/Manishkumar-107)

---

<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=0:20B8D5,55:5636C9,100:090B1A&height=110&section=footer" width="100%" alt="Decorative gradient footer" />

**Built to make teamwork clearer, calmer, and more productive.**

<sub>© Nexus AI Project Management Tool</sub>

</div>
