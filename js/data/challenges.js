'use strict';

/* Python challenge data */
const CODING_CHALLENGES = {
  hello_print: {
    id: 'hello_print',
    title: '\uccab \ubc88\uc9f8 \uc8fc\ubb38, print',
    questId: 'hello_python',
    prompt: 'print("\uc548\ub155")\uc744 \uc2e4\ud589\ud558\uc138\uc694.',
    starterCode: 'print("\uc548\ub155")',
    expectedOutput: '\uc548\ub155',
    reward: { exp: 30, gold: 50, itemId: 'ancient_scroll' },
    hint: 'print() \uad04\ud638 \uc548\uc5d0 \ub530\uc634\ud45c\ub85c \uac10\uc2fc \uae00\uc790\ub97c \ub123\uc73c\uba74 \ud654\uba74\uc5d0 \ucd9c\ub825\ub429\ub2c8\ub2e4.',
    validate({ stdout }) {
      return stdout.trim().split(/\r?\n/).some(line => line.trim() === this.expectedOutput);
    },
  },
};

function getChallengeForQuest(questId) {
  return Object.values(CODING_CHALLENGES).find(ch => ch.questId === questId) || null;
}

function getActiveCodingChallenge() {
  if (typeof QUESTS === 'undefined') return null;
  const activeQuest = Object.keys(QUESTS).find(id => QUESTS[id]?.active && !QUESTS[id]?.completed);
  return activeQuest ? getChallengeForQuest(activeQuest) : null;
}
