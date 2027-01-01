type Point = readonly [x: number, y: number, z: number];

interface CabinSize {
  /** Half of the width at the ground. */
  readonly half: number;
  readonly height: number;
  readonly length: number;
  readonly frames: number;
}

const SCALE = 42;
const ORIGIN = { x: 190, y: 400 } as const;
const BOARDS = 12;

/** Oblique projection: depth runs to the right and slightly up. */
const project = ([x, y, z]: Point): string =>
  `${Math.round((ORIGIN.x + (x + z * 0.72) * SCALE) * 10) / 10} ${Math.round((ORIGIN.y - (y + z * 0.2) * SCALE) * 10) / 10}`;

const polygon = (fill: string, ...points: readonly Point[]): string =>
  `<path fill="${fill}" d="M${points.map(project).join('L')}Z"/>`;

/** Wraps a group that flies in when the scroll progress passes `start`. */
const piece = (start: number, from: readonly [x: number, y: number], content: string): string =>
  `<g class="piece" style="--start:${Math.round(start * 1_000) / 1_000};--x:${from[0]}px;--y:${from[1]}px">${content}</g>`;

function frame({ half, height }: CabinSize, z: number, color: string): string {
  const beam = 0.26;
  return [
    polygon(color, [-half, 0, z], [0, height, z], [0, height - beam * 2.2, z], [-half + beam * 1.5, 0, z]),
    polygon('#a8642f', [half, 0, z], [0, height, z], [0, height - beam * 2.2, z], [half - beam * 1.5, 0, z]),
    polygon('#8f5226', [-half * 0.56, height * 0.42, z], [half * 0.56, height * 0.42, z], [half * 0.51, height * 0.47, z], [-half * 0.51, height * 0.47, z]),
  ].join('');
}

function roof({ half, height, length }: CabinSize, from: number, to: number): string {
  const eave = 0.35;
  const at = (share: number, z: number): Point => [half * (1 - share) + 0.12, height * share + 0.06, z];
  return Array.from({ length: BOARDS }, (_, index) => {
    const low = index / BOARDS;
    const high = (index + 1.06) / BOARDS;
    const board = polygon(index % 2 ? '#1c5750' : '#226860', at(low, -eave), at(low, length + eave), at(Math.min(1, high), length + eave), at(Math.min(1, high), -eave));
    return piece(from + ((to - from) * index) / BOARDS, [260, -60], board);
  }).join('');
}

function front({ half, height }: CabinSize): string {
  const inner = 0.82;
  const glass = (fill: string, ...points: readonly (readonly [number, number])[]): string =>
    polygon(fill, ...points.map(([x, y]) => [x * half * inner, y * height * inner + 0.12, 0] as const));
  return [
    polygon('#6f3d1b', [-half * 0.9, 0.05, 0], [0, height * 0.92, 0], [half * 0.9, 0.05, 0]),
    glass('#ffd98a', [-0.45, 0.5], [0, 0.98], [0.45, 0.5]),
    glass('#ffc65c', [-0.52, 0.42], [-0.04, 0.42], [-0.04, 0.03], [-0.9, 0.03]),
    glass('#d3202f', [0.06, 0.42], [0.4, 0.42], [0.4, 0], [0.06, 0]),
    glass('#ffe9b8', [0.32, 0.22], [0.36, 0.22], [0.36, 0.18], [0.32, 0.18]),
  ].join('');
}

/** An A-frame cabin as an SVG fragment in a 760 x 450 view box. Every part knows when it arrives. */
export function cabinMarkup(size: CabinSize): string {
  const { half, height, length, frames } = size;
  const footing = (x: number, z: number): string =>
    polygon('#77868c', [x - 0.28, -0.55, z], [x + 0.28, -0.55, z], [x + 0.28, -0.1, z], [x - 0.28, -0.1, z])
    + polygon('#5b696f', [x + 0.28, -0.55, z], [x + 0.28, -0.55, z + 0.5], [x + 0.28, -0.1, z + 0.5], [x + 0.28, -0.1, z]);
  const spots = [length - 0.5, length / 2, 0].flatMap((z) => [-half * 0.8, half * 0.8].map((x) => [x, z] as const));
  const deck = [
    polygon('#c98a4b', [-half - 0.3, 0, -0.9], [half + 0.3, 0, -0.9], [half + 0.3, 0, length + 0.2], [-half - 0.3, 0, length + 0.2]),
    polygon('#9a5f2d', [-half - 0.3, -0.16, -0.9], [half + 0.3, -0.16, -0.9], [half + 0.3, 0, -0.9], [-half - 0.3, 0, -0.9]),
    polygon('#7d4a20', [half + 0.3, -0.16, -0.9], [half + 0.3, -0.16, length + 0.2], [half + 0.3, 0, length + 0.2], [half + 0.3, 0, -0.9]),
  ].join('');

  const chimneyX = half * 0.42;
  const chimneyZ = length * 0.6;
  const chimney = polygon('#3a4448', [chimneyX, height * 0.6, chimneyZ], [chimneyX + 0.45, height * 0.52, chimneyZ], [chimneyX + 0.45, height * 1.02, chimneyZ], [chimneyX, height * 1.02, chimneyZ]);
  const [smokeX = '0', smokeY = '0'] = project([chimneyX + 0.22, height * 1.08, chimneyZ]).split(' ');
  const smoke = `<path class="smoke" d="M${smokeX} ${smokeY}c-14 -22 16 -30 4 -54s18 -30 8 -52" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" opacity=".75"/>`;

  return [
    ...spots.map(([x, z], index) => piece(0.02 + index * 0.02, [0, 90], footing(x, z))),
    piece(0.17, [-260, 20], deck),
    ...Array.from({ length: frames }, (_, index) => {
      const z = length * (1 - index / (frames - 1));
      return piece(0.25 + index * 0.045, [0, -260], frame(size, z, '#d08c4a'));
    }),
    roof(size, 0.5, 0.74),
    piece(0.78, [-160, 0], front(size)),
    piece(0.78, [0, 0], frame(size, 0, '#d08c4a')),
    piece(0.84, [0, -160], chimney),
    piece(0.9, [0, 20], smoke),
  ].join('');
}
