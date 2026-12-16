(() => {
  'use strict';
  const KEY = 'navi-productivity-system-2027-v1';
  const DEFAULTS = {
    goal:'', problem:'', evidence:'',
    area1:'Praca',area2:'Dom',area3:'Rozwój i odpoczynek',
    hub:'', hubRule:'',
    morning:'',evening:'',weekly:'',
    asIs:'',toBe:'',bottleneck:'',humanCheck:'',
    aiLevel:'manual',assistant:'',actionPlace:'',handoff:'',
    firstAction:'',when:'',ifBarrier:'',thenAction:'',weekCheck:'',
    step:1, maxStep:1
  };
  const IDS = {
    goal:'goal',problem:'problem',evidence:'evidence',
    area1:'area1',area2:'area2',area3:'area3',hub:'hub',hubRule:'hub-rule',
    morning:'morning',evening:'evening',weekly:'weekly',
    asIs:'as-is',toBe:'to-be',bottleneck:'bottleneck',humanCheck:'human-check',
    assistant:'assistant',actionPlace:'action-place',handoff:'handoff',
    firstAction:'first-action',when:'when',ifBarrier:'if',thenAction:'then',weekCheck:'week-check'
  };
  const MAX_CHARS = {goal:500,problem:500,evidence:280,area1:70,area2:70,area3:70,hub:100,hubRule:250,
    morning:260,evening:260,weekly:260,asIs:600,toBe:600,bottleneck:250,humanCheck:250,
    assistant:100,actionPlace:100,handoff:350,firstAction:280,when:200,ifBarrier:230,thenAction:230,weekCheck:280};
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
  }

  function populate() {
    for (const [key,id] of Object.entries(IDS)) {
      const node = document.getElementById(id);
      if (!node) continue;
      node.value = state[key];
    }
    const chosen = $$('input[name="ai-level"]').find(radio => radio.value === state.aiLevel);
    if (chosen) chosen.checked = true;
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
    $$('.stage').forEach(node => { node.hidden=Number(node.dataset.panel)!==to; });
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
    ['03 · Codzienny rytuał',[['Rano',state.morning],['Wieczorem',state.evening],['Co tydzień',state.weekly]]],
    ['04 · Mój usprawniony proces',[['Jak jest obecnie',state.asIs],['Jak ma być',state.toBe],['Wąskie gardło',state.bottleneck],['Kontrola człowieka',state.humanCheck]]],
    ['05 · AI i narzędzia',[['Poziom',state.aiLevel==='manual'?'Ręcznie':state.aiLevel==='connector'?'Konektor':'Automatyzacja'],['Asystent',state.assistant||'Jeszcze nie wybrano'],['Miejsce rezultatu',state.actionPlace],['Sposób przekazania wyniku',state.handoff]]],
    ['06 · Mój eksperyment 7 dni',[['Pierwszy krok',state.firstAction],['Kiedy',state.when],['Jeśli',state.ifBarrier],['To',state.thenAction],['Miernik',state.weekCheck]]]
  ];

  function cardMarkdown() {
    const lines=['# Mój osobisty system produktywności 2027','',
      'To jest plan do przetestowania, nie gwarancja poprawy produktywności.'];
    for (const [heading,entries] of sectionRows()) {
      lines.push('', '## '+heading);
      for (const [name,value] of entries) lines.push('- '+name+': '+(trimmed(value)||'Do uzupełnienia'));
    }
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
      state={...DEFAULTS};populate();stageGo(1);
      show('Notatki systemu zostały wyczyszczone na tym urządzeniu.');
    });
    $('#download-txt').addEventListener('click',()=>download('txt'));
    $('#download-md').addEventListener('click',()=>download('md'));
    $('#print-card').addEventListener('click',()=>{pull();persist();refresh();window.print();});
    $('#copy-card').addEventListener('click',copyCard);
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