
const measures=['Liczba podobnych zadań w tygodniu','Średni czas na zadanie z kontrolą (min)','Ile zadań zawierało błąd?','Ile z 3 priorytetów udało się wykonać?','Poczucie przeciążenia (1–10)'];
const periods=['Start','Dzień 7','Dzień 30'];
function measure(){
 return `<div class="measure">${['Pomiar',...periods].map(n=>'<strong>'+n+'</strong>').join('')}${measures.map((m,j)=>'<span>'+m+'</span>'+periods.map((t,n)=>{let k='measure'+j+n;keyNames[k]=t+' • '+m;return `<input type="number" data-k="${k}" min="${j===4?1:0}" max="${[9999,10080,9999,3,10][j]}" step="${j===1?0.1:1}" aria-label="${t+', '+m}" value="${esc(d[k])}">`}).join('')).join('')}</div><p class="small">Porównuj ostatnie 7 dni w każdym okresie. Przy przeciążeniu 1 oznacza spokój, a 10 skrajne przeciążenie. Nieznane wartości zostaw puste.</p><div id="delta">${delta()}</div>`
}
function num(x){return x===''||x==null?NaN:+x}
const fmt=n=>Number(n.toFixed(2)).toLocaleString('pl-PL');
function delta(){
 let txt=[];
 for(let n=0;n<3;n++){
 let [count,time,err,pri,str]=measures.map((_,j)=>num(d['measure'+j+n]));
 if([count,time,err,pri,str].some((x,j)=>!isNaN(x)&&(x<(j===4?1:0)||x>[9999,10080,9999,3,10][j]||(j!==1&&!Number.isInteger(x))))||err>count){return tip('Popraw wpisy','Sprawdź zakresy pól. Liczba zadań z błędem nie może przekraczać liczby zadań.')}
 if(count>0){let b=num(d.measure10),r=[];if(!isNaN(err))r.push('zadania z błędem '+fmt(err/count*100)+'%');if(n&&num(d.measure00)>0&&!isNaN(time+b))r.push('różnica czasu na zadanie '+fmt(b-time)+' min');if(r.length)txt.push(periods[n]+' — '+r.join(', ')+'.')}
 }return txt.length?tip('Porównanie',txt.join('<br>')+'<br>Ujemna różnica oznacza dłuższą pracę.'):''
}
const numbers=[['Liczba zadań w tygodniu',5],['Czas bez AI na zadanie (min)',15],['Przygotowanie i praca z AI (min)',4],['Weryfikacja i poprawki (min)',5],['Jednorazowe wdrożenie (min)',15]];
function calc(){
 let [a,b,c,e,f]=numbers.map(([,n],j)=>num(d['n'+j]??n));
 if([a,b,c,e,f].some(n=>!(n>=0&&n<=99999))||!Number.isInteger(a)||!a)return 'Wpisz dodatnią, całkowitą liczbę zadań i nieujemne czasy do 99 999.';
 let each=b-c-e,total=each*a-f;return label('Bilans pierwszego tygodnia')+'<div class="big">'+fmt(total)+' min</div><p>'+fmt(a)+' × ('+fmt(b)+' − '+fmt(c)+' − '+fmt(e)+') − '+fmt(f)+' = '+fmt(total)+' min</p><hr><p>Na jednym zadaniu różnica wynosi '+fmt(each)+' min. Przy tym samym obciążeniu kolejny tydzień bez kosztu wdrożenia da '+fmt(each*a)+' min.</p><p>'+(total>0?'Sprawdź, czy jakość się utrzymała i czy te minuty da się wykorzystać.':total===0?'Wynik jest neutralny. Porównaj jakość i obciążenie.':'W pierwszym tygodniu zmiana kosztuje dodatkowy czas. Sprawdź, który etap można uprościć.')+'</p>'
}
function datePlus(n){let v=d.day||new Date().toLocaleDateString('sv-SE'),dt=new Date(v+'T12:00:00');if(isNaN(dt))dt=new Date();dt.setDate(dt.getDate()+n);return dt.toLocaleDateString('sv-SE')}
const displayDay=n=>datePlus(n).split('-').reverse().join('.');
function promise(){return 'Przez tydzień zlecam AI '+(short(d.task)||'[zadanie]')+'. Osobiście sprawdzam '+(short(d.verify)||'[warunek jakości]')+'. Jeśli odzyskam czas, przeznaczę go na '+(short(d.focus)||'[priorytet]')+'.'}
function calendar(){
 d.day=datePlus(0);keep();
 let stamp=new Date().toISOString().replace(/[:-]|\.\d+/g,'');
 let str=['BEGIN:VCALENDAR','VERSION:2.0','CALSCALE:GREGORIAN','PRODID:-//NAVI//Przeglad//PL'];
 for(let n of [7,30]){let stampDay=datePlus(n).replaceAll('-','');str.push('BEGIN:VEVENT','UID:navi-'+stampDay+'-d'+n+'@navi.invalid','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+stampDay,'DTEND;VALUE=DATE:'+datePlus(n+1).replaceAll('-',''),'SUMMARY:NAVI - przegląd po '+n+' dniach','DESCRIPTION:Porównaj czas i błędy. Zdecyduj co zmienić.','TRANSP:TRANSPARENT','END:VEVENT')}
 dl('NAVI-przeglady.ics',[...str,'END:VCALENDAR',''].join('\r\n'),'text/calendar;charset=utf-8')
}
function endLessons(i){switch(i){
case 25:return lead('Policz czas od początku zadania do akceptacji wyniku. Kalkulator zaczyna od fikcyjnych danych Marty. Zmień wartości i sprawdź, kiedy koszt sprawdzania przewyższy korzyść.')+split(numbers.map(([l,v],j)=>field('n'+j,l,'','number',v,'min="'+(j?0:1)+'" max="99999" step="'+(j?'.1':'1')+'"')).join(''),'<div class="dark" id="calc">'+calc()+'</div>'+details('Jak rozumieć wynik?','<p>Przed użyciem AI Marta potrzebowała 75 minut tygodniowo. Po zmianie zużywa 45 minut na szkice z kontrolą i dodatkowo 15 minut na szablon. Pierwszy tydzień kończy z 15 minutami na plusie. To przykład obliczenia. Rzeczywisty wynik wymaga pomiaru.</p>'));
case 26:d.day||=datePlus(0);if(d.task==null&&d.limit)d.task=d.limit;keep();return lead('Wybierz jedno powtarzalne zadanie i sprawdź zmianę na małej próbie. Zapisz także warunek, przy którym przerwiesz eksperyment.')+split(field('day','Początek eksperymentu','','date',d.day)+field('task','Co zlecasz AI?','szkic odpowiedzi na pięć typowych zapytań')+field('verify','Co sprawdzasz osobiście?','terminy, cenę i ton każdej odpowiedzi')+field('focus','Na co przeznaczysz odzyskany czas?','przygotowanie oferty')+field('target','Po czym poznasz sukces?','Średnio do 10 minut na odpowiedź i zero fałszywych obietnic.')+field('halt','Co spowoduje zatrzymanie próby?','Jedno niepotwierdzone zobowiązanie w wysłanej wiadomości.'),'<div class="paper">'+label('Moja decyzja')+'<p id="promise">'+esc(promise())+'</p>'+btn(icon('down')+'Pobierz kartę','card','green')+'</div>'+tip('Zaplanuj przeglądy','<span class="dates">'+displayDay(7)+' i '+displayDay(30)+'</span>. Pobierz plik i otwórz go w swoim kalendarzu. Zawiera dwa wydarzenia całodniowe bez treści notatek.')+btn(icon('down')+'Daty do kalendarza (.ics)','calendar'));
case 27:return lead('Wróć do tych samych miar po tygodniu i po miesiącu. Jeśli po zakończeniu kursu LMS ogranicza dostęp, użyj pobranej karty pracy.')+measure()+split(details('Dzień 7 • '+displayDay(7),'<p>Sprawdź próbki z obu okresów. Co przyspieszyło, co wymagało poprawek i czy udało się wykorzystać odzyskany czas? Przy zbyt małej próbie przedłuż test bez rozszerzania go na kolejne zadania.</p>'+field('seven','Jedna zmiana na kolejny tydzień','','area'),true),details('Dzień 30 • '+displayDay(30),'<p>Porównaj podobne zadania. Gdy czas się poprawił, a jakość spełnia ustalony warunek, zapisz procedurę. Gdy efekt osłabł, sprawdź nowe koszty. Po przekroczeniu granicy ryzyka zatrzymaj próbę.</p>'+field('thirty','Decyzja po miesiącu i jej uzasadnienie','','area'),true))+btn('Pobierz kartę przeglądów','card','green');
case 28:return lead('Żetony służą do namysłu nad priorytetami. Pomiar czasu i kontrola błędów pozwalają sprawdzić osobisty efekt zmiany. Wynik quizu mówi o rozumieniu zasad.')+split('<h2>Co wiemy z badań?</h2><p>Wang, Wang i Gai (2021) zebrali 21 badań z udziałem 15 907 osób. Połączenie wyobrażenia celu, rozpoznania przeszkody i planu „jeśli–wtedy” miało średnio mały do umiarkowanego efekt na realizację celów (g = 0,336). Możliwe, że ten efekt został przeszacowany ze względu na selekcję publikacji.</p>'+tip('Granice wnioskowania','Badania dotyczą strategii leżącej u podstaw WOOP. Nie oceniały kursu NAVI ani jego wpływu na czas pracy. Wartości w ćwiczeniach to dane przykładowe.'),'<h2>Materiały do pogłębienia</h2>'+[
 ['Program warsztatu NAVI','https://github.com/silentmichal/produktywnosc_z_ai','silentmichal • ćwiczenia i narzędzia'],
 ['Wang, Wang i Gai (2021)','https://doi.org/10.3389/fpsyg.2021.565202','Frontiers in Psychology • metaanaliza'],
 ['WOOP','https://woopmylife.org/','Instrukcja i ćwiczenia metody'],
 ['ASQ • PDCA','https://asq.org/quality-resources/pdca-cycle','Doskonalenie procesu'],
 ['NIST AI 600-1','https://doi.org/10.6028/NIST.AI.600-1','Ryzyka związane z generatywną AI'],
 ['RODO • art. 5','https://eur-lex.europa.eu/eli/reg/2016/679/oj/pol','Zasada minimalizacji danych']
 ].map(([t,url,sub])=>`<a class="ref" href="${url}" target="_blank" rel="noopener noreferrer">${t} ↗<small>${sub}</small></a>`).join('')+'<p class="small">Linki zewnętrzne wymagają internetu. Ćwiczenia i test działają bez niego.</p>');
case 29:return exam();
case 30:return split(lead('Po ostatniej próbie sprawdź wynik i zabierz ze sobą notatki. Pierwszy przegląd zaplanuj po siedmiu dniach.')+statusBox()+quote('Moja decyzja',esc(promise()))+jump(26,'Uzupełnij eksperyment'),pic(8,'Ścieżka wśród wzgórz o poranku')+'<div class="actions">'+btn(icon('down')+'Karta pracy (.html)','card','green')+btn('Kalendarz (.ics)','calendar')+'</div><p>Kartę otworzysz poza platformą. Możesz w niej dopisać wyniki, zapisać nową kopię i wydrukować ją lub zapisać do PDF.</p>'+reminder+(lms.active?btn('Zakończ sesję w LMS','finish'):''));
}}
function statusBox(){return s.best===null?tip('Test czeka na rozwiązanie',jump(29,'Otwórz sprawdzian')):tip((s.best>=80?'Test zaliczony':'Próg zaliczenia to 80%')+' • '+s.best+'%','Najlepszy wynik. '+jump(29,'Wróć do testu'))}
function exam(){
 let filled=s.q.filter(x=>Number.isInteger(x)).length,score=quiz.filter((q,j)=>s.q[j]===q[2]).length*10;
 return (s.done?'<div class="dark result"><div class="big">'+score+'%</div><div><h2>'+(score>=80?'Próg osiągnięty':'Spróbuj ponownie')+'</h2><p>Najlepszy wynik '+s.best+'%. Liczba prób — '+s.attempts+'. Poniżej znajdziesz wyjaśnienia.</p>'+btn('Powtórz test','retry','lime')+'</div></div>':lead('Wybierz jedną odpowiedź w każdym pytaniu, a potem sprawdź wynik. Zaliczasz od 8 na 10. Możesz wrócić do materiału i ponowić próbę. Zachowasz najlepszy wynik.')+(lms.readonly?tip('Tryb przeglądu','W tej sesji LMS nie zapisze nowego wyniku.'):'')+'<p class="small" id="filled">Udzielone odpowiedzi • '+filled+' z 10</p>')+quiz.map(([q,opts,right,why,page],j)=>`<fieldset id="q${j}"><legend>${pad(j+1)}. ${esc(q)}</legend>${opts.map((opt,k)=>`<label class="radio ${s.done&&right===k?'yes':''}"><input type="radio" name="q${j}" data-q="${j}" value="${k}" ${s.q[j]===k?'checked':''} ${s.done?'disabled':''}><b>${letters[k]}</b> ${esc(opt)}</label>`).join('')}${s.done?feedback(s.q[j]===right,'Poprawna odpowiedź '+letters[right]+'. '+why+' '+jump(page,'Powtórz temat')):''}</fieldset>`).join('')+(s.done?btn('Powtórz test','retry'):btn('Sprawdź wynik','grade','green'))
}

