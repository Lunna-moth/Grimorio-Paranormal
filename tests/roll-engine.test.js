// Testes unitários simples do motor de rolagem (Node.js, sem dependências externas).
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '..');
const context = {
  console,
  Math,
  document: { querySelector: () => null, querySelectorAll: () => [] },
  window: { CRIS: {} }
};
vm.createContext(context);
for (const file of ['attributes.js', 'dice.js', 'conditions.js', 'modifiers.js', 'roll.js']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'scripts/content', file), 'utf8'), context, { filename: file });
}

const CRIS = context.window.CRIS;
let baseAttr = 3;
let bonuses = { treino: 0, outros: 0 };
let dice = [4, 17, 9, 2, 13, 6, 20, 1, 11, 8];
let diceIndex = 0;
CRIS.getSkillAttributeName = () => 'AGI';
CRIS.getAttributeBtn = () => null;
CRIS.getAttributeValue = () => baseAttr;
CRIS.getSkillModifiers = () => ({ ...bonuses });
CRIS.drawBox = () => {};
CRIS.log = () => {};
CRIS.rollDie = () => dice[diceIndex++ % dice.length];

function run({ attr = 3, penaltyConditions = {}, treino = 0, outros = 0, expectedCount, expectedKeepLowest, expectedTotal }) {
  baseAttr = attr;
  bonuses = { treino, outros };
  diceIndex = 0;
  const result = CRIS.calculateRoll('Acrobacia', null, null, penaltyConditions);
  assert.equal(result.numDados, expectedCount);
  assert.equal(result.keepLowest, expectedKeepLowest);
  assert.equal(result.total, expectedTotal);
  assert.equal(CRIS.getAttributeValue('AGI'), attr, 'o atributo base não deve ser alterado');
  return result;
}

// Sem penalidade: 3d20, mantém 17.
run({ expectedCount: 3, expectedKeepLowest: false, expectedTotal: 17 });
// Bônus são aplicados depois da seleção do dado.
run({ treino: 5, expectedCount: 3, expectedKeepLowest: false, expectedTotal: 22 });
run({ outros: 7, expectedCount: 3, expectedKeepLowest: false, expectedTotal: 24 });
run({ treino: 5, outros: 7, expectedCount: 3, expectedKeepLowest: false, expectedTotal: 29 });
// Abalado reduz um dado, sem modificar o atributo da ficha.
run({ penaltyConditions: { abalado: true }, expectedCount: 2, expectedKeepLowest: false, expectedTotal: 17 });
run({ penaltyConditions: { abalado: true }, treino: 5, expectedCount: 2, expectedKeepLowest: false, expectedTotal: 22 });
run({ penaltyConditions: { abalado: true }, treino: 5, outros: 7, expectedCount: 2, expectedKeepLowest: false, expectedTotal: 29 });
// Atributo efetivo negativo: abs(-1) + 2 = 3 dados, mantém o menor.
run({ attr: 1, penaltyConditions: { apavorado: true }, expectedCount: 3, expectedKeepLowest: true, expectedTotal: 4 });
run({ attr: 1, penaltyConditions: { apavorado: true }, treino: 5, expectedCount: 3, expectedKeepLowest: true, expectedTotal: 9 });
run({ attr: 1, penaltyConditions: { apavorado: true }, outros: 7, expectedCount: 3, expectedKeepLowest: true, expectedTotal: 11 });
run({ attr: 1, penaltyConditions: { apavorado: true }, treino: 5, outros: 7, expectedCount: 3, expectedKeepLowest: true, expectedTotal: 16 });
// Atributo efetivo exatamente zero também mantém o menor em 2d20.
run({ attr: 2, penaltyConditions: { abalado: true, fatigado: true }, expectedCount: 2, expectedKeepLowest: true, expectedTotal: 4 });

console.log('12 testes do motor de rolagem passaram.');
