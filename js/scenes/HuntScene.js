'use strict';

/* ════════════════════════════════════════════════════════════
   HuntScene — 사냥터 (山野)
   ▸ 몬스터 자유 배회 + 플레이어 추격 AI
   ▸ E: 기본공격  ·  1/2/3/4: 스킬  ·  Space: 대시  ·  H: 조작 안내
   ▸ 기력(HP) / 내공(MP) / 냥(Gold) 시스템
   ▸ 랜덤 드랍 + 사냥 보상 냥
════════════════════════════════════════════════════════════ */

class HuntScene extends Phaser.Scene {
  constructor() { super('Hunt'); }

  /* ─── 텍스처 ──────────────────────────────────── */
  _makeTex() {
    const g = this.make.graphics({add:false});
    if (!this.textures.exists('hA')) {
      const tile=(key,base,shade)=>{
        g.clear(); g.fillStyle(base); g.fillRect(0,0,TILE,TILE);
        if(shade){g.fillStyle(shade,0.28);g.fillRect(2,2,TILE-4,TILE-4);}
        g.lineStyle(1,0x000000,0.1); g.strokeRect(0,0,TILE,TILE);
        g.generateTexture(key,TILE,TILE);
      };
      tile('hA',0x2a4018,0x3a5a22);
      tile('hB',0x223510,null);

      g.clear();
      g.fillStyle(0x2a1a0a); g.fillRect(0,0,TILE,TILE);
      g.fillStyle(0x5c3010); g.fillRect(0,0,TILE,12);
      g.fillStyle(0x1a0e04); g.fillRect(0,TILE-6,TILE,6);
      g.lineStyle(1,0x0d0a04,0.8);
      g.lineBetween(0,12,TILE,12); g.lineBetween(TILE/2,0,TILE/2,12);
      g.generateTexture('hwall',TILE,TILE);

      g.clear();
      g.fillStyle(0x2a4018); g.fillRect(0,0,TILE,TILE);
      g.fillStyle(0x6b6b6b); g.fillCircle(TILE/2,TILE/2+4,18);
      g.fillStyle(0x808080); g.fillCircle(TILE/2-4,TILE/2,16);
      g.fillStyle(0x555555); g.fillCircle(TILE/2+6,TILE/2+6,10);
      g.fillStyle(0x9a9a9a); g.fillCircle(TILE/2-6,TILE/2-4,8);
      g.generateTexture('rock',TILE,TILE);

      g.clear();
      g.fillStyle(0x2a4018); g.fillRect(0,0,TILE,TILE);
      g.fillStyle(0x3a7030); g.fillRect(TILE/2-3,0,6,TILE);
      g.fillStyle(0x2d5a20); g.fillRect(TILE/2-2,0,4,TILE);
      g.fillStyle(0x4a8040); g.fillRect(TILE/2-4,8,2,18); g.fillRect(TILE/2+2,24,2,18);
      g.lineStyle(1,0x1a4010,0.5);
      for(let y=8;y<TILE;y+=12){ g.lineBetween(TILE/2-3,y,TILE/2+3,y); }
      g.generateTexture('bamboo',TILE,TILE);

      g.clear();
      g.fillStyle(0x5c3800); g.fillCircle(TILE/2,TILE/2,22);
      g.fillStyle(0xa05000); g.fillCircle(TILE/2,TILE/2,17);
      g.fillStyle(0xd4af37); g.fillCircle(TILE/2,TILE/2,12);
      g.fillStyle(0x3d1e00); g.fillCircle(TILE/2,TILE/2,7);
      g.fillStyle(0xfff0aa,0.7); g.fillCircle(TILE/2-3,TILE/2-3,4);
      g.generateTexture('hunt_return',TILE,TILE);
    }

    MONSTER_TYPES.forEach(type => {
      const key=`mon_${type}`;
      if(this.textures.exists(key)) return;
      const mt=this.textures.createCanvas(key,32,48);
      drawMonster(mt.getContext('2d'),0,0,type);
      mt.refresh();
    });
    g.destroy();
  }

  /* ─── 맵 ─────────────────────────────────────── */
  _buildMap() {
    this.walls=this.physics.add.staticGroup();
    for(let r=0;r<HUNT_ROWS;r++){
      for(let c=0;c<HUNT_COLS;c++){
        const x=c*TILE+TILE/2, y=r*TILE+TILE/2;
        if(r===0||r===HUNT_ROWS-1||c===0||c===HUNT_COLS-1){
          this.walls.create(x,y,'hwall');
        } else {
          this.add.image(x,y,(r+c)%2===0?'hA':'hB').setDepth(0);
        }
      }
    }
    this.obst=this.physics.add.staticGroup();
    [[3,3],[8,6],[13,4],[17,9],[10,13],[6,8],[15,6],[19,3],[20,11],[4,11]].forEach(([c,r])=>
      this.obst.create(c*TILE+TILE/2,r*TILE+TILE/2,'rock').setDepth(5)
    );
    [[2,6],[2,7],[11,2],[11,3],[20,5],[20,6],[3,12],[18,13]].forEach(([c,r])=>
      this.obst.create(c*TILE+TILE/2,r*TILE+TILE/2,'bamboo').setDepth(5)
    );
  }

  /* ─── 몬스터 생성 ─────────────────────────────── */
  _buildMonsters() {
    this.monsters = MONSTER_SPAWN.map((data, idx) => {
      const x=data.col*TILE+TILE/2, y=data.row*TILE+TILE/2;
      const def={...MONSTER_DEFS[data.type]};

      const sprite=this.add.image(x,y,`mon_${data.type}`).setDepth(8);
      const nameText=this.add.text(x,y-38,def.name,{
        fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',
        color:'#ff8888',backgroundColor:'#00000099',padding:{x:3,y:1},
      }).setOrigin(0.5).setDepth(20);

      const hpBg =this.add.rectangle(x,y-50,36,5,0x330000).setDepth(21);
      const hpBar=this.add.rectangle(x,y-50,36,5,0xc41e3a).setDepth(22).setOrigin(0,0.5);
      hpBar.x = x - 18;

      const prompt=this.add.text(x,y-64,'[ E ] 기본공격!',{
        fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
        color:'#ff6666',backgroundColor:'#000000cc',padding:{x:5,y:2},
      }).setOrigin(0.5).setDepth(23).setVisible(false);

      /* 동적 물리 바디 */
      const body=this.physics.add.image(x,y,`mon_${data.type}`);
      body.setVisible(false);
      body.body.setSize(24,22).setOffset(4,26);
      body.setDrag(400,400);

      return {
        ...data, id:idx, def, hp:def.maxHp,
        sprite, nameText, hpBg, hpBar, prompt, body,
        alive:true, respawnTimer:0,
        spawnX:x, spawnY:y,
        patrolTimer:0, knocking:false,
        nextAttackTime:0,
      };
    });
  }

  /* ─── 귀환 포탈 ───────────────────────────────── */
  _buildReturnPortal() {
    const x=1*TILE+TILE/2, y=Math.floor(HUNT_ROWS/2)*TILE+TILE/2;
    const sprite=this.add.image(x,y,'hunt_return').setDepth(4);
    this.tweens.add({targets:sprite,scaleX:1.2,scaleY:1.2,alpha:0.75,duration:1400,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    this.add.text(x,y-36,'🏯 돌아가기',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',
      color:'#d4af37',backgroundColor:'#00000099',padding:{x:4,y:2},
    }).setOrigin(0.5).setDepth(20);
    const prompt=this.add.text(x,y-54,'[ E ] 나가기',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#d4af37',backgroundColor:'#000000cc',padding:{x:6,y:2},
    }).setOrigin(0.5).setDepth(21).setVisible(false);
    this.returnPortal={x,y,sprite,prompt,targetScene:'World'};
  }

  /* ─── 플레이어 ────────────────────────────────── */
  _buildPlayer() {
    const sx=3*TILE+TILE/2, sy=Math.floor(HUNT_ROWS/2)*TILE+TILE/2;
    this.player=this.physics.add.sprite(sx,sy,'player',0);
    this.player.setDepth(10);
    this.player.body.setSize(18,18).setOffset(7,28);
    this.physics.add.collider(this.player,this.walls);
    this.physics.add.collider(this.player,this.obst);
    this.tag=this.add.text(sx,sy-34,'나',{
      fontSize:'11px',fontFamily:'Nanum Myeongjo, serif',
      color:'#f0e6cc',backgroundColor:'#00000099',padding:{x:5,y:2},
    }).setOrigin(0.5).setDepth(20);
    this.bubble=null;
  }

  /* ─── 용병 동행 생성 ──────────────────────────── */
  _buildMercenary() {
    if (!HIRED_MERCENARY) { this.merc = null; return; }
    const def = getMercDef();
    if (!def) { this.merc = null; return; }
    const sx = this.player.x - 50, sy = this.player.y;
    const texKey = `mon_${def.texKey}`;
    const sprite = this.add.image(sx, sy, texKey).setDepth(9).setTint(0xaaddff);
    const nameTag = this.add.text(sx, sy-38, def.name,{
      fontSize:'10px', fontFamily:'Nanum Myeongjo, serif',
      color:'#88ccff', backgroundColor:'#00000099', padding:{x:3,y:1},
    }).setOrigin(0.5).setDepth(20);
    const hpBg = this.add.rectangle(sx, sy-50, 36, 5, 0x001a33).setDepth(21);
    const hpBar = this.add.rectangle(sx-18, sy-50, 36, 5, 0x4488ff).setDepth(22).setOrigin(0,0.5);
    this.merc = {
      sprite, nameTag, hpBg, hpBar,
      x: sx, y: sy,
      atkTimer: 0,
      skillTimer: 0,
      skillIdx: 0,
    };
  }

  _updateMercenary(time, delta) {
    if (!this.merc || !HIRED_MERCENARY) return;
    const def = getMercDef();
    if (!def) return;

    /* 따라오기 */
    const tx = this.player.x - (this.player.flipX ? -60 : 60);
    const ty = this.player.y + 10;
    this.merc.x += (tx - this.merc.x) * 0.08;
    this.merc.y += (ty - this.merc.y) * 0.08;
    this.merc.sprite.setPosition(this.merc.x, this.merc.y);
    this.merc.nameTag.setPosition(this.merc.x, this.merc.y - 38);
    this.merc.hpBg.setPosition(this.merc.x, this.merc.y - 50);
    this.merc.hpBar.x = this.merc.x - 18;
    this.merc.hpBar.y = this.merc.y - 50;
    const hpPct = HIRED_MERCENARY.hp / HIRED_MERCENARY.maxHp;
    this.merc.hpBar.width = 36 * hpPct;

    /* 자동 공격 */
    this.merc.atkTimer -= delta;
    if (this.merc.atkTimer <= 0) {
      this.merc.atkTimer = def.atkCooldown;
      let target = null, nearestD = Infinity;
      this.monsters.forEach(m => {
        if (!m.alive) return;
        const d = Phaser.Math.Distance.Between(this.merc.x, this.merc.y, m.body.x, m.body.y);
        if (d <= def.atkRange && d < nearestD) { target = m; nearestD = d; }
      });
      if (target) {
        const dmg = Math.floor(getMercEffectiveAtk() * 1.5 + Math.random() * 4 + 1);
        target.hp = Math.max(0, target.hp - dmg);
        target.hpBar.width = 36 * (target.hp / target.def.maxHp);
        /* 타격 이펙트 */
        const angle = Phaser.Math.Angle.Between(this.merc.x, this.merc.y, target.body.x, target.body.y);
        const flash = this.add.graphics().setDepth(27);
        flash.fillStyle(0x4488ff, 0.8); flash.fillCircle(target.sprite.x, target.sprite.y, 14);
        this.tweens.add({targets:flash, alpha:0, scaleX:2, scaleY:2, duration:200, onComplete:()=>flash.destroy()});
        const dt = this.add.text(target.sprite.x, target.sprite.y-24, `-${dmg}`,{
          fontSize:'12px', fontFamily:'Nanum Myeongjo, serif', color:'#88ccff', stroke:'#000', strokeThickness:2,
        }).setOrigin(0.5).setDepth(30);
        this.tweens.add({targets:dt, y:dt.y-24, alpha:0, duration:600, onComplete:()=>dt.destroy()});
        this.merc.sprite.setTint(0xffffff);
        this.time.delayedCall(150, () => { if(this.merc) this.merc.sprite.setTint(0xaaddff); });
        target.body.setVelocity(Math.cos(angle)*80, Math.sin(angle)*80);
        if (target.hp <= 0) {
          this._killMonster(target);
          mercGainExp(Math.floor(target.def.exp * 0.5));
        }
        addMsg('관아', `⚔ ${def.name}: ${target.def.name}에게 ${dmg} 피해!`, 'system');
      }
    }
  }

  /* ─── create ──────────────────────────────────── */
  create() {
    window.scene=this;
    this._makeTex();
    this._buildMap();
    this._buildMonsters();
    this._buildReturnPortal();
    this._buildPlayer();

    /* 몬스터 ↔ 벽/장애물/플레이어 충돌 */
    this.monsters.forEach(m=>{
      this.physics.add.collider(m.body, this.walls);
      this.physics.add.collider(m.body, this.obst);
      this.physics.add.collider(this.player, m.body);
    });

    if(!this.anims.exists('walk'))
      this.anims.create({key:'walk',frames:[{key:'player',frame:0},{key:'player',frame:1}],frameRate:8,repeat:-1});
    if(!this.anims.exists('idle'))
      this.anims.create({key:'idle',frames:[{key:'player',frame:0}],frameRate:1});

    this.keys=this.input.keyboard.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT');
    this.eKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.xKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X);
    this.qKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q);
    this.key1=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE);
    this.key2=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO);
    this.key3=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.THREE);
    this.key4=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.FOUR);
    this.iKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.I);
    this.cKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.C);
    this.jKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.J);
    this.bKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.B);
    this.kKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.K);
    this.spaceKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.hKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.H);
    this.mKey=this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);

    const W=HUNT_COLS*TILE, H=HUNT_ROWS*TILE;
    this.cameras.main
      .startFollow(this.player,true,0.1,0.1)
      .setBounds(0,0,W,H)
      .setZoom(1.2)
      .fadeIn(500,0,0,0);

    /* 조작 힌트 */
    this.add.text(10,10,'WASD 이동  ·  E 기본공격  ·  Space 대시  ·  1/2/3/4 스킬  ·  H 조작 안내',{
      fontSize:'11px',fontFamily:'Nanum Myeongjo, serif',
      color:'#d4c4a0bb',backgroundColor:'#00000099',padding:{x:10,y:6},
    }).setScrollFactor(0).setDepth(100);

    this.add.text(W/2,20,'⚔ 사냥터 (山野)',{
      fontSize:'14px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#a3e080',backgroundColor:'#00000099',padding:{x:12,y:5},
    }).setOrigin(0.5,0).setScrollFactor(0).setDepth(100);

    /* ── 스킬 HUD (하단 4칸) ── */
    this.skillLabels = {};
    const sw = this.scale.width;
    SKILL_DEFS.forEach((skill, i) => {
      const x = sw * (i + 0.5) / 4;
      this.skillLabels[skill.id] = this.add.text(
        x, this.scale.height - 210,
        `[${skill.hotkey}] ${skill.icon} ${skill.name} 준비됨`,
        { fontSize:'11px', fontFamily:'Nanum Myeongjo, serif',
          color:'#d4af37', backgroundColor:'#00000099', padding:{x:6,y:3} }
      ).setScrollFactor(0).setDepth(100).setOrigin(0.5);
    });

    /* 타이머 & 상태 */
    this.attackCooldown  = 0;
    this.skillCooldowns  = Object.fromEntries(SKILL_DEFS.map(s => [s.id, 0]));
    this.buffDef         = 0;
    this.buffEndTime     = 0;
    this.damageCooldown  = 0;
    this.hpRegenTimer    = 0;
    this.mpRegenTimer    = 0;
    this.isAttacking     = false;
    this.isJumping       = false;
    this.jumpCooldown    = 0;
    this.nearMonster     = null;
    this.nearDrop        = null;
    this.nearPortal      = false;
    this.drops           = [];
    this._dashCooldown   = 0;
    this._lastDirX       = 1;
    this._lastDirY       = 0;

    this._buildMercenary();
    updatePlayerHUD();
    if (HIRED_MERCENARY) addMsg('관아', `🤝 ${HIRED_MERCENARY.name}이(가) 함께합니다!`, 'system');
    addMsg('관아','⚔ 사냥터에 들어섰습니다!','system');
    addMsg('관아','E: 기본공격  ·  Space: 대시  ·  1:print()  ·  2:for루프  ·  3:def()  ·  4:import','system');
  }

  /* ══════════════════════════════════════════════════
     기본 공격 (E 키) — MP 소모 없음, 400ms 쿨
  ══════════════════════════════════════════════════ */
  _attackMonster(monster) {
    if(!monster.alive || this.attackCooldown>0 || this.isAttacking) return;

    this.isAttacking=true;
    this.attackCooldown=400;

    const isCrit=Math.random()<0.2;
    const baseDmg=Math.floor(getEffectiveAtk() * 1.5 + Math.random() * 6 + 1);
    const dmg=isCrit ? baseDmg*2 : baseDmg;

    const angle=Phaser.Math.Angle.Between(
      this.player.x,this.player.y,
      monster.body.x,monster.body.y
    );

    if(monster.body.x<this.player.x) this.player.setFlipX(true);
    else                              this.player.setFlipX(false);

    this._playPlayerAttackMotion(angle);

    /* 데미지 즉시 적용 — 용병이 먼저 몬스터를 죽여도 플레이어 공격이 무효화되지 않도록 */
    monster.hp=Math.max(0,monster.hp-dmg);
    monster.hpBar.width=36*(monster.hp/monster.def.maxHp);
    this._playHitEffect(monster,angle,dmg,isCrit);
    if(monster.hp<=0) this._killMonster(monster);
    this.time.delayedCall(200,()=>{ this.isAttacking=false; });
  }

  /* ─── 기본공격 진입점: 범위 내 최근접 몬스터 탐색 ── */
  _doBasicAttack() {
    const ATK_RANGE = 100;
    let nearest = null, nearestDist = Infinity;
    this.monsters.forEach(m => {
      if(!m.alive) return;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, m.body.x, m.body.y);
      if(d < ATK_RANGE && d < nearestDist) { nearest = m; nearestDist = d; }
    });
    if(nearest) this._attackMonster(nearest);
    else         this._swingInAir();
  }

  /* ─── 헛스윙 ────────────────────────────── */
  _swingInAir() {
    if(this.attackCooldown > 0 || this.isAttacking) return;
    this.isAttacking  = true;
    this.attackCooldown = 400;
    const angle = this.player.flipX ? Math.PI : 0;
    this._playPlayerAttackMotion(angle);
    this.time.delayedCall(200, () => { this.isAttacking = false; });
  }

  /* ══════════════════════════════════════════════════
     스킬 사용 공통 입구
  ══════════════════════════════════════════════════ */
  _useSkill(skillId) {
    const skill = SKILL_DEFS.find(s => s.id === skillId);
    if (!skill) return;
    if (this.skillCooldowns[skillId] > 0) {
      addMsg('관아', `⏳ ${skill.name} 재충전 중!`, 'system');
      return;
    }
    if (PLAYER_STATS.mp < skill.mpCost) {
      addMsg('관아', `⚠ 내공 부족! (${skill.name} MP ${skill.mpCost} 필요)`, 'system');
      const warn=this.add.text(this.player.x,this.player.y-30,'내공 부족!',{
        fontSize:'13px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',color:'#7b5cf6',
      }).setOrigin(0.5).setDepth(30);
      this.tweens.add({targets:warn,y:warn.y-25,alpha:0,duration:700,onComplete:()=>warn.destroy()});
      return;
    }
    PLAYER_STATS.mp = Math.max(0, PLAYER_STATS.mp - skill.mpCost);
    updatePlayerHUD();
    this.skillCooldowns[skillId] = skill.cooldown;

    switch(skillId) {
      case 'print_attack': this._skill_print_attack(skill); break;
      case 'for_loop':     this._skill_for_loop(skill);     break;
      case 'def_stance':   this._skill_def_stance(skill);   break;
      case 'import_magic': this._skill_import_magic(skill); break;
    }
  }

  /* ── 스킬①: print() 공격 — 단일 타겟 ──────────── */
  _skill_print_attack(skill) {
    let nearest = null, nearestDist = Infinity;
    this.monsters.forEach(m => {
      if(!m.alive) return;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, m.body.x, m.body.y);
      if(d < nearestDist) { nearest = m; nearestDist = d; }
    });
    if(!nearest) {
      addMsg('관아','💬 print() 공격: 근처에 적이 없습니다!','system');
      return;
    }
    const dmg = Math.floor(getEffectiveAtk() + Math.random() * 6 + 1);
    const angle = Phaser.Math.Angle.Between(this.player.x, this.player.y, nearest.body.x, nearest.body.y);

    this.player.setTint(0x6ee7b7);
    this.time.delayedCall(200, () => this.player.clearTint());

    const txt=this.add.text(nearest.body.x,nearest.body.y-30,`print(-${dmg})`,{
      fontSize:'13px',fontFamily:'Courier New, monospace',fontStyle:'bold',
      color:'#6ee7b7',stroke:'#000',strokeThickness:2,
    }).setOrigin(0.5).setDepth(35);
    this.tweens.add({targets:txt,y:txt.y-38,alpha:0,duration:900,onComplete:()=>txt.destroy()});

    nearest.hp=Math.max(0,nearest.hp-dmg);
    nearest.hpBar.width=36*(nearest.hp/nearest.def.maxHp);
    this._playHitEffect(nearest, angle, dmg, false);
    if(nearest.hp<=0) this._killMonster(nearest);
    this.cameras.main.shake(80,0.006);
    addMsg('관아',`💬 print() 공격! ${nearest.def.name}에게 ${dmg} 피해!`,'system');
  }

  /* ── 스킬②: for 반복타격 — 연속 3타 ─────────── */
  _skill_for_loop(skill) {
    let m = null, mDist = Infinity;
    this.monsters.forEach(mo => {
      if(!mo.alive) return;
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, mo.body.x, mo.body.y);
      if(d < 140 && d < mDist) { m = mo; mDist = d; }
    });
    if (!m) {
      addMsg('관아', '🔄 for 반복타격: 근처에 적이 없습니다!', 'system');
      return;
    }

    const angle=Phaser.Math.Angle.Between(this.player.x,this.player.y,m.body.x,m.body.y);
    if(m.body.x<this.player.x) this.player.setFlipX(true);
    else                        this.player.setFlipX(false);

    const doHit = (hitNum) => {
      if(!m.alive) return;
      const dmg = Math.floor(getEffectiveAtk() + Math.random() * 4 + 1);
      m.hp=Math.max(0,m.hp-dmg);
      m.hpBar.width=36*(m.hp/m.def.maxHp);
      this._playHitEffect(m,angle,dmg,false);
      this._playPlayerAttackMotion(angle);
      const hitTxt=this.add.text(m.body.x+Phaser.Math.Between(-10,10),m.body.y-24-hitNum*14,`[${hitNum+1}]`,{
        fontSize:'11px',fontFamily:'Courier New, monospace',color:'#f59e0b',stroke:'#000',strokeThickness:2,
      }).setOrigin(0.5).setDepth(35);
      this.tweens.add({targets:hitTxt,y:hitTxt.y-20,alpha:0,duration:600,onComplete:()=>hitTxt.destroy()});
      if(m.hp<=0) this._killMonster(m);
    };

    doHit(0);
    this.time.delayedCall(220, () => doHit(1));
    this.time.delayedCall(440, () => doHit(2));

    const txt=this.add.text(this.player.x,this.player.y-42,'🔄 for i in range(3):',{
      fontSize:'13px',fontFamily:'Courier New, monospace',fontStyle:'bold',
      color:'#f59e0b',stroke:'#000',strokeThickness:2,
    }).setOrigin(0.5).setDepth(35);
    this.tweens.add({targets:txt,y:this.player.y-78,alpha:0,duration:900,onComplete:()=>txt.destroy()});
    this.cameras.main.shake(120,0.008);
    addMsg('관아',`🔄 for 반복타격! ${m.def.name}에게 연속 3회 공격!`,'system');
  }

  /* ── 스킬③: def() 수련 — 방어 버프 ──────────── */
  _skill_def_stance(skill) {
    this.buffDef     = skill.buffDef;
    this.buffEndTime = this.time.now + skill.buffDur;

    const shield=this.add.graphics().setDepth(25);
    shield.lineStyle(4,0x60a5fa,0.85);
    shield.strokeCircle(0,0,30);
    shield.fillStyle(0x60a5fa,0.15);
    shield.fillCircle(0,0,30);
    shield.setPosition(this.player.x,this.player.y);
    this.tweens.add({targets:shield,alpha:0,scaleX:1.6,scaleY:1.6,
      duration:5000,ease:'Linear',onComplete:()=>shield.destroy()});

    const txt=this.add.text(this.player.x,this.player.y-42,'🛡 def stance():',{
      fontSize:'13px',fontFamily:'Courier New, monospace',fontStyle:'bold',
      color:'#60a5fa',stroke:'#000',strokeThickness:2,
    }).setOrigin(0.5).setDepth(35);
    this.tweens.add({targets:txt,y:this.player.y-78,alpha:0,duration:1000,onComplete:()=>txt.destroy()});

    this.player.setTint(0x60a5fa);
    this.time.delayedCall(400,()=>this.player.clearTint());
    this.cameras.main.shake(100,0.008);
    addMsg('관아','🛡 def() 수련! 5초간 방어력+20!','system');
  }

  /* ── 스킬④: import 소환 — AOE ───────────────── */
  _skill_import_magic(skill) {
    const dmg=Math.floor(getEffectiveAtk() * 2 + Math.random() * 8 + 1);
    const sx=this.player.x, sy=this.player.y;

    [0xa78bfa, 0x7c3aed, 0xffffff].forEach((col,i)=>{
      const ring=this.add.graphics().setDepth(28);
      ring.lineStyle(6-i*2, col, 0.9);
      ring.strokeCircle(sx,sy,12);
      this.tweens.add({targets:ring, scaleX:10+i*2, scaleY:10+i*2, alpha:0,
        duration:650+i*130, ease:'Power2', delay:i*70, onComplete:()=>ring.destroy()});
    });

    this.player.setTint(0xa78bfa);
    this.time.delayedCall(200,()=>this.player.clearTint());

    const skillTxt=this.add.text(sx,sy-42,'📦 import magic',{
      fontSize:'15px',fontFamily:'Courier New, monospace',fontStyle:'bold',
      color:'#a78bfa',stroke:'#000',strokeThickness:3,
    }).setOrigin(0.5).setDepth(35);
    this.tweens.add({targets:skillTxt,y:sy-80,alpha:0,duration:1000,onComplete:()=>skillTxt.destroy()});
    this.cameras.main.shake(280,0.018);

    const AOE=skill.range;
    let hitCount=0;
    this.monsters.forEach(m=>{
      if(!m.alive) return;
      const dist=Phaser.Math.Distance.Between(sx,sy,m.body.x,m.body.y);
      if(dist<=AOE){
        hitCount++;
        m.hp=Math.max(0,m.hp-dmg);
        m.hpBar.width=36*(m.hp/m.def.maxHp);
        const ang=Phaser.Math.Angle.Between(sx,sy,m.body.x,m.body.y);
        this._playHitEffect(m,ang,dmg,true);
        if(m.hp<=0) this._killMonster(m);
      }
    });
    addMsg('관아', hitCount>0
      ? `📦 import 소환! ${hitCount}마리에게 ${dmg} 피해!`
      : '📦 import 소환! (범위 내 적 없음)', 'system');
  }

  /* ─── 플레이어 공격 모션 ──────────────────────── */
  _playPlayerAttackMotion(angle) {
    const flipSign=this.player.flipX?-1:1;
    this.tweens.add({
      targets:this.player,
      scaleX:flipSign*1.35, scaleY:0.82,
      duration:90, yoyo:true, ease:'Power3',
      onComplete:()=>{ this.player.setScale(1); this.player.scaleX=flipSign; }
    });

    const sx=this.player.x, sy=this.player.y;
    const g=this.add.graphics().setDepth(28);
    g.lineStyle(6,0xffffff,0.95);
    g.beginPath();
    g.arc(sx+Math.cos(angle)*8,sy+Math.sin(angle)*8,28,angle-0.9,angle+0.9,false);
    g.strokePath();
    g.lineStyle(3,0xd4af37,0.8);
    g.beginPath();
    g.arc(sx+Math.cos(angle)*8,sy+Math.sin(angle)*8,22,angle-0.7,angle+0.7,false);
    g.strokePath();
    g.lineStyle(2,0xffffff,0.55);
    [0.7,-0.7].forEach(off=>{
      g.lineBetween(sx,sy,sx+Math.cos(angle+off)*34,sy+Math.sin(angle+off)*34);
    });
    this.tweens.add({targets:g,alpha:0,scaleX:1.2,scaleY:1.2,duration:180,ease:'Power2',onComplete:()=>g.destroy()});
  }

  /* ─── 타격 이펙트 ─────────────────────────────── */
  _playHitEffect(monster, angle, dmg, isCrit) {
    const mx=monster.sprite.x, my=monster.sprite.y;

    const flash=this.add.graphics().setDepth(27);
    flash.fillStyle(isCrit?0xaa00ff:0xff4444,0.85);
    flash.fillCircle(mx,my,isCrit?22:16);
    flash.fillStyle(0xffffff,0.7);
    flash.fillCircle(mx,my,isCrit?12:8);
    this.tweens.add({targets:flash,alpha:0,scaleX:2.2,scaleY:2.2,duration:220,ease:'Power2',onComplete:()=>flash.destroy()});

    const slash=this.add.graphics().setDepth(26);
    const len=isCrit?30:22;
    const a1=angle-Math.PI/4, a2=angle+Math.PI/4;
    slash.lineStyle(isCrit?6:4,0xffffff,0.95);
    slash.lineBetween(mx+Math.cos(a1)*len,my+Math.sin(a1)*len,mx-Math.cos(a1)*len,my-Math.sin(a1)*len);
    slash.lineStyle(isCrit?4:3,isCrit?0xcc44ff:0xd4af37,0.85);
    slash.lineBetween(mx+Math.cos(a2)*len*0.85,my+Math.sin(a2)*len*0.85,mx-Math.cos(a2)*len*0.85,my-Math.sin(a2)*len*0.85);
    this.tweens.add({targets:slash,alpha:0,scaleX:1.5,scaleY:1.5,duration:250,ease:'Power2',onComplete:()=>slash.destroy()});

    monster.sprite.setTint(isCrit?0xff00ff:0xff2222);
    this.time.delayedCall(180,()=>{ if(monster.alive) monster.sprite.clearTint(); });

    const knockSpd=isCrit?220:130;
    monster.body.setVelocity(Math.cos(angle)*knockSpd, Math.sin(angle)*knockSpd);
    monster.knocking=true;
    this.time.delayedCall(160,()=>{ if(monster.alive) monster.knocking=false; });

    const sc=isCrit?12:8;
    for(let i=0;i<sc;i++){
      const sp=this.add.graphics().setDepth(29);
      const c=isCrit?[0xffffff,0xcc44ff,0xd4af37][i%3]:[0xffffff,0xff4444,0xd4af37][i%3];
      sp.fillStyle(c,0.9); sp.fillCircle(0,0,isCrit?4:3); sp.setPosition(mx,my);
      const sa=Phaser.Math.Between(0,360)*Math.PI/180;
      const sd=Phaser.Math.Between(20,isCrit?55:40);
      this.tweens.add({targets:sp,x:mx+Math.cos(sa)*sd,y:my+Math.sin(sa)*sd,alpha:0,scaleX:0,scaleY:0,
        duration:Phaser.Math.Between(220,380),ease:'Power2',onComplete:()=>sp.destroy()});
    }

    this.cameras.main.shake(isCrit?180:100,isCrit?0.012:0.007);

    const col=isCrit?'#cc44ff':'#ff4444';
    const lbl=isCrit?`치명타! -${dmg}`:`-${dmg}`;
    const dt=this.add.text(mx+Phaser.Math.Between(-10,10),my-24,lbl,{
      fontSize:isCrit?'17px':'14px',fontFamily:'Nanum Myeongjo, serif',
      fontStyle:'bold',color:col,stroke:'#000',strokeThickness:2,
    }).setOrigin(0.5).setDepth(30);
    this.tweens.add({targets:dt,y:dt.y-(isCrit?44:32),alpha:0,duration:isCrit?900:650,ease:'Power2',onComplete:()=>dt.destroy()});

    addMsg('관아',`${isCrit?'💥 [치명타]':'⚔'} ${monster.def.name}에게 ${dmg} 피해!`,'system');
  }

  /* ─── 몬스터 처치 ─────────────────────────────── */
  _killMonster(monster) {
    monster.alive=false;
    monster.body.setVelocity(0,0);
    monster.body.setActive(false);

    this.tweens.add({
      targets:monster.sprite,
      alpha:0,scaleX:0,scaleY:0,angle:180,
      duration:500,ease:'Power2',
      onComplete:()=>monster.sprite.setVisible(false),
    });
    this.tweens.add({
      targets:[monster.hpBg,monster.hpBar,monster.nameText],
      alpha:0,duration:300,ease:'Power2',
      onComplete:()=>{
        monster.hpBg.setVisible(false);
        monster.hpBar.setVisible(false);
        monster.nameText.setVisible(false);
      },
    });
    monster.prompt.setVisible(false);

    for(let i=0;i<16;i++){
      const sp=this.add.graphics().setDepth(25);
      const c=[0xd4af37,0xff4444,0xffffff,monster.def.color][i%4];
      sp.fillStyle(c,0.9); sp.fillCircle(0,0,Phaser.Math.Between(3,7));
      sp.setPosition(monster.sprite.x,monster.sprite.y);
      const a=Phaser.Math.Between(0,360)*Math.PI/180;
      const d=Phaser.Math.Between(30,70);
      this.tweens.add({targets:sp,x:sp.x+Math.cos(a)*d,y:sp.y+Math.sin(a)*d,
        alpha:0,scaleX:0,scaleY:0,duration:Phaser.Math.Between(350,600),ease:'Power2',
        onComplete:()=>sp.destroy()});
    }
    this.cameras.main.shake(220,0.015);

    /* 냥 보상 */
    const goldMap = { dokkaebi:[20,40], tiger:[40,70], ghost:[15,30] };
    const [minG,maxG] = goldMap[monster.type] || [10,25];
    const earned = Phaser.Math.Between(minG, maxG);
    PLAYER_STATS.gold += earned;

    /* 경험치 */
    const expGain = monster.def.exp || 10;
    PLAYER_STATS.exp += expGain;
    tryLevelUp();
    updatePlayerHUD();

    const gTxt=this.add.text(monster.sprite.x,monster.sprite.y-20,`+${earned}냥 +${expGain}EXP`,{
      fontSize:'12px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#d4af37',stroke:'#000',strokeThickness:2,
    }).setOrigin(0.5).setDepth(32);
    this.tweens.add({targets:gTxt,y:gTxt.y-38,alpha:0,duration:900,onComplete:()=>gTxt.destroy()});

    addMsg('관아',`💀 ${monster.def.name} 처치! +${earned}냥 +${expGain}EXP`,'system');

    /* 퀘스트 킬 트래킹 */
    this._trackQuestKill(monster.type);

    this._rollDrop(monster);
    monster.respawnTimer=20000;
  }

  /* ─── 퀘스트 킬 트래킹 ─────────────────────────── */
  _trackQuestKill(type) {
    if (type === 'dokkaebi' && QUESTS.kill_dokkaebi.active && !QUESTS.kill_dokkaebi.completed) {
      QUESTS.kill_dokkaebi.count++;
      updateQuestHUD();
      addMsg('관아', `📌 도깨비 처치 (${QUESTS.kill_dokkaebi.count}/3)`, 'system');
      if (QUESTS.kill_dokkaebi.count >= 3) {
        PLAYER_STATS.gold += 300;
        updatePlayerHUD();
        completeQuest('kill_dokkaebi', '훈장님께 300냥을 받았습니다.');
      }
    }
    if (type === 'tiger' && QUESTS.kill_tigers.active && !QUESTS.kill_tigers.completed) {
      QUESTS.kill_tigers.count++;
      updateQuestHUD();
      addMsg('관아', `📌 호랑이 처치 (${QUESTS.kill_tigers.count}/5)`, 'system');
      if (QUESTS.kill_tigers.count >= 5) {
        PLAYER_STATS.gold += 500;
        updatePlayerHUD();
        completeQuest('kill_tigers', '별감에게 500냥을 받았습니다.');
      }
    }
  }

  /* ─── 피해 처리 ───────────────────────────────── */
  _takeDamage(source, amount) {
    if(this.damageCooldown>0) return;
    let def = getEffectiveDef();
    if(this.time.now < this.buffEndTime) def += this.buffDef;
    const actual=Math.max(1,amount-Math.floor(def*0.35));
    PLAYER_STATS.hp=Math.max(0,PLAYER_STATS.hp-actual);
    this.damageCooldown=1200;
    updatePlayerHUD();

    this.player.setTint(0xff3333);
    this.time.delayedCall(250,()=>this.player.clearTint());
    this.cameras.main.shake(150,0.01);

    const dt=this.add.text(this.player.x+Phaser.Math.Between(-8,8),this.player.y-20,
      `-${actual}`,{fontSize:'13px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',color:'#ff6666',stroke:'#000',strokeThickness:2}
    ).setOrigin(0.5).setDepth(35);
    this.tweens.add({targets:dt,y:dt.y-28,alpha:0,duration:650,onComplete:()=>dt.destroy()});

    const overlay=this.add.rectangle(
      this.cameras.main.scrollX+window.innerWidth/2,
      this.cameras.main.scrollY+window.innerHeight/2,
      window.innerWidth,window.innerHeight,0xff0000,0.18
    ).setDepth(50);
    this.tweens.add({targets:overlay,alpha:0,duration:300,onComplete:()=>overlay.destroy()});

    addMsg('관아',`💢 ${source}에게 ${actual} 피해를 받았습니다!`,'system');
    if(PLAYER_STATS.hp<=0) this._playerDie();
  }

  /* ─── 사망 ────────────────────────────────────── */
  _playerDie() {
    addMsg('관아','💀 기력이 다하여 쓰러지셨습니다... 서당으로 돌아갑니다.','system');
    PLAYER_STATS.hp=PLAYER_STATS.maxHp;
    PLAYER_STATS.mp=PLAYER_STATS.maxMp;
    updatePlayerHUD();
    this.player.setVelocity(0);
    this.cameras.main.fadeOut(1000,80,0,0);
    this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('World'));
  }

  /* ─── 대시 ────────────────────────────────────── */
  _doDash() {
    if(this._dashCooldown > 0) return;
    this._dashCooldown = 1200;

    const dx = this._lastDirX, dy = this._lastDirY;
    const len = Math.sqrt(dx*dx + dy*dy) || 1;
    const nx = dx/len, ny = dy/len;

    this.player.x += nx * 80;
    this.player.y += ny * 80;

    this.player.setAlpha(0.4);
    this.tweens.add({targets:this.player,alpha:1,duration:200,ease:'Linear'});

    const trail = this.add.rectangle(this.player.x - nx*40, this.player.y - ny*40, 18, 18, 0xd4af37, 0.35).setDepth(9);
    this.tweens.add({targets:trail,alpha:0,scaleX:0,scaleY:0,duration:300,onComplete:()=>trail.destroy()});
  }

  /* ─── 아이템 드랍 ─────────────────────────────── */
  _rollDrop(monster) {
    const pool=LOOT_TABLE.filter(item=>{
      if(monster.type==='dokkaebi'&&item.id==='dokkaebi_club') return true;
      if(monster.type==='tiger'   &&(item.id==='tiger_pelt'||item.id==='tiger_claw')) return true;
      if(monster.type==='ghost'   &&(item.id==='ghost_veil'||item.id==='spirit_orb')) return true;
      return ['jade_ring','iron_shoes','leather_gloves','bamboo_hat','straw_shoes'].includes(item.id);
    });
    let dropped=false;
    for(const item of pool){
      if(Math.random()<item.dropRate){
        this._spawnDrop(monster.sprite.x,monster.sprite.y,item);
        dropped=true; break;
      }
    }
    if(!dropped) addMsg('관아','(아무것도 떨어지지 않았습니다.)','system');
  }

  _spawnDrop(x,y,itemDef) {
    const item={...itemDef};
    const icon=this.add.text(x,y,item.icon,{fontSize:'22px'}).setOrigin(0.5).setDepth(15);
    this.tweens.add({targets:icon,y:y-8,duration:600,yoyo:true,repeat:-1,ease:'Sine.easeInOut'});
    const lbl=this.add.text(x,y-30,'[ E ] 줍기',{
      fontSize:'10px',fontFamily:'Nanum Myeongjo, serif',fontStyle:'bold',
      color:'#d4af37',backgroundColor:'#000000cc',padding:{x:4,y:2},
    }).setOrigin(0.5).setDepth(16).setVisible(false);
    const glow=this.add.rectangle(x,y,32,32,parseInt(item.rarityColor.replace('#',''),16),0.22).setDepth(14);
    this.drops.push({item,icon,lbl,glow,x,y});
    addMsg('관아',`✨ ${item.name} [${item.rarity}] 이(가) 떨어졌습니다!`,'system');
  }

  _pickupDrop(drop) {
    addItem(drop.item);
    addMsg('관아',`📦 ${drop.item.name} [${drop.item.rarity}] 획득!`,'system');
    drop.icon.destroy(); drop.lbl.destroy(); drop.glow.destroy();
    this.drops=this.drops.filter(d=>d!==drop);
  }

  /* ─── 말풍선 ──────────────────────────────────── */
  showBubble(text) {
    if(this.bubble){this.bubble.destroy();this.bubble=null;}
    const PAD=9,TIP=9,MAX=170;
    const label=this.add.text(0,0,text,{fontSize:'12px',fontFamily:'Nanum Myeongjo, serif',color:'#1a0a04',wordWrap:{width:MAX},align:'center'}).setOrigin(0.5);
    const bw=Math.min(label.width+PAD*2,MAX+PAD*2),bh=label.height+PAD*2;
    const bg=this.add.graphics();
    bg.fillStyle(0xf5e6c8,0.96); bg.fillRoundedRect(-bw/2,-bh/2,bw,bh,5);
    bg.fillTriangle(-7,bh/2-1,7,bh/2-1,0,bh/2+TIP);
    bg.lineStyle(1,0xd4af37,0.7); bg.strokeRoundedRect(-bw/2,-bh/2,bw,bh,5);
    this.bubble=this.add.container(this.player.x,this.player.y-60,[bg,label]).setDepth(30);
    this.tweens.add({targets:this.bubble,alpha:0,delay:2500,duration:600,
      onComplete:()=>{if(this.bubble){this.bubble.destroy();this.bubble=null;}}});
  }

  /* ─── 귀환 포탈 진입 ──────────────────────────── */
  _enterPortal() {
    if(typeof saveGame === 'function') saveGame();
    this.player.setVelocity(0);
    this.cameras.main.fadeOut(500,0,0,0);
    this.cameras.main.once('camerafadeoutcomplete',()=>this.scene.start('World'));
  }

  /* ═══════════════════════════════════════════════
     update
  ═══════════════════════════════════════════════ */
  update(time,delta) {
    const typing=['INPUT','TEXTAREA'].includes(document.activeElement?.tagName);
    const {W,A,S,D,UP,DOWN,LEFT,RIGHT}=this.keys;
    const l=!typing&&(LEFT.isDown||A.isDown);
    const r=!typing&&(RIGHT.isDown||D.isDown);
    const u=!typing&&(UP.isDown||W.isDown);
    const d=!typing&&(DOWN.isDown||S.isDown);

    /* ─ 플레이어 이동 ─ */
    this.player.setVelocity(0);
    if(l)this.player.setVelocityX(-SPEED); if(r)this.player.setVelocityX(SPEED);
    if(u)this.player.setVelocityY(-SPEED); if(d)this.player.setVelocityY(SPEED);
    if((l||r)&&(u||d))this.player.body.velocity.normalize().scale(SPEED);
    if(l)this.player.setFlipX(true); else if(r)this.player.setFlipX(false);
    (l||r||u||d)?this.player.play('walk',true):this.player.play('idle',true);

    /* 방향 기억 (대시용) */
    if(l||r||u||d){
      this._lastDirX = (r?1:0)-(l?1:0);
      this._lastDirY = (d?1:0)-(u?1:0);
      if(this._lastDirX===0&&this._lastDirY===0) this._lastDirX = this.player.flipX?-1:1;
    }

    this.tag.setPosition(this.player.x,this.player.y-34);
    if(this.bubble)this.bubble.setPosition(this.player.x,this.player.y-60);

    /* ─ 쿨다운 감소 ─ */
    if(this.attackCooldown>0) this.attackCooldown-=delta;
    if(this.damageCooldown>0) this.damageCooldown-=delta;
    if(this.jumpCooldown>0)   this.jumpCooldown-=delta;
    if(this._dashCooldown>0)  this._dashCooldown-=delta;

    /* 스킬 쿨다운 & HUD 갱신 */
    SKILL_DEFS.forEach(skill=>{
      if(this.skillCooldowns[skill.id]>0){
        this.skillCooldowns[skill.id]=Math.max(0,this.skillCooldowns[skill.id]-delta);
        const rem=Math.ceil(this.skillCooldowns[skill.id]/1000);
        this.skillLabels[skill.id]
          .setText(`[${skill.hotkey}] ${skill.icon} ${skill.name} ${rem}s`)
          .setColor('#888888');
      } else {
        this.skillLabels[skill.id]
          .setText(`[${skill.hotkey}] ${skill.icon} ${skill.name} 준비됨`)
          .setColor('#d4af37');
      }
    });

    if(document.getElementById('win-skills').classList.contains('open')){
      renderSkillList(this.skillCooldowns);
    }

    /* ─ 기력 자연 회복: 5초마다 2 ─ */
    this.hpRegenTimer+=delta;
    if(this.hpRegenTimer>=5000){
      this.hpRegenTimer=0;
      if(PLAYER_STATS.hp<PLAYER_STATS.maxHp){
        PLAYER_STATS.hp=Math.min(PLAYER_STATS.maxHp,PLAYER_STATS.hp+2);
        updatePlayerHUD();
      }
    }

    /* ─ 내공 자연 회복: 2초마다 5 ─ */
    this.mpRegenTimer+=delta;
    if(this.mpRegenTimer>=2000){
      this.mpRegenTimer=0;
      if(PLAYER_STATS.mp<PLAYER_STATS.maxMp){
        PLAYER_STATS.mp=Math.min(PLAYER_STATS.maxMp,PLAYER_STATS.mp+5);
        updatePlayerHUD();
      }
    }

    /* ─ 몬스터 루프: AI + 공격 + 리스폰 ─ */
    this.nearMonster=null;
    this.monsters.forEach(m=>{

      /* 리스폰 */
      if(!m.alive){
        m.prompt.setVisible(false);
        if(m.respawnTimer>0){
          m.respawnTimer-=delta;
          if(m.respawnTimer<=0){
            m.hp=m.def.maxHp; m.alive=true;
            m.patrolTimer=0; m.knocking=false;
            m.nextAttackTime=0;
            m.body.setPosition(m.spawnX,m.spawnY);
            m.body.setVelocity(0,0);
            m.body.setActive(true);
            m.sprite.setPosition(m.spawnX,m.spawnY);
            m.sprite.setVisible(true).setAlpha(1).setScale(1).clearTint().setAngle(0);
            m.nameText.setVisible(true).setAlpha(1).setPosition(m.spawnX,m.spawnY-38);
            m.hpBg.setVisible(true).setAlpha(1).setPosition(m.spawnX,m.spawnY-50);
            m.hpBar.x=m.spawnX-18; m.hpBar.y=m.spawnY-50;
            m.hpBar.setVisible(true).setAlpha(1).setScale(1,1);
            m.hpBar.width=36;
            addMsg('관아',`👹 ${m.def.name}이(가) 다시 나타났습니다!`,'system');
          }
        }
        return;
      }

      /* ── 시각 요소를 물리 바디 위치에 동기화 ── */
      const bx=m.body.x, by=m.body.y;
      m.sprite.setPosition(bx,by);
      m.nameText.setPosition(bx,by-38);
      m.hpBg.setPosition(bx,by-50);
      m.hpBar.x=bx-18; m.hpBar.y=by-50;
      m.prompt.setPosition(bx,by-64);

      /* ── 플레이어까지 거리 ── */
      const dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,bx,by);
      const close=dist<TALK_DIST;
      m.prompt.setVisible(close);
      if(close) this.nearMonster=m;

      /* ── 몬스터 공격 (attackRange 이내) ── */
      if(dist <= m.def.attackRange){
        if(time >= m.nextAttackTime){
          const dmg = Math.max(1, m.def.atk - Math.floor(getEffectiveDef() * 0.35));
          this._takeDamage(m.def.name, dmg);
          m.nextAttackTime = time + m.def.attackCooldown;
        }
      }

      /* ── AI: 200px 이내면 추격, 그 외 자유 배회 ── */
      if(!m.knocking){
        if(dist < 200){
          /* 플레이어 추격 */
          const ang = Phaser.Math.Angle.Between(bx, by, this.player.x, this.player.y);
          const spd = m.def.speed * 0.6;
          m.body.setVelocity(Math.cos(ang)*spd, Math.sin(ang)*spd);
          m.sprite.setFlipX(Math.cos(ang)<0);
          m.patrolTimer = 0;
        } else {
          /* 자유 배회 */
          m.patrolTimer-=delta;
          if(m.patrolTimer<=0){
            if(Math.random()<0.2){
              m.body.setVelocity(0,0);
              m.patrolTimer=Phaser.Math.Between(400,900);
            } else {
              const ang=Phaser.Math.Between(0,360)*Math.PI/180;
              m.body.setVelocity(Math.cos(ang)*m.def.speed, Math.sin(ang)*m.def.speed);
              m.patrolTimer=Phaser.Math.Between(800,2200);
              m.sprite.setFlipX(Math.cos(ang)<0);
            }
          }
        }
      }
    });

    /* ─ 드랍 감지 ─ */
    this.nearDrop=null;
    this.drops.forEach(drop=>{
      const dist=Phaser.Math.Distance.Between(this.player.x,this.player.y,drop.x,drop.y);
      const close=dist<TALK_DIST;
      drop.lbl.setVisible(close);
      if(close) this.nearDrop=drop;
    });

    /* ─ 포탈 감지 ─ */
    const pd=Phaser.Math.Distance.Between(this.player.x,this.player.y,this.returnPortal.x,this.returnPortal.y);
    this.returnPortal.prompt.setVisible(pd<TALK_DIST);
    this.nearPortal=pd<TALK_DIST;

    /* ─ E 키 ─ */
    if(!typing&&Phaser.Input.Keyboard.JustDown(this.eKey)){
      if(this.nearPortal)    this._enterPortal();
      else if(this.nearDrop) this._pickupDrop(this.nearDrop);
      else                   this._doBasicAttack();
    }

    /* ─ Space 대시 ─ */
    if(!typing&&Phaser.Input.Keyboard.JustDown(this.spaceKey)){
      this._doDash();
    }

    /* ─ H 키 ─ */
    if(!typing&&Phaser.Input.Keyboard.JustDown(this.hKey)){
      toggleWin('controls');
    }

    /* ─ 스킬 키 (1/2/3/4) ─ */
    if(!typing){
      if(Phaser.Input.Keyboard.JustDown(this.key1)||Phaser.Input.Keyboard.JustDown(this.qKey))
        this._useSkill('print_attack');
      if(Phaser.Input.Keyboard.JustDown(this.key2)) this._useSkill('for_loop');
      if(Phaser.Input.Keyboard.JustDown(this.key3)) this._useSkill('def_stance');
      if(Phaser.Input.Keyboard.JustDown(this.key4)) this._useSkill('import_magic');
    }

    /* ─ 창 단축키 ─ */
    if(!typing){
      if(Phaser.Input.Keyboard.JustDown(this.iKey)) toggleWin('inv');
      if(Phaser.Input.Keyboard.JustDown(this.cKey)) toggleWin('equip');
      if(Phaser.Input.Keyboard.JustDown(this.jKey)) toggleWin('quest');
      if(Phaser.Input.Keyboard.JustDown(this.bKey)) toggleShop();
      if(Phaser.Input.Keyboard.JustDown(this.kKey)) toggleSkills();
      if(Phaser.Input.Keyboard.JustDown(this.mKey)) toggleMercStatus();
    }

    /* ─ 용병 동행 업데이트 ─ */
    this._updateMercenary(time, delta);
  }
}
