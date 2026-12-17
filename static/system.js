(() => {
  'use strict';
  const KEY = 'navi-productivity-system-2027-v1';
  const DEFAULTS = {
    goal:'', problem:'', evidence:'',
    area1:'Praca',area2:'Dom',area3:'Rozwój i odpoczynek',
    hub:'', hubRule:'',
    morning:'',evening:'',weekly:'',
    resetNeed:'',resetDone:false,restRule:'',
    asIs:'',toBe:'',bottleneck:'',humanCheck:'',
    aiLevel:'manual',assistant:'',actionPlace:'',handoff:'',
    partnerMode:'none',partnerCadence:'manual',
    firstAction:'',when:'',ifBarrier:'',thenAction:'',weekCheck:'',
    step:1, maxStep:1
  };
  const IDS = {
    goal:'goal',problem:'problem',evidence:'evidence',
    area1:'area1',area2:'area2',area3:'area3',hub:'hub',hubRule:'hub-rule',
    morning:'morning',evening:'evening',weekly:'weekly',
    resetNeed:'reset-need',restRule:'rest-rule',
    asIs:'as-is',toBe:'to-be',bottleneck:'bottleneck',humanCheck:'human-check',
    assistant:'assistant',actionPlace:'action-place',handoff:'handoff',
    partnerCadence:'partner-cadence',
    firstAction:'first-action',when:'when',ifBarrier:'if',thenAction:'then',weekCheck:'week-check'
  };
  const MAX_CHARS = {goal:500,problem:500,evidence:280,area1:70,area2:70,area3:70,hub:100,hubRule:250,
    morning:260,evening:260,weekly:260,resetNeed:100,restRule:220,asIs:600,toBe:600,bottleneck:250,humanCheck:250,
    assistant:100,actionPlace:100,handoff:350,partnerMode:30,partnerCadence:30,firstAction:280,when:200,ifBarrier:230,thenAction:230,weekCheck:280};
  const MODES = {
    manual:'Ręczne przekazanie wyniku: najprostszy i najbezpieczniejszy start. Asystent przygotowuje propozycję, Ty ją sprawdzasz, a następnie zapisujesz w wybranym miejscu.',
    connector:'Konektor to dostęp tylko do obsługiwanych danych lub działań, zależnie od planu i uprawnień. Najpierw sprawdź możliwość odczytu, zapisu i zakres udostępnianych informacji.',
    automation:'Automatyzacja wymaga wcześniej zbudowanego i przetestowanego procesu: wyzwalacz → warunek → krok AI → kontrola człowieka → zapis/log błędów. Nie uruchamia się od samego zaznaczenia opcji.'
  };
  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const clampStep = value => Number.isInteger(value) && value >= 1 && value <= 6 ? value : 1;
  const trimmed = value => String(value || '').trim();
  let state = {...DEFAULTS};
  let saveWarningShown = false;
  let resetDeadline = null;
  let resetInterval = null;
  let resetRemaining = 60;

  function readSaved() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || '{}');
      if (!saved || Array.isArray(saved) || typeof saved !== 'object') return;
      for (const [key,value] of Object.entries(DEFAULTS)) {
        if (!Object.prototype.hasOwnProperty.call(saved,key) || typeof saved[key] !== typeof value) continue;
        state[key] = typeof value === 'string' ? saved[key].slice(0, MAX_CHARS[key] || 100) : saved[key];
      }
      state.step = clampStep(state.step);
      state.maxStep = clampStep(state.maxStep);
      state.step = Math.min(state.step,state.maxStep);
      if (!Object.prototype.hasOwnProperty.call(MODES,state.aiLevel)) state.aiLevel = 'manual';
      if (!['none','chat','dot'].includes(state.partnerMode)) state.partnerMode = 'none';
      if (!['manual','weekly','daily'].includes(state.partnerCadence)) state.partnerCadence = 'manual';
    } catch (_error) { /* invalid local data should not block the exercise */ }
  }

  function persist() {
    try {
      localStorage.setItem(KEY,JSON.stringify(state));
    } catch (_error) {
      if (!saveWarningShown) {
        show('Nie można zapisywać notatek w tej przeglądarce. Możesz nadal wykonać ćwiczenie i pobrać kartę na koniec.',true);
        saveWarningShown = true;
      }
    }
  }

  function show(message,error=false) {
    const node = $('#feedback');
    node.textContent = message;
    node.classList.toggle('error',error);
    node.hidden = false;
  }
  function clearMessage() { $('#feedback').hidden=true; }

  function pull() {
    for (const [key,id] of Object.entries(IDS)) {
      const node = document.getElementById(id);
      if (node) state[key] = node.value;
    }
    const selected = $('input[name="ai-level"]:checked');
    if (selected) state.aiLevel = selected.value;
    const partner = $('input[name="partner-mode"]:checked');
    if (partner) state.partnerMode = partner.value;
    state.resetDone = $('#reset-done').checked;
  }

  function populate() {
    for (const [key,id] of Object.entries(IDS)) {
      const node = document.getElementById(id);
      if (!node) continue;
      node.value = state[key];
    }
    const chosen = $$('input[name="ai-level"]').find(radio => radio.value === state.aiLevel);
    if (chosen) chosen.checked = true;
    const partnerChosen = Array.from(document.querySelectorAll('input[name="partner-mode"]')).find(radio => radio.value === state.partnerMode);
    if (partnerChosen) partnerChosen.checked = true;
    $('#reset-done').checked = Boolean(state.resetDone);
  }

  function validate(stage) {
    const rules = {
      1:[['goal','Napisz, co chcesz osiągnąć.'],['problem','Nazwij konkretny problem.']],
      2:[['area1','Nazwij pierwszy obszar.'],['area2','Nazwij drugi obszar.'],['area3','Nazwij trzeci obszar.'],['hub','Wybierz jedno centrum informacji.']],
      3:[['morning','Zapisz prostą zasadę na rano.'],['evening','Zapisz zasadę na zakończenie dnia.'],['weekly','Ustal przegląd tygodniowy.']],
      4:[['asIs','Opisz, jak wygląda proces obecnie.'],['toBe','Opisz docelowy, prostszy proces.'],['humanCheck','Zapisz, co zawsze sprawdza człowiek.']],
      5:[['actionPlace','Wybierz miejsce, do którego trafi rezultat.'],['handoff','Opisz, jak realnie przeniesiesz lub zapiszesz wynik.']],
      6:[['firstAction','Zapisz jeden pierwszy krok.'],['when','Określ, kiedy go wykonasz.'],['ifBarrier','Zapisz przeszkodę.'],['thenAction','Ustal reakcję na przeszkodę.'],['weekCheck','Wpisz, co sprawdzisz po 7 dniach.']]
    };
    for (const [key,error] of rules[stage]) {
      if (!trimmed(state[key])) return {key,error};
    }
    if (stage===2) {
      const normalized=[state.area1,state.area2,state.area3].map(x=>trimmed(x).toLocaleLowerCase('pl'));
      if (new Set(normalized).size!==3) return {key:'area3',error:'Trzy obszary muszą mieć różne nazwy.'};
    }
    return null;
  }

  function stageGo(next) {
    const to = clampStep(next);
    if (to>state.maxStep) return;
    state.step=to;
    if (to !== 3 && resetInterval) stopResetTimer();
    document.querySelectorAll('.stage').forEach(node => { node.hidden=Number(node.dataset.panel)!==to; });
    $$('[data-step]').forEach(button => {
      const current=Number(button.dataset.step);
      button.disabled=current>state.maxStep;
      button.classList.toggle('active',current===to);
      if (current===to)button.setAttribute('aria-current','step');
      else button.removeAttribute('aria-current');
    });
    $('#step-label').textContent='Etap '+to+' z 6';
    $('#progress-pct').textContent=Math.round(to/6*100)+'%';
    $('#progress-fill').style.width=(to/6*100)+'%';
    $('.progress-track').setAttribute('aria-valuenow',String(to));
    persist();
    clearMessage();
    refresh();
    const heading=document.getElementById('title-'+to);
    if (heading) {
      heading.setAttribute('tabindex','-1');
      heading.focus({preventScroll:true});
    }
    window.scrollTo({top:0,behavior:'instant'});
  }

  function advance(from) {
    pull();
    const issue=validate(from);
    if (issue) {
      show(issue.error,true);
      const node=document.getElementById(IDS[issue.key]||issue.key);
      if (node)node.focus({preventScroll:true});
      return;
    }
    state.maxStep=Math.max(state.maxStep,Math.min(from+1,6));
    stageGo(from+1);
  }

  function item(name,value) {
    const row=document.createElement('div');row.className='summary-row';
    const key=document.createElement('span');key.textContent=name;
    const body=document.createElement('strong');body.textContent=trimmed(value)||'Do uzupełnienia';
    row.append(key,body);
    return row;
  }

  const sectionRows = () => [
    ['01 · Cel i problem',[['Cel',state.goal],['Problem',state.problem],['Po czym poznam zmianę',state.evidence]]],
    ['02 · Środowisko',[['Obszary', [state.area1,state.area2,state.area3].filter(Boolean).join(' / ')],['Centrum informacji',state.hub],['Zasada porządkowania',state.hubRule||'Jedna skrzynka na nowe sprawy; przegląd co tydzień']]],
    ['03 · Codzienny rytuał',[['Rano',state.morning],['Wieczorem',state.evening],['Co tydzień',state.weekly],['Moja granica odpoczynku',state.restRule||'Nie określono (opcjonalne)'],['Reset 60 sekund',state.resetDone ? 'Wypróbowany i potwierdzony' : 'Nie potwierdzono'],['Po resecie potrzebuję',state.resetNeed||'Nie określono (opcjonalne)']]],
    ['04 · Mój usprawniony proces',[['Jak jest obecnie',state.asIs],['Jak ma być',state.toBe],['Wąskie gardło',state.bottleneck],['Kontrola człowieka',state.humanCheck]]],
    ['05 · AI i narzędzia',[['Poziom',state.aiLevel==='manual'?'Ręcznie':state.aiLevel==='connector'?'Konektor':'Automatyzacja'],['Asystent',state.assistant||'Jeszcze nie wybrano'],['Miejsce rezultatu',state.actionPlace],['Sposób przekazania wyniku',state.handoff],['Partner Postępu',state.partnerMode==='none'?'Nie włączam':state.partnerMode==='dot'?'DOT (konfiguracja oddzielnie)':'Rozmowa z AI'],['Oczekiwana częstotliwość',state.partnerMode==='none'?'Nie dotyczy':state.partnerCadence==='manual'?'Na moją prośbę':state.partnerCadence==='weekly'?'Raz w tygodniu':'Na koniec dnia pracy']]],
    ['06 · Mój eksperyment 7 dni',[['Pierwszy krok',state.firstAction],['Kiedy',state.when],['Jeśli',state.ifBarrier],['To',state.thenAction],['Miernik',state.weekCheck]]]
  ];

  function cardMarkdown() {
    const lines=['# Mój osobisty system produktywności 2027','',
      'To jest plan do przetestowania, nie gwarancja poprawy produktywności.'];
    for (const [heading,entries] of sectionRows()) {
      lines.push('', '## '+heading);
      for (const [name,value] of entries) lines.push('- '+name+': '+(trimmed(value)||'Do uzupełnienia'));
    }
    lines.push('', '## START TUTAJ — instrukcja dla asystentów', knowledgeInstruction(), '');
    if (state.partnerMode !== 'none') lines.push('## Partner Postępu — instrukcja do skopiowania', partnerInstruction(), '');
    lines.push('', '## Zasady działania','- Jedno centrum wiedzy; trzy główne obszary oraz jedna tymczasowa skrzynka wejściowa.',
      '- AI wspiera analizę, a człowiek sprawdza rezultaty i podejmuje decyzje.',
      '- Zapis/połączenie narzędzi wymaga rzeczywistej akcji i odpowiednich uprawnień.',
      '- Po siedmiu dniach sprawdź, co działa, i zmień tylko jeden element systemu.');
    return lines.join('\n');
  }

  function complete() {
    return [1,2,3,4,5,6].every(step=>validate(step)===null);
  }

  function refresh() {
    $('#preview-area-1').textContent='01 — '+(trimmed(state.area1)||'Obszar 1');
    $('#preview-area-2').textContent='02 — '+(trimmed(state.area2)||'Obszar 2');
    $('#preview-area-3').textContent='03 — '+(trimmed(state.area3)||'Obszar 3');
    $('#mode-explainer').textContent=MODES[state.aiLevel];
    $('#knowledge-preview').textContent='Centrum: '+(state.hub||'do wyboru')+
      ' · Obszary: '+[state.area1,state.area2,state.area3].map(x=>trimmed(x)||'do nazwania').join(' / ')+
      '. Sprawdzaj duplikaty, źródła, uprawnienia i potwierdzaj faktyczny zapis.';
    const partnerActive=state.partnerMode !== 'none';
    $('#partner-setup').hidden=!partnerActive;
    $('#partner-explainer').textContent=state.partnerMode==='dot'
      ? 'DOT może wspierać pracę między rozmowami i wykonywać zaplanowane przeglądy po skonfigurowaniu w ChatGPT. Skopiuj instrukcję, a harmonogram, dostęp do aplikacji i zgody ustaw oddzielnie. To nie jest automatyczne połączenie z Notion.'
      : 'Zwykła rozmowa to wariant bez konfiguracji agenta. Wróć do niej sam(a) wtedy, kiedy chcesz podsumować postępy; wybór częstotliwości poniżej jest tylko Twoją preferencją, nie tworzy przypomnienia.';
    $('#ready-state').textContent=complete()
      ? 'Karta zawiera wszystkie wymagane elementy. Teraz sprawdź system w praktyce przez 7 dni.'
      : 'To jeszcze szkic. Uzupełnij brakujące pola w poszczególnych etapach. Możesz pobrać kartę także przed ukończeniem.';
    $('#ready-state').classList.toggle('complete',complete());

    const root=$('#summary-content');
    root.replaceChildren();
    for (const [heading,rows] of sectionRows()) {
      const section=document.createElement('section');section.className='summary-section';
      const header=document.createElement('h4');header.textContent=heading;section.append(header);
      for (const [name,value] of rows)section.append(item(name,value));
      root.append(section);
    }
  }

  function download(format) {
    pull(); persist(); refresh();
    const markdown=cardMarkdown();
    const text=format==='md'?markdown:markdown.replace(/^#{1,2} /gm,'');
    const blob=new Blob([text],{type:format==='md'?'text/markdown;charset=utf-8':'text/plain;charset=utf-8'});
    const url=URL.createObjectURL(blob);const link=document.createElement('a');
    link.href=url;link.download='moj-system-produktywnosci-2027.'+format;
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
    show('Karta została przygotowana do pobrania na Twoje urządzenie.');
  }

  async function copyText(text,message) {
    try {
      if (!navigator.clipboard?.writeText)throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(text);
      show(message);
    } catch (_error) {window.prompt('Zaznacz i skopiuj tekst:',text);}
  }

  async function copyCard() {
    pull();persist();
    await copyText(cardMarkdown(),'Skopiowano kartę. Sprawdź informacje prywatne przed przekazaniem jej do innych aplikacji.');
  }

  function buildProcessPrompt() {
    return [
      'Jesteś konsultantem usprawniania prostych procesów, a nie sprzedawcą narzędzi AI.',
      'Pomóż mi ulepszyć JEDEN rzeczywisty proces. Nie zakładaj, że znam automatyzację ani że mam płatne integracje.',
      '',
      'Mój cel: '+(trimmed(state.goal)||'do ustalenia'),
      'Mój problem: '+(trimmed(state.problem)||'do ustalenia'),
      'AS-IS (dzisiaj): '+(trimmed(state.asIs)||'do ustalenia'),
      'TO-BE (moja propozycja): '+(trimmed(state.toBe)||'do ustalenia'),
      'Wąskie gardło: '+(trimmed(state.bottleneck)||'do ustalenia'),
      'Co sprawdza człowiek: '+(trimmed(state.humanCheck)||'do ustalenia'),
      '',
      '1. Wypisz możliwe kroki niepotrzebne i brakujące informacje.',
      '2. Zaproponuj trzy warianty: A) bez AI, B) z AI używanym ręcznie, C) z integracją/automatyzacją (tylko jako opcja).',
      '3. Porównaj potrzebne kompetencje, koszty utrzymania, ryzyka i wymagane uprawnienia bez wymyślania cen.',
      '4. Wskaż NAJPROSTSZY wariant do przetestowania w ciągu 7 dni i jak zmierzyć rezultat.',
      '5. Nie wykonuj akcji, nie wysyłaj wiadomości i nie zakładaj, że moje narzędzia są ze sobą połączone.'
    ].join('\\n');
  }

  function knowledgeInstruction() {
    return [
      'START TUTAJ — zasady korzystania z mojego centrum informacji.',
      'Główne miejsce wiedzy: '+(trimmed(state.hub)||'jeszcze nie wybrane')+'.',
      'Trzy obszary: 01 — '+trimmed(state.area1)+'; 02 — '+trimmed(state.area2)+'; 03 — '+trimmed(state.area3)+'.',
      'DO UPORZĄDKOWANIA: tymczasowe miejsce na nowe sprawy bez jasnej kategorii; przegląd co tydzień.',
      'Moja zasada porządkowania: '+(trimmed(state.hubRule)||'sprawdzaj informacje co tydzień')+'.',
      'Przed utworzeniem notatki sprawdź, czy podobna już istnieje. Nie mnoż kategorii.',
      'Rozdzielaj fakty, decyzje, pomysły i zadania. Zachowuj źródło oraz datę ustalenia.',
      'Nie nadpisuj ani nie usuwaj niczego bez mojego zatwierdzenia. Nie zapisuj haseł ani danych poufnych.',
      'Zapisz wyłącznie przez rzeczywiście podłączoną i uprawnioną integrację. Jeśli jej brak, przygotuj tekst do ręcznego wklejenia.',
      'Po zapisie podaj nazwę notatki lub lokalizację; nie twierdź, że zapis się udał, jeśli nie masz potwierdzenia.'
    ].join('\n');
  }

  function partnerInstruction() {
    const schedule=state.partnerCadence==='manual'?'tylko gdy ja rozpocznę rozmowę':
      state.partnerCadence==='weekly'?'raz w tygodniu po uzgodnieniu dnia i godziny':
      'na koniec dni roboczych po uzgodnieniu godziny i strefy czasowej';
    const dot=state.partnerMode==='dot';
    return [
      'Twoja rola: PARTNER POSTĘPU — rzeczowy, nieoceniający asystent refleksji nad moją pracą.',
      'Mój aktualny cel: '+(trimmed(state.goal)||'jeszcze nie określono')+'.',
      'Mój problem: '+(trimmed(state.problem)||'jeszcze nie określono')+'.',
      'Główne centrum wiedzy: '+(trimmed(state.hub)||'jeszcze nie wybrano')+'.',
      'Granica odpoczynku: '+(trimmed(state.restRule)||'szanuj czas wolny i nie naciskaj na wydłużanie pracy')+'.',
      'Częstotliwość, jakiej chcę: '+schedule+'.',
      dot?'Pracujesz jako DOT, o ile moje konto ma dostęp. Zaproponuj mi konfigurację harmonogramu; niczego nie planuj bez ustalenia ze mną częstotliwości, dokładnego czasu, powiadomień i uprawnień.':
        'Pracujesz jako asystent w zwykłej rozmowie. Nie twierdź, że będziesz samodzielnie monitorować, przypominać czy wysyłać wiadomości.',
      'Zapytaj mnie kolejno: (1) co faktycznie zrobiłem/am, (2) co było trudne, (3) co miało znaczenie, (4) czy potrzebuję odpoczynku.',
      'Oddzielaj zgłoszone fakty od wniosków. Nie wymyślaj dokonań, nie porównuj mnie z innymi i nie rozliczaj z każdej minuty.',
      'Zwróć krótkie podsumowanie: wykonane działania, zauważalne przeszkody, jedna decyzja na następny dzień i prawo do odpoczynku.',
      'Raz w tygodniu — jeśli poproszę lub ustalimy przegląd — pokaż powtarzalny wzorzec i jedną możliwą zmianę.',
      'Notion i inne aplikacje: nie zakładaj dostępu. Weryfikuj zakres odczytu i zapisu; jeśli go nie masz, poproś o notatkę lub przygotuj wersję do wklejenia.',
      'Nie wysyłaj e-maili, nie publikuj, nie usuwaj i nie zmieniaj plików bez mojej wyraźnej zgody i wymaganych zatwierdzeń.',
      'Nie inicjuj kontaktu poza uzgodnioną porą. Jeśli nie podałem/am godziny lub harmonogramu, najpierw zapytaj.'
    ].join('\n');
  }

  function showResetTime() {
    $('#reset-clock').textContent=String(Math.floor(resetRemaining/60)).padStart(2,'0')+
      ':'+String(resetRemaining%60).padStart(2,'0');
  }

  function stopResetTimer() {
    if (resetInterval) clearInterval(resetInterval);
    resetInterval=null;resetDeadline=null;resetRemaining=60;showResetTime();
    $('#reset-start').textContent='Start 60 sekund';
  }

  function startResetTimer() {
    if (resetInterval) return;
    resetRemaining=60;
    resetDeadline=Date.now()+60000;
    $('#reset-start').textContent='Trwa reset…';
    resetInterval=setInterval(()=>{
      resetRemaining=Math.max(0,Math.ceil((resetDeadline-Date.now())/1000));
      showResetTime();
      if (resetRemaining===0) {
        clearInterval(resetInterval);
        resetInterval=null;resetDeadline=null;
        $('#reset-start').textContent='Zacznij ponownie';
        show('Minęła minuta. Zaznacz wykonanie resetu tylko wtedy, gdy faktycznie go wypróbowałeś/aś.');
      }
    },250);
  }

  const SAMPLE = {
    goal:'Szybciej i spójniej odpowiadać na częste pytania klientów.',
    problem:'Odpowiedzi są porozrzucane po mailach, więc szukam ich i piszę od początku.',
    evidence:'Zmierzę czas przygotowania 5 przykładowych odpowiedzi.',
    area1:'Praca',area2:'Dom',area3:'Rozwój i odpoczynek',
    hub:'Notion',hubRule:'Jedna baza aktualnych odpowiedzi i cotygodniowy przegląd zmian.',
    morning:'Sprawdzam plan i wybieram jedną najważniejszą czynność.',
    evening:'Zamykam wykonane sprawy i zostawiam jedną ważną na jutro.',
    weekly:'Porządkuję nowe notatki i przeglądam bazę FAQ przez 15 minut.',
    asIs:'Wiadomość → przeszukiwanie starej poczty → pisanie odpowiedzi od początku → wysyłka.',
    toBe:'Wiadomość → odpowiedź z zatwierdzonego FAQ → sprawdzenie faktów i tonu → wysyłka przez człowieka.',
    bottleneck:'Nie mam jednego, aktualnego źródła odpowiedzi.',
    humanCheck:'Sprawdzam poprawność informacji, obietnice i zatwierdzam wiadomość.',
    aiLevel:'manual',assistant:'ChatGPT',actionPlace:'Moja baza wiedzy',
    handoff:'Kopiuję szkic z ChatGPT i zapisuję po weryfikacji do Notion.',
    firstAction:'Zapiszę pięć najczęściej zadawanych pytań.',
    when:'Jutro po pierwszej kawie, 15 minut.',
    ifBarrier:'Nie będę miał czasu na pięć pytań.',
    thenAction:'Zapiszę tylko jedno pytanie i poprawną odpowiedź.',
    weekCheck:'Sprawdzę, czy przy dwóch wiadomościach użyłem bazy FAQ zamiast szukać od nowa.'
  };

  function bind() {
    for (const [key,id] of Object.entries(IDS)) {
      const node=document.getElementById(id);
      if (!node)continue;
      const event=node.tagName==='SELECT'?'change':'input';
      node.addEventListener(event,() => {state[key]=node.value;persist();refresh();});
    }
    $$('input[name="ai-level"]').forEach(radio =>radio.addEventListener('change',()=>{
      state.aiLevel=radio.value;persist();refresh();
    }));
    $$('[data-next]').forEach(button=>button.addEventListener('click',()=>advance(Number(button.dataset.next))));
    $$('[data-back]').forEach(button=>button.addEventListener('click',()=>stageGo(Number(button.dataset.back)-1)));
    $$('[data-step]').forEach(button=>button.addEventListener('click',()=>stageGo(Number(button.dataset.step))));
    $('#example-button').addEventListener('click',()=>{
      if ((trimmed(state.goal)||trimmed(state.problem))&&!window.confirm('Zastąpić bieżące dane fikcyjnym przykładem?'))return;
      state={...DEFAULTS,...SAMPLE,step:1,maxStep:1};
      populate();persist();stageGo(1);show('Wczytano fikcyjny przykład. Możesz edytować każdą odpowiedź.');
    });
    $('#clear-system').addEventListener('click',()=>{
      if (!window.confirm('Usunąć wszystkie odpowiedzi z tego systemu zapisane na tym urządzeniu?'))return;
      try{localStorage.removeItem(KEY);}catch(_error){}
      state={...DEFAULTS};stopResetTimer();populate();stageGo(1);
      show('Notatki systemu zostały wyczyszczone na tym urządzeniu.');
    });
    $('#download-txt').addEventListener('click',()=>download('txt'));
    $('#download-md').addEventListener('click',()=>download('md'));
    $('#print-card').addEventListener('click',()=>{pull();persist();refresh();window.print();});
    $('#copy-card').addEventListener('click',copyCard);
    $('#copy-knowledge').addEventListener('click',()=>{
      pull();persist();
      copyText(knowledgeInstruction(),'Instrukcja została skopiowana. Żadne dane nie zostały zapisane w zewnętrznej bazie.');
    });
    $('#copy-partner').addEventListener('click',()=>{
      pull();persist();
      if (state.partnerMode==='none')return;
      copyText(partnerInstruction(),'Instrukcja Partnera Postępu skopiowana. DOT i harmonogram nie zostały utworzone.');
    });
    document.querySelectorAll('input[name="partner-mode"]').forEach(radio=>radio.addEventListener('change',()=>{
      state.partnerMode=radio.value;persist();refresh();
    }));
    $('#reset-done').addEventListener('change',()=>{
      state.resetDone=$('#reset-done').checked;persist();refresh();
    });
    $('#reset-start').addEventListener('click',startResetTimer);
    $('#reset-stop').addEventListener('click',stopResetTimer);
    $('#copy-process-prompt').addEventListener('click',()=>{
      pull();persist();
      copyText(buildProcessPrompt(),'Prompt do analizy procesu został skopiowany. Nie wysłano żadnych danych do AI.');
    });
  }

  readSaved();
  populate();
  bind();
  stageGo(state.step);
})();