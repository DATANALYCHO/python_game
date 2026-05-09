'use strict';

/* ════════════════════════════════════════════════════════════
   용병 UI — 고용소 창 / 용병 상태창
════════════════════════════════════════════════════════════ */

function openMercHire() {
  const win = document.getElementById('win-merc-hire');
  if (!win) return;
  renderMercHireList();
  win.classList.add('open');
}
function closeMercHire() {
  const win = document.getElementById('win-merc-hire');
  if (win) win.classList.remove('open');
}
function toggleMercHire() {
  const win = document.getElementById('win-merc-hire');
  if (!win) return;
  win.classList.contains('open') ? closeMercHire() : openMercHire();
}

function renderMercHireList() {
  const list = document.getElementById('merc-hire-list');
  if (!list) return;
  list.innerHTML = '';
  MERCENARY_DEFS.forEach(def => {
    const isHired = HIRED_MERCENARY?.defId === def.id;
    const card = document.createElement('div');
    card.className = 'merc-card' + (isHired ? ' hired' : '');
    card.innerHTML = `
      <div class="merc-card-icon">${def.icon}</div>
      <div class="merc-card-info">
        <div class="merc-card-name">${def.name}</div>
        <div class="merc-card-desc">${def.desc}</div>
        <div class="merc-card-stats">
          ⚔${def.stats.atk} 🛡${def.stats.def} ❤${def.stats.hp}
        </div>
        <div class="merc-card-skills">스킬: ${def.skills.map(s => MERC_SKILL_DEFS[s]?.icon + MERC_SKILL_DEFS[s]?.name).join(' · ')}</div>
      </div>
      <div class="merc-card-action">
        ${isHired
          ? `<button class="merc-fire-btn" onclick="fireMercenary();renderMercHireList();updatePlayerHUD();">해고 (${def.hireCost}냥 환불 없음)</button>`
          : `<button class="merc-hire-btn" onclick="hireMercenary('${def.id}');renderMercHireList();updatePlayerHUD();">${def.hireCost}냥 고용</button>`
        }
      </div>
    `;
    list.appendChild(card);
  });
}

/* ── 용병 상태창 ──────────────────────────── */
function openMercStatus() {
  const win = document.getElementById('win-merc');
  if (!win) return;
  renderMercStatus();
  win.classList.add('open');
  document.getElementById('btn-merc').classList.add('active');
}
function closeMercStatus() {
  const win = document.getElementById('win-merc');
  if (win) win.classList.remove('open');
  const btn = document.getElementById('btn-merc');
  if (btn) btn.classList.remove('active');
}
function toggleMercStatus() {
  const win = document.getElementById('win-merc');
  if (!win) return;
  win.classList.contains('open') ? closeMercStatus() : openMercStatus();
}

function renderMercStatus() {
  const body = document.getElementById('merc-status-body');
  if (!body) return;
  if (!HIRED_MERCENARY) {
    body.innerHTML = '<div style="color:#888;text-align:center;padding:20px;">고용된 용병이 없습니다.<br>월드에서 용병 고용소를 방문하세요.</div>';
    return;
  }
  const def = getMercDef();
  if (!def) return;
  const hpPct = Math.round((HIRED_MERCENARY.hp / HIRED_MERCENARY.maxHp) * 100);
  const expPct = Math.round((HIRED_MERCENARY.exp / HIRED_MERCENARY.expNext) * 100);
  const weap = HIRED_MERCENARY.equipment?.weapon;
  const armor = HIRED_MERCENARY.equipment?.body;
  body.innerHTML = `
    <div class="merc-portrait">
      <span style="font-size:36px">${def.icon}</span>
      <div class="merc-name-lv">${HIRED_MERCENARY.name} <span style="color:#d4af37">Lv.${HIRED_MERCENARY.level}</span></div>
    </div>
    <div class="merc-bars">
      <div class="merc-bar-row"><span>HP</span>
        <div class="merc-bar-bg"><div class="merc-bar-hp" style="width:${hpPct}%"></div></div>
        <span>${HIRED_MERCENARY.hp}/${HIRED_MERCENARY.maxHp}</span>
      </div>
      <div class="merc-bar-row"><span>EXP</span>
        <div class="merc-bar-bg"><div class="merc-bar-exp" style="width:${expPct}%"></div></div>
        <span>${HIRED_MERCENARY.exp}/${HIRED_MERCENARY.expNext}</span>
      </div>
    </div>
    <div class="merc-stat-grid">
      <div>⚔ 공격 <b>${getMercEffectiveAtk()}</b></div>
      <div>🛡 방어 <b>${getMercEffectiveDef()}</b></div>
      <div>💨 속도 <b>${def.stats.speed}</b></div>
      <div>🎯 사거리 <b>${def.atkRange}</b></div>
    </div>
    <div class="merc-equip-section">
      <div class="merc-eq-title">장비</div>
      <div class="merc-eq-row">
        <span>무기</span>
        <div class="merc-eq-slot ${weap ? 'filled' : ''}" onclick="openMercEquipPicker('weapon')">
          ${weap ? `${weap.icon} <span style="color:${weap.rarityColor}">${weap.name}</span>` : '— 비어 있음'}
        </div>
        ${weap ? `<button class="merc-unequip" onclick="mercUnequip('weapon')">벗기</button>` : ''}
      </div>
      <div class="merc-eq-row">
        <span>갑옷</span>
        <div class="merc-eq-slot ${armor ? 'filled' : ''}" onclick="openMercEquipPicker('body')">
          ${armor ? `${armor.icon} <span style="color:${armor.rarityColor}">${armor.name}</span>` : '— 비어 있음'}
        </div>
        ${armor ? `<button class="merc-unequip" onclick="mercUnequip('body')">벗기</button>` : ''}
      </div>
    </div>
    <div class="merc-skill-section">
      <div class="merc-eq-title">스킬</div>
      <div class="merc-skill-list">
        ${def.skills.map(sid => {
          const sk = MERC_SKILL_DEFS[sid];
          return `<div class="merc-skill-item">${sk.icon} <b>${sk.name}</b> — ${sk.desc}</div>`;
        }).join('')}
      </div>
    </div>
    <div style="margin-top:8px;text-align:center">
      <button class="merc-fire-btn" onclick="fireMercenary();renderMercStatus();">해고하기</button>
    </div>
  `;
}

function openMercEquipPicker(slot) {
  if (!HIRED_MERCENARY) return;
  const compatible = INVENTORY.filter(i => {
    if (slot === 'weapon') return i.equipSlot === 'weapon';
    if (slot === 'body') return i.equipSlot === 'body';
    return false;
  });
  const picker = document.getElementById('merc-equip-picker');
  if (!picker) return;
  picker.innerHTML = `<div class="merc-picker-title">${slot === 'weapon' ? '무기' : '갑옷'} 선택</div>`;
  if (compatible.length === 0) {
    picker.innerHTML += '<div style="color:#888;padding:8px;">인벤토리에 해당 장비가 없습니다.</div>';
  }
  compatible.forEach(item => {
    const btn = document.createElement('button');
    btn.className = 'merc-picker-item';
    btn.innerHTML = `${item.icon} <span style="color:${item.rarityColor}">${item.name}</span> ⚔${item.stats?.atk||0} 🛡${item.stats?.def||0}`;
    btn.onclick = () => { mercEquip(slot, item); picker.innerHTML = ''; renderMercStatus(); };
    picker.appendChild(btn);
  });
  const cancelBtn = document.createElement('button');
  cancelBtn.className = 'merc-picker-cancel';
  cancelBtn.textContent = '취소';
  cancelBtn.onclick = () => { picker.innerHTML = ''; };
  picker.appendChild(cancelBtn);
}

function mercEquip(slot, item) {
  if (!HIRED_MERCENARY) return;
  HIRED_MERCENARY.equipment[slot] = item;
  addMsg('관아', `⚔ ${HIRED_MERCENARY.name}에게 ${item.name}을(를) 장착했습니다!`, 'system');
}

function mercUnequip(slot) {
  if (!HIRED_MERCENARY) return;
  const item = HIRED_MERCENARY.equipment[slot];
  if (!item) return;
  HIRED_MERCENARY.equipment[slot] = null;
  addMsg('관아', `🔓 ${HIRED_MERCENARY.name}의 ${item.name}을(를) 벗겼습니다.`, 'system');
  renderMercStatus();
}

function mercGainExp(amount) {
  if (!HIRED_MERCENARY) return;
  HIRED_MERCENARY.exp += amount;
  while (HIRED_MERCENARY.exp >= HIRED_MERCENARY.expNext) {
    HIRED_MERCENARY.exp -= HIRED_MERCENARY.expNext;
    HIRED_MERCENARY.level++;
    HIRED_MERCENARY.expNext = Math.floor(HIRED_MERCENARY.expNext * 1.5);
    const def = getMercDef();
    if (def) {
      HIRED_MERCENARY.maxHp = def.stats.maxHp + (HIRED_MERCENARY.level - 1) * 10;
      HIRED_MERCENARY.hp = HIRED_MERCENARY.maxHp;
    }
    addMsg('관아', `🌟 ${HIRED_MERCENARY.name} 레벨 업! Lv.${HIRED_MERCENARY.level}!`, 'system');
  }
}
