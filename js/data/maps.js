'use strict';

/* ════════════════════════════════════════════════════════════
   맵 데이터 — 컴퓨터/포탈 위치, 씬별 크기
════════════════════════════════════════════════════════════ */

/* ── 두루마리 열람대 위치 (영상) ───────────────── */
const COMPUTER_DATA = [
  { col:16, row:4 },
];
const YOUTUBE_ID = 'QMuZ5VFaHcg';

/* ── 포탈 위치 ──────────────────────────────────── */
const PORTAL_DATA = [
  { col:18, row:7,  targetScene:'Room2',   label:'규장각',    texKey:'portal'         },
  { col:18, row:11, targetScene:'Forest',  label:'심산유곡',  texKey:'forest_portal'  },
  { col:1,  row:7,  targetScene:'Village', label:'건너 마을', texKey:'village_portal' },
];

/* ── 건너 마을 크기 ──────────────────────────────── */
const VILLAGE_COLS = 20, VILLAGE_ROWS = 14;

/* ── 파이썬 서책 스테이션 위치 ──────────────────── */
const CODING_COMPUTER_DATA = [
  { col:6, row:10 },
];

/* ── 2관 (규장각) 크기 ──────────────────────────── */
const COLS2 = 18, ROWS2 = 12;

/* ── 규장각 귀환 포탈 ────────────────────────────── */
const RETURN_PORTAL = { col:1, row:6, targetScene:'World', label:'돌아가기' };

/* ── 사냥터 크기 ─────────────────────────────────── */
const HUNT_COLS = 22, HUNT_ROWS = 16;

/* ── 심산유곡 크기 ───────────────────────────────── */
const FOREST_COLS = 24, FOREST_ROWS = 18;
const FOREST_RETURN_PORTAL = { col:1, row:9, targetScene:'World', label:'서당으로' };
