(() => {
  const stateKey = 'navi-attention-workshop-v1';
  const voterKey = 'navi-attention-poll-voter-v1';
  let content;
  let userState = {
    fixed: [], desired: {}, current: {}, reflections: {}, devilAnswer: '',
    delegateOne: '', firstAction: '', finalDelegate: '', finalVerify: '', finalTime: ''
  };
  let timerRemaining = 90;
  let timerHandle = null;
  let toastHandle = null;
  let pollVoterId = '';
  let pollData = null;
  let pollSelection = '';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  function loadLocalState() {
    try {
      const saved = JSON.parse(localStorage.getItem(stateKey) || '{}');
      userState = {...userState, ...saved};
    } catch (_) { /* A damaged browser copy should not block the workshop. */ }
  }

  function saveLocalState() {
    try { localStorage.setItem(stateKey, JSON.stringify(userState)); }
    catch (_) { showToast('Nie udało się zapisać w tej przeglądarce. Możesz pobrać kartę na końcu.'); }
  }

  async function loadContent() {
    try {
      const response = await fetch('/api/workshop', {cache:'no-store'});
      if (!response.ok) throw new Error('api unavailable');
      return (await response.json()).content;
    } catch (_) {
      const response = await fetch('/content/default.json', {cache:'no-store'});
      if (!response.ok) throw new Error('content unavailable');
      return response.json();
    }
  }

  function setText(id, value) { const node = document.getElementById(id); if (node) node.textContent = value ?? ''; }

  function showToast(message) {
    const node = $('#toast');
    node.textContent = message;
    node.classList.add('show');
    clearTimeout(toastHandle);
    toastHandle = setTimeout(() => node.classList.remove('show'), 2200);
  }

  function showView(name) {
    $$('.view').forEach(view => {
      const active = view.dataset.view === name;
      view.hidden = !active;
      view.classList.toggle('active', active);
    });
    $$('.nav-tab').forEach(tab => tab.classList.toggle('active', tab.dataset.viewTarget === name));
    window.scrollTo({top:0, behavior:'smooth'});
  }

  function bindNavigation() {
    $$('[data-view-target]').forEach(button => button.addEventListener('click', () => showView(button.dataset.viewTarget)));
  }

  function renderContent() {
    document.title = `${content.hero.title} — warsztat NAVI`;
    setText('brand-name', content.brand);
    setText('hero-eyebrow', content.hero.eyebrow);
    const heroTitle = document.getElementById('hero-title');
    const safeTitle = esc(content.hero.title);
    heroTitle.innerHTML = safeTitle.replace(/odzyskać uwagę/gi, '<mark>$&</mark>');
    setText('hero-subtitle', content.hero.subtitle);
    setText('hero-duration', content.hero.duration);
    setText('insight-title', content.insight.title);
    setText('insight-text', content.insight.text);
    setText('poll-title', content.poll.title);
    setText('poll-description', content.poll.description);
    setText('poll-vote', content.poll.voteButton);
    setText('foundation-eyebrow', content.foundation.eyebrow);
    setText('foundation-title', content.foundation.title);
    setText('foundation-intro', content.foundation.intro);
    setText('foundation-questions-title', content.foundation.questionsTitle);
    setText('foundation-questions-intro', content.foundation.questionsIntro);
    setText('foundation-first-step-label', content.foundation.firstStepTitle);
    setText('foundation-first-step', content.foundation.firstStep);
    setText('foundation-opening-title', content.foundation.openingTitle);
    setText('foundation-opening-question', content.foundation.openingQuestion);
    setText('live-title', content.live.title);
    setText('live-intro', content.live.intro);
    setText('fixed-title', content.live.fixedTitle);
    setText('desired-title', content.live.desiredTitle);
    setText('current-title', content.live.currentTitle);
    setText('devil-title', content.live.devilTitle);
    setText('devil-intro', content.live.devilIntro);
    setText('delegation-label', content.live.delegationLabel);
    setText('action-label', content.live.actionLabel);
    setText('timer-title', content.live.timerTitle);
    setText('privacy-note', content.live.privacyNote);
    setText('exercises-title', content.exercises.title);
    setText('exercises-intro', content.exercises.intro);
    setText('delegation-title', content.delegation.title);
    setText('delegation-intro', content.delegation.intro);
    setText('check-title', content.delegation.checkTitle);
    setText('finale-title', content.finale.title);
    setText('finale-intro', content.finale.intro);
    setText('final-delegate-label', content.finale.delegateLabel);
    setText('final-verify-label', content.finale.verifyLabel);
    setText('final-time-label', content.finale.timeLabel);
    setText('finale-close', content.finale.close);
    renderFixedOptions();
    renderAllocationBoards();
    renderExercises();
    renderDelegation();
    renderFinale();
    renderPollOptions();
    renderFoundationQuestions();
  }

  function renderFoundationQuestions() {
    $('#foundation-question-list').innerHTML = content.foundation.questions.map((item, index) => `<li><span class="foundation-question-number">0${index + 1}</span><span>${esc(item.text)}</span></li>`).join('');
  }

  function getPollVoterId() {
    try {
      let id = localStorage.getItem(voterKey);
      if (!id) {
        id = crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('-');
        localStorage.setItem(voterKey, id);
      }
      return id;
    } catch (_) { return ''; }
  }

  function renderPollOptions() {
    const voted = Boolean(pollData?.has_voted);
    const counts = pollData?.counts || {};
    const total = pollData?.total || 0;
    $('#poll-total').textContent = `${total} ${total === 1 ? 'głos' : total >= 2 && total <= 4 ? 'głosy' : 'głosów'}`;
    $('#poll-options').innerHTML = content.poll.options.map(option => {
      const count = Number(counts[option.id] || 0);
      const percent = total ? Math.round(count / total * 100) : 0;
      return `<label class="poll-option ${voted ? 'poll-option-result' : ''}">
        <input type="radio" name="attention-poll" value="${esc(option.id)}" ${pollSelection === option.id ? 'checked' : ''} ${voted ? 'disabled' : ''}>
        <span class="poll-option-label">${esc(option.label)}</span>
        <span class="poll-bar"><span style="width:${percent}%"></span></span>
        <strong class="poll-percent">${percent}%</strong><small class="poll-count">${count}</small>
      </label>`;
    }).join('');
    $('#poll-vote').disabled = voted || !pollSelection || !pollVoterId || !pollData;
    if (voted) $('#poll-status').textContent = content.poll.votedMessage;
    $('#poll-results').textContent = pollData ? '' : content.poll.closedMessage;
  }

  async function refreshPoll() {
    pollVoterId = getPollVoterId();
    if (!pollVoterId) { pollData = null; renderPollOptions(); return; }
    try {
      const response = await fetch(`/api/poll?voter=${encodeURIComponent(pollVoterId)}`, {cache:'no-store'});
      if (!response.ok) throw new Error('poll unavailable');
      pollData = await response.json();
      if (!pollData.has_voted) $('#poll-status').textContent = '';
      renderPollOptions();
    } catch (_) {
      pollData = null; renderPollOptions();
    }
  }

  async function submitPollVote() {
    const selected = $('input[name="attention-poll"]:checked');
    if (!selected || !pollVoterId) return;
    const button = $('#poll-vote'); button.disabled = true;
    try {
      const response = await fetch('/api/poll/vote', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({voter:pollVoterId,option:selected.value})});
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.message || 'Nie udało się oddać głosu.');
      pollSelection = selected.value; pollData = payload; $('#poll-status').textContent = content.poll.votedMessage; renderPollOptions();
    } catch (error) { $('#poll-status').textContent = error.message; button.disabled = false; }
  }

  function renderFixedOptions() {
    $('#fixed-options').innerHTML = content.live.fixedOptions.map((option, index) => {
      const active = userState.fixed.includes(option);
      return `<button type="button" class="chip" data-fixed="${index}" aria-pressed="${active}">${esc(option)}</button>`;
    }).join('');
  }

  function total(board) { return Object.values(board || {}).reduce((sum, value) => sum + (Number(value) || 0), 0); }
  function amount(board, id) { return Math.max(0, Number(board?.[id]) || 0); }

  function renderAllocationBoards() {
    renderBoard('desired', content.live.desiredTitle);
    renderBoard('current', content.live.currentTitle);
    renderComparison();
  }

  function renderBoard(key) {
    const target = $(`#${key}-board`);
    const board = userState[key] || {};
    const assigned = total(board);
    target.innerHTML = content.live.categories.map(category => {
      const count = amount(board, category.id);
      const canAdd = assigned < 10;
      const canRemove = count > 0;
      return `<div class="allocation-row">
        <div class="allocation-meta"><strong>${esc(category.label)}</strong><small>${esc(category.hint)}</small></div>
        <span class="allocation-count" aria-label="${count} żetonów">${count}</span>
        <div class="stepper-controls">
          <button type="button" data-alloc="${key}" data-id="${esc(category.id)}" data-delta="-1" aria-label="Odejmij żeton: ${esc(category.label)}" ${canRemove ? '' : 'disabled'}>−</button>
          <button type="button" data-alloc="${key}" data-id="${esc(category.id)}" data-delta="1" aria-label="Dodaj żeton: ${esc(category.label)}" ${canAdd ? '' : 'disabled'}>+</button>
        </div>
      </div>`;
    }).join('');
    $(`#${key}-total`).textContent = assigned;
    const track = $(`#${key}-track`);
    track.innerHTML = Array.from({length:10}, (_, index) => `<span class="token ${index < assigned ? 'filled' : ''}"></span>`).join('');
  }

  function renderComparison() {
    const desiredTotal = total(userState.desired);
    const currentTotal = total(userState.current);
    const ready = desiredTotal === 10 && currentTotal === 10;
    const status = $('#allocation-status');
    status.classList.toggle('ready', ready);
    status.textContent = ready ? 'Porównanie gotowe' : `Rozdaj po 10 żetonów · wybór ${desiredTotal}/10 · tydzień ${currentTotal}/10`;
    const target = $('#comparison-results');
    if (!ready) {
      target.innerHTML = '<p class="empty-state">Gdy obie plansze będą gotowe, zobaczysz, gdzie rozchodzą się wybory i typowy tydzień.</p>';
      return;
    }
    target.innerHTML = content.live.categories.map(category => {
      const desired = amount(userState.desired, category.id);
      const current = amount(userState.current, category.id);
      const delta = desired - current;
      const deltaText = delta > 0 ? `+${delta} do wyboru` : delta < 0 ? `${delta} do wyboru` : 'bez różnicy';
      const deltaClass = delta > 0 ? 'up' : delta < 0 ? 'down' : '';
      return `<div class="compare-row">
        <span class="compare-label">${esc(category.label)}</span>
        <div class="compare-bars"><div class="bar-line"><div class="bar-fill" style="width:${desired * 10}%"></div></div><div class="bar-line"><div class="bar-fill current" style="width:${current * 10}%"></div></div><div class="compare-numbers"><span>Chcę ${desired}</span><span>Typowy tydzień ${current}</span></div></div>
        <span class="compare-delta ${deltaClass}">${deltaText}</span>
      </div>`;
    }).join('');
  }

  function devilData() {
    if (total(userState.desired) !== 10 || total(userState.current) !== 10) return null;
    const categoryDiffs = content.live.categories.map(category => ({
      category,
      desired: amount(userState.desired, category.id),
      current: amount(userState.current, category.id),
      diff: amount(userState.desired, category.id) - amount(userState.current, category.id)
    }));
    categoryDiffs.sort((a,b) => Math.abs(b.diff) - Math.abs(a.diff));
    return categoryDiffs[0];
  }

  function renderDevil() {
    const data = devilData();
    const question = $('#challenge-question');
    const prompt = $('#devil-prompt');
    const copy = $('[data-copy="devil-prompt"]');
    if (!data) {
      question.textContent = 'Najpierw rozdaj 10 żetonów w obu planszach.';
      prompt.textContent = 'Najpierw rozdaj żetony, aby przygotować pytanie.';
      copy.disabled = true;
      return;
    }
    const fixed = userState.fixed.length ? userState.fixed.join(', ') : 'nie wskazano';
    let challenge;
    if (!data.diff) challenge = `Jeśli rozkład uwagi jest podobny do tego, czego chcesz, co może mimo wszystko wytrącić ten plan z rytmu w zwykłym tygodniu?`;
    else if (data.diff > 0) challenge = `Chcesz przeznaczyć więcej uwagi na „${data.category.label}”. Co konkretnie musiałoby się zmienić, aby te dodatkowe ${data.diff} żetony nie były tylko życzeniem?`;
    else challenge = `W typowym tygodniu „${data.category.label}” zajmuje o ${Math.abs(data.diff)} żetony więcej, niż chcesz. Co stracisz, jeśli ograniczysz ten obszar — i czy koszt jest akceptowalny?`;
    const aiPrompt = `Zagraj rolę życzliwego adwokata diabła. Nie układaj mi od razu planu i nie zakładaj, że mam dostęp do całego kalendarza.\n\nMoje nieprzesuwalne obszary: ${fixed}.\nRozkład uwagi, którego chcę: ${distributionText(userState.desired)}.\nMój typowy tydzień: ${distributionText(userState.current)}.\n\nNajwiększa różnica dotyczy: ${data.category.label}.\nZadaj mi jedno konkretne pytanie, które sprawdzi realność zmiany. Nie oceniaj mnie. Po mojej odpowiedzi wskaż najmniejszy eksperyment na 7 dni i jeden koszt, który powinienem świadomie zaakceptować.`;
    question.textContent = challenge;
    prompt.textContent = aiPrompt;
    copy.disabled = false;
  }

  function distributionText(board) {
    return content.live.categories.map(category => `${category.label}: ${amount(board, category.id)}`).join('; ');
  }

  function renderExercises() {
    $('#exercise-grid').innerHTML = content.exercises.items.map((item, index) => `<details class="exercise-card">
      <summary><span class="exercise-index">0${index + 1}</span><span><h3>${esc(item.title)}</h3><p>${esc(item.summary)}</p></span><span class="exercise-chevron" aria-hidden="true">+</span></summary>
      <div class="exercise-content"><h4>Instrukcja</h4><p>${esc(item.instruction)}</p><div class="prompt-box"><div class="prompt-box-heading"><span>Prompt do skopiowania</span><button type="button" class="copy-button" data-exercise-prompt="${esc(item.id)}">Kopiuj prompt</button></div><pre>${esc(item.prompt)}</pre></div><label class="reflection-label" for="reflection-${esc(item.id)}">Pytanie po ćwiczeniu: ${esc(item.question)}</label><textarea class="reflection-input" id="reflection-${esc(item.id)}" data-reflection="${esc(item.id)}" rows="2" placeholder="Zapisz swoją odpowiedź">${esc(userState.reflections[item.id] || '')}</textarea></div>
    </details>`).join('');
  }

  function renderDelegation() {
    const sides = [['personal', content.delegation.personal], ['business', content.delegation.business]];
    $('#delegation-grid').innerHTML = sides.map(([type, item]) => `<article class="delegation-card ${type}"><p class="eyebrow">${type === 'personal' ? 'Sprawy prywatne' : 'Sprawy biznesowe'}</p><h2>${esc(item.title)}</h2><p>${esc(item.description)}</p><div class="first-task"><strong>Pierwsze konkretne zadanie</strong>${esc(item.firstTask)}</div><div class="prompt-box"><div class="prompt-box-heading"><span>Prompt do skopiowania</span><button type="button" class="copy-button" data-delegation-prompt="${type}">Kopiuj prompt</button></div><pre>${esc(item.prompt)}</pre></div></article>`).join('');
    $('#check-items').innerHTML = content.delegation.checkItems.map(item => `<div class="check-item">${esc(item)}</div>`).join('');
  }

  function renderFinale() {
    $('#final-delegate').value = userState.finalDelegate || userState.delegateOne || '';
    $('#final-verify').value = userState.finalVerify || '';
    $('#final-time').value = userState.finalTime || '';
    updateFinalSentence();
  }

  function updateFinalSentence() {
    const values = {
      delegate: $('#final-delegate').value.trim() || '___',
      verify: $('#final-verify').value.trim() || '___',
      time: $('#final-time').value.trim() || '___'
    };
    setText('final-sentence', content.finale.sentence.replace('{delegate}', values.delegate).replace('{verify}', values.verify).replace('{time}', values.time));
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      showToast('Skopiowano. Możesz wkleić prompt do swojego AI.');
    } catch (_) {
      const temp = document.createElement('textarea');
      temp.value = text; temp.style.position = 'fixed'; temp.style.opacity = '0';
      document.body.appendChild(temp); temp.select(); document.execCommand('copy'); temp.remove();
      showToast('Skopiowano.');
    }
  }

  function bindInteraction() {
    $('#poll-options').addEventListener('change', event => {
      if (event.target.matches('input[name="attention-poll"]')) { pollSelection = event.target.value; $('#poll-vote').disabled = !pollData || pollData.has_voted; }
    });
    $('#poll-vote').addEventListener('click', submitPollVote);
    $('#fixed-options').addEventListener('click', event => {
      const button = event.target.closest('[data-fixed]');
      if (!button) return;
      const option = content.live.fixedOptions[Number(button.dataset.fixed)];
      userState.fixed = userState.fixed.includes(option) ? userState.fixed.filter(item => item !== option) : [...userState.fixed, option];
      saveLocalState(); renderFixedOptions(); renderDevil();
    });

    ['desired-board','current-board'].forEach(id => document.getElementById(id).addEventListener('click', event => {
      const button = event.target.closest('[data-alloc]');
      if (!button) return;
      const name = button.dataset.alloc, categoryId = button.dataset.id, delta = Number(button.dataset.delta);
      const old = amount(userState[name], categoryId);
      if (delta > 0 && total(userState[name]) >= 10) return;
      userState[name][categoryId] = Math.max(0, old + delta);
      saveLocalState(); renderAllocationBoards(); renderDevil();
    }));

    document.addEventListener('click', event => {
      const exerciseButton = event.target.closest('[data-exercise-prompt]');
      if (exerciseButton) {
        const item = content.exercises.items.find(row => row.id === exerciseButton.dataset.exercisePrompt);
        if (item) copyText(item.prompt);
      }
      const delegationButton = event.target.closest('[data-delegation-prompt]');
      if (delegationButton) copyText(content.delegation[delegationButton.dataset.delegationPrompt].prompt);
      const devilButton = event.target.closest('[data-copy="devil-prompt"]');
      if (devilButton && devilData()) copyText($('#devil-prompt').textContent);
    });

    $('#exercise-grid').addEventListener('input', event => {
      const box = event.target.closest('[data-reflection]');
      if (!box) return;
      userState.reflections[box.dataset.reflection] = box.value; saveLocalState();
    });

    [['devil-answer','devilAnswer'],['delegate-one','delegateOne'],['first-action','firstAction'],['final-delegate','finalDelegate'],['final-verify','finalVerify'],['final-time','finalTime']].forEach(([id,key]) => {
      const node = document.getElementById(id);
      node.value = userState[key] || '';
      node.addEventListener('input', () => { userState[key] = node.value; saveLocalState(); if (id.startsWith('final-')) updateFinalSentence(); });
    });

    $('#timer-start').addEventListener('click', startTimer);
    $('#timer-reset').addEventListener('click', resetTimer);
    $('#copy-final').addEventListener('click', () => copyText($('#final-sentence').textContent));
    $('#download-notes').addEventListener('click', downloadNotes);
  }

  function resetTimer() {
    clearInterval(timerHandle); timerHandle = null; timerRemaining = 90;
    $('#timer-display').textContent = '01:30'; $('#timer-message').textContent = 'Wpisz pierwszy krok i zacznij.';
    $('#timer-start').disabled = false; $('#timer-start').textContent = 'Start 90 sekund';
  }

  function startTimer() {
    if (!$('#first-action').value.trim()) {
      $('#first-action').focus(); showToast('Najpierw wpisz mały, konkretny krok.'); return;
    }
    if (timerHandle) return;
    $('#timer-message').textContent = 'Zrób pierwszy ruch. Nie czekaj na idealny plan.';
    $('#timer-start').disabled = true; $('#timer-start').textContent = 'Działaj';
    timerHandle = setInterval(() => {
      timerRemaining -= 1;
      const min = String(Math.floor(timerRemaining / 60)).padStart(2,'0');
      const sec = String(timerRemaining % 60).padStart(2,'0');
      $('#timer-display').textContent = `${min}:${sec}`;
      if (timerRemaining <= 0) {
        clearInterval(timerHandle); timerHandle = null;
        $('#timer-message').textContent = 'Czas. Zaznacz, co udało Ci się rozpocząć.';
        $('#timer-start').disabled = false; $('#timer-start').textContent = 'Zrób jeszcze 90 sekund';
        showToast('Dobra. Pierwszy ruch już się wydarzył.');
      }
    }, 1000);
  }

  function downloadNotes() {
    const lines = [content.hero.title, '', $('#final-sentence').textContent, '', 'Moje notatki z ćwiczeń:'];
    Object.entries(userState.reflections).forEach(([id, answer]) => {
      const item = content.exercises.items.find(row => row.id === id);
      if (answer) lines.push('', item?.title || id, answer);
    });
    if (userState.devilAnswer) lines.push('', 'Adwokat diabła', userState.devilAnswer);
    const blob = new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'});
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'moja-karta-odzyskiwania-uwagi.txt'; link.click();
    URL.revokeObjectURL(link.href);
  }

  async function init() {
    loadLocalState();
    content = await loadContent();
    bindNavigation();
    renderContent();
    bindInteraction();
    renderDevil();
    await refreshPoll();
    resetTimer();
  }

  init().catch(() => {
    document.querySelector('main').innerHTML = '<section class="card"><h1>Nie udało się wczytać warsztatu</h1><p>Odśwież stronę za chwilę. Jeśli problem będzie się powtarzał, sprawdź plik treści warsztatu.</p></section>';
  });
})();
