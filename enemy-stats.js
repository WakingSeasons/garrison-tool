"use strict";

(() => {
  const data = window.GARRISON_ENEMY_STATS;
  const catalog = window.GARRISON_ENEMIES.enemies;
  const dialog = document.getElementById('enemy-stats-dialog');
  const title = document.getElementById('enemy-stats-title');
  const content = document.getElementById('enemy-stats-content');
  const controls = document.getElementById('enemy-stats-controls');
  const phase = document.getElementById('enemy-stats-phase');
  const prts = document.getElementById('enemy-stats-prts');
  const source = document.getElementById('enemy-stats-source');
  const calculation = document.getElementById('enemy-stats-calculation');
  const leaderSource = 'https://github.com/Kengxxiao/ArknightsGameData/blob/9aeb1e8b025ba6719a299dd915161b92a989af3e/zh_CN/gamedata/excel/activity_table.json';
  const bountySource = 'https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/机变阶段#机变阶段·敌人轮选';
  const clientLevels = 'https://github.com/Kengxxiao/ArknightsGameData/blob/9aeb1e8b025ba6719a299dd915161b92a989af3e/zh_CN/gamedata/levels/activities/act3autochess/level_';
  const recordSource = 'https://github.com/sganggs/Stronghold-Protocol/blob/8c3c6696019b86a3c2340ff0382a557762913ea2/docs/history/0.4.0.md#L8533-L8553';
  const seasonSource = 'https://prts.wiki/w/卫戍协议·规程/PRTS盟约记录/敌方资料#更新记录';
  const mainLabels = ['生命值', '攻击力', '防御力', '法术抗性', '基础攻击间隔', '移动速度'];
  const waveLabels = ['生命', '攻击', '防御', '法抗', '基础间隔', '移速'];
  const slotNames = { N: '地面普通敌人', NF: '飞行普通敌人' };
  const campNames = { fixed: '固定随行', part: '领袖部件', summon: '技能召唤', slot: '随机替换位' };
  const number = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 2 });
  let enemy;

  function element(tag, text, className) {
    const result = document.createElement(tag);
    if (text) result.textContent = text;
    if (className) result.className = className;
    return result;
  }

  function statList(entries, className) {
    const list = element('dl', '', className);
    for (const [label, value] of entries) {
      const item = element('div');
      item.append(element('dt', label), element('dd', value));
      list.append(item);
    }
    return list;
  }

  function externalLink(label, href) {
    const link = element('a', label);
    link.href = href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function report(values, labels) {
    return statList(
      labels.flatMap((label, i) => values[i] == null
        ? []
        : [[label, number.format(values[i]) + (i === 4 ? ' 秒' : '')]]),
      'enemy-stats-values'
    );
  }

  function drawBounty() {
    const { id, base, bounty, count, battles, draftRound, funds } = enemy;
    const lastRound = draftRound + battles - 1;
    const battleLabel = battles === 1 ? `第 ${draftRound} 回合作战` : `第 ${draftRound}～${lastRound} 回合各`;
    const reward = funds ? `每个目标的击倒者获得 ${funds} 资金` : '无资金奖励';
    const section = element('section', '', 'enemy-bounty-report');
    const list = element('dl', '', 'enemy-bounty-options');
    const row = element('div');
    const condition = draftRound === 11 ? ' · 若出现悬赏' : '';
    row.append(
      element('dt', `${bounty} · 第 ${draftRound} 回合机变${condition}`),
      element('dd', `${battleLabel}追加 ${count} 个 · ${reward}`)
    );
    list.append(row);
    section.append(list);

    const labels = [...mainLabels, '重量等级', '漏怪扣除目标生命'];
    for (let round = draftRound; round <= lastRound; round++) {
      const values = data.estimate(round, base);
      section.append(
        element('h3', `第 ${round} 回合作战`, 'enemy-stats-subheading'),
        report(values, labels)
      );
    }
    content.replaceChildren(
      element('p', '同盟终极模拟 · 按 12 月 2 日更新后的社区实战记录估算', 'enemy-stats-caption'),
      section
    );
    source.href = bountySource;
    source.textContent = 'PRTS 悬赏说明 ↗';
  }

  function drawBase() {
    const [level, ...values] = data.base[enemy.id];
    content.replaceChildren(
      element('p', '规程基础属性 · Lv.' + level, 'enemy-stats-caption'),
      report(values, [...mainLabels, '重量等级', '漏怪扣除目标生命']),
      element('p', '实战属性会随回合、难度和敌人机制变化。', 'enemy-stats-note')
    );
    source.href = seasonSource;
    source.textContent = 'PRTS 规程调整 ↗';
  }

  function waveReport(wave) {
    const section = element('section', '', 'enemy-wave');
    const heading = element('h3', '第 ' + wave.round + ' 回合 · 随行敌人', 'enemy-stats-subheading');
    const table = element('table', '', 'enemy-wave-table');
    table.setAttribute('aria-label', heading.textContent);
    const header = table.createTHead().insertRow();
    for (const label of ['敌人', '单人场', '双人场']) {
      const cell = element('th', label);
      cell.scope = 'col';
      header.append(cell);
    }
    const body = table.createTBody();
    const slots = Object.entries(wave.slots).map(([slot, counts]) => [slot, 'slot', ...counts]);
    for (const [key, kind, single, pair, base, hpKind] of [...wave.units, ...slots]) {
      const row = body.insertRow();
      const nameCell = row.insertCell();
      const entry = catalog[key];
      const name = entry?.name ?? data.waveNames[key] ?? slotNames[key] ?? key;
      const title = element('div', '', 'enemy-wave-name');
      if (kind === 'slot') {
        title.append(element('span', name));
      } else {
        const target = name.includes('/')
          ? 'https://prts.wiki/w/Special:Search?search=' + encodeURIComponent(name.split('/')[0])
          : 'https://prts.wiki/w/' + encodeURIComponent(name);
        const link = externalLink(name + ' ↗', target);
        if (entry?.image) {
          const portrait = element('img');
          portrait.src = entry.image;
          portrait.alt = '';
          portrait.width = 30;
          portrait.height = 30;
          portrait.loading = 'lazy';
          portrait.addEventListener('error', () => portrait.remove(), { once: true });
          title.append(portrait);
        }
        title.append(link);
      }
      nameCell.append(title, element('small', campNames[kind]));
      if (base) {
        const values = data.estimate(wave.round, base, hpKind);
        const entries = waveLabels.map((label, i) => {
          if (i === 0 && hpKind === 'hits') return ['估算生命字段', number.format(values[i])];
          return [label, number.format(values[i]) + (i === 4 ? ' 秒' : '')];
        });
        nameCell.append(statList(entries, 'enemy-wave-stats'));
        if (hpKind === 'hits') nameCell.append(element('small', '按受击次数转换形态。估算已排除补给线加成，实际次数待核对。'));
      }
      if (key === 'enemy_1424_lrboom') nameCell.append(element('small', '本关自爆倍率为 250%。'));
      if (kind === 'summon') {
        const cell = row.insertCell();
        cell.colSpan = 2;
        cell.textContent = '随技能变化';
      } else {
        row.insertCell().textContent = single ? '×' + single : '—';
        row.insertCell().textContent = pair ? '×' + pair : '—';
      }
    }
    const note = element('p', '数量按一个场地的模板统计。随机位的怪种和实际数量随本轮怪组变化。', 'enemy-stats-note');
    const sources = element('div', '', 'boss-route-sources');
    sources.append(
      externalLink('单人场配置 ↗', clientLevels + wave.template + '_s.json'),
      externalLink('双人场配置 ↗', clientLevels + wave.template + '.json')
    );
    const { hp, attack } = data.terminalRounds[wave.round];
    const caption = element('p', `社区估算 · 生命 ×${hp.toFixed(3)}，攻击 ×${attack.toFixed(3)}。技能与形态加成另计。`, 'enemy-wave-caption');
    section.append(heading, caption, table, note, sources);
    return section;
  }

  function showMechanic() {
    const note = data.notes[enemy.id];
    if (!note) return;
    const line = element('p', note + ' ', 'enemy-stats-note');
    if (data.leaders[enemy.id]) line.append(externalLink('规程调整 ↗', seasonSource));
    content.querySelector('.enemy-stats-values').after(line);
  }

  function draw() {
    const leader = enemy.bounty ? null : data.leaders[enemy.id];
    controls.hidden = !leader?.hidden;
    calculation.hidden = !leader && !enemy.bounty;
    if (enemy.bounty) {
      drawBounty();
      return;
    }
    if (!leader) {
      drawBase();
      showMechanic();
      return;
    }

    const wave = leader[phase.value] ?? leader.normal;
    const labels = ['共享生命池', ...mainLabels.slice(1)];
    const values = data.estimate(wave.round, wave.base, 'leader');
    content.replaceChildren(
      element('p', `同盟终极模拟 · 第 ${wave.round} 回合`, 'enemy-stats-caption'),
      report(values, labels),
      element('p', '共享生命池取自客户端。攻击按 12 月 2 日更新后的社区实战记录估算，本轮无额外攻速或移速加成。', 'enemy-stats-note'),
      waveReport(wave)
    );
    showMechanic();
    source.href = leaderSource;
    source.textContent = '客户端领袖配置 ↗';
  }

  calculation.href = recordSource;
  phase.addEventListener('change', draw);
  window.GARRISON_ENEMY_STAT_VIEW = {
    open(entry) {
      enemy = entry;
      const isLeader = !entry.bounty && data.leaders[entry.id];
      title.textContent = entry.name + (isLeader ? ' · 波次属性' : ' · 属性');
      prts.href = 'https://prts.wiki/w/' + encodeURIComponent(entry.name);
      phase.value = 'normal';
      draw();
      dialog.showModal();
      if (isLeader) window.GARRISON_USAGE?.record('boss');
    }
  };
})();
