(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const cards = $$('.story');
  const filters = $$('[data-filter]');
  const count = $('#story-count');
  filters.forEach(button => button.addEventListener('click', () => {
    const choice = button.dataset.filter;
    filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    cards.forEach(card => { card.hidden = choice !== 'all' && card.dataset.category !== choice; });
    const n = cards.filter(card => !card.hidden).length;
    count.textContent = n === 1 ? '1 historia' : n >= 2 && n <= 4 ? n + ' historie' : n + ' historii';
  }));

  const dialog = $('#presenter');
  let current = 0;
  let activeVoice = null;
  const voiceButtons = $$('[data-listen]').concat($('#present-listen'));
  const status = $('#speech-status');

  function resetVoice() {
    activeVoice = null;
    voiceButtons.forEach(button => { button.textContent = 'Odsłuchaj'; button.setAttribute('aria-pressed', 'false'); });
  }
  function stopVoice() {
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    resetVoice();
  }
  function narrate(index, button) {
    if (activeVoice === button) { stopVoice(); status.hidden = true; return; }
    stopVoice();
    if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
      if (dialog.open) $('#present-listen').textContent = 'Brak obsługi lektora';
      status.hidden = false; status.textContent = 'Ta przeglądarka nie obsługuje lektora. Wszystkie historie są dostępne w wersji tekstowej.'; return;
    }
    const card = cards[index];
    const spoken = ['h3', '.story-summary', '.point', '.reflection'].map(s => card.querySelector(s).textContent).join('. ');
    const utterance = new SpeechSynthesisUtterance(spoken);
    utterance.lang = 'pl-PL';
    utterance.rate = 0.93;
    const voices = speechSynthesis.getVoices();
    const voice = voices.find(item => item.lang.toLowerCase().startsWith('pl'));
    if (voice) utterance.voice = voice;
    activeVoice = button;
    button.textContent = 'Zatrzymaj lektora';
    button.setAttribute('aria-pressed', 'true');
    status.hidden = true;
    utterance.onend = () => { if (activeVoice === button) resetVoice(); };
    utterance.onerror = event => {
      if (activeVoice !== button) return;
      resetVoice();
      if (event.error === 'interrupted' || event.error === 'canceled') return;
      if (dialog.open) $('#present-listen').textContent = 'Lektor niedostępny';
      status.hidden = false; status.textContent = 'Nie udało się uruchomić lektora. Możesz przeczytać tekst na ekranie.';
    };
    try { speechSynthesis.speak(utterance); }
    catch (_) { resetVoice(); status.hidden = false; status.textContent = 'Lektor jest niedostępny w tej przeglądarce.'; }
  }
  voiceButtons.forEach(button => button.setAttribute('aria-pressed', 'false'));
  $$('[data-listen]').forEach(button => button.addEventListener('click', () => narrate(Number(button.dataset.listen), button)));
  function showStory(index) {
    if (index < 0 || index >= cards.length) return;
    stopVoice();
    current = index;
    const story = cards[index];
    $('#present-counter').textContent = 'Historia ' + (index + 1) + ' / ' + cards.length;
    const art = $('#present-art');
    const sourceArt = story.querySelector('.story-art');
    art.className = sourceArt.className;
    art.innerHTML = sourceArt.innerHTML; // local, authored static markup
    art.setAttribute('aria-hidden', 'true');
    $('#present-kind').textContent = story.querySelector('.kind').textContent;
    $('#present-title').textContent = story.querySelector('h3').textContent;
    $('#present-intro').textContent = story.querySelector('.story-summary').textContent;
    $('#present-point').textContent = story.querySelector('.point').textContent;
    $('#present-question').textContent = story.querySelector('.reflection').textContent;
    $('#present-action').textContent = story.querySelector('.details-content p:nth-child(2)').textContent;
    $('#present-source').replaceChildren(...Array.from(story.querySelector('.source').childNodes).map(node => node.cloneNode(true)));
    $('#present-details').open = false;
    $('#present-prev').disabled = index === 0;
    $('#present-next').textContent = index === cards.length - 1 ? 'Zakończ' : 'Dalej →';
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }
  $$('[data-present]').forEach(button => button.addEventListener('click', () => showStory(Number(button.dataset.present))));
  $('#present-prev').addEventListener('click', () => showStory(current - 1));
  $('#present-next').addEventListener('click', () => current === cards.length - 1 ? dialog.close() : showStory(current + 1));
  $('#present-listen').addEventListener('click', () => narrate(current, $('#present-listen')));
  $('#present-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', stopVoice);
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' && current < cards.length - 1) { event.preventDefault(); showStory(current + 1); }
    if (event.key === 'ArrowLeft' && current > 0) { event.preventDefault(); showStory(current - 1); }
  });
  window.addEventListener('pagehide', stopVoice);

  let running = null;
  let frame = null;
  const clocks = { a: $('#clock-a'), b: $('#clock-b') };
  const inputs = { a: $('#time-a'), b: $('#time-b') };
  const buttons = { a: $('[data-round="a"]'), b: $('[data-round="b"]') };
  const names = { a: 'A', b: 'B' };
  const formatter = new Intl.NumberFormat('pl-PL', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const format = number => formatter.format(number) + ' s';
  function number(input) {
    const value = input.valueAsNumber;
    return Number.isFinite(value) && value >= 0.1 && value <= 3600 ? value : null;
  }
  function renderResult() {
    const a = number(inputs.a), b = number(inputs.b);
    $('#test-bars').hidden = a === null || b === null;
    const msg = $('#test-message');
    if (a === null || b === null) { msg.textContent = 'Zmierz obie rundy (0,1–3600 sekund), aby porównać czasy.'; return; }
    const delta = (b - a) / a * 100;
    msg.textContent = Math.abs(delta) < 0.05 ? 'Obie rundy zajęły tyle samo czasu.' : 'Runda B zajęła o ' + format(Math.abs(b - a)) + ' ' + (delta > 0 ? 'więcej' : 'mniej') + ' niż runda A (' + (delta > 0 ? '+' : '−') + formatter.format(Math.abs(delta)) + '% względem A).';
    const max = Math.max(a, b);
    $('#result-a').textContent = format(a); $('#result-b').textContent = format(b);
    $('#bar-a').style.width = (a / max * 100) + '%'; $('#bar-b').style.width = (b / max * 100) + '%';
  }
  function tick() {
    if (!running) return;
    const elapsed = (performance.now() - running.start) / 1000;
    clocks[running.key].textContent = format(elapsed);
    if (elapsed >= 3600) { stopRound(); return; }
    frame = requestAnimationFrame(tick);
  }
  function stopRound() {
    if (!running) return;
    const { key, start } = running;
    const elapsed = Math.min(3600, Math.max(0.1, Math.round((performance.now() - start) / 100) / 10));
    running = null;
    cancelAnimationFrame(frame);
    frame = null;
    clocks[key].textContent = format(elapsed);
    inputs[key].value = elapsed.toFixed(1);
    Object.keys(buttons).forEach(k => { buttons[k].disabled = false; buttons[k].textContent = 'Start rundy ' + names[k]; inputs[k].disabled = false; });
    renderResult();
  }
  function startRound(key) {
    if (running) { if (running.key === key) stopRound(); return; }
    inputs[key].value = '';
    running = { key, start: performance.now() };
    buttons[key].textContent = 'Stop rundy ' + names[key];
    Object.keys(buttons).forEach(k => { buttons[k].disabled = k !== key; inputs[k].disabled = true; });
    renderResult();
    tick();
  }
  Object.keys(buttons).forEach(key => {
    buttons[key].addEventListener('click', () => startRound(key));
    inputs[key].addEventListener('input', () => { const value = number(inputs[key]); clocks[key].textContent = value === null ? '0,0 s' : format(value); renderResult(); });
  });
  $('#test-reset').addEventListener('click', () => {
    if (running) stopRound();
    for (const key of Object.keys(buttons)) { inputs[key].value = ''; clocks[key].textContent = '0,0 s'; }
    renderResult();
  });
})();
