'use strict';

/* ════════════════════════════════════════════════════════════
   몬스터 데이터 — T1 사냥터 / T2 심산유곡
════════════════════════════════════════════════════════════ */

const MONSTER_TYPES = ['dokkaebi', 'tiger', 'ghost'];
const FOREST_MONSTER_TYPES = ['bandit', 'viper', 'boar'];

/* ── 몬스터 정보 ─────────────────────────────────── */
const MONSTER_DEFS = {
  /* T1 — 사냥터 */
  dokkaebi: { name:'도깨비',   maxHp:30,  color:0x3a7030, atk:8,  speed:50, exp:15, texKey:'dokkaebi', attackRange:52, attackCooldown:1500 },
  tiger:    { name:'호랑이',   maxHp:50,  color:0xd4851a, atk:14, speed:65, exp:30, texKey:'tiger',    attackRange:52, attackCooldown:1200 },
  ghost:    { name:'귀신',     maxHp:20,  color:0xb0aaa8, atk:6,  speed:38, exp:10, texKey:'ghost',    attackRange:52, attackCooldown:1500 },
  /* T2 — 심산유곡 */
  bandit:   { name:'산적',     maxHp:70,  color:0x8b2020, atk:12, speed:58, exp:45, texKey:'dokkaebi', attackRange:52, attackCooldown:1300 },
  viper:    { name:'독사',     maxHp:40,  color:0x206b20, atk:10, speed:80, exp:30, texKey:'ghost',    attackRange:52, attackCooldown:1200 },
  boar:     { name:'멧돼지',   maxHp:100, color:0x5c3a1a, atk:16, speed:42, exp:60, texKey:'tiger',    attackRange:52, attackCooldown:2000 },
};

/* ── T1 배치 (사냥터) ─────────────────────────────── */
const MONSTER_SPAWN = [
  {type:'dokkaebi', col:5,  row:4  },
  {type:'dokkaebi', col:9,  row:3  },
  {type:'tiger',    col:14, row:5  },
  {type:'ghost',    col:7,  row:10 },
  {type:'ghost',    col:12, row:11 },
  {type:'dokkaebi', col:18, row:8  },
  {type:'tiger',    col:16, row:12 },
  {type:'dokkaebi', col:4,  row:13 },
];

/* ── T2 배치 (심산유곡) ───────────────────────────── */
const FOREST_MONSTER_SPAWN = [
  {type:'bandit', col:5,  row:4  },
  {type:'viper',  col:9,  row:3  },
  {type:'boar',   col:14, row:6  },
  {type:'bandit', col:7,  row:10 },
  {type:'viper',  col:12, row:11 },
  {type:'boar',   col:18, row:8  },
  {type:'bandit', col:20, row:5  },
  {type:'viper',  col:16, row:14 },
  {type:'boar',   col:10, row:15 },
];
