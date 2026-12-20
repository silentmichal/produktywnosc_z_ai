/* Real studies and fictional teaching data are deliberately kept separate. */
const NaviCases = (() => {
  'use strict';
  const options = ['marta','adam'];
  const requested = new URLSearchParams(location.search).get('demo');
  let active = options.includes(requested) ? requested : '';
  let courseSwitch;
  const date = offset => {
    const now = new Date();
    now.setDate(now.getDate()+offset);
    return now.toLocaleDateString('sv-SE');
  };
  const studies = {
    marta: {
      label:'Marta · obsługa klienta',
      study:'W badaniu Brynjolfssona, Li i Raymond (2025) wśród 5172 pracowników obsługi klienta dostęp do asystenta zwiększył średnią liczbę rozwiązanych spraw na godzinę o około 15%. Szczególnie skorzystały osoby mniej doświadczone. To wynik jednej organizacji, a nie procent zaoszczędzonego czasu.',
      url:'https://doi.org/10.1093/qje/qjae044',
      scene:'Marta pracuje w sklepie rowerowym. Klient pyta, czy Luma 7 dotrze do piątku i ile zapłaci za przesyłkę. Marta zwykle przeszukuje stare wiadomości. Chce odzyskać czas na rozmowy z klientami.',
      task:'Przygotowanie odpowiedzi na pytanie klienta o rower Luma 7',
      goal:'Szybciej i spójniej odpowiadać na pytania o dostawę bez obiecywania niepotwierdzonego terminu.',
      source:'Luma 7 kosztuje 1 899 PLN. Dostawa do 5 dni roboczych, gwarancja 24 miesiące. Brak potwierdzenia daty wysyłki, kosztu przewozu i warunków zwrotu.',
      limit:'Nie wymyślaj kosztu, zasad zwrotu ani daty. Oddziel termin orientacyjny od potwierdzonego.',
      format:'E-mail z tematem, treścią i zakończeniem',
      output:'Temat: Dostawa roweru Luma 7\nDzień dobry, Luma 7 kosztuje 1 899 PLN i ma 24 miesiące gwarancji. Dostawa trwa do 5 dni roboczych. Koszt przesyłki i dostawa do piątku wymagają potwierdzenia.\nPozdrawiam, zespół sklepu',
      fault:'„W piątek rower będzie u Pana, a wysyłka jest gratis”. Które dwa zobowiązania nie mają pokrycia w źródle?',
      check:'cenę, gwarancję, termin i brak obietnicy darmowej wysyłki',
      owner:'kierowniczka sklepu', peer:'magazyn', customer:'klient sklepu',
      problem:'Za każdym razem przeszukuję skrzynkę zamiast sięgnąć do karty produktu.',
      before:'Pytanie → szukanie starych maili → pisanie od zera → kontrola → odpowiedź.',
      after:'Pytanie → zatwierdzona karta produktu → szkic AI → porównanie z kartą → decyzja człowieka.',
      first:'Otworzę kartę Luma 7 i wypiszę cenę, gwarancję i czas dostawy.',
      mini:'Wypiszę tylko potwierdzoną cenę i zaznaczę brak kosztu przewozu.',
      obstacle:'Chcę szybko zamknąć sprawę i z rozpędu obiecuję termin.',
      reaction:'Jeśli zechcę obiecać konkretny dzień, sprawdzę potwierdzenie magazynu.',
      focus:'rozmowy z klientami',delegate:'szkic odpowiedzi na podstawie karty produktu',
      target:'Przy pięciu porównywalnych pytaniach średnio do 10 minut i zero obietnic bez potwierdzenia.',
      stop:'Wstrzymam wysyłkę po wykryciu nieuzgodnionej obietnicy.',
      plan:'Przygotuję szablon z osobnym polem na niepotwierdzone informacje.',
      week:'Średnio 8 min, bez błędów w pięciu odpowiedziach. Powtórzę próbę na pięciu kolejnych pytaniach.',
      month:'Średnio 9 min, zero błędów. Zachowuję szablon i sprawdzam kartę produktu raz w tygodniu.',
      metrics:[[5,12,0,2,7],[5,8,0,3,5],[5,9,0,3,5]],times:[2,1,3,2],
      result:'12 → 8 min. Pięć odpowiedzi daje 20 min różnicy. Po odjęciu 10 min na przygotowanie szablonu zostaje 10 min. Sprawdź jakość przed rozszerzeniem próby.',
      wish:[2,2,1,3,1,1],weekTokens:[2,2,1,1,3,1],
      search:'mail',evidence:'Brynjolfsson',letter:'Po południu mam czas oddzwonić do klienta. Odpowiedzi sprawdzam w jednej karcie produktu.',
      other:['Porządkowanie archiwum','Poprawianie podpisu w wiadomości','Przeglądanie starych ofert'],
      place:'wydruki cennika', item:'Nieaktualna kopia cennika Luma 7',decision:'Oznaczę wydruk jako nieaktualny i sprawdzę obowiązek archiwizacji przed usunięciem.'
    },
    adam: {
      label:'Adam · poprawka w aplikacji',
      study:'W eksperymencie METR z początku 2025 r. 16 doświadczonych programistów wykonało 246 zadań w znanych projektach open source. Z dostępem do AI pracowali średnio o 19% dłużej. Aktualizacja z 2026 r. wskazuje na problemy pomiaru i doboru próby. Wyniku nie można przenosić na dzisiejsze narzędzia ani wszystkie zawody.',
      url:'https://metr.org/blog/2026-02-24-uplift-update/',
      scene:'Adam utrzymuje aplikację szkoleniową. Raport pokazuje oszczędność czasu, choć uczestnik nie wpisał minut kontroli. Adam sprawdza, czy asystent pomoże mu naprawić ten błąd szybciej.',
      task:'Poprawka raportu czasu przy brakującym pomiarze',
      goal:'Zatrzymać obliczenia przy pustym polu i zachować poprawnie wpisane zero.',
      source:'Wymagane są cztery czasy w minutach. Puste pole oznacza brak danych. Wartość 0 oznacza pomiar. Dla 2, 1, 3 i 0 suma wynosi 6 minut. Nie zmieniaj wyglądu raportu.',
      limit:'Nie wymyślaj pomiarów. Nie zamieniaj pustej wartości na zero. Nie zakładaj, że testy się powiodły.',
      format:'Lista kroków do wykonania',
      output:'1. Przed zamianą tekstu na liczbę sprawdź, czy któreś z czterech pól po usunięciu spacji jest puste. Wtedy wstrzymaj raport.\n2. Dopuść wpisane 0, odrzuć wartości ujemne i niepoprawne.\n3. Sprawdź pustą kontrolę, jawne zero oraz sumę 6 dla danych 2, 1, 3, 0.',
      fault:'„Uzupełnij puste pola zerami i oblicz sumę”. Kiedy taki raport fałszywie pokaże zysk?',
      check:'brak wyniku dla pustego pola, akceptację zera i sumę 6 w teście',
      owner:'opiekun wydania',peer:'testerka',customer:'uczestnik szkolenia',
      problem:'Asystent proponuje szeroką przebudowę formularza. Czytam i poprawiam więcej kodu niż zwykle.',
      before:'Zgłoszenie → odtworzenie błędu → mała poprawka → testy → przegląd.',
      after:'Zgłoszenie → opis reguły → propozycja AI → analiza zmian → poprawki → testy i przegląd.',
      first:'Odtworzę raport z pustym polem kontroli i zapiszę oczekiwany komunikat.',
      mini:'Zapiszę dwa przypadki testowe, pustą wartość i jawne zero.',
      obstacle:'Z ciekawości analizuję każdą dodatkową sugestię modelu.',
      reaction:'Jeśli propozycja zmienia inne funkcje, odłożę ją i wrócę do dwóch testów.',
      focus:'testy dostępności formularza',delegate:'propozycję kroków naprawy raportu',
      target:'Pięć drobnych poprawek, średnio poniżej 30 minut, wszystkie testy zaliczone.',
      stop:'Przerwę próbę, jeśli test zera nie przejdzie lub po tygodniu czas wzrośnie.',
      plan:'Ograniczę rolę AI do listy przypadków testowych. Poprawkę napiszę sam.',
      week:'Średnio 36 min mimo zaliczonych testów. Kończę próbę w tej formie. Kolejny wariant obejmie tylko listę testów.',
      month:'W nowej próbie z listą testów średnio 28 min, bez błędów. Powtórzę pomiar, zanim zmienię procedurę.',
      metrics:[[5,30,0,2,6],[5,36,0,1,8],[5,28,0,2,5]],times:[5,2,17,12],
      result:'30 → 36 min. Pięć poprawek kosztuje dodatkowe 30 min, a z przygotowaniem próby 40 min. Samo generowanie zajęło 2 min. Co zmienisz w kolejnym teście?',
      wish:[2,1,2,3,1,1],weekTokens:[2,1,1,5,1,0],
      search:'kod',evidence:'METR',letter:'Zamykam laptop na czas. Zanim otworzę asystenta, zapisuję dwa warunki zaliczenia poprawki.',
      other:['Zmiana kolorów formularza','Przeniesienie projektu do nowej biblioteki','Porządki w folderze pobrań'],
      place:'szuflada z urządzeniami do testów',item:'Zapasowy telefon do testów na małym ekranie',decision:'Zostawiam telefon w podpisanej szufladzie. Użyję go w piątek do kontroli formularza.'
    }
  };
  function data(id) {
    const c=studies[id],m=id==='marta',t=c.times,base=c.metrics[0][1];
    const done='Sprawdzę '+c.check+'.',when='W poniedziałek o 9.00 przed otwarciem poczty.',whenShort='W piątek porównam czas i liczbę błędów.';
    const personal={
      goal:c.goal,problem:c.problem,evidence:c.target,area1:'Praca',area2:'Dom',area3:'Regeneracja',hub:'Notion',
      hubRule:'Jedna karta na zadanie. Zapisuję źródło, wynik, minuty i poprawki.',morning:c.first,evening:'Zapiszę czas pracy i sprawdzę, czy wynik wymaga dalszych poprawek.',
      weekly:whenShort,resetNeed:'Jasny kolejny krok',restRule:'Po kontroli odejdę od ekranu na trzy minuty.',
      asIs:c.before,toBe:c.after,bottleneck:c.problem,humanCheck:done,assistant:'ChatGPT',actionPlace:'Moja baza wiedzy',
      handoff:'Wkleję wyłącznie dane ćwiczeniowe. Po kontroli zapiszę zatwierdzony wynik w Notion.',
      aiLevel:'manual',partnerMode:'chat',partnerCadence:'weekly',firstAction:c.first,when,ifBarrier:c.obstacle,thenAction:c.mini,weekCheck:c.target
    };
    const lab={aiProblem:m?'Przygotować wiadomość lub dokument':'Zacząć odkładane zadanie',tasks:[c.task,...c.other].join('\n'),priority:c.task,
      minutes:'45',energy:'średnia',obstacle:'Za dużo spraw naraz',estimate:m?'15':'30',definition:c.goal,fact:c.source,
      interpretation:c.obstacle,firstStep:c.mini,startWhen:when,ifBarrier:c.obstacle,thenAction:c.reaction,measure:c.target,clarityBefore:'2',clarityAfter:'4'};
    const experiment={'task-name':c.task,'task-goal':c.goal,'task-frequency':'Codziennie','risk-level':'green','baseline-minutes':String(base),'baseline-quality':'4',
      'done-criteria':done,'source-context':c.source,'task-constraints':c.limit,'output-format':c.format,'ai-output':c.output,
      'ai-prep-minutes':t[0],'ai-generation-minutes':t[1],'ai-review-minutes':t[2],'ai-fix-minutes':t[3],'ai-quality':'4','ai-ready':'yes',
      'next-step':c.plan,'test-frequency':'Przy każdym podobnym zadaniu przez 7 dni','success-criteria':c.target,'review-date':date(7),'human-boundary':done};
    const reflections={...humanAnswers(id),letter:c.letter,woop:c.reaction,antyplan:c.other.join('\n'),pojedynak:c.mini};
    const levels=a=>Object.fromEntries(['relacje','zdrowie','odpoczynek','praca','obowiazki','rozwoj'].map((v,i)=>[v,a[i]]));
    const workshop={fixed:['Sen i podstawowe potrzeby','Praca z ustalonym grafikiem'],desired:levels(c.wish),current:levels(c.weekTokens),reflections,
      devilAnswer:c.reaction,delegateOne:c.delegate,firstAction:c.first,finalDelegate:c.delegate,finalVerify:c.check,finalTime:c.focus};
    const course={...humanAnswers(id),wish:c.wish.slice(),week:c.weekTokens.slice(),fixed0:true,fixed1:true,f0:c.goal,f1:c.customer,f2:c.source,f3:c.problem,f4:c.first,
      measurement:c.task+'. Pięć podobnych zadań. Błąd oznacza niespełnienie kryterium po kontroli.',cost:c.reaction,limit:c.delegate,
      first:c.first,trace:c.mini,letter:c.letter,now:c.first,w0:c.goal,w1:c.letter,w2:c.obstacle,w3:c.reaction,stop:reflections.antyplan,safe:c.plan,
      weak:c.problem,minimum:c.mini,pr0:c.goal,pr1:c.source,pr2:c.limit,pr3:c.format,pr4:done,
      errors:'Czas konsultacji wynosi do 30 minut. Termin i cena wymagają potwierdzenia.',
      n0:5,n1:base,n2:t[0]+t[1],n3:t[2]+t[3],n4:10,day:date(0),task:c.delegate,verify:c.check,focus:c.focus,target:c.target,halt:c.stop,seven:c.week,thirty:c.month};
    c.metrics.forEach((row,n)=>row.forEach((val,j)=>course['measure'+j+n]=String(val)));
    return {personal,lab,experiment,workshop,course};
  }


  function toolData(id,tool) {
    const c=studies[id],m=id==='marta', person=m?'Marta':'Adam';
    const sample={
      '5w2h':[c.task,c.problem,person+' i '+c.customer,m?'Skrzynka sklepu':'Repozytorium aplikacji','Raz dziennie przez pięć dni roboczych',c.after,c.result],
      ishikawa:[c.problem,c.obstacle,c.before,m?'Wiele wersji cennika':'Zbyt szeroka sugestia asystenta','Przerwania podczas kontroli','Brak reguły przerwania pracy',c.first],
      raci:[c.task+' | '+person+' | '+c.owner+' | '+c.peer+' | '+c.customer,'Kto przejmuje akceptację, gdy '+c.owner+' jest poza biurem?'],
      eisenhower:[c.first,c.plan,'Konsultacja z osobą w roli „'+c.peer+'” w sprawie danych do kontroli.',c.other[0]],
      ooda:[c.result,c.problem,c.plan,c.mini+' Po tygodniu porównam pięć prób.'],
      sipoc:[c.peer,c.source,c.after,c.goal,c.customer],
      pdca:[c.target,'Przez pięć dni porównam pełny czas zadania i jakość.',c.week,c.plan],
      premortem:['Po tygodniu zespół zrezygnował z nowej procedury.',c.problem+'\n'+c.obstacle,c.stop,c.reaction],
      cynefin:[c.task,m?'Jasna dla zatwierdzonych informacji produktowych':'Skomplikowana, wymaga oceny programisty',c.source,m?'Stosuję kartę produktu. Nietypowe pytanie przekazuję do magazynu.':'Odtwarzam błąd, piszę test i proszę o przegląd zmiany.'],
      dilts:[m?'Praca w otwartej skrzynce':'Praca w edytorze z asystentem',c.before,'Ocena wyniku na podstawie źródła',c.obstacle,person+' odpowiada za jakość własnej pracy.',c.goal],
      przeglad3:[c.result,c.problem+' '+c.obstacle,c.goal,c.first],
      okr:[c.goal,c.target,'Po siedmiu dniach porównam czas i błędy. Po miesiącu sprawdzę trwałość wyniku.'],
      declutter:[c.place,c.item,m?'Używany przed zmianą ceny':'Kolejny test w piątek',m?'Może wprowadzić w błąd':'Pozwala sprawdzić formularz na telefonie',m?'Na biurku obok aktualnego cennika':'W szufladzie przy stanowisku pracy',c.decision,m?'Dziś ustalę zasady archiwizacji.':'Dziś naładuję telefon.']
    };
    return sample[tool]||[];
  }
  const mode = () => active ? 'Symulacja • '+studies[active].label+' • dane ćwiczeniowe' : '';
  const controls = () => '<button type="button" class="study-open">Przykłady krok po kroku</button>'+
    (active?'<strong>'+mode()+'</strong><button type="button" class="study-exit">Wróć do własnych danych</button>':'<span>Marta i Adam · dwa studia przypadku</span>');
  const bar = () => '<div class="study-bar">'+controls()+'</div>';
  const toolButton = '<button type="button" class="study-open">Marta lub Adam · przykład</button>';
  const camel = key => key.replace(/-([a-z])/g,(_,v)=>v.toUpperCase());
  function suggestion(el,id,values) {
    const form=el.closest('[data-case-tool]');
    if(form) {
      const j=Array.from(form.querySelectorAll('textarea')).indexOf(el);
      return j<0 ? studies[id].label : toolData(id,form.dataset.caseTool)[j];
    }
    if(el.dataset.k) return values.course[el.dataset.k];
    if(el.dataset.reflection) return values.workshop.reflections[el.dataset.reflection];
    const k=el.id, key=camel(k);
    if(k==='search')return studies[id].evidence;
    if(k==='tool-search'||k==='workflow-search')return studies[id].search;
    if(document.querySelector('#task-name'))return values.experiment[k];
    if(document.querySelector('#hub'))return values.personal[({if:'ifBarrier',then:'thenAction'})[k]||key];
    if(document.querySelector('#tasks'))return values.lab[key];
    return values.workshop[key];
  }
  function swap(id) {
    if(courseSwitch){active=id;courseSwitch(id);return}
    const url=new URL(location.href);
    if(id)url.searchParams.set('demo',id);else url.searchParams.delete('demo');
    const stage=document.querySelector('.stage:not([hidden])')?.dataset;
    const view=document.querySelector('.view.active')?.dataset.view;
    for(const [key,value] of [['step',stage?.stage||stage?.panel],['view',view]]){
      if(id&&value)url.searchParams.set(key,value);else url.searchParams.delete(key);
    }
    location.assign(url.href);
  }
  const dialog=document.createElement('dialog');
  dialog.className='study-dialog';
  dialog.setAttribute('aria-label','Studia przypadku i odpowiedzi');
  const node=(tag,str,parent,cls='')=>{
    const n=document.createElement(tag);n.textContent=str;n.className=cls;parent.append(n);return n;
  };
  function button(label,parent,fn,cls=''){
    const b=node('button',label,parent,cls);b.type='button';b.onclick=fn;return b;
  }
  function show(id,trigger) {
    const c=studies[id],values=data(id);
    const form=trigger.closest('[data-case-tool]');
    const area=form||document.querySelector('main');
    dialog.replaceChildren();
    const top=node('div','',dialog,'study-top');
    node('strong','Studia przypadku',top);
    button('Zamknij ×',top,()=>dialog.close());
    const inner=node('div','',dialog,'study-inner');
    const tabs=node('div','',inner,'study-actions');
    options.forEach(k=>button(studies[k].label,tabs,()=>show(k,trigger)).setAttribute('aria-pressed',String(k===id)));
    node('h3','Co pokazało badanie?',inner);
    node('p',c.study,inner);
    const a=node('a','Otwórz źródło ↗',inner);a.href=c.url;a.target='_blank';a.rel='noopener noreferrer';
    node('h3','Symulacja warsztatowa',inner);
    node('p',c.scene,inner);
    node('p','Postać, zadanie i pomiary poniżej są fikcyjne. Nie są wynikami uczestników badania.',inner,'study-note');
    const lesson=Number(area.dataset.lesson);
    if(courseSwitch&&!form&&lesson!==29){
      const m=id==='marta';
      const cues=[c.scene,c.goal,c.problem,c.target,c.focus,c.letter,c.other[0],c.mini,c.letter,c.reaction,c.other.join(' • '),c.obstacle,c.delegate,c.limit,c.source,c.fault,
        m?'Zostaw w planie czas na kontakt z magazynem. Co przełożysz, gdy magazyn nie odpowie?':'Zarezerwuj czas na testy i przegląd kodu. Co przesuniesz, gdy test zera zawiedzie?',
        m?'Jak odpowiesz na pytanie o piątek bez potwierdzenia magazynu?':'Jak poinformujesz użytkownika o błędzie bez obietnicy terminu naprawy?',
        m?'Po rozmowie zapisz osobno ustaloną cenę i pytanie o koszt przesyłki. Kto je sprawdzi?':'Oddziel zgłoszenie błędu od decyzji o publikacji poprawki. Kto zatwierdzi wydanie?',
        m?'Które informacje z karty Luma 7 można umieścić w poście o dostawie?':'Jak opiszesz planowaną zmianę w komunikacie, zanim zakończą się testy?',
        m?'Czy z terminu dostawy da się wywnioskować koszt przewozu? Wskaż podstawę.':'Czy reguła czterech pomiarów pozwala zastąpić brak pomiaru zerem?',
        c.problem,c.owner+' — '+c.check,c.reaction,c.target,c.result,c.plan,c.week,c.study,'',c.first];
      if(cues[lesson]){
        node('h3','Na tym etapie',inner);
        node('p',cues[lesson],inner);
      }
    }
    const fields=Array.from(area.querySelectorAll('textarea:not([readonly]),input:not([type]),input[type=text],input[type=search],input[type=number],input[type=date],select'))
      .filter(el=>el.getClientRects().length&&!el.disabled&&!el.readOnly&&!el.closest('[hidden]')&&(!el.closest('[data-case-tool]')||form))
      .map(el=>[el,suggestion(el,id,values)]).filter(([,val])=>val!=null);
    if(fields.length){
      node('h3','Podpowiedzi do tego ćwiczenia',inner);
      node('p','Możesz wstawić tekst do pustego pola i dopasować go do siebie. Własne czasy, oceny i daty wpisz samodzielnie.',inner,'study-note');
      for(const [el,v] of fields){
        const row=node('div','',inner,'study-row');
        const label=labels[el.dataset.reflection||el.dataset.k]||el.getAttribute('aria-label')||el.labels?.[0]?.innerText?.split('\n')[0]||el.placeholder||el.name;
        node('strong',label,row);
        node('p',el.tagName==='SELECT'?Array.from(el.options).find(o=>o.value===String(v))?.text||v:v,row);
        if(!el.value.trim()&&['text','textarea','search'].includes(el.type)){
          button('Wstaw do pustego pola',row,()=>{
            if(!el.value.trim()){
              el.value=String(v);
              el.dispatchEvent(new Event('input',{bubbles:true}));
              el.dispatchEvent(new Event('change',{bubbles:true}));
            }
            dialog.close();el.focus();el.scrollIntoView({block:'center'});
          });
        }
      }
    }
    const guide=node('details','',inner);
    node('summary','Dla prowadzącego · pokaż pełny przebieg',guide);
    for(const [heading,body] of [['1. Najpierw zapytaj grupę',c.fault],['2. Porównaj z materiałem',c.source],['3. Ustal granice AI',c.limit],['4. Pokaż wersję po korekcie',c.output],['5. Policz cały czas','Przygotowanie, generowanie, kontrola i poprawki w minutach: '+c.times.join(' + ')+'. '+c.result],['6. Wróć do decyzji po 7 dniach',c.week],['7. Sprawdź efekt po 30 dniach',c.month]]){
      node('strong',heading,guide);node('p',body,guide);
    }
    if(!form){
      node('p','Tryb pokazu otwiera wypełnione ćwiczenia osobno. Twoje zapisane dane pozostają bez zmian. Zmiany w pokazie znikną po wyjściu lub odświeżeniu.',inner,'study-note');
      button('Uruchom pokaz · '+c.label,inner,()=>{dialog.close();swap(id)},'study-launch');
    }
    if(!dialog.open)dialog.showModal();
    else tabs.querySelector('[aria-pressed=true]').focus();
    dialog.scrollTop=0;
  }
  function init(){
    document.body.append(dialog);
    if(!courseSwitch)document.querySelector('main')?.insertAdjacentHTML('beforebegin',bar());
    document.addEventListener('click',e=>{
      const trigger=e.target.closest('.study-open');
      if(trigger)show(active||'marta',trigger);
      if(e.target.closest('.study-exit'))swap('');
    });
    if(!active||courseSwitch)return;
    document.querySelectorAll('.sample-callout,#clear-data,#clear-system,#example-button,#demo-button,#clear-button').forEach(el=>el.hidden=true);
    if(active==='adam' && document.querySelector('.error-exercise')){
      const block=document.querySelector('.error-exercise');
      block.querySelector('summary').textContent='Ćwiczenie dodatkowe · drugi przypadek, sklep Marty';
    }
    for(const [key,txt] of [['search',studies[active].evidence],['tool-search','ChatGPT']]){
      const input=document.getElementById(key);
      if(input&&!(key==='search'&&location.hash))input.value=txt;
    }
    for(const a of document.querySelectorAll('a[href]')){
      const url=new URL(a.href,location.href);
      if(url.origin===location.origin&&['/','/scorm','/experiment.html','/system.html','/lab.html','/ai-tools.html','/evidence.html'].includes(url.pathname)){
        url.searchParams.set('demo',active);a.href=url.href;
      }
    }
  }
  document.addEventListener('DOMContentLoaded',init);
  const labels={
    riskPlan:'Jak ograniczysz jedno ryzyko przed próbą?',
    ownIdea:'Jaki jest Twój pomysł i czym różni się od propozycji AI?',
    care:'Jak odpowiesz na potrzebę odbiorcy bez zgadywania jego uczuć?',
    direction:'Kto decyduje i kiedy przerwie próbę?'
  };
  function humanAnswers(id){
    return id==='marta'?{
      riskPlan:'Obawiam się, że obiecam dostawę bez potwierdzenia. Użyję fikcyjnego zapytania, a szkic zostawię bez wysyłki.',
      ownIdea:'Najpierw zapytam magazyn, czy możliwy jest odbiór osobisty. AI proponuje jedynie krótszą wersję e-maila. Wolę sprawdzić dodatkową opcję.',
      care:'Pisze Pan, że rower jest prezentem na piątek. Nie mam jeszcze potwierdzenia terminu. Sprawdzę w magazynie, czy możliwy jest odbiór osobisty.',
      direction:'Marta decyduje o wysyłce. Zatrzyma szkic z niepotwierdzoną obietnicą. Po tygodniu policzy czas wraz z kontaktem z magazynem i liczbę sprostowań.'
    }:{
      riskPlan:'Obawiam się, że przestanę samodzielnie wykrywać błędy. Przed otwarciem czatu zapiszę dwa przypadki testowe i spodziewane wyniki.',
      ownIdea:'Chcę zablokować obliczenie i wskazać brakujące pole. AI proponuje uzupełnienie zerem. Odrzucam tę opcję, bo ukrywa brak danych.',
      care:'Piszesz, że przez wynik raportu musisz ponownie sprawdzić tydzień pracy. Dziękuję za zgłoszenie. Sprawdzę, jak raport traktuje puste pola.',
      direction:'Adam przedstawia wyniki testów opiekunowi wydania. Opiekun wstrzyma publikację, jeśli raport pomyli puste pole z zerem. Po tygodniu porównają czas z poprawkami.'
    };
  }
  function human(field){
    const adam=active==='adam';
    const sections=[
      ['riskPlan','Obawa przed zmianą','Co Cię powstrzymuje? Błąd, ocena przez innych, utrata umiejętności albo pracy? Jeśli obawiasz się pomyłki, możesz odkładać start lub wielokrotnie sprawdzać ten sam szkic. Zmierz czas tych czynności. Możesz pracować na fikcyjnej historii. Wybierz małą, odwracalną próbę. Pytanie o przyszłość stanowiska skieruj do osoby odpowiedzialnej za zmiany w organizacji.',
       'W sondażu Pew (2025) 52% badanych w USA odczuwało niepokój o przyszłe użycie AI w pracy. Sondaż nie mierzył wydajności.','pew-2025','Zanim użyję AI, sprawdzę…'],
      ['ownIdea','Kreatywność i własny pomysł','Przez 30 sekund wymyśl własne rozwiązanie. Potem poproś AI o inne podejście. Zapytaj „Które założenie zmieniasz i jaki jest koszt tej zmiany?”. Wybierz wariant według potrzeb odbiorcy.',
       'Doshi i Hauser (2024) zaobserwowali wyższe oceny kreatywności opowiadań z pomocą AI, a zarazem większe podobieństwo tekstów.','doshi-2024','Mój pomysł… AI proponuje… Wybieram… ponieważ…'],
      ['care','Prawdziwe emocje i słowa wsparcia','Człowiek przeżywa emocje i zna własne intencje. Model może ułożyć życzliwą odpowiedź. Jej ton nie dowodzi, że model cokolwiek odczuwa. Zamiast „Wiem dokładnie, co czujesz” odnieś się do słów odbiorcy. Zaproponuj tylko takie działanie, które wykonasz.',
       'Yin, Jia i Wakslak (2024) wykazali, że odpowiedzi AI mogą dawać poczucie bycia wysłuchanym. Przypisanie odpowiedzi AI osłabiało ten efekt.','yin-2024','Piszesz, że… Mogę sprawdzić…'],
      ['direction','Wygoda obsługi i odpowiedzialność','Gdy narzędzie podpowiada gotową odpowiedź jednym kliknięciem, łatwo pominąć pytanie o cel. Ludzie wybierają, co narzędzie ma ułatwiać i jakich decyzji nie wolno mu podejmować. Wskaż osobę, która może zatrzymać działanie.',
       'Lee i in. (2025) zebrali 936 przykładów od 319 osób. Większe zaufanie do AI wiązało się z mniejszym deklarowanym wysiłkiem krytycznym. To związek statystyczny.','lee-2025','Ostateczną decyzję podejmie… Zatrzymamy próbę, jeśli…']
    ];
    return `<section class="human-work"><h2>Człowiek i AI w codziennej pracy</h2>
      <p>${adam?'Adam czyta zgłoszenie „Przez ten raport muszę jeszcze raz sprawdzić cały tydzień”. Asystent proponuje automatyczne wstawianie zer.':'Klient pisze do Marty „To prezent na piątek”. Asystent podsuwa „Proszę się nie martwić, rower dotrze na czas”.'} Co zrobisz przed kliknięciem „Akceptuj”?</p>
      <p>Wybierz jedno pytanie na minutę albo przejdź wszystkie cztery. Odpowiedzi są opcjonalne i trafią do Twojej karty pracy. Pomiń dane osobiste.</p>
      <button type="button" class="study-open">Zobacz przykłady Marty i Adama</button>
      <div class="human-grid">${sections.map(([key,title,body,fact,id,hint],i)=>`
        <article><h3>0${i+1} · ${title}</h3><p>${body}</p>
        ${field(key,labels[key],hint,'area')}
        <details><summary>Co pokazuje badanie?</summary><p>${fact}</p>${courseSwitch?'Źródła i ograniczenia znajdziesz poniżej.':'<a target="_blank" rel="noopener" href="/evidence.html#'+id+'">Zobacz badanie i ograniczenia ↗</a>'}</details></article>`).join('')}</div>
      <p><strong>Po 7 dniach</strong> policz minuty od początku do akceptacji, liczbę sprostowań i ponownych zgłoszeń. Jeśli szkic powstaje szybciej, a odbiorca musi wracać z tym samym pytaniem, dolicz czas obu stron.</p></section>`;
  }
  return {human,labels,get step(){
    const step=Number(new URLSearchParams(location.search).get('step'));
    return active&&Number.isInteger(step)&&step>=1&&step<=6?step:1;
  },get story(){return studies[active||'marta']},get id(){return active},get example(){return active?data(active):null},mode,bar,toolButton,
    register(fn){courseSwitch=fn},
    tool(id){return active?toolData(active,id):[]},
    seedTool(form){
      if(!active)return;
      const answers=toolData(active,form.dataset.caseTool);
      form.querySelector('input').value=studies[active].label;
      form.querySelectorAll('textarea').forEach((el,j)=>el.value=answers[j]||'');
    },
    sample:id=>data(id)
  };
})();
