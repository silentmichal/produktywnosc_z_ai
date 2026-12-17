(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const LABELS = {asystent:'Asystent i analiza',wiedza:'Wiedza i research',organizacja:'Organizacja',tworzenie:'Tworzenie',automatyzacja:'Automatyzacja'};
  let catalog = null;
  let activeCategory = 'wszystkie';

  function element(tag, cls, value) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (value !== undefined && value !== null) node.textContent = String(value);
    return node;
  }

  function paragraph(text, className) { return element('p', className || '', text); }
  function externalLink(text, url, className) {
    const link = element('a', className || '', text);
    link.href = url;
    link.rel = 'noopener noreferrer';
    link.target = '_blank';
    return link;
  }
  function strong(text) { return element('strong', '', text); }

  function row(label, text) {
    const wrapper = element('div', 'tool-detail');
    wrapper.append(element('span', 'tool-label', label), paragraph(text));
    return wrapper;
  }

  function showToast(text) {
    const node = $('#toast');
    node.textContent = text;
    node.hidden = false;
    clearTimeout(showToast.timeout);
    showToast.timeout = setTimeout(() => { node.hidden = true; }, 4000);
  }

  async function copyText(text) {
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(text);
      showToast('Skopiowano. Sprawdź dane i uprawnienia przed użyciem w zewnętrznym AI.');
    } catch (_error) {
      window.prompt('Zaznacz tekst i skopiuj ręcznie:', text);
    }
  }

  function filteredTools() {
    const search = ($('#tool-search').value || '').trim().toLocaleLowerCase('pl');
    return catalog.tools.filter(tool => {
      if (activeCategory !== 'wszystkie' && tool.category !== activeCategory) return false;
      const haystack = [tool.name,tool.category,tool.type,tool.summary,tool.best,tool.input,tool.output,tool.connect,tool.risk].join(' ').toLocaleLowerCase('pl');
      return !search || haystack.includes(search);
    });
  }

  function renderCategories() {
    const target = $('#category-filters');
    target.replaceChildren();
    for (const cat of catalog.categories) {
      const button = element('button','filter-chip',cat.label);
      button.type = 'button';
      button.setAttribute('aria-pressed',String(cat.id === activeCategory));
      button.addEventListener('click',() => { activeCategory = cat.id; renderCategories(); renderTools(); });
      target.append(button);
    }
  }

  function renderTools() {
    const items = filteredTools();
    const grid = $('#tools-grid');
    grid.replaceChildren();
    $('#tool-count').textContent = items.length + (items.length === 1 ? ' narzędzie' : ' narzędzi');
    $('#empty-tools').hidden = items.length > 0;
    items.forEach((tool) => {
      const card = element('article','tool-card');
      const header = element('div','tool-card-header');
      const titleGroup = element('div','tool-card-title');
      titleGroup.append(element('span','tool-category',LABELS[tool.category] || tool.category),element('h3','',tool.name));
      const type = element('span','tool-type',tool.type);
      header.append(titleGroup,type);
      card.append(header,paragraph(tool.summary,'tool-summary'));
      const details = element('div','tool-details');
      details.append(
        row('Kiedy użyć',tool.best),
        row('Co podać na wejściu',tool.input),
        row('Jaki jest rezultat',tool.output),
        row('Jak łączyć',tool.connect),
        row('Co sprawdzić',tool.risk)
      );
      card.append(details);
      const links = element('div','card-links');
      links.append(externalLink('Otwórz narzędzie',tool.url,'text-link'),externalLink('Oficjalne źródło',tool.source,'text-link secondary'));
      card.append(links);
      grid.append(card);
    });
  }

  function filteredWorkflows() {
    const level = $('#workflow-level').value;
    const query = $('#workflow-search').value.trim().toLocaleLowerCase('pl');
    return catalog.workflows.filter(item => {
      if (level !== 'all' && item.level !== level) return false;
      const haystack = [item.title,item.need,item.outcome,item.audience,item.mode,item.level,item.prompt,...item.steps.map(step => step.tool+' '+step.action)].join(' ').toLocaleLowerCase('pl');
      return !query || haystack.includes(query);
    });
  }

  function formattedWorkflow(workflow) {
    return [
      workflow.title,'',
      'Problem: '+workflow.need,
      'Połączenie: '+workflow.steps.map(step=>step.tool).join(' → '),
      'Tryb: '+workflow.mode,'',
      ...workflow.steps.map((step,index)=>String(index+1)+'. '+step.tool+': '+step.action),
      '',
      'Rezultat: '+workflow.outcome,
      'Co sprawdzić: '+workflow.check,'',
      'Prompt do skopiowania:',
      workflow.prompt,
      '',
      'Uwaga: to przykładowy scenariusz. Dostęp do danych i wykonanie akcji wymagają osobnego zatwierdzenia i skonfigurowanej integracji.'
    ].join('\n');
  }

  function renderWorkflows() {
    const items = filteredWorkflows();
    const root = $('#workflow-list');
    root.replaceChildren();
    $('#workflow-count').textContent = items.length + (items.length === 1 ? ' proces' : ' procesów');
    $('#empty-workflows').hidden = items.length > 0;
    for (const workflow of items) {
      const details = element('details','workflow-card');
      const summary = element('summary','workflow-heading');
      const heading = element('div','workflow-main');
      heading.append(element('span','workflow-level',workflow.level+' · '+workflow.audience),element('h3','',workflow.title),paragraph(workflow.need,'workflow-need'));
      const marker = element('span','workflow-toggle','Rozwiń proces');
      summary.append(heading,marker);
      details.append(summary);

      const body = element('div','workflow-content');
      const flow = element('div','workflow-flow');
      workflow.steps.forEach((step,idx) => {
        if (idx) flow.append(element('span','flow-arrow','→'));
        flow.append(element('span','flow-step',step.tool));
      });
      body.append(flow);
      const meta = element('p','workflow-mode','Sposób połączenia: '+workflow.mode);
      body.append(meta);
      const subheading = element('h4','','Krok po kroku');
      const list = element('ol','workflow-steps');
      workflow.steps.forEach(step => {
        const li = element('li','');
        li.append(strong(step.tool),paragraph(step.action));
        list.append(li);
      });
      body.append(subheading,list);
      const result = element('div','workflow-result');
      result.append(row('Gotowy efekt',workflow.outcome),row('Kontrola człowieka',workflow.check));
      body.append(result);
      const promptSection = element('div','prompt-section');
      promptSection.append(element('h4','','Przykładowy prompt'),paragraph(workflow.prompt,'prompt-text'));
      const actions = element('div','workflow-actions');
      const promptButton = element('button','button primary','Kopiuj prompt');
      promptButton.type = 'button';
      promptButton.addEventListener('click', () => copyText(workflow.prompt));
      const recipeButton = element('button','button outline','Kopiuj cały workflow');
      recipeButton.type = 'button';
      recipeButton.addEventListener('click', () => copyText(formattedWorkflow(workflow)));
      actions.append(promptButton,recipeButton);
      promptSection.append(actions);
      body.append(promptSection);
      details.append(body);
      root.append(details);
    }
  }

  async function init() {
    const response = await fetch('/content/ai-tools.json',{cache:'no-store'});
    if (!response.ok) throw new Error('Catalog request failed');
    catalog = await response.json();
    if (!Array.isArray(catalog.tools) || !Array.isArray(catalog.workflows)) throw new Error('Invalid catalog');
    renderCategories();
    renderTools();
    renderWorkflows();
    $('#tool-search').addEventListener('input',renderTools);
    $('#workflow-level').addEventListener('change',renderWorkflows);
    $('#workflow-search').addEventListener('input',renderWorkflows);
  }

  init().catch(() => {
    const error = element('p','error-message','Nie udało się wczytać katalogu. Sprawdź połączenie i odśwież stronę.');
    $('#tools-grid').replaceChildren(error);
    $('#workflow-list').replaceChildren(paragraph('Procesy są chwilowo niedostępne.','error-message'));
    showToast('Nie udało się pobrać treści katalogu.');
  });
})();
