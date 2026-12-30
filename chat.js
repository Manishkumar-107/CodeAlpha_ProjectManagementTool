(() => {
  const el = (tag, txt, props = {}) => Object.assign(document.createElement(tag), { textContent: txt }, props);
  const box = el('section', '', { id: 'chatbox', hidden: true, 'aria-label': 'AI project assistant' });
  const head = el('div', '', { className: 'chat-head' });
  const identity = el('div', '', { className: 'chat-identity' });
  identity.append(el('span', '✦', { className: 'ai-mark' }), el('div', 'Nexus AI Assistant', { className: 'chat-title' }));
  const status = el('span', '● Ready to help', { className: 'chat-status' });
  const close = el('button', '×', { className: 'chat-close', type: 'button', 'aria-label': 'Close assistant' });
  head.append(identity, status, close);
  const intro = el('div', '', { className: 'chat-intro' });
  intro.append(el('strong', 'Your project co-pilot ✨'), el('span', 'Ask about priorities, deadlines, workload and project planning.'));
  const suggestions = el('div', '', { className: 'chat-suggestions' });
  const log = el('div', '', { id: 'chatlog', 'aria-live': 'polite' });
  const form = el('form', '', { className: 'chat-form' });
  const input = el('input', '', { placeholder: 'Ask Nexus anything…', required: true, maxLength: 500, 'aria-label': 'Message the AI assistant' });
  const send = el('button', '➤', { type: 'submit', className: 'chat-send', 'aria-label': 'Send message' });
  const open = el('button', '', { id: 'chatbtn', type: 'button', 'aria-expanded': 'false' });
  open.append(el('span', '✦', { className: 'chat-fab-icon' }), el('span', 'Ask Nexus AI'));
  const say = (message, who) => { const wrap = el('div', '', { className: 'chat-message ' + who }); const p = el('p', message); wrap.append(p); log.append(wrap); log.scrollTop = log.scrollHeight; return p; };
  const ask = question => { input.value = question; form.requestSubmit(); };
  ['What should I work on first?', 'Show me how to handle overdue tasks', 'Help me plan my project'].forEach(q => {
    const chip = el('button', q, { type: 'button', className: 'chat-chip' });
    chip.onclick = () => ask(q); suggestions.append(chip);
  });
  form.append(input, send); box.append(head, intro, suggestions, log, form); document.body.append(box, open);
  say('Hey! I’m Nexus, your AI project assistant. I can review your project tasks, help spot priorities and suggest a practical next step. What are we working on?', 'bot');
  const toggle = force => { const show = typeof force === 'boolean' ? force : box.hidden; box.hidden = !show; open.setAttribute('aria-expanded', String(show)); if (show) input.focus(); };
  open.onclick = () => toggle(); close.onclick = () => toggle(false);
  form.onsubmit = async event => {
    event.preventDefault();
    const question = input.value.trim(); if (!question) return;
    input.value = ''; send.disabled = true; status.textContent = '● Thinking…'; say(question, 'me');
    const reply = say('Thinking through your project…', 'bot');
    try {
      const response = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: localStorage.token || '' }, body: JSON.stringify({ question }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'The assistant is temporarily unavailable.');
      reply.textContent = data.answer || 'I could not generate a response.';
    } catch (error) { reply.textContent = error.message || 'I could not reach the server. Please check that the app is running.'; }
    finally { send.disabled = false; status.textContent = '● Ready to help'; input.focus(); log.scrollTop = log.scrollHeight; }
  };
})();
