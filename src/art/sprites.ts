import type { CropKind, MaterialId, ResourceKind, StructureKind, ToolId } from '../core/data';
import type { CacheSite, Enemy, FarmPlot, PlayerState, PortalSite, ResourceEntity, RuinSite, Structure } from '../core/entities';
import { mulberry32, clamp } from '../core/rng';

type G = CanvasRenderingContext2D;

function P(g: G, x: number, y: number, w: number, h: number, c: string): void {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function makeCanvas(w: number, h: number): { canvas: HTMLCanvasElement; g: G } {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const g = canvas.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  return { canvas, g };
}

/** 硬边像素风格的椭圆投影。 */
function groundShadow(g: G, cx: number, cy: number, rx: number, ry: number, alpha = 0.28): void {
  g.save();
  g.fillStyle = `rgba(9, 17, 12, ${alpha})`;
  const rows = Math.max(2, Math.round(ry));
  for (let i = 0; i < rows; i++) {
    const t = ((i + 0.5) / rows) * 2 - 1;
    const w = Math.round(2 * rx * Math.sqrt(Math.max(0, 1 - t * t)));
    if (w > 0) g.fillRect(Math.round(cx - w / 2), Math.round(cy - ry + (i * 2 * ry) / rows), w, 1);
  }
  g.restore();
}

/** 用 2px 色块抖动生成有体积感的像素叶团。 */
function paintBlob(
  g: G, cx: number, cy: number, rx: number, ry: number,
  colors: string[], seed: number, cell = 2, ragged = 0.25,
): void {
  const rnd = mulberry32(seed);
  const x0 = Math.floor((cx - rx) / cell);
  const x1 = Math.ceil((cx + rx) / cell);
  const y0 = Math.floor((cy - ry) / cell);
  const y1 = Math.ceil((cy + ry) / cell);
  for (let gy = y0; gy <= y1; gy++) {
    for (let gx = x0; gx <= x1; gx++) {
      const px = (gx + 0.5) * cell;
      const py = (gy + 0.5) * cell;
      const nx = (px - cx) / rx;
      const ny = (py - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      if (d > 0.74 && rnd() < ragged) continue;
      const light = -nx * 0.3 - ny * 0.62 + (rnd() - 0.5) * 0.62;
      const t = clamp(light * 0.58 + 0.5, 0, 0.999);
      P(g, gx * cell, gy * cell, cell, cell, colors[Math.floor(t * colors.length)]);
    }
  }
}

function scatterLeafDabs(g: G, cx: number, cy: number, rx: number, ry: number, color: string, seed: number, count = 8): void {
  const rnd = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const a = rnd() * Math.PI * 2;
    const r = Math.sqrt(rnd()) * 0.8;
    const x = Math.round(cx + Math.cos(a) * rx * r);
    const y = Math.round(cy + Math.sin(a) * ry * r);
    P(g, x, y, 2, 2, color);
  }
}

// ---------------------------------------------------------------------------
// 调色板
// ---------------------------------------------------------------------------

const OAK = ['#1c4028', '#265632', '#32703c', '#428645', '#589e50', '#76ba5b', '#9dd672'];
const OAK_DEEP = ['#173a27', '#204d30', '#2a6439', '#387b41', '#4d954c', '#69ae58', '#8fc96c'];
const PINE = ['#0e3333', '#14433e', '#1b564a', '#256958', '#327f68', '#48967b', '#68b494'];
const PINE_LIGHT = ['#123b36', '#184b42', '#206052', '#2b7562', '#398b73', '#52a286', '#77bca0'];
const FROST_PINE = ['#2b4b5b', '#3a5f6d', '#4f7a86', '#6c959e', '#90b4ba', '#bed8dc', '#eef8fa'];
const BIRCH = ['#3c7634', '#4d8e3c', '#62a446', '#7ebb52', '#9bcf63', '#bcdf79', '#dcf09b'];
const GOLD = ['#67652b', '#877d2e', '#a89835', '#c6b245', '#dfc75a', '#f0dd7f', '#fff0a8'];
const ROCK_COLORS = ['#3c4348', '#555e62', '#707b7e', '#8f9998', '#afb7b2', '#cfd4cb', '#e7e9df'];
const BUSH_COLORS = ['#1b452c', '#255b35', '#30723d', '#3f8944', '#559f50', '#73b85e', '#96d273'];

// ---------------------------------------------------------------------------
// 资源精灵
// ---------------------------------------------------------------------------

function makeOak(seed: number, palette: string[]): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(56, 76);
  groundShadow(g, 28, 69, 17, 5);
  // 树干
  P(g, 24, 46, 8, 24, '#3f2b1d');
  P(g, 25, 45, 5, 25, '#68472d');
  P(g, 26, 45, 2, 25, '#87603f');
  P(g, 30, 48, 2, 20, '#523823');
  P(g, 22, 64, 3, 5, '#523823');
  P(g, 21, 67, 4, 3, '#68472d');
  P(g, 32, 64, 3, 5, '#3f2b1d');
  P(g, 31, 67, 4, 3, '#523823');
  for (const [x, y] of [[27, 53], [29, 59], [26, 63], [28, 48]]) P(g, x, y, 1, 2, '#3f2b1d');
  // 枝干
  P(g, 15, 43, 11, 3, '#523823');
  P(g, 16, 42, 8, 2, '#68472d');
  P(g, 31, 39, 9, 3, '#523823');
  // 树冠
  paintBlob(g, 28, 32, 23, 19, palette, seed + 1);
  paintBlob(g, 17, 33, 13, 12, palette, seed + 2);
  paintBlob(g, 39, 32, 14, 13, palette, seed + 3);
  paintBlob(g, 26, 22, 17, 13, palette, seed + 4);
  paintBlob(g, 29, 37, 14, 11, palette, seed + 5);
  paintBlob(g, 20, 39, 9, 7, palette, seed + 6);
  scatterLeafDabs(g, 27, 24, 20, 15, palette[6], seed + 11, 9);
  scatterLeafDabs(g, 24, 30, 15, 12, palette[5], seed + 12, 7);
  return canvas;
}

function makePine(seed: number, palette: string[], snowy = false): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(56, 76);
  groundShadow(g, 28, 69, 16, 5);
  P(g, 24, 56, 8, 16, '#3d2a1d');
  P(g, 25, 54, 5, 18, '#5f432d');
  P(g, 26, 54, 2, 18, '#7c5a3c');
  P(g, 30, 58, 2, 13, '#4e3624');
  P(g, 22, 67, 4, 3, '#5f432d');
  P(g, 31, 67, 4, 3, '#4e3624');
  const tiers: Array<[number, number, number]> = [
    [55, 21, 8], [47, 18, 8], [39, 15, 8], [31, 13, 8], [23, 11, 7], [16, 8, 6], [9, 5, 5],
  ];
  tiers.forEach(([cy, rx, ry], i) => {
    paintBlob(g, 28, cy, rx, ry, palette, seed + i * 13 + 1, 2, 0.12);
    if (i > 1) scatterLeafDabs(g, 25, cy - 2, rx * 0.55, ry * 0.5, palette[6], seed + i * 7, 3);
    if (snowy) {
      scatterLeafDabs(g, 27, cy - ry * 0.45, rx * 0.6, ry * 0.32, '#f4fbfc', seed + i * 19 + 3, 5);
      scatterLeafDabs(g, 29, cy - ry * 0.2, rx * 0.42, ry * 0.25, '#cfe5ea', seed + i * 23 + 7, 3);
    }
  });
  return canvas;
}

function makeBirch(seed: number, palette: string[]): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(56, 76);
  groundShadow(g, 28, 69, 15, 5);
  // 白桦树干
  P(g, 25, 41, 7, 29, '#9d937f');
  P(g, 26, 41, 4, 29, '#e7dec8');
  P(g, 26, 42, 1, 27, '#fbf7eb');
  P(g, 25, 66, 3, 4, '#b7ad97');
  P(g, 31, 66, 3, 4, '#9d937f');
  const rnd = mulberry32(seed + 5);
  for (let i = 0; i < 8; i++) {
    const y = 45 + i * 3.5 + Math.floor(rnd() * 2);
    const x = 26 + Math.floor(rnd() * 3);
    P(g, x, y, 2 + Math.floor(rnd() * 2), 1, i % 3 === 0 ? '#403830' : '#6d6357');
  }
  P(g, 19, 43, 8, 2, '#cfc5af');
  P(g, 31, 38, 7, 2, '#cfc5af');
  // 树冠
  paintBlob(g, 28, 28, 20, 16, palette, seed + 1);
  paintBlob(g, 17, 33, 12, 10, palette, seed + 2);
  paintBlob(g, 39, 31, 13, 11, palette, seed + 3);
  paintBlob(g, 28, 19, 14, 11, palette, seed + 4);
  paintBlob(g, 20, 39, 8, 6, palette, seed + 5);
  scatterLeafDabs(g, 26, 21, 17, 13, palette[6], seed + 21, 10);
  scatterLeafDabs(g, 27, 28, 14, 11, palette[5], seed + 22, 8);
  return canvas;
}

function buildTreeSprites(): HTMLCanvasElement[] {
  return [
    makeOak(101, OAK), makeOak(211, OAK_DEEP),
    makePine(307, PINE), makePine(409, PINE_LIGHT),
    makeBirch(503, BIRCH), makeBirch(601, GOLD),
    makePine(701, FROST_PINE, true),
  ];
}

function paintRockBlob(g: G, cx: number, cy: number, rx: number, ry: number, colors: string[], seed: number): void {
  const rnd = mulberry32(seed);
  const cell = 2;
  const x0 = Math.floor((cx - rx) / cell), x1 = Math.ceil((cx + rx) / cell);
  const y0 = Math.floor((cy - ry) / cell), y1 = Math.ceil((cy + ry) / cell);
  for (let gy = y0; gy <= y1; gy++) {
    for (let gx = x0; gx <= x1; gx++) {
      const px = (gx + 0.5) * cell, py = (gy + 0.5) * cell;
      const nx = (px - cx) / rx, ny = (py - cy) / ry;
      const d = nx * nx + ny * ny;
      if (d > 1) continue;
      if (py > cy + ry * 0.72) continue;
      if (d > 0.82 && rnd() < 0.16) continue;
      const light = -nx * 0.34 - ny * 0.62 + (rnd() - 0.5) * 0.34;
      const t = clamp(light * 0.6 + 0.5, 0, 0.999);
      P(g, gx * cell, gy * cell, cell, cell, colors[Math.floor(t * colors.length)]);
    }
  }
}

function makeRock(seed: number, variant: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(40, 38);
  groundShadow(g, 20, 31, 14, 4);
  const rnd = mulberry32(seed);
  if (variant % 2 === 1) {
    paintRockBlob(g, 11, 24, 7, 6, ROCK_COLORS, seed + 3);
  }
  const cx = variant % 2 === 1 ? 23 : 20;
  const rx = variant % 2 === 0 ? 15 : 13;
  const ry = variant === 2 ? 13 : 11;
  paintRockBlob(g, cx, 17 + (variant === 2 ? -1 : 0), rx, ry, ROCK_COLORS, seed);
  // 高光切面
  P(g, cx - 7, 10 + (variant === 2 ? -1 : 0), 5, 2, '#e3e6dc');
  P(g, cx - 9, 12, 3, 2, '#d0d5cc');
  P(g, cx - 2, 9 - (variant === 2 ? 1 : 0), 4, 2, '#d7dcd3');
  // 裂纹
  const crackX = cx + Math.floor(rnd() * 4) - 1;
  P(g, crackX, 13, 1, 5, '#4d565a');
  P(g, crackX + 1, 18, 2, 1, '#4d565a');
  P(g, crackX - 2, 20, 2, 1, '#5b6568');
  // 底部暗面
  P(g, cx - 8, 23, 16, 2, '#4a5357');
  P(g, cx - 5, 25, 11, 1, '#3a4246');
  // 青苔
  if (variant === 0 || variant === 2) {
    P(g, cx - 9, 12, 4, 2, '#6b9557');
    P(g, cx - 6, 11, 3, 2, '#8ab36b');
    P(g, cx - 10, 14, 2, 2, '#557c47');
  }
  return canvas;
}

function makeBush(seed: number, variant: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(32, 28);
  groundShadow(g, 16, 22, 11, 3);
  P(g, 14, 19, 4, 4, '#4b3523');
  paintBlob(g, 16, 15, 12, 9, BUSH_COLORS, seed + 1);
  paintBlob(g, 10, 17, 7, 6, BUSH_COLORS, seed + 2);
  paintBlob(g, 22, 16, 8, 6, BUSH_COLORS, seed + 3);
  paintBlob(g, 16, 10, 9, 6, BUSH_COLORS, seed + 4);
  scatterLeafDabs(g, 15, 11, 10, 7, BUSH_COLORS[6], seed + 7, 5);
  const rnd = mulberry32(seed + 50 + variant);
  const spots: Array<[number, number]> = [[8, 13], [14, 9], [21, 12], [12, 18], [19, 18], [25, 16], [16, 14]];
  for (const [bx, by] of spots) {
    const ox = Math.floor(rnd() * 3) - 1;
    P(g, bx + ox, by, 2, 1, '#8f1f33');
    P(g, bx + ox - 1, by + 1, 4, 2, '#8f1f33');
    P(g, bx + ox, by + 3, 2, 1, '#6f1727');
    P(g, bx + ox, by + 1, 2, 2, '#e23e55');
    P(g, bx + ox, by + 1, 1, 1, '#ff9aa5');
  }
  return canvas;
}

function makeGrass(seed: number, variant: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 24);
  groundShadow(g, 14, 21, 8, 2, 0.2);
  const rnd = mulberry32(seed + variant * 17);
  const cols = ['#2f6338', '#3d7a40', '#519447', '#69ac51', '#88c45e', '#afe079'];
  const blades = 9 + (variant % 2);
  for (let i = 0; i < blades; i++) {
    const bx = 4 + Math.floor((i / blades) * 19 + rnd() * 2);
    const h = 7 + Math.floor(rnd() * 8);
    const lean = rnd() < 0.5 ? -1 : 1;
    const col = cols[Math.floor(rnd() * (cols.length - 1))];
    for (let s = 0; s < h; s += 2) {
      const frac = s / h;
      const ox = Math.round(lean * frac * frac * 4);
      const c = s > h - 3 ? cols[Math.min(cols.length - 1, 3 + Math.floor(rnd() * 3))] : col;
      P(g, bx + ox, 20 - s, 2, 2, c);
    }
    if (variant === 1 && rnd() < 0.45) {
      P(g, bx + lean * 3, 20 - h - 1, 2, 3, '#e2c974');
      P(g, bx + lean * 3, 20 - h - 1, 1, 2, '#fbedaa');
    }
  }
  // 根部暗色
  P(g, 5, 20, 18, 1, '#2b5a35');
  return canvas;
}

function buildRockSprites(): HTMLCanvasElement[] {
  return [makeRock(901, 0), makeRock(1003, 1), makeRock(1107, 2), makeRock(1211, 3)];
}
function buildBushSprites(): HTMLCanvasElement[] {
  return [makeBush(1301, 0), makeBush(1409, 1), makeBush(1511, 2), makeBush(1613, 3)];
}
function buildGrassSprites(): HTMLCanvasElement[] {
  return [makeGrass(1701, 0), makeGrass(1803, 1), makeGrass(1907, 2), makeGrass(2011, 3)];
}

function makeStump(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 22);
  groundShadow(g, 14, 18, 10, 3);
  P(g, 8, 10, 12, 8, '#4a3020');
  P(g, 9, 9, 9, 9, '#6b482c');
  P(g, 10, 9, 3, 8, '#8a603e');
  P(g, 8, 15, 4, 3, '#5a3c27');
  P(g, 17, 15, 3, 3, '#3f2b1d');
  P(g, 9, 7, 10, 4, '#c49a68');
  P(g, 10, 6, 8, 2, '#e3c28c');
  P(g, 12, 7, 4, 1, '#a47b50');
  P(g, 11, 8, 2, 1, '#f2d8a6');
  P(g, 21, 16, 3, 2, '#4f8a44');
  P(g, 4, 17, 3, 2, '#5da052');
  return canvas;
}
function makePebbles(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 18);
  groundShadow(g, 14, 14, 10, 2.5, 0.22);
  paintRockBlob(g, 9, 11, 4, 3, ROCK_COLORS, 77);
  paintRockBlob(g, 17, 12, 5, 3, ROCK_COLORS, 78);
  paintRockBlob(g, 22, 13, 3, 2, ROCK_COLORS, 79);
  return canvas;
}
function makeTwigs(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 18);
  groundShadow(g, 14, 15, 9, 2, 0.2);
  P(g, 8, 12, 12, 2, '#5d4128');
  P(g, 10, 9, 2, 4, '#7a5836');
  P(g, 12, 8, 2, 4, '#9b7249');
  P(g, 16, 11, 2, 4, '#6b4a2d');
  P(g, 19, 10, 2, 3, '#7a5836');
  P(g, 6, 13, 3, 1, '#7a5836');
  return canvas;
}
function makeGrassStub(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(24, 16);
  groundShadow(g, 12, 13, 7, 2, 0.18);
  P(g, 7, 10, 2, 3, '#3d7a40');
  P(g, 11, 9, 2, 4, '#519447');
  P(g, 15, 10, 2, 3, '#3d7a40');
  P(g, 9, 11, 2, 2, '#6aa850');
  P(g, 14, 8, 2, 2, '#88c45e');
  return canvas;
}

function makeEmberRock(seed: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(40, 38);
  groundShadow(g, 20, 33, 13, 4, 0.3);
  paintRockBlob(g, 19, 27, 12, 8, ['#241c1e', '#3a2c2d', '#4d3a37', '#1a1416'], seed);
  P(g, 11, 17, 4, 10, '#7a2a14'); P(g, 12, 16, 2, 9, '#ff8a3c'); P(g, 12, 15, 1, 3, '#ffe08a');
  P(g, 18, 11, 4, 14, '#8a3018'); P(g, 19, 10, 2, 12, '#ff9a3c'); P(g, 19, 9, 1, 4, '#ffe9a8');
  P(g, 25, 16, 3, 10, '#7a2a14'); P(g, 26, 15, 1, 8, '#ffc24a'); P(g, 26, 14, 1, 2, '#fff3c4');
  P(g, 16, 24, 4, 2, '#ff7a3c'); P(g, 23, 25, 3, 2, '#ffb347');
  P(g, 7, 29, 4, 2, '#120e10'); P(g, 29, 30, 4, 2, '#120e10');
  return canvas;
}
function makeSulfurRock(seed: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(38, 34);
  groundShadow(g, 19, 29, 12, 4, 0.28);
  paintRockBlob(g, 19, 24, 11, 7, ['#2c2622', '#443a30', '#5a4b3a', '#1c1815'], seed);
  P(g, 12, 16, 4, 8, '#8a7a1e'); P(g, 13, 15, 2, 7, '#e8d44a'); P(g, 13, 14, 1, 2, '#fff6b0');
  P(g, 18, 11, 5, 11, '#8a7a1e'); P(g, 19, 10, 3, 10, '#f2e15c'); P(g, 20, 9, 1, 3, '#fffbd0');
  P(g, 25, 17, 3, 8, '#8a7a1e'); P(g, 26, 16, 1, 6, '#e8d44a');
  P(g, 16, 23, 5, 2, '#d8c23c'); P(g, 8, 28, 3, 2, '#151210');
  return canvas;
}
function makeFrostCrystal(_seed: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(36, 38);
  groundShadow(g, 18, 33, 11, 4, 0.26);
  P(g, 8, 28, 20, 4, '#b9dce8'); P(g, 11, 26, 14, 3, '#d6f2fb');
  // 三根冰蓝晶柱
  P(g, 10, 14, 5, 16, '#3f98b0'); P(g, 11, 12, 3, 17, '#7fe0f2'); P(g, 12, 10, 1, 8, '#e8fdff');
  P(g, 16, 6, 6, 24, '#3f98b0'); P(g, 17, 4, 4, 25, '#69d6ea'); P(g, 18, 2, 2, 10, '#c9f8ff'); P(g, 20, 8, 1, 14, '#e8fdff');
  P(g, 24, 15, 4, 15, '#3f98b0'); P(g, 25, 13, 2, 16, '#8fe8f6'); P(g, 25, 11, 1, 6, '#e8fdff');
  P(g, 7, 21, 3, 9, '#4faec4'); P(g, 8, 20, 1, 6, '#a8effa');
  P(g, 22, 26, 3, 2, '#ffffff'); P(g, 12, 26, 2, 2, '#e8fdff');
  return canvas;
}
function makeCoral(_seed: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(34, 32);
  groundShadow(g, 17, 27, 11, 3.5, 0.24);
  P(g, 6, 25, 22, 3, '#c9b489'); P(g, 9, 23, 15, 2, '#e1cf9f');
  // 鹿角珊瑚枝
  P(g, 14, 10, 5, 15, '#b83a63'); P(g, 15, 8, 3, 16, '#ff7d9c'); P(g, 16, 7, 1, 6, '#ffd0dc');
  P(g, 9, 13, 4, 12, '#b83a63'); P(g, 10, 12, 2, 12, '#f2668a'); P(g, 7, 11, 4, 3, '#ff9db5'); P(g, 7, 8, 3, 4, '#ffb3c6'); P(g, 7, 7, 2, 2, '#ffd0dc');
  P(g, 20, 12, 4, 13, '#b83a63'); P(g, 21, 11, 2, 13, '#f2668a'); P(g, 23, 10, 4, 3, '#ff9db5'); P(g, 25, 7, 3, 4, '#ffb3c6'); P(g, 26, 6, 2, 2, '#ffd0dc');
  P(g, 13, 16, 3, 3, '#ffb3c6'); P(g, 19, 18, 3, 2, '#ffd0dc');
  P(g, 4, 26, 3, 2, '#f2d7a8'); P(g, 28, 25, 3, 2, '#8ed3d8');
  return canvas;
}
function makeCactus(_seed: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(34, 46);
  groundShadow(g, 17, 41, 11, 4, 0.28);
  P(g, 6, 39, 20, 3, '#c9b073');
  // 主干与侧臂
  P(g, 13, 12, 9, 28, '#255c33'); P(g, 14, 11, 7, 28, '#4f9a52'); P(g, 15, 12, 2, 24, '#7ec979'); P(g, 19, 14, 1, 20, '#2f6f3a');
  P(g, 6, 22, 7, 5, '#255c33'); P(g, 7, 21, 5, 4, '#4f9a52'); P(g, 8, 15, 4, 8, '#3b8242'); P(g, 9, 14, 2, 7, '#6dc16a');
  P(g, 22, 26, 7, 5, '#255c33'); P(g, 23, 25, 5, 4, '#4f9a52'); P(g, 24, 19, 4, 8, '#3b8242'); P(g, 25, 18, 2, 7, '#6dc16a');
  // 刺点与花
  P(g, 15, 18, 1, 2, '#e8f0c8'); P(g, 18, 24, 1, 2, '#e8f0c8'); P(g, 15, 31, 1, 2, '#e8f0c8'); P(g, 19, 34, 1, 2, '#e8f0c8');
  P(g, 15, 6, 5, 4, '#d84a78'); P(g, 16, 4, 3, 5, '#ff7d9c'); P(g, 17, 3, 1, 3, '#ffd0dc'); P(g, 17, 8, 1, 2, '#ffb347');
  P(g, 17, 12, 1, 3, '#ffe08a');
  return canvas;
}
function makeCrystalStub(colors: string[]): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 18);
  groundShadow(g, 14, 14, 9, 2.5, 0.2);
  paintRockBlob(g, 9, 11, 4, 3, colors, 71);
  paintRockBlob(g, 17, 12, 5, 3, colors, 72);
  P(g, 12, 6, 2, 4, colors[2]); P(g, 16, 5, 2, 5, colors[1]); P(g, 21, 9, 2, 3, colors[2]);
  return canvas;
}
function makeCoralStub(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 18);
  groundShadow(g, 14, 14, 9, 2.5, 0.2);
  P(g, 8, 12, 12, 2, '#c9b489'); P(g, 10, 9, 3, 4, '#b83a63'); P(g, 11, 8, 1, 3, '#ff9db5'); P(g, 16, 10, 2, 3, '#b83a63');
  return canvas;
}
function makeCactusStub(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 20);
  groundShadow(g, 14, 16, 9, 2.5, 0.22);
  P(g, 10, 11, 9, 5, '#255c33'); P(g, 11, 10, 7, 5, '#4f9a52'); P(g, 12, 11, 2, 3, '#7ec979'); P(g, 9, 8, 3, 3, '#ff9db5'); P(g, 10, 7, 1, 2, '#ffd0dc');
  return canvas;
}

export interface ResourceMeta { ax: number; ay: number; w: number; h: number }

const treeSprites = buildTreeSprites();
const rockSprites = buildRockSprites();
const bushSprites = buildBushSprites();
const grassSprites = buildGrassSprites();
const emberRockSprites = [makeEmberRock(2101), makeEmberRock(2203)];
const sulfurRockSprites = [makeSulfurRock(2309), makeSulfurRock(2411)];
const frostCrystalSprites = [makeFrostCrystal(2503), makeFrostCrystal(2609)];
const coralSprites = [makeCoral(2707), makeCoral(2801)];
const cactusSprites = [makeCactus(2903), makeCactus(3001)];

const depletedSprites: Record<ResourceKind, HTMLCanvasElement> = {
  tree: makeStump(),
  rock: makePebbles(),
  bush: makeTwigs(),
  grass: makeGrassStub(),
  emberRock: makeCrystalStub(['#3a2c2d', '#ff8a3c', '#ffd257']),
  sulfurRock: makeCrystalStub(['#443a30', '#f2e15c', '#fff6b0']),
  frostCrystal: makeCrystalStub(['#5a8a99', '#7fe0f2', '#e8fdff']),
  coral: makeCoralStub(),
  cactus: makeCactusStub(),
};

const RESOURCE_META: Record<ResourceKind, ResourceMeta> = {
  tree: { ax: 28, ay: 72, w: 56, h: 76 },
  rock: { ax: 20, ay: 32, w: 40, h: 38 },
  bush: { ax: 16, ay: 24, w: 32, h: 28 },
  grass: { ax: 14, ay: 21, w: 28, h: 24 },
  emberRock: { ax: 20, ay: 33, w: 40, h: 38 },
  sulfurRock: { ax: 19, ay: 29, w: 38, h: 34 },
  frostCrystal: { ax: 18, ay: 33, w: 36, h: 38 },
  coral: { ax: 17, ay: 27, w: 34, h: 32 },
  cactus: { ax: 17, ay: 41, w: 34, h: 46 },
};

const DEPLETED_META: Record<ResourceKind, ResourceMeta> = {
  tree: { ax: 14, ay: 18, w: 28, h: 22 },
  rock: { ax: 14, ay: 15, w: 28, h: 18 },
  bush: { ax: 14, ay: 16, w: 28, h: 18 },
  grass: { ax: 12, ay: 14, w: 24, h: 16 },
  emberRock: { ax: 14, ay: 15, w: 28, h: 18 },
  sulfurRock: { ax: 14, ay: 15, w: 28, h: 18 },
  frostCrystal: { ax: 14, ay: 15, w: 28, h: 18 },
  coral: { ax: 14, ay: 15, w: 28, h: 18 },
  cactus: { ax: 14, ay: 16, w: 28, h: 20 },
};

export function getResourceSprite(r: ResourceEntity): { canvas: HTMLCanvasElement; meta: ResourceMeta } {
  if (r.depleted) return { canvas: depletedSprites[r.kind], meta: DEPLETED_META[r.kind] };
  let canvas: HTMLCanvasElement;
  switch (r.kind) {
    case 'tree': canvas = treeSprites[r.variant % treeSprites.length]; break;
    case 'rock': canvas = rockSprites[r.variant % rockSprites.length]; break;
    case 'bush': canvas = bushSprites[r.variant % bushSprites.length]; break;
    case 'grass': canvas = grassSprites[r.variant % grassSprites.length]; break;
    case 'emberRock': canvas = emberRockSprites[r.variant % emberRockSprites.length]; break;
    case 'sulfurRock': canvas = sulfurRockSprites[r.variant % sulfurRockSprites.length]; break;
    case 'frostCrystal': canvas = frostCrystalSprites[r.variant % frostCrystalSprites.length]; break;
    case 'coral': canvas = coralSprites[r.variant % coralSprites.length]; break;
    default: canvas = cactusSprites[r.variant % cactusSprites.length]; break;
  }
  return { canvas, meta: RESOURCE_META[r.kind] };
}

// ---------------------------------------------------------------------------
// 建筑精灵
// ---------------------------------------------------------------------------

function makeWall(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(24, 36);
  groundShadow(g, 12, 33, 13, 3);
  const logs: Array<{ x: number; top: number; base: string; light: string; dark: string }> = [
    { x: 1, top: 9, base: '#8a5a33', light: '#bd834c', dark: '#57361f' },
    { x: 7, top: 5, base: '#9c6636', light: '#d09a5e', dark: '#623d22' },
    { x: 13, top: 7, base: '#84552f', light: '#b97d48', dark: '#54331d' },
    { x: 19, top: 10, base: '#9c6636', light: '#c99159', dark: '#623d22' },
  ];
  for (const l of logs) {
    P(g, l.x + 1, l.top, 2, 2, l.light);
    P(g, l.x, l.top + 2, 4, 30 - l.top, l.dark);
    P(g, l.x, l.top + 2, 3, 30 - l.top, l.base);
    P(g, l.x, l.top + 2, 1, 29 - l.top, l.light);
    P(g, l.x + 2, l.top + 6, 1, 2, l.dark);
    P(g, l.x + 1, l.top + 12, 2, 1, l.dark);
    P(g, l.x + 1, l.top + 19, 1, 2, l.dark);
  }
  // 横向麻绳
  for (const y of [15, 23]) {
    P(g, 0, y, 24, 3, '#3c2515');
    for (let x = 1; x < 24; x += 4) P(g, x, y, 2, 1, '#d9a55f');
    P(g, 6, y, 2, 3, '#6b4525');
    P(g, 18, y, 2, 3, '#6b4525');
  }
  P(g, 1, 31, 22, 3, '#3a2416');
  P(g, 2, 30, 20, 1, '#5b3820');
  return canvas;
}

function makeCampfire(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(32, 28);
  groundShadow(g, 16, 22, 14, 4);
  // 后侧石圈
  const backStones: Array<[number, number, number, number]> = [[5, 15, 6, 4], [13, 14, 6, 3], [21, 15, 6, 4]];
  for (const [x, y, w, h] of backStones) {
    P(g, x, y + 1, w, h, '#41484c');
    P(g, x + 1, y, w - 2, 2, '#8c9594');
    P(g, x + 1, y, 2, 1, '#c3cac4');
  }
  // 交叉木柴与炭火
  P(g, 7, 14, 18, 5, '#3b2417');
  P(g, 8, 14, 15, 3, '#8f5c34');
  P(g, 9, 14, 8, 1, '#c18a51');
  P(g, 9, 18, 14, 3, '#3b2417');
  P(g, 10, 18, 12, 2, '#9c6636');
  P(g, 11, 18, 6, 1, '#d09a5e');
  P(g, 12, 15, 8, 4, '#2a1c18');
  P(g, 14, 16, 2, 2, '#ff8b32');
  P(g, 18, 17, 2, 1, '#ffd35a');
  // 前侧石圈
  const frontStones: Array<[number, number, number, number]> = [
    [2, 19, 6, 5], [8, 21, 6, 4], [15, 21, 6, 4], [21, 20, 6, 5], [26, 18, 4, 4],
  ];
  for (const [x, y, w, h] of frontStones) {
    P(g, x, y + 1, w, h, '#3f464a');
    P(g, x + 1, y, w - 2, h - 1, '#6f797b');
    P(g, x + 1, y, w - 3, 2, '#aab3ae');
    P(g, x + 1, y, 2, 1, '#dfe3da');
  }
  return canvas;
}

function makeSpike(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(24, 18);
  groundShadow(g, 12, 15, 12, 2.5);
  P(g, 1, 13, 22, 3, '#3b2516');
  P(g, 2, 12, 20, 3, '#8a5a33');
  P(g, 2, 12, 20, 1, '#c89159');
  for (const x of [4, 8, 12, 16]) P(g, x, 13, 1, 3, '#57361f');
  const spikes: Array<[number, number]> = [[3, 4], [8, 1], [13, 3], [18, 5]];
  for (const [cx, tipY] of spikes) {
    P(g, cx, tipY, 2, 2, '#f3f7f3');
    P(g, cx - 1, tipY + 2, 4, 2, '#cbd4d1');
    P(g, cx - 1, tipY + 2, 1, 2, '#eef3ef');
    P(g, cx + 1, tipY + 2, 2, 2, '#8d999b');
    P(g, cx - 2, tipY + 4, 6, 2, '#aab5b3');
    P(g, cx - 2, tipY + 4, 2, 2, '#e3eae5');
    P(g, cx + 1, tipY + 4, 3, 2, '#738083');
    P(g, cx - 2, tipY + 6, 6, 1, '#566264');
    P(g, cx - 2, tipY + 7, 6, 2, '#8a5a33');
    P(g, cx - 1, tipY + 7, 2, 1, '#bd834c');
  }
  return canvas;
}

function makeBeacon(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(44, 80);
  groundShadow(g, 22, 72, 18, 5);
  // 三层石基
  P(g, 8, 68, 28, 5, '#33393c');
  P(g, 10, 66, 24, 3, '#5e6769');
  P(g, 12, 64, 20, 3, '#8b9391');
  P(g, 14, 63, 16, 2, '#b9bfb8');
  P(g, 15, 63, 6, 1, '#dfe2d9');
  P(g, 9, 70, 9, 3, '#4c5558');
  P(g, 27, 70, 8, 2, '#282e32');
  P(g, 11, 67, 5, 2, '#6b9558');
  P(g, 13, 67, 2, 1, '#90b976');
  P(g, 31, 66, 3, 2, '#6b9558');
  // 侧支架
  P(g, 10, 37, 4, 24, '#5b452f');
  P(g, 10, 37, 2, 24, '#9c7d52');
  P(g, 10, 44, 4, 2, '#d9a441');
  P(g, 8, 55, 8, 3, '#7b613e');
  P(g, 9, 56, 6, 1, '#d9a441');
  P(g, 30, 37, 4, 24, '#4c3a28');
  P(g, 30, 37, 2, 24, '#826845');
  P(g, 30, 44, 4, 2, '#a8782c');
  P(g, 28, 55, 8, 3, '#5f4a32');
  P(g, 29, 56, 6, 1, '#b58432');
  // 中央塔身
  P(g, 14, 36, 16, 29, '#383d40');
  P(g, 15, 37, 14, 27, '#8e8575');
  P(g, 15, 37, 8, 27, '#c4baa3');
  P(g, 16, 37, 3, 27, '#e8dec7');
  P(g, 25, 37, 4, 27, '#6c6558');
  P(g, 15, 46, 14, 1, '#776f60');
  P(g, 15, 54, 14, 1, '#776f60');
  P(g, 15, 62, 14, 1, '#776f60');
  // 金色箍带
  P(g, 14, 35, 16, 3, '#b9852e');
  P(g, 15, 35, 9, 2, '#ffdd85');
  P(g, 14, 64, 16, 3, '#b9852e');
  P(g, 15, 64, 9, 2, '#ffdd85');
  P(g, 23, 36, 5, 1, '#8e6527');
  // 符文槽
  P(g, 19, 48, 6, 9, '#2c4247');
  P(g, 20, 46, 4, 12, '#2c4247');
  P(g, 21, 49, 2, 6, '#4d7d84');
  P(g, 20, 51, 4, 2, '#4d7d84');
  // 火盆支架与火盆
  P(g, 16, 33, 12, 3, '#5a4a36');
  P(g, 18, 30, 8, 4, '#7e6545');
  P(g, 12, 27, 20, 4, '#4b3520');
  P(g, 11, 23, 22, 5, '#a6712e');
  P(g, 10, 22, 24, 2, '#e8b856');
  P(g, 12, 22, 10, 1, '#fff0b3');
  P(g, 10, 27, 24, 2, '#7d582b');
  P(g, 8, 20, 28, 3, '#d9a441');
  P(g, 8, 20, 11, 1, '#ffe69b');
  P(g, 6, 21, 3, 4, '#9e7436');
  P(g, 35, 21, 3, 4, '#7e5a29');
  P(g, 7, 17, 3, 4, '#d9a441');
  P(g, 8, 16, 2, 2, '#ffe08a');
  P(g, 34, 17, 3, 4, '#a8782c');
  P(g, 34, 16, 2, 2, '#f0c96e');
  // 青色垂旗
  P(g, 6, 27, 5, 13, '#1d606a');
  P(g, 7, 27, 2, 13, '#3ba5af');
  P(g, 6, 40, 2, 3, '#1d606a');
  P(g, 9, 40, 2, 3, '#1d606a');
  P(g, 7, 31, 3, 2, '#9ae8ef');
  P(g, 8, 34, 1, 4, '#62c5cd');
  P(g, 33, 27, 5, 13, '#1a515a');
  P(g, 34, 27, 2, 13, '#2b8590');
  P(g, 33, 40, 2, 3, '#1a515a');
  P(g, 36, 40, 2, 3, '#1a515a');
  P(g, 34, 31, 3, 2, '#62c5cd');
  P(g, 35, 34, 1, 3, '#3ba5af');
  return canvas;
}

const structureSprites: Record<StructureKind, HTMLCanvasElement> = {
  wall: makeWall(),
  campfire: makeCampfire(),
  spike: makeSpike(),
  beacon: makeBeacon(),
};

export function getStructureSprite(kind: StructureKind): HTMLCanvasElement {
  return structureSprites[kind];
}

// ---------------------------------------------------------------------------
// 火焰与信标特效
// ---------------------------------------------------------------------------

export function drawFlame(
  g: G, x: number, y: number, time: number, scale = 1, palette: 'fire' | 'beacon' = 'fire', phase = 0,
): void {
  const cols = palette === 'fire'
    ? ['#e8521f', '#ff7a26', '#ffa637', '#ffd45c', '#fff4c2']
    : ['#e07028', '#ffa637', '#ffd76a', '#6fe2f1', '#dffcff'];
  const wave = Math.sin(time * 9.3 + phase);
  const sway = wave * 2.2;
  const pulse = 1 + Math.sin(time * 15 + phase * 1.7) * 0.06;
  g.save();
  g.translate(Math.round(x), Math.round(y));
  g.scale(scale, scale * pulse);
  // 外焰
  const outer: Array<[number, number, number]> = [
    [0, 12, 2], [2, 11, 3], [5, 10, 2], [7, 9, 2], [9, 8, 2], [11, 6, 2], [13, 5, 2], [15, 4, 2], [17, 3, 2], [19, 2, 1],
  ];
  outer.forEach(([oy, w, h], i) => {
    const sx = Math.round(sway * (i / outer.length) + Math.sin(time * 12 + i * 0.7 + phase) * 0.8 * (i / outer.length));
    P(g, Math.round(-w / 2) + sx, -oy - h, w, h, cols[i < 2 ? 0 : i < 6 ? 1 : 2]);
  });
  // 中焰
  const mid: Array<[number, number, number]> = [
    [0, 8, 2], [2, 7, 2], [4, 6, 2], [6, 5, 2], [8, 4, 2], [10, 3, 2], [12, 2, 2], [14, 1, 2],
  ];
  mid.forEach(([oy, w, h], i) => {
    const sx = Math.round(sway * 0.65 * (i / mid.length));
    P(g, Math.round(-w / 2) + sx, -oy - h - 1, w, h, i < 3 ? cols[2] : cols[3]);
  });
  // 焰心
  const core: Array<[number, number, number]> = [[0, 4, 2], [2, 3, 2], [4, 2, 2], [6, 2, 2], [8, 1, 1]];
  core.forEach(([oy, w, h], i) => {
    const sx = Math.round(sway * 0.35 * (i / core.length));
    P(g, Math.round(-w / 2) + sx, -oy - h - 1, w, h, cols[4]);
  });
  // 分离的小火舌
  const tongue = Math.sin(time * 6.1 + phase) > 0.53;
  if (tongue) {
    const tx = Math.round(sway * 1.6) + 2;
    P(g, tx, -22, 2, 3, cols[1]);
    P(g, tx + 1, -24, 1, 2, cols[2]);
  }
  g.restore();
}

export function drawBeaconBack(g: G, s: Structure, time: number): void {
  if (!s.lit) return;
  const x = Math.round(s.x), y = Math.round(s.y - s.lift);
  const pulse = 0.78 + 0.22 * Math.sin(time * 3 + s.id);
  g.save();
  g.globalCompositeOperation = 'lighter';
  // 地面光环
  const halo = g.createRadialGradient(x, y + 5, 2, x, y + 5, 48);
  halo.addColorStop(0, `rgba(104, 226, 242, ${0.3 * pulse})`);
  halo.addColorStop(0.45, `rgba(90, 190, 232, ${0.13 * pulse})`);
  halo.addColorStop(1, 'rgba(90, 190, 232, 0)');
  g.fillStyle = halo;
  g.fillRect(x - 52, y - 42, 104, 92);
  // 冲天光柱
  const topY = y - 44;
  const beam = g.createLinearGradient(0, topY, 0, topY - 250);
  beam.addColorStop(0, 'rgba(190, 250, 255, 0.68)');
  beam.addColorStop(0.35, 'rgba(104, 226, 242, 0.34)');
  beam.addColorStop(0.75, 'rgba(90, 190, 232, 0.1)');
  beam.addColorStop(1, 'rgba(90, 190, 232, 0)');
  g.fillStyle = beam;
  g.globalAlpha = 0.85;
  g.fillRect(x - 3, topY - 250, 7, 250);
  g.globalAlpha = 0.4;
  g.fillRect(x - 10, topY - 190, 21, 190);
  g.globalAlpha = 0.2;
  g.fillRect(x - 18, topY - 140, 37, 140);
  // 上升光环
  for (let i = 0; i < 3; i++) {
    const t = ((time * 0.38 + i / 3) % 1);
    const ry = topY - 20 - t * 130;
    const w = 11 + t * 14;
    g.globalAlpha = (1 - t) * 0.5;
    g.fillStyle = '#9beeff';
    g.fillRect(Math.round(x - w / 2), Math.round(ry), Math.round(w), 2);
  }
  g.restore();
}

export function drawBeaconFront(g: G, s: Structure, time: number): void {
  const wy = s.y - s.lift;
  if (s.lit) {
    drawFlame(g, s.x, wy - 42, time, 1.5, 'beacon', s.id * 1.3 + 1);
    // 柱身符文发光
    const glow = 0.65 + 0.35 * Math.sin(time * 5 + s.id);
    g.save();
    g.globalCompositeOperation = 'lighter';
    P(g, Math.round(s.x - 2), Math.round(wy - 17), 4, 8, `rgba(126,233,243,${0.55 + 0.35 * glow})`);
    P(g, Math.round(s.x - 3), Math.round(wy - 14), 6, 2, `rgba(190,250,255,${0.8})`);
    P(g, Math.round(s.x - 1), Math.round(wy - 16), 2, 6, `rgba(223,252,255,${0.85})`);
    g.restore();
  } else {
    // 未点亮时微弱冷光
    g.save();
    g.globalCompositeOperation = 'lighter';
    P(g, Math.round(s.x - 1), Math.round(wy - 15), 2, 4, 'rgba(95,170,190,0.28)');
    g.restore();
  }
}

// ---------------------------------------------------------------------------
// 主角
// ---------------------------------------------------------------------------

const SKIN = '#f1c695';
const SKIN_SHADE = '#cf9c6c';
const HAIR = '#4a3026';
const HAIR_LIGHT = '#6f4b37';
const JACKET = '#e07b3c';
const JACKET_LIGHT = '#f29a55';
const JACKET_DARK = '#a95227';
const SCARF = '#d54848';
const SCARF_LIGHT = '#f06a62';
const SCARF_DARK = '#98313a';
const PANTS = '#3c445b';
const PANTS_DARK = '#2b3145';
const BOOT = '#4b2f22';
const BOOT_LIGHT = '#6d4630';

function drawHeldTool(g: G, tool: ToolId | null, time: number): void {
  // 手臂从原点沿 +x 方向伸出
  P(g, 0, -2, 8, 4, JACKET);
  P(g, 0, -2, 7, 1, JACKET_LIGHT);
  P(g, 0, 1, 7, 1, JACKET_DARK);
  P(g, 7, -2, 3, 4, SKIN);
  P(g, 7, 1, 3, 1, SKIN_SHADE);
  if (tool === 'axe') {
    P(g, 9, -1, 13, 2, '#5b3a22');
    P(g, 9, -1, 13, 1, '#b57c45');
    P(g, 19, -7, 4, 3, '#cbd4d1');
    P(g, 21, -8, 3, 5, '#eef3ef');
    P(g, 19, -4, 5, 4, '#98a4a4');
    P(g, 22, -3, 3, 6, '#cbd4d1');
    P(g, 24, -2, 2, 6, '#f7faf7');
    P(g, 21, 3, 3, 3, '#eef3ef');
    P(g, 20, 6, 3, 2, '#8b9798');
    P(g, 19, 7, 3, 2, '#5a6667');
    P(g, 20, -6, 1, 2, '#ffffff');
  } else if (tool === 'pickaxe') {
    P(g, 9, -1, 13, 2, '#5b3a22');
    P(g, 9, -1, 13, 1, '#b57c45');
    P(g, 20, -9, 3, 3, '#eef3ef');
    P(g, 19, -7, 4, 3, '#b6c1bf');
    P(g, 18, -5, 4, 2, '#8b9798');
    P(g, 20, -3, 3, 2, '#cbd4d1');
    P(g, 20, -1, 3, 2, '#8b9798');
    P(g, 20, 1, 4, 3, '#cbd4d1');
    P(g, 21, 4, 3, 3, '#eef3ef');
    P(g, 22, 7, 2, 2, '#657276');
    P(g, 23, -8, 1, 2, '#ffffff');
  } else if (tool === 'spear') {
    P(g, 9, -1, 27, 2, '#5b3a22');
    P(g, 9, -1, 27, 1, '#c48a52');
    P(g, 34, -2, 3, 4, '#8c2a35');
    P(g, 34, -2, 3, 1, '#ff8a92');
    P(g, 37, -2, 6, 4, '#cbd4d1');
    P(g, 37, 1, 5, 1, '#7f8c8e');
    P(g, 39, -2, 5, 2, '#f4f8f4');
    P(g, 41, 0, 4, 2, '#eef3ef');
    P(g, 43, -1, 3, 2, '#ffffff');
    P(g, 38, -1, 2, 1, '#ffffff');
    P(g, 45, 0, 1, 1, '#bfe7f3');
  } else if (tool === 'hoe') {
    P(g, 9, -1, 14, 2, '#5b3a22');
    P(g, 9, -1, 14, 1, '#b57c45');
    P(g, 21, -3, 4, 4, '#8b9798');
    P(g, 22, -6, 3, 3, '#cbd4d1');
    P(g, 22, -3, 2, 9, '#eef3ef');
    P(g, 24, -2, 2, 8, '#f7faf7');
    P(g, 22, 6, 4, 3, '#aab5b3');
    P(g, 24, 8, 2, 2, '#657276');
    P(g, 13, -2, 2, 4, '#d9b06d');
  } else if (tool === 'watercan') {
    P(g, 10, -2, 12, 11, '#547d8c');
    P(g, 11, -3, 10, 10, '#78a5b3');
    P(g, 11, -3, 2, 9, '#a8d0da');
    P(g, 12, -4, 9, 2, '#c9e6ec');
    P(g, 19, -6, 6, 2, '#6f97a5');
    P(g, 22, -5, 2, 3, '#6f97a5');
    P(g, 21, 0, 9, 3, '#6f97a5');
    P(g, 21, 0, 8, 1, '#a8d0da');
    P(g, 29, -3, 3, 4, '#c9e6ec');
    P(g, 15, 1, 4, 3, '#9ed36a');
    P(g, 16, 2, 2, 1, '#e0f3c2');
    P(g, 32, 1, 2, 2, '#8fe6ff');
    P(g, 34, 4, 1, 2, '#8fe6ff');
  } else if (tool === 'torch') {
    P(g, 9, -1, 15, 2, '#5b3a22');
    P(g, 9, -1, 15, 1, '#b57c45');
    P(g, 11, -2, 2, 4, '#d9b06d');
    P(g, 15, -2, 2, 4, '#8a5a30');
    const flick = Math.floor(time * 12) % 2;
    P(g, 21, -3, 5, 7, '#ff7a26');
    P(g, 23, -5, 3, 4 + flick, '#ff9a32');
    P(g, 24, -7, 2, 5, '#ff6b25');
    P(g, 24, -3, 2, 5, '#ffd35a');
    P(g, 25, -1, 2, 4, '#fff2b0');
    P(g, 27, -1, 2, 4, '#ff8a2e');
    P(g, 24, 2, 2, 2, '#ff5b23');
    P(g, 26, -6, 1, 2, '#ffb347');
  } else {
    // 空手挥拳：加一点动势像素
    P(g, 8, -2, 4, 5, SKIN);
    P(g, 8, 2, 4, 1, SKIN_SHADE);
    P(g, 10, -1, 3, 2, '#ffe0bc');
  }
}

export function drawPlayer(g: G, p: PlayerState, time: number, tool: ToolId | null, hasTorch = false): void {
  const x = Math.round(p.x), y = Math.round(p.y - p.lift);
  g.save();
  // 无敌帧闪烁
  if (p.iframe > 0 && p.dodgeT <= 0 && Math.floor(time * 22) % 2 === 0) g.globalAlpha = 0.55;
  if (p.hurtT > 0) g.filter = 'brightness(1.9) saturate(0.7)';
  groundShadow(g, x, y - 1, p.dodgeT > 0 ? 11 : 9, 3, 0.3);
  g.translate(x, y);
  const dodging = p.dodgeT > 0;
  if (dodging) {
    g.translate(0, 4);
    g.scale(1.14, 0.78);
  }
  const facing = p.facing >= 0 ? 1 : -1;
  const stride = p.moving && !dodging ? Math.sin(p.walk * 1.45) : 0;
  const stridePx = Math.round(stride * 1.7);
  const liftL = Math.max(0, stridePx);
  const liftR = Math.max(0, -stridePx);
  // 双腿（固定在地面）
  P(g, -5, -9, 4, 5 - liftL, PANTS);
  P(g, -5, -9, 1, 4 - liftL, '#4b5571');
  P(g, -6, -4 - liftL, 5, 3, BOOT);
  P(g, -6, -4 - liftL, 3, 1, BOOT_LIGHT);
  P(g, 1, -9, 4, 5 - liftR, PANTS_DARK);
  P(g, 2, -9, 1, 4 - liftR, PANTS);
  P(g, 1, -4 - liftR, 5, 3, BOOT);
  P(g, 1, -4 - liftR, 3, 1, BOOT_LIGHT);

  const bob = p.moving && !dodging ? (Math.floor(p.walk * 1.45) % 2 === 0 ? 0 : -1) : 0;
  g.save();
  g.translate(0, bob);
  // 被动携带的火把：挂在身后侧，不占快捷栏
  if (hasTorch && tool !== 'torch' && !dodging) {
    const tx = -facing * 9, ty = -16;
    P(g, tx, ty + 2, 2, 11, '#5b3a22');
    P(g, tx, ty + 2, 1, 9, '#b57c45');
    P(g, tx - 1, ty + 4, 4, 1, '#d9b06d');
    const fl = Math.floor(time * 11) % 2;
    P(g, tx - 2, ty - 2, 5, 4, '#ff7a26');
    P(g, tx - 1, ty - 4 - fl, 3, 4, '#ff9a32');
    P(g, tx, ty - 2, 2, 4, '#ffd35a');
    P(g, tx, ty - 1, 1, 2, '#fff2b0');
    P(g, tx + 1, ty - 6 - fl, 1, 2, '#ffb347');
  }
  // 围巾尾
  const wave = p.moving ? Math.round(Math.sin(p.walk * 1.45 + 0.8) * 1.5) : 0;
  const backX = -facing * 5;
  P(g, backX - (facing > 0 ? 3 : 0), -22, 4, 3, SCARF_DARK);
  P(g, backX - facing * 4 - (facing > 0 ? 2 : 0), -22 + wave, 3, 3, SCARF);
  P(g, backX - facing * 7 - (facing > 0 ? 1 : 0), -21 + wave * 2, 2, 2, SCARF_LIGHT);
  // 躯干
  P(g, -6, -20, 12, 10, JACKET_DARK);
  P(g, -5, -21, 10, 11, JACKET);
  P(g, -5, -21, 2, 8, JACKET_LIGHT);
  P(g, -4, -21, 7, 1, JACKET_LIGHT);
  P(g, 2, -20, 3, 7, JACKET_DARK);
  // 腰带与挎包
  P(g, -6, -12, 12, 2, '#6f4a2c');
  P(g, -1, -12, 2, 2, '#ffd36a');
  P(g, 3, -13, 4, 5, '#7a5434');
  P(g, 3, -13, 4, 1, '#b88958');
  P(g, 4, -11, 1, 2, '#ffd36a');
  // 左臂
  const armSwing = p.moving ? Math.round(stride * 1) : 0;
  P(g, -8, -19 + armSwing, 3, 7, JACKET_DARK);
  P(g, -8, -19 + armSwing, 1, 6, JACKET);
  P(g, -8, -12 + armSwing, 3, 3, SKIN);
  P(g, -8, -10 + armSwing, 3, 1, SKIN_SHADE);

  // 头部
  P(g, -5, -32, 10, 10, SKIN);
  P(g, -6, -31, 12, 6, SKIN);
  P(g, -6, -31, 1, 4, SKIN_SHADE);
  P(g, 5, -30, 1, 4, SKIN_SHADE);
  // 头发
  P(g, -5, -33, 10, 1, HAIR);
  P(g, -6, -32, 12, 3, HAIR);
  P(g, -6, -29, 2, 3, HAIR);
  P(g, 4, -29, 2, 2, HAIR);
  P(g, -2, -34, 4, 1, HAIR);
  P(g, -4, -32, 4, 1, HAIR_LIGHT);
  P(g, 2, -31, 2, 1, HAIR_LIGHT);
  // 五官
  const eyeShift = facing > 0 ? 1 : -1;
  const eye = '#2b1c17';
  P(g, -2 + eyeShift, -28, 1, 2, eye);
  P(g, 2 + eyeShift, -28, 1, 2, eye);
  P(g, -2 + eyeShift, -29, 1, 1, HAIR);
  P(g, 2 + eyeShift, -29, 1, 1, HAIR);
  if (facing > 0) P(g, 3, -25, 2, 1, '#eaa98d');
  else P(g, -4, -25, 2, 1, '#eaa98d');
  P(g, eyeShift, -24, 2, 1, '#9c6147');
  // 围巾
  P(g, -6, -23, 12, 3, SCARF);
  P(g, -5, -23, 8, 1, SCARF_LIGHT);
  P(g, 2, -22, 4, 2, SCARF_DARK);
  P(g, -2, -22, 3, 1, '#ff8a7d');
  // 持握工具的手臂
  const swinging = p.swingT > 0;
  if (tool || swinging) {
    const aim = swinging ? p.swingAim : p.aim;
    let angle = aim;
    if (swinging) {
      const t = clamp(1 - p.swingT / Math.max(0.001, p.swingDur), 0, 1);
      const ease = 1 - Math.pow(1 - t, 3);
      angle = p.swingAim + (-1.2 + ease * 2.15);
    }
    angle = Math.round(angle * 48) / 48;
    g.save();
    g.translate(facing * 3, -18);
    g.rotate(angle);
    drawHeldTool(g, swinging ? (p.swingTool as ToolId | null) : tool, time);
    g.restore();
  } else {
    P(g, 5, -19 - armSwing, 3, 7, JACKET);
    P(g, 6, -19 - armSwing, 2, 6, JACKET_LIGHT);
    P(g, 5, -12 - armSwing, 3, 3, SKIN);
    P(g, 5, -10 - armSwing, 3, 1, SKIN_SHADE);
  }
  g.restore();
  g.restore();
}

// ---------------------------------------------------------------------------
// 敌人
// ---------------------------------------------------------------------------

function drawSlime(g: G, time: number, seed: number, attacking: number): void {
  const wob = Math.sin(time * 6 + seed * 0.7) * 0.07 + (attacking > 0 ? 0.1 : 0);
  g.save();
  g.scale(1 + wob * 0.55, 1 - wob * 0.75);
  const rows: Array<[number, number]> = [
    [-2, 14], [-4, 18], [-6, 20], [-8, 20], [-10, 20], [-12, 16], [-14, 12], [-16, 6],
  ];
  for (const [yy, w] of rows) P(g, -w / 2 - 1, yy, w + 2, 2, '#211735');
  for (const [yy, w] of rows) P(g, -w / 2 + 1, yy - 1, w - 2, 2, '#513889');
  // 受光面
  P(g, -7, -15, 5, 2, '#7357b5');
  P(g, -9, -13, 4, 3, '#8e72ca');
  P(g, -8, -16, 2, 2, '#c3b2ef');
  P(g, -6, -12, 2, 2, '#7357b5');
  P(g, 2, -13, 5, 3, '#6a4eaa');
  P(g, 4, -12, 3, 2, '#442e78');
  P(g, -7, -9, 4, 2, '#664ba6');
  P(g, 4, -8, 3, 3, '#3e2a72');
  // 底部暗面
  P(g, -7, -4, 6, 2, '#3b2a6d');
  P(g, 2, -3, 5, 2, '#3b2a6d');
  // 滴落
  P(g, -9, -5, 2, 3, '#513889');
  P(g, 7, -6, 2, 2, '#442e78');
  // 眼睛
  P(g, -4, -11, 3, 3, '#ffe27a');
  P(g, -4, -11, 1, 1, '#fff6cf');
  P(g, -3, -10, 1, 2, '#5a3210');
  P(g, 2, -11, 3, 3, '#ffd257');
  P(g, 2, -11, 1, 1, '#fff6cf');
  P(g, 3, -10, 1, 2, '#5a3210');
  // 嘴
  P(g, -2, -6, 1, 1, '#ff7da8');
  P(g, -1, -5, 2, 1, '#ff7da8');
  P(g, 1, -6, 1, 1, '#ff7da8');
  P(g, -6, -17, 2, 2, '#b6a0ea');
  g.restore();
}

function drawWolf(g: G, time: number, seed: number, moving: boolean, attacking: number): void {
  const cyc = time * 9.5 + seed;
  const off1 = moving ? Math.round(Math.sin(cyc) * 2) : 0;
  const off2 = moving ? Math.round(Math.sin(cyc + Math.PI) * 2) : 0;
  // 尾巴
  const tw = Math.round(Math.sin(time * 4 + seed) * 1.5);
  P(g, -15, -15 + tw, 4, 3, '#171426');
  P(g, -18, -18 + tw, 4, 3, '#171426');
  P(g, -20, -21 + tw, 3, 4, '#171426');
  P(g, -16, -14 + tw, 3, 2, '#3c385e');
  P(g, -19, -17 + tw, 3, 2, '#2a2742');
  // 后腿
  P(g, -10 + off1, -10, 4, 8, '#1a1729');
  P(g, -10 + off1, -4, 4, 4, '#171426');
  P(g, -6 + off2, -10, 3, 8, '#26233c');
  P(g, -6 + off2, -4, 4, 4, '#171426');
  // 身体
  P(g, -7, -19, 13, 2, '#171426');
  P(g, -11, -18, 21, 2, '#171426');
  P(g, -13, -16, 24, 6, '#171426');
  P(g, -12, -10, 23, 3, '#171426');
  P(g, -10, -7, 19, 2, '#171426');
  P(g, -6, -18, 11, 2, '#3c385e');
  P(g, -10, -17, 18, 2, '#3c385e');
  P(g, -11, -15, 21, 5, '#3c385e');
  P(g, -10, -10, 19, 3, '#2f2c4c');
  P(g, -8, -7, 15, 1, '#25223d');
  // 背部鬃毛高光
  P(g, -9, -17, 10, 2, '#5d5889');
  P(g, -10, -15, 8, 2, '#5d5889');
  P(g, -8, -18, 4, 1, '#8380b5');
  P(g, 2, -17, 5, 2, '#5d5889');
  P(g, -6, -9, 12, 2, '#25223d');
  // 颈部与胸毛
  P(g, 5, -18, 7, 8, '#171426');
  P(g, 6, -17, 5, 7, '#504c7a');
  P(g, 7, -16, 3, 5, '#7773a4');
  P(g, 8, -11, 4, 3, '#3c385e');
  // 前腿
  P(g, 4 + off2, -10, 4, 8, '#2a2742');
  P(g, 4 + off2, -4, 4, 4, '#171426');
  P(g, 9 + off1, -10, 4, 8, '#3c385e');
  P(g, 10 + off1, -6, 3, 3, '#5d5889');
  P(g, 9 + off1, -4, 4, 4, '#171426');
  // 头部
  const lunge = attacking > 0 ? 1 : 0;
  g.translate(lunge, 0);
  P(g, 7, -24, 3, 4, '#171426');
  P(g, 12, -25, 3, 5, '#171426');
  P(g, 8, -23, 2, 3, '#3c385e');
  P(g, 8, -23, 1, 2, '#5d5889');
  P(g, 13, -24, 2, 4, '#3c385e');
  P(g, 13, -24, 1, 2, '#7773a4');
  P(g, 6, -21, 11, 2, '#171426');
  P(g, 7, -20, 9, 2, '#3c385e');
  P(g, 7, -18, 9, 5, '#3c385e');
  P(g, 13, -18, 8, 6, '#171426');
  P(g, 7, -19, 4, 3, '#5d5889');
  P(g, 8, -20, 3, 1, '#8380b5');
  P(g, 14, -17, 7, 3, '#5d5889');
  P(g, 15, -18, 5, 2, '#7773a4');
  P(g, 19, -16, 3, 3, '#171426');
  P(g, 19, -16, 1, 1, '#7773a4');
  P(g, 14, -13, 7, 2, '#2a2742');
  P(g, 15, -14, 2, 3, '#f3ead7');
  P(g, 18, -14, 1, 2, '#f3ead7');
  // 眼睛
  P(g, 11, -19, 3, 3, '#ff8a4a');
  P(g, 11, -19, 1, 1, '#fff2c2');
  P(g, 13, -18, 1, 1, '#ffcf7a');
  // 耳朵内
  P(g, 8, -22, 1, 1, '#1a1729');
}

function drawBrute(g: G, time: number, seed: number, attacking: number): void {
  const bob = Math.round(Math.sin(time * 3 + seed) * 1);
  const ty = -bob;
  const O = '#14191a', D = '#232b29', B = '#38463d', M = '#4c5e4e', MO = '#688458', HI = '#8ba772';
  const CR = '#ff4fa3', CRH = '#ffa8d4', EYE = '#ffe0f2';
  // 后臂
  P(g, -20, -28, 8, 19, O);
  P(g, -19, -27, 5, 17, B);
  P(g, -18, -25, 2, 10, M);
  P(g, -20, -12, 9, 8, O);
  P(g, -19, -11, 7, 6, M);
  P(g, -18, -10, 2, 2, MO);
  P(g, -16, -8, 2, 3, D);
  // 腿
  P(g, -12, -13, 9, 13, O);
  P(g, -11, -12, 7, 11, B);
  P(g, -11, -6, 7, 3, M);
  P(g, 3, -13, 9, 13, O);
  P(g, 4, -12, 7, 11, B);
  P(g, 4, -6, 7, 3, M);
  P(g, -13, -3, 11, 3, O);
  P(g, -12, -3, 9, 2, D);
  P(g, 3, -3, 11, 3, O);
  P(g, 4, -3, 9, 2, D);
  P(g, -10, -2, 2, 1, MO);
  P(g, 8, -2, 2, 1, MO);
  // 躯干
  P(g, -9, -36 + ty, 18, 3, O);
  P(g, -13, -33 + ty, 26, 5, O);
  P(g, -15, -28 + ty, 30, 15, O);
  P(g, -13, -13 + ty, 26, 5, O);
  P(g, -8, -35 + ty, 16, 3, B);
  P(g, -12, -32 + ty, 24, 4, B);
  P(g, -13, -28 + ty, 26, 13, B);
  P(g, -11, -15 + ty, 22, 3, D);
  // 苔藓与高光
  P(g, -11, -33 + ty, 9, 3, MO);
  P(g, -13, -29 + ty, 8, 4, MO);
  P(g, -11, -32 + ty, 4, 2, HI);
  P(g, -8, -27 + ty, 3, 2, HI);
  P(g, -12, -25 + ty, 3, 3, M);
  P(g, 5, -32 + ty, 5, 3, M);
  P(g, 8, -26 + ty, 4, 6, D);
  // 腹部石板
  P(g, -6, -17 + ty, 12, 2, M);
  P(g, -6, -17 + ty, 5, 1, MO);
  P(g, -4, -14 + ty, 8, 2, D);
  // 发光裂纹
  P(g, -2, -30 + ty, 2, 5, CR);
  P(g, 0, -25 + ty, 2, 4, CR);
  P(g, -5, -24 + ty, 3, 2, CR);
  P(g, 1, -21 + ty, 4, 2, CR);
  P(g, 4, -19 + ty, 2, 4, CR);
  P(g, -7, -20 + ty, 2, 3, CR);
  P(g, -2, -29 + ty, 1, 2, CRH);
  P(g, 0, -24 + ty, 1, 2, CRH);
  P(g, 2, -21 + ty, 2, 1, CRH);
  P(g, -5, -24 + ty, 1, 1, CRH);
  // 肩甲
  P(g, 6, -34 + ty, 8, 4, M);
  P(g, 6, -34 + ty, 4, 2, MO);
  P(g, 11, -31 + ty, 4, 5, B);
  P(g, 8, -36 + ty, 4, 2, O);
  // 头部
  P(g, -2, -43 + ty, 12, 3, O);
  P(g, -4, -41 + ty, 15, 9, O);
  P(g, 1, -33 + ty, 10, 4, O);
  P(g, -1, -42 + ty, 10, 2, B);
  P(g, -3, -40 + ty, 13, 7, B);
  P(g, -2, -34 + ty, 8, 3, D);
  P(g, 0, -41 + ty, 5, 2, MO);
  P(g, -2, -38 + ty, 3, 2, M);
  // 角
  P(g, -1, -47 + ty, 3, 5, O);
  P(g, 0, -48 + ty, 3, 3, M);
  P(g, 1, -49 + ty, 2, 2, HI);
  P(g, 7, -47 + ty, 3, 5, O);
  P(g, 8, -48 + ty, 3, 3, M);
  P(g, 9, -49 + ty, 2, 2, HI);
  // 獠牙
  P(g, 5, -36 + ty, 1, 4, '#e9e1cb');
  P(g, 8, -36 + ty, 2, 5, '#e9e1cb');
  P(g, 9, -37 + ty, 2, 2, '#fff7e2');
  // 眼睛与眉骨
  P(g, 1, -40 + ty, 4, 1, D);
  P(g, 6, -40 + ty, 3, 1, D);
  P(g, 2, -39 + ty, 3, 2, EYE);
  P(g, 2, -39 + ty, 1, 1, '#ffffff');
  P(g, 6, -39 + ty, 3, 2, '#ff8ac6');
  P(g, 7, -38 + ty, 1, 1, EYE);
  // 前臂（带攻击前挥）
  g.save();
  g.translate(9, -29 + ty);
  const armAng = attacking > 0 ? -0.62 * Math.min(1, attacking * 3) : Math.sin(time * 2.6 + seed) * 0.08;
  g.rotate(armAng - 0.12);
  P(g, -4, 0, 11, 7, O);
  P(g, -3, 1, 9, 5, M);
  P(g, -3, 1, 5, 2, MO);
  P(g, -1, 4, 8, 12, O);
  P(g, 0, 5, 6, 10, B);
  P(g, 1, 5, 2, 7, HI);
  P(g, -1, 14, 11, 8, O);
  P(g, 0, 15, 9, 6, M);
  P(g, 1, 16, 5, 2, MO);
  P(g, 3, 19, 3, 2, D);
  P(g, 4, 16, 2, 3, CR);
  P(g, 6, 17, 1, 2, CRH);
  P(g, 0, 18, 2, 2, CR);
  g.restore();
}

interface WardenPalette {
  O: string; D: string; B: string; M: string; HI: string;
  GD: string; GL: string; GH: string; CY: string; CL: string; CW: string;
}

const GUARDIAN_PALETTE: WardenPalette = {
  O: '#11181a', D: '#1e292c', B: '#2d3c40', M: '#455a5e', HI: '#76908f',
  GD: '#9c621f', GL: '#ffcf6e', GH: '#fff0b8', CY: '#4cc2dd', CL: '#9ceef8', CW: '#ffffff',
};

const BOSS_PALETTES: WardenPalette[] = [
  { // 惊蛰 · 春雷巨像：雷金与亮青
    O: '#12171d', D: '#1b2632', B: '#273a4e', M: '#3f5d7c', HI: '#78a2c4',
    GD: '#b8862a', GL: '#ffe36e', GH: '#fff6c8', CY: '#ffe36e', CL: '#fff3a8', CW: '#ffffff',
  },
  { // 夜魇 · 蚀月魔像：月紫与玫红
    O: '#160f20', D: '#231934', B: '#38294f', M: '#5a4480', HI: '#9a7ec4',
    GD: '#9c6b2a', GL: '#ffb0e8', GH: '#ffe0f5', CY: '#ff7ad9', CL: '#ffc4ef', CW: '#ffffff',
  },
  { // 霜牙 · 凛冬领主：冰蓝与霜白
    O: '#0f1a20', D: '#18303a', B: '#294a57', M: '#456f7f', HI: '#8ec8d4',
    GD: '#8aa7b5', GL: '#d9f7ff', GH: '#ffffff', CY: '#9ceef8', CL: '#e6fdff', CW: '#ffffff',
  },
  { // 熔渊 · 炎心巨像：赤铜与熔金
    O: '#1c0f0c', D: '#2d1611', B: '#4a2116', M: '#7a341d', HI: '#c4683a',
    GD: '#a65a1e', GL: '#ffbe5c', GH: '#fff0c4', CY: '#ff7a3c', CL: '#ffd257', CW: '#ffffff',
  },
  { // 沧澜 · 潮汐魔像：深海青与珍珠白
    O: '#0b181e', D: '#122b34', B: '#1d4652', M: '#2f6f7d', HI: '#7fc6cf',
    GD: '#8b9fa4', GL: '#c9fbff', GH: '#ffffff', CY: '#54e0e8', CL: '#c4fbff', CW: '#ffffff',
  },
];

function drawGuardian(g: G, time: number, seed: number, attacking: number, slam: number, pal: WardenPalette = GUARDIAN_PALETTE): void {
  const bob = Math.round(Math.sin(time * 2.4 + seed) * 1);
  const ty = -bob;
  const { O, D, B, M, HI, GD, GL, GH, CY, CL, CW } = pal;
  // 后臂
  P(g, -26, -35 + ty, 9, 22, O);
  P(g, -25, -34 + ty, 6, 20, B);
  P(g, -24, -32 + ty, 2, 11, M);
  P(g, -27, -16 + ty, 11, 10, O);
  P(g, -26, -15 + ty, 9, 8, M);
  P(g, -25, -14 + ty, 4, 3, HI);
  P(g, -24, -9 + ty, 6, 2, D);
  // 腿
  P(g, -14, -15, 11, 15, O);
  P(g, -13, -14, 9, 13, B);
  P(g, -13, -8, 9, 4, M);
  P(g, -13, -3, 11, 3, O);
  P(g, -12, -3, 9, 2, D);
  P(g, -10, -2, 3, 1, GL);
  P(g, 4, -15, 11, 15, O);
  P(g, 5, -14, 9, 13, B);
  P(g, 5, -8, 9, 4, M);
  P(g, 5, -3, 11, 3, O);
  P(g, 6, -3, 9, 2, D);
  P(g, 8, -2, 3, 1, GL);
  // 躯干
  P(g, -11, -41 + ty, 22, 4, O);
  P(g, -16, -37 + ty, 32, 6, O);
  P(g, -18, -31 + ty, 36, 17, O);
  P(g, -15, -14 + ty, 30, 5, O);
  P(g, -10, -40 + ty, 20, 4, B);
  P(g, -15, -36 + ty, 30, 5, B);
  P(g, -16, -31 + ty, 32, 15, B);
  P(g, -14, -17 + ty, 28, 4, D);
  // 肩甲与石甲板
  P(g, -17, -36 + ty, 11, 5, M);
  P(g, -16, -35 + ty, 5, 2, HI);
  P(g, 5, -36 + ty, 12, 5, M);
  P(g, 7, -35 + ty, 5, 2, HI);
  P(g, -12, -28 + ty, 8, 3, M);
  P(g, -11, -27 + ty, 3, 1, HI);
  P(g, 4, -27 + ty, 8, 5, D);
  P(g, 9, -28 + ty, 3, 2, M);
  P(g, -10, -25 + ty, 4, 6, D);
  P(g, -4, -22 + ty, 8, 2, M);
  // 金色符文腰带
  P(g, -17, -18 + ty, 34, 3, GD);
  P(g, -16, -18 + ty, 32, 1, GL);
  P(g, -6, -18 + ty, 5, 3, GH);
  P(g, 7, -18 + ty, 4, 3, GH);
  // 胸口星核
  P(g, 0, -32 + ty, 4, 2, D);
  P(g, -1, -30 + ty, 6, 2, CY);
  P(g, -3, -28 + ty, 10, 4, CY);
  P(g, -2, -24 + ty, 8, 4, CL);
  P(g, 1, -27 + ty, 2, 7, CW);
  P(g, 0, -20 + ty, 4, 2, '#2c8ca8');
  // 裂纹青光
  P(g, -9, -32 + ty, 2, 5, CY);
  P(g, -12, -26 + ty, 3, 2, CY);
  P(g, -10, -23 + ty, 2, 3, '#2c8ca8');
  P(g, 7, -31 + ty, 2, 4, CY);
  P(g, 10, -27 + ty, 2, 3, CY);
  P(g, 8, -22 + ty, 2, 3, '#2c8ca8');
  // 头部：石盔与王冠
  P(g, -6, -48 + ty, 12, 4, O);
  P(g, -8, -45 + ty, 16, 10, O);
  P(g, -5, -36 + ty, 11, 3, O);
  P(g, -5, -47 + ty, 10, 3, B);
  P(g, -7, -44 + ty, 14, 8, B);
  P(g, -4, -37 + ty, 9, 3, D);
  P(g, -2, -46 + ty, 5, 2, M);
  P(g, -3, -42 + ty, 4, 1, D);
  P(g, 1, -42 + ty, 4, 1, D);
  P(g, -3, -41 + ty, 3, 2, CY);
  P(g, -2, -41 + ty, 1, 1, CW);
  P(g, 2, -41 + ty, 3, 2, CY);
  P(g, 3, -41 + ty, 1, 1, CW);
  P(g, -1, -37 + ty, 3, 1, '#2c8ca8');
  // 金冠尖角
  P(g, -6, -51 + ty, 2, 4, GD);
  P(g, -6, -52 + ty, 2, 2, GL);
  P(g, -1, -54 + ty, 2, 6, GD);
  P(g, -1, -56 + ty, 2, 3, GH);
  P(g, 4, -51 + ty, 2, 4, GD);
  P(g, 4, -52 + ty, 2, 2, GL);
  if (slam > 0) {
    P(g, -2, -58 + ty, 4, 2, CW);
    P(g, -8, -56 + ty, 2, 2, CL);
    P(g, 6, -56 + ty, 2, 2, CL);
  }
  // 前臂与巨拳：蓄力时高举，普通时攻击前挥 / 垂在身侧
  g.save();
  if (slam > 0) {
    g.translate(11, -35 + ty);
    g.rotate(-1.18 - slam * 0.42);
  } else {
    g.translate(14, -31 + ty);
    const swing = attacking > 0 ? -0.8 * Math.min(1, attacking * 3) : Math.sin(time * 2 + seed) * 0.07;
    g.rotate(swing);
  }
  P(g, -4, -2, 12, 8, O);
  P(g, -3, -1, 10, 6, M);
  P(g, -1, 0, 5, 3, HI);
  P(g, -2, 5, 9, 13, O);
  P(g, -1, 6, 7, 11, B);
  P(g, 1, 7, 2, 8, HI);
  P(g, -4, 16, 14, 11, O);
  P(g, -3, 17, 12, 9, M);
  P(g, -2, 18, 5, 4, HI);
  P(g, 5, 19, 4, 6, B);
  P(g, -4, 23, 14, 3, GD);
  P(g, -3, 23, 12, 1, GL);
  P(g, -1, 21, 3, 2, CY);
  P(g, 2, 22, 2, 2, CL);
  if (slam > 0) P(g, 2, 18, 4, 3, CW);
  g.restore();
}

function drawBoss(g: G, time: number, seed: number, attacking: number, slam: number, variant: number): void {
  const total = BOSS_PALETTES.length;
  const v = ((variant % total) + total) % total;
  const pal = BOSS_PALETTES[v];
  const pulse = 0.5 + 0.5 * Math.sin(time * 4 + seed);
  const auraCols = ['#ffe36e', '#ff7ad9', '#bfefff', '#ff9a4c', '#6fe9f0'];
  const aura2s = ['#9ceef8', '#c4a2ff', '#ffffff', '#ffd257', '#c9fbff'];
  const auraCol = auraCols[v] ?? '#ffe36e';
  const aura2 = aura2s[v] ?? '#9ceef8';
  // 环绕的元素光点
  for (let i = 0; i < 6; i++) {
    const a = time * (0.9 + v * 0.15) + i * (Math.PI / 3);
    const rx = 30 + Math.sin(time * 2 + i) * 3;
    const px = Math.round(Math.cos(a) * rx) - 1;
    const py = Math.round(-34 + Math.sin(a) * 12) - 1;
    P(g, px, py, 2 + (i % 2), 2, i % 2 ? auraCol : aura2);
  }
  // 王冠雷光 / 月华 / 冰晶
  P(g, Math.round(Math.sin(time * 2.2 + seed) * 3) - 2, -86 + Math.round(Math.sin(time * 3 + seed) * 2), 4, 3, auraCol);
  P(g, -20, -54, 3, 3, aura2);
  P(g, 18, -56 + Math.round(pulse * 2), 3, 3, auraCol);
  g.save();
  g.scale(1.26, 1.26);
  drawGuardian(g, time, seed, attacking, slam, pal);
  g.restore();
  if (slam > 0) {
    g.save();
    g.globalAlpha = 0.55 + 0.35 * pulse;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + time * 2.4;
      P(g, Math.round(Math.cos(a) * (38 + slam * 8)) - 1, Math.round(-36 + Math.sin(a) * 16) - 1, 3, 3, i % 2 ? auraCol : aura2);
    }
    g.restore();
  }
}

function enemyBarHeight(kind: Enemy['kind']): number {
  return kind === 'boss' ? 88 : kind === 'guardian' ? 64 : kind === 'brute' ? 56 : kind === 'wolf' ? 30 : 23;
}

export function drawEnemy(g: G, e: Enemy, time: number): void {
  if (e.dead && e.deathT >= 0.46) return;
  const x = Math.round(e.x), y = Math.round(e.y - e.lift);
  const spawn = clamp(e.spawnT / 0.35, 0, 1);
  g.save();
  let alpha = spawn;
  if (e.dead) alpha = Math.max(0, 1 - e.deathT / 0.45);
  g.globalAlpha *= alpha;
  if (e.kind === 'boss') groundShadow(g, x, y - 1, 24, 8, 0.4);
  else if (e.kind === 'guardian') groundShadow(g, x, y - 1, 19, 6, 0.36);
  else if (e.kind === 'brute') groundShadow(g, x, y - 1, 16, 5, 0.32);
  else if (e.kind === 'wolf') groundShadow(g, x, y - 1, 12, 4, 0.3);
  else groundShadow(g, x, y - 1, 10, 3, 0.3);
  g.translate(x, y);
  if (e.dead) {
    const t = clamp(e.deathT / 0.45, 0, 1);
    g.scale(1 + t * 0.45, Math.max(0.12, 1 - t * 0.85));
  }
  if (spawn < 1) g.scale(1, 0.4 + 0.6 * spawn);
  if (e.hitFlash > 0 && !e.dead) g.filter = 'brightness(0) invert(1)';
  const face = e.facing >= 0 ? 1 : -1;
  g.scale(face, 1);
  if (e.kind === 'slime') drawSlime(g, time, e.id, e.attacking);
  else if (e.kind === 'wolf') drawWolf(g, time, e.id, e.moving, e.attacking);
  else if (e.kind === 'brute') drawBrute(g, time, e.id, e.attacking);
  else if (e.kind === 'guardian') drawGuardian(g, time, e.id, e.attacking, e.slamCharge > 0 ? clamp(e.slamCharge / 0.62, 0, 1) : 0);
  else drawBoss(g, time, e.id, e.attacking, e.slamCharge > 0 ? clamp(e.slamCharge / 0.62, 0, 1) : 0, (e.guardianRuin ?? 1) - 1);
  g.restore();

  if (!e.dead && e.hp < e.maxHp && e.spawnT > 0.2) {
    const bw = e.kind === 'boss' ? 58 : e.kind === 'guardian' ? 42 : e.kind === 'brute' ? 34 : e.kind === 'wolf' ? 24 : 20;
    const bx = Math.round(x - bw / 2);
    const by = Math.round(y - enemyBarHeight(e.kind));
    P(g, bx - 1, by - 1, bw + 2, 4, 'rgba(16,12,16,0.82)');
    P(g, bx, by, Math.max(1, Math.round((bw * e.hp) / e.maxHp)), 2, '#ff5e75');
  }
}

// ---------------------------------------------------------------------------
// 远古遗迹与补给箱
// ---------------------------------------------------------------------------

function makeRuinPillar(variant: number): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(32, 68);
  const tall = variant === 0 ? 46 : variant === 1 ? 34 : 22;
  groundShadow(g, 16, 60, 13, 4, 0.32);
  // 基座
  P(g, 4, 55, 24, 8, '#1b2426');
  P(g, 6, 52, 20, 6, '#44565a');
  P(g, 7, 52, 15, 2, '#6c8586');
  P(g, 8, 49, 16, 4, '#5a6f72');
  P(g, 9, 49, 7, 2, '#8aa3a3');
  // 柱身
  const top = 50 - tall;
  P(g, 9, top, 14, tall, '#1b2426');
  P(g, 10, top, 11, tall, '#3d5054');
  P(g, 11, top, 4, tall, '#5f7a7d');
  P(g, 12, top, 2, tall, '#86a09f');
  P(g, 18, top, 3, tall, '#273538');
  // 金箍与符文
  P(g, 9, top + 5, 14, 2, '#9c621f');
  P(g, 10, top + 5, 8, 1, '#ffcf6e');
  P(g, 9, top + Math.floor(tall * 0.55), 14, 2, '#9c621f');
  P(g, 10, top + Math.floor(tall * 0.55), 5, 1, '#ffcf6e');
  const ry = top + Math.max(9, Math.floor(tall * 0.25));
  P(g, 15, ry, 2, 6, '#6fe2f1');
  P(g, 13, ry + 2, 6, 2, '#6fe2f1');
  P(g, 16, ry + 3, 1, 2, '#e8fdff');
  // 柱头 / 断口
  if (variant === 0) {
    P(g, 7, top - 4, 18, 4, '#1b2426');
    P(g, 6, top - 6, 20, 3, '#5a6f72');
    P(g, 8, top - 8, 16, 2, '#8aa3a3');
    P(g, 12, top - 11, 8, 3, '#ffcf6e');
    P(g, 13, top - 12, 4, 1, '#fff0b8');
  } else {
    P(g, 9, top - 2, 6, 3, '#3d5054');
    P(g, 16, top - 1, 5, 2, '#2d3c40');
    P(g, 10, top - 3, 3, 2, '#6c8586');
    P(g, 21, top + 3, 3, 4, '#273538');
  }
  // 苔藓与藤蔓
  P(g, 10, 42, 4, 3, '#4f7c43');
  P(g, 11, 41, 2, 2, '#7fb562');
  P(g, 19, 50, 3, 2, '#4f7c43');
  P(g, 12, 54, 2, 3, '#5b8a4a');
  return canvas;
}

const ruinPillarSprites = [makeRuinPillar(0), makeRuinPillar(1), makeRuinPillar(2)];

export function getRuinPillarSprite(variant: number): HTMLCanvasElement {
  return ruinPillarSprites[((variant % 3) + 3) % 3];
}

function makeRuinAltar(): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(36, 38);
  groundShadow(g, 18, 34, 17, 5, 0.34);
  // 三层石台
  P(g, 4, 28, 28, 8, '#1b2426');
  P(g, 6, 26, 24, 6, '#44565a');
  P(g, 7, 26, 9, 2, '#6c8586');
  P(g, 8, 22, 20, 5, '#5a6f72');
  P(g, 9, 22, 9, 2, '#8aa3a3');
  P(g, 12, 19, 12, 4, '#2d3c40');
  P(g, 13, 19, 10, 2, '#6d8788');
  // 金纹与符文槽
  P(g, 9, 28, 18, 2, '#9c621f');
  P(g, 10, 28, 9, 1, '#ffcf6e');
  P(g, 16, 24, 4, 5, '#2c5a62');
  P(g, 17, 25, 2, 3, '#6fe2f1');
  P(g, 12, 31, 3, 2, '#6fe2f1');
  P(g, 21, 31, 3, 2, '#6fe2f1');
  return canvas;
}

const ruinAltarSprite = makeRuinAltar();

function drawCoreCrystal(g: G, cx: number, cy: number, time: number, bright: boolean, reward: MaterialId = 'core'): void {
  const pulse = 0.5 + 0.5 * Math.sin(time * 5);
  const pal = reward === 'flameHeart'
    ? { hi: '#ffe9a8', a: '#ffbe5c', b: '#ff8a3c', c: '#e2551f', d: '#b03a16', e: '#7a2711', glow: '255, 150, 70', glint: '#fff3c4', dimA: '#ffcf8a', dimB: '#c27a4a', dimC: '#8a4a2a', dimD: '#69351c', dimE: '#4d2613' }
    : reward === 'tideHeart'
    ? { hi: '#f2ffff', a: '#8ff4ff', b: '#54e0e8', c: '#2fa8bd', d: '#1d768f', e: '#14566b', glow: '111, 230, 241', glint: '#e6fdff', dimA: '#9fdfe8', dimB: '#6fb9c4', dimC: '#4f97a4', dimD: '#3d7a85', dimE: '#2c5c66' }
    : { hi: '#b8f6fd', a: '#6fe2f1', b: '#4cc2dd', c: '#2c8ca8', d: '#1c6178', e: '#174c5f', glow: '111, 226, 241', glint: '#fff3c4', dimA: '#7a9fa4', dimB: '#4f7f86', dimC: '#3f6c73', dimD: '#315a61', dimE: '#26484f' };
  if (bright) {
    g.save();
    g.globalCompositeOperation = 'lighter';
    P(g, cx - 16 - pulse * 3, cy - 2, 32 + pulse * 6, 4, `rgba(${pal.glow}, 0.18)`);
    P(g, cx - 2, cy - 17 - pulse * 3, 4, 34 + pulse * 6, `rgba(${pal.glow}, 0.18)`);
    g.restore();
  }
  P(g, cx - 2, cy - 13, 4, 4, bright ? pal.hi : pal.dimA);
  P(g, cx - 5, cy - 9, 10, 5, bright ? pal.a : pal.dimB);
  P(g, cx - 6, cy - 4, 12, 5, bright ? pal.b : pal.dimC);
  P(g, cx - 4, cy + 1, 8, 5, bright ? pal.c : pal.dimD);
  P(g, cx - 2, cy + 6, 4, 4, bright ? pal.d : pal.dimE);
  if (bright) {
    P(g, cx - 2, cy - 8, 3, 8, '#ffffff');
    P(g, cx + 3, cy - 2, 2, 2, pal.glint);
    const a = time * 2.4;
    for (let i = 0; i < 2; i++) {
      const ang = a + i * Math.PI;
      P(g, Math.round(cx + Math.cos(ang) * 13) - 1, Math.round(cy + Math.sin(ang) * 5) - 1, 3, 3, pal.glint);
    }
  } else {
    P(g, cx - 1, cy - 6, 2, 4, 'rgba(180, 240, 248, 0.4)');
  }
}

/** 绘制遗迹的符文石环地面（绘制在实体之前）。 */
export function drawRuinGround(g: G, ruin: RuinSite, time: number): void {
  const x = Math.round(ruin.x), y = Math.round(ruin.y - ruin.lift);
  const pulse = 0.5 + 0.5 * Math.sin(time * 2.4 + ruin.id);
  g.save();
  // 外圈阴影与石板环
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    P(g, Math.round(x + Math.cos(a) * 54) - 4, Math.round(y + Math.sin(a) * 33) - 2, 9, 5, 'rgba(20, 30, 28, 0.28)');
  }
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    P(g, Math.round(x + Math.cos(a) * 46) - 3, Math.round(y + Math.sin(a) * 28) - 2, 7, 4, 'rgba(92, 116, 110, 0.55)');
  }
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    P(g, Math.round(x + Math.cos(a) * 37) - 2, Math.round(y + Math.sin(a) * 22) - 1, 5, 3, 'rgba(130, 156, 148, 0.45)');
  }
  // 内圈符文：未取走时亮起，守卫已击败后转为金色
  if (!ruin.coreTaken) {
    const rgb = ruin.guardianDefeated ? '255, 207, 110' : ruin.reward === 'flameHeart' ? '255, 150, 76' : ruin.reward === 'tideHeart' ? '96, 230, 241' : '111, 226, 241';
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + time * (ruin.guardianDefeated ? 0.25 : 0.1);
      P(g, Math.round(x + Math.cos(a) * 27) - 2, Math.round(y + Math.sin(a) * 16) - 2, 5, 4, `rgba(${rgb}, ${(0.4 + 0.35 * pulse).toFixed(3)})`);
    }
    const glow = ruin.guardianDefeated ? '#ffe29a' : ruin.reward === 'flameHeart' ? '#ffb066' : ruin.reward === 'tideHeart' ? '#8ff4ff' : '#8feaf5';
    g.globalAlpha = 0.36 + 0.3 * pulse;
    P(g, x - 2, y - 16, 4, 32, glow);
    P(g, x - 16, y - 2, 32, 4, glow);
    P(g, x - 6, y - 6, 12, 12, glow);
    P(g, x - 3, y - 3, 6, 6, '#ffffff');
    g.globalAlpha = 1;
  } else {
    P(g, x - 5, y - 5, 10, 10, 'rgba(70, 82, 78, 0.35)');
  }
  // 四角小符石
  const cornerCol = ruin.coreTaken ? 'rgba(90, 100, 96, 0.45)' : ruin.guardianDefeated ? '#ffcf6e' : ruin.reward === 'flameHeart' ? '#ff9a4c' : ruin.reward === 'tideHeart' ? '#6fe9f0' : '#6fe2f1';
  for (const [dx, dy] of [[-34, -18], [34, -18], [-34, 18], [34, 18]] as Array<[number, number]>) {
    P(g, x + dx - 3, y + dy - 2, 7, 5, 'rgba(20, 28, 26, 0.5)');
    P(g, x + dx - 2, y + dy - 1, 4, 3, cornerCol);
  }
  g.restore();
}

/** 绘制遗迹祭坛与悬浮星核（按 y 排序绘制）。 */
export function drawRuinAltar(g: G, ruin: RuinSite, time: number): void {
  const x = Math.round(ruin.x), y = Math.round(ruin.y - ruin.lift);
  g.save();
  g.drawImage(ruinAltarSprite, x - 18, y - 34);
  const cx = x;
  const cy = Math.round(y - 48 + Math.sin(time * 2.6 + ruin.id) * 2);
  if (!ruin.coreTaken) {
    if (!ruin.guardianDefeated) {
      const pulse = 0.5 + 0.5 * Math.sin(time * 4 + ruin.id);
      g.globalAlpha = 0.5 + 0.3 * pulse;
      P(g, cx - 13, cy - 2, 6, 3, '#ff8a7a');
      P(g, cx + 7, cy - 2, 6, 3, '#ff8a7a');
      P(g, cx - 2, cy - 20, 4, 5, '#ffd0b8');
      P(g, cx - 2, cy + 14, 4, 5, '#ff8a7a');
      g.globalAlpha = 1;
      drawCoreCrystal(g, cx, cy, time, false, ruin.reward);
    } else {
      drawCoreCrystal(g, cx, cy, time, true, ruin.reward);
    }
  } else {
    P(g, cx - 2, cy + 8, 4, 2, 'rgba(111, 226, 241, 0.35)');
  }
  g.restore();
}

function makeSupplyCache(opened: boolean): HTMLCanvasElement {
  const { canvas, g } = makeCanvas(28, 30);
  groundShadow(g, 14, 26, 12, 3.5, 0.3);
  if (opened) {
    P(g, 4, 6, 20, 6, '#2a1c12');
    P(g, 5, 7, 18, 4, '#9c6636');
    P(g, 6, 7, 16, 1, '#d09a5e');
    P(g, 4, 12, 20, 3, '#3a2819');
    P(g, 3, 15, 22, 11, '#2a1c12');
    P(g, 4, 16, 20, 9, '#8a5a33');
    P(g, 5, 18, 18, 2, '#5a3a22');
    P(g, 6, 16, 3, 9, '#b97a28');
    P(g, 19, 16, 3, 9, '#b97a28');
    P(g, 7, 16, 1, 9, '#c99159');
    P(g, 20, 16, 1, 9, '#c99159');
    P(g, 12, 19, 4, 4, '#3f6c73');
  } else {
    P(g, 3, 12, 22, 14, '#2a1c12');
    P(g, 4, 13, 20, 12, '#8a5a33');
    P(g, 5, 14, 18, 3, '#bd834c');
    P(g, 5, 22, 18, 3, '#5a3a22');
    P(g, 3, 8, 22, 6, '#2a1c12');
    P(g, 4, 9, 20, 5, '#9c6636');
    P(g, 5, 9, 18, 2, '#d09a5e');
    P(g, 6, 8, 3, 18, '#b97a28');
    P(g, 19, 8, 3, 18, '#b97a28');
    P(g, 6, 8, 1, 18, '#ffcf6e');
    P(g, 20, 8, 1, 18, '#ffcf6e');
    P(g, 11, 15, 6, 5, '#8a5a33');
    P(g, 12, 16, 4, 3, '#6fe2f1');
    P(g, 13, 16, 2, 2, '#ffffff');
    P(g, 12, 7, 4, 2, '#b97a28');
  }
  return canvas;
}

const cacheSprites = [makeSupplyCache(false), makeSupplyCache(true)];

/** 绘制可交互的旅行者补给箱。 */
export function drawSupplyCache(g: G, cache: CacheSite, time: number): void {
  const x = Math.round(cache.x), y = Math.round(cache.y - cache.lift);
  g.save();
  g.drawImage(cacheSprites[cache.opened ? 1 : 0], x - 14, y - 26);
  if (!cache.opened) {
    const pulse = 0.5 + 0.5 * Math.sin(time * 3.2 + cache.id * 1.7);
    g.globalCompositeOperation = 'lighter';
    P(g, x - 1, y - 30 - Math.round(pulse * 2), 2, 2, 'rgba(186, 246, 253, 0.85)');
    P(g, x - 12, y - 17, 2, 2, 'rgba(255, 226, 154, 0.5)');
    g.globalCompositeOperation = 'source-over';
  }
  g.restore();
}

// ---------------------------------------------------------------------------
// 耕地与作物
// ---------------------------------------------------------------------------

function drawCrop(g: G, crop: CropKind, stage: number, cx: number, by: number, time: number, phase: number): void {
  const sway = stage >= 2 ? Math.round(Math.sin(time * 2.2 + phase) * 1) : 0;
  if (crop === 'wheat') {
    if (stage === 0) {
      P(g, cx - 5, by - 2, 2, 2, '#76b55c'); P(g, cx - 1, by - 3, 2, 3, '#8cc66a');
      P(g, cx + 3, by - 2, 2, 2, '#6aa852'); P(g, cx - 1, by, 6, 1, '#4f8643');
      return;
    }
    const stalks = stage === 1 ? [-5, -1, 4] : [-6, -2, 2, 6];
    const h = stage === 1 ? 6 : stage === 2 ? 11 : 14;
    for (let i = 0; i < stalks.length; i++) {
      const sx = cx + stalks[i] + (i % 2 ? sway : 0);
      const col = stage === 3 ? (i % 2 ? '#d9b64a' : '#e8c95e') : stage === 2 ? (i % 2 ? '#9cb85c' : '#c2b85c') : (i % 2 ? '#7db95c' : '#95cb6c');
      P(g, sx, by - h, 1, h, col);
      P(g, sx + (i % 2 ? 0 : sway), by - h - 2, 2, 3, col);
      if (stage >= 2) P(g, sx - (stage === 3 ? 1 : 0), by - h - 1, 3, 4, stage === 3 ? '#f0d67a' : '#bccb6b');
      if (i % 2 === 0) P(g, sx - 1, by - 3, 1, 3, '#5c9247');
    }
    if (stage === 3) {
      P(g, cx - 7, by - 1, 14, 2, '#b5943e'); P(g, cx - 6, by, 5, 1, '#8f7230');
      if (Math.sin(time * 3 + phase) > 0.7) P(g, cx + 5, by - 17, 2, 2, '#fff5c4');
    }
  } else if (crop === 'carrot') {
    if (stage === 0) {
      P(g, cx - 4, by - 2, 1, 3, '#64a152'); P(g, cx - 2, by - 3, 2, 3, '#84bd65');
      P(g, cx + 1, by - 2, 2, 3, '#5a964b'); P(g, cx + 3, by - 1, 1, 2, '#72ad59');
      return;
    }
    if (stage >= 2) {
      P(g, cx - 2, by - 3, 5, 4, '#d8732f'); P(g, cx - 1, by - 3, 2, 3, '#f29a4a'); P(g, cx - 2, by, 4, 1, '#b55623');
    }
    const leaves: Array<[number, number]> = stage === 1
      ? [[-4, 5], [-1, 7], [2, 6], [4, 4]]
      : stage === 2 ? [[-6, 8], [-3, 11], [0, 12], [3, 10], [6, 7]]
        : [[-7, 9], [-4, 13], [-1, 15], [1, 15], [4, 13], [7, 9]];
    leaves.forEach(([lx, lh], i) => {
      const col = stage === 3 ? (i % 2 ? '#4e9a4a' : '#6fbd5e') : (i % 2 ? '#4c9348' : '#66b057');
      const px = cx + lx + (i % 2 ? sway : 0);
      P(g, px, by - 3 - lh, 2, lh, col);
      P(g, px + 1, by - 4 - lh, 1, 3, '#8ed374');
    });
    if (stage === 3 && Math.sin(time * 3 + phase + 1) > 0.75) P(g, cx - 5, by - 14, 2, 2, '#fff5c4');
  } else {
    if (stage === 0) {
      P(g, cx - 3, by - 3, 2, 3, '#6fae5b'); P(g, cx, by - 2, 2, 2, '#8dc571'); P(g, cx + 2, by - 1, 2, 2, '#5d9a4d');
      return;
    }
    if (stage === 1) {
      P(g, cx - 6, by - 3, 5, 3, '#5c9e51'); P(g, cx - 1, by - 4, 5, 3, '#79b85e');
      P(g, cx + 2, by - 2, 4, 2, '#4e8d49'); P(g, cx - 3, by - 5, 2, 2, '#96cd74');
      return;
    }
    P(g, cx - 8, by - 4, 6, 4, '#4f8f48'); P(g, cx + 2, by - 4, 6, 4, '#5ea153');
    P(g, cx - 4, by - 6, 4, 4, '#6cae5a'); P(g, cx + 1, by - 6, 3, 3, '#7fbd64');
    P(g, cx - 7, by - 5, 2, 1, '#83c069'); P(g, cx + 4, by - 5, 2, 1, '#83c069'); P(g, cx - 2, by - 2, 4, 1, '#3f7a3f');
    if (stage === 2) {
      P(g, cx - 1, by - 9, 3, 3, '#f3c64b'); P(g, cx, by - 10, 1, 2, '#ffe083');
      return;
    }
    P(g, cx - 7, by - 11, 14, 2, '#b8561e'); P(g, cx - 8, by - 9, 16, 7, '#b8561e'); P(g, cx - 6, by - 2, 12, 2, '#8f4117');
    P(g, cx - 7, by - 10, 13, 2, '#e88330'); P(g, cx - 8, by - 8, 14, 6, '#e88330');
    P(g, cx - 6, by - 7, 3, 5, '#f5a046'); P(g, cx - 1, by - 7, 3, 5, '#c96322'); P(g, cx + 4, by - 7, 2, 4, '#f29a40');
    P(g, cx - 4, by - 10, 2, 1, '#ffbf6e'); P(g, cx + 1, by - 6, 1, 4, '#b8561e'); P(g, cx - 3, by - 4, 2, 2, '#d16a25');
    P(g, cx, by - 15 + sway, 2, 5, '#5b7d3a'); P(g, cx + 1, by - 15 + sway, 1, 4, '#86a856');
    P(g, cx - 4, by - 15 + sway, 4, 2, '#4f9a4b'); P(g, cx + 2, by - 16 + sway, 4, 2, '#68b05a');
    if (Math.sin(time * 3 + phase) > 0.7) P(g, cx + 6, by - 14, 2, 2, '#fff5c4');
  }
}

export function drawFarmPlot(g: G, plot: FarmPlot, time: number): void {
  const x = Math.round(plot.x) - 12;
  const y = Math.round(plot.y - plot.lift) - 12;
  const wet = plot.moisture > 60 ? 2 : plot.moisture > 4 ? 1 : 0;
  const edge = wet === 2 ? '#4f3520' : wet === 1 ? '#5b3f25' : '#735436';
  const base = wet === 2 ? '#6b4a2c' : wet === 1 ? '#7e5c3b' : '#977653';
  const light = wet === 2 ? '#87613c' : wet === 1 ? '#96724b' : '#ad8d64';
  const dark = wet === 2 ? '#57391f' : wet === 1 ? '#66482b' : '#7f6242';
  // 外框与土壤
  P(g, x + 1, y + 1, 22, 22, edge);
  P(g, x + 2, y + 2, 20, 20, base);
  P(g, x + 1, y + 1, 2, 2, 'rgba(0,0,0,0)');
  // 四角切成圆润的像素缺角
  P(g, x, y, 2, 2, 'rgba(0,0,0,0)');
  P(g, x + 3, y + 2, 18, 1, light);
  // 垄沟
  for (let i = 0; i < 4; i++) {
    const ry = y + 5 + i * 4;
    P(g, x + 4, ry, 16, 1, light);
    P(g, x + 4, ry + 1, 16, 2, dark);
    P(g, x + 5, ry + 1, 2, 1, base);
    P(g, x + 16, ry + 2, 2, 1, light);
  }
  if (wet === 2) {
    P(g, x + 6, y + 7, 2, 1, '#a98762');
    P(g, x + 15, y + 15, 2, 1, '#a98762');
    P(g, x + 9, y + 19, 2, 1, '#4a2f1a');
    P(g, x + 18, y + 5, 1, 2, '#89c9d3');
  }
  P(g, x + 14, y + 4, 1, 1, light);
  P(g, x + 5, y + 18, 1, 1, dark);
  if (plot.crop) {
    const stage = plot.growth >= 1 ? 3 : plot.growth >= 0.6 ? 2 : plot.growth >= 0.25 ? 1 : 0;
    drawCrop(g, plot.crop, stage, x + 12, y + 19, time, plot.tx * 3.7 + plot.ty * 1.9);
    if (plot.moisture <= 0.01 && stage < 3) {
      const bob = Math.round(Math.sin(time * 4 + plot.tx) * 1.4);
      const dx = x + 10, dy = y - 8 + bob;
      P(g, dx + 1, dy, 2, 2, '#bfeaff');
      P(g, dx, dy + 2, 4, 3, '#7ad4f2');
      P(g, dx + 1, dy + 5, 2, 1, '#4fa9cc');
      P(g, dx + 1, dy + 2, 1, 2, '#e9f9ff');
    }
  }
}

/** 绘制地图传送门（岛屿上的秘境入口 / 秘境中的返回传送门），包含悬浮名称。 */
export function drawPortal(g: G, p: PortalSite, time: number): void {
  const x = Math.round(p.x), y = Math.round(p.y - p.lift - 4);
  const cols = p.kind === 'lava' ? ['#ff7a3c', '#ffd257', '#7a2711', '#2a1512']
    : p.kind === 'tide' ? ['#54e0e8', '#c4fbff', '#14566b', '#102a33']
    : ['#8feaf5', '#ffe39a', '#2c5b6b', '#12232b'];
  const pulse = 0.5 + 0.5 * Math.sin(time * 3 + p.id * 1.3);
  g.save();
  groundShadow(g, x, y + 10, 24, 8, 0.34);
  // 地面符文圈
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + time * 0.25;
    P(g, Math.round(x + Math.cos(a) * 24) - 2, Math.round(y + 10 + Math.sin(a) * 9) - 1, 5, 3, i % 2 ? cols[0] : cols[1]);
  }
  // 传送涡流（像素椭圆环）
  const layers: Array<[number, number, string]> = [[18, 26, cols[3]], [15, 22, cols[2]], [11, 17, cols[0]], [7, 12, cols[1]], [3, 6, '#ffffff']];
  for (const [rx, ry, col] of layers) {
    g.globalAlpha = col === '#ffffff' ? 0.55 + 0.35 * pulse : 0.85;
    for (let k = 0; k < 22; k++) {
      const a = (k / 22) * Math.PI * 2 + time * (0.9 + rx * 0.02);
      P(g, Math.round(x + Math.cos(a) * rx) - 1, Math.round(y - 22 + Math.sin(a) * ry) - 1, 3, 3, col);
    }
  }
  g.globalAlpha = 1;
  // 两侧石门柱与门楣
  for (const sx of [-25, 23]) {
    P(g, x + sx - 1, y - 46, 8, 56, '#161e22');
    P(g, x + sx, y - 45, 6, 54, '#4b5a5e');
    P(g, x + sx + 1, y - 43, 2, 46, '#7b8c8d');
    P(g, x + sx - 2, y - 49, 10, 5, '#2a363a');
    P(g, x + sx, y - 28, 4, 4, cols[0]);
    P(g, x + sx, y - 16, 4, 4, cols[1]);
  }
  P(g, x - 24, y - 54, 48, 7, '#1a2428');
  P(g, x - 22, y - 53, 44, 4, '#56676b');
  P(g, x - 3, y - 55, 6, 5, cols[0]);
  P(g, x - 1, y - 54, 2, 3, cols[1]);
  // 上升的光点
  for (let i = 0; i < 5; i++) {
    const t = (time * (0.35 + i * 0.05) + i * 0.21) % 1;
    P(g, Math.round(x + Math.sin(time * 2 + i * 2.1) * 14), Math.round(y - 8 - t * 34), 2, 2, i % 2 ? cols[0] : cols[1]);
  }
  // 悬浮名称
  g.font = '700 8px "Microsoft YaHei", "PingFang SC", sans-serif';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineJoin = 'round';
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(14, 18, 16, 0.9)';
  g.strokeText(p.name, x, y - 66);
  g.fillStyle = cols[1];
  g.fillText(p.name, x, y - 66);
  g.restore();
}

/** 调试或自动化测试时可用：导出像素精灵尺寸信息。 */
export const SPRITE_INFO = { treeW: 56, treeH: 76 } as const;
