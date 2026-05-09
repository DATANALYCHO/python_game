'use strict';

/* ════════════════════════════════════════════════════════════
   조선 서당 탐험 — Phaser 게임 시작
   startGame()은 auth.js가 로그인 완료 후 호출합니다.
════════════════════════════════════════════════════════════ */

let _gameStarted  = false;
let _gameInstance = null;

function startGame() {
  if (_gameStarted) return;
  _gameStarted = true;

  loadGame();          // 저장된 데이터 복원
  updatePlayerHUD();   // HUD 초기화
  updateQuestHUD();    // 과업 HUD 초기화

  _gameInstance = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-root',
    backgroundColor: '#3d2010',
    physics: { default:'arcade', arcade:{ gravity:{y:0}, debug:false } },
    scene: [WorldScene, Room2Scene, HuntScene, ForestScene, VillageScene],
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
      width:  window.innerWidth,
      height: window.innerHeight,
    },
  });

  window.addEventListener('resize', () => {
    _gameInstance.scale.resize(window.innerWidth, window.innerHeight);
  });
}
