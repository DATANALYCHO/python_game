'use strict';

/* ════════════════════════════════════════════════════════════
   상점 UI — 구매 / 매각
════════════════════════════════════════════════════════════ */

let _shopTab = 'buy';

const _RARITY_BASE = { '일반': 50, '희귀': 100, '고귀': 150 };

function openShop() {
  document.getElementById('win-shop').classList.add('open');
  document.getElementById('btn-shop').classList.add('active');
  renderShop();
}
function closeShop() {
  document.getElementById('win-shop').classList.remove('open');
  document.getElementById('btn-shop').classList.remove('active');
}
function toggleShop() {
  document.getElementById('win-shop').classList.contains('open') ? closeShop() : openShop();
}

function switchShopTab(tab) {
  _shopTab = tab;
  document.getElementById('shop-tab-buy').classList.toggle('active',  tab === 'buy');
  document.getElementById('shop-tab-sell').classList.toggle('active', tab === 'sell');
  renderShop();
}

function renderShop() {
  document.getElementById('shop-gold').textContent = `💰 ${PLAYER_STATS.gold} 냥`;
  const body = document.getElementById('shop-body');
  body.innerHTML = '';
  _shopTab === 'buy' ? _renderBuyList(body) : _renderSellList(body);
}

function _renderBuyList(body) {
  if (!SHOP_ITEMS.length) {
    body.innerHTML = '<div class="shop-empty">입고된 물품이 없습니다.</div>';
    return;
  }
  SHOP_ITEMS.forEach(({ price, item }) => {
    const owned = !!INVENTORY.find(i => i.id === item.id);
    const el = document.createElement('div');
    el.className = 'shop-row' + (owned ? ' owned' : '');
    el.innerHTML = `
      <div class="shop-item-icon">${item.icon}</div>
      <div class="shop-item-info">
        <div class="shop-item-name" style="color:${item.rarityColor}">${item.name}
          <span class="shop-rarity-tag">★ ${item.rarity}</span>
        </div>
        <div class="shop-item-desc">${item.desc.split('\n')[0]}</div>
        <div class="shop-item-stats">무 ${item.stats.atk} / 방 ${item.stats.def} / 학 ${item.stats.wis}</div>
      </div>
      <div class="shop-item-right">
        <div class="shop-price">💰 ${price}</div>
        ${owned
          ? '<div class="shop-owned-tag">보유중</div>'
          : `<button class="shop-btn shop-btn-buy" onclick="buyItem('${item.id}',${price})">구매</button>`}
      </div>`;
    body.appendChild(el);
  });
}

function _renderSellList(body) {
  if (!INVENTORY.length) {
    body.innerHTML = '<div class="shop-empty">보따리가 비어 있습니다.</div>';
    return;
  }
  INVENTORY.forEach(item => {
    const base  = item.price || _RARITY_BASE[item.rarity] || 50;
    const sell  = Math.max(1, Math.floor(base / 2));
    const el    = document.createElement('div');
    el.className = 'shop-row';
    el.innerHTML = `
      <div class="shop-item-icon">${item.icon}</div>
      <div class="shop-item-info">
        <div class="shop-item-name" style="color:${item.rarityColor}">${item.name}</div>
        <div class="shop-item-stats">무 ${item.stats?.atk||0} / 방 ${item.stats?.def||0} / 학 ${item.stats?.wis||0}</div>
      </div>
      <div class="shop-item-right">
        <div class="shop-price">💰 ${sell}</div>
        <button class="shop-btn shop-btn-sell" onclick="sellItem('${item.id}',${sell})">매각</button>
      </div>`;
    body.appendChild(el);
  });
}

/* ── 구매 ───────────────────────────────────────── */
function buyItem(itemId, price) {
  if (PLAYER_STATS.gold < price) {
    addMsg('관아', '💰 냥이 부족합니다!', 'system');
    return;
  }
  const entry = SHOP_ITEMS.find(s => s.item.id === itemId);
  if (!entry) return;
  if (INVENTORY.find(i => i.id === itemId)) {
    addMsg('관아', '이미 보따리에 있습니다.', 'system');
    return;
  }
  PLAYER_STATS.gold -= price;
  addItem({ ...entry.item });
  addMsg('관아', `🛒 ${entry.item.name} 구매! (-${price}냥)`, 'system');
  renderShop();
  updatePlayerHUD();
}

/* ── 매각 ───────────────────────────────────────── */
function sellItem(itemId, price) {
  const idx = INVENTORY.findIndex(i => i.id === itemId);
  if (idx < 0) return;
  /* 장착 중이면 해제 */
  Object.keys(EQUIPMENT).forEach(slot => {
    if (EQUIPMENT[slot]?.id === itemId) {
      EQUIPMENT[slot] = null;
      if (typeof refreshPlayerTexture === 'function') refreshPlayerTexture();
      if (typeof refreshEquipUI       === 'function') refreshEquipUI();
    }
  });
  const item = INVENTORY.splice(idx, 1)[0];
  PLAYER_STATS.gold += price;
  addMsg('관아', `💰 ${item.name} 매각! (+${price}냥)`, 'system');
  renderShop();
  updatePlayerHUD();
}
