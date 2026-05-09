'use strict';

/* ════════════════════════════════════════════════════════════
   과업(퀘스트) UI — 멀티 퀘스트 지원
════════════════════════════════════════════════════════════ */

const questHudEl      = document.getElementById('quest-hud');
const questCompleteEl = document.getElementById('quest-complete');

/* ── 퀘스트 HUD 갱신 (활성 과업 표시) ──────────── */
function updateQuestHUD() {
  const activeList = QUEST_DEFS.filter(q => {
    const st = QUESTS[q.id];
    return st?.active && !st?.completed;
  });

  if (activeList.length === 0) {
    questHudEl.style.display = 'none';
    return;
  }

  questHudEl.style.display = 'block';
  // 가장 최근에 활성화된 퀘스트 표시
  const q  = activeList[activeList.length - 1];
  const st = QUESTS[q.id];

  let descHtml = q.desc;
  if (q.killTarget) {
    const cnt = st.count || 0;
    descHtml += ` <strong>(${cnt}/${q.killTarget.count})</strong>`;
  }

  document.getElementById('quest-hud-name').textContent = q.title;
  document.getElementById('quest-hud-desc').innerHTML   = descHtml;

  // 복수 퀘스트 안내
  if (activeList.length > 1) {
    document.getElementById('quest-hud-name').textContent =
      `[${activeList.length}개 진행중] ${q.title}`;
  }
}

/* ── 과업 완료 공통 처리 ─────────────────────────── */
function completeQuest(id, rewardMsg) {
  const def = QUEST_DEFS.find(q => q.id === id);
  if (!def) return;
  QUESTS[id].completed = true;
  QUESTS[id].active    = false;

  // 팝업 내용 갱신
  const nameEl   = document.querySelector('.qc-name');
  const rewardEl = document.querySelector('.qc-reward');
  if (nameEl)   nameEl.textContent   = def.title;
  if (rewardEl) rewardEl.textContent = `✨ ${rewardMsg || def.reward}`;

  questCompleteEl.classList.add('open');
  updateQuestHUD();
  if (document.getElementById('win-quest').classList.contains('open')) renderQList();
  addMsg('관아', `🎊 과업 완료! ${def.title}`, 'system');
  addMsg('관아', `🎁 보상: ${rewardMsg || def.reward}`, 'system');
  setTimeout(() => questCompleteEl.classList.remove('open'), 5000);
  if (typeof saveGame === 'function') saveGame();
}

/* ── hello_python 전용 (modals.js 호환) ─────────── */
function applyQuestRewards(id) {
  const def = QUEST_DEFS.find(q => q.id === id);
  const rewards = def?.rewards || {};
  if (rewards.exp) {
    PLAYER_STATS.exp += rewards.exp;
    if (typeof tryLevelUp === 'function') tryLevelUp();
  }
  if (rewards.gold) PLAYER_STATS.gold += rewards.gold;
  if (rewards.itemId) {
    const item = typeof _findItem === 'function' ? _findItem(rewards.itemId) : null;
    if (item) addItem({ ...item });
  }
  if (typeof updatePlayerHUD === 'function') updatePlayerHUD();
}

function completeCodingChallenge(challenge) {
  const questId = challenge.questId;
  if (!questId || !QUESTS[questId] || QUESTS[questId].completed) return;
  applyQuestRewards(questId);
  completeQuest(questId, '\uacbd\ud5d8\uce58 30, 50\ub0e5, \uace0\uc11c (\u53e4\u66f8)\ub97c \ubc1b\uc558\uc2b5\ub2c8\ub2e4.');
}

function showQuestComplete() {
  completeCodingChallenge({ questId: 'hello_python' });
}

let _qTab = 'active';

function switchQTab(tab) {
  _qTab = tab;
  document.querySelectorAll('.q-tab').forEach(el => el.classList.remove('active'));
  document.getElementById('qtab-' + tab).classList.add('active');
  renderQList();
}

function renderQList() {
  const area = document.getElementById('q-list');
  area.innerHTML = '';
  const showDone = _qTab === 'completed';

  const entries = QUEST_DEFS.filter(q => {
    const st = QUESTS[q.id];
    return showDone ? st?.completed : (st?.active && !st?.completed);
  });

  if (entries.length === 0) {
    area.innerHTML = `<div id="q-empty">${showDone ? '완료한 과업이 없습니다.' : '진행 중인 과업이 없습니다.'}</div>`;
    return;
  }

  entries.forEach(q => {
    const st       = QUESTS[q.id];
    const done     = !!st?.completed;
    const dotColor = done ? '#d4af37' : '#fbbf24';

    let objText = q.objective;
    if (q.killTarget && !done) {
      objText += ` (${st.count || 0}/${q.killTarget.count})`;
    }

    const el = document.createElement('div');
    el.className = 'q-entry' + (done ? ' done' : '');
    el.innerHTML = `
      <div class="q-head">
        <div class="q-dot" style="background:${dotColor}"></div>
        <div class="q-title">${q.title}</div>
      </div>
      <div class="q-giver">의뢰인: ${q.giver}</div>
      <div class="q-obj">📌 ${objText}</div>
      ${done
        ? `<div class="q-done">✔ 완료 — ${q.reward}</div>`
        : `<div class="q-reward">보상: ${q.reward}</div>`
      }`;
    area.appendChild(el);
  });
}
