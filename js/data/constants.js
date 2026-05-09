'use strict';

/* ════════════════════════════════════════════════════════════
   상수 — 타일 크기, 맵 규격, 이동 속도, 플레이어 스탯
════════════════════════════════════════════════════════════ */

const TILE      = 48;
const COLS      = 20;
const ROWS      = 14;
const SPEED     = 180;
const TALK_DIST = 70;

const PLAYER_STATS = {
  hp: 120, maxHp: 120,
  mp: 60,  maxMp: 60,
  gold: 200,
  lv: 1, exp: 0, expNext: 70,
  atk: 5, def: 3, wis: 2,
  statPoints: 0,
};
