const $ = s => document.querySelector(s);
const cols = { todo: 'To do', doing: 'In progress', review: 'In review', done: 'Done' };
let token = localStorage.token, data, pid = new URLSearchParams(location.search).get('p'), openId, socket;
const el = (tag, txt, props) => Object.assign(document.createElement(tag), { textContent: txt }, props);

function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.className = 'show';
  (($('#card').open && $('#card')) || document.body).append(t);
  clearTimeout(t.timer); t.timer = setTimeout(() => t.className = '', 3000);
}
function ask(label) {
  const d = $('#ask'), input = d.querySelector('input');
  d.querySelector('span').textContent = label; input.value = ''; d.returnValue = ''; d.showModal();
  return new Promise(res => d.onclose = () => res(d.returnValue === 'ok' && input.value.trim()));
}
async function api(url, method = 'GET', body) {
  const r = await fetch('/api' + url, { method, headers: { 'Content-Type': 'application/json', Authorization: token || '' }, body: body && JSON.stringify(body) });
  const j = await r.json();
  if (!r.ok) { toast(j.error); if (r.status === 401 && token) logout(); throw new Error(j.error); }
  return j;
}
function logout() { delete localStorage.token; location.href = 'login.html'; }

async function start() {
  $('#app').hidden = false;
  socket = io({ auth: { token } });
  socket.on('connect', () => pid && socket.emit('open', pid));
  socket.on('changed', id => { if (id == pid) load(); });
  socket.on('note', msg => { toast(msg); loadNotes(); loadProjects(); });
  await loadProjects(); loadNotes();
}
async function loadProjects() {
  const list = await api('/projects');
  $('#projects').replaceChildren(...list.map(p => el('option', p.name, { value: p.id })));
  if (!list.some(p => p.id == pid)) pid = list[0]?.id;
  if (pid) { $('#projects').value = pid; socket.emit('open', pid); load(); }
  else $('#board').replaceChildren(el('p', 'Create your first project to start adding tasks.'));
}
let shownPid;
async function load() {
  data = await api('/projects/' + pid);
  const fresh = shownPid !== pid; shownPid = pid;
  $('#board').classList.toggle('enter', fresh);
  if (!fresh && document.startViewTransition && !$('#card').open) document.startViewTransition(render);
  else render();
  if ($('#card').open) openCard(openId);
}
function render() {
  if (!data) return;
  const q = $('#search').value.toLowerCase(), me = localStorage.userId;
  const shown = data.tasks.filter(t => t.title.toLowerCase().includes(q) && (!$('#mine').checked || t.assignee_id == me));
  const done = data.tasks.filter(t => t.status === 'done').length, total = data.tasks.length;
  $('#progress').value = total ? done / total : 0;
  $('#percent').textContent = `${done} of ${total} done`;
  const today = new Date().toLocaleDateString('en-CA');
  $('#board').replaceChildren(...Object.entries(cols).map(([key, label]) => {
    const col = el('section', '', { className: key, ondragover: e => e.preventDefault(),
      ondrop: async e => {
      await api('/tasks/' + e.dataTransfer.getData('id'), 'PATCH', { status: key });
      if (key === 'done') party();
    } });
    const list = shown.filter(t => t.status === key);
    col.append(el('h2', `${label} (${list.length})`));
    for (const [i, t] of list.entries()) {
      const c = el('article', '', { className: t.priority, draggable: true, tabIndex: 0, onclick: () => openCard(t.id),
        onkeydown: e => e.key === 'Enter' && openCard(t.id), ondragstart: e => e.dataTransfer.setData('id', t.id) });
      const foot = el('footer', '');
      foot.append(el('span', t.assignee ? t.assignee[0].toUpperCase() : '?', { className: 'avatar', title: t.assignee || 'Unassigned' }),
        el('span', `${t.priority} priority`));
      if (t.due) foot.append(el('span', 'Due ' + t.due, { className: t.due < today && key !== 'done' ? 'late' : '' }));
      c.style.viewTransitionName = 'task' + t.id;
      c.style.animationDelay = i * 70 + 'ms';
      c.append(el('h3', t.title));
      if (t.label) c.append(el('b', t.label, { className: 'tag ' + t.label }));
      c.append(foot); col.append(c);
    }
    if (key === 'todo') col.append(el('button', 'Add task', { onclick: async () => {
      const title = await ask('Task title'); if (title) await api(`/projects/${pid}/tasks`, 'POST', { title });
    } }));
    return col;
  }));
}
async function openCard(id) {
  const t = data.tasks.find(t => t.id === id);
  if (!t) return $('#card').close();
  openId = id;
  const list = await api(`/tasks/${id}/comments`);
  $('#card h2').textContent = t.title;
  $('#assignee').replaceChildren(el('option', 'Unassigned', { value: '' }), ...data.members.map(m => el('option', m.name, { value: m.id })));
  $('#assignee').value = t.assignee_id || '';
  for (const k of ['status', 'priority', 'label', 'due', 'description', 'start', 'hours']) $('#' + k).value = t[k];
  $('#comments').replaceChildren(...list.map(c => el('p', `${c.name}: ${c.body}`)));
  if (!$('#card').open) $('#card').showModal();
}
async function loadNotes() {
  const n = await api('/notes'), unread = n.filter(x => !x.seen).length;
  $('#bell').textContent = 'Notifications' + (unread ? ` (${unread})` : '');
  $('#notes').replaceChildren(...(n.length ? n.map(x => el('li', x.text)) : [el('li', 'Nothing new yet.')]));
}
$('#projects').onchange = e => { pid = e.target.value; socket.emit('open', pid); load(); };
$('#newProject').onclick = async () => { const name = await ask('Project name'); if (name) { pid = (await api('/projects', 'POST', { name })).id; loadProjects(); } };
$('#invite').onclick = async () => { if (!pid) return; const email = await ask('Email of a registered user'); if (email) await api(`/projects/${pid}/members`, 'POST', { email }); };
$('#bell').onclick = async () => { $('#notes').hidden = !$('#notes').hidden; await api('/notes/seen', 'POST'); loadNotes(); };
for (const [id, key] of [['assignee', 'assignee_id'], ['status', 'status'], ['priority', 'priority'], ['label', 'label'], ['start', 'start'], ['hours', 'hours'], ['due', 'due'], ['description', 'description']])
  $('#' + id).onchange = async e => {
    const value = e.target.value;
    await api('/tasks/' + openId, 'PATCH', { [key]: value });
    if (value === 'done') party();
  };
$('#delete').onclick = async e => {
  const b = e.target;
  if (b.textContent !== 'Confirm delete') { b.textContent = 'Confirm delete'; setTimeout(() => b.textContent = 'Delete task', 3000); return; }
  await api('/tasks/' + openId, 'DELETE'); $('#card').close();
};
$('#search').oninput = $('#mine').onchange = render;
const theme = dark => { document.documentElement.classList.toggle('dark', dark); localStorage.dark = dark ? '1' : ''; $('#theme').textContent = dark ? 'Light mode' : 'Dark mode'; };
$('#theme').onclick = () => theme(!document.documentElement.classList.contains('dark'));
theme(localStorage.dark !== '');
$('#say').onsubmit = async e => { e.preventDefault(); await api(`/tasks/${openId}/comments`, 'POST', { body: e.target.body.value }); e.target.reset(); };
$('#close').onclick = () => $('#card').close();
$('#logout').onclick = logout;
if (token) start(); else location.href = 'login.html';

function party() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  for (let i = 0; i < 40; i++) {
    const bit = el('i', '', { className: 'confetti' });
    bit.style.cssText = `left:${Math.random() * 100}vw;background:hsl(${Math.random() * 360} 90% 60%);animation-delay:${Math.random() * .4}s`;
    document.body.append(bit);
    setTimeout(() => bit.remove(), 2200);
  }
}
