'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s)), pad=x=>String(x).padStart(2,'0');
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
function parse(str,def){try{return JSON.parse(str)||def}catch{return def}}
const lms=(()=>{
 const modern=edition==='2004', key=modern?'API_1484_11':'API';
 let api,active=false,ended=false,start=Date.now(),broken=false,mode='';
 function find(w){for(let j=0;w&&j<40;j++){try{if(w[key])return w[key];if(w.parent===w)break;w=w.parent}catch{break}}}
 if(edition!=='web')try{api=find(window)||find(window.opener)}catch{}
 function call(op,...args){try{return String(api[modern?op:'LMS'+op](...args))}catch{return ''}}
 const ok=(op,...x)=>call(op,...x).toLowerCase()==='true';
 if(api)active=ok('Initialize','');
 const read=n=>active?call('GetValue','cmi.'+n):'';
 const loc=modern?'location':'core.lesson_location',score=modern?'score.':'core.score.',common=modern?'':'core.';
 mode=read(modern?'mode':'core.lesson_mode');
 const readonly=['browse','review'].includes(mode);
 const uid=read(modern?'learner_id':'core.student_id');
 const status=read(modern?'success_status':'core.lesson_status');
 const raw=read(score+'raw'),resume=parse(read('suspend_data'),{});
 function save(state,exit=false){
  if(!active||ended||readonly)return;
  let failed=false;
  const set=(n,v)=>{if(!ok('SetValue','cmi.'+n,String(v)))failed=true};
  const graded=state.best!==null,pass=graded&&state.best>=80;
  set(loc,state.i);set('suspend_data',JSON.stringify(state));
  if(graded){set(score+'min',0);set(score+'max',100);set(score+'raw',state.best);if(modern)set(score+'scaled',(state.best/100).toFixed(2))}
  if(modern){
   set('completion_status',graded?'completed':'incomplete');
   set('success_status',graded?(pass?'passed':'failed'):'unknown');
   set('progress_measure',(graded?1:Math.min(.99,state.seen.length/title.length)).toFixed(3))
  }else set('core.lesson_status',graded?(pass?'passed':'failed'):'incomplete');
  if(exit){
   const t=Math.max(0,Math.round((Date.now()-start)/1000));
   set(common+'session_time',modern?'PT'+t+'S':String(Math.floor(t/3600)).padStart(4,'0')+':'+pad(Math.floor(t/60)%60)+':'+pad(t%60)+'.00');
  }
  set(common+'exit',pass?(modern?'normal':''):'suspend');
  if(!ok('Commit',''))failed=true;
  broken=failed;
 }
 function finish(state){if(!active||ended)return;save(state,true);if(!ok(modern?'Terminate':'Finish',''))broken=true;ended=true}
 return {active,uid,mode,readonly,status,raw,resume,location:read(loc),save,finish,get broken(){return broken},get ended(){return ended}}
})();
const scope='navi.pl.2.'+edition+'.'+(lms.active?('lms.'+Array.from(lms.uid).reduce((v,c)=>Math.imul(31,v)+c.charCodeAt(0)|0,17)):'preview');
let localOK=true;
const locget=(k,d)=>{try{return parse(localStorage.getItem(scope+k),d)}catch{localOK=false;return d}};
const locset=(k,v)=>{try{localStorage.setItem(scope+k,JSON.stringify(v))}catch{localOK=false}};
let s={i:0,seen:[],best:null,attempts:0,q:[],done:false,...(lms.active?lms.resume:locget('.p',{}))};
if(lms.active&&lms.location!==''&&!isNaN(+lms.location))s.i=+lms.location;
if(lms.active&&['passed','failed'].includes(lms.status)&&lms.raw!=='')s.best=Math.max(s.best??0,Number(lms.raw)||0);
if(lms.status==='passed')s.best=Math.max(80,s.best||0);
if(!Number.isInteger(s.i)||s.i<0||s.i>last)s.i=0;
let d=locget('.d',{}), keyNames=locget('.names',{}),counter;
const short=x=>String(x||'').trim();
const keep=()=>{if(NaviCases.id)return;locset('.d',d);locset('.names',keyNames);info()};
function info(){
 const el=$('#sync');if(!el)return;
 const msg=NaviCases.id?'Pokaz bez zapisu':!localOK?'Pamięć niedostępna. Pobierz kartę.':lms.broken?'Błąd zapisu w LMS':lms.readonly?'Tryb przeglądu':lms.active?'SCORM '+edition+' · LMS':edition==='web'?'Zapis lokalny':'Tryb lokalny bez LMS';
 el.textContent=msg;el.classList.toggle('bad',!localOK||lms.broken||(!lms.active&&edition!=='web'));
}
function save(){if(NaviCases.id)return;if(lms.active)lms.save(s);else locset('.p',s);info()}
function mark(){if(!s.seen.includes(s.i))s.seen.push(s.i);save()}
window.addEventListener('pagehide',e=>{if(!e.persisted)lms.finish(personalSession?.s||s);else save()});
window.addEventListener('unload',()=>lms.finish(personalSession?.s||s));
document.addEventListener('visibilitychange',()=>{if(document.hidden&&!lms.ended)save()});
function endSession(){lms.finish(personalSession?.s||s);$('#app').innerHTML=`<div class="wrap"><h1>${lms.broken?'Sprawdź zapis w LMS':'Sesja zakończona'}</h1><p>${lms.broken?'Platforma nie potwierdziła zapisu. Sprawdź wynik w systemie szkoleniowym.':'Możesz zamknąć to okno i wrócić do platformy.'}</p></div>`}
function flash(msg){const n=$('#toast');n.textContent=msg;n.hidden=false;clearTimeout(counter);counter=setTimeout(()=>n.hidden=true,3300)}
function dl(name,str,type){const a=document.createElement('a');a.download=name;a.href=URL.createObjectURL(new Blob([str],{type}));document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),12000)}
async function copy(t){try{await navigator.clipboard.writeText(t);flash('Skopiowano do schowka.')}catch{let a=document.createElement('textarea');a.value=t;($('#panel').open?$('#panel'):document.body).append(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch{}a.remove();if(ok)flash('Skopiowano do schowka.');else popup('Skopiuj zaznaczony tekst','<textarea id="manual" rows="9">'+esc(t)+'</textarea>'),$('#manual').select()}}

