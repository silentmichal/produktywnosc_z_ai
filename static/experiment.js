(() => {
  'use strict';
  const KEY = 'navi-ai-experiment-v1';
  const $ = (selector, root=document) => root.querySelector(selector);
  const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
  let currentStage = 1;
  let highestStage = 1;
  const fields = ['task-name','task-goal','task-frequency','risk-level','risk-confirm','baseline-minutes','baseline-quality','done-criteria','source-context','task-constraints','output-format','prompt-output','ai-output','ai-prep-minutes','ai-generation-minutes','ai-review-minutes','ai-fix-minutes','ai-quality','ai-ready','next-step','test-frequency','success-criteria','review-date','human-boundary','partner-prompt'];
  const sample = {
    'task-name':'Przygotowanie odpowiedzi na pytanie klienta o zamówienie',
    'task-goal':'Przygotować krótką, uprzejmą odpowiedź, która podaje wyłącznie potwierdzone informacje i wskazuje, czego jeszcze nie wiemy.',
    'task-frequency':'2–3 razy w tygodniu',
    'risk-level':'green',
    'baseline-minutes':'12',
    'baseline-quality':'4',
    'done-criteria':'Wszystkie liczby i warunki zgodne ze źródłem; brak dopowiedzianych informacji; uprzejmy ton; odpowiedź gotowa do zatwierdzenia.',
    'source-context':'Fikcyjne zamówienie: rower miejski Luma 7. Cena: 1 899 PLN. Dostawa: do 5 dni roboczych. Gwarancja: 24 miesiące. Nie mamy potwierdzonych informacji o kosztach dostawy ani zasadach zwrotu.',
    'task-constraints':'Nie wymyślaj kosztów dostawy ani zasad zwrotu. Jeśli brakuje informacji, napisz, że trzeba je potwierdzić. Nie zmieniaj nazw, kwot ani terminów.',
    'output-format':'E-mail z tematem, treścią i zakończeniem'
  };
  function value(id){const el=$('#'+id);return el?.type==='checkbox'?el.checked:(el?.value??'').trim();}
  function setValue(id,v){const el=$('#'+id);if(!el)return;if(el.type==='checkbox')el.checked=Boolean(v);else el.value=v??'';}
  function save(){
    const data={};fields.forEach(id=>data[id]=value(id));
    data.reviewChecks={};$$('[data-review]').forEach(el=>data.reviewChecks[el.dataset.review]=el.checked);
    data.errorChecks={};$$('[data-error]').forEach(el=>data.errorChecks[el.dataset.error]=el.checked);
    data.currentStage=currentStage;data.highestStage=highestStage;
    try{localStorage.setItem(KEY,JSON.stringify(data));}catch(_){showStatus('Nie udało się zapisać danych lokalnie. Pobierz kartę po zakończeniu.');}
  }
  function load(){
    try{
      const data=JSON.parse(localStorage.getItem(KEY)||'{}');
      fields.forEach(id=>{if(Object.prototype.hasOwnProperty.call(data,id))setValue(id,data[id]);});
      $$('[data-review]').forEach(el=>el.checked=Boolean(data.reviewChecks?.[el.dataset.review]));
      $$('[data-error]').forEach(el=>el.checked=Boolean(data.errorChecks?.[el.dataset.error]));
      highestStage=Math.max(1,Math.min(6,Number(data.highestStage)||1));
      currentStage=Math.max(1,Math.min(highestStage,Number(data.currentStage)||1));
    }catch(_){localStorage.removeItem(KEY);}
    updateRisk();setStage(currentStage);
  }
  function showStatus(message){const node=$('#status');node.textContent=message;node.hidden=false;window.clearTimeout(showStatus.timer);showStatus.timer=window.setTimeout(()=>node.hidden=true,3800);}
  function setStage(stage){
    currentStage=stage;
    $$('.stage').forEach(el=>{const active=Number(el.dataset.stage)===stage;el.hidden=!active;el.classList.toggle('active',active);});
    $$('[data-go]').forEach(btn=>{const n=Number(btn.dataset.go);btn.disabled=n>highestStage;btn.classList.toggle('active',n===stage);btn.classList.toggle('done',n<highestStage);});
    $('#progress-label').textContent=stage+' / 6';
    $('#progress-bar').style.width=(stage/6*100)+'%';
    window.scrollTo({top:0,behavior:'smooth'});
    save();
  }
  function updateRisk(){
    const level=value('risk-level'),guide=$('#risk-guide'),wrap=$('#risk-confirm-wrap');
    guide.className='risk-guide'+(level?' '+level:'');
    const copy={
      green:'Niskie ryzyko: dobry punkt startu. Nadal sprawdź wynik, ale możesz zacząć od prostego zadania na publicznych lub własnych, niepoufnych danych.',
      yellow:'Umiarkowane ryzyko: AI może przygotować szkic lub analizę. Człowiek sprawdza fakty, kontekst i zatwierdza wynik przed użyciem.',
      red:'Wysokie ryzyko: nie wklejaj danych wrażliwych do niezatwierdzonego narzędzia i nie deleguj modelowi decyzji. Zmień zadanie na przykład syntetyczny, anonimizuj dane lub użyj środowiska zatwierdzonego przez organizację.'
    };
    guide.textContent=copy[level]||'Wybierz poziom ryzyka, aby zobaczyć wskazówki.';
    wrap.hidden=level!=='red';
  }
  function validate(stage){
    if(stage===1){
      if(!value('task-name')||!value('task-goal')||!value('risk-level'))return 'Uzupełnij nazwę zadania, oczekiwany rezultat i poziom ryzyka.';
      if(value('risk-level')==='red'&&!value('risk-confirm'))return 'Najpierw przenieś zadanie na dane testowe / zatwierdzone środowisko i potwierdź zabezpieczenia.';
    }
    if(stage===2&&(!Number(value('baseline-minutes'))||!$('#baseline-minutes').validity.valid||!value('baseline-quality')||!value('done-criteria')))return 'Zapisz czas bez AI, jakość obecnego wyniku i kryteria dobrej pracy.';
    if(stage===3&&(!value('source-context')||!value('task-constraints')||!value('prompt-output')))return 'Dodaj kontekst i ograniczenia, a następnie zbuduj polecenie przed przejściem dalej.';
    if(stage===4){
      if(!value('ai-output'))return 'Wklej odpowiedź AI, aby móc ją ocenić.';
      const timeFields=['ai-prep-minutes','ai-generation-minutes','ai-review-minutes','ai-fix-minutes'];
      if(timeFields.some(id=>value(id)===''||!$('#'+id).validity.valid))return 'Wpisz rzeczywisty czas przygotowania, generowania, weryfikacji i poprawek. Jeśli dany etap trwał zero minut, wpisz 0.';
      const unchecked=$$('[data-review]').filter(el=>!el.checked);
      if(unchecked.length)return 'Przejdź przez całą listę kontroli. Jeśli punkt nie ma zastosowania, świadomie to uzasadnij.';
    }
    if(stage===5&&(!value('ai-quality')||!value('ai-ready')))return 'Oceń jakość wyniku i zdecyduj, czy jest gotowy do użycia.';
    if(stage===6&&(!value('next-step')||!value('success-criteria')||!value('review-date')))return 'Zapisz pierwszy krok, kryterium sukcesu i datę przeglądu.';
    return '';
  }
  function buildPrompt(){
    const prompt=[
      'Wykonaj zadanie, ale nie zgaduj i nie uzupełniaj luk fikcyjnymi informacjami.',
      '',
      'ZADANIE:',value('task-name'),
      'OCZEKIWANY REZULTAT:',value('task-goal'),
      'MATERIAŁY I POTWIERDZONE FAKTY:',value('source-context'),
      'OGRANICZENIA:',value('task-constraints'),
      'KRYTERIA DOBREGO WYNIKU:',value('done-criteria'),
      'FORMAT:',value('output-format'),
      '',
      'ZASADY WYKONANIA:',
      '1. Oddziel fakty ze źródła od własnych wniosków.',
      '2. Nie wymyślaj dat, liczb, nazw, cytatów, polityk ani źródeł.',
      '3. Jeśli brakuje informacji, wypisz pytania lub oznacz brak zamiast zgadywać.',
      '4. Na końcu dodaj krótką sekcję: „Co człowiek powinien sprawdzić przed użyciem?”.',
      '5. Przygotuj wynik zgodnie z kryteriami i formatem, bez zbędnego wstępu.'
    ].join('\n');
    $('#prompt-output').value=prompt;save();return prompt;
  }
  async function copyText(text){
    try{await navigator.clipboard.writeText(text);showStatus('Skopiowano. Wklej polecenie do wybranego narzędzia AI.');}
    catch(_){const temp=document.createElement('textarea');temp.value=text;document.body.appendChild(temp);temp.select();document.execCommand('copy');temp.remove();showStatus('Skopiowano polecenie.');}
  }
  function minutes(id){const n=Number(value(id));return Number.isFinite(n)&&n>=0?n:0;}
  function calculate(){
    const baseline=minutes('baseline-minutes');
    const ai=minutes('ai-prep-minutes')+minutes('ai-generation-minutes')+minutes('ai-review-minutes')+minutes('ai-fix-minutes');
    const saved=baseline-ai;
    const baseQ=Number(value('baseline-quality')),aiQ=Number(value('ai-quality')),ready=value('ai-ready')==='yes';
    const qualityDelta=aiQ-baseQ;
    let cls='warning',heading='Brak przewagi czasowej w tej próbie.',explanation='AI nie skróciło całego procesu. Możesz poprawić polecenie, uprościć kontrolę lub wybrać inne zadanie.';
    if(!ready||qualityDelta<0){cls='alert';heading='Nie wdrażaj jeszcze tego wyniku.';explanation='Wynik nie jest gotowy albo jego jakość spadła. Popraw polecenie i ponownie sprawdź rezultat. Nie licz oszczędności kosztem jakości.';}
    else if(saved>0&&qualityDelta>=0){cls='success';heading='W tej próbie AI dało realną oszczędność czasu.';explanation='Cały proces z AI był krótszy, a oceniona jakość nie spadła. Powtórz test na kilku podobnych zadaniach, zanim uznasz to za stały efekt.';}
    else if(qualityDelta>0){cls='success';heading='AI poprawiło jakość, ale nie skróciło czasu.';explanation='To może być wartościowe, jeśli wyższa jakość jest ważniejsza niż czas. Sprawdź, czy dodatkowy koszt jest uzasadniony.';}
    const percent=baseline>0?Math.round(saved/baseline*100):0;
    $('#result-card').className='result-card '+cls;
    $('#result-card').innerHTML='<h3>'+heading+'</h3><p>'+explanation+'</p><div class="metric-grid"><div class="metric"><strong>'+baseline+' min</strong><span>Bez AI</span></div><div class="metric"><strong>'+ai+' min</strong><span>Przygotowanie + AI + weryfikacja + poprawki</span></div><div class="metric"><strong>'+(saved>0?'+':'')+saved+' min</strong><span>'+(saved>0?'Czas odzyskany':saved<0?'Dodatkowy czas':'Różnica czasu')+'</span></div></div><p>Jakość: '+baseQ+'/5 bez AI → '+aiQ+'/5 z AI. Różnica: '+(qualityDelta>0?'+':'')+qualityDelta+'. '+(saved>0?'Zmiana czasu: '+percent+'%.':'')+'</p>';
    save();return {baseline,ai,saved,percent,baseQ,aiQ,qualityDelta,ready,heading,explanation};
  }
  function reportText(){
    const result=calculate();
    return [
      '# Mój eksperyment produktywności z AI','',
      '## 1. Zadanie','- Zadanie: '+value('task-name'),'- Rezultat: '+value('task-goal'),'- Częstotliwość: '+value('task-frequency'),'- Ryzyko: '+value('risk-level'),'',
      '## 2. Punkt wyjścia','- Czas bez AI: '+result.baseline+' min','- Jakość bez AI: '+result.baseQ+'/5','- Kryteria dobrej pracy: '+value('done-criteria'),'',
      '## 3. Materiał i polecenie','### Kontekst',value('source-context'),'### Ograniczenia',value('task-constraints'),'### Prompt',value('prompt-output'),'',
      '## 4. Wynik i kontrola','### Odpowiedź AI',value('ai-output'),'### Lista kontroli',...$$('[data-review]').map(el=>'- ['+(el.checked?'x':' ')+'] '+el.parentElement.innerText.trim()),'### Czas','- Przygotowanie kontekstu i promptu: '+minutes('ai-prep-minutes')+' min','- Generowanie: '+minutes('ai-generation-minutes')+' min','- Weryfikacja: '+minutes('ai-review-minutes')+' min','- Poprawki: '+minutes('ai-fix-minutes')+' min','',
      '## 5. Porównanie','- Czas całkowity AI: '+result.ai+' min','- Różnica: '+result.saved+' min','- Jakość bez AI: '+result.baseQ+'/5','- Jakość z AI: '+result.aiQ+'/5','- Gotowe do użycia: '+(result.ready?'tak':'nie'),'- Wniosek: '+result.heading,'',
      '## 6. Eksperyment na 7 dni','- Pierwszy krok: '+value('next-step'),'- Częstotliwość: '+value('test-frequency'),'- Kryterium sukcesu: '+value('success-criteria'),'- Data przeglądu: '+value('review-date'),'- Co zostaje pod kontrolą człowieka: '+value('human-boundary'),'','### Instrukcja Partnera Postępu',value('partner-prompt'),'',
      '## Zastrzeżenie','To wynik jednej próby, nie gwarancja przyszłej oszczędności. Powtórz porównanie na kilku podobnych zadaniach.',''
    ].join('\n');
  }
  function downloadReport(){
    const text=reportText(),blob=new Blob([text],{type:'text/markdown;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download='moj-eksperyment-produktywnosc-ai.md';a.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function renderFinal(){const node=$('#final-report');node.textContent='Gotowe do zapisania. Karta zawiera zadanie, punkt wyjścia, prompt, odpowiedź AI, listę kontroli, pomiar i plan na 7 dni.';}
  function bind(){
    $$('[data-next]').forEach(btn=>btn.addEventListener('click',()=>{const from=currentStage,error=validate(from);if(error){showStatus(error);return;}highestStage=Math.max(highestStage,Number(btn.dataset.next));setStage(Number(btn.dataset.next));}));
    $$('[data-prev]').forEach(btn=>btn.addEventListener('click',()=>setStage(Number(btn.dataset.prev))));
    $$('[data-go]').forEach(btn=>btn.addEventListener('click',()=>{const n=Number(btn.dataset.go);if(n>highestStage)return;
      for(let stage=1;stage<n;stage++){
        const error=validate(stage);
        if(error){setStage(stage);showStatus(error);return;}
      }
      setStage(n);}));
    $('#risk-level').addEventListener('change',()=>{updateRisk();save();});
    $('#risk-confirm').addEventListener('change',save);
    $('#load-sample').addEventListener('click',()=>{Object.entries(sample).forEach(([id,v])=>setValue(id,v));updateRisk();save();showStatus('Wczytano fikcyjny przykład. Zmień go, jeśli chcesz pracować na własnym zadaniu.');});
    $('#build-prompt').addEventListener('click',()=>{if(!value('task-name')||!value('source-context')||!value('task-constraints')||!value('done-criteria')){showStatus('Uzupełnij zadanie, kontekst, ograniczenia i kryteria jakości.');return;}buildPrompt();showStatus('Polecenie gotowe. Skopiuj je do wybranego AI.');});
    $('#copy-prompt').addEventListener('click',()=>{const prompt=value('prompt-output')||buildPrompt();copyText(prompt);});
    $('#check-errors').addEventListener('click',()=>{const checked=$$('[data-error]:checked').map(el=>el.dataset.error).sort();const correct=['delivery','price','warranty'];const good=checked.length===3&&correct.every((x,i)=>x===checked[i]);const feedback=$('#error-feedback');feedback.className='feedback '+(good?'good':'bad');feedback.textContent=good?'Dobrze. Wszystkie trzy rozbieżności znalezione: cena, termin dostawy i okres gwarancji.':'Jeszcze nie. Porównaj każdą liczbę ze źródłem: 1 899 PLN, do 5 dni roboczych, 24 miesiące gwarancji.';save();});
    $('#calculate-result').addEventListener('click',()=>{if(!value('ai-quality')||!value('ai-ready')){showStatus('Oceń jakość i gotowość wyniku przed porównaniem.');return;}calculate();});
    $('#build-partner-prompt').addEventListener('click',()=>{
      const prompt=[
        'Pełnij rolę mojego życzliwego, rzeczowego Partnera Postępu podczas siedmiodniowego testu.',
        'Nie zakładaj, że wykonałem zadanie. Nie dopisuj postępów, których sam nie potwierdziłem.',
        'Gdy wrócę z aktualizacją, zadawaj jedno konkretne pytanie naraz: co przetestowałem, ile trwało całe zadanie, jaka była jakość i co wymagało poprawy?',
        'Pomóż mi porównać wyniki z kryterium sukcesu. Jeśli brakuje danych, nazwij brak zamiast zgadywać.',
        'Nie oceniaj mnie, nie wywieraj presji i przypominaj, że mogę zmniejszyć zakres lub zakończyć test.',
        '',
        'MÓJ EKSPERYMENT:',
        'Zadanie: '+value('task-name'),
        'Pierwszy krok: '+value('next-step'),
        'Kryterium sukcesu: '+value('success-criteria'),
        'Przegląd: '+value('review-date'),
        'Granica odpowiedzialności człowieka: '+value('human-boundary'),
        '',
        'Po siedmiu dniach przygotuj krótkie podsumowanie: liczba prób, czas całkowity, jakość, błędy, wnioski oraz decyzja: utrzymać, poprawić czy zakończyć.'
      ].join('\n');
      $('#partner-prompt').value=prompt;save();showStatus('Instrukcja gotowa. Skopiuj ją do wybranego asystenta AI.');
    });
    $('#copy-partner-prompt').addEventListener('click',()=>copyText(value('partner-prompt')||'Najpierw kliknij „Przygotuj instrukcję”.'));
    $('#download-report').addEventListener('click',downloadReport);
    $('#copy-report').addEventListener('click',()=>copyText(reportText()));
    $('#clear-data').addEventListener('click',()=>{if(!window.confirm('Wyczyścić wszystkie odpowiedzi zapisane w tej przeglądarce?'))return;localStorage.removeItem(KEY);window.location.reload();});
    fields.forEach(id=>{const el=$('#'+id);if(el)el.addEventListener('input',()=>{if(id==='prompt-output')return;save();});});
    $$('[data-review],[data-error]').forEach(el=>el.addEventListener('change',save));
  }
  bind();load();renderFinal();
})();