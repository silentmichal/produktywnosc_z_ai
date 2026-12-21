(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const log = $('chat-log'), form = $('composer'), input = $('question'), sendBtn = $('send');
  const counter = $('counter'), banner = $('ask-banner'), chips = $('chips');
  const STORE_KEY = 'navi-ask-chat-v1', VOTER_KEY = 'navi-ask-voter-v1';
  const SUGGESTIONS = [
    'Od czego zacząć, jeśli nie wiem, co wybrać?',
    'Jak policzyć, czy AI naprawdę oszczędza mi czas?',
    'Co oznaczają kolory zielone, żółte i czerwone?',
    'Czy mogę powtórzyć warsztat sam z nagrania?',
    'Jak sprawdzić odpowiedź AI przed wysłaniem?',
    'Co to jest plan „jeśli–to”?'
  ];
  let history = [];
  let busy = false;
  let memoryVoter = '';
  const welcomeNode = $('welcome');

  const safe = (fn, fallback) => { try { return fn(); } catch { return fallback; } };

  function voterId() {
    const stored = safe(() => localStorage.getItem(VOTER_KEY), '');
    if (stored && /^[a-f0-9-]{20,50}$/.test(stored)) return stored;
    const id = memoryVoter || (crypto.randomUUID ? crypto.randomUUID() : Array.from({length: 32}, () => Math.floor(Math.random() * 16).toString(16)).join(''));
    memoryVoter = id;
    safe(() => localStorage.setItem(VOTER_KEY, id));
    return id;
  }

  function escapeHtml(text) {
    return text.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }

  function inline(text) {
    return escapeHtml(text)
      .replace(/`([^`]+)`/g, '<code>$1</code>')
      .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  }

  // Minimal, safe Markdown: paragraphs, bullet and numbered lists, **bold**, `code`.
  function renderMarkdown(text) {
    const lines = text.replace(/\r/g, '').split('\n');
    const out = [];
    let list = null, para = [];
    const flushPara = () => { if (para.length) { out.push('<p>' + para.map(inline).join('<br>') + '</p>'); para = []; } };
    const flushList = () => { if (list) { out.push(`<${list.tag}>${list.items.join('')}</${list.tag}>`); list = null; } };
    for (const raw of lines) {
      const line = raw.trimEnd();
      const bullet = line.match(/^\s*[-*•]\s+(.*)$/);
      const number = line.match(/^\s*\d+[.)]\s+(.*)$/);
      if (bullet || number) {
        flushPara();
        const tag = bullet ? 'ul' : 'ol';
        if (!list || list.tag !== tag) { flushList(); list = {tag, items: []}; }
        list.items.push('<li>' + inline((bullet || number)[1]) + '</li>');
      } else if (!line.trim()) {
        flushPara(); flushList();
      } else {
        flushList(); para.push(line.replace(/^#{1,6}\s+/, ''));
      }
    }
    flushPara(); flushList();
    return out.join('');
  }

  function addMessage(role, text, extraClass = '') {
    const wrap = document.createElement('div');
    wrap.className = `msg msg-${role} ${extraClass}`.trim();
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    if (role === 'bot') bubble.innerHTML = renderMarkdown(text); else bubble.textContent = text;
    wrap.appendChild(bubble);
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return wrap;
  }

  function addTyping() {
    const wrap = document.createElement('div');
    wrap.className = 'msg msg-bot';
    wrap.innerHTML = '<div class="bubble"><span class="typing" aria-label="Asystent pisze"><i></i><i></i><i></i></span></div>';
    log.appendChild(wrap);
    log.scrollTop = log.scrollHeight;
    return wrap;
  }

  function persist() { safe(() => sessionStorage.setItem(STORE_KEY, JSON.stringify(history.slice(-40)))); }

  function restore() {
    const saved = safe(() => JSON.parse(sessionStorage.getItem(STORE_KEY) || '[]'), []);
    if (!Array.isArray(saved)) return;
    history = saved.filter(m => m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string');
    if (history.length) chips.hidden = true;
    for (const m of history) addMessage(m.role === 'user' ? 'user' : 'bot', m.content);
  }

  function setBusy(value) {
    busy = value;
    sendBtn.disabled = value || input.disabled;
    sendBtn.textContent = value ? 'Piszę…' : 'Wyślij';
  }

  async function ask(question) {
    if (busy || !question.trim()) return;
    const q = question.trim();
    chips.hidden = true;
    addMessage('user', q);
    input.value = ''; updateCounter();
    setBusy(true);
    const typing = addTyping();
    const previous = history.slice(-6);
    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({question: q, history: previous, voter: voterId()})
      });
      const data = await response.json().catch(() => ({}));
      typing.remove();
      if (!response.ok || !data.answer) {
        addMessage('bot', data.message || 'Nie udało się uzyskać odpowiedzi. Spróbuj za chwilę.', 'msg-error');
      } else {
        history.push({role: 'user', content: q}, {role: 'assistant', content: data.answer});
        persist();
        addMessage('bot', data.answer);
      }
    } catch {
      typing.remove();
      addMessage('bot', 'Brak połączenia z asystentem. Sprawdź internet i spróbuj ponownie.', 'msg-error');
    } finally {
      setBusy(false);
      if (!input.disabled) input.focus();
    }
  }

  function updateCounter() { counter.textContent = `${input.value.length} / ${input.maxLength}`; }

  function disableChat(message) {
    banner.textContent = message;
    banner.hidden = false;
    input.disabled = true; sendBtn.disabled = true;
    chips.querySelectorAll('button').forEach(b => { b.disabled = true; });
  }

  chips.innerHTML = '';
  for (const text of SUGGESTIONS) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'chip'; b.textContent = text;
    b.addEventListener('click', () => ask(text));
    chips.appendChild(b);
  }

  form.addEventListener('submit', e => { e.preventDefault(); ask(input.value); });
  input.addEventListener('input', updateCounter);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); ask(input.value); }
  });
  $('new-chat').addEventListener('click', () => {
    history = []; persist();
    log.replaceChildren(welcomeNode);
    chips.hidden = false;
    input.focus();
  });

  restore();
  updateCounter();
  fetch('/api/ask/status', {cache: 'no-store'})
    .then(r => r.json())
    .then(s => {
      if (!s.configured) disableChat('Asystent nie jest jeszcze podłączony. Sprawdź ponownie przed warsztatem.');
      else if (!s.enabled) disableChat('Czat jest teraz wyłączony. Prowadzący włącza go na czas warsztatu.');
    })
    .catch(() => {});
})();
