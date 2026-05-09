'use strict';

/* ════════════════════════════════════════════════════════════
   조선 서당 탐험 — 캐릭터 그리기 (한복 스타일)
════════════════════════════════════════════════════════════ */

/**
 * 플레이어 캐릭터 (한복, 장비에 따라 외관 변화)
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} ox  스프라이트시트 x 오프셋
 * @param {number} oy  스프라이트시트 y 오프셋
 * @param {number} step  0=대기 1=걷기
 * @param {Object} eq  EQUIPMENT 객체 (optional)
 */
function drawPlayer(ctx, ox, oy, step, eq={}) {
  const cx = ox + 16;

  /* ── 장비 ID 추출 ── */
  const headId   = eq.head?.id    || null;
  const bodyId   = eq.body?.id    || null;
  const weaponId = eq.weapon?.id  || null;
  const handsId  = eq.hands?.id   || null;
  const feetId   = eq.feet?.id    || null;
  const offId    = eq.offhand?.id || null;

  /* ── 장비별 색상 ── */
  const shoeColor    = feetId  === 'iron_shoes'     ? '#9a9a9a' : '#0d0808';
  const jeogoriColor = bodyId  === 'tiger_pelt'     ? '#d4851a' : '#f0ece0';
  const sleeveColor  = handsId === 'leather_gloves' ? '#5c3010'
                     : bodyId  === 'tiger_pelt'     ? '#c07010' : '#e8e4d8';

  /* ── 그림자 ── */
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(cx,oy+44,10,4,0,0,Math.PI*2); ctx.fill(); ctx.restore();

  /* ── 바지 (baji) ── */
  ctx.fillStyle = '#1a3a6b';
  ctx.fillRect(cx-9,oy+28,7,14); ctx.fillRect(cx+2,oy+28,7,14);

  /* ── 신발 ── */
  ctx.fillStyle = shoeColor;
  if (step===0) { ctx.fillRect(cx-10,oy+40,9,5); ctx.fillRect(cx+2,oy+37,9,5); }
  else          { ctx.fillRect(cx-10,oy+37,9,5); ctx.fillRect(cx+2,oy+40,9,5); }
  if (feetId === 'iron_shoes') {
    ctx.fillStyle = '#c0c0c0'; // 금속 광택선
    if (step===0) { ctx.fillRect(cx-10,oy+40,9,2); ctx.fillRect(cx+2,oy+37,9,2); }
    else          { ctx.fillRect(cx-10,oy+37,9,2); ctx.fillRect(cx+2,oy+40,9,2); }
  }

  /* ── 저고리 (jeogori) ── */
  ctx.fillStyle = jeogoriColor;
  ctx.fillRect(cx-10,oy+15,20,15);
  if (bodyId === 'tiger_pelt') {
    ctx.fillStyle = '#1a0a04'; // 호피 줄무늬
    ctx.fillRect(cx-5,oy+16,2,12); ctx.fillRect(cx,oy+16,2,14); ctx.fillRect(cx+4,oy+16,2,12);
  }

  /* ── 깃 (collar) ── */
  ctx.fillStyle = '#c41e3a'; ctx.fillRect(cx-2,oy+15,4,10);

  /* ── 소매 ── */
  ctx.fillStyle = sleeveColor;
  const ao = step===0 ? 2 : -2;
  ctx.fillRect(cx-15,oy+15+ao,5,12); ctx.fillRect(cx+10,oy+15-ao,5,12);
  if (handsId === 'leather_gloves') {
    ctx.fillStyle = '#3d1e00'; // 가죽 장갑 밑단
    ctx.fillRect(cx-15,oy+24+ao,5,3); ctx.fillRect(cx+10,oy+24-ao,5,3);
  }

  /* ── 보조 — 고서 두루마리 (왼쪽) ── */
  if (offId === 'ancient_scroll') {
    ctx.fillStyle = '#8b6914';
    ctx.fillRect(cx-21,oy+17+ao,4,16);
    ctx.fillStyle = '#f5e6c8';
    ctx.fillRect(cx-20,oy+18+ao,2,14);
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(cx-21,oy+17+ao,4,2); ctx.fillRect(cx-21,oy+31+ao,4,2);
  }

  /* ── 무기 — 도깨비 방망이 (오른쪽) ── */
  if (weaponId === 'dokkaebi_club') {
    ctx.fillStyle = '#5c3010';
    ctx.fillRect(cx+15,oy+17-ao,5,19);
    ctx.fillStyle = '#7a4510';
    ctx.fillRect(cx+13,oy+14-ao,9,7);
    ctx.fillStyle = '#d4af37';
    ctx.fillRect(cx+13,oy+13-ao,9,2); ctx.fillRect(cx+13,oy+21-ao,9,2);
    ctx.fillStyle = '#c41e3a';
    ctx.beginPath(); ctx.arc(cx+17,oy+17-ao,2.5,0,Math.PI*2); ctx.fill();
  }

  /* ── 목 + 얼굴 ── */
  ctx.fillStyle = '#f6b08a'; ctx.fillRect(cx-3,oy+13,6,5);
  ctx.fillStyle = '#fcd5a0';
  ctx.beginPath(); ctx.arc(cx,oy+9,9,0,Math.PI*2); ctx.fill();

  /* ── 머리 (상투) ── */
  ctx.fillStyle = '#1a0a04';
  ctx.beginPath(); ctx.arc(cx,oy+9,9,Math.PI,0); ctx.fill();
  ctx.fillRect(cx-9,oy+2,18,7);

  /* ── 머리 장비 ── */
  if (headId === 'ghost_veil') {
    // 귀신 천 — 반투명 보라빛 베일
    ctx.save(); ctx.globalAlpha = 0.68;
    ctx.fillStyle = '#d0cce8';
    ctx.beginPath();
    ctx.arc(cx,oy+8,11,Math.PI,0);
    ctx.lineTo(cx+14,oy+33); ctx.lineTo(cx-14,oy+33);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // 베일 테두리
    ctx.save(); ctx.globalAlpha = 0.35; ctx.strokeStyle = '#8080b0'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(cx-10,oy+10); ctx.lineTo(cx-14,oy+33); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx+10,oy+10); ctx.lineTo(cx+14,oy+33); ctx.stroke();
    ctx.restore();
    // 보라 광채
    ctx.save(); ctx.globalAlpha = 0.5;
    ctx.fillStyle = '#7b5cf6';
    ctx.beginPath(); ctx.arc(cx,oy+6,5,0,Math.PI*2); ctx.fill();
    ctx.restore();
  } else {
    // 갓 (기본 전통 모자)
    ctx.fillStyle = '#0d0d0d';
    ctx.fillRect(cx-12,oy+1,24,2);  // 챙 (brim)
    ctx.fillRect(cx-3,oy-5,6,7);    // 모정 (crown)
  }

  /* ── 눈 ── */
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(cx-4,oy+10,2.5,2,0,0,Math.PI*2);
  ctx.ellipse(cx+4,oy+10,2.5,2,0,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle = '#1a0a04';
  ctx.beginPath();
  ctx.arc(cx-4,oy+10,1.2,0,Math.PI*2);
  ctx.arc(cx+4,oy+10,1.2,0,Math.PI*2);
  ctx.fill();

  /* ── 입 ── */
  ctx.strokeStyle = '#b07060'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx,oy+12,3,0.15,Math.PI-0.15); ctx.stroke();
}

/**
 * 장비 변경 시 플레이어 스프라이트 텍스처 재생성
 * equipItem / unequipSlot 에서 호출
 */
function refreshPlayerTexture() {
  if (!window.scene?.textures) return;
  const texture = window.scene.textures.get('player');
  if (!texture?.getContext) return;
  const ctx = texture.getContext();
  const PW = 32, PH = 48;
  ctx.clearRect(0, 0, PW * 2, PH);
  drawPlayer(ctx, 0,  0, 0, EQUIPMENT);
  drawPlayer(ctx, PW, 0, 1, EQUIPMENT);
  texture.refresh();
}

/* ════════════════════════════════════════════════════════════
   NPC (한복 + 갓, shirt/hair 색상 파라미터)
════════════════════════════════════════════════════════════ */
function drawNPC(ctx, shirt, hair) {
  const cx = 16;

  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(cx,44,10,4,0,0,Math.PI*2); ctx.fill(); ctx.restore();

  ctx.fillStyle = '#1a1a2d';
  ctx.fillRect(cx-9,28,7,14); ctx.fillRect(cx+2,28,7,14);

  ctx.fillStyle = '#0d0808';
  ctx.fillRect(cx-10,40,9,5); ctx.fillRect(cx+2,40,9,5);

  ctx.fillStyle = shirt;
  ctx.fillRect(cx-10,15,20,15);
  ctx.fillRect(cx-15,17,5,12); ctx.fillRect(cx+10,17,5,12);

  ctx.fillStyle = '#f6b08a'; ctx.fillRect(cx-3,13,6,5);
  ctx.fillStyle = '#fcd5a0';
  ctx.beginPath(); ctx.arc(cx,9,9,0,Math.PI*2); ctx.fill();

  ctx.fillStyle = hair;
  ctx.beginPath(); ctx.arc(cx,9,9,Math.PI,0); ctx.fill();
  ctx.fillRect(cx-9,2,18,7);

  ctx.fillStyle = '#0d0d0d';
  ctx.fillRect(cx-12,1,24,2);
  ctx.fillRect(cx-3,-5,6,7);

  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(cx-4,10,2.5,2,0,0,Math.PI*2);
  ctx.ellipse(cx+4,10,2.5,2,0,0,Math.PI*2);
  ctx.fill();
  ctx.fillStyle = '#1a0a04';
  ctx.beginPath();
  ctx.arc(cx-4,10,1.2,0,Math.PI*2);
  ctx.arc(cx+4,10,1.2,0,Math.PI*2);
  ctx.fill();

  ctx.strokeStyle = '#b07060'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(cx,12,3,0.15,Math.PI-0.15); ctx.stroke();
}

/* ════════════════════════════════════════════════════════════
   몬스터 (도깨비 / 호랑이 / 귀신)
════════════════════════════════════════════════════════════ */
function drawMonster(ctx, ox, oy, type) {
  const cx = ox + 16;

  ctx.save(); ctx.globalAlpha = 0.2; ctx.fillStyle = '#000';
  ctx.beginPath(); ctx.ellipse(cx,oy+44,10,4,0,0,Math.PI*2); ctx.fill(); ctx.restore();

  if (type === 'tiger') {
    ctx.fillStyle = '#d4851a';
    ctx.fillRect(cx-11,oy+16,22,20);
    ctx.fillStyle = '#c07010';
    ctx.fillRect(cx+10,oy+20,6,14);
    ctx.fillStyle = '#c07010';
    ctx.fillRect(cx-10,oy+34,6,12); ctx.fillRect(cx+4,oy+34,6,12);
    ctx.fillStyle = '#1a0a04';
    ctx.fillRect(cx-6,oy+17,2,12); ctx.fillRect(cx-1,oy+17,2,14); ctx.fillRect(cx+4,oy+17,2,12);
    ctx.fillStyle = '#d4851a';
    ctx.beginPath(); ctx.arc(cx,oy+10,11,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#c07010';
    ctx.fillRect(cx-11,oy+2,6,7); ctx.fillRect(cx+5,oy+2,6,7);
    ctx.fillStyle = '#ff2222';
    ctx.beginPath(); ctx.arc(cx-5,oy+10,3,0,Math.PI*2); ctx.arc(cx+5,oy+10,3,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx-5,oy+10,1.5,0,Math.PI*2); ctx.arc(cx+5,oy+10,1.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#1a0a04';
    ctx.beginPath(); ctx.arc(cx,oy+13,2,0,Math.PI*2); ctx.fill();

  } else if (type === 'ghost') {
    ctx.save(); ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#e0ddd8';
    ctx.beginPath();
    ctx.arc(cx,oy+12,14,Math.PI,0);
    ctx.lineTo(cx+14,oy+40);
    ctx.quadraticCurveTo(cx+8,oy+34,cx+4,oy+40);
    ctx.quadraticCurveTo(cx,oy+34,cx-4,oy+40);
    ctx.quadraticCurveTo(cx-8,oy+34,cx-14,oy+40);
    ctx.closePath(); ctx.fill(); ctx.restore();
    ctx.fillStyle = '#1a0a04';
    ctx.fillRect(cx-14,oy,5,18); ctx.fillRect(cx+9,oy,5,16);
    ctx.fillRect(cx-6,oy-2,4,10); ctx.fillRect(cx+2,oy-2,4,10);
    ctx.fillStyle = '#0d0d0d';
    ctx.beginPath(); ctx.ellipse(cx-5,oy+10,4,5,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx+5,oy+10,4,5,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(cx-4,oy+8,1.5,0,Math.PI*2); ctx.arc(cx+6,oy+8,1.5,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#0d0d0d';
    ctx.beginPath(); ctx.arc(cx,oy+16,4,0.2,Math.PI-0.2); ctx.fill();

  } else {
    // 도깨비 (기본)
    ctx.fillStyle = '#3a7030';
    ctx.fillRect(cx-10,oy+18,20,18);
    ctx.fillStyle = '#2a5020';
    ctx.fillRect(cx-9,oy+34,7,12); ctx.fillRect(cx+2,oy+34,7,12);
    ctx.fillStyle = '#3a7030';
    ctx.fillRect(cx-16,oy+18,7,14); ctx.fillRect(cx+9,oy+18,7,14);
    ctx.fillStyle = '#c41e3a';
    ctx.fillRect(cx-8,oy+2,4,10); ctx.fillRect(cx+4,oy+2,4,10);
    ctx.fillStyle = '#4a8040';
    ctx.beginPath(); ctx.arc(cx,oy+12,12,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath(); ctx.arc(cx-5,oy+10,4,0,Math.PI*2); ctx.arc(cx+5,oy+10,4,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#1a0a04';
    ctx.beginPath(); ctx.arc(cx-5,oy+10,2,0,Math.PI*2); ctx.arc(cx+5,oy+10,2,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.fillRect(cx-5,oy+18,3,4); ctx.fillRect(cx+2,oy+18,3,4);
    ctx.fillStyle = '#5c3010';
    ctx.fillRect(cx+14,oy+12,5,20);
    ctx.fillStyle = '#7a4010';
    ctx.fillRect(cx+12,oy+10,9,7);
  }
}
