import { currentTheme, onThemeChange, type Theme } from './theme';

type Tile = {
  column: number;
  row: number;
  color: string;
  isLetter: boolean;
  landsAt: number;
};

type Palette = { letters: string[]; accents: string[]; floor: string[] };

type Scene = { tiles: Tile[]; columns: number; rows: number };

const WORD_LINES = { wide: ['filipmilo'], narrow: ['filip', 'milo'] };
const COLUMNS = { wide: 150, narrow: 66 };
const NARROW_WIDTH = 620;
const ASSEMBLY_MS = 1500;
const LANDING_MS = 220;
const KNOCK_RADIUS = 5;

const PALETTES: Record<Theme, Palette> = {
  dark: {
    letters: ['#3fae7c', '#4fc08d', '#37a072', '#5bc997', '#46b584', '#3aa777'],
    accents: ['#e0a526', '#7f9be6', '#cf6f7a'],
    floor: ['#122019', '#15251d', '#101d17', '#14231b'],
  },
  light: {
    letters: ['#0b6b4a', '#0f7a55', '#09583d', '#128a61', '#0d6f50', '#0a6245'],
    accents: ['#e0a526', '#274690', '#9b3b45'],
    floor: ['#dde4df', '#e1e7e2', '#d9e1db', '#dfe5df'],
  },
};

const clamp = (value: number) => Math.min(1, Math.max(0, value));

const hash = (x: number, y: number) => {
  const mixed = Math.imul(x + 1, 374761393) + Math.imul(y + 1, 668265263);
  const scrambled = Math.imul(mixed ^ (mixed >>> 13), 1274126177);
  return ((scrambled ^ (scrambled >>> 16)) >>> 0) / 4294967296;
};

const pick = (colors: string[], amount: number) => colors[Math.floor(amount * colors.length)];

const letterColor = ({ letters, accents }: Palette, column: number, row: number) =>
  hash(column + 31, row) > 0.93
    ? pick(accents, hash(column, row + 47))
    : pick(letters, hash(column, row));

const rasterise = (lines: string[], columns: number, family: string) => {
  const context = document.createElement('canvas').getContext('2d', { willReadFrequently: true })!;
  const fontAt = (size: number) => `700 ${size}px ${family}`;
  context.font = fontAt(100);
  const widest = Math.max(...lines.map((line) => context.measureText(line).width));
  const size = ((columns - 4) / widest) * 100;
  const lineHeight = Math.round(size * 0.98);
  const rows = Math.round(lineHeight * (lines.length - 1) + size * 1.06);
  context.canvas.width = columns;
  context.canvas.height = rows;
  context.font = fontAt(size);
  lines.forEach((line, index) => context.fillText(line, 2, size * 0.79 + lineHeight * index));
  const { data } = context.getImageData(0, 0, columns, rows);
  return { rows, isLetter: (column: number, row: number) => data[(row * columns + column) * 4 + 3] > 120 };
};

const createScene = (width: number, family: string, startsAt: number): Scene => {
  const shape = width < NARROW_WIDTH ? 'narrow' : 'wide';
  const columns = COLUMNS[shape];
  const palette = PALETTES[currentTheme()];
  const { rows, isLetter } = rasterise(WORD_LINES[shape], columns, family);
  const tiles = Array.from({ length: columns * rows }, (_, index) => {
    const [column, row] = [index % columns, Math.floor(index / columns)];
    const letter = isLetter(column, row);
    return {
      column,
      row,
      isLetter: letter,
      color: letter ? letterColor(palette, column, row) : pick(palette.floor, hash(column, row)),
      landsAt: letter ? startsAt + hash(column + 7, row + 13) * ASSEMBLY_MS : -Infinity,
    };
  });
  return { tiles, columns, rows };
};

const knockOut = (tiles: Tile[], column: number, row: number, now: number) =>
  tiles.map((tile) => {
    const isHit =
      tile.isLetter &&
      tile.landsAt <= now &&
      Math.hypot(tile.column - column, tile.row - row) < KNOCK_RADIUS * (0.5 + Math.random() / 2);
    return isHit ? { ...tile, landsAt: now + 500 + Math.random() * 1100 } : tile;
  });

const draw = (context: CanvasRenderingContext2D, { tiles, columns }: Scene, now: number) => {
  const { width, height } = context.canvas;
  const step = width / columns;
  const grout = Math.max(1, step * 0.12);
  context.clearRect(0, 0, width, height);
  tiles.forEach(({ column, row, color, landsAt }) => {
    const size = (step - grout) * clamp((now - landsAt) / LANDING_MS);
    if (size <= 0) return;
    const inset = (step - size) / 2;
    context.fillStyle = color;
    context.fillRect(column * step + inset, row * step + inset, size, size);
  });
};

const report = (root: HTMLElement, tiles: Tile[], now: number) => {
  const letters = tiles.filter(({ isLetter }) => isLetter);
  const landed = letters.filter(({ landsAt }) => landsAt <= now).length;
  root.style.setProperty('--progress', String(landed / letters.length));
  root.querySelector('[data-count]')!.textContent = `${landed}/${letters.length}`;
};

export const mountWordmark = async (root: HTMLElement) => {
  const canvas = root.querySelector('canvas')!;
  const context = canvas.getContext('2d')!;
  const [family] = getComputedStyle(canvas).fontFamily.split(',');
  const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  await document.fonts.load(`700 40px ${family}`, 'filipmilo').catch(() => []);

  let scene: Scene;
  let frame = 0;

  const render = (now: number) => {
    frame = 0;
    draw(context, scene, now);
    report(root, scene.tiles, now);
    if (scene.tiles.some(({ landsAt }) => landsAt + LANDING_MS > now)) schedule();
  };

  const schedule = () => {
    frame ||= requestAnimationFrame(render);
  };

  const layout = (startsAt: number) => {
    const width = canvas.clientWidth;
    const density = Math.min(2, window.devicePixelRatio);
    scene = createScene(width, family, startsAt);
    canvas.width = Math.round(width * density);
    canvas.height = Math.round((canvas.width / scene.columns) * scene.rows);
    schedule();
  };

  layout(isStill ? -ASSEMBLY_MS * 2 : performance.now());

  let knownWidth = canvas.clientWidth;
  new ResizeObserver(() => {
    if (canvas.clientWidth === knownWidth) return;
    knownWidth = canvas.clientWidth;
    layout(-ASSEMBLY_MS * 2);
  }).observe(canvas);

  onThemeChange(() => layout(-ASSEMBLY_MS * 2));

  if (isStill) return;
  canvas.addEventListener('pointermove', ({ offsetX, offsetY }) => {
    const step = canvas.clientWidth / scene.columns;
    scene = { ...scene, tiles: knockOut(scene.tiles, offsetX / step, offsetY / step, performance.now()) };
    schedule();
  });
};
