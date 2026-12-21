(() => {
  const $ = (selector, root = document) => root.querySelector(selector);
  const editor = $('#content-editor');
  let working = null;
  let original = null;
  let storage = 'unknown';
  let dirty = false;
  let contentStale = false;
  let defaultVersion = 1;

  const labels = {
    brand:'Nazwa warsztatu', hero:'Ekran startowy', eyebrow:'Nadtytuł', title:'Tytuł', subtitle:'Podtytuł', duration:'Czas trwania', poll:'Głosowanie grupy', options:'Odpowiedzi do głosowania', voteButton:'Tekst przycisku głosowania', votedMessage:'Komunikat po oddaniu głosu', closedMessage:'Komunikat, gdy głosowanie jest niedostępne',
    toolbox:'Narzędziownik', groups:'Kategorie narzędzi', tools:'Narzędzia', fields:'Pola do uzupełnienia', summary:'Krótki opis narzędzia', when:'Kiedy użyć', steps:'Instrukcja krok po kroku', example:'Przykład', privacyNote:'Informacja o prywatności', newEntryTitle:'Nagłówek nowego wpisu', entryTitleLabel:'Etykieta tytułu wpisu', entryTitlePlaceholder:'Przykładowy tytuł', saveButton:'Przycisk zapisu', updateButton:'Przycisk aktualizacji', cancelButton:'Przycisk anulowania', savedTitle:'Nagłówek zapisanych wpisów', filterLabel:'Etykieta filtra', allFilter:'Opcja: wszystkie wpisy', emptyMessage:'Komunikat przy pustej liście', editButton:'Przycisk edycji', deleteButton:'Przycisk usuwania', deleteConfirm:'Potwierdzenie usuwania',
    insight:'Dane i kontekst', text:'Treść', live:'Aukcja uwagi', intro:'Wprowadzenie', fixedTitle:'Tytuł sekcji', fixedOptions:'Stałe zobowiązania',
    desiredTitle:'Plansza: wybór', currentTitle:'Plansza: typowy tydzień', categories:'Kategorie uwagi', label:'Nazwa kategorii', hint:'Opis kategorii',
    devilTitle:'Adwokat diabła', devilIntro:'Opis ćwiczenia', delegationLabel:'Etykieta pola: ograniczę lub deleguję', actionLabel:'Etykieta pola: pierwszy krok', timerTitle:'Tytuł timera', privacyNote:'Informacja o prywatności',
    exercises:'Testowanie planu', items:'Ćwiczenia', summary:'Krótki opis', instruction:'Instrukcja', prompt:'Prompt do skopiowania', question:'Pytanie po ćwiczeniu',
    delegation:'Delegowanie zadania', personal:'Sztab AI do spraw prywatnych', business:'Zespół AI do biznesu', description:'Opis', firstTask:'Pierwsze zadanie',
    checkTitle:'Co sprawdza człowiek', checkItems:'Lista kontrolna', finale:'Zamknięcie warsztatu', close:'Tekst końcowy', sentence:'Zdanie podsumowujące',
    delegateLabel:'Etykieta: zadanie dla AI', verifyLabel:'Etykieta: co sprawdzam', timeLabel:'Etykieta: na co przeznaczę czas'
  };
  const nice = key => labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, s => s.toUpperCase());
  const clone = value => JSON.parse(JSON.stringify(value));
  const setStatus = (message, kind = '') => { const node = $('#admin-status'); node.textContent = message; node.className = `status-banner ${kind}`; };
  const setDirty = value => { dirty = value; $('#dirty-label').textContent = dirty ? 'Niezapisane zmiany' : 'Treść aktualna'; $('#save-content').disabled = contentStale || !dirty; };

  function renderValue(value, path, key, parent) {
    if (key === 'id' || key === 'contentVersion') return '';
    if (Array.isArray(value)) {
      if (value.length && typeof value[0] === 'object' && value[0] !== null) {
        return `<div class="editor-field"><label>${escapeHtml(nice(key))}</label>${value.map((item, index) => `<details class="editor-item" ${index === 0 ? 'open' : ''}><summary>${escapeHtml(nice(item.title || item.label || item.id || `Element ${index + 1}`))}</summary><div class="editor-fields">${Object.entries(item).map(([childKey, childValue]) => renderValue(childValue, [...path, index, childKey], childKey, item)).join('')}</div></details>`).join('')}</div>`;
      }
      return `<div class="editor-field"><label for="field-${escapeHtml(path.join('-'))}">${escapeHtml(nice(key))}</label><textarea id="field-${escapeHtml(path.join('-'))}" data-path="${escapeHtml(JSON.stringify(path))}" data-kind="string-list" rows="${Math.min(8, Math.max(3, value.length))}">${escapeHtml(value.join('\n'))}</textarea><small>Jeden element w osobnym wierszu. Zostaw pusty wiersz, aby go usunąć.</small></div>`;
    }
    if (value && typeof value === 'object') {
      return `<details class="editor-item" open><summary>${escapeHtml(nice(key))}</summary><div class="editor-fields">${Object.entries(value).map(([childKey, childValue]) => renderValue(childValue, [...path, childKey], childKey, value)).join('')}</div></details>`;
    }
    return `<div class="editor-field"><label for="field-${escapeHtml(path.join('-'))}">${escapeHtml(nice(key))}</label><textarea id="field-${escapeHtml(path.join('-'))}" data-path="${escapeHtml(JSON.stringify(path))}" data-kind="text" rows="${String(value).length > 180 ? 6 : 2}">${escapeHtml(value)}</textarea></div>`;
  }

  function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char])); }
  function renderEditor() {
    editor.innerHTML = Object.entries(working).filter(([key]) => key !== 'contentVersion').map(([key, value]) => `<details class="editor-group" open><summary>${escapeHtml(nice(key))}</summary><div class="editor-fields">${renderValue(value, [key], key, working)}</div></details>`).join('');
  }
  function setAtPath(path, value) { let node = working; for (const key of path.slice(0,-1)) node = node[key]; node[path.at(-1)] = value; }

  async function api(url, options = {}) {
    const response = await fetch(url, {cache:'no-store', ...options, headers:{'Content-Type':'application/json', ...(options.headers || {})}});
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.message || `Błąd ${response.status}`);
    return payload;
  }
  function showEditor(content, mode, meta = {}) {
    original = clone(content); working = clone(content); storage = mode;
    contentStale = Boolean(meta.stale);
    defaultVersion = Number(meta.defaultVersion || content.contentVersion || defaultVersion);
    renderEditor();
    $('#editor-panel').hidden = false; $('#login-panel').hidden = true; $('#logout').hidden = false;
    const label = mode === 'redis' ? 'Upstash' : mode === 'local' ? 'zapis lokalny' : 'brak trwałego magazynu';
    const versionLabel = ' · treść v' + Number(meta.savedVersion ?? content.contentVersion ?? defaultVersion) + ' / repo v' + defaultVersion;
    $('#storage-label').textContent = label + versionLabel;
    if (contentStale) {
      setStatus('W bazie jest starsza wersja treści. Uczestnicy widzą już aktualną wersję z repozytorium, a starszy zapis pozostaje zachowany. Najpierw pobierz kopię JSON, potem wybierz „Przywróć treść początkową” i zapisz nową wersję. Własne zmiany odtwórz z kopii.', 'warn');
    } else if (mode === 'none') {
      setStatus('Panel jest dostępny, ale hosting nie ma trwałego magazynu. Przed zapisem podłącz Upstash przez zmienne KV_REST_API_URL i KV_REST_API_TOKEN.', 'warn');
    } else {
      setStatus('Treść jest zgodna z wersją repozytorium. Możesz edytować teksty, instrukcje i prompty.', 'ok');
    }
    loadAsk();
    setDirty(false);
  }
  async function loadAsk() {
    const box = $('#ask-toggle'), info = $('#ask-info');
    try {
      const state = await api('/api/admin/ask');
      box.checked = state.enabled; box.disabled = !state.configured;
      info.textContent = state.configured
        ? 'Dzisiaj pytań: ' + state.today + ' / ' + state.dailyLimit + (state.persistent ? '' : ' · bez Redis przełącznik działa tylko do restartu serwera')
        : 'Brak zmiennej N8N_ASK_WEBHOOK_URL. Czat jest wyłączony, dopóki nie podłączysz n8n.';
    } catch (error) { info.textContent = error.message; }
  }
  async function init() {
    try {
      const status = await api('/api/admin/status');
      if (!status.enabled) { setStatus('Panel wymaga ustawienia ADMIN_PASSWORD oraz SESSION_SECRET w zmiennych środowiskowych.', 'warn'); return; }
      if (status.admin) { const payload = await api('/api/admin/content'); showEditor(payload.content, payload.storage, payload); }
      else $('#login-panel').hidden = false;
    } catch (error) { setStatus(error.message, 'error'); }
  }

  $('#login-form').addEventListener('submit', async event => {
    event.preventDefault(); $('#login-error').textContent = '';
    try {
      await api('/api/admin/login', {method:'POST', body:JSON.stringify({password:$('#admin-password').value})});
      const payload = await api('/api/admin/content'); showEditor(payload.content, payload.storage, payload);
    } catch (error) { $('#login-error').textContent = error.message; }
  });
  editor.addEventListener('input', event => {
    const field = event.target.closest('[data-path]'); if (!field) return;
    const path = JSON.parse(field.dataset.path);
    const value = field.dataset.kind === 'string-list' ? field.value.split(/\r?\n/).map(item => item.trim()).filter(Boolean) : field.value;
    setAtPath(path, value); field.closest('.editor-field').classList.add('changed'); setDirty(true);
  });
  $('#save-content').addEventListener('click', async () => {
    const button = $('#save-content'); button.disabled = true;
    try {
      const payload = await api('/api/admin/content', {method:'PUT', body:JSON.stringify({content:working})});
      showEditor(payload.content, payload.storage, payload); setStatus('Zmiany zapisane. Publiczny warsztat korzysta już z nowej treści.', 'ok');
    } catch (error) { setStatus(error.message, 'error'); }
    finally { button.disabled = contentStale || !dirty; }
  });
  $('#ask-toggle').addEventListener('change', async event => {
    const wanted = event.target.checked;
    try { await api('/api/admin/ask', {method:'PUT', body:JSON.stringify({enabled:wanted})}); setStatus(wanted ? 'Czat włączony. Uczestnicy mogą zadawać pytania.' : 'Czat wyłączony.', 'ok'); }
    catch (error) { event.target.checked = !wanted; setStatus(error.message, 'error'); }
    loadAsk();
  });
  $('#reset-poll').addEventListener('click', async () => {
    if (!confirm('Wyzerować wszystkie głosy? Tego działania nie można cofnąć.')) return;
    try { await api('/api/admin/poll/reset', {method:'POST'}); setStatus('Głosy wyzerowane. Można rozpocząć nową rundę.', 'ok'); }
    catch (error) { setStatus(error.message, 'error'); }
  });
  $('#reset-defaults').addEventListener('click', async () => {
    if (!confirm('Wczytać treść początkową? Bieżące niezapisane zmiany zostaną zastąpione.')) return;
    try { const response = await fetch('/content/default.json', {cache:'no-store'}); if (!response.ok) throw new Error('Nie udało się wczytać treści początkowej.'); working = await response.json(); contentStale = false; defaultVersion = Number(working.contentVersion || defaultVersion); renderEditor(); setDirty(true); }
    catch (error) { setStatus(error.message, 'error'); }
  });
  $('#export-content').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(working, null, 2)], {type:'application/json;charset=utf-8'});
    const link = document.createElement('a'); link.href = URL.createObjectURL(blob); link.download = 'navi-warsztat-tresc.json'; link.click(); setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  });
  $('#import-content').addEventListener('click', () => $('#import-file').click());
  $('#import-file').addEventListener('change', async event => {
    const file = event.target.files?.[0]; if (!file) return;
    try { const imported = JSON.parse(await file.text()); working = imported.content || imported; contentStale = Number(working.contentVersion || 0) < defaultVersion; renderEditor(); setDirty(true); setStatus(contentStale ? 'Wczytana kopia jest starsza od repozytorium. Przywróć aktualną treść początkową lub ręcznie przenieś potrzebne zmiany.' : 'Wczytano kopię roboczą. Zapisz ją, aby opublikować zmiany.', contentStale ? 'warn' : 'ok'); }
    catch (_) { setStatus('Plik nie zawiera prawidłowego JSON.', 'error'); }
    event.target.value = '';
  });
  $('#logout').addEventListener('click', async () => { try { await api('/api/admin/logout', {method:'POST'}); location.reload(); } catch (error) { setStatus(error.message, 'error'); } });
  window.addEventListener('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
  init();
})();
