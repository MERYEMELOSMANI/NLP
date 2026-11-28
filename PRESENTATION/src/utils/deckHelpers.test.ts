import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildTfidfTokens,
  clampSlideIndex,
  computeMatrixSummary,
  getChapterForSlide,
  getConfusionReading,
  getInitialSlideIndex,
  simulateDualCleaning,
} from './deckHelpers';
import { CONFUSION_MATRIX, SLIDES } from '../data/presentationData';

test('confusion matrix totals match 3,994 test samples and 89.73% accuracy', () => {
  const summary = computeMatrixSummary(CONFUSION_MATRIX);
  assert.equal(summary.total, 3994);
  assert.equal(summary.correct, 3584);
  assert.equal(summary.errors, 410);
  assert.equal(summary.accuracyPct, 89.73);
  assert.deepEqual(summary.rowTotals, [690, 207, 394, 1784, 919]);
});

test('getConfusionReading exposes bidirectional credit reporting & debt collection overlap', () => {
  const reading1 = getConfusionReading(2, 3);
  assert.equal(reading1.count, 53);
  assert.equal(reading1.isDiagonal, false);
  assert.match(reading1.interpretation, /Confusion croisée majeure/);

  const reading2 = getConfusionReading(1, 1);
  assert.equal(reading2.count, 141);
  assert.equal(reading2.rowTotal, 207);
  assert.equal(reading2.rowSharePct, 68.1);
});

test('simulateDualCleaning matches guide Regex example and word_count >= 5 gate', () => {
  const guideCase = simulateDualCleaning('in the last 6 months XXXX');
  assert.equal(guideCase.svmCleanedText, 'in the last months');
  assert.equal(guideCase.removedMasksCount, 1);
  assert.equal(guideCase.passesLengthGate, false);

  const emptyAfterMasks = simulateDualCleaning('XXXX XXXX 2023 !!');
  assert.equal(emptyAfterMasks.svmWordCount, 0);
  assert.equal(emptyAfterMasks.passesLengthGate, false);

  const wakefield = simulateDualCleaning(
    'Wakefield Associates keeps contacting me by SMS about a medical debt of $480. More than 45 days ago XXXX.'
  );
  assert.equal(wakefield.passesLengthGate, true);
  assert.ok(wakefield.preservedDetails.some((d) => d.includes('$480')));
  assert.ok(wakefield.preservedDetails.some((d) => d.includes('45 days')));

  const capitalOne = simulateDualCleaning(
    "Nine fraudulent accounts have been opened through Capital One under my name, my wife 's name or under our address in the last 6 months."
  );
  assert.equal(
    capitalOne.svmCleanedText,
    'nine fraudulent accounts have been opened through capital one under my name my wife s name or under our address in the last months'
  );
  assert.equal(capitalOne.passesLengthGate, true);
});

test('buildTfidfTokens extracts bigrams like credit card and debt collection', () => {
  const { unigrams, bigrams } = buildTfidfTokens('credit card fee sent debt collection');
  assert.ok(unigrams.includes('credit'));
  assert.ok(bigrams.includes('credit card'));
  assert.ok(bigrams.includes('debt collection'));
});

test('navigation helpers handle autostart, slide query param, and chapter lookup', () => {
  assert.equal(getInitialSlideIndex(''), 0);
  assert.equal(getInitialSlideIndex('?autostart=1'), 2);
  assert.equal(getInitialSlideIndex('?slide=10'), 9);
  assert.equal(clampSlideIndex(999, SLIDES.length), SLIDES.length - 1);
  assert.equal(clampSlideIndex(-4, SLIDES.length), 0);

  const ch = getChapterForSlide(9);
  assert.equal(ch?.id, 'models');
});
