type Random = () => number;

const round = (value: number): number => Math.round(value * 10) / 10;

export function createRandom(seed: number): Random {
  let state = seed;
  return () => {
    state = (state * 48_271) % 2_147_483_647;
    return state / 2_147_483_647;
  };
}

/** One spruce as a closed path, with its root at (x, y). */
export function sprucePath(random: Random, x: number, y: number, height: number): string {
  const tiers = Math.max(4, Math.round(height / 16));
  const left: string[] = [];
  const right: string[] = [];
  for (let tier = 1; tier <= tiers; tier += 1) {
    const share = tier / tiers;
    const top = y - height * (1 - share * 0.94);
    const reach = height * 0.2 * share ** 0.85;
    right.push(`L${round(x + reach * (0.85 + random() * 0.35))} ${round(top)}L${round(x + reach * 0.45)} ${round(top - height * 0.012)}`);
    left.unshift(`L${round(x - reach * 0.45)} ${round(top - height * 0.012)}L${round(x - reach * (0.85 + random() * 0.35))} ${round(top)}`);
  }
  return `M${round(x)} ${round(y - height)}${right.join('')}L${round(x + height * 0.02)} ${round(y)}L${round(x - height * 0.02)} ${round(y)}${left.join('')}Z`;
}

interface Ridge {
  readonly width: number;
  readonly baseline: number;
  readonly amplitude: number;
  readonly seed: number;
}

/** Height of the ground at x: three sine waves with phases that depend on the seed. */
export function ridgeHeight({ width, baseline, amplitude, seed }: Ridge, x: number): number {
  const t = (x / width) * Math.PI * 2;
  return baseline - amplitude * (0.55 * Math.sin(t * 0.9 + seed) + 0.3 * Math.sin(t * 2.3 + seed * 2.1) + 0.15 * Math.sin(t * 5.1 + seed * 3.7));
}

export function ridgePath(ridge: Ridge, bottom: number): string {
  const points: string[] = [];
  for (let x = 0; x <= ridge.width; x += 20) points.push(`${x} ${round(ridgeHeight(ridge, x))}`);
  return `M0 ${bottom}L${points.join('L')}L${ridge.width} ${bottom}Z`;
}

export interface Forest extends Ridge {
  readonly trees: number;
  readonly treeHeight: readonly [min: number, max: number];
  /** Part of the width that stays clear, as fractions. */
  readonly clearing?: readonly [from: number, to: number];
}

export function forestPath(forest: Forest): string {
  const random = createRandom(Math.round(forest.seed * 1_000));
  const [min, max] = forest.treeHeight;
  const paths: string[] = [];
  for (let index = 0; index < forest.trees; index += 1) {
    const x = ((index + random()) / forest.trees) * forest.width;
    const height = min + (max - min) * random() ** 1.4;
    const share = x / forest.width;
    if (forest.clearing && share > forest.clearing[0] && share < forest.clearing[1]) continue;
    paths.push(sprucePath(random, x, ridgeHeight(forest, x) + 6, height));
  }
  return paths.join('');
}
