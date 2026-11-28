import test from 'node:test';
import assert from 'node:assert/strict';
import {
  cleanComplaintText,
  extractUnigramsAndBigrams,
  classifyBankingComplaint,
  computeAttentionWeights,
  getConfusionCellMetrics,
  getAllClassPerformance,
  CONFUSION_MATRIX,
  CORPUS_PRODUCTS,
} from './nlpEngine.ts';

test('cleanComplaintText removes XXXX masks, punctuation, lowercases, and counts words', () => {
  const sample = 'On XX/XX/2023, XXXX Bank charged $400.00!!';
  const res = cleanComplaintText(sample);
  assert.equal(res.cleaned, 'on bank charged');
  assert.equal(res.wordCount, 3);
  assert.equal(res.kept, false);
  assert.equal(res.maskedCount, 3);
});

test('cleanComplaintText keeps complaints with >= 5 words after cleaning', () => {
  const sample = 'XXXX Bank charged me $40.00 on XX/XX/2023 for a late payment!';
  const res = cleanComplaintText(sample);
  assert.equal(res.cleaned, 'bank charged me on for a late payment');
  assert.equal(res.wordCount, 8);
  assert.equal(res.kept, true);
});

test('extractUnigramsAndBigrams preserves adjacent bigrams accurately', () => {
  const res = extractUnigramsAndBigrams('credit card payment');
  assert.deepEqual(res.unigrams, ['credit', 'card', 'payment']);
  assert.deepEqual(res.bigrams, ['credit card', 'card payment']);
});

test('classifyBankingComplaint routes ATM cash withdrawal to Checking or savings account', () => {
  const res = classifyBankingComplaint(
    'The ATM debited my account, but I never received the cash.'
  );
  assert.equal(res.predictedDepartment, 'Checking or savings account');
  assert.ok(res.confidence > 0.5);
});

test('classifyBankingComplaint routes mortgage escrow complaint to Mortgage', () => {
  const res = classifyBankingComplaint(
    'My mortgage servicer increased my monthly escrow payment by $400 and applied payments to suspense.'
  );
  assert.equal(res.predictedDepartment, 'Mortgage');
});

test('computeAttentionWeights returns normalized weights summing to 1', () => {
  const att = computeAttentionWeights(0);
  const sum = att.weights.reduce((acc, w) => acc + w.weight, 0);
  assert.ok(Math.abs(sum - 1) < 1e-9);
  assert.equal(att.queryToken, 'credit');
  assert.ok(att.weights[0].weight > att.weights[2].weight);
});

test('corpus counts and confusion matrix match exact notebook numbers', () => {
  const fullSum = CORPUS_PRODUCTS.reduce((acc, p) => acc + p.full, 0);
  const sampleSum = CORPUS_PRODUCTS.reduce((acc, p) => acc + p.sample, 0);
  assert.equal(fullSum, 486416);
  assert.equal(sampleSum, 20000);

  assert.equal(CONFUSION_MATRIX[0][0], 644);
  assert.equal(CONFUSION_MATRIX[1][1], 141);
  assert.equal(CONFUSION_MATRIX[2][2], 314);
  assert.equal(CONFUSION_MATRIX[3][3], 1623);
  assert.equal(CONFUSION_MATRIX[4][4], 862);

  const classes = getAllClassPerformance();
  assert.deepEqual(
    classes.map((c) => c.support),
    [690, 207, 394, 1784, 919]
  );
  const totalTest = classes.reduce((acc, c) => acc + c.support, 0);
  const totalTp = classes.reduce((acc, c) => acc + c.truePositives, 0);
  assert.equal(totalTest, 3994);
  assert.equal(totalTp, 3584);

  const cardDiag = getConfusionCellMetrics(1, 1);
  assert.equal(cardDiag.count, 141);
  assert.equal(cardDiag.rowTotal, 207);
  assert.equal(cardDiag.diagnosticBadge, 'F1 = 0,69 (141 / 207)');

  const overlap = getConfusionCellMetrics(2, 3);
  assert.equal(overlap.count, 53);
  assert.equal(overlap.isCorrect, false);
  assert.equal(classes[4].f1Reported, 0.94);
});
