(() => {
  const stateKey = 'navi-attention-workshop-v1';
  const voterKey = 'navi-attention-poll-voter-v1';
  let content;
  let userState = {
    fixed: [], desired: {}, current: {}, reflections: {}, devilAnswer: '',
    delegateOne: '', firstAction: '', finalDelegate: '', finalVerify: '', finalTime: '', toolEntries: []
  };
  let timerRemaining = 90;
  let timerHandle = null;
  let toastHandle = null;
  let pollVoterId = '';
  let pollData = null;
  let pollSelection = '';
  let activeToolId = '';
  let editingToolEntryId = '';
  let toolFilter = 'all';

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

  function loadLocalState() {
    if (NaviCases.id) { Object.assign(userState,NaviCases.example.workshop); return; }
    try {
      const saved = JSON.parse(localStorage.getItem(stateKey) || '{}');
      if (!saved || typeof saved !== 'object' || Array.isArray(saved)) return;
      for (const [key, fallback] of Object.entries(userState)) {
        const value = saved[key];
        if (Array.isArray(fallback)) {
          if (Array.isArray(value)) userState[key] = value;
        } else if (fallback && typeof fallback === 'object') {
          if (value && typeof value === 'object' && !Array.isArray(value)) userState[key] = value;
        } else if (typeof value === typeof fallback) userState[key] = value;
      }
      userState.fixed = userState.fixed.filter(item => typeof item === 'string');
      userState.toolEntries = userState.toolEntries.filter(item => item && typeof item === 'object' && typeof item.id === 'string' && typeof item.toolId === 'string' && typeof item.title === 'string' && (!item.updatedAt || typeof item.updatedAt === 'string'));
    } catch (_) { /* A damaged browser copy should not block the workshop. */ }
  }

  function saveLocalState() {
    if (NaviCases.id) return;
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
    const menu=document.querySelector('.extras-nav');
    if(menu) menu.open=false;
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
    heroTitle.innerHTML = safeTitle.replace(/odzyskaj uwagę/gi, '<mark>$&</mark>');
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
    setText('foundation-definitions-title', content.foundation.definitionsTitle);
    setText('foundation-definitions-intro', content.foundation.definitionsIntro);
    setText('foundation-levels-title', content.foundation.levelsTitle);
    setText('foundation-levels-intro', content.foundation.levelsIntro);
    setText('foundation-levels-note', content.foundation.levelsNote);
    setText('foundation-rules-title', content.foundation.rulesTitle);
    setText('foundation-rules-intro', content.foundation.rulesIntro);
    setText('foundation-problems-title', content.foundation.problemsTitle);
    setText('foundation-problems-intro', content.foundation.problemsIntro);
    setText('foundation-first-step-label', content.foundation.firstStepTitle);
    setText('foundation-first-step', content.foundation.firstStep);
    setText('foundation-opening-title', content.foundation.openingTitle);
    setText('foundation-opening-question', content.foundation.openingQuestion);
    setText('toolbox-eyebrow', content.toolbox.eyebrow);
    setText('toolbox-title', content.toolbox.title);
    setText('toolbox-intro', content.toolbox.intro);
    setText('toolbox-privacy', content.toolbox.privacyNote);
    setText('toolbox-saved-title', content.toolbox.savedTitle);
    setText('toolbox-filter-label', content.toolbox.filterLabel);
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
    renderToolbox();
  }

  function renderFoundationQuestions() {
    const cards = items => items.map(item => `<li><strong>${esc(item.title)}</strong><span>${esc(item.text)}</span>${item.prompt ? `<button type="button" class="button button-outline" data-foundation-prompt="${esc(item.id)}">Skopiuj prompt do AI</button>` : ''}</li>`).join('');
    $('#foundation-definition-list').innerHTML = cards(content.foundation.definitions);
    $('#foundation-level-list').innerHTML = cards(content.foundation.levels);
    $('#foundation-rule-list').innerHTML = cards(content.foundation.rules);
    $('#foundation-problem-list').innerHTML = cards(content.foundation.problems);
    $('#foundation-question-list').innerHTML = content.foundation.questions.map((item, index) => `<li><span class="foundation-question-number">0${index + 1}</span><span>${esc(item.text)}</span></li>`).join('');
  }

  function allTools() { return content.toolbox.groups.flatMap(group => group.tools.map(tool => ({...tool, groupLabel:group.label}))); }
  function findTool(id) { return allTools().find(tool => tool.id === id); }

  function renderToolbox() {
    const tools = allTools();
    const primaryIds = new Set(['eisenhower', 'pdca', 'premortem']);
    const tile = tool => '<button type="button" class="toolbox-tool-tile" data-tool-start="' + esc(tool.id) + '"><span class="toolbox-tool-icon">' + esc(tool.label.slice(0,1)) + '</span><span class="toolbox-tool-text"><strong>' + esc(tool.label) + '</strong><span>' + esc(tool.description) + '</span></span><span class="toolbox-tool-action">Otwórz</span></button>';
    const primary = tools.filter(tool => primaryIds.has(tool.id));
    const additionalGroups = content.toolbox.groups.map(group => {
      const remaining = group.tools.filter(tool => !primaryIds.has(tool.id));
      return remaining.length ? '<section class="toolbox-group"><div class="toolbox-group-heading"><h2>' + esc(group.label) + '</h2><p>' + esc(group.description) + '</p></div><div class="toolbox-tool-grid">' + remaining.map(tile).join('') + '</div></section>' : '';
    }).join('');
    $('#toolbox-groups').innerHTML = '<section class="toolbox-core"><h2>Zacznij od jednej z trzech prostych ram</h2><p>Wybierz tylko tę, która pasuje do problemu. Reszta to biblioteka dodatkowa — nie lista obowiązkowych metod.</p><div class="toolbox-tool-grid">' + primary.map(tile).join('') + '</div></section><details class="toolbox-extra"><summary>Pozostałe narzędzia — biblioteka dodatkowa (' + (tools.length-primary.length) + ')</summary><div class="toolbox-groups">' + additionalGroups + '</div></details>';
    $('#toolbox-filter').innerHTML = '<option value="all">' + esc(content.toolbox.allFilter) + '</option>' + tools.map(tool => '<option value="' + esc(tool.id) + '">' + esc(tool.label) + '</option>').join('');
    $('#toolbox-filter').value = toolFilter;
    renderToolEntries();
    renderToolWorkspace();
  }

  function renderToolWorkspace() {
    const panel = $('#toolbox-workspace');
    const tool = findTool(activeToolId);
    if (!tool) { panel.hidden = true; panel.innerHTML = ''; return; }
    panel.hidden = false;
    const entry = (userState.toolEntries || []).find(item => item.id === editingToolEntryId);
    const data = entry?.data || {};
    panel.innerHTML = `<div class="card-heading"><div><p class="eyebrow">${entry ? 'Edytujesz zapisany wpis' : esc(tool.groupLabel)}</p><h2>${entry ? 'Edytuj wpis' : `${esc(content.toolbox.newEntryTitle)}: ${esc(tool.label)}`}</h2></div><button type="button" class="copy-button" data-tool-cancel>zamknij</button></div>
      <p class="tool-guide-summary">${esc(tool.summary)}</p><p class="tool-guide-when"><strong>Kiedy użyć:</strong> ${esc(tool.when)}</p>
      <div class="tool-guide-columns"><div><h3>Jak przejść przez narzędzie</h3><ol>${tool.steps.map(step => `<li>${esc(step)}</li>`).join('')}</ol></div><div><div class="tool-example-heading"><h3>Przykład</h3><div class="tool-example-actions"><button type="button" class="button button-outline" data-tool-example>Pokaż przykład</button><button type="button" class="button button-quiet" data-tool-clear>Wyczyść</button></div></div><p>${esc(tool.example)}</p></div></div>
      <form id="toolbox-entry-form" data-case-tool="${esc(tool.id)}">${NaviCases.toolButton}<label class="toolbox-entry-title-label" for="toolbox-entry-title">${esc(content.toolbox.entryTitleLabel)}</label><input id="toolbox-entry-title" name="entryTitle" required maxlength="120" value="${esc(entry?.title || '')}" placeholder="${esc(content.toolbox.entryTitlePlaceholder)}"><div class="toolbox-field-grid">${tool.fields.map(field => `<label for="tool-field-${esc(field.id)}">${esc(field.label)}<textarea id="tool-field-${esc(field.id)}" name="${esc(field.id)}" rows="3" placeholder="${esc(field.placeholder)}">${esc(data[field.id] || '')}</textarea></label>`).join('')}</div><div class="toolbox-form-actions"><button type="button" class="button button-outline" data-tool-prompt>Skopiuj prompt do AI</button><button type="button" class="button button-quiet" data-tool-cancel>${esc(content.toolbox.cancelButton)}</button><button type="submit" class="button button-primary">${esc(entry ? content.toolbox.updateButton : content.toolbox.saveButton)}</button></div></form>`;
    if (!entry) NaviCases.seedTool($("#toolbox-entry-form"));
  }

  function renderToolEntries() {
    const target = $('#toolbox-entries');
    const entries = (userState.toolEntries || []).filter(entry => toolFilter === 'all' || entry.toolId === toolFilter).sort((a,b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''));
    if (!entries.length) { target.innerHTML = `<p class="empty-state">${esc(content.toolbox.emptyMessage)}</p>`; return; }
    target.innerHTML = entries.map(entry => {
      const tool = findTool(entry.toolId);
      if (!tool) return '';
      const fields = tool.fields.filter(field => String(entry.data?.[field.id] || '').trim()).map(field => `<div><strong>${esc(field.label)}</strong><p>${esc(entry.data[field.id])}</p></div>`).join('');
      const date = entry.updatedAt ? new Date(entry.updatedAt).toLocaleDateString('pl-PL') : '';
      return `<details class="tool-entry"><summary><span><strong>${esc(entry.title)}</strong><small>${esc(tool.label)}${date ? ` · ${date}` : ''}</small></span><span class="tool-entry-chevron">+</span></summary><div class="tool-entry-content">${fields || '<p class="empty-state">Brak uzupełnionych odpowiedzi.</p>'}<div class="tool-entry-actions"><button type="button" class="button button-outline" data-tool-edit="${esc(entry.id)}">${esc(content.toolbox.editButton)}</button><button type="button" class="button button-quiet" data-tool-delete="${esc(entry.id)}">${esc(content.toolbox.deleteButton)}</button></div></div></details>`;
    }).join('');
  }

  function openTool(toolId, entryId = '') {
    if (!findTool(toolId)) return;
    activeToolId = toolId; editingToolEntryId = entryId; renderToolWorkspace();
    $('#toolbox-workspace').scrollIntoView({behavior:'smooth', block:'start'});
  }

  function saveToolEntry(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const title = String(formData.get('entryTitle') || '').trim();
    if (!title) { $('#toolbox-entry-title').focus(); return; }
    const tool = findTool(activeToolId); if (!tool) return;
    const data = Object.fromEntries(tool.fields.map(field => [field.id, String(formData.get(field.id) || '').trim()]));
    const entries = [...(userState.toolEntries || [])];
    const now = new Date().toISOString();
    if (editingToolEntryId) {
      const index = entries.findIndex(item => item.id === editingToolEntryId);
      if (index >= 0) entries[index] = {...entries[index], title, data, updatedAt:now};
    } else {
      const id = globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      entries.unshift({id, toolId:tool.id, title, data, createdAt:now, updatedAt:now});
    }
    userState.toolEntries = entries; saveLocalState();
    activeToolId = ''; editingToolEntryId = ''; renderToolWorkspace(); renderToolEntries(); showToast('Zapisano wpis w tej przeglądarce.');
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
    if (NaviCases.id) return;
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
    $('#human').innerHTML=NaviCases.human((key,label,placeholder)=>
      `<label>${esc(label)}<textarea rows="3" maxlength="2000" data-reflection="${key}" placeholder="${esc(placeholder)}">${esc(userState.reflections[key]||'')}</textarea></label>`);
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

  function buildToolPrompt(tool, form) {
    const answers = tool.fields.map(field => {
      const input = form && form.elements.namedItem(field.id);
      const value = input && input.value.trim();
      return `- ${field.label} ${value || '(jeszcze puste, zapytaj mnie o to)'}`;
    }).join('\n');
    const steps = tool.steps.map((step, index) => `${index + 1}. ${step}`).join('\n');
    return `Pomóż mi przejść przez narzędzie „${tool.label}”. ${tool.summary}\nKiedy się sprawdza: ${tool.when}\n\nProwadź mnie krok po kroku, jedno pytanie naraz:\n${steps}\n\nMoje dotychczasowe odpowiedzi:\n${answers}\n\nNie proś o dane osobowe ani poufne. Jeśli czegoś nie wiem, zaproponuj prosty sposób, żeby się dowiedzieć. Na końcu podsumuj całość w kilku zdaniach i wskaż jeden pierwszy krok na dziś.`;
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
    $('#toolbox-groups').addEventListener('click', event => {
      const button = event.target.closest('[data-tool-start]');
      if (button) openTool(button.dataset.toolStart);
    });
    $('#toolbox-workspace').addEventListener('click', event => {
      if (event.target.closest('[data-tool-cancel]')) { activeToolId = ''; editingToolEntryId = ''; renderToolWorkspace(); }
      if (event.target.closest('[data-tool-prompt]')) {
        const tool = findTool(activeToolId);
        if (tool) copyText(buildToolPrompt(tool, $('#toolbox-entry-form')));
      }
      if (event.target.closest('[data-tool-example]')) {
        const tool = findTool(activeToolId);
        if (!tool?.sampleData) return;
        const form = $('#toolbox-entry-form');
        const hasAnswers = [...form.querySelectorAll('textarea')].some(field => field.value.trim());
        if (hasAnswers && !confirm('Wczytać przykład i zastąpić obecne odpowiedzi w tym formularzu?')) return;
        tool.fields.forEach(field => {
          const input = form.elements.namedItem(field.id);
          if (input) input.value = tool.sampleData[field.id] || '';
        });
        const title = form.elements.namedItem('entryTitle');
        if (title && !title.value.trim()) title.value = `Przykład: ${tool.label}`;
        showToast('Wczytano przykładowe odpowiedzi. Możesz je teraz zmienić.');
      }
      if (event.target.closest('[data-tool-clear]')) {
        const form = $('#toolbox-entry-form');
        const fields = [...form.querySelectorAll('textarea')];
        if (!fields.some(field => field.value.trim())) return;
        if (!confirm('Wyczyścić odpowiedzi w formularzu? Zapisany wpis zmieni się dopiero po zapisaniu zmian.')) return;
        fields.forEach(field => { field.value = ''; });
        showToast('Wyczyszczono odpowiedzi. Tytuł wpisu pozostał bez zmian.');
      }
    });
    $('#toolbox-workspace').addEventListener('submit', event => {
      if (event.target.id === 'toolbox-entry-form') saveToolEntry(event);
    });
    $('#toolbox-filter').addEventListener('change', event => { toolFilter = event.target.value; renderToolEntries(); });
    $('#toolbox-entries').addEventListener('click', event => {
      const edit = event.target.closest('[data-tool-edit]');
      if (edit) { const entry = (userState.toolEntries || []).find(item => item.id === edit.dataset.toolEdit); if (entry) openTool(entry.toolId, entry.id); return; }
      const remove = event.target.closest('[data-tool-delete]');
      if (remove && confirm(content.toolbox.deleteConfirm)) {
        userState.toolEntries = (userState.toolEntries || []).filter(item => item.id !== remove.dataset.toolDelete);
        saveLocalState(); renderToolEntries();
        if (editingToolEntryId === remove.dataset.toolDelete) { activeToolId = ''; editingToolEntryId = ''; renderToolWorkspace(); }
      }
    });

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
      const foundationButton = event.target.closest('[data-foundation-prompt]');
      if (foundationButton) {
        const item = content.foundation.problems.find(row => row.id === foundationButton.dataset.foundationPrompt);
        if (item && item.prompt) copyText(item.prompt);
      }
      const delegationButton = event.target.closest('[data-delegation-prompt]');
      if (delegationButton) copyText(content.delegation[delegationButton.dataset.delegationPrompt].prompt);
      const devilButton = event.target.closest('[data-copy="devil-prompt"]');
      if (devilButton && devilData()) copyText($('#devil-prompt').textContent);
    });

    document.addEventListener('input', event => {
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
    const lines = [...(NaviCases.id?[NaviCases.mode()]:[]),content.hero.title, '', $('#final-sentence').textContent, '', '## Aukcja uwagi'];
    if (userState.fixed.length) lines.push('Zobowiązania nieprzesuwalne: ' + userState.fixed.join('; '));
    lines.push('Mój wybór: ' + distributionText(userState.desired), 'Typowy tydzień: ' + distributionText(userState.current));
    lines.push('', '## Decyzja o delegowaniu', 'Zadanie do oddania AI: ' + (userState.delegateOne || '—'), 'Pierwszy krok: ' + (userState.firstAction || '—'));
    lines.push('', '## Końcowy eksperyment', 'Zadanie: ' + (userState.finalDelegate || userState.delegateOne || '—'), 'Co sprawdzam: ' + (userState.finalVerify || '—'), 'Kiedy / na co przeznaczę czas: ' + (userState.finalTime || '—'));
    lines.push('', '## Moje notatki z ćwiczeń');
    Object.entries(userState.reflections).forEach(([id, answer]) => {
      const item = content.exercises.items.find(row => row.id === id);
      if (answer) lines.push('', item?.title || NaviCases.labels[id] || id, answer);
    });
    if (userState.devilAnswer) lines.push('', 'Adwokat diabła', userState.devilAnswer);
    if (userState.toolEntries.length) {
      lines.push('', '## Zapisane wpisy z Narzędziownika');
      userState.toolEntries.forEach(entry => {
        const tool = findTool(entry.toolId);
        lines.push('', '### ' + entry.title + (tool ? ' (' + tool.label + ')' : ''));
        (tool?.fields || []).forEach(field => {
          const answer = entry.data?.[field.id];
          if (String(answer || '').trim()) lines.push('- ' + field.label + ': ' + answer);
        });
      });
    }
    const blob = new Blob([lines.join('\n')], {type:'text/plain;charset=utf-8'});
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'moja-karta-produktywnosci-ai.txt'; link.click();
    URL.revokeObjectURL(link.href);
  }

  async function init() {
    loadLocalState();
    content = await loadContent();
    bindNavigation();
    renderContent();
    bindInteraction();
    renderDevil();
    if (location.hash==='#human') showView('delegate');
    window.addEventListener('hashchange',()=>{if(location.hash==='#human') showView('delegate')});
    if (NaviCases.id) {
      const requested=new URLSearchParams(location.search).get('view');
      if ($$('.view').some(el=>el.dataset.view===requested)) showView(requested);
      $('#poll-options').textContent='Głosowanie jest wyłączone podczas pokazu.';
      $('#poll-options').closest('section').querySelectorAll('button').forEach(el=>el.disabled=true);
    } else await refreshPoll();
    resetTimer();
  }

  init().catch(() => {
    document.querySelector('main').innerHTML = '<section class="card"><h1>Nie udało się wczytać warsztatu</h1><p>Odśwież stronę za chwilę. Jeśli problem będzie się powtarzał, sprawdź plik treści warsztatu.</p></section>';
  });
})();
