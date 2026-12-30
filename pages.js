(async () => {
  const el = (tag, txt, props) => Object.assign(document.createElement(tag), { textContent: txt }, props);
  const api = async url => {
    const r = await fetch('/api' + url, { headers: { Authorization: localStorage.token || '' } });
    if (r.status === 401) location.href = 'login.html';
    return r.json();
  };
  const page = document.body.dataset.page, out = document.getElementById('out');
  const d = await api('/dashboard');
  if (page === 'tasks') {
    out.replaceChildren(...d.tasks.map(t => el('a', `${t.title} in ${t.project}${t.due ? ', due ' + t.due : ''}`, { href: 'board.html?p=' + t.project_id, className: 'row ' + t.priority })));
    if (!d.tasks.length) out.textContent = 'Nothing assigned to you right now.';
    return;
  }
  const full = await Promise.all(d.projects.map(p => api('/projects/' + p.id)));
  out.replaceChildren(...full.map(({ project, members, tasks }) => {
    const box = el('section', '', { className: 'tile report' });
    box.append(el('h2', project.name));
    if (page === 'team') {
      for (const m of members) box.append(el('p', `${m.name}: ${tasks.filter(t => t.assignee_id === m.id && t.status !== 'done').length} open tasks`));
    } else {
      for (const [key, label] of [['todo', 'To do'], ['doing', 'In progress'], ['review', 'In review'], ['done', 'Done']]) {
        const n = tasks.filter(t => t.status === key).length;
        box.append(el('p', `${label}: ${n}`), el('progress', '', { max: tasks.length || 1, value: n }));
      }
      box.append(el('p', `Hours logged: ${tasks.reduce((s, t) => s + t.hours, 0)}`));
    }
    return box;
  }));
  if (!full.length) out.textContent = 'Create a project first.';
})();
