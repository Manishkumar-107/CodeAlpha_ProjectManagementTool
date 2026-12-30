(() => {
  const $ = s => document.querySelector(s);
  const el = (tag, text, props = {}) => Object.assign(document.createElement(tag), { textContent: text }, props);
  const token = localStorage.token || '';
  const today = new Date().toLocaleDateString('en-CA');
  $('#work-date').value = today;
  const toast = message => { const node = $('#toast'); node.textContent = message; node.classList.add('show'); setTimeout(() => node.classList.remove('show'), 2600); };
  const api = async (url, method = 'GET', body) => {
    const response = await fetch('/api' + url, { method, headers: { Authorization: token, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    const data = await response.json();
    if (response.status === 401) { location.href = 'login.html'; throw new Error('Please log in'); }
    if (!response.ok) throw new Error(data.error || 'Something went wrong');
    return data;
  };
  let projects = [], entries = [];
  async function loadProjects() {
    projects = await api('/projects');
    $('#project').replaceChildren(...projects.map(p => el('option', p.name, { value: p.id })));
    await loadTasks();
  }
  async function loadTasks() {
    const projectId = $('#project').value;
    if (!projectId) { $('#task').replaceChildren(el('option', 'No tasks available', { value: '' })); return; }
    const data = await api('/projects/' + projectId);
    $('#task').replaceChildren(el('option', 'No task selected', { value: '' }), ...data.tasks.map(t => el('option', t.title, { value: t.id })));
  }
  function render() {
    const total = entries.reduce((sum, item) => sum + Number(item.hours), 0);
    $('#total-hours').textContent = total.toFixed(2);
    $('#entry-count').textContent = entries.length;
    $('#project-count').textContent = new Set(entries.map(item => item.project_id)).size;
    const host = $('#entries');
    if (!entries.length) { host.replaceChildren(el('p', 'No time entries yet. Add your first entry above.', { className: 'muted empty-state' })); return; }
    host.replaceChildren(...entries.map(item => {
      const row = el('article', '', { className: 'time-entry' });
      const icon = el('span', '◷', { className: 'time-icon' });
      const details = el('div', '', { className: 'time-details' });
      details.append(el('strong', item.description), el('span', `${item.project}${item.task ? ' · ' + item.task : ''}`));
      const date = el('span', new Date(item.work_date + 'T12:00:00').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }), { className: 'entry-date' });
      const hours = el('strong', Number(item.hours).toFixed(2) + ' h', { className: 'entry-hours' });
      const remove = el('button', 'Delete', { className: 'delete-entry', type: 'button', onclick: async () => {
        if (!confirm('Delete this time entry?')) return;
        try { await api('/timesheets/' + item.id, 'DELETE'); await refresh(); toast('Time entry deleted'); }
        catch (error) { toast(error.message); }
      }});
      row.append(icon, details, date, hours, remove);
      return row;
    }));
  }
  async function refresh() { entries = await api('/timesheets'); render(); }
  $('#project').addEventListener('change', loadTasks);
  $('#entry-form').addEventListener('submit', async event => {
    event.preventDefault();
    const button = event.submitter; button.disabled = true;
    try {
      await api('/timesheets', 'POST', { project_id: Number($('#project').value), task_id: $('#task').value || null,
        description: $('#description').value.trim(), work_date: $('#work-date').value, hours: Number($('#hours').value) });
      $('#description').value = ''; $('#hours').value = ''; $('#task').value = '';
      await refresh(); $('#form-message').textContent = 'Your time entry was saved.';
      toast('Time entry saved');
    } catch (error) { $('#form-message').textContent = error.message; }
    finally { button.disabled = false; }
  });
  $('#logout').onclick = () => { localStorage.removeItem('token'); location.href = 'login.html'; };
  (async () => { try { await loadProjects(); await refresh(); } catch (error) { toast(error.message); } })();
})();