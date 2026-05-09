'use strict';

/* ════════════════════════════════════════════════════════════
   스킬창 UI
════════════════════════════════════════════════════════════ */

function openSkills() {
  document.getElementById('win-skills').classList.add('open');
  document.getElementById('btn-skills').classList.add('active');
  renderSkillList();
}
function closeSkills() {
  document.getElementById('win-skills').classList.remove('open');
  document.getElementById('btn-skills').classList.remove('active');
}
function toggleSkills() {
  document.getElementById('win-skills').classList.contains('open') ? closeSkills() : openSkills();
}

/* cooldowns: { skillId: remainingMs } — HuntScene에서 전달 */
function renderSkillList(cooldowns) {
  const cd   = cooldowns || {};
  const body = document.getElementById('skill-list');
  body.innerHTML = '';

  SKILL_DEFS.forEach(skill => {
    const rem   = Math.max(0, cd[skill.id] || 0);
    const ready = rem <= 0;
    const el    = document.createElement('div');
    el.className = 'skill-entry' + (ready ? '' : ' on-cd');
    el.innerHTML = `
      <div class="skill-hotkey-badge">${skill.hotkey}</div>
      <div class="skill-icon-lg">${skill.icon}</div>
      <div class="skill-info">
        <div class="skill-name">${skill.name}</div>
        <div class="skill-desc">${skill.desc}</div>
        <div class="skill-meta">
          <span class="skill-mp-cost">내공 ${skill.mpCost}</span>
          <span class="skill-cd-state ${ready ? 'ready' : 'cooling'}">
            ${ready ? '준비됨' : `재충전 ${Math.ceil(rem/1000)}s`}
          </span>
        </div>
      </div>`;
    body.appendChild(el);
  });
}
