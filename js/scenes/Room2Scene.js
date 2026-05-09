'use strict';

/* ════════════════════════════════════════════════════════════
   Room2Scene — 규장각 (奎章閣)
════════════════════════════════════════════════════════════ */
class Room2Scene extends Phaser.Scene {
  constructor() { super('Room2'); }

  /* ─── 텍스처 ─────────────────────────────────────── */
  _makeTex2() {
    if (this.textures.exists('r2A')) return;
    const g = this.make.graphics({add:false});

    const tile=(key,base,shade)=>{
      g.clear(); g.fillStyle(base); g.fillRect(0,0,TILE,TILE);
      if(shade){g.fillStyle(shade,0.3);g.fillRect(2,2,TILE-4,TILE-4);}
      g.lineStyle(1,0x000000,0.09); g.strokeRect(0,0,TILE,TILE);
      g.generateTexture(key,TILE,TILE);
    };
    // 마루 (전통 나무 바닥)
    tile('r2A',0x7a5030,0x9a6a40);
    tile('r2B',0x6a4020,null);

    // 목재 담벼락
    g.clear();
    g.fillStyle(0x3a1e0a); g.fillRect(0,0,TILE,TILE);
    g.fillStyle(0x5a3018); g.fillRect(0,0,TILE,14);
    g.fillStyle(0x1a0a04); g.fillRect(0,TILE-6,TILE,6);
    g.lineStyle(1,0x1a0e04,0.9);
    g.lineBetween(0,14,TILE,14); g.lineBetween(TILE/2,0,TILE/2,14);
    g.generateTexture('r2wall',TILE,TILE);

    // 전통 서가 (책장)
    g.clear();
    g.fillStyle(0x5c2d10); g.fillRect(2,0,TILE-4,TILE);
    g.fillStyle(0x7a4020); g.fillRect(2,0,TILE-4,4);
    g.fillStyle(0x7a4020); g.fillRect(2,TILE/2-2,TILE-4,4);
    const joseonBooks=[0xf5e6c8,0xc41e3a,0x1a3a6b,0xd4af37,0x2d5a1a,0x6b1a6b];
    let bx=4;
    joseonBooks.forEach(c=>{ g.fillStyle(c); g.fillRect(bx,6,4,TILE/2-10); bx+=6; });
    bx=4;
    [...joseonBooks].reverse().forEach(c=>{ g.fillStyle(c); g.fillRect(bx,TILE/2+3,4,TILE/2-9); bx+=6; });
    g.generateTexture('r2shelf',TILE,TILE);

    // 귀환 포탈 (초록 문)
    g.clear();
    g.fillStyle(0x0d3d1a); g.fillCircle(TILE/2,TILE/2,22);
    g.fillStyle(0x1a6b30); g.fillCircle(TILE/2,TILE/2,17);
    g.fillStyle(0x2d9a50); g.fillCircle(TILE/2,TILE/2,12);
    g.fillStyle(0x042d12); g.fillCircle(TILE/2,TILE/2,7);
    g.fillStyle(0x6ee7b7,0.6); g.fillCircle(TILE/2-3,TILE/2-3,4);
    g.generateTexture('r2portal',TILE,TILE);

    // 단청 원형 문양
    g.clear();
    g.fillStyle(0x4a1a08); g.fillCircle(TILE/2,TILE/2,20);
    g.lineStyle(2,0xc41e3a,0.8); g.strokeCircle(TILE/2,TILE/2,20);
    g.lineStyle(1,0xd4af37,0.6); g.strokeCircle(TILE/2,TILE/2,14);
    g.fillStyle(0x8b1a1a,0.4); g.fillCircle(TILE/2,TILE/2,8);
    g.generateTexture('r2circle',TILE,TILE);

    // NPC 텍스처
    NPC_DATA2.forEach(d=>{
      if(this.textures.exists(`npc_${d.id}`)) return;
      const nt=this.textures.createCanvas(`npc_${d.id}`,32,48);
      drawNPC(nt.getContext('2d'),d.shirt,d.hair); nt.refresh();
    });
    g.destroy();
  }

  /* ─── 맵 ────────────────────────────────────────── */
  _buildMap2() {
    this.walls = this.physics.add.staticGroup();
    for(let r=0;r<ROWS2;r++){
      for(let c=0;c<COLS2;c++){
        const x=c*TILE+TILE/2, y=r*TILE+TILE/2;
        if(r===0||r===ROWS2-1||c===0||c===COLS2-1) this.walls.create(x,y,'r2wall');
        else this.add.image(x,y,(r+c)%2===0?'r2A':'r2B').setDepth(0);
      }
    }
    this.obst = this.physics.add.staticGroup();
    [2,3,4,5,6,7,10,11,12,13,14,15].forEach(c=>
      this.obst.create(c*TILE+TILE/2,1*TILE+TILE/2,'r2shelf').setDepth(5)
    );
    [[7,4],[8,4],[9,4],[7,8],[8,8],[9,8]].forEach(([c,r])=>
      this.obst.create(c*TILE+TILE/2,r*TILE+TILE/2,'desk').setDepth(5)
    );
    [[COLS2/2,ROWS2/2]].forEach(([c,r])=>
      this.add.image(c*TILE+TILE/2,r*TILE+TILE/2,'r2circle').setDepth(1).setAlpha(0.6)
    );
  }

  /* ─── NPC ────────────────────────────────────────── */
  _buildNPCs2() {
    this.npcs = NPC_DATA2.map(d=>{
      const x=d.col*TILE+TILE/2, y=d.row*TILE+TILE/2;
      const sprite=this.add.image(x,y,`npc_${d.id}`).setDepth(8);
      this.add.text(x,y-34,d.name,{
        fontSize:'11px',fontFamily:'Nanum Myeongjo, serif',
        color:'#f0e6cc',backgroundColor:'#00000099',padding:{x:5,y:2},
      }).setOrigin(0.5).setDepth(20);
      const exclaim=this.add.text(x,y-54,'!',{
        fontSize:'16px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
        color:'#d4af37',backgroundColor:'#000000bb',padding:{x:6,y:1},
      }).setOrigin(0.5).setDepth(21).setVisible(false);
      const body=this.physics.add.staticImage(x,y,`npc_${d.id}`);
      body.setVisible(false); body.body.setSize(20,18).setOffset(6,30);
      return {...d,sprite,exclaim,body};
    });
  }

  /* ─── 귀환 포탈 ──────────────────────────────────── */
  _buildReturnPortal() {
    const d=RETURN_PORTAL;
    const x=d.col*TILE+TILE/2, y=d.row*TILE+TILE/2;
    const sprite=this.add.image(x,y,'r2portal').setDepth(4);
    this.tweens.add({targets:sprite,scaleX:1.22,scaleY:1.22,alpha:0.72,duration:1400,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.add.text(x,y-36,'🏯 돌아가기',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',
      color:'#6ee7b7',backgroundColor:'#00000099',padding:{x:4,y:2},
    }).setOrigin(0.5).setDepth(20);
    const prompt=this.add.text(x,y-54,'[ E ] 나가기',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#6ee7b7',backgroundColor:'#000000cc',padding:{x:6,y:2},
    }).setOrigin(0.5).setDepth(21).setVisible(false);
    this.returnPortal={...d,x,y,sprite,prompt};
  }

  /* ─── 플레이어 ───────────────────────────────────── */
  _buildPlayer2() {
    const sx=3*TILE+TILE/2, sy=Math.floor(ROWS2/2)*TILE+TILE/2;
    this.player=this.physics.add.sprite(sx,sy,'player',0);
    this.player.setDepth(10);
    this.player.body.setSize(18,18).setOffset(7,28);
    this.physics.add.collider(this.player,this.walls);
    this.physics.add.collider(this.player,this.obst);
    this.npcs.forEach(n=>this.physics.add.collider(this.player,n.body));
    this.tag=this.add.text(sx,sy-34,'나',{
      fontSize:'11px',fontFamily:'Nanum Myeongjo, serif',
      color:'#f0e6cc',backgroundColor:'#00000099',padding:{x:5,y:2},
    }).setOrigin(0.5).setDepth(20);
    this.bubble=null;
  }

  /* ─── create ─────────────────────────────────────── */
  create() {
    window.scene=this;
    this._makeTex2();
    this._buildMap2();
    this._buildNPCs2();
    this._buildReturnPortal();
    this._buildPlayer2();

    if(!this.anims.exists('walk'))
      this.anims.create({key:'walk',frames:[{key:'player',frame:0},{key:'player',frame:1}],frameRate:8,repeat:-1});
    if(!this.anims.exists('idle'))
      this.anims.create({key:'idle',frames:[{key:'player',frame:0}],frameRate:1});

    this.keys = this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.eKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.iKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.cKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    this.jKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);

    const W2=COLS2*TILE, H2=ROWS2*TILE;
    this.cameras.main
      .startFollow(this.player,true,0.1,0.1)
      .setBounds(0,0,W2,H2)
      .setZoom(Math.min(window.innerWidth/W2,window.innerHeight/H2)*0.95)
      .fadeIn(500,0,0,0);

    this.add.text(10,10,'WASD 이동  ·  E 상호작용  ·  I/C/J 창',{
      fontSize:'12px',fontFamily:'Nanum Myeongjo, serif',
      color:'#d4c4a0bb',backgroundColor:'#00000099',padding:{x:10,y:6},
    }).setScrollFactor(0).setDepth(100);

    this.add.text(window.innerWidth/2,20,'📚 규장각 (奎章閣)',{
      fontSize:'14px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#d4af37',backgroundColor:'#00000099',padding:{x:12,y:5},
    }).setOrigin(0.5,0).setScrollFactor(0).setDepth(100);

    this.dialogOpen=false; this.currentNPC=null; this.dialogIndex=0;
    this.nearNPC=null; this.nearPortal=null;
    addMsg('관아','📚 규장각에 입장하셨습니다!','system');
  }

  /* ─── 말풍선 ─────────────────────────────────────── */
  showBubble(text) {
    if(this.bubble){this.bubble.destroy();this.bubble=null;}
    const PAD=9,TIP=9,MAX=170;
    const label=this.add.text(0,0,text,{
      fontSize:'12px',fontFamily:'Nanum Myeongjo, serif',color:'#1a0a04',
      wordWrap:{width:MAX},align:'center',
    }).setOrigin(0.5);
    const bw=Math.min(label.width+PAD*2,MAX+PAD*2),bh=label.height+PAD*2;
    const bg=this.add.graphics();
    bg.fillStyle(0xf5e6c8,0.96); bg.fillRoundedRect(-bw/2,-bh/2,bw,bh,5);
    bg.fillTriangle(-7,bh/2-1,7,bh/2-1,0,bh/2+TIP);
    bg.lineStyle(1,0xd4af37,0.7); bg.strokeRoundedRect(-bw/2,-bh/2,bw,bh,5);
    this.bubble=this.add.container(this.player.x,this.player.y-60,[bg,label]).setDepth(30);
    this.tweens.add({targets:this.bubble,alpha:0,delay:2500,duration:600,
      onComplete:()=>{if(this.bubble){this.bubble.destroy();this.bubble=null;}}});
  }

  /* ─── 대화 ───────────────────────────────────────── */
  openDialog(npc) {
    this.currentNPC={...npc}; this.dialogOpen=true; this.dialogIndex=0;
    npc.exclaim.setVisible(false);
    this._renderDlg(); dialogEl.classList.add('open');
  }
  _renderDlg() {
    const n=this.currentNPC,i=this.dialogIndex,t=n.dialog.length;
    dialogDot.style.background=n.dot; dialogName.textContent=n.name;
    dialogText.textContent=n.dialog[i]; dialogProg.textContent=`${i+1} / ${t}`;
    dialogHint.textContent=i<t-1?'E 또는 클릭으로 계속 ▶':'E 또는 클릭으로 닫기 ✕';
  }
  advanceDialog() {
    if(!this.dialogOpen) return;
    this.dialogIndex<this.currentNPC.dialog.length-1
      ?(this.dialogIndex++,this._renderDlg())
      :this.closeDialog();
  }
  closeDialog() {
    this.dialogOpen=false; this.currentNPC=null;
    dialogEl.classList.remove('open');
  }

  /* ─── 포탈 ───────────────────────────────────────── */
  _enterPortal(portal) {
    this.player.setVelocity(0);
    this.cameras.main.fadeOut(500,0,0,0);
    this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start(portal.targetScene));
  }

  /* ─── update ─────────────────────────────────────── */
  update() {
    const typing=['INPUT','TEXTAREA'].includes(document.activeElement?.tagName);
    const frozen=typing||this.dialogOpen;
    const {W,A,S,D,UP,DOWN,LEFT,RIGHT}=this.keys;
    const l=!frozen&&(LEFT.isDown||A.isDown);
    const r=!frozen&&(RIGHT.isDown||D.isDown);
    const u=!frozen&&(UP.isDown||W.isDown);
    const d=!frozen&&(DOWN.isDown||S.isDown);

    this.player.setVelocity(0);
    if(l)this.player.setVelocityX(-SPEED); if(r)this.player.setVelocityX(SPEED);
    if(u)this.player.setVelocityY(-SPEED); if(d)this.player.setVelocityY(SPEED);
    if((l||r)&&(u||d))this.player.body.velocity.normalize().scale(SPEED);
    if(l)this.player.setFlipX(true); else if(r)this.player.setFlipX(false);
    (l||r||u||d)?this.player.play('walk',true):this.player.play('idle',true);

    this.tag.setPosition(this.player.x,this.player.y-34);
    if(this.bubble)this.bubble.setPosition(this.player.x,this.player.y-60);

    if(!this.dialogOpen){
      this.nearNPC=null;
      this.npcs.forEach(npc=>{
        const close=Phaser.Math.Distance.Between(this.player.x,this.player.y,npc.sprite.x,npc.sprite.y)<TALK_DIST;
        npc.exclaim.setVisible(close); if(close)this.nearNPC=npc;
      });
      const pd=Phaser.Math.Distance.Between(this.player.x,this.player.y,this.returnPortal.x,this.returnPortal.y);
      this.returnPortal.prompt.setVisible(pd<TALK_DIST);
      this.nearPortal=pd<TALK_DIST?this.returnPortal:null;
    } else {
      this.npcs.forEach(n=>n.exclaim.setVisible(false));
      this.returnPortal.prompt.setVisible(false);
    }

    if(!typing&&Phaser.Input.Keyboard.JustDown(this.eKey)){
      if(this.dialogOpen)      this.advanceDialog();
      else if(this.nearPortal) this._enterPortal(this.nearPortal);
      else if(this.nearNPC)    this.openDialog(this.nearNPC);
    }
    if(!typing&&!this.dialogOpen){
      if(Phaser.Input.Keyboard.JustDown(this.iKey)) toggleWin('inv');
      if(Phaser.Input.Keyboard.JustDown(this.cKey)) toggleWin('equip');
      if(Phaser.Input.Keyboard.JustDown(this.jKey)) toggleWin('quest');
    }
  }
}
