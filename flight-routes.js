"use strict";

(() => {
  const { paths, rounds, enemies, bountyEnemies } = window.GARRISON_FLIGHT_ROUTES;
  const bountyIds = new Set(bountyEnemies);
  const dialog = document.getElementById('flight-route-dialog');
  const title = document.getElementById('flight-route-title');
  const roundSelect = document.getElementById('flight-route-round');
  const caption = document.getElementById('flight-route-caption');
  const key = document.getElementById('flight-route-key');
  const note = document.getElementById('flight-route-note');
  const canvas = document.getElementById('flight-route-chart');
  const zoom = document.getElementById('flight-route-zoom');
  const source = document.getElementById('flight-route-source');
  const bountySource = document.getElementById('flight-route-bounty-source');
  const clientRoot = 'https://github.com/Kengxxiao/ArknightsGameData/blob/6f63c14e27b847ef74b53b00fe51fc322b3cd7ff/zh_CN/gamedata/levels/activities/act3autochess/';
  const colors = ['#16725e', '#2d62a0', '#914e83', '#9b5e29', '#633e94', '#236773', '#a44c23'];
  const size = 52;
  const coords = paths.flat();
  const rows = 1 + Math.max(...coords.map(([row]) => row));
  const cols = 1 + Math.max(...coords.map(([, col]) => col));
  const width = cols * size;
  const height = rows * size;
  const point = ([row, col]) => [(col + 0.5) * size, (rows - row - 0.5) * size];
  canvas.width = width * 2;
  canvas.height = height * 2;
  const ctx = canvas.getContext('2d');
  let current;
  let currentRounds;
  let selected = -1;

  function routeRounds(entry) {
    if (!entry.bounty) return enemies[entry.id] ?? {};
    if (!bountyIds.has(entry.id)) return {};
    const battles = {};
    for (let i = 0; i < entry.battles; i++) {
      const round = entry.draftRound + i;
      const path = rounds[round]?.bounty;
      if (Number.isInteger(path)) battles[round] = [path];
    }
    return battles;
  }

  function setZoom(expanded) {
    zoom.classList.toggle('is-zoomed', expanded);
    zoom.setAttribute('aria-pressed', String(expanded));
    zoom.setAttribute('aria-label', expanded ? '还原路线图' : '放大路线图');
    zoom.lastElementChild.textContent = expanded ? '点击还原' : '点击放大';
    if (!expanded) zoom.parentElement.scrollLeft = 0;
  }

  function drawGrid() {
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.fillStyle = '#f5f8f4';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#d6e0d8';
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = size; x < width; x += size) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = size; y < height; y += size) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  function drawArrow(start, end, color) {
    const [x1, y1] = start;
    const [x2, y2] = end;
    const length = Math.hypot(x2 - x1, y2 - y1);
    if (length === 0) return;
    const dx = (x2 - x1) / length;
    const dy = (y2 - y1) / length;
    ctx.save();
    ctx.translate((x1 + x2) / 2 - dy * 3, (y1 + y2) / 2 + dx * 3);
    ctx.rotate(Math.atan2(dy, dx));
    ctx.beginPath();
    ctx.moveTo(8, -3);
    ctx.lineTo(-6, -8);
    ctx.lineTo(-6, 2);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.strokeStyle = '#f5f8f4';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fill();
    ctx.restore();
  }

  function drawPath(points, index) {
    const color = colors[index];
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(next => ctx.lineTo(...next));
    ctx.lineWidth = 4;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.stroke();
    points.slice(1).forEach((next, i) => drawArrow(points[i], next, color));
  }

  function marker([x, y], label, color) {
    ctx.beginPath();
    ctx.arc(x, y, 12, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#fff';
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y + 1);
  }

  function draw() {
    const round = roundSelect.value;
    const options = currentRounds[round];
    const visible = options.map((id, index) => ({ index, points: paths[id].map(point) }))
      .filter(({ index }) => selected < 0 || index === selected);
    drawGrid();
    const starts = new Map();
    const ends = new Map();
    visible.forEach(({ index, points }) => {
      drawPath(points, index);
      starts.set(points[0].join(','), points[0]);
      ends.set(points.at(-1).join(','), points.at(-1));
    });
    starts.forEach(p => marker(p, '出', '#a34538'));
    ends.forEach(p => marker(p, '终', '#285f94'));
    const routeLabel = selected < 0 ? `${visible.length} 条路线` : `路线 ${selected + 1}`;
    canvas.setAttribute('aria-label', `${current.name} · 第 ${round} 回合 · ${routeLabel}，${starts.size} 个出生口`);
    caption.textContent = `同盟终极模拟 · 第 ${round} 回合`;
    source.href = clientRoot + 'level_' + rounds[round].level + '.json';
  }

  function selectRoute(index) {
    selected = index;
    for (const [i, button] of Array.from(key.children).entries()) {
      button.setAttribute('aria-pressed', String(i === index + 1));
    }
    draw();
  }

  function showRound() {
    const options = currentRounds[roundSelect.value];
    key.replaceChildren();
    key.hidden = options.length < 2;
    if (!key.hidden) {
      const labels = ['全部路线', ...options.map((_, i) => `路线 ${i + 1}`)];
      for (const [i, label] of labels.entries()) {
        const button = document.createElement('button');
        button.type = 'button';
        if (i > 0) {
          const swatch = document.createElement('span');
          swatch.className = 'flight-route-swatch';
          swatch.style.backgroundColor = colors[i - 1];
          button.append(swatch);
        }
        button.append(label);
        button.addEventListener('click', () => selectRoute(i - 1));
        key.append(button);
      }
    }
    selectRoute(-1);
  }

  roundSelect.addEventListener('change', showRound);
  zoom.addEventListener('click', () => setZoom(zoom.getAttribute('aria-pressed') !== 'true'));
  window.GARRISON_FLIGHT_ROUTE_VIEW = {
    has(entry) {
      return Object.keys(routeRounds(entry)).length > 0;
    },
    open(entry) {
      currentRounds = routeRounds(entry);
      const roundsWithRoutes = Object.keys(currentRounds);
      if (!roundsWithRoutes.length) return;
      current = entry;
      title.textContent = `${entry.name} · 飞行路线`;
      note.textContent = entry.bounty
        ? '悬赏追加路线 · 按社区规则推算。路线按悬赏实际出战回合列出。'
        : '箭头按客户端路线节点绘制。敌人是本回合的怪组候选，实际出怪随本局抽选变化。';
      bountySource.hidden = !entry.bounty;
      roundSelect.replaceChildren(...roundsWithRoutes.map(round => new Option(`第 ${round} 回合`, round)));
      setZoom(false);
      showRound();
      dialog.showModal();
    }
  };
})();
