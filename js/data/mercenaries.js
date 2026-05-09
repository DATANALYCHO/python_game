'use strict';

/* ════════════════════════════════════════════════════════════
   용병 데이터 & 상태
════════════════════════════════════════════════════════════ */

const MERCENARY_DEFS = [
  {
    id:        'swordsman',
    name:      '검사 출신 홍길동',
    icon:      '⚔',
    desc:      '날카로운 검술과 강인한 체력을 지닌 용병.\n근거리 공격이 특기이며 든든한 방패가 된다.',
    hireCost:  150,
    stats:     { hp:120, maxHp:120, atk:15, def:10, speed:55 },
    atkRange:  70,
    atkCooldown: 1400,
    color:     0xff8888,
    texKey:    'dokkaebi',
    skills:    ['slash','shield_bash'],
    shirt:     '#8b2020',
    hair:      '#1a0808',
  },
  {
    id:        'archer',
    name:      '산포수 이막동',
    icon:      '🏹',
    desc:      '먼 거리에서도 정확히 적을 맞추는 명사수.\n원거리 공격으로 적을 견제한다.',
    hireCost:  200,
    stats:     { hp:80, maxHp:80, atk:18, def:5, speed:60 },
    atkRange:  160,
    atkCooldown: 1800,
    color:     0x88ff88,
    texKey:    'ghost',
    skills:    ['arrow_shot','triple_shot'],
    shirt:     '#1a5c20',
    hair:      '#0a1a08',
  },
  {
    id:        'shaman',
    name:      '도사 김봉술',
    icon:      '🔮',
    desc:      '신령의 힘을 빌려 싸우는 도사.\n공격과 함께 아군을 치유하는 능력을 지녔다.',
    hireCost:  250,
    stats:     { hp:70, maxHp:70, atk:12, def:6, speed:50 },
    atkRange:  120,
    atkCooldown: 2000,
    color:     0xaa88ff,
    texKey:    'tiger',
    skills:    ['spirit_bolt','heal'],
    shirt:     '#2d1a7b',
    hair:      '#0d0820',
  },
];

const MERC_SKILL_DEFS = {
  slash:       { name:'참격', icon:'⚔', desc:'강력한 한 번의 베기', dmgMult:1.8, cooldown:4000, mpCost:0 },
  shield_bash: { name:'방패 강타', icon:'🛡', desc:'방패로 강하게 치기', dmgMult:1.2, cooldown:6000, mpCost:0, stun:true },
  arrow_shot:  { name:'집중 사격', icon:'🏹', desc:'정확한 사격', dmgMult:2.0, cooldown:5000, mpCost:0 },
  triple_shot: { name:'삼연시', icon:'🎯', desc:'세 발의 연속 사격', dmgMult:0.8, cooldown:6000, mpCost:0, count:3 },
  spirit_bolt: { name:'정령탄', icon:'🔮', desc:'정령의 힘으로 공격', dmgMult:1.6, cooldown:4500, mpCost:0, aoe:true },
  heal:        { name:'치유술', icon:'💚', desc:'아군의 HP를 회복', dmgMult:0, cooldown:10000, mpCost:0, healAmt:30 },
};

/* 현재 고용 상태 */
let HIRED_MERCENARY = null; /* { defId, name, hp, maxHp, level, exp, expNext, equipment, skillCooldowns } */

function hireMercenary(defId) {
  const def = MERCENARY_DEFS.find(d => d.id === defId);
  if (!def) return false;
  if (PLAYER_STATS.gold < def.hireCost) {
    addMsg('관아', `⚠ 냥이 부족합니다! (필요: ${def.hireCost}냥)`, 'system');
    return false;
  }
  PLAYER_STATS.gold -= def.hireCost;
  HIRED_MERCENARY = {
    defId,
    name:   def.name,
    hp:     def.stats.hp,
    maxHp:  def.stats.maxHp,
    level:  1,
    exp:    0,
    expNext:100,
    equipment: { weapon: null, body: null },
    skillCooldowns: Object.fromEntries(def.skills.map(s => [s, 0])),
  };
  updatePlayerHUD();
  addMsg('관아', `🤝 ${def.name}을(를) 고용했습니다! (+${def.hireCost}냥 지출)`, 'system');
  return true;
}

function fireMercenary() {
  if (!HIRED_MERCENARY) return;
  addMsg('관아', `👋 ${HIRED_MERCENARY.name}을(를) 해고했습니다.`, 'system');
  HIRED_MERCENARY = null;
  updatePlayerHUD();
}

function getMercDef() {
  if (!HIRED_MERCENARY) return null;
  return MERCENARY_DEFS.find(d => d.id === HIRED_MERCENARY.defId) || null;
}

function getMercEffectiveAtk() {
  if (!HIRED_MERCENARY) return 0;
  const def = getMercDef();
  let bonus = 0;
  const weap = HIRED_MERCENARY.equipment?.weapon;
  if (weap) bonus += (weap.stats?.atk || 0);
  return def.stats.atk + bonus + (HIRED_MERCENARY.level - 1) * 2;
}

function getMercEffectiveDef() {
  if (!HIRED_MERCENARY) return 0;
  const def = getMercDef();
  let bonus = 0;
  const armor = HIRED_MERCENARY.equipment?.body;
  if (armor) bonus += (armor.stats?.def || 0);
  return def.stats.def + bonus + (HIRED_MERCENARY.level - 1);
}
