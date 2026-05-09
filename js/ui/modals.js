'use strict';

/* ════════════════════════════════════════════════════════════
   모달 UI — 서화 열람 (유튜브), 파이썬 서책 (코딩)
════════════════════════════════════════════════════════════ */

/* ── 서화 열람 모달 (유튜브 영상) ──────────────── */
const videoOverlay  = document.getElementById('video-overlay');
const videoIframe   = document.getElementById('video-iframe');
const videoClose    = document.getElementById('video-close');
const ytDirectLink  = document.getElementById('yt-direct-link');
const videoFallback = document.getElementById('video-fallback');

function openVideo() {
  const youtubeUrl = `https://www.youtube.com/watch?v=${YOUTUBE_ID}`;
  const isLocal = location.protocol === 'file:';
  ytDirectLink.href = youtubeUrl;
  if (isLocal) {
    videoIframe.src = '';
    videoFallback.classList.add('show');
  } else {
    videoFallback.classList.remove('show');
    videoIframe.src =
      `https://www.youtube-nocookie.com/embed/${YOUTUBE_ID}` +
      `?autoplay=1&rel=0&modestbranding=1&fs=1`;
  }
  videoOverlay.classList.add('open');
  if (window.scene) window.scene.videoOpen = true;
}

function closeVideo() {
  videoIframe.src = '';
  videoFallback.classList.remove('show');
  videoOverlay.classList.remove('open');
  if (window.scene) window.scene.videoOpen = false;
}

videoClose.addEventListener('click', closeVideo);
videoOverlay.addEventListener('click', e => { if (e.target === videoOverlay) closeVideo(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && videoOverlay.classList.contains('open')) closeVideo();
});

/* ── 파이썬 서책 모달 (코딩) ───────────────────── */
const codeOverlay  = document.getElementById('code-overlay');
const codeTextarea = document.getElementById('code-textarea');
const codeRunBtn   = document.getElementById('code-run');
const codeClearBtn = document.getElementById('code-clear-btn');
const codeOutput   = document.getElementById('code-output');
const codeStatus   = document.getElementById('code-status');
const codeCloseBtn = document.getElementById('code-close');

let _pyodide        = null;
let _pyodideReady   = false;
let _pyodideLoading = false;

async function initPyodide() {
  if (_pyodideReady || _pyodideLoading) return;
  _pyodideLoading = true;
  codeStatus.textContent = '⏳ 준비 중...';
  try {
    if (!window.loadPyodide) {
      await new Promise((res, rej) => {
        const s = document.createElement('script');
        s.src = 'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/pyodide.js';
        s.onload = res; s.onerror = () => rej(new Error('스크립트 로드 실패'));
        document.head.appendChild(s);
      });
    }
    _pyodide = await window.loadPyodide({
      indexURL: 'https://cdn.jsdelivr.net/pyodide/v0.25.1/full/'
    });
    _pyodide.runPython(`
import sys, io
class _Buf(io.StringIO): pass
sys.stdout = _Buf()
sys.stderr = _Buf()
`);
    _pyodideReady = true;
    codeStatus.textContent = '✅ 준비 완료';
    codeRunBtn.disabled = false;
  } catch (err) {
    codeStatus.textContent = '❌ 로드 실패';
    _appendOutput('오류: ' + err.message + '\n', 'error');
  }
  _pyodideLoading = false;
}

function _appendOutput(text, type = 'normal') {
  const hint = codeOutput.querySelector('.out-hint');
  if (hint) hint.remove();
  const span = document.createElement('span');
  span.className = 'out-' + type;
  span.textContent = text;
  codeOutput.appendChild(span);
  codeOutput.scrollTop = codeOutput.scrollHeight;
}

async function runPythonCode() {
  if (!_pyodideReady) return;
  const code = codeTextarea.value;
  if (!code.trim()) return;
  codeRunBtn.disabled = true;
  codeStatus.textContent = '⚡ 실행 중...';
  codeOutput.innerHTML = '';
  try {
    _pyodide.runPython('sys.stdout = _Buf()\nsys.stderr = _Buf()');
    let result;
    try {
      result = _pyodide.runPython(code);
    } catch(e) {
      _appendOutput(String(e) + '\n', 'error');
      codeStatus.textContent = '❌ 오류 발생';
      codeRunBtn.disabled = false;
      return;
    }
    const stdout = _pyodide.runPython('sys.stdout.getvalue()');
    const stderr = _pyodide.runPython('sys.stderr.getvalue()');
    if (stdout) _appendOutput(stdout, 'normal');
    if (stderr) _appendOutput(stderr, 'error');
    if (result !== undefined && result !== null) {
      _appendOutput('→ ' + String(result) + '\n', 'result');
    }
    if (!stdout && !stderr && (result === undefined || result === null)) {
      _appendOutput('(출력 없음)\n', 'hint');
    }

    // ── 과업 완료 감지 ───────────────────────────
    const challenge = typeof getActiveCodingChallenge === 'function' ? getActiveCodingChallenge() : null;
    if (challenge?.validate?.({ stdout, stderr, result, code })) {
      codeStatus.textContent = '\uc815\ub2f5 \uc644\ub8cc';
      completeCodingChallenge(challenge, stdout);
    } else if (challenge) {
      _appendOutput('\ud78c\ud2b8: ' + challenge.hint + '\n', 'hint');
      codeStatus.textContent = '\uc644\ub8cc - \uacfc\uc5c5 \uc870\uac74 \ubbf8\ucda9\uc871';
    } else {
      codeStatus.textContent = '\uc644\ub8cc';
    }
  } catch(e) {
    _appendOutput(String(e) + '\n', 'error');
    codeStatus.textContent = '❌ 오류 발생';
  }
  codeRunBtn.disabled = false;
}

function openCode() {
  codeOverlay.classList.add('open');
  if (window.scene) window.scene.codeOpen = true;
  const challenge = typeof getActiveCodingChallenge === 'function' ? getActiveCodingChallenge() : null;
  if (challenge && !codeTextarea.value.trim()) codeTextarea.value = challenge.starterCode || '';
  if (!_pyodideReady && !_pyodideLoading) initPyodide();
}
function closeCode() {
  codeOverlay.classList.remove('open');
  if (window.scene) window.scene.codeOpen = false;
}

codeRunBtn.addEventListener('click', runPythonCode);
codeClearBtn.addEventListener('click', () => {
  codeTextarea.value = '';
  codeOutput.innerHTML = '<span class="out-hint">실행하면 이곳에 결과가 나타납니다.</span>';
});
codeCloseBtn.addEventListener('click', closeCode);
codeOverlay.addEventListener('click', e => { if (e.target === codeOverlay) closeCode(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && codeOverlay.classList.contains('open')) closeCode();
});
codeTextarea.addEventListener('keydown', e => {
  if (e.key === 'Tab') {
    e.preventDefault();
    const s = codeTextarea.selectionStart, en = codeTextarea.selectionEnd;
    codeTextarea.value = codeTextarea.value.substring(0,s) + '    ' + codeTextarea.value.substring(en);
    codeTextarea.selectionStart = codeTextarea.selectionEnd = s + 4;
  }
  if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') { e.preventDefault(); runPythonCode(); }
});

// textarea / input 포커스 시 Phaser 전역 키 캡처 비활성화
[codeTextarea, chatInput].forEach(el => {
  el.addEventListener('focus', () => { window.scene?.input?.keyboard?.disableGlobalCapture(); });
  el.addEventListener('blur',  () => { window.scene?.input?.keyboard?.enableGlobalCapture();  });
});
