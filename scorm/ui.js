
let ticker,remaining=90,endAt;
function popup(name,html){
 const dlg=$('#panel');
 dlg.innerHTML='<div class="mtop"><h2 id="panelTitle">'+esc(name)+'</h2>'+btn(icon('close'),'close','plain','aria-label="Zamknij" autofocus')+'</div><div class="mbody">'+html+'</div>';
 if(!dlg.open)dlg.showModal();dlg.scrollTop=0;
}
function contents(){popup('Spis treści',chapters.map((t,j)=>`<details ${chapter(p())===j?'open':''}><summary>${pad(j+1)} &nbsp; ${t}</summary><div class="inside toc">${title.map((l,i)=>chapter(i)===j?btn(pad(i+1)+' &nbsp; '+l+(s.seen.includes(i)?icon('check'):''),'go:'+i,'item '+(i===p()?'here':''),'aria-label="'+l+(s.seen.includes(i)?', odwiedzono':'')+'"'):'').join('')}</div></details>`).join('')+'<p class="small">Znacznik oznacza odwiedzony ekran. O zaliczeniu decyduje wynik sprawdzianu.</p>'+statusBox())}
function help(){popup('Pomoc i zapis',lead('Do przechodzenia między ekranami użyj przycisków na dole lub strzałek na klawiaturze. Spis treści umożliwia powrót do wybranego tematu.')+tip('Sesja',$('#sync').textContent)+(lms.active?'<p>Przyciskiem „Zakończ sesję w LMS” zapiszesz postęp i zamkniesz połączenie z platformą. W trybie przeglądu wynik pozostaje bez zmian.</p>': '<p>W trybie lokalnym wynik jest zapisywany wyłącznie w tej przeglądarce, o ile pozwalają na to jej ustawienia. Aby odnotować wynik na platformie, uruchom kurs z jej poziomu.</p>')+reminder+'<p>Nie wpisuj danych poufnych. Wyczyszczenie notatek usuwa lokalne wpisy, ćwiczenia i pomiary. Wynik testu pozostaje bez zmian. W formularzu narzędzia użyj „Zapisz wpis” przed zamknięciem.</p><div class="actions">'+btn('Pobierz kartę','card','green')+btn('Wyczyść notatki','clear')+(lms.active?btn('Zakończ sesję w LMS','finish'):'')+'</div><p></p>'+details('Materiały i licencje','<p>Adaptacja kursowa warsztatu NAVI na podstawie materiałów silentmichal. Metody i źródła zebrano na ekranie 29. Fotografie z serwisu Unsplash. Kroje pisma Manrope i Lora na licencji SIL OFL.</p><pre>'+esc(credits)+'</pre>'))}
function drawTimer(){if($('#timer')){$('#timer').textContent=pad(Math.floor(remaining/60))+':'+pad(remaining%60);$('#timeBtn').textContent=ticker?'Pauza':remaining===90?'Start':remaining?'Wznów':'Ponownie'}}
function stop(){clearInterval(ticker);ticker=null;drawTimer()}
function timer(){
 if(ticker)return stop();
 if(!remaining)remaining=90;endAt=Date.now()+remaining*1000;
 ticker=setInterval(()=>{remaining=Math.max(0,Math.ceil((endAt-Date.now())/1000));if(!remaining){stop();flash('90 sekund minęło. Zapisz wynik.')}drawTimer()},200);drawTimer()
}
function render(i,focus=true){
 if(i<0||i>last)return;
 if($('#panel').open)$('#panel').close();
 if(s.i!==i)stop();s.i=i;mark();
 let home=i===0,j=chapter(i);
 $('#app').innerHTML=`<header class="top"><button type="button" class="brand" data-action="go:0" aria-label="NAVI, strona tytułowa"><span>✳︎</span>NAVI</button><div class="bar"></div>${btn(icon('menu')+'<span>Spis treści</span>','menu','plain','aria-label="Spis treści"')}<div class="space"></div>${btn(icon('grid')+'<span>Narzędziownik</span>','tools','plain','aria-label="Narzędziownik"')}${btn(icon('book')+'<span>Moja karta</span>','notes','plain','aria-label="Moja karta"')}${btn('?','help','help','aria-label="Pomoc i zapis"')}${document.fullscreenEnabled?btn(icon('expand'),'full','plain','aria-label="Przełącz pełny ekran"'):''}</header>
 ${NaviCases.bar()}<main data-lesson="${i}" tabindex="-1" class="${home?'cover':'page'}">${home?lesson(0):`<article class="wrap"><div class="kicker">${label('Moduł '+pad(j+1)+' &nbsp; / &nbsp; '+chapters[j])}<span>${pad(i+1)} / ${title.length}</span></div><h1>${title[i]}</h1>${lesson(i)}<div class="endspace"></div></article>`}</main>
 <footer><div class="rail" aria-label="Pozycja w kursie">${chapters.map((t,j)=>btn('<i style="width:'+Math.min(100,Math.max(0,(i-begins[j]+1)/((begins[j+1]||title.length)-begins[j])*100))+'%"></i>','go:'+begins[j],'segment','title="'+esc(t)+'" aria-label="Moduł '+(j+1)+'. '+esc(t)+'"')).join('')}</div>
 <div class="foot">${home?'<div class="stats">8 modułów <i></i> 31 ekranów <i></i> 5 przykładów</div>':btn(icon('prev')+'Wstecz','go:'+(i-1),'plain')}<div class="space"></div><button id="sync" aria-label="Stan zapisu i pomoc" data-action="help" type="button"></button>${home?btn('Plan kursu '+icon('menu'),'menu','plain'):i===last?btn('Spis treści','menu','green'):btn((i===29&&!s.done?'Sprawdź wynik':i===28?'Do testu':'Dalej')+icon('next'),i===29&&!s.done?'grade':'go:'+(i+1),'green')}</div></footer>`;
 document.title=title[i]+' · NAVI';info();drawTimer();if(focus)$('main').focus({preventScroll:true});
}
function notes(){popup('Moja karta pracy',lead('Zachowaj swoje notatki, formularze, tabelę pomiarów i polecenia. Kartę możesz później uzupełnić bez logowania do platformy.')+quote('Eksperyment',esc(promise()))+'<div class="actions">'+btn(icon('down')+'Pobierz kartę','card','green')+btn('Pobierz terminy (.ics)','calendar')+'</div><p>'+jump(26,'Uzupełnij eksperyment')+'</p><p>'+jump(27,'Przejdź do pomiarów')+'</p>'+reminder+statusBox()+btn('Ustawienia i pomoc','help'))}
function confirmDialog(title,msg,act){popup(title,'<p>'+msg+'</p><div class="actions">'+btn('Anuluj','close')+btn('Potwierdź',act,'green')+'</div>')}
function grade(){
 let n=quiz.findIndex((q,j)=>!Number.isInteger(s.q[j]));
 if(n>=0){$('#q'+n+' input').focus();$('#q'+n).scrollIntoView({block:'center'});flash('Uzupełnij pytanie '+(n+1)+'.');return}
 s.done=true;s.attempts++;s.best=Math.max(s.best||0,quiz.filter((v,j)=>s.q[j]===v[2]).length*10);render(29)
}
document.addEventListener('input',e=>{
 let t=e.target,k=t.dataset.k;
 if(t.dataset.q!==undefined){s.q[+t.dataset.q]=+t.value;save();$('#filled').textContent='Udzielone odpowiedzi • '+s.q.filter(x=>Number.isInteger(x)).length+' z 10';return}
 if(!k)return;
 d[k]=t.type==='checkbox'?t.checked:t.value;keep();
 if($('#built'))$('#built').textContent=buildPrompt();
 if($('#calc'))$('#calc').innerHTML=calc();
 if($('#promise')){$('#promise').textContent=promise();$('.dates').textContent=displayDay(7)+' i '+displayDay(30)}
 if($('#delta'))$('#delta').innerHTML=delta()
});
document.addEventListener('click',e=>{
 let b=e.target.closest('button[data-action]');if(!b)return;
 const [act,k,x,y]=b.dataset.action.split(':'),n=+k;
 switch(act){
 case 'go':render(n);break;
 case 'close':$('#panel').close();break;
 case 'help':help();break;
 case 'menu':contents();break;
 case 'tools':library();break;
 case 'tool':openTool(n,x==null?-1:+x);break;
 case 'del':confirmDialog('Usunąć wpis?','Tej zmiany nie można cofnąć.','remove:'+n);break;
 case 'remove':d.entries.splice(n,1);keep();library();break;
 case 'notes':notes();break;
 case 'clear':confirmDialog('Wyczyścić notatki?','Usuniesz swoje prywatne wpisy w tej przeglądarce, łącznie z wynikami pomiarów i formularzami.','erase');break;
 case 'erase':d={};keyNames={};remaining=90;stop();keep();render(p());flash('Notatki usunięte.');break;
 case 'timer':timer();break;
 case 'zero':remaining=90;stop();break;
 case 'step':case 'sample':case 'zeros':{
 if(act==='step'){let a=board(k);if(a[x]+(+y)<0||sum(k)+(+y)>10)break;a[x]+=+y;d[k]=a}
 else if(act==='sample'){if((sum('wish')||sum('week'))&&!confirm('Zastąpić obecny podział żetonów przykładem?'))break;d.wish=NaviCases.story.wish.slice();d.week=NaviCases.story.weekTokens.slice()}else{delete d.wish;delete d.week}
 keep();$('.auction').outerHTML=auction();let ref=$('[data-action="'+b.dataset.action+'"]');if(ref?.disabled)ref=$('[data-action="step:'+k+':'+x+':'+(-y)+'"]');ref?.focus({preventScroll:true});break}
 case 'pick':{d['c'+k]=+x;keep();let q=b.closest('.question'),container=document.createElement('div');container.innerHTML=lesson(p());q.replaceWith(container.querySelector('.question'));$('[data-action="'+b.dataset.action+'"]').focus({preventScroll:true});$('.answer').scrollIntoView({block:'nearest'});break}
 case 'example':if(pFields.some((v,j)=>d['pr'+j]))confirmDialog('Zastąpić pola przykładem?','Pięć wpisanych wartości zostanie zastąpionych.','fill');else fillExample();break;
 case 'fill':fillExample();break;
 case 'copy':copy(b.previousElementSibling.textContent);break;
 case 'copybuilt':copy(buildPrompt());break;
 case 'full':(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>flash('Pełny ekran jest niedostępny.'));break;
 case 'grade':grade();break;
 case 'retry':s.q=[];s.done=false;render(29);break;
 case 'card':exportCard();break;
 case 'calendar':calendar();break;
 case 'finish':confirmDialog('Zakończyć sesję?','Po zamknięciu połączenia wróć do platformy. Pobierz wcześniej kartę, jeśli chcesz zachować notatki poza tym urządzeniem.','exit');break;
 case 'exit':$('#panel').close();endSession();break;
 }
});
function fillExample(){pFields.forEach(([,x],j)=>d['pr'+j]=NaviCases.sample(NaviCases.id||'marta').course['pr'+j]);keep();render(14)}
document.addEventListener('keydown',e=>{
 if(document.querySelector('.study-dialog[open]')||lms.ended||$('#panel').open||e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.target.closest('textarea,input,select,summary'))return;
 if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();render(p()+(e.key==='ArrowRight'?1:-1))}
});
let personalSession=null;
function present(id){
  if(id){
    personalSession??={s,d,keyNames};
    s={i:s.i,seen:[],best:null,attempts:0,q:[],done:false};
    d=NaviCases.example.course;
    keyNames={};
  }else{
    ({s,d,keyNames}=personalSession);
    personalSession=null;
  }
  remaining=90;stop();render(s.i,false);
}
NaviCases.register(present);
if(NaviCases.id)present(NaviCases.id);else render(s.i,false);

