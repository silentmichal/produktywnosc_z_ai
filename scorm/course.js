
const pFields=[['Rezultat','Napisz szkic odpowiedzi na pytanie o termin rozpoczęcia współpracy.'],['Odbiorca i fakty','Nowy klient studia. Po otrzymaniu briefu koordynator sprawdza dostępność zespołu.'],['Ograniczenia','Nie obiecuj daty ani ceny. Braki oznacz słowami „do potwierdzenia”.'],['Format','Do 70 słów, prosty język, jedno pytanie o brakujący brief.'],['Sprawdzenie','Pod wiadomością dodaj osobną listę informacji do weryfikacji.']];
function buildPrompt(){return pFields.map(([l],j)=>l+' — '+(short(d['pr'+j])||'['+l.toLowerCase()+']')).join('\n\n')}
function lab(j){let c=cases[j];return lead(c.lead)+split('<h2>Dane do zadania</h2><p>'+c.source+'</p>'+quote('Szkic AI do sprawdzenia',c.bad)+promptCard(c.prompt,'Wypróbuj polecenie samodzielnie'),choice('lab'+j,c.ask,c.options,c.key,c.why,tip('Przykład po korekcie',c.good)+details('Wariant do przećwiczenia',c.again))+'<p class="small">Przykład '+(j+1)+' z 5. Wybierz odpowiedź, aby zobaczyć korektę i dodatkowe zadanie.</p>')}
const toolSets=[
 [[0,1,4],'Diagnoza','Raport Marty stale się opóźnia. Najpierw trzeba ustalić, czy problemem jest brak danych, zbyt szeroki zakres czy oczekiwanie na zgodę.','Opisz ostatni przypadek metodą 5W2H. Jeśli problem wraca, zapisz hipotezy według kategorii diagramu Ishikawy i sprawdź jedną na podstawie terminów wpływu danych. Pętla OODA pomaga podjąć krótką decyzję w zmiennej sytuacji.','Zmiana narzędzia do pisania raportów nie skróci oczekiwania na dane z księgowości.'],
 [[2,5,3],'Podział pracy','Dwie osoby poprawiają tę samą ofertę, a nikt nie podejmuje ostatecznej decyzji o wysyłce.','Ustal w RACI, kto wykonuje zadanie (R), kto ponosi ostateczną odpowiedzialność (A), kogo pytamy (C) i kogo informujemy (I). W SIPOC prześledź drogę od dostawcy danych do odbiorcy wyniku. Macierz Eisenhowera wykorzystaj do wyboru kolejności prac.','Przydziel jedną osobę odpowiedzialną za każdą decyzję. AI może przygotować szkic, ale nie przejmuje odpowiedzialności.'],
 [[7,8,6],'Ryzyko','Nowa procedura obsługi zapytań może przyspieszyć pracę. Wciąż nie wiadomo, w jakich sprawach będzie zawodna.','W ćwiczeniu pre-mortem opisz przyczynę wyobrażonej porażki. Cynefin pomaga ocenić, czy wystarczy procedura, potrzebna jest analiza eksperta, mały eksperyment czy szybka stabilizacja. W cyklu PDCA zaplanuj próbę, wykonaj ją, sprawdź wynik i wybierz dalsze działanie.','Gdy brakuje podstaw do klasyfikacji sytuacji, najpierw zbierz informacje. Formularz Cynefin przedstawia cztery podstawowe obszary w uproszczeniu.'],
 [[10,9,11],'Cel i otoczenie','Marta chce zaczynać dzień od najważniejszego zadania. Rano szuka jednak dokumentów i odpowiada na wszystkie powiadomienia.','OKR łączy cel z mierzalnym rezultatem. Przykład celu to spokojny początek dnia. Rezultatem mogą być trzy poranki tygodniowo z ukończonym szkicem przed otwarciem poczty. Sprawdź także warunki pracy i uporządkuj jedno miejsce.','Poziomy zmiany służą tu do autorefleksji. Traktuj swoje odpowiedzi jako hipotezy do sprawdzenia. Ten formularz nie służy diagnozie psychologicznej.']
];
function toolLink(j){return btn('<span><strong>'+tools[j].label+'</strong><small>'+tools[j].description+'</small></span>'+icon('next'),'tool:'+j,'tlink')}
function toolkit(j){let [ids,lab,a,b,c]=toolSets[j];return lead(a)+split('<h2>'+lab+'</h2><p>'+b+'</p>'+tip('Na co uważać',c),label('Wybierz formularz')+ids.map(toolLink).join('')+'<p class="small">Każdy formularz zawiera instrukcję, przykład i miejsce na Twój wpis. Do wszystkich 12 narzędzi wrócisz z górnego menu.</p>')}
let activeTool,entry;
function openTool(j,id=-1){
 activeTool=j;entry=id;let t=tools[j],v=(d.entries||[])[id]||{};
 popup(t.label,lead(t.summary)+tip('Kiedy użyć',t.when)+'<ol>'+t.steps.map(k=>'<li>'+k+'</li>').join('')+'</ol>'+details('Zobacz wypełniony przykład',t.fields.map(f=>'<p><strong>'+esc(f.label)+'</strong><br>'+esc(t.sampleData[f.id]).replaceAll('\n','<br>')+'</p>').join(''))+
 '<form id="tf"><label class="field">Nazwa wpisu<input name="name" required maxlength="120" value="'+esc(v.name)+'" placeholder="Np. Raport tygodniowy"></label>'+t.fields.map(f=>`<label class="field">${esc(f.label)}<textarea name="${f.id}" maxlength="1600" placeholder="${esc(f.placeholder)}">${esc(v[f.id])}</textarea></label>`).join('')+reminder+'<button class="green">Zapisz wpis</button> '+btn('Anuluj','tools')+'</form>');
 $('#tf').onsubmit=e=>{e.preventDefault();let v=Object.fromEntries(new FormData(e.target));if(!v.name.trim())return;d.entries??=[];d.entries[id<0?d.entries.length:id]={...v,tool:j};keep();library()}
}
function library(filter='all'){
 let entries=d.entries||[];
 popup('Narzędziownik',label('Moje wpisy · '+entries.length)+(entries.length?'<select aria-label="Filtr narzędzi" id="filter"><option value="all">Wszystkie narzędzia</option>'+tools.map((t,j)=>`<option value="${j}" ${j==filter?'selected':''}>${t.label}</option>`).join('')+'</select>':'<p>Otwórz narzędzie i zapisz pierwszy wpis.</p>')+entries.map((e,j)=>filter==='all'||filter==e.tool?'<div class="saved">'+btn(esc(e.name)+' · '+tools[e.tool].label,'tool:'+e.tool+':'+j,'jump')+btn('Usuń','del:'+j)+'</div>':'').join('')+toolSets.map(([ids,name])=>'<h3>'+name+'</h3>'+ids.map(toolLink).join('')).join(''));
 if($('#filter'))$('#filter').onchange=e=>library(e.target.value)
}
const board=t=>d[t]||[0,0,0,0,0,0],sum=t=>board(t).reduce((a,b)=>a+b,0),ready=()=>sum('wish')===10&&sum('week')===10;
function auction(){
 const step=(k,x,j)=>btn(x>0?'+':'−','step:'+k+':'+j+':'+x,'round','aria-label="'+(x>0?'Dodaj':'Odejmij')+' żeton, '+cats[j]+', '+(k==='wish'?'chcę':'zwykle')+'" '+((x<0&&!board(k)[j]||x>0&&sum(k)===10)?'disabled':''));
 return `<div class="auction"><div class="arow head"><b>Obszar</b><strong>Chcę · ${sum('wish')}/10</strong><strong>Zwykle · ${sum('week')}/10</strong></div>${cats.map((l,j)=>`<div class="arow"><b>${l}</b>${['wish','week'].map(k=>`<div>${step(k,-1,j)}<strong>${board(k)[j]}</strong>${step(k,1,j)}</div>`).join('')}</div>`).join('')}<div class="saved"><small aria-live="polite">${ready()?'Gotowe. Przejdź do porównania.':'Pozostało '+(10-sum('wish'))+' i '+(10-sum('week'))+' żetonów.'}</small><div>${btn('Przykład','sample','jump')} ${btn('Wyzeruj','zeros','jump')}</div></div></div>`
}
function compare(){
 if(!ready())return lead('Do porównania potrzebujesz po 10 żetonów w obu kolumnach. Wróć do aukcji albo zobacz poniższy przykład Marty.')+btn('Przejdź do aukcji','go:4','green')+'<p></p>'+compareInner([3,2,1,2,1,1],[1,1,0,3,4,1],true);
 return compareInner(board('wish'),board('week'),false)
}
function compareInner(a,b,demo){
 const diff=a.map((v,j)=>v-b[j]),index=diff.map(Math.abs).indexOf(Math.max(...diff.map(Math.abs))),c=cats[index],v=diff[index];
 const q=v>0?'Jaką czynność możesz skrócić, aby zyskać więcej uwagi w obszarze „'+c+'”?':v<0?'Obszar „'+c+'” pochłania więcej uwagi niż chcesz. Co stracisz, jeśli go ograniczysz?':'Co może zakłócić obecną równowagę?';
 const fixed=source.live.fixedOptions.filter((x,j)=>d['fixed'+j]).join(', ');
 return split(label(demo?'Przykład Marty':'Twój wynik')+'<p class="key">Chcę <i></i> Zwykle <i></i></p>'+cats.map((t,j)=>`<div class="bars"><div>${t}<b>${a[j]} / ${b[j]}</b></div><i style="width:${a[j]*10}%"></i><i style="width:${b[j]*10}%"></i></div>`).join(''),quote('Adwokat diabła',q)+field('cost','Jaki koszt zmiany możesz zaakceptować?','Późniejsza odpowiedź na sprawy bez terminu','area')+promptCard('Sprawdź mój plan. W każdej parze pierwsza liczba oznacza pożądany rozkład uwagi, druga typowy tydzień. '+cats.map((t,j)=>t+' '+a[j]+'/'+b[j]).join(', ')+'. Stałe zobowiązania to '+(demo?'grafik pracy':fixed||'obszary do ustalenia')+'. Zadaj jedno pytanie o realność zmiany. Po odpowiedzi zaproponuj mały test na 7 dni i nazwij jego koszt.')+'<p class="small">Przy takim samym wyniku w kilku obszarach pytanie dotyczy pierwszego z nich.</p>')
}

