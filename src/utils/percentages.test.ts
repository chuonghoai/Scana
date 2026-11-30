import { describe, expect, it } from "vitest";
import { computeNormalizedPercentages } from "@/utils/percentages";

describe("computeNormalizedPercentages", () => {
  it("normalizes arbitrary counts to sum to exactly 100.0%", () => {
    const pcts = computeNormalizedPercentages([1, 1, 1]);
    expect(pcts).toEqual([33.4, 33.3, 33.3]);
    const total = Math.round(pcts.reduce((s, v) => s + v, 0) * 10) / 10;
    expect(total).toBe(100);
  });

  it("handles zero totals and single-item arrays cleanly", () => {
    expect(computeNormalizedPercentages([0, 0])).toEqual([0, 0]);
    expect(computeNormalizedPercentages([250])).toEqual([100]);
  });
});
