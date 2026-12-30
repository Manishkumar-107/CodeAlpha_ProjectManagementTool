const el = (tag, txt, props) => Object.assign(document.createElement(tag), { textContent: txt }, props);
const leave = () => { delete localStorage.token; location.href = 'login.html'; };
document.getElementById('logout').onclick = leave;
(async () => {
  const r = await fetch('/api/dashboard', { headers: { Authorization: localStorage.token || '' } });
  if (!r.ok) return leave();
  const d = await r.json(), today = new Date().toLocaleDateString('en-CA');
  hello.textContent = `Hi ${d.name}, here is your work`;
  const counts = [['Projects', d.projects.length], ['Your open tasks', d.tasks.length],
    ['Overdue', d.tasks.filter(t => t.due && t.due < today).length], ['Completed in your projects', d.projects.reduce((n, p) => n + p.done, 0)]];
  stats.replaceChildren(...counts.map(([label, n]) => { const box = el('div', label); const num = el('strong', 0); box.prepend(num);
    const t0 = performance.now(), step = now => { const k = Math.max(0, Math.min((now - t0) / 800, 1)); num.textContent = Math.round(n * k); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step); return box; }));
  list.replaceChildren(...d.projects.map(p => {
    const a = el('a', '', { href: 'board.html?p=' + p.id, className: 'tile' });
    a.append(el('h3', p.name), el('progress', '', { max: p.total || 1, value: p.done }), el('span', `${p.done} of ${p.total} done`));
    return a;
  }));
  if (!d.projects.length) list.append(el('a', 'Create your first project', { href: 'board.html', className: 'tile' }));
  todo.replaceChildren(...d.tasks.map(t => el('a', `${t.title} in ${t.project}${t.due ? ', due ' + t.due : ''}`,
    { href: 'board.html?p=' + t.project_id, className: 'row ' + t.priority })));
  if (!d.tasks.length) todo.append(el('p', 'Nothing assigned to you right now.'));
})();
