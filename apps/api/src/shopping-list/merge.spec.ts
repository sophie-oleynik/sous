import { mergeKey, roundAmount, scaleLines } from './merge.js';

describe('shopping list merging', () => {
  it('scales amounts and leaves "to taste" lines alone', () => {
    const lines = [
      { name: 'Flour', amount: 100, unit: 'g' },
      { name: 'Salt', amount: null, unit: null },
    ];
    expect(scaleLines(lines, 1 / 3).map((line) => line.amount)).toEqual([33.333, null]);
  });

  it('never rounds an amount to zero', () => {
    expect(roundAmount(0.00001)).toBe(0.001);
  });

  it('matches names and units case-insensitively, but not amount with no amount', () => {
    const line = { name: 'Milk', amount: 1, unit: 'cup' };
    expect(mergeKey(line)).toBe(mergeKey({ name: ' milk', amount: 2, unit: 'CUP' }));
    expect(mergeKey(line)).not.toBe(mergeKey({ ...line, unit: 'ml' }));
    expect(mergeKey(line)).not.toBe(mergeKey({ ...line, amount: null }));
  });
});
