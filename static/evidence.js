(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const el = (tag, cls, value) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined) node.textContent = String(value);
    return node;
  };
  const msg = (label, value, style='') => {
    const wrap=el('div','info-line '+style);
    wrap.append(el('strong','info-label',label),el('p','info-value',value));
    return wrap;
  };
  let studies=[];

  function link(label,url) {
    const a=el('a','study-link',label);
    if (/^https:\/\//.test(url)) {
      a.href=url;
      a.target='_blank';
      a.rel='noopener noreferrer';
    }
    return a;
  }

  function buildCard(item) {
    const root=el('article','study');
    root.id=item.id;
    root.append(el('p','tag',item.group+' · '+item.type+' · etap '+String(item.stage).padStart(2,'0')));
    const headline=el('h3','study-title',item.title);
    root.append(headline,el('p','byline',item.authors+' · '+item.publication+' · '+item.year));
    root.append(el('div','main-stat',item.stat));
    const finding=el('p','finding',item.finding);
    root.append(finding);

    const full=el('details','details');
    const summary=el('summary','read-more','Pokaż zakres badania, ograniczenia i ćwiczenie');
    full.append(summary);
    const inside=el('div','expanded');
    inside.append(msg('Kogo / co badano',item.sample),msg('Czego badanie nie dowodzi',item.limit,'critical'));
    const practice=el('div','practice');
    practice.append(el('strong','practice-tag','Zastosowanie podczas warsztatu'),el('p','',item.practice),el('p','study-question','Pytanie: '+item.question));
    inside.append(practice,msg('Uwaga metodologiczna',item.note));
    full.append(inside);
    root.append(full);

    const bottom=el('div','source-bar');
    bottom.append(link('Otwórz publikację',item.url));
    if(item.doi) bottom.append(el('span','doi','DOI: '+item.doi));
    root.append(bottom);
    return root;
  }

  function render() {
    const q=$('#search').value.trim().toLocaleLowerCase('pl');
    const group=$('#group').value;
    const items=studies.filter(item=>{
      if(group!=='all' && item.group!==group)return false;
      const all=[item.title,item.authors,item.publication,item.group,item.finding,item.limit,item.practice,item.question,item.stat].join(' ').toLocaleLowerCase('pl');
      return !q||all.includes(q);
    });
    const holder=$('#study-list');
    holder.replaceChildren(...items.map(buildCard));
    $('#empty').hidden=items.length>0;
    $('#counter').textContent=items.length===1?'1 badanie':items.length+' badań';
    if(window.location.hash) {
      const current=document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if(current && !q && group==='all')current.scrollIntoView({block:'start'});
    }
  }

  fetch('/content/evidence.json',{cache:'no-store'}).then(response=>{
    if(!response.ok)throw new Error('Bad response');
    return response.json();
  }).then(data=>{
    if(!data || !Array.isArray(data.studies)) throw new Error('Invalid data');
    studies=data.studies;
    $('#search').addEventListener('input',render);
    $('#group').addEventListener('change',render);
    render();
  }).catch(()=>{$('#load-error').hidden=false;$('#counter').textContent='Brak danych';});
})();