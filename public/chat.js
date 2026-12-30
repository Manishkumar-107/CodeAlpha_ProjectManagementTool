(() => {
  const el = (tag, txt, props = {}) => Object.assign(document.createElement(tag), { textContent: txt }, props);
  const box = el('section', '', { id: 'chatbox', hidden: true, 'aria-label': 'AI project assistant' });
  const head = el('div', '', { className: 'chat-head' });
  const identity = el('div', '', { className: 'chat-identity' });
  identity.append(el('span', '✦', { className: 'ai-mark' }), el('div', 'Project AI', { className: 'chat-title' }));
  const status = el('span', '● Online', { className: 'chat-status' });
  const close = el('button', '×', { className: 'chat-close', type: 'button', 'aria-label': 'Close assistant' });
  head.append(identity, status, close);
  const intro = el('div', '', { className: 'chat-intro' });
  intro.append(el('strong', 'How can I help?'), el('span', 'Ask about your projects, tasks, priorities or deadlines.'));
  const log = el('div', '', { id: 'chatlog', 'aria-live': 'polite' });
  const form = el('form', '', { className: 'chat-form' });
  const input = el('input', '', { placeholder: 'Ask your project assistant…', required: true, maxLength: 500, 'aria-label': 'Message the AI assistant' });
  const send = el('button', '↑', { type: 'submit', className: 'chat-send', 'aria-label': 'Send message' });
  const open = el('button', '', { id: 'chatbtn', type: 'button', 'aria-expanded': 'false' });
  open.append(el('span', '✦', { className: 'chat-fab-icon' }), el('span', 'Ask AI'));
  const say = (message, who) => { const wrap = el('div', '', { className: 'chat-message ' + who }); const p = el('p', message); wrap.append(p); log.append(wrap); log.scrollTop = log.scrollHeight; return p; };
  form.append(input, send); box.append(head, intro, log, form); document.body.append(box, open);
  say('Hi! I’m your project assistant. I can help you understand task progress, find overdue work and plan what to do next.', 'bot');
  const toggle = force => { const show = typeof force === 'boolean' ? force : box.hidden; box.hidden = !show; open.setAttribute('aria-expanded', String(show)); if (show) input.focus(); };
  open.onclick = () => toggle(); close.onclick = () => toggle(false);
  form.onsubmit = async event => {
    event.preventDefault();
    const question = input.value.trim(); if (!question) return;
    input.value = ''; send.disabled = true; say(question, 'me');
    const reply = say('Thinking…', 'bot');
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: localStorage.token || '' }, body: JSON.stringify({ question }) });
      const data = await response.json();
      reply.textContent = data.answer || data.error || 'I could not generate a response.';
    } catch { reply.textContent = 'I could not reach the server. Please check that the app is running.'; }
    finally { send.disabled = false; input.focus(); log.scrollTop = log.scrollHeight; }
  };
})();