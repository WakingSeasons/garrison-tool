const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = vm.createContext({ window: {} });
for (const file of [
  'data', 'alliances', 'strategy-data', 'equipment-data', 'research-data',
  'filters', 'enemy-data', 'bounty-data', 'enemy-stats-data', 'workspace'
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
    for (const phase of Object.values(stats.leaders[id])) assert.ok(stats.estimate(phase.round, phase.base, 'leader')[0] > 0);
  }
});

test('终极模拟按 2.8.01 实战曲线估算，基础间隔和移动速度保持关卡值', () => {
  const hp = [1.2,1.44,1.5552,1.86624,2.239488,2.687386,3.224863,3.482852,4.353565,5.441956,6.530347,7.836416,9.011879,10.363661,11.192754];
  const atk = [1.1,1.21,1.21,1.331,1.331,1.4641,1.4641,1.4641,1.4641,1.61051,1.771561,1.771561,1.948717,2.143589,2.143589];
  for (let round = 1; round <= 15; round++) {
    assert.ok(Math.abs(stats.terminalRounds[round].hp - hp[round-1]) < 1e-6);
    assert.ok(Math.abs(stats.terminalRounds[round].attack - atk[round-1]) < 1e-6);
  }
  const vine = context.window.GARRISON_BOUNTIES.元素[11].find(item => item.id === 'enemy_10067_ftsjc').base;
  assert.deepEqual(Array.from(stats.estimate(11, vine)), [84895,709,250,65,3.5,0.85,4,1]);
  const hits = stats.leaders.enemy_9021_acduml.normal.units.find(row => row[5] === 'hits');
  assert.equal(stats.estimate(14, hits[4], hits[5])[0], 33);
});

test('关卡覆盖优先于通用图鉴，领袖共享生命池不再乘回合倍率', () => {
  const expected = {
    enemy_1521_dslily: [6555000,1029,500,40,3.5,0.1],
    enemy_9033_acdeer: [6666000,1393,500,35,6,1],
    enemy_2124_dyjsfg: [2486250,1404,1000,10,6,0.3],
  };
  for (const [id, values] of Object.entries(expected)) {
    const wave = stats.leaders[id].normal;
    assert.deepEqual(Array.from(stats.estimate(wave.round, wave.base, 'leader')), values);
  }
  const cup = stats.leaders.enemy_9017_achunt.normal.units[0];
  assert.equal(stats.estimate(14, cup[4])[0], 621820);
  for (const wave of Object.values(stats.leaders.enemy_9029_acfnc)) {
    const [captain, summon] = wave.units;
    assert.deepEqual(Array.from(captain.slice(0,4)), ['enemy_1111_ucommd_2','fixed',3,6]);
    assert.equal(stats.estimate(wave.round, captain[4])[0], wave.round === 14 ? 248728 : 268626);
    assert.equal(summon[1], 'summon');
    assert.equal(summon[4][0], wave.round === 14 ? 4500 : 6000);
  }
});
