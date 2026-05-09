'use strict';
const SKILL_DEFS = [
  {
    id: 'print_attack', name: 'print() 공격', icon: '💬', hotkey: '1',
    mpCost: 10, cooldown: 800, type: 'melee',
    desc: '가장 가까운 적에게 (공+1d6) 피해. 피해량을 화면에 출력. 쿨 0.8초.',
    color: 0x6ee7b7,
  },
  {
    id: 'for_loop', name: 'for 반복타격', icon: '🔄', hotkey: '2',
    mpCost: 20, cooldown: 2500, type: 'melee_triple',
    desc: 'for 루프처럼 연속 3회 타격. 각 (공+1d4) 피해. 쿨 2.5초.',
    color: 0xf59e0b,
  },
  {
    id: 'def_stance', name: 'def() 수련', icon: '🛡', hotkey: '3',
    mpCost: 15, cooldown: 8000, type: 'buff', buffDef: 20, buffDur: 5000,
    desc: '함수를 정의하듯 체계를 갖추어 5초간 방어력 +20. 쿨 8초.',
    color: 0x60a5fa,
  },
  {
    id: 'import_magic', name: 'import 소환', icon: '📦', hotkey: '4',
    mpCost: 30, cooldown: 5000, type: 'aoe', range: 110,
    desc: '라이브러리를 소환하여 범위 내 적 전체에 (공×2+1d8) 피해. 쿨 5초.',
    color: 0xa78bfa,
  },
];
