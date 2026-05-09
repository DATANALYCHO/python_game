'use strict';

/* ════════════════════════════════════════════════════════════
   대화창 UI
════════════════════════════════════════════════════════════ */

const dialogEl   = document.getElementById('dialog');
const dialogDot  = document.getElementById('dialog-dot');
const dialogName = document.getElementById('dialog-name');
const dialogText = document.getElementById('dialog-text');
const dialogProg = document.getElementById('dialog-progress');
const dialogHint = document.getElementById('dialog-hint');

dialogEl.addEventListener('click', () => {
  if (window.scene) window.scene.advanceDialog();
});
