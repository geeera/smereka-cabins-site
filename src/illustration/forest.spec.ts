import { expect, it } from 'vitest';
import { forestPath, ridgePath } from './forest';

const forest = { width: 1_000, baseline: 300, amplitude: 40, seed: 2.5, trees: 60, treeHeight: [40, 90] as const };

it('draws the same forest for the same seed, so the two language versions match', () => {
  expect(forestPath(forest)).toBe(forestPath(forest));
});

it('produces valid path data', () => {
  expect(forestPath(forest) + ridgePath(forest, 500)).not.toMatch(/NaN|undefined|Infinity/);
});

it('keeps the clearing free of trees', () => {
  const roots = [...forestPath({ ...forest, clearing: [0.4, 0.6] }).matchAll(/M([\d.]+) /g)].map((match) => Number(match[1]));
  expect(roots.length).toBeGreaterThan(30);
  expect(roots.every((x) => x <= 400 || x >= 600)).toBe(true);
});
