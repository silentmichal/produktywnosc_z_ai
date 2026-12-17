
function exportCard(){
const row=(t,v)=>'<p><b>'+esc(t)+'</b><br>'+esc(v).replaceAll('\n','<br>')+'</p>';
const entry=(k,l)=>`<label>${l}<textarea rows="2">${esc(d[k])}</textarea></label>`;
const table='<table><thead><tr><th>Pomiar</th>'+periods.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+measures.map((m,j)=>'<tr><td>'+m+'</td>'+periods.map((t,n)=>`<td><input type="number" min="${j===4?1:0}" aria-label="${m+' '+t}" value="${esc(d['measure'+j+n])}"></td>`).join('')+'</tr>').join('')+'</tbody></table>';
const notes=Object.entries(keyNames).filter(([k])=>!k.startsWith('measure')&&!['task','verify','focus','day','seven','thirty','target','halt'].includes(k)&&d[k]).map(([k,v])=>row(v,d[k]===true?'Tak':d[k])).join('');
const html=`<!DOCTYPE html><html lang="pl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>NAVI • Moja karta pracy</title><style>
*{box-sizing:border-box}body{font:16px/1.55 system-ui,sans-serif;max-width:850px;margin:auto;padding:3% 5%;color:#113f39;overflow-wrap:anywhere}h1{font-size:clamp(35px,5vw,54px);letter-spacing:-.05em;line-height:1.05}header{border-bottom:3px solid #277567}input,textarea{font:inherit;color:inherit;padding:.5em;width:100%;border:1px solid #90b1a6;border-radius:5px;margin:.25em 0 1em;display:block;field-sizing:content}input{min-width:0;padding:.25em;margin:0}label,b{font-weight:600}textarea{font-weight:400}p,label,tr,summary{break-inside:avoid}button{background:#103f37;color:white;padding:12px 20px;border:0;border-radius:9px;font:inherit;cursor:pointer}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:clamp(12px,2vw,15px)}th,td{padding:.35em;border-bottom:1px solid #acc0b8}th:first-child{width:42%;text-align:left}h2{margin-top:1.6em;break-after:avoid}.t{padding:1em;background:#edfae8}small{display:block;margin:.5em 0}@media print{.noprint{display:none}body{font-size:11pt;padding:0}textarea{resize:none}h1{font-size:24pt}}
</style><header><b>NAVI &nbsp; / &nbsp; ODZYSKAJ UWAGĘ</b><h1>Moja karta pracy</h1><strong>${NaviCases.mode()}</strong><p>Start ${displayDay(0)} · Pierwszy przegląd ${displayDay(7)} · Drugi przegląd ${displayDay(30)}</p></header>
<div class="noprint"><p>Uzupełnij wyniki w tej karcie. Po każdej zmianie pobierz nową kopię, aby zachować wpisy. Karta działa samodzielnie i nie przesyła zmian do kursu ani LMS.</p>
<button id="save">Zapisz nową kopię</button> <button onclick="window.print()">Drukuj / PDF</button><small>Zachowaj ten plik w prywatnym miejscu. Zawiera Twoje notatki.</small></div>
<h2>Jedna próba na tydzień</h2>${entry('task','Zlecam AI')+entry('verify','Sprawdzam osobiście')+entry('focus','Odzyskany czas przeznaczę na')+entry('target','Warunek sukcesu')+entry('halt','Kiedy zatrzymam próbę')}
<h2>Wyniki z ostatnich siedmiu dni</h2><p>Porównuj podobne zadania. Uwzględnij przygotowanie danych, kontrolę i poprawki. Skala przeciążenia biegnie od 1 (spokój) do 10 (skrajne przeciążenie).</p>${table}
<p class="t">Od czasu jednej czynności bez AI odejmij cały czas z AI. Pomnóż różnicę przez liczbę czynności w tygodniu i odejmij jednorazowy koszt wdrożenia w minutach. Udział zadań z błędem oblicz, dzieląc ich liczbę przez liczbę sprawdzonych zadań.</p>
<h2>Dzień 7 · ${displayDay(7)}</h2><p>Jak zmieniły się czas i jakość? Czy udało się wykorzystać odzyskane minuty? Co poprawisz w kolejnym tygodniu?</p>${entry('seven','Pierwszy wniosek i korekta')}
<h2>Dzień 30 · ${displayDay(30)}</h2><p>Sprawdź, czy utrzymujesz wynik. Jeśli warunek bezpieczeństwa został naruszony, wstrzymaj próbę. W przeciwnym razie uzasadnij decyzję na podstawie liczb i przykładów.</p>${entry('thirty','Co zachowam, zmienię lub zakończę?')}
<h2>Aukcja uwagi</h2>${ready()?cats.map((t,j)=>row(t,'Chcę '+board('wish')[j]+' • Zwykle '+board('week')[j])).join(''):'<p>Porównaj, ile z 10 żetonów chcesz przeznaczyć na ważne sprawy, a ile przeznaczasz obecnie.</p>'}
${notes?'<h2>Moje notatki</h2>'+notes:''}
${(d.entries||[]).map(v=>'<h2>'+esc(tools[v.tool].label)+' · '+esc(v.name)+'</h2>'+tools[v.tool].fields.map(f=>row(f.label,v[f.id])).join('')).join('')}
<h2>Polecenia do ponownego użycia</h2>${cases.map((c,j)=>row(title[j+16],c.prompt)).join('')}${flow.map((c,j)=>row(title[j+8],j===0?c.prompt.replace('z grudnia 2027','z dnia za rok'):c.prompt)).join('')}
<script>
document.getElementById('save').onclick=()=>{
document.querySelectorAll('textarea').forEach(t=>t.textContent=t.value);
document.querySelectorAll('input').forEach(t=>t.setAttribute('value',t.value));
const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['<!DOCTYPE html>'+document.documentElement.outerHTML],{type:'text/html;charset=utf-8'}));a.download='NAVI-moja-karta.html';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),8000)}
<\/script></html>`;
dl('NAVI-moja-karta.html',html,'text/html;charset=utf-8')
}

