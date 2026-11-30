"use strict";

(() => {
  const catalog=window.GARRISON_ENEMIES;
  const bounties = window.GARRISON_BOUNTIES;
  const page=document.querySelector('[data-section-panel="enemies"]');
  const results=document.getElementById('enemy-report-results');
  const count=document.getElementById('enemy-report-count');
  const categoryToggle = document.getElementById('enemy-category-toggle');
  const mobile = window.matchMedia('(max-width: 760px), (max-width: 1000px) and (pointer: coarse)');
  const state={category:'all',query:'',initialized:false,session:null};
  const normalize=s=>String(s||'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,'');
  const bossIds=[...new Set(Object.values(catalog.bosses))];
  const candidateCount=new Set(Object.values(catalog.groups).flatMap(group=>group.ids)).size;
  const bountyCount = Object.values(bounties).flatMap(Object.values).reduce((total, options) => total + options.length, 0);
  const categories=['current','all','boss',...Object.keys(catalog.groups)];
  const categoryLabels = { current: '本局', all: '全部', boss: 'Boss' };
  function node(tag,className,text){const el=document.createElement(tag);if(className)el.className=className;if(text)el.textContent=text;return el;}
  function card(enemy,boss){
    const link=node('a','enemy-reference-card'+(boss?' enemy-reference-boss':''));link.href='https://prts.wiki/w/'+encodeURIComponent(enemy.name);link.target='_blank';link.rel='noopener noreferrer';link.title='在 PRTS 查看 '+enemy.name;link.setAttribute('aria-label',enemy.name+'，在 PRTS 查看');link.dataset.enemyId=enemy.id;link.dataset.strength=String(enemy.strength);
    if (enemy.image) {
      const image=document.createElement('img');image.src=enemy.image;image.alt='';image.width=48;image.height=48;image.loading='lazy';image.decoding='async';image.addEventListener('error',()=>{image.hidden=true;link.prepend(node('span','enemy-reference-fallback','?'));},{once:true});
      link.append(image);
    }
    const label = node('span', 'enemy-reference-name', enemy.name);
    if (enemy.bounty) label.append(node('small', 'enemy-bounty-card-name', enemy.bounty));
    link.append(label,node('span','enemy-reference-arrow','↗'));
    const entry=node('div','enemy-reference-entry');
    const actions=node('div','enemy-reference-actions');
    const statsLabel=boss?'查看相关波次属性':'查看属性';
    const stats=node('button','enemy-stats-trigger',statsLabel);
    stats.type='button';
    stats.setAttribute('aria-label',statsLabel+'：'+enemy.name);
    stats.setAttribute('aria-haspopup','dialog');
    stats.setAttribute('aria-controls','enemy-stats-dialog');
    stats.onclick=()=>window.GARRISON_ENEMY_STAT_VIEW.open(enemy);
    actions.append(stats);
    const routeView = boss ? window.GARRISON_BOSS_ROUTE_VIEW : window.GARRISON_FLIGHT_ROUTE_VIEW;
    if (routeView?.has(boss ? enemy.id : enemy)) {
      const route=node('button','enemy-route-trigger','查看路线');
      route.type='button';
      route.setAttribute('aria-label','查看'+enemy.name+'路线');
      route.setAttribute('aria-haspopup','dialog');
      route.setAttribute('aria-controls', boss ? 'boss-route-dialog' : 'flight-route-dialog');
      route.onclick=()=>routeView.open(enemy);
      actions.append(route);
    }
    entry.append(link,actions);
    return entry;
  }
  function bountyGroup(key, title, needle) {
    const heading = key === 'boss' ? '首领悬赏' : '悬赏';
    const group = node('details', 'enemy-bounty-group');
    group.open = state.category !== 'all' || Boolean(needle);
    const summary = node('summary', '', heading);
    summary.append(node('span', 'details-chevron', '⌄'));
    group.append(summary, node('p', 'enemy-reference-order', '同盟终极模拟 · 实战记录中的候选'));

    let matches = 0;
    for (const [round, options] of Object.entries(bounties[key] ?? {})) {
      const roundLabel = `第 ${round} 回合`;
      const list = options.filter(entry => [entry.name, entry.bounty, title, heading, roundLabel]
        .some(value => normalize(value).includes(needle)));
      if (!list.length) continue;
      matches += list.length;
      const section = node('section', 'enemy-bounty-round');
      section.dataset.bountyRound = round;
      const grid = node('div', 'enemy-reference-grid');
      for (const entry of list) {
        const image = catalog.enemies[entry.id]?.image ?? `assets/enemies/${entry.id}.webp`;
        grid.append(card({ ...entry, draftRound: Number(round), image }, false));
      }
      section.append(node('h4', '', round === '11' ? roundLabel + ' · 若出现悬赏' : roundLabel), grid);
      group.append(section);
    }
    return matches ? { group, count: matches } : null;
  }
  function render(){
    state.initialized=true;const needle=normalize(state.query);const sections=[];let total=0;
    const add=(key,title,ids,boss=false)=>{
      const current=state.category==='current';
      if(current&&(!state.session||!boss&&!state.session.types.includes(key)))return;
      if(!current&&state.category!=='all'&&state.category!==key)return;
      const list=[...new Set(ids)].map(id=>catalog.enemies[id]).filter(e=>e&&(!current||!boss||e.id===catalog.bosses[state.session.boss])&&(normalize(e.name).includes(needle)||normalize(title+(boss?'boss领袖':'')).includes(needle)));
      if(!boss)list.sort((a,b)=>a.strength-b.strength||a.id.localeCompare(b.id));
      const bounty = !current && bounties[key] ? bountyGroup(key, title, needle) : null;
      if(!list.length&&!bounty)return;
      const groupCount = list.length + (bounty?.count ?? 0);
      total += groupCount;
      const group=node('section','catalog-group enemy-reference-group');group.dataset.enemyGroup=key;
      const retained=current&&(boss?state.session.retainedBoss:state.session.retainedTypes);
      const heading=node('h3','',title+(retained?' · 沿用，待核对':''));heading.append(node('small','',String(groupCount)));group.append(heading);
      group.classList.toggle('is-retained',Boolean(retained));
      if (bounty) group.append(bounty.group);
      if (list.length) {
        if(!boss)group.append(node('p','enemy-reference-order','较弱 → 较强'));
        const grid=node('div','enemy-reference-grid');for(const e of list)grid.append(card(e,boss));group.append(grid);
      }
      sections.push(group);
    };
    add('boss','敌方领袖（Boss）',bossIds,true);
    for(const [name,group]of Object.entries(catalog.groups))add(name,'特训敌人 · '+name,group.ids);
    results.replaceChildren(...sections);if(!sections.length){const empty=node('div','relation-empty');empty.append(node('h3','','没有匹配的敌人'),node('p','','可以换个名称，或选择其他类别。'));results.append(empty);}
    const current=state.category==='current'&&state.session;
    count.textContent=current?'本局：'+(state.session.boss||'Boss未指定')+' · '+(state.session.types.join(' / ')||'特训未指定'):state.category==='all'&&!needle?`${bossIds.length} 名领袖 · ${candidateCount} 种特训敌人 · ${bountyCount} 项悬赏`:'显示 '+total+' 项';
    const review=document.getElementById('enemy-session-review'),notes=[];
    if(current){if(!state.session.boss)notes.push('Boss未指定');if(state.session.retainedBoss)notes.push('Boss沿用原设置，待核对');if(state.session.retainedTypes)notes.push('特训沿用原设置，待核对');if(state.session.retainedMode)notes.push('模式沿用原设置，待核对');else if(!state.session.mode)notes.push('模式未指定');if(state.session.retainedDifficulty)notes.push('难度沿用原设置，待核对');if(!state.session.typesComplete)notes.push('仅展示当前已知类别，特训总数尚未核对完整');}
    review.hidden=!notes.length;review.textContent=notes.join('；');
    for(const button of page.querySelectorAll('[data-enemy-category]')){const selected=button.dataset.enemyCategory===state.category;button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));}
    categoryToggle.textContent = `分类：${categoryLabels[state.category] ?? state.category}`;
    results.scrollTop=0;
  }
  const filters=page.querySelector('.enemy-category-options');
  categoryToggle.addEventListener('click', () => {
    categoryToggle.setAttribute('aria-expanded', String(categoryToggle.getAttribute('aria-expanded') !== 'true'));
  });
  for(const category of categories){const button=node('button','filter-button',categoryLabels[category]??category);button.type='button';button.dataset.enemyCategory=category;button.hidden=category==='current';button.setAttribute('aria-pressed',String(category==='all'));if(category==='all')button.classList.add('selected');button.onclick=()=>{
    state.category=category;render();
    if (mobile.matches) {
      categoryToggle.setAttribute('aria-expanded', 'false');
      categoryToggle.focus({ preventScroll: true });
    }
  };filters.append(button);}
  window.GARRISON_ENEMY_PAGE={setSession(session){if(session&&!session.boss&&!session.types.length)session=null;if(JSON.stringify(session)===JSON.stringify(state.session))return;state.session=session;state.category=session?'current':'all';page.querySelector('[data-enemy-category=current]').hidden=!session;state.initialized=false;},setQuery(query){if(state.initialized&&query===state.query)return;state.query=query;render();}};
})();
