import {
  CACHE_COUNT, ELEV_STEP, MAP_H, MAP_W, RESOURCE_DEFS, RUIN_COUNT, TERRAIN, TILE, WORLD_H, WORLD_W,
  type ResourceKind, type Terrain,
} from '../core/data';
import type { CacheSite, ResourceEntity, RuinSite } from '../core/entities';
import { fbm, hash2, mulberry32, smoothstep } from '../core/rng';

export const WORLD_SEED = 20261220;

export interface Decor {
  x: number;
  y: number;
  type: 'flower' | 'clover' | 'pebble' | 'mushroom' | 'reeds' | 'lily';
  variant: number;
}

export interface TilePos {
  tx: number;
  ty: number;
}

const GRASS_BASE = ['#69a64b', '#66a148', '#6da94d'];
const GRASS_FLECK = ['#7bb357', '#78ae54', '#86bc5d', '#5e9744', '#5b9341'];
const FOREST_BASE = ['#4d8643', '#4a8240', '#508a45'];
const FOREST_FLECK = ['#5b954b', '#467a3d', '#629d50', '#40723a', '#568f48'];
const MEADOW_BASE = ['#77ad55', '#73a851', '#7bb35a'];
const MEADOW_FLECK = ['#8cc266', '#86bb5f', '#95ca6e', '#65994b', '#5f9148'];
const MARSH_BASE = ['#4c6854', '#486250', '#506d58'];
const MARSH_FLECK = ['#587862', '#3e5a4d', '#62816a', '#36524c', '#405c4a'];
const HIGHLAND_BASE = ['#8ba65d', '#87a259', '#90ab62'];
const HIGHLAND_FLECK = ['#9db771', '#7e9954', '#a8be7a', '#b5b273', '#738f4f'];
const PINE_BASE = ['#3e5f47', '#3a5942', '#42644b'];
const PINE_FLECK = ['#4b6f52', '#324f3c', '#577d5b', '#6c6b49', '#2c4637'];
const SAND_BASE = ['#d9c386', '#d5be7f', '#ddc88b'];
const SAND_FLECK = ['#e9d7a0', '#ccb274', '#e3cf94', '#c2a86b'];
const STONE_BASE = ['#898e8c', '#858a89', '#8d9290'];
const STONE_FLECK = ['#9aa09c', '#777e80', '#a5aaa4', '#697173'];
const MOUNTAIN_BASE = ['#787f85', '#737a80', '#7d8489'];
const MOUNTAIN_FLECK = ['#8d9499', '#646b72', '#9a9fa2', '#5a6168', '#a9adae'];
const SNOW_BASE = ['#dce7ea', '#d7e3e7', '#e1ebed'];
const SNOW_FLECK = ['#f5fafb', '#c3d6df', '#ecf3f4', '#b4cad6', '#ffffff'];
const CINDER_BASE = ['#35292a', '#302628', '#3b2d2d'];
const CINDER_FLECK = ['#4a3a39', '#2a2123', '#5a4541', '#6b3a2a'];
const SHALLOW_BASE = ['#4798aa', '#4392a5', '#4b9dae'];
const DEEP_BASE = ['#317595', '#2e7090', '#347a99'];
const WATER_LIGHT = '#63b4c1';
const WATER_DEEP_LIGHT = '#4a91ad';
const CLIFF_BANDS = ['#9a9387', '#837d74', '#706b64', '#625e58'];
const FLOWER_PIXELS = [['#fff6dd', '#ffe27a'], ['#ffd85e', '#ff9a3c'], ['#ff96ad', '#ffe27a'], ['#9cc4ff', '#fff0a6'], ['#e3b5ff', '#fff0a6']];

function P(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string): void {
  g.fillStyle = c;
  g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function rankNormalize(values: number[]): number[] {
  const sorted = values.map((v, i) => [v, i] as [number, number]).sort((a, b) => a[0] - b[0]);
  const out = new Array<number>(values.length);
  for (let k = 0; k < sorted.length; k++) out[sorted[k][1]] = k / (sorted.length - 1);
  return out;
}

function isWaterTerrain(t: Terrain): boolean {
  return t === TERRAIN.DEEP || t === TERRAIN.SHALLOW;
}

function terrainRank(t: Terrain): number {
  switch (t) {
    case TERRAIN.SAND: return 1;
    case TERRAIN.GRASS: case TERRAIN.MEADOW: case TERRAIN.MARSH: return 2;
    case TERRAIN.FOREST: return 3;
    case TERRAIN.STONE: return 4;
    case TERRAIN.HIGHLAND: return 5;
    case TERRAIN.PINE: return 6;
    case TERRAIN.MOUNTAIN: return 7;
    case TERRAIN.SNOW: return 8;
    case TERRAIN.CINDER: return 2;
    default: return 0;
  }
}

function dabsFor(t: Terrain): string[] {
  switch (t) {
    case TERRAIN.SAND: return ['#e3cf94', '#d4be84', '#c7ae72'];
    case TERRAIN.GRASS: return ['#7fb45a', '#6ba34f', '#8fc06a'];
    case TERRAIN.FOREST: return ['#568f48', '#46783e', '#629d50'];
    case TERRAIN.MEADOW: return ['#9bd07a', '#87be66', '#b0de90'];
    case TERRAIN.MARSH: return ['#5c7c65', '#496854', '#6f8f75'];
    case TERRAIN.STONE: return ['#9aa09c', '#7e8687', '#aab0aa'];
    case TERRAIN.HIGHLAND: return ['#a6bd7a', '#8fa964', '#b5c98b'];
    case TERRAIN.PINE: return ['#54795a', '#44654c', '#65896a'];
    case TERRAIN.MOUNTAIN: return ['#979da0', '#7e858a', '#aab0b1'];
    case TERRAIN.SNOW: return ['#f2f8f9', '#cbdde4', '#ffffff'];
    case TERRAIN.CINDER: return ['#4a3a39', '#3a2e2e', '#5a4541'];
    case TERRAIN.MAGMA: return ['#ff9b3d', '#ffd24a', '#ff6a2a'];
    default: return ['#72b0ba', '#5ba0ad', '#86c5cd'];
  }
}

function wetDabsFor(t: Terrain): string[] {
  switch (t) {
    case TERRAIN.SAND: return ['#b59f6c', '#c5b07c', '#a99463'];
    case TERRAIN.GRASS: return ['#4f8d5a', '#5b9860', '#477f50'];
    case TERRAIN.FOREST: return ['#3e7549', '#497f4e', '#35683f'];
    case TERRAIN.MEADOW: return ['#5a995e', '#67a468', '#4f8d58'];
    case TERRAIN.MARSH: return ['#405a4c', '#4a6655', '#39513f'];
    case TERRAIN.STONE: return ['#5f7572', '#6d817c', '#536663'];
    case TERRAIN.MOUNTAIN: return ['#5f6e73', '#6c7b7f', '#536267'];
    case TERRAIN.SNOW: return ['#b9d2dc', '#c6dce4', '#a8c4d0'];
    case TERRAIN.CINDER: return ['#2f2527', '#3d3032', '#4f3a34'];
    case TERRAIN.MAGMA: return ['#ffb347', '#ffd257', '#ff7a2f'];
    default: return dabsFor(t);
  }
}

function turfColorFor(t: Terrain): string {
  switch (t) {
    case TERRAIN.FOREST: case TERRAIN.PINE: return '#3c6338';
    case TERRAIN.MARSH: return '#3c5a4b';
    case TERRAIN.MEADOW: return '#689f4c';
    case TERRAIN.HIGHLAND: return '#7d9652';
    case TERRAIN.STONE: return '#77766f';
    case TERRAIN.MOUNTAIN: return '#6e7478';
    case TERRAIN.SNOW: return '#e4eef1';
    case TERRAIN.CINDER: return '#3d2f2c';
    case TERRAIN.MAGMA: return '#ff8a3c';
    default: return '#598d47';
  }
}

export class World {
  readonly seed: number;
  readonly tiles = new Uint8Array(MAP_W * MAP_H);
  readonly elevation = new Uint8Array(MAP_W * MAP_H);
  readonly terrainCanvas: HTMLCanvasElement;
  readonly resources: ResourceEntity[] = [];
  readonly decor: Decor[] = [];
  readonly ruins: RuinSite[] = [];
  readonly caches: CacheSite[] = [];
  readonly spawnTx = Math.floor(MAP_W / 2);
  readonly spawnTy = Math.floor(MAP_H / 2);
  readonly spawnX = this.spawnTx * TILE + TILE / 2;
  readonly spawnY = this.spawnTy * TILE + TILE / 2;
  private nextResourceId = 1;
  private readonly reachable = new Uint8Array(MAP_W * MAP_H);
  private readonly ruinMask = new Uint8Array(MAP_W * MAP_H);
  private readonly reservedCache = new Set<number>();

  constructor(seed = WORLD_SEED) {
    this.seed = seed;
    this.generateTerrain();
    this.computeReachability();
    this.generateRuins();
    this.generateCaches();
    this.generateResources();
    this.generateDecor();
    this.terrainCanvas = this.renderTerrain();
  }

  /** 该格是否位于遗迹保护范围内（供渲染与生成跳过装饰）。 */
  isRuinGround(tx: number, ty: number): boolean {
    return this.inBounds(tx, ty) && this.ruinMask[ty * MAP_W + tx] === 1;
  }

  inBounds(tx: number, ty: number): boolean {
    return tx >= 0 && ty >= 0 && tx < MAP_W && ty < MAP_H;
  }

  terrainAt(tx: number, ty: number): Terrain {
    if (!this.inBounds(tx, ty)) return TERRAIN.DEEP;
    return this.tiles[ty * MAP_W + tx] as Terrain;
  }

  /** 高程：0 水域/沙滩，1 低地，2 高地，3 山巅。 */
  elevationAt(tx: number, ty: number): number {
    if (!this.inBounds(tx, ty)) return 0;
    return this.elevation[ty * MAP_W + tx];
  }

  /** 视觉抬升像素：低地 0，高地 ELEV_STEP，山巅 2*ELEV_STEP。 */
  liftAt(tx: number, ty: number): number {
    if (!this.inBounds(tx, ty)) return 0;
    const e = this.elevation[ty * MAP_W + tx];
    return e <= 1 ? 0 : (e - 1) * ELEV_STEP;
  }

  liftAtWorld(x: number, y: number): number {
    return this.liftAt(Math.floor(x / TILE), Math.floor(y / TILE));
  }

  isWaterTile(tx: number, ty: number): boolean {
    if (!this.inBounds(tx, ty)) return true;
    return isWaterTerrain(this.tiles[ty * MAP_W + tx] as Terrain);
  }

  isWaterAtWorld(x: number, y: number): boolean {
    return this.isWaterTile(Math.floor(x / TILE), Math.floor(y / TILE));
  }

  isLandTile(tx: number, ty: number): boolean {
    return this.inBounds(tx, ty) && !this.isWaterTile(tx, ty);
  }

  isLandAtWorld(x: number, y: number): boolean {
    return this.isLandTile(Math.floor(x / TILE), Math.floor(y / TILE));
  }

  /**
   * 把鼠标所在的地面坐标换算为“视觉上位于最上层”的地块。
   * 高台地表会向上抬升，因此能精准点选高地/山巅上的格子；落在崖壁上时返回 null。
   */
  tileAtCursor(wx: number, wy: number): TilePos | null {
    const bx = Math.floor(wx / TILE);
    const by = Math.floor(wy / TILE);
    let best: TilePos | null = null;
    let bestLift = -1;
    for (let ty = by - 1; ty <= by + 1; ty++) {
      for (let tx = bx - 1; tx <= bx + 1; tx++) {
        if (!this.inBounds(tx, ty)) continue;
        const lift = this.liftAt(tx, ty);
        if (lift < bestLift) continue;
        const x0 = tx * TILE, y0 = ty * TILE - lift;
        if (wx >= x0 && wx < x0 + TILE && wy >= y0 && wy < y0 + TILE) {
          if (lift > bestLift || !best || (tx === bx && ty === by)) {
            best = { tx, ty };
            bestLift = lift;
          }
        }
      }
    }
    return best;
  }

  /** 找到距 (x,y) 最近的水源格中心，用于装满水壶。 */
  nearestWaterPoint(x: number, y: number, maxDist = 62): { x: number; y: number } | null {
    const bx = Math.floor(x / TILE), by = Math.floor(y / TILE);
    const r = Math.ceil(maxDist / TILE) + 1;
    let best: { x: number; y: number } | null = null;
    let bestD = maxDist;
    for (let ty = by - r; ty <= by + r; ty++) {
      for (let tx = bx - r; tx <= bx + r; tx++) {
        if (!this.isWaterTile(tx, ty) || !this.inBounds(tx, ty)) continue;
        const cx = tx * TILE + TILE / 2, cy = ty * TILE + TILE / 2;
        const d = Math.hypot(cx - x, cy - y);
        if (d < bestD) { bestD = d; best = { x: cx, y: cy }; }
      }
    }
    return best;
  }

  // -------------------------------------------------------------------------
  // 地形生成
  // -------------------------------------------------------------------------

  private generateTerrain(): void {
    const n = MAP_W * MAP_H;
    const rawH = new Array<number>(n), rawM = new Array<number>(n), rawF = new Array<number>(n), rawR = new Array<number>(n);
    const sc = 0.065;
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const i = y * MAP_W + x;
        rawH[i] = fbm(x * sc + 11.3, y * sc + 7.7, this.seed, 4);
        rawM[i] = fbm(x * sc * 1.12 + 31.1, y * sc * 1.12 + 19.3, this.seed + 99, 4);
        rawF[i] = fbm(x * 0.11 + 71.3, y * 0.11 + 43.7, this.seed + 211, 3);
        rawR[i] = fbm(x * 0.13 + 53.3, y * 0.13 + 81.7, this.seed + 307, 3);
      }
    }
    const hn = rankNormalize(rawH), mn = rankNormalize(rawM), fn = rankNormalize(rawF), rn = rankNormalize(rawR);
    // 阈值：深水/浅水/沙滩 → 低地 → 高地 → 山巅，共 12 种地表
    const DEEP = 0.04, SHALLOW = 0.09, SAND = 0.14, LOW = 0.64, UP = 0.86;
    const adjH = new Float32Array(n), adjM = new Float32Array(n), adjF = new Float32Array(n), adjR = new Float32Array(n);
    const elev = new Uint8Array(n);
    const distArr = new Float32Array(n);
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const i = y * MAP_W + x;
        let h = hn[i], m = mn[i], f = fn[i], r = rn[i];
        const de = Math.min(x, y, MAP_W - 1 - x, MAP_H - 1 - y);
        const ef = smoothstep(0, 1, Math.min(1, de / 7));
        h = h * ef + (h - 0.5) * 0.1 + (ef - 1) * 0.3;
        const dist = Math.hypot(x - this.spawnTx, y - this.spawnTy);
        distArr[i] = dist;
        const clear = 1 - smoothstep(3, 12, dist);
        h = h * (1 - clear) + 0.42 * clear;
        m = m * (1 - clear) + 0.38 * clear;
        f = f * (1 - clear) + 0.28 * clear;
        r = r * (1 - clear) + 0.28 * clear;
        adjH[i] = h; adjM[i] = m; adjF[i] = f; adjR[i] = r;
        // 出生点清场已把高度/湿度拉回低地范围，因此这里与普通低地一样从高程 1 开始
        if (h < SAND) elev[i] = 0;
        else if (h < LOW) elev[i] = 1;
        else if (h < UP) elev[i] = 2;
        else elev[i] = 3;
      }
    }
    // 对高程做两次平滑：填平孤立高台与单格孔洞，让台地更连贯、断崖更成片
    for (let pass = 0; pass < 2; pass++) {
      const src = elev.slice();
      for (let y = 2; y < MAP_H - 2; y++) {
        for (let x = 2; x < MAP_W - 2; x++) {
          const i = y * MAP_W + x;
          if (distArr[i] < 4.5) continue;
          const e = src[i];
          if (e === 0) continue;
          let geSame = 0, geHigher = 0, geNext = 0;
          for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
              if (dx === 0 && dy === 0) continue;
              const ne = src[(y + dy) * MAP_W + x + dx];
              if (ne >= e) geSame++;
              if (ne > e) geHigher++;
              if (ne >= e + 1) geNext++;
            }
          }
          if (e >= 2 && geSame < 3) elev[i] = e - 1;
          else if (e === 1 && geNext >= 6) elev[i] = 2;
          else if (e === 2 && geNext >= 6) elev[i] = 3;
          else if (e === 1 && geHigher >= 7) elev[i] = 2;
        }
      }
    }
    // 按最终高程与湿度/花草/岩地噪声决定 12 种地表
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const i = y * MAP_W + x;
        const h = adjH[i], m = adjM[i], f = adjF[i], r = adjR[i];
        const e = elev[i];
        let t: Terrain;
        if (e === 0) {
          if (h < DEEP) t = TERRAIN.DEEP;
          else if (h < SHALLOW) t = TERRAIN.SHALLOW;
          else t = TERRAIN.SAND;
        } else if (e === 1) {
          if (distArr[i] < 2.4) t = TERRAIN.GRASS;
          else if (m > 0.82) t = TERRAIN.MARSH;
          else if (m > 0.58) t = TERRAIN.FOREST;
          else if (r > 0.92) t = TERRAIN.STONE;
          else if (f > 0.60) t = TERRAIN.MEADOW;
          else t = TERRAIN.GRASS;
        } else if (e === 2) {
          if (r > 0.90) t = TERRAIN.STONE;
          else if (m > 0.55) t = TERRAIN.PINE;
          else if (f > 0.62) t = TERRAIN.MEADOW;
          else t = TERRAIN.HIGHLAND;
        } else {
          if (h > 0.975 || r > 0.92) t = TERRAIN.SNOW;
          else t = TERRAIN.MOUNTAIN;
        }
        this.tiles[i] = t;
        this.elevation[i] = e;
      }
    }
    // 东南外环：火山焦土带（与游戏内翠野岛一致，为画廊提供焦土 / 岩浆样本）
    const vx = this.spawnTx + 30, vy = this.spawnTy + 26;
    for (let y = 0; y < MAP_H; y++) {
      for (let x = 0; x < MAP_W; x++) {
        const d = Math.hypot(x - vx, y - vy);
        if (d > 12.5) continue;
        const i = y * MAP_W + x;
        if (this.elevation[i] === 0) continue;
        const rn = hash2(x, y, this.seed + 777);
        const inner = d < 5.2 + rn * 3.2;
        this.tiles[i] = inner || rn > 0.86 ? TERRAIN.MAGMA : TERRAIN.CINDER;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 探索点：可达性、远古遗迹与补给箱
  // -------------------------------------------------------------------------

  /** 从出生点出发只跨越非水域的连通性（台地没有碰撞，只排除水域）。 */
  private computeReachability(): void {
    this.reachable.fill(0);
    if (!this.inBounds(this.spawnTx, this.spawnTy)) return;
    const start = this.spawnTy * MAP_W + this.spawnTx;
    if (isWaterTerrain(this.tiles[start] as Terrain)) return;
    const queue = new Int32Array(MAP_W * MAP_H);
    let head = 0, tail = 0;
    queue[tail++] = start;
    this.reachable[start] = 1;
    const dirs: Array<[number, number]> = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    while (head < tail) {
      const cur = queue[head++];
      const cx = cur % MAP_W, cy = Math.floor(cur / MAP_W);
      for (const [dx, dy] of dirs) {
        const nx = cx + dx, ny = cy + dy;
        if (!this.inBounds(nx, ny)) continue;
        const ni = ny * MAP_W + nx;
        if (this.reachable[ni]) continue;
        if (isWaterTerrain(this.tiles[ni] as Terrain)) continue;
        this.reachable[ni] = 1;
        queue[tail++] = ni;
      }
    }
  }

  isReachable(tx: number, ty: number): boolean {
    return this.inBounds(tx, ty) && this.reachable[ty * MAP_W + tx] === 1;
  }

  private flatLandCandidate(tx: number, ty: number, allowedElev: number[]): boolean {
    if (tx < 6 || ty < 6 || tx > MAP_W - 7 || ty > MAP_H - 7) return false;
    const i = ty * MAP_W + tx;
    if (!this.reachable[i]) return false;
    if (isWaterTerrain(this.tiles[i] as Terrain)) return false;
    if (!allowedElev.includes(this.elevation[i])) return false;
    let land = 0;
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const nx = tx + dx, ny = ty + dy;
        if (!this.inBounds(nx, ny)) return false;
        if (!isWaterTerrain(this.tiles[ny * MAP_W + nx] as Terrain)) land++;
      }
    }
    return land >= 21;
  }

  private findRuinSpot(angle: number, radius: number, allowedElev: number[]): { tx: number; ty: number; elev: number } | null {
    let best: { tx: number; ty: number; elev: number; score: number } | null = null;
    for (const dr of [-6, -5, -4, -3, -2, -1, 0, 1, 2, 3, 4, 5, 6]) {
      for (const da of [0, 0.08, -0.08, 0.16, -0.16, 0.24, -0.24, 0.34, -0.34, 0.44, -0.44]) {
        const rad = radius + dr;
        if (rad < 14) continue;
        const ang = angle + da;
        const tx = Math.round(this.spawnTx + Math.cos(ang) * rad);
        const ty = Math.round(this.spawnTy + Math.sin(ang) * rad);
        if (!this.flatLandCandidate(tx, ty, allowedElev)) continue;
        if (this.ruins.some((r) => Math.hypot(r.tx - tx, r.ty - ty) < 16)) continue;
        const distSpawn = Math.hypot(tx - this.spawnTx, ty - this.spawnTy);
        if (distSpawn < 15) continue;
        const score = Math.abs(dr) * 1.6 + Math.abs(da) * 14 + Math.abs(distSpawn - radius) * 0.4;
        if (!best || score < best.score) best = { tx, ty, elev: this.elevation[ty * MAP_W + tx], score };
      }
    }
    return best ? { tx: best.tx, ty: best.ty, elev: best.elev } : null;
  }

  private generateRuins(): void {
    const names = ['晨星遗迹', '蚀月遗迹', '霜风遗迹'];
    const angles = [0.32, 2.34, 4.28];
    const radii = [21, 30, 36];
    for (let k = 0; k < RUIN_COUNT; k++) {
      // 第二处遗迹优先落在高地上，让台地探索更有层次
      const preferHigh = k === 1;
      let spot = this.findRuinSpot(angles[k], radii[k], preferHigh ? [2] : [1]);
      if (!spot) spot = this.findRuinSpot(angles[k], radii[k], [1, 2]);
      if (!spot) {
        let best: { tx: number; ty: number; elev: number; score: number } | null = null;
        for (let ty = 8; ty < MAP_H - 8; ty++) {
          for (let tx = 8; tx < MAP_W - 8; tx++) {
            if (!this.flatLandCandidate(tx, ty, [1, 2])) continue;
            if (this.ruins.some((r) => Math.hypot(r.tx - tx, r.ty - ty) < 14)) continue;
            const dist = Math.hypot(tx - this.spawnTx, ty - this.spawnTy);
            if (dist < 14) continue;
            const elev = this.elevation[ty * MAP_W + tx];
            const score = Math.abs(dist - radii[k]) + (preferHigh && elev >= 2 ? -6 : 0);
            if (!best || score < best.score) best = { tx, ty, elev, score };
          }
        }
        if (best) spot = { tx: best.tx, ty: best.ty, elev: best.elev };
      }
      if (!spot) continue;
      const elev = spot.elev >= 2 ? 2 : 1;
      const ground = elev >= 2 ? TERRAIN.HIGHLAND : TERRAIN.GRASS;
      // 平整 5×5 遗迹广场并清出 7×7 保护带
      for (let dy = -3; dy <= 3; dy++) {
        for (let dx = -3; dx <= 3; dx++) {
          const nx = spot.tx + dx, ny = spot.ty + dy;
          if (!this.inBounds(nx, ny)) continue;
          const ni = ny * MAP_W + nx;
          if (Math.abs(dx) <= 2 && Math.abs(dy) <= 2) {
            this.elevation[ni] = elev;
            this.tiles[ni] = ground;
          }
          this.ruinMask[ni] = 1;
        }
      }
      this.ruins.push({
        id: k + 1, name: names[k] ?? `遗迹 ${k + 1}`, tx: spot.tx, ty: spot.ty,
        x: spot.tx * TILE + TILE / 2, y: spot.ty * TILE + TILE / 2,
        lift: this.liftAt(spot.tx, spot.ty), elevation: elev, variant: k,
        guardianSpawned: false, guardianDefeated: false, coreTaken: false, reward: 'core',
      });
    }
  }

  private generateCaches(): void {
    const rnd = mulberry32(this.seed + 77123);
    let guard = 0;
    while (this.caches.length < CACHE_COUNT && guard++ < 6000) {
      const tx = 4 + Math.floor(rnd() * (MAP_W - 8));
      const ty = 4 + Math.floor(rnd() * (MAP_H - 8));
      const i = ty * MAP_W + tx;
      if (!this.reachable[i]) continue;
      if (isWaterTerrain(this.tiles[i] as Terrain)) continue;
      if (this.ruinMask[i]) continue;
      const dist = Math.hypot(tx - this.spawnTx, ty - this.spawnTy);
      if (dist < 8 || dist > 40) continue;
      if (this.caches.some((c) => Math.hypot(c.tx - tx, c.ty - ty) < 9)) continue;
      if (this.reservedCache.has(i)) continue;
      this.reservedCache.add(i);
      this.caches.push({
        id: this.caches.length + 1, tx, ty,
        x: tx * TILE + TILE / 2, y: ty * TILE + TILE / 2 + 2,
        lift: this.liftAt(tx, ty), opened: false, variant: this.caches.length % 2,
      });
    }
  }

  // -------------------------------------------------------------------------
  // 资源与装饰
  // -------------------------------------------------------------------------

  private treeVariantFor(t: Terrain, rnd: () => number): number {
    const r = rnd();
    const pair = (b: number) => b + (rnd() < 0.5 ? 0 : 1);
    if (t === TERRAIN.SNOW) return r < 0.72 ? 6 : pair(2);
    if (t === TERRAIN.MOUNTAIN) return pair(2);
    if (t === TERRAIN.PINE) return r < 0.8 ? pair(2) : pair(0);
    if (t === TERRAIN.FOREST) return r < 0.44 ? pair(0) : r < 0.78 ? pair(2) : pair(4);
    if (t === TERRAIN.HIGHLAND) return r < 0.46 ? pair(4) : r < 0.86 ? pair(2) : pair(0);
    if (t === TERRAIN.MEADOW) return r < 0.44 ? pair(4) : r < 0.84 ? pair(0) : pair(2);
    if (t === TERRAIN.MARSH) return r < 0.55 ? pair(4) : r < 0.8 ? pair(0) : pair(2);
    if (t === TERRAIN.STONE) return r < 0.6 ? pair(2) : pair(0);
    return r < 0.46 ? pair(0) : r < 0.8 ? pair(4) : pair(2);
  }

  private addResource(kind: ResourceKind, tx: number, ty: number, variant: number): ResourceEntity {
    const r: ResourceEntity = {
      id: this.nextResourceId++,
      kind, tx, ty,
      x: tx * TILE + TILE / 2,
      y: ty * TILE + TILE / 2 + 4,
      hp: RESOURCE_DEFS[kind].hp,
      maxHp: RESOURCE_DEFS[kind].hp,
      variant,
      depleted: false,
      respawnAt: 0,
      shake: 0,
      flash: 0,
      sway: (tx * 1.7 + ty * 0.9) % 6.28,
      lift: this.liftAt(tx, ty),
    };
    this.resources.push(r);
    return r;
  }

  private generateResources(): void {
    const reserved = new Set<number>();
    const idx = (tx: number, ty: number) => ty * MAP_W + tx;
    const canPlace = (tx: number, ty: number): boolean =>
      this.inBounds(tx, ty) && !this.isWaterTile(tx, ty) && !reserved.has(idx(tx, ty));
    const guaranteed: Array<[ResourceKind, number, number]> = [
      ['tree', 3, 0], ['tree', -3, -1], ['tree', 4, -3], ['tree', -4, 2], ['tree', 2, -4],
      ['rock', 0, 3], ['rock', -2, 3], ['rock', 2, -3],
      ['bush', 2, 3], ['bush', -3, 3], ['bush', 0, -3],
      ['grass', 1, 2], ['grass', -1, -2], ['grass', 2, -1], ['grass', -2, 1],
      ['grass', 3, 3], ['grass', -3, 0], ['grass', 1, -3], ['grass', 4, 2],
    ];
    const fixedVariant: Record<string, number> = { rock: 0, bush: 0, grass: 0 };
    for (const [kind, ox, oy] of guaranteed) {
      let tx = this.spawnTx + ox, ty = this.spawnTy + oy;
      if (!canPlace(tx, ty)) {
        let placed = false;
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [2, 0], [-2, 0]]) {
          if (canPlace(tx + dx, ty + dy)) { tx += dx; ty += dy; placed = true; break; }
        }
        if (!placed) continue;
      }
      reserved.add(idx(tx, ty));
      const variant = kind === 'tree'
        ? this.treeVariantFor(this.terrainAt(tx, ty), mulberry32(tx * 97 + ty * 31 + 5))
        : (fixedVariant[kind] ?? 0);
      this.addResource(kind, tx, ty, variant);
    }

    const rnd = mulberry32(this.seed + 31337);
    for (let ty = 1; ty < MAP_H - 1; ty++) {
      for (let tx = 1; tx < MAP_W - 1; tx++) {
        if (reserved.has(idx(tx, ty))) continue;
        if (this.ruinMask[idx(tx, ty)] || this.reservedCache.has(idx(tx, ty))) continue;
        if (Math.hypot(tx - this.spawnTx, ty - this.spawnTy) < 2.6) continue;
        const t = this.terrainAt(tx, ty);
        if (isWaterTerrain(t)) continue;
        const r = rnd();
        let kind: ResourceKind | null = null;
        switch (t) {
          case TERRAIN.GRASS:
            if (r < 0.034) kind = 'tree'; else if (r < 0.054) kind = 'rock'; else if (r < 0.084) kind = 'bush'; else if (r < 0.235) kind = 'grass';
            break;
          case TERRAIN.FOREST:
            if (r < 0.132) kind = 'tree'; else if (r < 0.142) kind = 'rock'; else if (r < 0.168) kind = 'bush'; else if (r < 0.228) kind = 'grass';
            break;
          case TERRAIN.MEADOW:
            if (r < 0.02) kind = 'tree'; else if (r < 0.034) kind = 'rock'; else if (r < 0.072) kind = 'bush'; else if (r < 0.195) kind = 'grass';
            break;
          case TERRAIN.MARSH:
            if (r < 0.012) kind = 'tree'; else if (r < 0.02) kind = 'rock'; else if (r < 0.068) kind = 'bush'; else if (r < 0.16) kind = 'grass';
            break;
          case TERRAIN.STONE:
            if (r < 0.004) kind = 'tree'; else if (r < 0.238) kind = 'rock'; else if (r < 0.244) kind = 'bush'; else if (r < 0.282) kind = 'grass';
            break;
          case TERRAIN.HIGHLAND:
            if (r < 0.024) kind = 'tree'; else if (r < 0.07) kind = 'rock'; else if (r < 0.086) kind = 'bush'; else if (r < 0.195) kind = 'grass';
            break;
          case TERRAIN.PINE:
            if (r < 0.135) kind = 'tree'; else if (r < 0.152) kind = 'rock'; else if (r < 0.16) kind = 'bush'; else if (r < 0.208) kind = 'grass';
            break;
          case TERRAIN.MOUNTAIN:
            if (r < 0.19) kind = 'rock'; else if (r < 0.205) kind = 'grass';
            break;
          case TERRAIN.SNOW:
            if (r < 0.032) kind = 'tree'; else if (r < 0.15) kind = 'rock'; else if (r < 0.158) kind = 'grass';
            break;
          case TERRAIN.SAND:
            if (r < 0.015) kind = 'grass'; else if (r < 0.028) kind = 'rock';
            break;
          default: break;
        }
        if (!kind) continue;
        const variant = kind === 'tree' ? this.treeVariantFor(t, rnd) : Math.floor(rnd() * 4);
        this.addResource(kind, tx, ty, variant);
      }
    }
  }

  private generateDecor(): void {
    const rnd = mulberry32(this.seed + 9091);
    for (let ty = 1; ty < MAP_H - 1; ty++) {
      for (let tx = 1; tx < MAP_W - 1; tx++) {
        const di = ty * MAP_W + tx;
        if (this.ruinMask[di] || this.reservedCache.has(di)) continue;
        const t = this.terrainAt(tx, ty);
        const lift = this.liftAt(tx, ty);
        const bx = tx * TILE, by = ty * TILE - lift;
        const rx = 3 + Math.floor(rnd() * 18), ry = 3 + Math.floor(rnd() * 16);
        const r = rnd();
        const land = (type: Decor['type'], variant: number): void => {
          this.decor.push({ x: bx + rx, y: by + ry, type, variant });
        };
        if (t === TERRAIN.GRASS) {
          if (r < 0.075) land('flower', Math.floor(rnd() * 5));
          else if (r < 0.175) land('clover', Math.floor(rnd() * 2));
          else if (r < 0.19) land('pebble', Math.floor(rnd() * 2));
        } else if (t === TERRAIN.FOREST) {
          if (r < 0.06) land('mushroom', Math.floor(rnd() * 2));
          else if (r < 0.125) land('clover', Math.floor(rnd() * 2));
          else if (r < 0.16) land('flower', Math.floor(rnd() * 5));
        } else if (t === TERRAIN.MEADOW) {
          if (r < 0.24) land('flower', Math.floor(rnd() * 5));
          else if (r < 0.37) land('clover', Math.floor(rnd() * 2));
          else if (r < 0.38) land('pebble', Math.floor(rnd() * 2));
        } else if (t === TERRAIN.MARSH) {
          if (r < 0.14) land('reeds', Math.floor(rnd() * 3));
          else if (r < 0.185) land('mushroom', Math.floor(rnd() * 2));
          else if (r < 0.215) land('clover', Math.floor(rnd() * 2));
        } else if (t === TERRAIN.STONE) {
          if (r < 0.07) land('pebble', Math.floor(rnd() * 2));
          else if (r < 0.08) land('flower', Math.floor(rnd() * 5));
        } else if (t === TERRAIN.HIGHLAND) {
          if (r < 0.105) land('flower', Math.floor(rnd() * 5));
          else if (r < 0.185) land('clover', Math.floor(rnd() * 2));
          else if (r < 0.215) land('pebble', Math.floor(rnd() * 2));
        } else if (t === TERRAIN.PINE) {
          if (r < 0.075) land('mushroom', Math.floor(rnd() * 2));
          else if (r < 0.105) land('pebble', Math.floor(rnd() * 2));
          else if (r < 0.135) land('clover', Math.floor(rnd() * 2));
        } else if (t === TERRAIN.MOUNTAIN) {
          if (r < 0.085) land('pebble', Math.floor(rnd() * 2));
        } else if (t === TERRAIN.SAND) {
          if (r < 0.075) land('pebble', Math.floor(rnd() * 2));
        } else if (isWaterTerrain(t)) {
          const nearLand = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !this.isWaterTile(tx + dx, ty + dy));
          if (t === TERRAIN.SHALLOW && nearLand) {
            if (r < 0.34) {
              const landDir = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([dx, dy]) => !this.isWaterTile(tx + dx, ty + dy));
              let rx2 = bx + rx, ry2 = by + ry;
              if (landDir) {
                if (landDir[0] === 1) { rx2 = bx + 2; ry2 = by + 4 + Math.floor(rnd() * 16); }
                else if (landDir[0] === -1) { rx2 = bx + 22; ry2 = by + 4 + Math.floor(rnd() * 16); }
                else if (landDir[1] === 1) { rx2 = bx + 4 + Math.floor(rnd() * 16); ry2 = by + 2; }
                else { rx2 = bx + 4 + Math.floor(rnd() * 16); ry2 = by + 22; }
              }
              this.decor.push({ x: rx2, y: ry2, type: 'reeds', variant: Math.floor(rnd() * 3) });
            }
          } else if (r < 0.035) {
            this.decor.push({ x: bx + 4 + Math.floor(rnd() * 16), y: by + 6 + Math.floor(rnd() * 14), type: 'lily', variant: Math.floor(rnd() * 2) });
          }
        }
      }
    }
  }

  // -------------------------------------------------------------------------
  // 地表贴图
  // -------------------------------------------------------------------------

  private paintGround(
    g: CanvasRenderingContext2D, tx: number, ty: number, x: number, y: number,
    baseArr: string[], fleckArr: string[], salt: number, density: number, edgeDensity = 0.1,
  ): void {
    const rnd = mulberry32((hash2(tx, ty, this.seed + salt) * 4294967295) >>> 0);
    const pick = (arr: string[]) => arr[Math.floor(rnd() * arr.length) % arr.length];
    P(g, x, y, TILE, TILE, baseArr[Math.floor(hash2(tx, ty, this.seed + salt + 3) * baseArr.length)]);
    for (let gy = 0; gy < TILE; gy += 4) {
      for (let gx = 0; gx < TILE; gx += 4) {
        const r = rnd();
        if (r < density) P(g, x + gx, y + gy, 4, 2, pick(fleckArr));
        else if (r < density + edgeDensity) P(g, x + gx, y + gy + 2, 2, 2, pick(fleckArr));
      }
    }
  }

  private paintBlades(g: CanvasRenderingContext2D, rnd: () => number, x: number, y: number, colors: string[], count: number): void {
    for (let i = 0; i < count; i++) {
      const bx = x + 2 + Math.floor(rnd() * 18);
      const by = y + 4 + Math.floor(rnd() * 17);
      P(g, bx, by, 1, 3, colors[Math.floor(rnd() * colors.length)]);
      P(g, bx + 2, by + 1, 1, 2, colors[Math.floor(rnd() * colors.length)]);
    }
  }

  private paintTinyFlower(g: CanvasRenderingContext2D, x: number, y: number, variant: number): void {
    const [petal, center] = FLOWER_PIXELS[variant % FLOWER_PIXELS.length];
    P(g, x + 1, y - 1, 2, 2, petal);
    P(g, x - 1, y + 1, 2, 2, petal);
    P(g, x + 3, y + 1, 2, 2, petal);
    P(g, x + 1, y + 3, 2, 2, petal);
    P(g, x + 1, y + 1, 2, 2, center);
  }

  private paintTile(g: CanvasRenderingContext2D, tx: number, ty: number, t: Terrain, x: number, y: number): void {
    const rnd = mulberry32((hash2(tx, ty, this.seed + 7) * 4294967295) >>> 0);
    switch (t) {
      case TERRAIN.GRASS:
        this.paintGround(g, tx, ty, x, y, GRASS_BASE, GRASS_FLECK, 3, 0.26);
        this.paintBlades(g, rnd, x, y, GRASS_FLECK, 3);
        break;
      case TERRAIN.FOREST:
        this.paintGround(g, tx, ty, x, y, FOREST_BASE, FOREST_FLECK, 4, 0.26);
        this.paintBlades(g, rnd, x, y, FOREST_FLECK, 3);
        if (rnd() < 0.35) { P(g, x + 3 + Math.floor(rnd() * 16), y + 4 + Math.floor(rnd() * 15), 2, 2, rnd() < 0.5 ? '#8b7c4c' : '#b19b5d'); }
        break;
      case TERRAIN.MEADOW: {
        this.paintGround(g, tx, ty, x, y, MEADOW_BASE, MEADOW_FLECK, 6, 0.28);
        this.paintBlades(g, rnd, x, y, MEADOW_FLECK, 3);
        const flowers = 3 + Math.floor(rnd() * 2);
        for (let i = 0; i < flowers; i++) {
          this.paintTinyFlower(g, x + 2 + Math.floor(rnd() * 17), y + 4 + Math.floor(rnd() * 15), Math.floor(rnd() * FLOWER_PIXELS.length));
        }
        break;
      }
      case TERRAIN.MARSH: {
        this.paintGround(g, tx, ty, x, y, MARSH_BASE, MARSH_FLECK, 8, 0.28);
        const puddle = rnd();
        if (puddle < 0.7) {
          const px = x + 2 + Math.floor(rnd() * 9), py = y + 4 + Math.floor(rnd() * 12);
          P(g, px, py, 9, 3, '#35575e');
          P(g, px + 2, py - 1, 5, 2, '#3b5d63');
          P(g, px + 1, py, 4, 1, '#5f8b8d');
          P(g, px + 3, py + 2, 4, 1, '#2b474d');
          P(g, px + 8, py + 1, 1, 2, '#2b474d');
        }
        if (puddle > 0.62) {
          const bx = x + 4 + Math.floor(rnd() * 13), by = y + 8 + Math.floor(rnd() * 10);
          P(g, bx, by, 1, 6, '#5a8457'); P(g, bx + 2, by - 2, 1, 8, '#6f9a60');
          P(g, bx, by, 3, 2, '#6c4b2d');
        }
        break;
      }
      case TERRAIN.HIGHLAND:
        this.paintGround(g, tx, ty, x, y, HIGHLAND_BASE, HIGHLAND_FLECK, 9, 0.28);
        this.paintBlades(g, rnd, x, y, HIGHLAND_FLECK, 3);
        if (rnd() < 0.5) {
          const fx = x + 3 + Math.floor(rnd() * 16), fy = y + 5 + Math.floor(rnd() * 13);
          P(g, fx, fy, 2, 2, rnd() < 0.5 ? '#ffe27a' : '#fff3dd');
          P(g, fx, fy + 2, 1, 3, '#6f8d4d');
        }
        break;
      case TERRAIN.PINE:
        this.paintGround(g, tx, ty, x, y, PINE_BASE, PINE_FLECK, 10, 0.28);
        this.paintBlades(g, rnd, x, y, PINE_FLECK, 2);
        for (let i = 0; i < 2; i++) {
          if (rnd() < 0.7) {
            const nx = x + 3 + Math.floor(rnd() * 15), ny = y + 4 + Math.floor(rnd() * 16);
            P(g, nx, ny, 4, 1, '#6f5b3e'); P(g, nx + 3, ny + 1, 2, 1, '#8a704c');
          }
        }
        break;
      case TERRAIN.STONE: {
        this.paintGround(g, tx, ty, x, y, STONE_BASE, STONE_FLECK, 5, 0.26, 0.1);
        const r2 = rnd();
        if (r2 < 0.45) {
          const cx = x + 4 + Math.floor(rnd() * 10), cy = y + 4 + Math.floor(rnd() * 8);
          P(g, cx, cy, 1, 4, '#626a6d'); P(g, cx + 1, cy + 3, 3, 1, '#626a6d'); P(g, cx, cy, 1, 2, '#a7aca6');
        }
        if (r2 < 0.22) {
          P(g, x + 2 + Math.floor(rnd() * 12), y + 3 + Math.floor(rnd() * 12), 4, 2, '#6f9a5b');
          P(g, x + 4 + Math.floor(rnd() * 8), y + 5 + Math.floor(rnd() * 10), 2, 2, '#8ab670');
        }
        break;
      }
      case TERRAIN.MOUNTAIN: {
        this.paintGround(g, tx, ty, x, y, MOUNTAIN_BASE, MOUNTAIN_FLECK, 11, 0.28, 0.12);
        const sy = y + 4 + Math.floor(rnd() * 16);
        P(g, x + 2, sy, 9 + Math.floor(rnd() * 8), 1, '#a3a8aa');
        P(g, x + 3, sy + 1, 6 + Math.floor(rnd() * 9), 1, '#60676e');
        const cx = x + 4 + Math.floor(rnd() * 12), cy = y + 4 + Math.floor(rnd() * 10);
        P(g, cx, cy, 1, 5, '#555c63'); P(g, cx + 1, cy + 4, 3, 1, '#555c63');
        if (rnd() < 0.35) P(g, cx + 3, cy + 1, 2, 1, '#e6ecf0');
        break;
      }
      case TERRAIN.SNOW: {
        this.paintGround(g, tx, ty, x, y, SNOW_BASE, SNOW_FLECK, 12, 0.22, 0.12);
        const sx = x + 2 + Math.floor(rnd() * 10), sy = y + 5 + Math.floor(rnd() * 14);
        P(g, sx, sy, 8, 2, '#f6fbfb'); P(g, sx + 2, sy + 2, 6, 1, '#c2d5de');
        for (let i = 0; i < 3; i++) P(g, x + 2 + Math.floor(rnd() * 20), y + 2 + Math.floor(rnd() * 20), 1, 1, '#ffffff');
        break;
      }
      case TERRAIN.SAND: {
        this.paintGround(g, tx, ty, x, y, SAND_BASE, SAND_FLECK, 13, 0.22);
        if (rnd() < 0.6) {
          const ry = y + 5 + Math.floor(rnd() * 14);
          P(g, x + 3, ry, 7, 2, '#e9d7a0');
          P(g, x + 12, ry + 2, 6, 1, '#c9af71');
        }
        break;
      }
      case TERRAIN.CINDER: {
        this.paintGround(g, tx, ty, x, y, CINDER_BASE, CINDER_FLECK, 14, 0.3, 0.12);
        const r2 = rnd();
        if (r2 < 0.32) {
          const cx = x + 3 + Math.floor(rnd() * 15), cy = y + 4 + Math.floor(rnd() * 14);
          P(g, cx, cy, 1 + Math.floor(rnd() * 5), 1, '#ff8a3c');
          P(g, cx + 1, cy + 1, 1, 2, '#ffc24a');
        }
        if (r2 > 0.84) {
          const cx = x + 4 + Math.floor(rnd() * 12), cy = y + 5 + Math.floor(rnd() * 12);
          P(g, cx, cy, 5, 2, '#231a1c');
          P(g, cx + 2, cy + 2, 4, 2, '#2c2123');
        }
        break;
      }
      case TERRAIN.MAGMA: {
        P(g, x, y, TILE, TILE, rnd() < 0.5 ? '#e2551f' : '#d94a1b');
        for (let gy = 0; gy < TILE; gy += 6) {
          if (rnd() < 0.6) P(g, x, y + gy, TILE, 2, '#ff9a3c');
          if (rnd() < 0.55) P(g, x + Math.floor(rnd() * 10), y + gy + 3, 6 + Math.floor(rnd() * 8), 2, '#ffd257');
        }
        if (rnd() < 0.42) {
          const cx = x + 3 + Math.floor(rnd() * 12), cy = y + 3 + Math.floor(rnd() * 12);
          P(g, cx, cy, 5, 2, '#6b2a1e');
          P(g, cx + 2, cy + 2, 4, 2, '#7d3324');
        }
        break;
      }
      default: {
        const isDeep = t === TERRAIN.DEEP;
        const baseArr = isDeep ? DEEP_BASE : SHALLOW_BASE;
        const light = isDeep ? WATER_DEEP_LIGHT : WATER_LIGHT;
        P(g, x, y, TILE, TILE, baseArr[Math.floor(hash2(tx, ty, this.seed + 6) * baseArr.length)]);
        for (let gy = 0; gy < TILE; gy += 6) {
          if (hash2(tx + gy, ty, this.seed + 12) < 0.35) P(g, x, y + gy, TILE, 2, light);
          if (hash2(tx, ty + gy, this.seed + 13) < 0.2) P(g, x + 4, y + gy + 3, 6, 1, light);
        }
        break;
      }
    }
  }

  // -------------------------------------------------------------------------
  // 崖壁与台地阴影
  // -------------------------------------------------------------------------

  private paintCliff(g: CanvasRenderingContext2D, x: number, yTop: number, w: number, h: number, seed: number, topTerrain: Terrain): void {
    const rnd = mulberry32(seed >>> 0);
    P(g, x, yTop, w, h, CLIFF_BANDS[1]);
    // 岩层带
    const inner = Math.max(1, h - 2);
    for (let yy = 2; yy < h - 1; yy += 2) {
      const k = Math.floor(((yy - 2) / inner) * (CLIFF_BANDS.length - 1) + rnd() * 0.7);
      P(g, x, yTop + yy, w, 2, CLIFF_BANDS[Math.min(CLIFF_BANDS.length - 1, k)]);
    }
    // 顶部草皮/岩沿
    P(g, x, yTop, w, 2, turfColorFor(topTerrain));
    P(g, x, yTop + 2, w, 1, 'rgba(22,24,18,0.38)');
    // 横向砖缝与裂纹
    for (let i = 0; i < 3; i++) {
      const cx = x + 2 + Math.floor(rnd() * (w - 4));
      const cy = yTop + 3 + Math.floor(rnd() * Math.max(1, h - 4));
      const len = Math.min(1 + Math.floor(rnd() * 2), Math.max(1, yTop + h - cy - 1));
      P(g, cx, cy, 1, len, '#3e3b37');
      if (rnd() < 0.55) P(g, cx + 1, cy + Math.min(len, 2), Math.min(3, w - (cx - x) - 1), 1, '#3e3b37');
      if (rnd() < 0.45) P(g, cx, Math.max(yTop + 3, cy - 1), 2, 1, '#b3ac9e');
    }
    P(g, x + 1, yTop + 4, 2, Math.max(1, h - 7), 'rgba(255,244,214,0.16)');
    P(g, x, yTop + h - 2, w, 2, '#36332f');
  }

  /** 绘制与当前抬升层相同的相邻地块之间的柔和过渡。 */
  private paintTransitions(g: CanvasRenderingContext2D, targetLift: number): void {
    const dirs: Array<[number, number, 'N' | 'E' | 'S' | 'W']> = [[0, -1, 'N'], [1, 0, 'E'], [0, 1, 'S'], [-1, 0, 'W']];
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        if (this.liftAt(tx, ty) !== targetLift) continue;
        const t = this.terrainAt(tx, ty);
        const x = tx * TILE, y = ty * TILE - targetLift;
        const rnd = mulberry32((hash2(tx, ty, this.seed + 51 + targetLift) * 4294967295) >>> 0);
        for (const [dx, dy, side] of dirs) {
          const nx = tx + dx, ny = ty + dy;
          if (!this.inBounds(nx, ny) || this.liftAt(nx, ny) !== targetLift) continue;
          const nt = this.terrainAt(nx, ny);
          if (nt === t) continue;
          const tWater = isWaterTerrain(t), nWater = isWaterTerrain(nt);
          if (tWater && nWater) continue;
          if (tWater && !nWater) {
            const cols = ['#8ac6cf', '#72b7c4', '#a5d7dc'];
            for (let i = 0; i < 4; i++) {
              if (rnd() < 0.72) {
                const len = 3 + Math.floor(rnd() * 4);
                const c = cols[Math.floor(rnd() * cols.length)];
                if (side === 'N') P(g, x + 2 + Math.floor(rnd() * 18), y, 2, len, c);
                else if (side === 'S') P(g, x + 2 + Math.floor(rnd() * 18), y + TILE - len, 2, len, c);
                else if (side === 'W') P(g, x, y + 2 + Math.floor(rnd() * 18), len, 2, c);
                else P(g, x + TILE - len, y + 2 + Math.floor(rnd() * 18), len, 2, c);
              }
            }
          } else if (!tWater && nWater) {
            const cols = wetDabsFor(t);
            for (let i = 0; i < 4; i++) {
              const len = 3 + Math.floor(rnd() * 3);
              const c = cols[Math.floor(rnd() * cols.length)];
              if (side === 'N') P(g, x + 2 + Math.floor(rnd() * 17), y, 4, len, c);
              else if (side === 'S') P(g, x + 2 + Math.floor(rnd() * 17), y + TILE - len, 4, len, c);
              else if (side === 'W') P(g, x, y + 2 + Math.floor(rnd() * 17), len, 4, c);
              else P(g, x + TILE - len, y + 2 + Math.floor(rnd() * 17), len, 4, c);
            }
          } else {
            const cols = dabsFor(terrainRank(t) > terrainRank(nt) ? t : nt);
            for (let i = 0; i < 3; i++) {
              if (rnd() < 0.72) {
                const len = 2 + Math.floor(rnd() * 2);
                const c = cols[Math.floor(rnd() * cols.length)];
                if (side === 'N') P(g, x + 2 + Math.floor(rnd() * 17), y, 4, len, c);
                else if (side === 'S') P(g, x + 2 + Math.floor(rnd() * 17), y + TILE - len, 4, len, c);
                else if (side === 'W') P(g, x, y + 2 + Math.floor(rnd() * 17), len, 4, c);
                else P(g, x + TILE - len, y + 2 + Math.floor(rnd() * 17), len, 4, c);
              }
            }
          }
        }
      }
    }
  }

  private paintReliefShadows(g: CanvasRenderingContext2D): void {
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        const lift = this.liftAt(tx, ty);
        if (lift <= 0) continue;
        const x = tx * TILE, yTop = ty * TILE - lift;
        const northLift = this.liftAt(tx, ty - 1);
        if (northLift < lift) {
          P(g, x, yTop, TILE, 2, 'rgba(255,250,232,0.26)');
          P(g, x, yTop + 2, TILE, 1, 'rgba(18,22,16,0.2)');
        }
        const westLift = this.liftAt(tx - 1, ty);
        const westN = ty * TILE - westLift;
        if (westLift < lift) {
          P(g, x, yTop + 2, 2, TILE - 5, 'rgba(255,248,226,0.24)');
          P(g, x - 4, westN + 3, 2, TILE - 6, 'rgba(8,12,9,0.2)');
          P(g, x - 6, westN + 5, 2, TILE - 10, 'rgba(8,12,9,0.11)');
        }
        const eastLift = this.liftAt(tx + 1, ty);
        const eastN = ty * TILE - eastLift;
        if (eastLift < lift) {
          P(g, x + TILE - 2, yTop + 2, 2, TILE - 5, 'rgba(20,22,18,0.34)');
          P(g, x + TILE, eastN + 3, 4, TILE - 6, 'rgba(8,12,9,0.24)');
          P(g, x + TILE + 4, eastN + 5, 2, TILE - 10, 'rgba(8,12,9,0.12)');
        }
        const southLift = this.liftAt(tx, ty + 1);
        if (southLift < lift) {
          const southTop = (ty + 1) * TILE - southLift;
          P(g, x, southTop, TILE, 3, 'rgba(8,12,9,0.24)');
          P(g, x, southTop + 3, TILE, 2, 'rgba(8,12,9,0.11)');
        }
      }
    }
  }

  private paintDecor(g: CanvasRenderingContext2D, d: Decor): void {
    const x = Math.round(d.x), y = Math.round(d.y);
    if (d.type === 'flower') {
      const [petal, center] = FLOWER_PIXELS[d.variant % FLOWER_PIXELS.length];
      P(g, x, y, 2, 5, '#3f7a3c');
      P(g, x - 2, y + 1, 2, 2, '#5c9a4e');
      P(g, x - 2, y - 2, 2, 2, petal);
      P(g, x + 2, y - 2, 2, 2, petal);
      P(g, x, y - 4, 2, 2, petal);
      P(g, x, y, 2, 2, petal);
      P(g, x, y - 2, 2, 2, center);
      if (d.variant % 2 === 0) {
        P(g, x + 5, y + 3, 2, 4, '#3f7a3c');
        P(g, x + 4, y + 1, 2, 2, petal);
        P(g, x + 6, y + 1, 2, 2, petal);
        P(g, x + 5, y, 2, 2, petal);
        P(g, x + 5, y + 1, 1, 1, center);
      }
    } else if (d.type === 'clover') {
      P(g, x, y + 1, 2, 3, '#3c753c');
      P(g, x - 2, y - 1, 3, 3, '#5c9d4c');
      P(g, x + 1, y - 1, 3, 3, '#6eb058');
      P(g, x, y - 3, 3, 3, '#7fc266');
      P(g, x + 1, y - 1, 1, 1, '#a9dd8c');
    } else if (d.type === 'pebble') {
      if (d.variant % 2 === 0) {
        P(g, x, y, 5, 3, '#6d7577'); P(g, x + 1, y - 1, 3, 2, '#aab1ac'); P(g, x + 1, y - 1, 2, 1, '#d8dbd2');
        P(g, x + 6, y + 2, 3, 2, '#667073'); P(g, x + 7, y + 1, 2, 1, '#aab1ac');
      } else {
        P(g, x, y, 4, 2, '#777f81'); P(g, x + 1, y, 2, 1, '#c3c8c0'); P(g, x - 2, y + 2, 2, 2, '#5c6669');
      }
    } else if (d.type === 'mushroom') {
      if (d.variant % 2 === 0) {
        P(g, x, y, 2, 4, '#e7d9ba'); P(g, x - 3, y - 2, 8, 3, '#b83b43'); P(g, x - 2, y - 3, 5, 1, '#d9565e');
        P(g, x - 2, y - 2, 2, 1, '#ffe8d6'); P(g, x + 2, y - 1, 1, 1, '#ffe8d6');
        P(g, x + 5, y + 2, 2, 3, '#d9c9aa'); P(g, x + 4, y, 5, 2, '#c98a4a'); P(g, x + 5, y - 1, 3, 1, '#e4ac67');
      } else {
        P(g, x, y, 2, 3, '#e7d9ba'); P(g, x - 2, y - 1, 6, 2, '#c98a4a'); P(g, x - 1, y - 2, 4, 1, '#e4ac67'); P(g, x + 1, y - 1, 1, 1, '#fff2dc');
      }
    } else if (d.type === 'reeds') {
      const heights = [14, 19, 11];
      for (let i = 0; i < 3; i++) {
        const bx = x + i * 4 - 3;
        const h = heights[(i + d.variant) % 3];
        P(g, bx, y - h, 2, h + 2, i % 2 === 0 ? '#5d8a4b' : '#749f56');
        P(g, bx + 1, y - 6, 1, 6, '#3f6c3d');
        if (i !== 1 || d.variant % 2 === 0) {
          P(g, bx - 1, y - h - 3, 3, 6, '#6b4529'); P(g, bx, y - h - 4, 2, 5, '#93633a'); P(g, bx, y - h - 4, 1, 2, '#b98656');
        } else {
          P(g, bx, y - h - 2, 2, 4, '#b8a56a'); P(g, bx, y - h - 2, 1, 2, '#e0cf92');
        }
        if (i === 2) { P(g, bx - 3, y - 5, 4, 2, '#5d8a4b'); P(g, bx - 3, y - 7, 2, 2, '#7eaa5d'); }
      }
    } else if (d.type === 'lily') {
      P(g, x - 4, y - 2, 9, 4, '#3e7f50'); P(g, x - 3, y - 3, 7, 1, '#58a064'); P(g, x - 5, y - 1, 2, 2, '#58a064');
      P(g, x - 2, y, 3, 1, '#2f6743'); P(g, x - 1, y - 2, 2, 2, '#74b77d');
      if (d.variant % 2 === 0) {
        P(g, x + 1, y - 4, 2, 2, '#ffd6df'); P(g, x - 1, y - 3, 6, 1, '#ffd6df'); P(g, x + 1, y - 5, 2, 1, '#fff0f4'); P(g, x + 1, y - 4, 2, 1, '#ffe27a');
      }
    }
  }

  private paintSpawnPatch(g: CanvasRenderingContext2D): void {
    const cx = this.spawnX, cy = this.spawnY + 2;
    const rnd = mulberry32(this.seed + 404);
    const cols = ['#8f8557', '#847a4f', '#9a8e5e', '#7b7249', '#a39664'];
    const R = 30;
    for (let gy = -R; gy < R; gy += 4) {
      for (let gx = -R; gx < R; gx += 4) {
        const d = Math.hypot(gx + 2, gy + 2) / R;
        const edge = 0.82 + hash2(gx, gy, 151) * 0.26;
        if (d > edge) continue;
        const c = cols[Math.floor(rnd() * cols.length)];
        P(g, cx + gx, cy + gy, 4, 4, c);
        if (rnd() < 0.25) P(g, cx + gx, cy + gy, 2, 2, '#b1a26f');
        else if (rnd() < 0.2) P(g, cx + gx + 2, cy + gy + 2, 2, 2, '#6f6842');
      }
    }
    P(g, cx - 7, cy - 2, 14, 4, '#5d5645');
    P(g, cx - 4, cy - 3, 8, 6, '#6e6652');
    P(g, cx - 1, cy - 1, 3, 3, '#3e3c36');
    P(g, cx + 9, cy + 4, 3, 2, '#cfc4a0');
    P(g, cx - 13, cy + 6, 3, 2, '#6d7675');
  }

  private renderTerrain(): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    canvas.width = WORLD_W;
    canvas.height = WORLD_H;
    const g = canvas.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    // 基底：深水色，任何未被台地覆盖的空隙都会呈现水面
    P(g, 0, 0, WORLD_W, WORLD_H, '#2f6e8e');
    // 第一层：水域、沙滩与低地（抬升 0）
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        if (this.liftAt(tx, ty) !== 0) continue;
        this.paintTile(g, tx, ty, this.terrainAt(tx, ty), tx * TILE, ty * TILE);
      }
    }
    this.paintTransitions(g, 0);
    // 抬升层：先高地（+ELEV_STEP），再山巅（+2*ELEV_STEP）
    const lifts: number[] = [];
    for (let ty = 0; ty < MAP_H; ty++) {
      for (let tx = 0; tx < MAP_W; tx++) {
        const l = this.liftAt(tx, ty);
        if (l > 0 && !lifts.includes(l)) lifts.push(l);
      }
    }
    lifts.sort((a, b) => a - b);
    for (const targetLift of lifts) {
      for (let ty = 0; ty < MAP_H; ty++) {
        for (let tx = 0; tx < MAP_W; tx++) {
          if (this.liftAt(tx, ty) !== targetLift) continue;
          const x = tx * TILE, yTop = ty * TILE - targetLift;
          const belowLift = this.liftAt(tx, ty + 1);
          if (belowLift < targetLift) {
            this.paintCliff(g, x, yTop + TILE, TILE, targetLift - belowLift, (hash2(tx, ty, this.seed + 301) * 4294967295) >>> 0, this.terrainAt(tx, ty));
          }
          this.paintTile(g, tx, ty, this.terrainAt(tx, ty), x, yTop);
        }
      }
      this.paintTransitions(g, targetLift);
    }
    this.paintReliefShadows(g);
    const sortedDecor = [...this.decor].sort((a, b) => a.y - b.y);
    for (const d of sortedDecor) this.paintDecor(g, d);
    this.paintSpawnPatch(g);
    return canvas;
  }
}

/** 给渲染器使用的水面动态波纹（仅处理视野内水格）。 */
export function drawWaterWaves(
  g: CanvasRenderingContext2D, world: World, x0: number, y0: number, x1: number, y1: number, time: number,
): void {
  const tx0 = Math.max(0, Math.floor(x0 / TILE));
  const ty0 = Math.max(0, Math.floor(y0 / TILE));
  const tx1 = Math.min(MAP_W - 1, Math.ceil(x1 / TILE));
  const ty1 = Math.min(MAP_H - 1, Math.ceil(y1 / TILE));
  for (let ty = ty0; ty <= ty1; ty++) {
    for (let tx = tx0; tx <= tx1; tx++) {
      const t = world.terrainAt(tx, ty);
      if (t !== TERRAIN.DEEP && t !== TERRAIN.SHALLOW) continue;
      const bx = tx * TILE, by = ty * TILE;
      const h = hash2(tx, ty, 771);
      const phase = h * 6.283;
      const wob = Math.sin(time * 1.6 + phase);
      const col = t === TERRAIN.SHALLOW ? 'rgba(190, 235, 238, 0.5)' : 'rgba(148, 207, 223, 0.4)';
      g.fillStyle = col;
      const wy = Math.round(by + 4 + h * 14 + wob * 1.5);
      const wx = Math.round(bx + 2 + ((Math.sin(time * 0.8 + phase) + 1) * 3));
      g.fillRect(wx, wy, 6 + Math.floor(h * 5), 1);
      if (h > 0.55) g.fillRect(Math.round(bx + 14 + wob * 2), Math.round(by + 17), 4, 1);
      const nWater = (dtx: number, dty: number) => {
        const nt = world.terrainAt(tx + dtx, ty + dty);
        return nt === TERRAIN.DEEP || nt === TERRAIN.SHALLOW;
      };
      const pulse = 0.45 + 0.35 * (Math.sin(time * 2.2 + phase) * 0.5 + 0.5);
      g.fillStyle = `rgba(225, 247, 244, ${pulse.toFixed(3)})`;
      for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]] as Array<[number, number]>) {
        if (nWater(dx, dy)) continue;
        if (dx === 0 && dy === -1) {
          g.fillRect(bx + 2 + Math.floor(h * 12), by, 8, 2);
          g.fillRect(bx + 14 - Math.floor(h * 4), by + 2, 4, 1);
        } else if (dx === 0 && dy === 1) {
          g.fillRect(bx + 5 + Math.floor(h * 9), by + TILE - 2, 9, 2);
        } else if (dx === -1 && dy === 0) {
          g.fillRect(bx, by + 3 + Math.floor(h * 10), 2, 8);
        } else if (dx === 1 && dy === 0) {
          g.fillRect(bx + TILE - 2, by + 8 + Math.floor(h * 8), 2, 7);
        }
      }
    }
  }
}
