const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({ window: {} });
for (const file of [
  'data', 'alliances', 'strategy-data', 'equipment-data', 'research-data',
  'filters', 'enemy-data', 'enemy-stats-data', 'workspace'
]) {
  vm.runInContext(fs.readFileSync(path.join(root, file + '.js'), 'utf8'), context);
}
const { GARRISON_DATA: data, GARRISON_WORKSPACE: model, GARRISON_FILTERS: filters,
  GARRISON_ENEMIES: enemies, GARRISON_ENEMY_STATS: stats } = context.window;

test('轮换后按干员 ID 恢复阵容和标记，使用最新盟约计算人数与 BAN', () => {
  const old = model.create();
  const ids = ['char_4221_ju', 'char_455_nothin', 'char_143_ghost'];
  old.members = ids.map(id => ({ id, elite: true }));
  old.markedItems = ids.map(id => ({ kind: 'operator', id }));
  old.bannedAlliances = ['阿戈尔'];
  const state = model.restore(JSON.stringify(old));
  assert.deepEqual(Array.from(state.members, entry => entry.id), ['char_143_ghost']);
  assert.deepEqual(Array.from(state.markedItems, entry => entry.id), ['char_143_ghost']);
  assert.equal(model.allianceProgress('不屈', state.members).count, 1);
  const specter = data.operators.find(op => op.id === 'char_143_ghost');
  assert.equal(model.operatorStatus(specter, state), 'available');
  state.bannedAlliances.push('不屈');
  assert.equal(model.operatorStatus(specter, state), 'banned');
});

test('多段特质按各自时点匹配，获得时与战斗中不会串联', () => {
  for (const [name, category] of [['锏', '条件叠层'], ['哈洛德', '层数收益']]) {
    const op = data.operators.find(item => item.name === name);
    assert.ok(filters.matches(op, { categories: ['获得叠层'], keywords: ['gain'] }));
    assert.ok(filters.matches(op, { categories: [category] }));
    assert.equal(filters.matches(op, { categories: [category], keywords: ['gain'] }), false);
  }
});

test('所有候选都有头像与属性，领袖的各个阶段都有共享生命池', () => {
  for (const { ids } of Object.values(enemies.groups)) {
    for (const id of ids) {
      assert.ok(fs.existsSync(path.join(root, enemies.enemies[id].image)), id);
      assert.equal(stats.base[id].length, 9, id);
    }
  }
  for (const id of new Set(Object.values(enemies.bosses))) {
    assert.ok(stats.leaders[id].normal);
    for (const phase of Object.values(stats.leaders[id])) assert.ok(phase.stats[0] > 0);
  }
});
