'use strict';

/* Account management and save/load. */
const SAVE_VERSION = 2;

function _hash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) h = (h * 33 ^ str.charCodeAt(i)) >>> 0;
  return h.toString(36);
}
function _getAccounts() { return JSON.parse(localStorage.getItem('joseon_accounts') || '{}'); }
function _saveAccounts(a) { localStorage.setItem('joseon_accounts', JSON.stringify(a)); }
function getCurrentUser() { return JSON.parse(localStorage.getItem('joseon_session') || 'null'); }
function _setSession(u) { localStorage.setItem('joseon_session', JSON.stringify(u)); }
function clearSession() { localStorage.removeItem('joseon_session'); }

function register(username, password, nickname) {
  if (!username || !password || !nickname) return '\ubaa8\ub4e0 \ud56d\ubaa9\uc744 \uc785\ub825\ud558\uc138\uc694.';
  if (!/^[a-zA-Z0-9_]{2,20}$/.test(username)) return '\uc544\uc774\ub514\ub294 \uc601\ubb38, \uc22b\uc790, _ \uc870\ud569 2~20\uc790\uc5ec\uc57c \ud569\ub2c8\ub2e4.';
  if (password.length < 4) return '\ube44\ubc00\ubc88\ud638\ub294 4\uc790 \uc774\uc0c1\uc774\uc5b4\uc57c \ud569\ub2c8\ub2e4.';
  const accounts = _getAccounts();
  if (accounts[username]) return '\uc774\ubbf8 \uc0ac\uc6a9 \uc911\uc778 \uc544\uc774\ub514\uc785\ub2c8\ub2e4.';
  accounts[username] = { passwordHash: _hash(password), nickname, save: null };
  _saveAccounts(accounts);
  _setSession({ username, nickname });
  return null;
}
function login(username, password) {
  if (!username || !password) return '\uc544\uc774\ub514\uc640 \ube44\ubc00\ubc88\ud638\ub97c \uc785\ub825\ud558\uc138\uc694.';
  const accounts = _getAccounts();
  const acc = accounts[username];
  if (!acc) return '\uc874\uc7ac\ud558\uc9c0 \uc54a\ub294 \uc544\uc774\ub514\uc785\ub2c8\ub2e4.';
  if (acc.passwordHash !== _hash(password)) return '\ube44\ubc00\ubc88\ud638\uac00 \ud2c0\ub838\uc2b5\ub2c8\ub2e4.';
  _setSession({ username, nickname: acc.nickname });
  return null;
}
function logoutUser() {
  saveGame();
  clearSession();
  location.reload();
}
function _cloneQuestState() {
  return Object.fromEntries(Object.entries(QUESTS).map(([id, state]) => [id, { ...state }]));
}
function _itemToId(item) { return item?.id || null; }
function _equipmentToIds(equipment) {
  return Object.fromEntries(Object.entries(equipment || {}).map(([slot, item]) => [slot, _itemToId(item)]));
}
function _getAllItems() {
  return [
    ...(typeof LOOT_TABLE !== 'undefined' ? LOOT_TABLE : []),
    ...(typeof FOREST_LOOT_TABLE !== 'undefined' ? FOREST_LOOT_TABLE : []),
    ...(typeof SHOP_ITEMS !== 'undefined' ? SHOP_ITEMS.map(s => s.item) : []),
    ...(typeof LIBRARIAN_REWARD !== 'undefined' ? [LIBRARIAN_REWARD] : []),
    ...(typeof EXPLORE_FOREST_REWARD !== 'undefined' ? [EXPLORE_FOREST_REWARD] : []),
  ];
}
function _findItem(itemId) {
  return _getAllItems().find(item => item.id === itemId) || null;
}
function _serializeMercenary() {
  if (typeof HIRED_MERCENARY === 'undefined' || !HIRED_MERCENARY) return null;
  return {
    ...HIRED_MERCENARY,
    equipment: _equipmentToIds(HIRED_MERCENARY.equipment),
    skillCooldowns: { ...(HIRED_MERCENARY.skillCooldowns || {}) },
  };
}
function _restoreMercenary(mercSave) {
  if (typeof HIRED_MERCENARY === 'undefined') return;
  if (!mercSave) { HIRED_MERCENARY = null; return; }
  const equipment = { weapon: null, body: null };
  Object.entries(mercSave.equipment || {}).forEach(([slot, itemId]) => {
    const item = itemId ? _findItem(itemId) : null;
    equipment[slot] = item ? { ...item } : null;
  });
  HIRED_MERCENARY = { ...mercSave, equipment, skillCooldowns: { ...(mercSave.skillCooldowns || {}) } };
}
function _migrateSave(rawSave) {
  if (!rawSave) return null;
  if (rawSave.version >= SAVE_VERSION) return rawSave;
  const migrated = {
    version: SAVE_VERSION,
    inventory: Array.isArray(rawSave.inventory) ? rawSave.inventory : [],
    equipment: rawSave.equipment || {},
    quests: rawSave.quests || {},
    stats: rawSave.stats || {},
    mercenary: rawSave.mercenary || null,
  };
  if (rawSave.quest) {
    migrated.quests.hello_python = {
      ...QUESTS.hello_python,
      active: !!rawSave.quest.active,
      completed: !!rawSave.quest.completed,
    };
  }
  return migrated;
}
function saveGame() {
  const user = getCurrentUser();
  if (!user) return;
  const accounts = _getAccounts();
  if (!accounts[user.username]) return;
  accounts[user.username].save = {
    version: SAVE_VERSION,
    inventory: INVENTORY.map(_itemToId).filter(Boolean),
    equipment: _equipmentToIds(EQUIPMENT),
    quests: _cloneQuestState(),
    stats: { ...PLAYER_STATS },
    mercenary: _serializeMercenary(),
  };
  _saveAccounts(accounts);
  if (typeof addMsg === 'function') addMsg('\uad00\uc544', '\uc800\uc7a5 \uc644\ub8cc!', 'system');
}
function loadGame() {
  const user = getCurrentUser();
  if (!user) return;
  const accounts = _getAccounts();
  const save = _migrateSave(accounts[user.username]?.save);
  if (!save) return;
  INVENTORY.length = 0;
  (save.inventory || []).forEach(id => {
    const item = _findItem(id);
    if (item) INVENTORY.push({ ...item });
  });
  Object.keys(EQUIPMENT).forEach(slot => { EQUIPMENT[slot] = null; });
  Object.entries(save.equipment || {}).forEach(([slot, id]) => {
    const item = id ? _findItem(id) : null;
    if (item && Object.prototype.hasOwnProperty.call(EQUIPMENT, slot)) EQUIPMENT[slot] = { ...item };
  });
  Object.entries(save.quests || {}).forEach(([id, state]) => {
    if (QUESTS[id]) Object.assign(QUESTS[id], state);
  });
  if (save.stats) Object.assign(PLAYER_STATS, save.stats);
  _restoreMercenary(save.mercenary);
  accounts[user.username].save = save;
  _saveAccounts(accounts);
}
function switchAuthTab(tab) {
  document.getElementById('auth-tab-login').classList.toggle('active', tab === 'login');
  document.getElementById('auth-tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('auth-form-login').style.display = tab === 'login' ? 'flex' : 'none';
  document.getElementById('auth-form-register').style.display = tab === 'register' ? 'flex' : 'none';
  document.getElementById('auth-error').style.display = 'none';
}
function _showAuthError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.display = 'block';
}
function _onAuthSuccess() {
  const s = getCurrentUser();
  document.getElementById('auth-overlay').style.display = 'none';
  document.getElementById('user-hud').style.display = 'flex';
  document.getElementById('user-nick').textContent = s.nickname;
  startGame();
}
document.addEventListener('DOMContentLoaded', () => {
  const session = getCurrentUser();
  if (session) {
    document.getElementById('auth-overlay').style.display = 'none';
    document.getElementById('user-hud').style.display = 'flex';
    document.getElementById('user-nick').textContent = session.nickname;
    startGame();
    return;
  }
  document.getElementById('auth-login-btn').addEventListener('click', () => {
    const err = login(document.getElementById('auth-login-id').value.trim(), document.getElementById('auth-login-pw').value);
    if (err) _showAuthError(err); else _onAuthSuccess();
  });
  document.getElementById('auth-reg-btn').addEventListener('click', () => {
    const err = register(document.getElementById('auth-reg-id').value.trim(), document.getElementById('auth-reg-pw').value, document.getElementById('auth-reg-nick').value.trim());
    if (err) _showAuthError(err); else _onAuthSuccess();
  });
  ['auth-login-id', 'auth-login-pw'].forEach(id => document.getElementById(id).addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('auth-login-btn').click();
  }));
  ['auth-reg-id', 'auth-reg-pw', 'auth-reg-nick'].forEach(id => document.getElementById(id).addEventListener('keydown', e => {
    if (e.key === 'Enter') document.getElementById('auth-reg-btn').click();
  }));
});
