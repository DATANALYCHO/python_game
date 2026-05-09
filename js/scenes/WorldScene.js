'use strict';

/* ════════════════════════════════════════════════════════════
   WorldScene — 서당 마당 (메인 월드)
════════════════════════════════════════════════════════════ */
class WorldScene extends Phaser.Scene {
  constructor() { super('World'); }

  /* ─── 텍스처 생성 ─────────────────────────────── */
  _makeTextures() {
    if (this.textures.exists('tA')) return;
    const PW=32, PH=48;

    // 플레이어 스프라이트시트 (2프레임)
    const pt = this.textures.createCanvas('player', PW*2, PH);
    const pc = pt.getContext('2d');
    drawPlayer(pc,0,0,0,EQUIPMENT);
    drawPlayer(pc,PW,0,1,EQUIPMENT);
    pt.refresh();
    pt.add(0,0,0,0,PW,PH);
    pt.add(1,0,PW,0,PW,PH);

    // NPC 텍스처
    NPC_DATA.forEach(d => {
      const nt = this.textures.createCanvas(`npc_${d.id}`, 32, 48);
      drawNPC(nt.getContext('2d'), d.shirt, d.hair);
      nt.refresh();
    });

    const g = this.make.graphics({ add:false });

    // 마당 타일 (황토빛 흙)
    const tile = (key, base, shade) => {
      g.clear(); g.fillStyle(base); g.fillRect(0,0,TILE,TILE);
      if(shade){ g.fillStyle(shade,0.3); g.fillRect(2,2,TILE-4,TILE-4); }
      g.lineStyle(1,0x000000,0.07); g.strokeRect(0,0,TILE,TILE);
      g.generateTexture(key,TILE,TILE);
    };
    tile('tA',0xC8A060,0xB89050);
    tile('tB',0xBB9050,null);

    // 기와 담벼락
    g.clear();
    g.fillStyle(0x5a3820); g.fillRect(0,0,TILE,TILE);
    g.fillStyle(0x7a5030); g.fillRect(0,0,TILE,14);
    g.fillStyle(0x3a2010); g.fillRect(0,TILE-8,TILE,8);
    g.lineStyle(1,0x2a1808,0.9);
    g.lineBetween(0,14,TILE,14);
    g.lineBetween(TILE/2,0,TILE/2,14);
    g.lineStyle(1,0x2a1808,0.4);
    g.lineBetween(TILE/3,0,TILE/3,14);
    g.lineBetween(TILE*2/3,0,TILE*2/3,14);
    g.generateTexture('wall',TILE,TILE);

    // 서안 (전통 낮은 책상 - 흑칠)
    g.clear();
    g.fillStyle(0xD4B483); g.fillRect(0,0,TILE,TILE);
    g.fillStyle(0x1a0e06); g.fillRect(4,8,TILE-8,TILE-20);
    g.fillStyle(0x2d1a0c); g.fillRect(4,TILE-14,TILE-8,6);
    g.fillStyle(0x0d0804); g.fillRect(6,TILE-8,6,8); g.fillRect(TILE-12,TILE-8,6,8);
    g.fillStyle(0xf0e8d0); g.fillRect(10,11,TILE-20,9);
    g.fillStyle(0x8b6914); g.fillRect(8,11,3,9); g.fillRect(TILE-11,11,3,9);
    g.lineStyle(1,0x5c3010,0.7); g.strokeRect(4,8,TILE-8,TILE-20);
    g.generateTexture('desk',TILE,TILE);

    // 소나무 (한국 전통 소나무)
    g.clear();
    g.fillStyle(0xD4B483); g.fillRect(0,0,TILE,TILE);
    g.fillStyle(0x5c2d10); g.fillRect(TILE/2-3,TILE/2+4,7,14);
    g.fillStyle(0x1a5218); g.fillCircle(TILE/2,TILE/2-2,18);
    g.fillStyle(0x2a6828); g.fillCircle(TILE/2+6,TILE/2+4,12);
    g.fillStyle(0x0d3d10); g.fillCircle(TILE/2-5,TILE/2-7,10);
    g.fillStyle(0x3a7830); g.fillCircle(TILE/2-2,TILE/2-12,8);
    g.generateTexture('tree',TILE,TILE);

    // 두루마리 열람대 (영상 시청)
    g.clear();
    g.fillStyle(0xD4B483); g.fillRect(0,0,TILE,TILE);
    g.fillStyle(0x5c3010); g.fillRect(4,32,TILE-8,TILE-34);
    g.fillStyle(0xf5e6c8); g.fillRect(6,4,TILE-12,26);
    g.fillStyle(0x8b6914); g.fillRect(4,4,3,26); g.fillRect(TILE-7,4,3,26);
    g.fillStyle(0x2d1a08);
    for(let i=0;i<4;i++){ g.fillRect(11+i*8,8,2,16); }
    g.fillStyle(0x8b1a1a); g.fillRect(11,8,2,4);
    g.generateTexture('computer',TILE,TILE);

    // 파이썬 서책 스테이션 (코딩)
    g.clear();
    g.fillStyle(0xD4B483); g.fillRect(0,0,TILE,TILE);
    g.fillStyle(0x5c3010); g.fillRect(4,32,TILE-8,TILE-34);
    g.fillStyle(0x8b1a1a); g.fillRect(8,4,10,26);
    g.fillStyle(0xb82020); g.fillRect(9,5,8,24);
    g.fillStyle(0x1a3a6b); g.fillRect(19,5,9,25);
    g.fillStyle(0x2d5aaa); g.fillRect(20,6,7,23);
    g.fillStyle(0x2d5a1a); g.fillRect(29,7,8,23);
    g.fillStyle(0x3a7520); g.fillRect(30,8,6,21);
    g.fillStyle(0xd4af37);
    g.fillRect(8,4,1,26); g.fillRect(19,5,1,25); g.fillRect(29,7,1,23);
    g.generateTexture('pycomp',TILE,TILE);

    // 홍살문 포탈 (붉은 빛)
    g.clear();
    g.fillStyle(0x6b0f0f); g.fillCircle(TILE/2,TILE/2,22);
    g.fillStyle(0xa01818); g.fillCircle(TILE/2,TILE/2,17);
    g.fillStyle(0xc83030); g.fillCircle(TILE/2,TILE/2,12);
    g.fillStyle(0x2d0808); g.fillCircle(TILE/2,TILE/2,7);
    g.fillStyle(0xd4af37,0.8); g.fillCircle(TILE/2-3,TILE/2-3,4);
    g.fillStyle(0xf0e6cc,0.5); g.fillCircle(TILE/2+4,TILE/2+3,2);
    g.generateTexture('portal',TILE,TILE);

    // 사냥터 포탈 (초록빛)
    g.clear();
    g.fillStyle(0x0d4020); g.fillCircle(TILE/2,TILE/2,22);
    g.fillStyle(0x1a6b30); g.fillCircle(TILE/2,TILE/2,17);
    g.fillStyle(0x2a9a50); g.fillCircle(TILE/2,TILE/2,12);
    g.fillStyle(0x042d12); g.fillCircle(TILE/2,TILE/2,7);
    g.fillStyle(0xa3e080,0.7); g.fillCircle(TILE/2-3,TILE/2-3,4);
    g.generateTexture('hunt_portal',TILE,TILE);

    // 심산유곡 포탈 (보랏빛)
    g.clear();
    g.fillStyle(0x200d35); g.fillCircle(TILE/2,TILE/2,22);
    g.fillStyle(0x4a1a6b); g.fillCircle(TILE/2,TILE/2,17);
    g.fillStyle(0x7b2da0); g.fillCircle(TILE/2,TILE/2,12);
    g.fillStyle(0x150820); g.fillCircle(TILE/2,TILE/2,7);
    g.fillStyle(0xcc88ff,0.7); g.fillCircle(TILE/2-3,TILE/2-3,4);
    g.generateTexture('forest_portal',TILE,TILE);

    // 건너 마을 포탈 (하늘빛)
    g.clear();
    g.fillStyle(0x0a2040); g.fillCircle(TILE/2,TILE/2,22);
    g.fillStyle(0x1a4a8b); g.fillCircle(TILE/2,TILE/2,17);
    g.fillStyle(0x3080cc); g.fillCircle(TILE/2,TILE/2,12);
    g.fillStyle(0x050e1f); g.fillCircle(TILE/2,TILE/2,7);
    g.fillStyle(0x88ccff,0.8); g.fillCircle(TILE/2-3,TILE/2-3,4);
    g.generateTexture('village_portal',TILE,TILE);

    // 용병 고용소 간판
    g.clear();
    g.fillStyle(0xC8A060); g.fillRect(0,0,TILE,TILE);
    g.fillStyle(0x3a1a0a); g.fillRect(4,6,TILE-8,TILE-12);
    g.fillStyle(0x6b1a1a); g.fillRect(6,8,TILE-12,TILE-18);
    g.fillStyle(0xd4af37); g.fillRect(14,10,4,20);
    g.fillStyle(0xd4af37); g.fillRect(8,14,16,4);
    g.generateTexture('merc_guild',TILE,TILE);

    g.destroy();
  }

  /* ─── 맵 & 장애물 ─────────────────────────────── */
  _buildMap() {
    this.walls = this.physics.add.staticGroup();
    for (let r=0; r<ROWS; r++) {
      for (let c=0; c<COLS; c++) {
        const x=c*TILE+TILE/2, y=r*TILE+TILE/2;
        if (r===0||r===ROWS-1||c===0||c===COLS-1) this.walls.create(x,y,'wall');
        else this.add.image(x,y,(r+c)%2===0?'tA':'tB').setDepth(0);
      }
    }
    this.obst = this.physics.add.staticGroup();
    [
      [2,2,'desk'],[3,2,'desk'],[2,4,'desk'],[3,4,'desk'],
      [16,2,'desk'],[17,2,'desk'],
      [2,11,'tree'],[17,11,'tree'],
      [9,1,'tree'],[10,1,'tree'],
    ].forEach(([c,r,k]) =>
      this.obst.create(c*TILE+TILE/2,r*TILE+TILE/2,k).setDepth(5)
    );
  }

  /* ─── NPC 생성 ─────────────────────────────────── */
  _buildNPCs() {
    this.npcs = NPC_DATA.map(d => {
      const x=d.col*TILE+TILE/2, y=d.row*TILE+TILE/2;
      const sprite = this.add.image(x,y,`npc_${d.id}`).setDepth(8);
      this.add.text(x,y-34,d.name,{
        fontSize:'11px', fontFamily:'Nanum Myeongjo, serif',
        color:'#f0e6cc', backgroundColor:'#00000099',
        padding:{ x:5,y:2 },
      }).setOrigin(0.5).setDepth(20);
      const exclaim = this.add.text(x,y-54,'!',{
        fontSize:'16px', fontFamily:'Nanum Myeongjo, serif', fontStyle:'bold',
        color:'#d4af37', backgroundColor:'#000000bb',
        padding:{ x:6,y:1 },
      }).setOrigin(0.5).setDepth(21).setVisible(false);
      const body = this.physics.add.staticImage(x,y,`npc_${d.id}`);
      body.setVisible(false);
      body.body.setSize(20,18).setOffset(6,30);
      return { ...d, sprite, exclaim, body };
    });
  }

  /* ─── 두루마리 열람대 (영상) 생성 ─────────────── */
  _buildComputers() {
    this.computers = COMPUTER_DATA.map(d => {
      const x=d.col*TILE+TILE/2, y=d.row*TILE+TILE/2;
      const sprite = this.obst.create(x,y,'computer').setDepth(6);
      this.add.text(x,y-34,'📜 두루마리 열람대',{
        fontSize:'10px', fontFamily:'Nanum Myeongjo, serif',
        color:'#d4af37', backgroundColor:'#00000099',
        padding:{ x:4,y:2 },
      }).setOrigin(0.5).setDepth(20);
      const prompt = this.add.text(x,y-52,'[ Z ] 서화 열람',{
        fontSize:'10px', fontFamily:'Nanum Myeongjo, serif', fontStyle:'bold',
        color:'#d4af37', backgroundColor:'#000000bb',
        padding:{ x:6,y:2 },
      }).setOrigin(0.5).setDepth(21).setVisible(false);
      return { x, y, sprite, prompt };
    });
  }

  /* ─── 파이썬 서책 스테이션 생성 ─────────────── */
  _buildCodingStations() {
    this.codingStations = CODING_COMPUTER_DATA.map(d => {
      const x=d.col*TILE+TILE/2, y=d.row*TILE+TILE/2;
      const sprite = this.obst.create(x,y,'pycomp').setDepth(6);
      this.add.text(x,y-34,'📝 파이썬 서책',{
        fontSize:'10px', fontFamily:'Nanum Myeongjo, serif',
        color:'#a3e080', backgroundColor:'#00000099',
        padding:{ x:4,y:2 },
      }).setOrigin(0.5).setDepth(20);
      const prompt = this.add.text(x,y-52,'[ Z ] 서책 열람',{
        fontSize:'10px', fontFamily:'Nanum Myeongjo, serif', fontStyle:'bold',
        color:'#a3e080', backgroundColor:'#000000cc',
        padding:{ x:6,y:2 },
      }).setOrigin(0.5).setDepth(21).setVisible(false);
      return { x, y, sprite, prompt };
    });
  }

  /* ─── 포탈 생성 ─────────────────────────────────── */
  _buildPortals() {
    this.portals = [];

    // PORTAL_DATA 포탈 (규장각, 심산유곡)
    PORTAL_DATA.forEach(d => {
      const x=d.col*TILE+TILE/2, y=d.row*TILE+TILE/2;
      const texKey = d.texKey || 'portal';
      const labelColor = texKey==='forest_portal' ? '#cc88ff' : texKey==='village_portal' ? '#88ccff' : '#d4af37';
      const sprite = this.add.image(x,y,texKey).setDepth(4);
      this.tweens.add({ targets:sprite, scaleX:1.22, scaleY:1.22, alpha:0.72, duration:1400, yoyo:true, repeat:-1, ease:'Sine.easeInOut' });
      const icon = texKey==='forest_portal' ? '🌲' : texKey==='village_portal' ? '🏘' : '🏛';
      this.add.text(x,y-36,`${icon} ${d.label}`,{
        fontSize:'10px', fontFamily:'Nanum Myeongjo, serif',
        color:labelColor, backgroundColor:'#00000099', padding:{x:4,y:2},
      }).setOrigin(0.5).setDepth(20);
      const prompt = this.add.text(x,y-54,'[ Z ] 입장',{
        fontSize:'10px', fontFamily:'Nanum Myeongjo, serif', fontStyle:'bold',
        color:labelColor, backgroundColor:'#000000cc', padding:{x:6,y:2},
      }).setOrigin(0.5).setDepth(21).setVisible(false);
      this.portals.push({ ...d, x, y, sprite, prompt });
    });

    // 사냥터 포탈
    const hx=2*TILE+TILE/2, hy=7*TILE+TILE/2;
    const hSprite = this.add.image(hx,hy,'hunt_portal').setDepth(4);
    this.tweens.add({ targets:hSprite, scaleX:1.2, scaleY:1.2, alpha:0.75, duration:1600, yoyo:true, repeat:-1, ease:'Sine.easeInOut' });
    this.add.text(hx,hy-36,'⚔ 사냥터',{
      fontSize:'10px', fontFamily:'Nanum Myeongjo, serif',
      color:'#a3e080', backgroundColor:'#00000099', padding:{x:4,y:2},
    }).setOrigin(0.5).setDepth(20);
    const hPrompt = this.add.text(hx,hy-54,'[ Z ] 입장',{
      fontSize:'10px', fontFamily:'Nanum Myeongjo, serif', fontStyle:'bold',
      color:'#a3e080', backgroundColor:'#000000cc', padding:{x:6,y:2},
    }).setOrigin(0.5).setDepth(21).setVisible(false);
    this.portals.push({ targetScene:'Hunt', x:hx, y:hy, sprite:hSprite, prompt:hPrompt });
  }

  /* ─── 용병 고용소 ─────────────────────────────── */
  _buildMercGuild() {
    const x=15*TILE+TILE/2, y=9*TILE+TILE/2;
    this.obst.create(x,y,'merc_guild').setDepth(6);
    this.add.text(x,y-34,'⚔ 용병 고용소',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',
      color:'#ff8888',backgroundColor:'#00000099',padding:{x:4,y:2},
    }).setOrigin(0.5).setDepth(20);
    const prompt=this.add.text(x,y-52,'[ Z ] 고용소 입장',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#ff8888',backgroundColor:'#000000cc',padding:{x:6,y:2},
    }).setOrigin(0.5).setDepth(21).setVisible(false);
    this.mercGuild={x,y,prompt};
  }

  /* ─── 포탈 진입 ─────────────────────────────────── */
  _enterPortal(portal) {
    this.player.setVelocity(0);
    this.cameras.main.fadeOut(500,0,0,0);
    this.cameras.main.once('camerafadeoutcomplete', () => {
      this.scene.start(portal.targetScene);
    });
  }

  /* ─── 플레이어 생성 ─────────────────────────────── */
  _buildPlayer() {
    const PH=48;
    const sx=Math.floor(COLS/2)*TILE+TILE/2;
    const sy=Math.floor(ROWS/2)*TILE+TILE/2;
    this.player = this.physics.add.sprite(sx,sy,'player',0);
    this.player.setDepth(10);
    this.player.body.setSize(18,18).setOffset(7,PH-20);

    this.physics.add.collider(this.player,this.walls);
    this.physics.add.collider(this.player,this.obst);
    this.npcs.forEach(n => this.physics.add.collider(this.player,n.body));

    this.tag = this.add.text(sx,sy-34,'나',{
      fontSize:'11px', fontFamily:'Nanum Myeongjo, serif',
      color:'#f0e6cc', backgroundColor:'#00000099',
      padding:{ x:5,y:2 },
    }).setOrigin(0.5).setDepth(20);
    this.bubble = null;
  }

  /* ─── create ─────────────────────────────────────── */
  create() {
    window.scene = this;
    this._makeTextures();
    this._buildMap();
    this._buildNPCs();
    this._buildComputers();
    this._buildCodingStations();
    this._buildPortals();
    this._buildMercGuild();
    this._buildPlayer();

    this.anims.create({ key:'walk', frames:[{key:'player',frame:0},{key:'player',frame:1}], frameRate:8, repeat:-1 });
    this.anims.create({ key:'idle', frames:[{key:'player',frame:0}], frameRate:1 });

    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.zKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z);
    this.xKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.iKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.cKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    this.jKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.bKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
    this.kKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.hKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
    this.mKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

    this.cameras.main
      .startFollow(this.player,true,0.1,0.1)
      .setBounds(0,0,COLS*TILE,ROWS*TILE)
      .setZoom(1.3);

    this.add.text(10,10,'WASD 이동  ·  Z 상호작용  ·  X 점프  ·  I/C/J/B/K 창',{
      fontSize:'12px', fontFamily:'Nanum Myeongjo, serif',
      color:'#d4c4a0bb', backgroundColor:'#00000099',
      padding:{ x:10,y:6 },
    }).setScrollFactor(0).setDepth(100);

    this.dialogOpen  = false;
    this.currentNPC  = null;
    this.dialogIndex = 0;
    this.nearNPC     = null;
    this.videoOpen    = false;
    this.nearComputer = null;
    this.codeOpen          = false;
    this.nearCodingStation = null;
    this.nearPortal = null;
    this.nearMercGuild = false;
    this.isJumping  = false;

    addMsg('관아','서당에 발을 들이셨습니다!','system');
    addMsg('관아','NPC에게 다가가 Z 키로 대화, 서책에서 Z로 열람! X로 점프!','system');
  }

  /* ─── 말풍선 ─────────────────────────────────────── */
  showBubble(text) {
    if (this.bubble) { this.bubble.destroy(); this.bubble=null; }
    const PAD=9, TIP=9, MAX=170;
    const label = this.add.text(0,0,text,{
      fontSize:'12px', fontFamily:'Nanum Myeongjo, serif', color:'#1a0a04',
      wordWrap:{ width:MAX }, align:'center',
    }).setOrigin(0.5);
    const bw=Math.min(label.width+PAD*2,MAX+PAD*2), bh=label.height+PAD*2;
    const bg = this.add.graphics();
    bg.fillStyle(0xf5e6c8,0.96);
    bg.fillRoundedRect(-bw/2,-bh/2,bw,bh,5);
    bg.fillTriangle(-7,bh/2-1,7,bh/2-1,0,bh/2+TIP);
    bg.lineStyle(1,0xd4af37,0.7);
    bg.strokeRoundedRect(-bw/2,-bh/2,bw,bh,5);
    this.bubble=this.add.container(this.player.x,this.player.y-60,[bg,label]).setDepth(30);
    this.tweens.add({
      targets:this.bubble, alpha:0, delay:2500, duration:600,
      onComplete:()=>{ if(this.bubble){ this.bubble.destroy(); this.bubble=null; } },
    });
  }

  /* ─── 대화창 열기 ─────────────────────────────────── */
  openDialog(npc) {
    let activeDialog = npc.dialog;

    /* 서리 — hello_python */
    if (npc.isQuestGiver) {
      if (QUESTS.hello_python.completed)   activeDialog = npc.dialogDone   || npc.dialog;
      else if (QUESTS.hello_python.active) activeDialog = npc.dialogActive || npc.dialog;
    }

    /* 훈장님 — kill_dokkaebi → explore_forest 체인 */
    if (npc.isQuestGiver2) {
      const q2 = QUESTS.kill_dokkaebi;
      const q3 = QUESTS.explore_forest;
      if (q3.completed)                                   activeDialog = npc.dialogAllDone  || npc.dialog;
      else if (q3.active)                                 activeDialog = npc.dialogQ3Active || npc.dialog;
      else if (q2.completed && !q3.active)                activeDialog = npc.dialogQ3Ready  || npc.dialog;
      else if (q2.active)                                 activeDialog = npc.dialogQ2Active || npc.dialog;
      else if (QUESTS.hello_python.completed && !q2.active && !q2.completed)
                                                          activeDialog = npc.dialogQ2Ready  || npc.dialog;
    }

    /* 별감 — kill_tigers 사이드 */
    if (npc.isQuestGiver3) {
      if (QUESTS.kill_tigers.completed)   activeDialog = npc.dialogDone        || npc.dialog;
      else if (QUESTS.kill_tigers.active) activeDialog = npc.dialogActive      || npc.dialog;
      else                                activeDialog = npc.dialogQuestReady  || npc.dialog;
    }

    this.currentNPC  = { ...npc, dialog: activeDialog };
    this.dialogOpen  = true;
    this.dialogIndex = 0;
    npc.exclaim.setVisible(false);
    this._renderDialog();
    dialogEl.classList.add('open');
  }

  _renderDialog() {
    const npc=this.currentNPC, i=this.dialogIndex, total=npc.dialog.length;
    dialogDot.style.background = npc.dot;
    dialogName.textContent     = npc.name;
    dialogText.textContent     = npc.dialog[i];
    dialogProg.textContent     = `${i+1} / ${total}`;
    dialogHint.textContent     = i<total-1 ? 'Z 또는 클릭으로 계속 ▶' : 'Z 또는 클릭으로 닫기 ✕';
  }

  advanceDialog() {
    if (!this.dialogOpen) return;
    if (this.dialogIndex < this.currentNPC.dialog.length-1) {
      this.dialogIndex++;
      this._renderDialog();
    } else {
      const wasShop = this.currentNPC.isShop;
      this.closeDialog();
      if (wasShop) openShop();
    }
  }

  closeDialog() {
    const npc = this.currentNPC;

    /* 서리 — hello_python 수락 */
    if (npc?.isQuestGiver && !QUESTS.hello_python.active && !QUESTS.hello_python.completed) {
      QUESTS.hello_python.active = true;
      updateQuestHUD();
      addMsg('관아', '📜 새 과업: 두루마리에 "안녕" 적기', 'system');
    }

    /* 훈장님 — 체인 퀘스트 부여 */
    if (npc?.isQuestGiver2) {
      const q2 = QUESTS.kill_dokkaebi;
      const q3 = QUESTS.explore_forest;
      if (QUESTS.hello_python.completed && !q2.active && !q2.completed) {
        q2.active = true;
        updateQuestHUD();
        addMsg('관아', '📜 새 과업: 도깨비를 물리쳐라', 'system');
      } else if (q2.completed && !q3.active && !q3.completed) {
        q3.active = true;
        updateQuestHUD();
        addMsg('관아', '📜 새 과업: 심산유곡을 탐험하라', 'system');
      }
    }

    /* 별감 — kill_tigers 수락 */
    if (npc?.isQuestGiver3 && !QUESTS.kill_tigers.active && !QUESTS.kill_tigers.completed) {
      QUESTS.kill_tigers.active = true;
      updateQuestHUD();
      addMsg('관아', '📜 새 과업: 산신령의 시험', 'system');
    }

    this.dialogOpen = false;
    this.currentNPC = null;
    dialogEl.classList.remove('open');
  }

  /* ─── update ─────────────────────────────────────── */
  update() {
    const typing = ['INPUT','TEXTAREA'].includes(document.activeElement?.tagName);
    const frozen = typing || this.dialogOpen || this.videoOpen || this.codeOpen;

    const { W,A,S,D,UP,DOWN,LEFT,RIGHT } = this.keys;
    const l=!frozen&&(LEFT.isDown||A.isDown);
    const r=!frozen&&(RIGHT.isDown||D.isDown);
    const u=!frozen&&(UP.isDown||W.isDown);
    const d=!frozen&&(DOWN.isDown||S.isDown);

    this.player.setVelocity(0);
    if(l) this.player.setVelocityX(-SPEED);
    if(r) this.player.setVelocityX(SPEED);
    if(u) this.player.setVelocityY(-SPEED);
    if(d) this.player.setVelocityY(SPEED);
    if((l||r)&&(u||d)) this.player.body.velocity.normalize().scale(SPEED);

    if(l)      this.player.setFlipX(true);
    else if(r) this.player.setFlipX(false);

    (l||r||u||d)
      ? this.player.play('walk',true)
      : this.player.play('idle',true);

    this.tag.setPosition(this.player.x,this.player.y-34);
    if(this.bubble) this.bubble.setPosition(this.player.x,this.player.y-60);

    const noModal = !this.dialogOpen && !this.videoOpen && !this.codeOpen;
    if(noModal) {
      this.nearNPC=null;
      this.npcs.forEach(npc=>{
        const dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,npc.sprite.x,npc.sprite.y);
        const close=dist<TALK_DIST;
        npc.exclaim.setVisible(close);
        if(close) this.nearNPC=npc;
      });
      this.nearComputer=null;
      this.computers.forEach(c=>{
        const dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,c.x,c.y);
        const close=dist<TALK_DIST;
        c.prompt.setVisible(close);
        if(close) this.nearComputer=c;
      });
      this.nearCodingStation=null;
      this.codingStations.forEach(c=>{
        const dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,c.x,c.y);
        const close=dist<TALK_DIST;
        c.prompt.setVisible(close);
        if(close) this.nearCodingStation=c;
      });
      this.nearPortal=null;
      this.portals.forEach(p=>{
        const dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,p.x,p.y);
        const close=dist<TALK_DIST;
        p.prompt.setVisible(close);
        if(close) this.nearPortal=p;
      });
      const mgDist=Phaser.Math.Distance.Between(this.player.x,this.player.y,this.mercGuild.x,this.mercGuild.y);
      this.nearMercGuild=mgDist<TALK_DIST;
      this.mercGuild.prompt.setVisible(this.nearMercGuild);
    } else {
      this.npcs.forEach(n=>n.exclaim.setVisible(false));
      this.computers.forEach(c=>c.prompt.setVisible(false));
      this.codingStations.forEach(c=>c.prompt.setVisible(false));
      this.portals.forEach(p=>p.prompt.setVisible(false));
      this.mercGuild.prompt.setVisible(false);
    }

    if(!typing && Phaser.Input.Keyboard.JustDown(this.zKey)) {
      if(this.dialogOpen)             this.advanceDialog();
      else if(this.videoOpen)         closeVideo();
      else if(this.codeOpen)          closeCode();
      else if(this.nearCodingStation) openCode();
      else if(this.nearComputer)      openVideo();
      else if(this.nearMercGuild)     openMercHire();
      else if(this.nearPortal)        this._enterPortal(this.nearPortal);
      else if(this.nearNPC)           this.openDialog(this.nearNPC);
    }

    if(!typing && Phaser.Input.Keyboard.JustDown(this.xKey)) this._doJump();

    if(!typing && !this.dialogOpen && !this.videoOpen && !this.codeOpen) {
      if(Phaser.Input.Keyboard.JustDown(this.iKey)) toggleWin('inv');
      if(Phaser.Input.Keyboard.JustDown(this.cKey)) toggleWin('equip');
      if(Phaser.Input.Keyboard.JustDown(this.jKey)) toggleWin('quest');
      if(Phaser.Input.Keyboard.JustDown(this.bKey)) toggleShop();
      if(Phaser.Input.Keyboard.JustDown(this.kKey)) toggleSkills();
      if(Phaser.Input.Keyboard.JustDown(this.hKey)) toggleWin('controls');
      if(Phaser.Input.Keyboard.JustDown(this.mKey)) toggleMercStatus();
    }
  }

  /* ─── 점프 (X 키) ────────────────────────────────── */
  _doJump() {
    if(this.isJumping) return;
    this.isJumping = true;

    /* 발 아래 그림자 */
    const shadow = this.add.ellipse(
      this.player.x, this.player.y + 18, 28, 10, 0x000000, 0.4
    ).setDepth(1);

    /* 스쿼시-스트레치 점프 모션 */
    this.tweens.add({
      targets: this.player,
      scaleX: 0.82, scaleY: 1.35,
      duration: 200, ease: 'Power2', yoyo: true,
      onComplete: () => {
        this.player.setScale(1);
        this.isJumping = false;
      }
    });
    /* 그림자 수축 */
    this.tweens.add({
      targets: shadow,
      scaleX: 0.3, scaleY: 0.3, alpha: 0.1,
      duration: 200, ease: 'Power2', yoyo: true,
      onComplete: () => shadow.destroy()
    });

    this.time.delayedCall(700, () => { this.isJumping = false; });
  }
}
