/**
 * Computes normalized percentages rounded to 1 decimal place (summing exactly to 100.0%)
 * using the Largest Remainder Method.
 */
export function computeNormalizedPercentages(values: number[]): number[] {
  if (values.length === 0) return [];
  const total = values.reduce((acc, v) => acc + Math.max(0, v), 0);
  if (total === 0) return values.map(() => 0);

  const targetTenths = 1000; // 100.0% = 1000 tenths
  const base: number[] = [];
  const remainders: Array<{ idx: number; rem: number }> = [];
  let sumBase = 0;

  for (let idx = 0; idx < values.length; idx++) {
    const val = Math.max(0, values[idx]);
    const exact = (val * targetTenths) / total;
    const floored = Math.floor(exact);
    base.push(floored);
    sumBase += floored;
    remainders.push({ idx, rem: exact - floored });
  }

  let remaining = targetTenths - sumBase;
  remainders.sort((a, b) => b.rem - a.rem || a.idx - b.idx);

  for (const item of remainders) {
    if (remaining <= 0) break;
    base[item.idx] += 1;
    remaining -= 1;
  }

  return base.map((tenths) => tenths / 10);
}
