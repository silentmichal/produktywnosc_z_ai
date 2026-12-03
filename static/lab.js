(() => {
  'use strict';

  const STORAGE_KEY = 'navi-productivity-lab-2027-v2';
  const DEFAULTS = {
    aiProblem: '', tasks: '', minutes: '90', energy: 'średnia', obstacle: 'Za dużo spraw naraz',
    priority: '', estimate: '60', definition: '', fact: '', interpretation: '',
    firstStep: '', stepDone: false, startWhen: '', ifBarrier: '',
    thenAction: '', measure: '', clarityBefore: '', clarityAfter: '',
    currentStep: 1, maxStep: 1
  };
  const INPUTS = {
    aiProblem: 'ai-problem', tasks: 'tasks', minutes: 'minutes', energy: 'energy', obstacle: 'obstacle',
    estimate: 'estimate', definition: 'definition', fact: 'fact',
    interpretation: 'interpretation', firstStep: 'first-step',
    stepDone: 'step-done', startWhen: 'start-when', ifBarrier: 'if-barrier',
    thenAction: 'then-action', measure: 'measure',
    clarityBefore: 'clarity-before', clarityAfter: 'clarity-after'
  };
  const $ = selector => document.querySelector(selector);
  const $$ = selector => Array.from(document.querySelectorAll(selector));
  const clamp = (value, min, max, fallback) => {
    const number = Number(value);
    return Number.isFinite(number) && number >= min && number <= max ? number : fallback;
  };
  const clean = value => String(value || '').trim();
  let state = {...DEFAULTS};
  let timerDeadline = null;
  let timerRemaining = 90;
  let timerInterval = null;

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      if (saved && typeof saved === 'object' && !Array.isArray(saved)) {
        for (const [key, value] of Object.entries(DEFAULTS)) {
          if (Object.prototype.hasOwnProperty.call(saved, key) && typeof saved[key] === typeof value) {
            state[key] = typeof value === 'string' ? saved[key].slice(0, 3500) : saved[key];
          }
        }
        state.maxStep = clamp(state.maxStep, 1, 5, 1);
        state.currentStep = clamp(state.currentStep, 1, state.maxStep, 1);
      }
    } catch (_error) { /* Local storage is optional; an invalid record should not break the lab. */ }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (_error) { showStatus('Nie udało się zapisać danych w przeglądarce. Możesz nadal pobrać kartę na końcu.', true); }
  }

  function showStatus(message, isError = false) {
    const node = $('#status-banner');
    node.textContent = message;
    node.classList.toggle('error', isError);
    node.hidden = false;
  }

  function clearStatus() { $('#status-banner').hidden = true; }

  function allTasks() {
    return [...new Set(state.tasks.split(/\r?\n/).map(line => line.trim()).filter(Boolean))];
  }

  function getTasks() {
    return allTasks().slice(0, 30);
  }

  function stateFromInputs() {
    for (const [key, id] of Object.entries(INPUTS)) {
      const input = document.getElementById(id);
      if (input) state[key] = input.type === 'checkbox' ? input.checked : input.value;
    }
  }

  function inputsFromState() {
    for (const [key, id] of Object.entries(INPUTS)) {
      const input = document.getElementById(id);
      if (input) {
        if (input.type === 'checkbox') input.checked = Boolean(state[key]);
        else input.value = state[key];
      }
    }
  }

  function setStage(stage) {
    const target = clamp(stage, 1, state.maxStep, 1);
    state.currentStep = target;
    $$('.stage').forEach(node => { node.hidden = Number(node.dataset.stage) !== target; });
    $$('[data-go]').forEach(button => {
      const step = Number(button.dataset.go);
      button.disabled = step > state.maxStep;
      button.classList.toggle('active', step === target);
      if (step === target) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    $('#progress-value').textContent = target + '/5';
    $('#progress-bar').style.width = (target * 20) + '%';
    clearStatus();
    render();
    saveState();
    // Keep navigation accessible for keyboard users.
    const heading = document.getElementById('heading-' + target);
    if (heading) { heading.setAttribute('tabindex', '-1'); heading.focus({preventScroll: true}); }
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  function forward(from) {
    stateFromInputs();
    if (from === 1) {
      if (!getTasks().length) { showStatus('Wpisz przynajmniej jedno zadanie albo użyj przykładu.', true); $('#tasks').focus(); return; }
      if (allTasks().length > 30) { showStatus('Wpisano więcej niż 30 spraw. Zostaw maksymalnie 30 różnych pozycji, żeby żadna nie została pominięta.', true); $('#tasks').focus(); return; }
      const minutes = clamp(state.minutes, 10, 480, null);
      if (minutes === null) { showStatus('Wpisz realistyczny czas: od 10 do 480 minut.', true); $('#minutes').focus(); return; }
    }
    if (from === 2 && !getTasks().includes(state.priority)) {
      showStatus('Wybierz jedną sprawę z listy, zanim przejdziesz dalej.', true); return;
    }
    if (from === 3 && clamp(state.estimate, 5, 1440, null) === null) {
      showStatus('Szacowany czas zadania powinien wynosić od 5 do 1440 minut.', true); $('#estimate').focus(); return;
    }
    if (from === 4 && !clean(state.firstStep)) {
      showStatus('Zapisz konkretny pierwszy ruch — coś, co można zrobić w około 90 sekund.', true); $('#first-step').focus(); return;
    }
    state.maxStep = Math.max(state.maxStep, from + 1);
    setStage(Math.min(from + 1, 5));
  }

  function render() {
    const tasks = getTasks();
    const taskCount = allTasks().length;
    $('#task-limit').textContent = taskCount + ' z maksymalnie 30 różnych spraw.' +
      (taskCount > 30 ? ' Usuń ' + (taskCount - 30) + ' pozycji, aby kontynuować.' : ' Jedna sprawa w jednej linii.');
    $('#task-limit').classList.toggle('limit-warning', taskCount > 30);
    $('#task-count').textContent = String(tasks.length);
    $('#available-minutes').textContent = clamp(state.minutes, 10, 480, 90) + ' min';
    $('#energy-label').textContent = state.energy.charAt(0).toUpperCase() + state.energy.slice(1);
    renderPriority(tasks);
    renderPlan();
    renderFinal();
    renderReadiness();
    $('#before-value').textContent = state.clarityBefore ? state.clarityBefore + '/5' : 'Nie oceniono';
    $('#before-summary').textContent = state.clarityBefore ? state.clarityBefore + '/5' : 'Nie oceniono';
    $('#after-value').textContent = state.clarityAfter ? state.clarityAfter + '/5' : 'Nie oceniono';
  }

  function renderPriority(tasks) {
    const target = $('#priority-list');
    target.replaceChildren();
    tasks.forEach((task, index) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'priority-option';
      button.setAttribute('aria-pressed', String(state.priority === task));
      const circle = document.createElement('span');
      circle.className = 'option-index';
      circle.textContent = String(index + 1).padStart(2, '0');
      const label = document.createElement('span');
      label.textContent = task;
      button.append(circle, label);
      if (task === state.priority) button.classList.add('selected');
      button.addEventListener('click', () => {
        state.priority = task;
        saveState();
        render();
        // Selecting a priority recreates the option buttons; restore keyboard focus.
        const replacement = $('#priority-list').children[index];
        if (replacement) replacement.focus({preventScroll: true});
      });
      target.appendChild(button);
    });
    const postponed = tasks.filter(task => task !== state.priority);
    $('#priority-message').textContent = state.priority
      ? 'Wybrany priorytet: ' + state.priority + '. Pozostałe ' + postponed.length + ' sprawy odkładasz do osobnego przeglądu. Nie oznacza to, że przestają być ważne.'
      : 'Wybierz jedną sprawę, aby zobaczyć swoją decyzję.';
  }

  function renderPlan() {
    $('#operator-priority').textContent = state.priority || 'Wybierz najpierw priorytet';
    const minutes = clamp(state.minutes, 10, 480, 90);
    const estimate = clamp(state.estimate, 5, 1440, 60);
    const buffer = Math.max(2, Math.round(minutes * 0.2));
    const focused = minutes - buffer;
    $('#plan-total').textContent = minutes + ' min';
    $('#plan-buffer').textContent = buffer + ' min';
    $('#plan-work').textContent = focused + ' min';
    let message = estimate > focused
      ? 'To zadanie może wymagać około ' + estimate + ' min. W dostępnym bloku zmieści się tylko fragment. Zapisz wykonalny etap, zamiast obiecywać sobie całość.'
      : 'Wstępnie zadanie mieści się w bloku. Potwierdź szacunek i zostaw ' + buffer + ' min bufora na nieprzewidziane sprawy.';
    if (state.energy === 'niska') message += ' Przy niskiej energii wybierz krótszy odcinek i zaplanuj przerwę.';
    if (clean(state.definition)) message += ' Kryterium ukończenia: ' + clean(state.definition) + '.';
    $('#plan-suggestion').textContent = message;
  }

  function makeFinalMarkdown() {
    const tasks = getTasks();
    const other = tasks.filter(item => item !== state.priority);
    const minutes = clamp(state.minutes, 10, 480, 90);
    const buffer = Math.max(2, Math.round(minutes * 0.2));
    const lines = [
      '# Mój eksperyment produktywności — 7 dni', '',
      '## Punkt wyjścia',
      '- Wybrany problem: ' + (state.aiProblem || 'Nie wybrano'),
      '- Liczba spisanych spraw: ' + tasks.length,
      '- Dostępny czas: ' + minutes + ' min (bufor ' + buffer + ' min)',
      '- Energia: ' + state.energy,
      '- Główna przeszkoda: ' + state.obstacle, '',
      '## Moja decyzja',
      '- Priorytet: ' + (state.priority || 'Nie wybrano'),
      '- Świadomie odkładam: ' + (other.join('; ') || 'Brak'),
      '- Wystarczająco dobry rezultat: ' + (state.definition || 'Do ustalenia'), '',
      '## Pierwszy krok',
      '- Fakt: ' + (state.fact || 'Nie wpisano'),
      '- Interpretacja do sprawdzenia: ' + (state.interpretation || 'Nie wpisano'),
      '- Krok na 90 sekund: ' + (state.firstStep || 'Nie wpisano'),
      '- Krok faktycznie wykonany podczas ćwiczenia: ' + (state.stepDone ? 'TAK' : 'NIE / nie zaznaczono'), '',
      '## Eksperyment 7 dni',
      '- Kiedy wrócę do zadania: ' + (state.startWhen || 'Do ustalenia'),
      '- Jeśli: ' + (state.ifBarrier || 'Do ustalenia'),
      '- To: ' + (state.thenAction || 'Do ustalenia'),
      '- Miernik: ' + (state.measure || 'Do ustalenia'), '',
      '## Subiektywna samoocena jasności priorytetu',
      '- Przed: ' + (state.clarityBefore ? state.clarityBefore + '/5' : 'Nie oceniono'),
      '- Teraz: ' + (state.clarityAfter ? state.clarityAfter + '/5' : 'Nie oceniono'), '',
      'Ważne: oceny nie są klinicznym ani naukowym pomiarem. AI jest wsparciem, nie podejmuje decyzji za mnie.'
    ];
    return lines.join('\n');
  }

  function renderReadiness() {
    const required = [
      ['termin powrotu do zadania', state.startWhen],
      ['sytuacja „jeśli”', state.ifBarrier],
      ['działanie „to”', state.thenAction],
      ['miernik efektu', state.measure]
    ];
    const missing = required.filter(([, value]) => !clean(value)).map(([label]) => label);
    const indicator = $('#plan-readiness');
    indicator.classList.toggle('is-ready', missing.length === 0);
    indicator.textContent = missing.length
      ? 'To jeszcze szkic planu. Uzupełnij: ' + missing.join(', ') + '. Możesz pobrać go już teraz i dokończyć później.'
      : 'Plan gotowy do przetestowania: zawiera moment działania, przeszkodę, reakcję i miernik na 7 dni.';
    $('#download-button').textContent = missing.length ? 'Pobierz szkic planu .txt' : 'Pobierz gotowy plan .txt';
  }

  function renderFinal() {
    const entries = [
      ['Priorytet', state.priority || 'Nie wybrano'],
      ['Mój pierwszy krok', state.firstStep || 'Jeszcze nie zapisano'],
      ['Wykonany podczas warsztatu?', state.stepDone ? 'Tak' : 'Nie / nie zaznaczono'],
      ['Kiedy wracam?', state.startWhen || 'Do ustalenia'],
      ['Plan awaryjny', 'Jeśli ' + (state.ifBarrier || '...') + ', to ' + (state.thenAction || '...')],
      ['Po 7 dniach sprawdzę', state.measure || 'Do ustalenia']
    ];
    const root = $('#final-card');
    root.replaceChildren();
    entries.forEach(([title, value]) => {
      const row = document.createElement('div');
      row.className = 'final-row';
      const label = document.createElement('span');
      label.textContent = title;
      const body = document.createElement('strong');
      body.textContent = value;
      row.append(label, body);
      root.appendChild(row);
    });
  }

  function rolePrompt(role) {
    const common = 'Moja sytuacja (bez danych poufnych):\nZadania: ' + getTasks().join('; ') +
      '\nDostępny czas: ' + state.minutes + ' min. Energia: ' + state.energy + '. Przeszkoda: ' + state.obstacle + '.\n';
    if (role === 'strateg') return common + '\nDziałaj jako STRATEG. Pomóż ocenić ważność, pilność i konsekwencje odłożenia spraw. Wybrany przeze mnie priorytet: ' +
      (state.priority || 'jeszcze nie wybrałem/am') + '. Nie decyduj za mnie. Wskaż nieznane założenia, max 3 alternatywy i jedno pytanie, na które powinienem/powinnam odpowiedzieć.';
    if (role === 'operator') return common + '\nDziałaj jako OPERATOR. Mój priorytet: ' + state.priority +
      '. Szacuję czas na ' + state.estimate + ' min. Kryterium wystarczającego efektu: ' + (state.definition || 'do ustalenia') +
      '. Zaproponuj wykonalny blok pracy z 20% buforem; jeśli zadanie jest za duże, wybierz zaledwie pierwszy etap. Nie dopisuj fikcyjnych terminów. Daj jeden wariant awaryjny.';
    return common + '\nDziałaj jako TRENER MENTALNY w sensie edukacyjnego partnera, bez diagnozowania ani udzielania terapii. Fakt: ' +
      state.fact + '. Moja interpretacja: ' + state.interpretation + '. Chcę rozpocząć: ' + state.priority +
      '. Pierwszy krok: ' + state.firstStep +
      '. Pomóż oddzielić fakt od myśli, zbadać jedną możliwą przeszkodę i ułożyć plan jeśli–to. Zadawaj jedno pytanie naraz. Decyzje zostaw mnie.';
  }

  async function copyText(text, success) {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('clipboard unavailable');
      await navigator.clipboard.writeText(text);
      showStatus(success);
    } catch (_error) {
      window.prompt('Zaznacz i skopiuj ten tekst:', text);
    }
  }

  function downloadCard(format = 'txt') {
    stateFromInputs();
    saveState();
    const markdown = makeFinalMarkdown();
    const isMarkdown = format === 'md';
    const fileText = isMarkdown ? markdown : markdown.replace(/^#{1,2} /gm, '');
    const fileType = isMarkdown ? 'text/markdown;charset=utf-8' : 'text/plain;charset=utf-8';
    const file = new Blob([fileText], {type: fileType});
    const url = URL.createObjectURL(file);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'moj-plan-produktywnosci-2027.' + (isMarkdown ? 'md' : 'txt');
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showStatus('Karta została przygotowana do pobrania. Zostaje na Twoim urządzeniu.');
  }

  function resetTimer() {
    clearInterval(timerInterval);
    timerInterval = null;
    timerDeadline = null;
    timerRemaining = 90;
    updateTimer();
  }

  function updateTimer() {
    const min = String(Math.floor(timerRemaining / 60)).padStart(2, '0');
    const sec = String(timerRemaining % 60).padStart(2, '0');
    $('#timer-display').textContent = min + ':' + sec;
    $('#timer-toggle').textContent = timerInterval ? 'Pauza' : (timerRemaining === 90 ? 'Start 90 sekund' : 'Wznów');
  }

  function toggleTimer() {
    if (timerInterval) {
      timerRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
      clearInterval(timerInterval);
      timerInterval = null;
      updateTimer();
      return;
    }
    if (timerRemaining <= 0) timerRemaining = 90;
    timerDeadline = Date.now() + timerRemaining * 1000;
    timerInterval = setInterval(() => {
      timerRemaining = Math.max(0, Math.ceil((timerDeadline - Date.now()) / 1000));
      if (timerRemaining === 0) {
        clearInterval(timerInterval);
        timerInterval = null;
        showStatus('90 sekund minęło. Zaznacz wykonanie tylko wtedy, gdy krok faktycznie został zrobiony.');
      }
      updateTimer();
    }, 250);
    updateTimer();
  }

  function bind() {
    for (const [key, id] of Object.entries(INPUTS)) {
      const input = document.getElementById(id);
      if (!input) continue;
      input.addEventListener(input.type === 'checkbox' || input.tagName === 'SELECT' ? 'change' : 'input', () => {
        state[key] = input.type === 'checkbox' ? input.checked : input.value;
        if (key === 'tasks' && state.priority && !getTasks().includes(state.priority)) {
          state.priority = '';
          state.maxStep = 1;
        }
        saveState();
        render();
      });
    }
    $$('[data-go]').forEach(button => button.addEventListener('click', () => setStage(Number(button.dataset.go))));
    $$('[data-next]').forEach(button => button.addEventListener('click', () => forward(Number(button.dataset.next))));
    $$('[data-back]').forEach(button => button.addEventListener('click', () => setStage(Number(button.dataset.back) - 1)));
    $$('[data-copy-role]').forEach(button => button.addEventListener('click', () => {
      stateFromInputs();
      copyText(rolePrompt(button.dataset.copyRole), 'Prompt skopiowany. Przeczytaj go i usuń dane prywatne przed wklejeniem do zewnętrznego AI.');
    }));
    $('#demo-button').addEventListener('click', () => {
      if (clean(state.tasks) && !window.confirm('Zastąpić dotychczasowe zadania przykładem?')) return;
      state.tasks = [
        'Przygotować trzy slajdy do prezentacji', 'Odpisać na zaległe wiadomości',
        'Umówić spotkanie z klientem', 'Przejrzeć domowe rachunki',
        'Zrobić zakupy', 'Przygotować plan następnego tygodnia',
        'Dokończyć ważną ofertę', 'Posprzątać pulpit komputera'
      ].join('\n');
      state.priority = '';
      state.maxStep = 1;
      inputsFromState();
      saveState();
      render();
      showStatus('Załadowano bezpieczny przykład. Możesz go edytować.');
    });
    $('#clear-button').addEventListener('click', () => {
      if (!window.confirm('Usunąć wszystkie notatki tego laboratorium z tej przeglądarki?')) return;
      try { localStorage.removeItem(STORAGE_KEY); } catch (_error) {}
      state = {...DEFAULTS};
      inputsFromState();
      resetTimer();
      setStage(1);
      showStatus('Wyczyszczono notatki laboratorium na tym urządzeniu.');
    });
    $('#timer-toggle').addEventListener('click', toggleTimer);
    $('#timer-reset').addEventListener('click', resetTimer);
    $('#download-button').addEventListener('click', () => downloadCard('txt'));
    $('#download-markdown-button').addEventListener('click', () => downloadCard('md'));
    $('#copy-summary-button').addEventListener('click', () => {
      stateFromInputs();
      copyText(makeFinalMarkdown(), 'Podsumowanie skopiowane.');
    });
  }

  loadState();
  inputsFromState();
  bind();
  resetTimer();
  setStage(state.currentStep);
})();
