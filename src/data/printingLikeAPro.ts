export type PrintingGroupId = 'downers' | 'rounders' | 'curvers' | 'diggers' | 'sliders';
export type LetterSizeZone = 'tall' | 'small' | 'digger';

export interface LetterSpec {
  char: string;
  isUpper: boolean;
  group: PrintingGroupId;
  sizeZone: LetterSizeZone;
  // Exact verbal self-talk from Sunny Hill Health Centre "Printing Like a Pro!" PDF
  selfTalk: string;
  // Normalized strokes in 0..100 x 0..100 box:
  // Top line = y: 16, Dotted interline = y: 48, Baseline = y: 80, Digger line = y: 96
  strokes: Array<Array<[number, number]>>;
  // True if stroke 0 must start high and move downward/around from top
  startTopY: number;
  // Optional dot/tap stroke index (like i, j)
  dotStrokeIndex?: number;
}

export interface PrintingGroupInfo {
  id: PrintingGroupId;
  name: string;
  subtitle: string;
  color: string;
  badge: string;
  lowercaseLetters: string[];
  uppercaseLetters: string[];
  carryOverWords: string[]; // Level II carry-over words using letters from this group + prior groups
}

// Coordinate grid constants matching Sunny Hill "Alphabet Cue Card - Labelled Lines"
export const LINE_Y = {
  TOP: 16,
  DOTTED: 48,
  BASE: 80,
  DIGGER: 96,
};

export const PRINTING_GROUPS: PrintingGroupInfo[] = [
  {
    id: 'downers',
    name: 'Group 1: Downers',
    subtitle: 'Easiest! Start at the top and pull straight down.',
    color: '#22c55e',
    badge: '⬇️',
    lowercaseLetters: ['l', 'i', 't', 'f'],
    uppercaseLetters: ['L', 'T', 'I', 'H', 'F', 'E'],
    carryOverWords: ['if', 'it', 'lit', 'fit'],
  },
  {
    id: 'rounders',
    name: 'Group 2: Rounders',
    subtitle: 'Start like a magic c — go around!',
    color: '#3b82f6',
    badge: '🔵',
    lowercaseLetters: ['c', 'o', 'e', 'a', 'd'],
    uppercaseLetters: ['C', 'O', 'Q', 'G'],
    carryOverWords: ['cat', 'dad', 'dot', 'fed', 'cot', 'ate'],
  },
  {
    id: 'curvers',
    name: 'Group 3: Curvers',
    subtitle: 'Down, bounce back up, and curve over!',
    color: '#f59e0b',
    badge: '🌈',
    lowercaseLetters: ['s', 'u', 'r', 'n', 'm', 'h', 'b'],
    uppercaseLetters: ['S', 'U', 'J', 'P', 'B', 'R', 'D'],
    carryOverWords: ['sun', 'run', 'bus', 'hat', 'bat', 'man', 'red', 'net'],
  },
  {
    id: 'diggers',
    name: 'Group 4: Diggers',
    subtitle: 'These letters dig DOWN below the baseline!',
    color: '#a855f7',
    badge: '⛏️',
    lowercaseLetters: ['j', 'g', 'q', 'p'],
    uppercaseLetters: [],
    carryOverWords: ['dog', 'pig', 'pup', 'jog', 'big', 'bug', 'cup', 'map'],
  },
  {
    id: 'sliders',
    name: 'Group 5: Sliders',
    subtitle: 'Pro level! Diagonal sliding lines!',
    color: '#ef4444',
    badge: '⚡',
    lowercaseLetters: ['v', 'w', 'y', 'x', 'z', 'k'],
    uppercaseLetters: ['V', 'W', 'X', 'A', 'N', 'M', 'Z', 'Y', 'K'],
    carryOverWords: ['win', 'box', 'fox', 'yes', 'zip', 'kid', 'kick', 'six'],
  },
];

// Official "My Strategies for Neat Printing" checklist from Printing Like a Pro! (Page 7)
export const NEAT_PRINTING_STRATEGIES = [
  { id: 'slow', label: 'I slowed down', icon: '🐢' },
  { id: 'top-bottom', label: 'I started at the top', icon: '⬇️' },
  { id: 'on-line', label: 'Letters sit on the baseline (no floaters!)', icon: '🌱' },
  { id: 'size', label: 'Right size (tall, small, or digger!)', icon: '📏' },
];

export const PARENT_LEGIBILITY_ITEMS = [
  { id: 'spacing', label: 'Consistent finger spacing between words' },
  { id: 'reversals_bd', label: 'Watch b / d reversals (b = down, up, curve; d = around, close, up, down)' },
  { id: 'reversals_pq', label: 'Watch p / q reversals' },
  { id: 'case_confusion', label: 'Capital at start of sentence, lowercase throughout' },
  { id: 'no_floaters', label: 'Letters rest on the baseline (no floaters)' },
];

// Helper to sample an arc smoothly for animated canvas modeling & geometric validation
function arcPoints(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  startDeg: number,
  endDeg: number,
  steps = 16
): Array<[number, number]> {
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const rad = ((startDeg + (endDeg - startDeg) * t) * Math.PI) / 180;
    pts.push([Math.round((cx + rx * Math.cos(rad)) * 10) / 10, Math.round((cy + ry * Math.sin(rad)) * 10) / 10]);
  }
  return pts;
}

// Complete Lowercase a-z + Uppercase A-Z specs aligned strictly to Sunny Hill's Verbal Cues PDF
export const LETTER_SPECS: Record<string, LetterSpec> = {
  // === GROUP 1: DOWNERS (l, i, t, f) ===
  l: {
    char: 'l', isUpper: false, group: 'downers', sizeZone: 'tall',
    selfTalk: 'Down',
    startTopY: 16,
    strokes: [[[50, 16], [50, 80]]],
  },
  i: {
    char: 'i', isUpper: false, group: 'downers', sizeZone: 'small',
    selfTalk: 'Down • dot',
    startTopY: 48,
    dotStrokeIndex: 1,
    strokes: [
      [[50, 48], [50, 80]],
      [[50, 33], [50, 35]],
    ],
  },
  t: {
    char: 't', isUpper: false, group: 'downers', sizeZone: 'tall',
    selfTalk: 'Down • across',
    startTopY: 16,
    strokes: [
      [[50, 16], [50, 80]],
      [[34, 48], [66, 48]],
    ],
  },
  f: {
    char: 'f', isUpper: false, group: 'downers', sizeZone: 'tall',
    selfTalk: 'Around • down • across',
    startTopY: 22,
    strokes: [
      [...arcPoints(58, 28, 12, 12, -35, -180, 10), [46, 80]],
      [[34, 48], [64, 48]],
    ],
  },

  // === GROUP 2: ROUNDERS (c, o, e, a, d) ===
  c: {
    char: 'c', isUpper: false, group: 'rounders', sizeZone: 'small',
    selfTalk: 'Around • leave open',
    startTopY: 53,
    strokes: [arcPoints(52, 64, 17, 16, -42, -318, 18)],
  },
  o: {
    char: 'o', isUpper: false, group: 'rounders', sizeZone: 'small',
    selfTalk: 'Around • close',
    startTopY: 48,
    strokes: [arcPoints(50, 64, 17, 16, -75, -435, 22)],
  },
  e: {
    char: 'e', isUpper: false, group: 'rounders', sizeZone: 'small',
    selfTalk: 'Forward • around',
    startTopY: 64,
    strokes: [[[34, 64], [67, 64], ...arcPoints(50, 64, 17, 16, 0, -320, 18)]],
  },
  a: {
    char: 'a', isUpper: false, group: 'rounders', sizeZone: 'small',
    selfTalk: 'Around • close • down',
    startTopY: 52,
    strokes: [
      arcPoints(47, 64, 16, 16, -40, -400, 20),
      [[63, 48], [63, 80]],
    ],
  },
  d: {
    char: 'd', isUpper: false, group: 'rounders', sizeZone: 'tall',
    selfTalk: 'Around • close • up • down',
    startTopY: 52,
    strokes: [
      [...arcPoints(47, 64, 16, 16, -40, -395, 18), [63, 16]],
      [[63, 16], [63, 80]],
    ],
  },

  // === GROUP 3: CURVERS (s, u, r, n, m, h, b) ===
  s: {
    char: 's', isUpper: false, group: 'curvers', sizeZone: 'small',
    selfTalk: 'Curve back • curve forward',
    startTopY: 51,
    strokes: [[
      ...arcPoints(50, 56, 14, 8, -30, -255, 10),
      ...arcPoints(50, 72, 14, 8, -90, 145, 10),
    ]],
  },
  u: {
    char: 'u', isUpper: false, group: 'curvers', sizeZone: 'small',
    selfTalk: 'Down • curve • up • down',
    startTopY: 48,
    strokes: [
      [[35, 48], [35, 66], ...arcPoints(50, 66, 15, 14, 180, 0, 12), [65, 48]],
      [[65, 48], [65, 80]],
    ],
  },
  r: {
    char: 'r', isUpper: false, group: 'curvers', sizeZone: 'small',
    selfTalk: 'Down • up • curve • stop',
    startTopY: 48,
    strokes: [
      [[39, 48], [39, 80]],
      [[39, 60], ...arcPoints(53, 60, 14, 12, 180, 315, 10)],
    ],
  },
  n: {
    char: 'n', isUpper: false, group: 'curvers', sizeZone: 'small',
    selfTalk: 'Down • up • curve',
    startTopY: 48,
    strokes: [
      [[35, 48], [35, 80]],
      [[35, 60], ...arcPoints(50, 60, 15, 12, 180, 360, 12), [65, 80]],
    ],
  },
  m: {
    char: 'm', isUpper: false, group: 'curvers', sizeZone: 'small',
    selfTalk: 'Down • up • curve • curve',
    startTopY: 48,
    strokes: [
      [[26, 48], [26, 80]],
      [[26, 60], ...arcPoints(38, 60, 12, 12, 180, 360, 10), [50, 80]],
      [[50, 60], ...arcPoints(62, 60, 12, 12, 180, 360, 10), [74, 80]],
    ],
  },
  h: {
    char: 'h', isUpper: false, group: 'curvers', sizeZone: 'tall',
    selfTalk: 'Down • up • curve',
    startTopY: 16,
    strokes: [
      [[35, 16], [35, 80]],
      [[35, 60], ...arcPoints(50, 60, 15, 12, 180, 360, 12), [65, 80]],
    ],
  },
  b: {
    char: 'b', isUpper: false, group: 'curvers', sizeZone: 'tall',
    selfTalk: 'Down • up • curve • close',
    startTopY: 16,
    strokes: [
      [[36, 16], [36, 80]],
      [[36, 64], ...arcPoints(52, 64, 16, 16, 180, 540, 20)],
    ],
  },

  // === GROUP 4: DIGGERS (j, g, q, p) ===
  j: {
    char: 'j', isUpper: false, group: 'diggers', sizeZone: 'digger',
    selfTalk: 'Down • dig • curve • dot',
    startTopY: 48,
    dotStrokeIndex: 1,
    strokes: [
      [[55, 48], [55, 86], ...arcPoints(44, 86, 11, 10, 0, 165, 10)],
      [[55, 33], [55, 35]],
    ],
  },
  g: {
    char: 'g', isUpper: false, group: 'diggers', sizeZone: 'digger',
    selfTalk: 'Around • close • dig • curve',
    startTopY: 52,
    strokes: [
      arcPoints(47, 64, 16, 16, -40, -400, 20),
      [[63, 48], [63, 86], ...arcPoints(49, 86, 14, 10, 0, 165, 10)],
    ],
  },
  q: {
    char: 'q', isUpper: false, group: 'diggers', sizeZone: 'digger',
    selfTalk: 'Around • close • dig • slide up',
    startTopY: 52,
    strokes: [
      arcPoints(46, 64, 16, 16, -40, -400, 20),
      [[62, 48], [62, 96], [73, 86]],
    ],
  },
  p: {
    char: 'p', isUpper: false, group: 'diggers', sizeZone: 'digger',
    selfTalk: 'Down • dig • up • curve • close',
    startTopY: 48,
    strokes: [
      [[36, 48], [36, 96]],
      [[36, 64], ...arcPoints(52, 64, 16, 16, 180, 540, 20)],
    ],
  },

  // === GROUP 5: SLIDERS (v, w, y, x, z, k) ===
  v: {
    char: 'v', isUpper: false, group: 'sliders', sizeZone: 'small',
    selfTalk: 'Slide down • up',
    startTopY: 48,
    strokes: [[[33, 48], [50, 80], [67, 48]]],
  },
  w: {
    char: 'w', isUpper: false, group: 'sliders', sizeZone: 'small',
    selfTalk: 'Slide down • up • down • up',
    startTopY: 48,
    strokes: [[[24, 48], [37, 80], [50, 52], [63, 80], [76, 48]]],
  },
  y: {
    char: 'y', isUpper: false, group: 'sliders', sizeZone: 'digger',
    selfTalk: 'Slide down • slide back • dig',
    startTopY: 48,
    strokes: [
      [[34, 48], [50, 80]],
      [[66, 48], [41, 96]],
    ],
  },
  x: {
    char: 'x', isUpper: false, group: 'sliders', sizeZone: 'small',
    selfTalk: 'Slide down • slide back',
    startTopY: 48,
    strokes: [
      [[35, 48], [65, 80]],
      [[65, 48], [35, 80]],
    ],
  },
  z: {
    char: 'z', isUpper: false, group: 'sliders', sizeZone: 'small',
    selfTalk: 'Forward • slide back • forward',
    startTopY: 48,
    strokes: [[[35, 48], [65, 48], [35, 80], [65, 80]]],
  },
  k: {
    char: 'k', isUpper: false, group: 'sliders', sizeZone: 'tall',
    selfTalk: 'Down • slide back • slide forward',
    startTopY: 16,
    strokes: [
      [[36, 16], [36, 80]],
      [[64, 48], [36, 65], [65, 80]],
    ],
  },

  // === UPPERCASE LETTERS (Essential for starting sentences!) ===
  L: { char: 'L', isUpper: true, group: 'downers', sizeZone: 'tall', selfTalk: 'Down • across the bottom', startTopY: 16, strokes: [[[34, 16], [34, 80], [68, 80]]] },
  T: { char: 'T', isUpper: true, group: 'downers', sizeZone: 'tall', selfTalk: 'Down • across the top', startTopY: 16, strokes: [[[50, 16], [50, 80]], [[28, 16], [72, 16]]] },
  I: { char: 'I', isUpper: true, group: 'downers', sizeZone: 'tall', selfTalk: 'Down • across the top • across the bottom', startTopY: 16, strokes: [[[50, 16], [50, 80]], [[34, 16], [66, 16]], [[34, 80], [66, 80]]] },
  H: { char: 'H', isUpper: true, group: 'downers', sizeZone: 'tall', selfTalk: 'Down • down • across the middle', startTopY: 16, strokes: [[[32, 16], [32, 80]], [[68, 16], [68, 80]], [[32, 48], [68, 48]]] },
  F: { char: 'F', isUpper: true, group: 'downers', sizeZone: 'tall', selfTalk: 'Down • across the top • across the middle', startTopY: 16, strokes: [[[34, 16], [34, 80]], [[34, 16], [68, 16]], [[34, 48], [62, 48]]] },
  E: { char: 'E', isUpper: true, group: 'downers', sizeZone: 'tall', selfTalk: 'Down • across the top • middle • bottom', startTopY: 16, strokes: [[[34, 16], [34, 80]], [[34, 16], [68, 16]], [[34, 48], [62, 48]], [[34, 80], [68, 80]]] },
  C: { char: 'C', isUpper: true, group: 'rounders', sizeZone: 'tall', selfTalk: 'Around • leave open', startTopY: 22, strokes: [arcPoints(54, 48, 24, 32, -45, -315, 20)] },
  O: { char: 'O', isUpper: true, group: 'rounders', sizeZone: 'tall', selfTalk: 'Around • close', startTopY: 16, strokes: [arcPoints(50, 48, 24, 32, -80, -440, 24)] },
  Q: { char: 'Q', isUpper: true, group: 'rounders', sizeZone: 'tall', selfTalk: 'Around • close • slide down', startTopY: 16, strokes: [arcPoints(50, 48, 24, 32, -80, -440, 24), [[54, 62], [74, 82]]] },
  G: { char: 'G', isUpper: true, group: 'rounders', sizeZone: 'tall', selfTalk: 'Around • open • straight back', startTopY: 22, strokes: [[...arcPoints(52, 48, 24, 32, -40, -355, 22), [76, 52], [54, 52]]] },
  S: { char: 'S', isUpper: true, group: 'curvers', sizeZone: 'tall', selfTalk: 'Curve back • curve forward', startTopY: 22, strokes: [[...arcPoints(50, 32, 20, 16, -25, -260, 12), ...arcPoints(50, 64, 20, 16, -90, 150, 12)]] },
  U: { char: 'U', isUpper: true, group: 'curvers', sizeZone: 'tall', selfTalk: 'Down • curve up', startTopY: 16, strokes: [[[30, 16], [30, 58], ...arcPoints(50, 58, 20, 22, 180, 0, 14), [70, 16]]] },
  J: { char: 'J', isUpper: true, group: 'curvers', sizeZone: 'tall', selfTalk: 'Down • curve back • across the top', startTopY: 16, strokes: [[[60, 16], [60, 62], ...arcPoints(44, 62, 16, 18, 0, 165, 12)], [[38, 16], [72, 16]]] },
  P: { char: 'P', isUpper: true, group: 'curvers', sizeZone: 'tall', selfTalk: 'Down • little curve • close', startTopY: 16, strokes: [[[34, 16], [34, 80]], [[34, 16], [52, 16], ...arcPoints(52, 33, 18, 17, -90, 90, 12), [34, 50]]] },
  B: { char: 'B', isUpper: true, group: 'curvers', sizeZone: 'tall', selfTalk: 'Down • little curve close • little curve close', startTopY: 16, strokes: [[[34, 16], [34, 80]], [[34, 16], [50, 16], ...arcPoints(50, 32, 16, 16, -90, 90, 10), [34, 48]], [[34, 48], [52, 48], ...arcPoints(52, 64, 18, 16, -90, 90, 10), [34, 80]]] },
  R: { char: 'R', isUpper: true, group: 'curvers', sizeZone: 'tall', selfTalk: 'Down • curve close • slide down', startTopY: 16, strokes: [[[34, 16], [34, 80]], [[34, 16], [50, 16], ...arcPoints(50, 33, 18, 17, -90, 90, 12), [34, 50]], [[50, 50], [70, 80]]] },
  D: { char: 'D', isUpper: true, group: 'curvers', sizeZone: 'tall', selfTalk: 'Down • big curve • close', startTopY: 16, strokes: [[[32, 16], [32, 80]], [[32, 16], [46, 16], ...arcPoints(46, 48, 24, 32, -90, 90, 16), [32, 80]]] },
  V: { char: 'V', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Slide down • slide up', startTopY: 16, strokes: [[[28, 16], [50, 80], [72, 16]]] },
  W: { char: 'W', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Slide down • up • down • up', startTopY: 16, strokes: [[[20, 16], [35, 80], [50, 32], [65, 80], [80, 16]]] },
  X: { char: 'X', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Slide down • slide back', startTopY: 16, strokes: [[[30, 16], [70, 80]], [[70, 16], [30, 80]]] },
  A: { char: 'A', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Slide back • slide down • across the middle', startTopY: 16, strokes: [[[50, 16], [28, 80]], [[50, 16], [72, 80]], [[36, 56], [64, 56]]] },
  N: { char: 'N', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Down • slide down • straight up', startTopY: 16, strokes: [[[30, 16], [30, 80]], [[30, 16], [70, 80], [70, 16]]] },
  M: { char: 'M', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Down • slide down • slide up • down', startTopY: 16, strokes: [[[24, 16], [24, 80]], [[24, 16], [50, 62], [76, 16], [76, 80]]] },
  Z: { char: 'Z', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Across the top • slide back • across the bottom', startTopY: 16, strokes: [[[30, 16], [70, 16], [30, 80], [70, 80]]] },
  Y: { char: 'Y', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Short slide down • short slide back • straight down', startTopY: 16, strokes: [[[30, 16], [50, 48]], [[70, 16], [50, 48], [50, 80]]] },
  K: { char: 'K', isUpper: true, group: 'sliders', sizeZone: 'tall', selfTalk: 'Down • slide back • slide forward', startTopY: 16, strokes: [[[32, 16], [32, 80]], [[68, 16], [32, 50], [70, 80]]] },
};
