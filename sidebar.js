(() => {
  const groups = { Workspace: [['dashboard', '🏠', 'Home'], ['board', '🗂️', 'Projects']], 'My work': [['tasks', '✅', 'My tasks'], ['timeline', '📅', 'Timeline'], ['timesheets', '⏱️', 'Timesheets']], Insights: [['reports', '📊', 'Reports'], ['team', '👥', 'Team']] };
  const page = location.pathname.split('/').pop().replace('.html', '');
  document.querySelector('nav').innerHTML = Object.entries(groups).map(([name, links]) => `<small>${name}</small>` +
    links.map(([file, icon, label]) => `<a href="${file}.html" class="${file === page ? 'on' : ''}"><span aria-hidden="true">${icon}</span> ${label}</a>`).join('')).join('');
})();
