'use strict';

/* ════════════════════════════════════════════════════════════
   서신 (채팅) UI
════════════════════════════════════════════════════════════ */

const chatLog   = document.getElementById('chat-log');
const chatInput = document.getElementById('chat-input');
const chatSend  = document.getElementById('chat-send');

function addMsg(name, text, type='me') {
  const d = document.createElement('div');
  d.className = `msg ${type}`;
  d.innerHTML = `<span class="name">${name}</span><span class="text">${text}</span>`;
  chatLog.appendChild(d);
  chatLog.scrollTop = chatLog.scrollHeight;
  if (chatLog.children.length > 60) chatLog.removeChild(chatLog.firstChild);
}

function sendMsg() {
  const text = chatInput.value.trim();
  if (!text) return;
  chatInput.value = '';
  addMsg('나', text, 'me');
  if (window.scene) window.scene.showBubble(text);
}
chatSend.addEventListener('click', sendMsg);
chatInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') { e.preventDefault(); sendMsg(); }
});
