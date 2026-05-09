'use strict';

/* ════════════════════════════════════════════════════════════
   보따리(인벤토리) & 복식(장비) UI + 윈도우 관리
════════════════════════════════════════════════════════════ */

/* ── 윈도우 관리 ────────────────────────────────── */
const WIN_MAP = { inv:'win-inventory', equip:'win-equip', quest:'win-quest', controls:'win-controls', merc:'win-merc' };
const BTN_MAP = { inv:'btn-inv', equip:'btn-equip', quest:'btn-quest', controls:'btn-controls', merc:'btn-merc' };
let _selItem = null;

function openWin(key) {
  document.getElementById(WIN_MAP[key]).classList.add('open');
  document.getElementById(BTN_MAP[key]).classList.add('active');
  if (key==='inv')   renderInvGrid();
  if (key==='equip') renderEquipBody();
  if (key==='quest') renderQList();
}
function closeWin(key) {
  document.getElementById(WIN_MAP[key]).classList.remove('open');
  document.getElementById(BTN_MAP[key]).classList.remove('active');
  if (key==='inv') { _selItem = null; }
}
function toggleWin(key) {
  document.getElementById(WIN_MAP[key]).classList.contains('open') ? closeWin(key) : openWin(key);
}

/* ── 보따리 (인벤토리) ──────────────────────────── */
const GRID_COLS = 5, GRID_ROWS = 4;

function addItem(item) {
  if (INVENTORY.find(i => i.id === item.id)) return;
  INVENTORY.push(item);
  if (document.getElementById('win-inventory').classList.contains('open')) renderInvGrid();
}

function renderInvGrid() {
  const grid = document.getElementById('inv-grid');
  grid.innerHTML = '';
  /* 장착 중인 아이템 ID 집합 */
  const equippedIds = new Set(Object.values(EQUIPMENT).filter(Boolean).map(e => e.id));
  const visibleItems = INVENTORY.filter(i => !equippedIds.has(i.id));
  const total = GRID_COLS * GRID_ROWS;
  for (let i = 0; i < total; i++) {
    const item = visibleItems[i] || null;
    const slot = document.createElement('div');
    slot.className = 'inv-slot' + (item ? ' has-item' : '');
    if (item && _selItem?.id === item.id) slot.classList.add('selected');
    if (item) {
      slot.textContent = item.icon;
      const dot = document.createElement('div');
      dot.className = 'rarity-dot';
      dot.style.background = item.rarityColor;
      slot.appendChild(dot);
      slot.addEventListener('click', () => selectInvItem(item));
    }
    grid.appendChild(slot);
  }
}

function selectInvItem(item) {
  _selItem = item;
  renderInvGrid();
  document.getElementById('inv-detail-empty').style.display = 'none';
  const dc = document.getElementById('inv-dc');
  dc.classList.add('show');
  document.getElementById('inv-dc-name').innerHTML   = `${item.icon} <span style="color:${item.rarityColor}">${item.name}</span>`;
  document.getElementById('inv-dc-rarity').innerHTML = `<span style="color:${item.rarityColor}">★ ${item.rarity}</span>`;
  document.getElementById('inv-dc-desc').textContent  = item.desc;
  const btn = document.getElementById('inv-equip-btn');
  if (item.equipSlot) {
    const worn = EQUIPMENT[item.equipSlot];
    if (worn?.id === item.id) {
      btn.textContent = '벗기'; btn.className = 'unequip'; btn.disabled = false;
      btn.onclick = () => { unequipSlot(item.equipSlot); renderInvGrid(); selectInvItem(item); };
    } else {
      btn.textContent = '갖추기'; btn.className = ''; btn.disabled = false;
      btn.onclick = () => { equipItem(item); renderInvGrid(); selectInvItem(item); };
    }
  } else {
    btn.textContent = '갖출 수 없음'; btn.className = ''; btn.disabled = true; btn.onclick = null;
  }
}

/* ── 복식 (장비) ────────────────────────────────── */
function equipItem(item) {
  if (!item.equipSlot) return;
  EQUIPMENT[item.equipSlot] = item;
  refreshEquipUI();
  refreshPlayerTexture();
  addMsg('관아', `👘 ${item.name} 갖춤!`, 'system');
}
function unequipSlot(slot) {
  const item = EQUIPMENT[slot];
  if (!item) return;
  EQUIPMENT[slot] = null;
  refreshEquipUI();
  refreshPlayerTexture();
  addMsg('관아', `🔓 ${item.name} 벗음!`, 'system');
}
function refreshEquipUI() {
  if (document.getElementById('win-equip').classList.contains('open')) renderEquipBody();
  calcStats();
}

function renderEquipBody() {
  const body = document.getElementById('equip-body');
  body.innerHTML = '';
  EQUIP_SLOT_DEFS.forEach(def => {
    const eq  = EQUIPMENT[def.id];
    const row = document.createElement('div');
    row.className = 'eq-row';
    const box = document.createElement('div');
    box.className = 'eq-box' + (eq ? ' filled' : '');
    if (eq) {
      box.innerHTML = `<div class="eq-icon">${eq.icon}</div><div class="eq-name" style="color:${eq.rarityColor}">${eq.name}</div>`;
      box.title = '클릭해서 벗기';
      box.addEventListener('click', () => { unequipSlot(def.id); if (_selItem) selectInvItem(_selItem); });
    } else {
      box.innerHTML = `<div class="eq-empty">— 비어 있음</div>`;
    }
    row.innerHTML = `<div class="eq-label">${def.label}</div>`;
    row.appendChild(box);
    body.appendChild(row);
  });
  calcStats();
  if (typeof renderStatAlloc === 'function') renderStatAlloc();
}

function calcStats() {
  let atk=0, def=0, wis=0;
  Object.values(EQUIPMENT).forEach(eq => {
    if (!eq) return;
    atk += eq.stats?.atk || 0;
    def += eq.stats?.def || 0;
    wis += eq.stats?.wis || 0;
  });
  document.getElementById('stat-atk').textContent = atk;
  document.getElementById('stat-def').textContent = def;
  document.getElementById('stat-wis').textContent = wis;
}
