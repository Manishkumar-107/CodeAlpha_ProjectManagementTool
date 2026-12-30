const api = async url => {
  const r = await fetch('/api' + url, { headers: { Authorization: localStorage.token || '' } });
  if (r.status === 401) location.href = 'login.html';
  return r.json();
};
const el = (tag, txt, props) => Object.assign(document.createElement(tag), { textContent: txt }, props);
const day = d => Date.parse(d) / 864e5;
async function draw() {
  const { tasks } = await api('/projects/' + projects.value);
  total.textContent = `${tasks.reduce((n, t) => n + t.hours, 0)} hours logged`;
  const dated = tasks.filter(t => t.start || t.due).map(t => ({ ...t, from: day(t.start || t.due), to: day(t.due || t.start) }));
  if (!dated.length) return chart.replaceChildren(el('p', 'Add a start or due date to a task to see it here.'));
  const min = Math.min(...dated.map(t => t.from)), span = Math.max(...dated.map(t => t.to)) - min + 1;
  chart.replaceChildren(...dated.sort((a, b) => a.from - b.from).map((t, i) => {
    const row = el('div', '', { className: 'line' }), track = el('div', '', { className: 'track' });
    const bar = el('a', '', { className: 'bar ' + t.status, href: 'board.html?p=' + t.project_id, title: `${t.start || t.due} to ${t.due || t.start}` });
    bar.style.cssText = `left:${(t.from - min) / span * 100}%;width:${Math.max(t.to - t.from + 1, 1) / span * 100}%;animation-delay:${i * 90}ms`;
    track.append(bar); row.append(el('span', t.title), track);
    return row;
  }));
}
(async () => {
  const list = await api('/projects');
  projects.replaceChildren(...list.map(p => el('option', p.name, { value: p.id })));
  projects.onchange = draw;
  if (list.length) draw(); else chart.textContent = 'Create a project first.';
})();
