/* 规程·序列Ⅰ / 同盟终极模拟。
 * Waypoints: client round templates, Kengxxiao/ArknightsGameData 6f63c14e, zero-based [row, column].
 * Enemy slots and first/second-half pools: Stronghold-Protocol 55f528e9 (factions, config, waves).
 * Each bounty route is the first ordinary flying spawn in the unmodified round template.
 */
window.GARRISON_FLIGHT_ROUTES = {
  paths: [
    [[0,8],[0,7],[3,7],[3,5],[0,5],[0,3],[3,3],[3,2],[0,2],[0,0]],
    [[0,8],[0,6],[3,6],[3,3],[0,3],[0,2],[3,2],[3,1],[0,1],[0,0]],
    [[3,8],[3,7],[0,7],[0,5],[3,5],[3,4],[0,4],[0,3],[3,3],[3,2],[0,2],[0,0]],
    [[0,8],[0,6],[2,6],[2,4],[1,4],[1,3],[2,3],[2,1],[0,1],[0,0]],
    [[3,8],[3,7],[2,6],[2,4],[0,4],[0,3],[2,3],[2,2],[0,2],[0,0]],
    [[3,8],[3,7],[2,6],[2,4],[1,4],[1,3],[2,3],[2,1],[0,1],[0,0]],
    [[3,8],[3,7],[2,6],[2,4],[0,4],[0,3],[2,3],[2,1],[0,1],[0,0]],
  ],
  rounds: {
    1: { level: "act3autochess_01", bounty: 0 },
    2: { level: "act3autochess_02", bounty: 0 },
    3: { level: "act3autochess_03", bounty: 0 },
    4: { level: "act3autochess_04", bounty: 1 },
    5: { level: "act3autochess_05", bounty: 1 },
    6: { level: "act3autochess_06", bounty: 1 },
    7: { level: "act3autochess_07", bounty: 2 },
    8: { level: "act3autochess_h01", bounty: 1 },
    9: { level: "act3autochess_h02", bounty: 2 },
    10: { level: "act3autochess_h03", bounty: 1 },
    11: { level: "act3autochess_h04", bounty: 1 },
    12: { level: "act3autochess_h05", bounty: 2 },
    13: { level: "act3autochess_h06", bounty: 2 },
  },
  enemies: {
    "enemy_1005_yokai": {"1":[0],"2":[0],"3":[0],"4":[1,2],"5":[1,2],"6":[1,2],"7":[2,1],"8":[1,2],"9":[2,1],"10":[1,2],"11":[1,2],"12":[2,1],"13":[2,1]},
    "enemy_1005_yokai_2": {"3":[0],"4":[1],"5":[1],"6":[1],"7":[1],"8":[1,2],"9":[2,1],"10":[1,2],"11":[1,2],"12":[2,1],"13":[2,1]},
    "enemy_1005_yokai_3": {"8":[1,2,3,4],"9":[2,5,1],"10":[1,2,5],"11":[1,3,2,6,5],"12":[2,5,1,3],"13":[2,5,1,3]},
    "enemy_10083_hlbird": {"1":[0],"2":[0],"3":[0],"4":[1,2],"5":[1,2],"6":[1,2],"7":[2,1]},
    "enemy_10084_hlegle": {"4":[1],"5":[3],"6":[3],"7":[3]},
    "enemy_1017_defdrn": {"3":[0],"4":[1],"5":[1,3],"6":[1,3],"7":[1,3]},
    "enemy_1041_lazerd": {"4":[1],"5":[3],"6":[3],"7":[3]},
    "enemy_1041_lazerd_2": {"8":[3,4],"9":[5],"10":[5],"11":[3,6,5],"12":[5,3],"13":[5,3]},
    "enemy_1042_frostd": {"8":[1,2],"9":[2,1],"10":[1,2],"11":[1,2],"12":[2,1],"13":[2,1]},
    "enemy_1112_emppnt": {"8":[3,4],"9":[5],"10":[5],"11":[3,6,5],"12":[5,3],"13":[5,3]},
    "enemy_1355_mrfly": {"4":[1],"5":[3],"6":[3],"7":[3]},
    "enemy_1355_mrfly_2": {"4":[1],"5":[3],"6":[3],"7":[3]},
    "enemy_1407_hummbd": {"4":[1],"5":[3],"6":[3],"7":[3]},
    "enemy_9009_acfort": {"8":[3,4],"9":[5],"10":[5],"11":[3,6,5],"12":[5,3],"13":[5,3]},
  },
  bountyEnemies: ["enemy_10040_cnvbln","enemy_1005_yokai","enemy_10146_nscola","enemy_10147_nsbomb","enemy_1040_bombd","enemy_1041_lazerd_2","enemy_1321_wdarft"],
};
