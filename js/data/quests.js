'use strict';

/* Quest data */
const QUESTS = {
  hello_python:   { active: false, completed: false },
  kill_dokkaebi:  { active: false, completed: false, count: 0 },
  explore_forest: { active: false, completed: false },
  kill_tigers:    { active: false, completed: false, count: 0 },
};
const QUEST = QUESTS.hello_python;

const QUEST_DEFS = [
  {
    id: 'hello_python',
    title: '\ub450\ub8e8\ub9c8\ub9ac\uc5d0 "\uc548\ub155" \uc801\uae30',
    giver: '\uc11c\ub9ac',
    giverNpcId: 'librarian',
    objective: 'print("\uc548\ub155") \uc2e4\ud589\ud558\uae30',
    desc: '\ud30c\uc774\uc36c \uc11c\ucc45\uc5d0\uc11c print("\uc548\ub155")\uc744 \uc2e4\ud589\ud558\uc138\uc694.',
    reward: '\uacbd\ud5d8\uce58 30, 50\ub0e5, \uace0\uc11c (\u53e4\u66f8)',
    rewards: { exp: 30, gold: 50, itemId: 'ancient_scroll' },
    codingChallengeId: 'hello_print',
    chainId: 'main', order: 1,
  },
  {
    id: 'kill_dokkaebi',
    title: '\ub3c4\uae68\ube44\ub97c \ubb3c\ub9ac\uccd0\ub77c',
    giver: '\ud6c8\uc7a5\ub2d8',
    giverNpcId: 'teacher',
    objective: '\ub3c4\uae68\ube44 3\ub9c8\ub9ac \ucc98\uce58',
    desc: '\uc0ac\ub0e5\ud130\uc5d0\uc11c \ub3c4\uae68\ube44 3\ub9c8\ub9ac\ub97c \ucc98\uce58\ud558\uc2dc\uc624.',
    reward: '300\ub0e5',
    rewards: { gold: 300 },
    prereq: 'hello_python',
    requiredQuestIds: ['hello_python'],
    chainId: 'main', order: 2,
    killTarget: { type: 'dokkaebi', count: 3 },
  },
  {
    id: 'explore_forest',
    title: '\uc2ec\uc0b0\uc720\uace1\uc744 \ud0d0\ud5d8\ud558\ub77c',
    giver: '\ud6c8\uc7a5\ub2d8',
    giverNpcId: 'teacher',
    objective: '\uc2ec\uc0b0\uc720\uace1\uc5d0 \uc785\uc7a5\ud558\uae30',
    desc: '\uc11c\ub2f9 \ub3d9\ucabd\uc758 \uc2ec\uc0b0\uc720\uace1 \ud3ec\ud0c8\ub85c \ub4e4\uc5b4\uac00\uc2dc\uc624.',
    reward: '\uac15\ucca0 \uac80',
    rewards: { itemId: 'steel_sword' },
    prereq: 'kill_dokkaebi',
    requiredQuestIds: ['kill_dokkaebi'],
    unlockScene: 'Forest',
    chainId: 'main', order: 3,
  },
  {
    id: 'kill_tigers',
    title: '\uc0b0\uc2e0\ub839\uc758 \uc2dc\ud5d8',
    giver: '\ubcc4\uac10',
    giverNpcId: 'guide',
    objective: '\ud638\ub791\uc774 5\ub9c8\ub9ac \ucc98\uce58',
    desc: '\uc0ac\ub0e5\ud130\uc5d0\uc11c \ud638\ub791\uc774 5\ub9c8\ub9ac\ub97c \ucc98\uce58\ud558\uc2dc\uc624.',
    reward: '500\ub0e5',
    rewards: { gold: 500 },
    chainId: 'side', order: 1,
    killTarget: { type: 'tiger', count: 5 },
  },
];
