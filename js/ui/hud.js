'use strict';

function updatePlayerHUD() {
  const hpRatio  = Math.max(0, Math.min(1, PLAYER_STATS.hp  / PLAYER_STATS.maxHp));
  const mpRatio  = Math.max(0, Math.min(1, PLAYER_STATS.mp  / PLAYER_STATS.maxMp));
  const expRatio = Math.max(0, Math.min(1, PLAYER_STATS.exp / PLAYER_STATS.expNext));

  document.getElementById('hp-bar').style.width  = (hpRatio  * 100) + '%';
  document.getElementById('mp-bar').style.width  = (mpRatio  * 100) + '%';
  document.getElementById('hp-val').textContent  = `${PLAYER_STATS.hp}/${PLAYER_STATS.maxHp}`;
  document.getElementById('mp-val').textContent  = `${PLAYER_STATS.mp}/${PLAYER_STATS.maxMp}`;

  const goldEl = document.getElementById('gold-val');
  if (goldEl) goldEl.textContent = `${PLAYER_STATS.gold} 냥`;

  const expBar = document.getElementById('exp-bar');
  const expVal = document.getElementById('exp-val');
  if (expBar) expBar.style.width = (expRatio * 100) + '%';
  if (expVal) expVal.textContent = `Lv.${PLAYER_STATS.lv}`;

  // 스탯 포인트 알림
  const spBadge = document.getElementById('stat-point-badge');
  if (spBadge) {
    spBadge.textContent = PLAYER_STATS.statPoints > 0 ? `+${PLAYER_STATS.statPoints}` : '';
    spBadge.style.display = PLAYER_STATS.statPoints > 0 ? 'block' : 'none';
  }
}

/* ── 레벨업 처리 ─────────────────────────────────── */
function tryLevelUp() {
  if (PLAYER_STATS.exp < PLAYER_STATS.expNext) return;
  PLAYER_STATS.exp     -= PLAYER_STATS.expNext;
  PLAYER_STATS.lv      += 1;
  PLAYER_STATS.expNext  = PLAYER_STATS.lv * 70;
  PLAYER_STATS.maxHp   += 10;
  PLAYER_STATS.maxMp   += 5;
  PLAYER_STATS.hp       = PLAYER_STATS.maxHp;
  PLAYER_STATS.mp       = PLAYER_STATS.maxMp;
  PLAYER_STATS.statPoints += 3;
  updatePlayerHUD();
  addMsg('관아', `🌟 레벨 업! Lv.${PLAYER_STATS.lv} — 능력치 포인트 3점을 배분하세요! (복식창 C)`, 'system');
}

/* ── 스탯 포인트 배분 ─────────────────────────────── */
function allocateStat(stat) {
  if (PLAYER_STATS.statPoints <= 0) return;
  PLAYER_STATS[stat] = (PLAYER_STATS[stat] || 0) + 1;
  PLAYER_STATS.statPoints -= 1;
  updatePlayerHUD();
  renderStatAlloc();
}

/* ── 전투 스탯 계산 (장비 포함) ───────────────────── */
function getEffectiveAtk() {
  let bonus = 0;
  Object.values(EQUIPMENT).forEach(item => { if (item?.stats?.atk) bonus += item.stats.atk; });
  return PLAYER_STATS.atk + bonus;
}
function getEffectiveDef() {
  let bonus = 0;
  Object.values(EQUIPMENT).forEach(item => { if (item?.stats?.def) bonus += item.stats.def; });
  return PLAYER_STATS.def + bonus;
}
function getEffectiveWis() {
  let bonus = 0;
  Object.values(EQUIPMENT).forEach(item => { if (item?.stats?.wis) bonus += item.stats.wis; });
  return PLAYER_STATS.wis + bonus;
}
function getAtkSpeed() { return Math.min(2.0, 1.0 + (PLAYER_STATS.atk - 5) * 0.03); }

/* ── 복식창 스탯 렌더 ────────────────────────────── */
function renderStatAlloc() {
  const container = document.getElementById('stat-alloc-panel');
  if (!container) return;
  const sp = PLAYER_STATS.statPoints;
  container.innerHTML = `
    <div class="sa-title">⚡ 능력치 배분 ${sp > 0 ? `<span class="sa-pts">(잔여 ${sp}점)</span>` : ''}</div>
    ${[
      ['atk','무 력','⚔',`기본 공격력 (현재: ${getEffectiveAtk()})`],
      ['def','방어력','🛡',`피해 감소 (현재: ${getEffectiveDef()})`],
      ['wis','학 식','📚',`내공·마법 배율 (현재: ${getEffectiveWis()})`],
    ].map(([key,label,icon,desc]) => `
      <div class="sa-row">
        <span class="sa-icon">${icon}</span>
        <span class="sa-label">${label}</span>
        <span class="sa-base">${PLAYER_STATS[key]}</span>
        <span class="sa-desc">${desc}</span>
        ${sp > 0 ? `<button class="sa-btn" onclick="allocateStat('${key}')">+</button>` : ''}
      </div>
    `).join('')}
  `;
}
