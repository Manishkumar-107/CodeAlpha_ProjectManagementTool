(() => {
  const el = (tag, txt, props) => Object.assign(document.createElement(tag), { textContent: txt }, props);
  const box = el('div', '', { id: 'chatbox', hidden: true }), log = el('div', '', { id: 'chatlog' }), form = el('form', '');
  const input = el('input', '', { placeholder: 'Ask about your tasks', required: true, maxLength: 500 }), send = el('button', 'Send');
  const open = el('button', 'Ask AI', { id: 'chatbtn', onclick: () => { box.hidden = !box.hidden; if (!box.hidden) input.focus(); } });
  const say = (msg, who) => { const p = el('p', msg, { className: who }); log.append(p); log.scrollTop = log.scrollHeight; return p; };
  form.append(input, send); box.append(log, form); document.body.append(box, open);
  say('Hi! Ask me what to work on next.', 'bot');
  form.onsubmit = async e => {
    e.preventDefault();
    const question = input.value; input.value = ''; send.disabled = true;
    say(question, 'me');
    const reply = say('Thinking...', 'bot');
    try {
      const r = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: localStorage.token || '' }, body: JSON.stringify({ question }) });
      const j = await r.json();
      reply.textContent = j.answer || j.error;
    } catch { reply.textContent = 'Could not reach the server.'; }
    send.disabled = false; log.scrollTop = log.scrollHeight;
  };
})();
