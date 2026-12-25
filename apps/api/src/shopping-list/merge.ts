export interface Line {
  name: string;
  amount: number | null;
  unit: string | null;
}

const MAX_AMOUNT = 9_999_999;

/** Matches the column's 3 decimals, without ever rounding a real amount down to zero. */
export const roundAmount = (value: number) =>
  Math.min(MAX_AMOUNT, Math.max(0.001, Math.round(value * 1000) / 1000));

export const scaleLines = (lines: Line[], factor: number): Line[] =>
  lines.map((line) => ({
    ...line,
    amount: line.amount === null ? null : roundAmount(line.amount * factor),
  }));

/**
 * Lines are "the same thing to buy" when name and unit match, ignoring case. A line with an
 * amount is never merged with one without, because "some salt" plus "5 g salt" has no sum.
 */
export const mergeKey = (line: Line) =>
  JSON.stringify([
    line.name.trim().toLowerCase(),
    (line.unit ?? '').trim().toLowerCase(),
    line.amount === null,
  ]);
