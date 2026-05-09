'use strict';

/* ════════════════════════════════════════════════════════════
   아이템 데이터 — 인벤토리, 장비 슬롯, 드랍 테이블
════════════════════════════════════════════════════════════ */

/* ── 복식 슬롯 정의 ─────────────────────────────── */
const EQUIP_SLOT_DEFS = [
  { id:'head',    label:'갓' },
  { id:'body',    label:'저고리' },
  { id:'weapon',  label:'무기' },
  { id:'offhand', label:'보조' },
  { id:'hands',   label:'장갑' },
  { id:'feet',    label:'신발' },
  { id:'ring',    label:'반지' },
];
const EQUIPMENT = Object.fromEntries(EQUIP_SLOT_DEFS.map(s => [s.id, null]));

/* ── 인벤토리 ────────────────────────────────────── */
const INVENTORY = [];

/* ── 과업 보상 물품 ─────────────────────────────── */
const EXPLORE_FOREST_REWARD = {
  id:          'steel_sword',
  name:        '강철 검',
  icon:        '🗡',
  desc:        '숙련된 장인이 만든 강철 검.\n전투에서 큰 위력을 발휘한다.',
  rarity:      '희귀',
  rarityColor: '#c41e3a',
  equipSlot:   'weapon',
  stats:       { atk:12, def:2, wis:0 },
};

const LIBRARIAN_REWARD = {
  id:          'ancient_scroll',
  name:        '고서 (古書)',
  icon:        '📜',
  desc:        '서리에게 하사받은 오래된 고서.\n읽을수록 학식이 깊어진다 하였다.',
  rarity:      '희귀',
  rarityColor: '#d4af37',
  equipSlot:   'offhand',
  stats:       { atk:0, def:0, wis:5 },
};

/* ── 드랍 아이템 테이블 ──────────────────────────── */
const LOOT_TABLE = [
  {
    id:'dokkaebi_club', name:'도깨비 방망이', icon:'🪄',
    desc:'도깨비에게서 빼앗은 방망이.\n마력이 깃들어 있어 공격력이 강하다.',
    rarity:'희귀', rarityColor:'#c41e3a',
    equipSlot:'weapon', stats:{atk:8,def:1,wis:2}, dropRate:0.35, price:100,
  },
  {
    id:'tiger_pelt', name:'호랑이 모피', icon:'🐯',
    desc:'산의 호랑이에게서 얻은 모피.\n입으면 방어력이 크게 오른다.',
    rarity:'고귀', rarityColor:'#d4af37',
    equipSlot:'body', stats:{atk:2,def:10,wis:0}, dropRate:0.25, price:150,
  },
  {
    id:'ghost_veil', name:'귀신 천', icon:'👻',
    desc:'귀신에게서 얻은 신비한 천.\n내공과 지혜를 크게 높여준다.',
    rarity:'고귀', rarityColor:'#7b5cf6',
    equipSlot:'head', stats:{atk:0,def:3,wis:8}, dropRate:0.25, price:150,
  },
  {
    id:'jade_ring', name:'비취 반지', icon:'💍',
    desc:'산속에서 발견한 비취 반지.\n모든 능력치가 소폭 오른다.',
    rarity:'일반', rarityColor:'#a3e080',
    equipSlot:'ring', stats:{atk:2,def:2,wis:2}, dropRate:0.5, price:50,
  },
  {
    id:'iron_shoes', name:'철제 신발', icon:'🥾',
    desc:'산길을 걷기 좋게 만든 철제 신발.\n방어력이 오른다.',
    rarity:'일반', rarityColor:'#94a3b8',
    equipSlot:'feet', stats:{atk:0,def:5,wis:0}, dropRate:0.45, price:50,
  },
  {
    id:'leather_gloves', name:'가죽 장갑', icon:'🧤',
    desc:'단단한 가죽으로 만든 장갑.\n공격력이 소폭 오른다.',
    rarity:'일반', rarityColor:'#94a3b8',
    equipSlot:'hands', stats:{atk:3,def:2,wis:0}, dropRate:0.45, price:50,
  },
  {
    id:'tiger_claw', name:'호랑이 발톱', icon:'🐾',
    desc:'날카로운 호랑이 발톱으로 만든 무기.\n공격력이 매우 높다.',
    rarity:'고귀', rarityColor:'#d4af37',
    equipSlot:'weapon', stats:{atk:14,def:0,wis:1}, dropRate:0.15, price:200,
  },
  {
    id:'bamboo_hat', name:'죽제 갓', icon:'🎩',
    desc:'대나무로 엮어 만든 갓.\n무게가 가볍고 방어력이 있다.',
    rarity:'일반', rarityColor:'#a3e080',
    equipSlot:'head', stats:{atk:0,def:4,wis:2}, dropRate:0.4, price:60,
  },
  {
    id:'spirit_orb', name:'정령 구슬', icon:'🔮',
    desc:'숲 속 정령이 깃든 구슬.\n내공이 크게 증가한다.',
    rarity:'희귀', rarityColor:'#7b5cf6',
    equipSlot:'offhand', stats:{atk:2,def:2,wis:10}, dropRate:0.18, price:160,
  },
  {
    id:'straw_shoes', name:'짚신', icon:'👡',
    desc:'흔한 짚신이지만 잘 만들어져 있다.',
    rarity:'일반', rarityColor:'#94a3b8',
    equipSlot:'feet', stats:{atk:0,def:2,wis:1}, dropRate:0.5, price:30,
  },
];

/* ── 심산유곡 드랍 테이블 (T2) ───────────────────── */
const FOREST_LOOT_TABLE = [
  {
    id:'bandit_sword', name:'도적 검', icon:'⚔',
    desc:'산적에게서 빼앗은 날카로운 검.\n강력한 공격력을 지녔다.',
    rarity:'희귀', rarityColor:'#c41e3a',
    equipSlot:'weapon', stats:{atk:10,def:2,wis:0}, dropRate:0.30, price:120,
  },
  {
    id:'viper_fang', name:'독사 이빨', icon:'🐍',
    desc:'독사에게서 얻은 독니.\n지혜와 공격력을 높여준다.',
    rarity:'고귀', rarityColor:'#7b5cf6',
    equipSlot:'offhand', stats:{atk:4,def:0,wis:6}, dropRate:0.25, price:130,
  },
  {
    id:'boar_hide', name:'멧돼지 가죽', icon:'🦬',
    desc:'거대 멧돼지의 두꺼운 가죽.\n방어력이 크게 오른다.',
    rarity:'고귀', rarityColor:'#d4af37',
    equipSlot:'body', stats:{atk:0,def:14,wis:0}, dropRate:0.20, price:180,
  },
  {
    id:'jade_ring', name:'비취 반지', icon:'💍',
    desc:'산속에서 발견한 비취 반지.\n모든 능력치가 소폭 오른다.',
    rarity:'일반', rarityColor:'#a3e080',
    equipSlot:'ring', stats:{atk:2,def:2,wis:2}, dropRate:0.4, price:50,
  },
  {
    id:'mountain_spirit_robe', name:'산신 도복', icon:'🥋',
    desc:'산신 할머니의 도복.\n모든 능력치가 크게 오른다.',
    rarity:'고귀', rarityColor:'#d4af37',
    equipSlot:'body', stats:{atk:5,def:12,wis:5}, dropRate:0.10, price:250,
  },
  {
    id:'wolf_pelt', name:'늑대 모피', icon:'🐺',
    desc:'심산의 늑대에게서 얻은 모피.\n방어력과 공격력이 오른다.',
    rarity:'희귀', rarityColor:'#c41e3a',
    equipSlot:'body', stats:{atk:4,def:10,wis:0}, dropRate:0.20, price:160,
  },
];

/* ── 상점 물품 ────────────────────────────────────── */
const SHOP_ITEMS = [
  {
    price: 80,
    item: {
      id:'bamboo_staff', name:'대나무 봉', icon:'🎋',
      desc:'대나무로 만든 가벼운 봉.\n다루기 쉽고 빠르다.',
      rarity:'일반', rarityColor:'#a3e080',
      equipSlot:'weapon', stats:{atk:4,def:1,wis:1}, price:80,
    },
  },
  {
    price: 150,
    item: {
      id:'silk_robe', name:'명주 도포', icon:'🥻',
      desc:'고운 명주로 짠 도포.\n방어력과 학식이 오른다.',
      rarity:'희귀', rarityColor:'#c41e3a',
      equipSlot:'body', stats:{atk:0,def:6,wis:3}, price:150,
    },
  },
  {
    price: 60,
    item: {
      id:'talisman', name:'호신 부적', icon:'🔮',
      desc:'기운이 깃든 부적.\n모든 능력치가 소폭 오른다.',
      rarity:'일반', rarityColor:'#a3e080',
      equipSlot:'ring', stats:{atk:1,def:1,wis:3}, price:60,
    },
  },
  {
    price: 200,
    item: {
      id:'iron_gauntlet', name:'철제 건틀릿', icon:'🥊',
      desc:'철로 만든 단단한 건틀릿.\n공격력과 방어력이 오른다.',
      rarity:'희귀', rarityColor:'#c41e3a',
      equipSlot:'hands', stats:{atk:5,def:4,wis:0}, price:200,
    },
  },
  {
    price: 120,
    item: {
      id:'golden_hat', name:'황금 갓', icon:'👒',
      desc:'금실로 장식된 품격 있는 갓.\n방어력과 학식이 모두 오른다.',
      rarity:'희귀', rarityColor:'#d4af37',
      equipSlot:'head', stats:{atk:0,def:5,wis:5}, price:120,
    },
  },
  {
    price: 180,
    item: {
      id:'deer_coat', name:'사슴 가죽 저고리', icon:'🦌',
      desc:'사슴 가죽으로 만든 튼튼한 저고리.\n방어력이 크게 오른다.',
      rarity:'희귀', rarityColor:'#c41e3a',
      equipSlot:'body', stats:{atk:0,def:9,wis:1}, price:180,
    },
  },
  {
    price: 90,
    item: {
      id:'jade_bracelet', name:'옥 팔찌', icon:'💚',
      desc:'비취 옥으로 만든 팔찌.\n내공(MP)이 증가한다.',
      rarity:'일반', rarityColor:'#a3e080',
      equipSlot:'ring', stats:{atk:1,def:1,wis:5}, price:90,
    },
  },
  {
    price: 250,
    item: {
      id:'iron_sword', name:'철제 장검', icon:'🗡',
      desc:'달인 장인이 제작한 철제 장검.\n공격력이 매우 높다.',
      rarity:'희귀', rarityColor:'#c41e3a',
      equipSlot:'weapon', stats:{atk:15,def:3,wis:0}, price:250,
    },
  },
];
