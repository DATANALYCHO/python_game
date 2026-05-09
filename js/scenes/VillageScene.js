'use strict';

/* ════════════════════════════════════════════════════════════
   VillageScene — 건너 마을
   ▸ 대장간 / 약재상 / 주민 NPC
   ▸ 대장간: 장비 강화 (냥 소모)
   ▸ 약재상: 회복 물약 구매
   ▸ E: 상호작용  ·  M: 용병창  ·  H: 조작안내
════════════════════════════════════════════════════════════ */

class VillageScene extends Phaser.Scene {
  constructor() { super('Village'); }

  /* ─── 텍스처 ──────────────────────────────────── */
  _makeTex() {
    const g = this.make.graphics({add:false});
    if (!this.textures.exists('vA')) {
      const tile=(key,base,shade)=>{
        g.clear(); g.fillStyle(base); g.fillRect(0,0,TILE,TILE);
        if(shade){g.fillStyle(shade,0.28);g.fillRect(2,2,TILE-4,TILE-4);}
        g.lineStyle(1,0x000000,0.08); g.strokeRect(0,0,TILE,TILE);
        g.generateTexture(key,TILE,TILE);
      };
      tile('vA',0xb88c54,0xc89a60);
      tile('vB',0xa87e48,null);

      /* 기와 담장 */
      g.clear();
      g.fillStyle(0x3a2010); g.fillRect(0,0,TILE,TILE);
      g.fillStyle(0x5a3020); g.fillRect(0,0,TILE,14);
      g.fillStyle(0x1e0e06); g.fillRect(0,TILE-6,TILE,6);
      g.lineStyle(1,0x2a1808,0.9); g.lineBetween(0,14,TILE,14);
      g.generateTexture('vwall',TILE,TILE);

      /* 우물 */
      g.clear();
      g.fillStyle(0xb88c54); g.fillRect(0,0,TILE,TILE);
      g.fillStyle(0x5a3820); g.fillCircle(TILE/2,TILE/2,20);
      g.fillStyle(0x3a1808); g.fillCircle(TILE/2,TILE/2,15);
      g.fillStyle(0x1a3a6b); g.fillCircle(TILE/2,TILE/2,10);
      g.fillStyle(0x2a50a0,0.6); g.fillCircle(TILE/2,TILE/2,8);
      g.lineStyle(2,0x7a5030,0.9); g.strokeCircle(TILE/2,TILE/2,20);
      g.generateTexture('well',TILE,TILE);

      /* 대장간 모루 */
      g.clear();
      g.fillStyle(0xb88c54); g.fillRect(0,0,TILE,TILE);
      g.fillStyle(0x2a2a2a); g.fillRect(8,8,TILE-16,TILE-16);
      g.fillStyle(0x444444); g.fillRect(10,10,TILE-20,TILE-20);
      g.fillStyle(0xd4af37); g.fillRect(TILE/2-6,TILE/2-4,12,8);
      g.fillStyle(0x888888); g.fillRect(TILE/2-3,TILE/2+4,6,12);
      g.generateTexture('anvil',TILE,TILE);

      /* 약재 판대기 */
      g.clear();
      g.fillStyle(0xb88c54); g.fillRect(0,0,TILE,TILE);
      g.fillStyle(0x2d6b10); g.fillRect(6,6,TILE-12,TILE-12);
      g.fillStyle(0x3a8c18); g.fillRect(8,8,TILE-16,TILE-16);
      [0x44aa20,0xaa4420,0x4444aa,0xaaaa20].forEach((c,i)=>{
        g.fillStyle(c,0.9);
        g.fillCircle(12+i*10,TILE/2,5);
      });
      g.generateTexture('herb_stall',TILE,TILE);

      /* 귀환 포탈 (서당색) */
      g.clear();
      g.fillStyle(0x6b0f0f); g.fillCircle(TILE/2,TILE/2,22);
      g.fillStyle(0xa01818); g.fillCircle(TILE/2,TILE/2,17);
      g.fillStyle(0xc83030); g.fillCircle(TILE/2,TILE/2,12);
      g.fillStyle(0x2d0808); g.fillCircle(TILE/2,TILE/2,7);
      g.fillStyle(0xd4af37,0.8); g.fillCircle(TILE/2-3,TILE/2-3,4);
      g.generateTexture('village_return',TILE,TILE);
    }

    /* NPC 텍스처 */
    VILLAGE_NPC_DATA.forEach(d => {
      const key = `vnpc_${d.id}`;
      if (!this.textures.exists(key)) {
        const nt = this.textures.createCanvas(key,32,48);
        drawNPC(nt.getContext('2d'), d.shirt, d.hair);
        nt.refresh();
      }
    });
    g.destroy();
  }

  /* ─── 맵 ─────────────────────────────────────── */
  _buildMap() {
    this.walls = this.physics.add.staticGroup();
    for (let r=0; r<VILLAGE_ROWS; r++) {
      for (let c=0; c<VILLAGE_COLS; c++) {
        const x=c*TILE+TILE/2, y=r*TILE+TILE/2;
        if (r===0||r===VILLAGE_ROWS-1||c===0||c===VILLAGE_COLS-1) {
          this.walls.create(x,y,'vwall');
        } else {
          this.add.image(x,y,(r+c)%2===0?'vA':'vB').setDepth(0);
        }
      }
    }
    this.obst = this.physics.add.staticGroup();
    /* 우물 */
    this.obst.create(10*TILE+TILE/2, 7*TILE+TILE/2,'well').setDepth(5);
    /* 대장간 */
    this.obst.create(5*TILE+TILE/2, 4*TILE+TILE/2,'anvil').setDepth(5);
    this.obst.create(6*TILE+TILE/2, 4*TILE+TILE/2,'anvil').setDepth(5);
    /* 약재 판대기 */
    this.obst.create(15*TILE+TILE/2, 4*TILE+TILE/2,'herb_stall').setDepth(5);
    this.obst.create(16*TILE+TILE/2, 4*TILE+TILE/2,'herb_stall').setDepth(5);
  }

  /* ─── NPC 생성 ──────────────────────────────── */
  _buildNPCs() {
    this.vnpcs = VILLAGE_NPC_DATA.map(d => {
      const x=d.col*TILE+TILE/2, y=d.row*TILE+TILE/2;
      this.add.image(x,y,`vnpc_${d.id}`).setDepth(8);
      this.add.text(x,y-34,d.name,{
        fontSize:'11px',fontFamily:'Nanum Myeongjo, serif',
        color:'#f0e6cc',backgroundColor:'#00000099',padding:{x:5,y:2},
      }).setOrigin(0.5).setDepth(20);
      const exclaim=this.add.text(x,y-54,'!',{
        fontSize:'16px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
        color:'#d4af37',backgroundColor:'#000000bb',padding:{x:6,y:1},
      }).setOrigin(0.5).setDepth(21).setVisible(false);
      const body=this.physics.add.staticImage(x,y,`vnpc_${d.id}`);
      body.setVisible(false);
      body.body.setSize(20,18).setOffset(6,30);
      return {...d, x, y, exclaim, body};
    });
  }

  /* ─── 귀환 포탈 ──────────────────────────────── */
  _buildReturnPortal() {
    const x=1*TILE+TILE/2, y=Math.floor(VILLAGE_ROWS/2)*TILE+TILE/2;
    const sprite=this.add.image(x,y,'village_return').setDepth(4);
    this.tweens.add({targets:sprite,scaleX:1.2,scaleY:1.2,alpha:0.75,duration:1400,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.add.text(x,y-36,'🏫 서당으로',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',
      color:'#d4af37',backgroundColor:'#00000099',padding:{x:4,y:2},
    }).setOrigin(0.5).setDepth(20);
    const prompt=this.add.text(x,y-54,'[ E ] 서당으로',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#d4af37',backgroundColor:'#000000cc',padding:{x:6,y:2},
    }).setOrigin(0.5).setDepth(21).setVisible(false);
    this.returnPortal={x,y,prompt};
  }

  /* ─── 플레이어 ───────────────────────────────── */
  _buildPlayer() {
    const sx=3*TILE+TILE/2, sy=Math.floor(VILLAGE_ROWS/2)*TILE+TILE/2;
    this.player=this.physics.add.sprite(sx,sy,'player',0);
    this.player.setDepth(10);
    this.player.body.setSize(18,18).setOffset(7,28);
    this.physics.add.collider(this.player,this.walls);
    this.physics.add.collider(this.player,this.obst);
    this.tag=this.add.text(sx,sy-34,'나',{
      fontSize:'11px',fontFamily:'Nanum Myeongjo, serif',
      color:'#f0e6cc',backgroundColor:'#00000099',padding:{x:5,y:2},
    }).setOrigin(0.5).setDepth(20);
  }

  /* ─── create ─────────────────────────────────── */
  create() {
    window.scene=this;
    this._makeTex();
    this._buildMap();
    this._buildNPCs();
    this._buildReturnPortal();
    this._buildPlayer();

    this.vnpcs.forEach(n => this.physics.add.collider(this.player,n.body));

    if(!this.anims.exists('walk'))
      this.anims.create({key:'walk',frames:[{key:'player',frame:0},{key:'player',frame:1}],frameRate:8,repeat:-1});
    if(!this.anims.exists('idle'))
      this.anims.create({key:'idle',frames:[{key:'player',frame:0}],frameRate:1});

    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.eKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.iKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.cKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    this.jKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.bKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
    this.kKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.hKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
    this.mKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

    const W=VILLAGE_COLS*TILE, H=VILLAGE_ROWS*TILE;
    this.cameras.main
      .startFollow(this.player,true,0.1,0.1)
      .setBounds(0,0,W,H)
      .setZoom(1.2)
      .fadeIn(500,0,0,0);

    this.add.text(W/2,20,'🏘 건너 마을',{
      fontSize:'14px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#88ccff',backgroundColor:'#00000099',padding:{x:12,y:5},
    }).setOrigin(0.5,0).setScrollFactor(0).setDepth(100);

    this.add.text(10,10,'WASD 이동  ·  E 상호작용  ·  H 조작 안내',{
      fontSize:'11px',fontFamily:'Nanum Myeongjo, serif',
      color:'#d4c4a0bb',backgroundColor:'#00000099',padding:{x:10,y:6},
    }).setScrollFactor(0).setDepth(100);

    this.nearPortal=false;
    this.nearNPC=null;
    this.dialogOpen=false;
    this.dialogIndex=0;
    this.currentDialog=null;
    this.currentDialogNPC=null;

    updatePlayerHUD();
    addMsg('관아','🏘 건너 마을에 도착하였습니다!','system');
    addMsg('관아','대장간에서 장비 강화, 약재상에서 회복약을 구입할 수 있습니다.','system');
  }

  /* ─── NPC 대화 열기 ──────────────────────────── */
  _openDialog(npc) {
    this.dialogOpen=true;
    this.currentDialogNPC=npc;
    this.currentDialog=npc.dialog;
    this.dialogIndex=0;
    npc.exclaim.setVisible(false);
    dialogDot.style.background=npc.dot||'#88ccff';
    dialogName.textContent=npc.name;
    dialogText.textContent=this.currentDialog[0];
    dialogProg.textContent=`1 / ${this.currentDialog.length}`;
    dialogHint.textContent='E 또는 클릭으로 계속 ▶';
    dialogEl.classList.add('open');
  }

  _advanceDialog() {
    if(!this.dialogOpen) return;
    if(this.dialogIndex<this.currentDialog.length-1){
      this.dialogIndex++;
      dialogText.textContent=this.currentDialog[this.dialogIndex];
      dialogProg.textContent=`${this.dialogIndex+1} / ${this.currentDialog.length}`;
      dialogHint.textContent=this.dialogIndex<this.currentDialog.length-1?'E 또는 클릭으로 계속 ▶':'E 또는 클릭으로 닫기 ✕';
    } else {
      /* 대화 종료 후 NPC별 특수 처리 */
      if(this.currentDialogNPC?.id==='blacksmith') {
        this._openBlacksmith();
      } else if(this.currentDialogNPC?.id==='herbalist') {
        this._openHerbalist();
      }
      this.dialogOpen=false;
      this.currentDialog=null;
      this.currentDialogNPC=null;
      dialogEl.classList.remove('open');
    }
  }

  /* ─── 대장간 강화 ────────────────────────────── */
  _openBlacksmith() {
    /* 장착 장비 중 강화 가능한 것 찾기 */
    const slots = Object.entries(EQUIPMENT).filter(([,v])=>v!==null);
    if(slots.length===0){
      addMsg('관아','⚒ 장착 중인 장비가 없습니다. 복식창(C)에서 장비를 착용하세요.','system');
      return;
    }
    const cost=100;
    if(PLAYER_STATS.gold<cost){
      addMsg('관아',`⚒ 강화에는 ${cost}냥이 필요합니다. 냥이 부족합니다!`,'system');
      return;
    }
    /* 모든 장착 장비의 공격/방어 +1 */
    PLAYER_STATS.gold-=cost;
    let enhanced=[];
    slots.forEach(([,item])=>{
      if(item?.stats){
        if(item.stats.atk) item.stats.atk+=1;
        if(item.stats.def) item.stats.def+=1;
        if(item.stats.wis) item.stats.wis+=1;
        enhanced.push(item.name);
      }
    });
    updatePlayerHUD();
    addMsg('관아',`⚒ 강화 완료! (${enhanced.join(', ')}) 능력치 +1 [${cost}냥 지출]`,'system');
  }

  /* ─── 약재상 회복 ────────────────────────────── */
  _openHerbalist() {
    const cost=50;
    if(PLAYER_STATS.gold<cost){
      addMsg('관아',`🌿 회복약에는 ${cost}냥이 필요합니다. 냥이 부족합니다!`,'system');
      return;
    }
    if(PLAYER_STATS.hp>=PLAYER_STATS.maxHp && PLAYER_STATS.mp>=PLAYER_STATS.maxMp){
      addMsg('관아','🌿 이미 기력과 내공이 가득합니다.','system');
      return;
    }
    PLAYER_STATS.gold-=cost;
    PLAYER_STATS.hp=PLAYER_STATS.maxHp;
    PLAYER_STATS.mp=PLAYER_STATS.maxMp;
    updatePlayerHUD();
    addMsg('관아',`🌿 회복약으로 기력·내공이 완전히 회복되었습니다! [${cost}냥 지출]`,'system');
  }

  /* ─── 포탈 귀환 ──────────────────────────────── */
  _enterPortal() {
    this.player.setVelocity(0);
    this.cameras.main.fadeOut(500,0,0,0);
    this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('World'));
  }

  /* ─── update ─────────────────────────────────── */
  update(time,delta) {
    const typing=['INPUT','TEXTAREA'].includes(document.activeElement?.tagName);
    if(this.dialogOpen){
      if(!typing&&Phaser.Input.Keyboard.JustDown(this.eKey)) this._advanceDialog();
      return;
    }

    const {W,A,S,D,UP,DOWN,LEFT,RIGHT}=this.keys;
    const l=!typing&&(LEFT.isDown||A.isDown);
    const r=!typing&&(RIGHT.isDown||D.isDown);
    const u=!typing&&(UP.isDown||W.isDown);
    const d=!typing&&(DOWN.isDown||S.isDown);

    this.player.setVelocity(0);
    if(l)this.player.setVelocityX(-SPEED); if(r)this.player.setVelocityX(SPEED);
    if(u)this.player.setVelocityY(-SPEED); if(d)this.player.setVelocityY(SPEED);
    if((l||r)&&(u||d))this.player.body.velocity.normalize().scale(SPEED);
    if(l)this.player.setFlipX(true); else if(r)this.player.setFlipX(false);
    (l||r||u||d)?this.player.play('walk',true):this.player.play('idle',true);

    this.tag.setPosition(this.player.x,this.player.y-34);

    /* 포탈 감지 */
    const pd=Phaser.Math.Distance.Between(this.player.x,this.player.y,this.returnPortal.x,this.returnPortal.y);
    this.returnPortal.prompt.setVisible(pd<TALK_DIST);
    this.nearPortal=pd<TALK_DIST;

    /* NPC 감지 */
    this.nearNPC=null;
    this.vnpcs.forEach(n=>{
      const dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,n.x,n.y);
      const close=dist<TALK_DIST;
      n.exclaim.setVisible(close);
      if(close) this.nearNPC=n;
    });

    /* E 키 */
    if(!typing&&Phaser.Input.Keyboard.JustDown(this.eKey)){
      if(this.nearPortal) this._enterPortal();
      else if(this.nearNPC) this._openDialog(this.nearNPC);
    }

    /* 창 단축키 */
    if(!typing){
      if(Phaser.Input.Keyboard.JustDown(this.iKey)) toggleWin('inv');
      if(Phaser.Input.Keyboard.JustDown(this.cKey)) toggleWin('equip');
      if(Phaser.Input.Keyboard.JustDown(this.jKey)) toggleWin('quest');
      if(Phaser.Input.Keyboard.JustDown(this.bKey)) toggleShop();
      if(Phaser.Input.Keyboard.JustDown(this.kKey)) toggleSkills();
      if(Phaser.Input.Keyboard.JustDown(this.hKey)) toggleWin('controls');
      if(Phaser.Input.Keyboard.JustDown(this.mKey)) toggleMercStatus();
    }
  }
}
