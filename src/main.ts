import './style.css';
import {
  World, drawWaterWaves, createIconCanvas, drawItemIcon, drawPlayer, drawEnemy, getResourceSprite,
  getStructureSprite, drawFlame, drawBeaconBack, drawBeaconFront, getRuinPillarSprite, drawRuinGround,
  drawRuinAltar, drawSupplyCache, drawFarmPlot, drawPortal,
} from './art';
import type { StatIcon } from './art';
import {
  TERRAIN, TILE, MAP_W, MAP_H,
  type CropKind, type EnemyKind, type ItemId, type Period, type ResourceKind, type StructureKind,
} from './core/data';
import type { Enemy, FarmPlot, PlayerState, ResourceEntity, RuinSite, Structure, CacheSite, PortalSite } from './core/entities';

const app = document.getElementById('app');
if (!app) throw new Error('缺少 #app');

app.innerHTML = [
  '<header class="hero">',
  '  <div class="hero-copy">',
  '    <div class="eyebrow"><span class="eyebrow-mark"></span>PIXEL ART · CANVAS 2D · ZERO ASSETS</div>',
  '    <h1>像素美术库 <span>PIXEL WILDS ART</span></h1>',
  '    <p class="hero-lead">从俯视角生存游戏《像素世界生存 · PIXEL WILDS》中提取的纯 Canvas 2D 像素美术代码。所有地形、断崖、角色、敌人与五位首领、建筑、传送门、遗迹、作物与图标都由色块逐像素实时绘制，没有使用任何外部图片素材。</p>',
  '    <div class="hero-tags"><span>Canvas 2D</span><span>TypeScript</span><span>Vite</span><span>MIT License</span><span>128×128 程序化岛屿</span><span>14 种地表 · 三级台地</span><span>5 位首领 · 3 种传送门</span></div>',
  '  </div>',
  '  <div class="hero-mark"><canvas id="hero-icon" width="64" height="64"></canvas><small>归航核心 · 64×64</small></div>',
  '</header>',
  '<main>',
  '  <section class="section" id="sec-terrain">',
  '    <div class="section-head"><span class="section-num">01</span><h2>地形与断崖</h2><p>128×128 格程序化岛屿：14 种地表、三级台地与岩层断崖全部烘焙进一张像素底图，东南角还有火山焦土带，水面波纹逐帧叠加。</p></div>',
  '    <div class="stage pixel-frame"><canvas id="hero-canvas" width="1120" height="440"></canvas></div>',
  '    <div class="stage-caption"><span>主视觉：自动挑选同时包含水域、台地与多样地表（火山焦土带加分）的上镜区域，叠加水面波纹、营火与角色</span><span>Canvas 2D · imageSmoothingEnabled = false</span></div>',
  '    <div class="sprite-group"><h3>14 种地表（新增 焦土 · 岩浆）</h3><div id="terrain-grid" class="tile-grid"></div></div>',
  '  </section>',
  '  <section class="section" id="sec-actors">',
  '    <div class="section-head"><span class="section-num">02</span><h2>角色与敌人</h2><p>逐像素绘制的旅行者、夜行生物与五位地图首领（三位天时首领 + 两位秘境守卫），支持朝向翻转、行走摆动、攻击前摇与蓄力姿态。</p></div>',
  '    <div class="stage pixel-frame"><canvas id="actors-canvas" width="1120" height="260"></canvas></div>',
  '    <div class="stage pixel-frame"><canvas id="bosses-canvas" width="1120" height="310"></canvas></div>',
  '    <div class="stage-caption"><span>地图首领（左→右）：惊蛰 · 春雷巨像 / 夜魇 · 蚀月魔像 / 霜牙 · 凛冬领主 / 熔渊 · 炎心巨像 / 沧澜 · 潮汐魔像</span><span>Canvas 2D · 逐帧绘制</span></div>',
  '  </section>',
  '  <section class="section" id="sec-sprites">',
  '    <div class="section-head"><span class="section-num">03</span><h2>资源、建筑与遗迹</h2><p>树木、岩石、浆果丛、纤维草与五种地图专属资源（赤晶矿脉、硫磺矿、霜晶簇、珊瑚丛、仙人掌）；建筑、传送门、远古遗迹、秘境祭坛与补给箱；每个精灵都是独立生成的像素画布。</p></div>',
  '    <div class="sprite-group"><h3>资源采集物</h3><div id="resources-grid" class="sprite-grid"></div></div>',
  '    <div class="sprite-group"><h3>建筑（可放置）</h3><div id="structures-grid" class="sprite-grid"></div></div>',
  '    <div class="sprite-group"><h3>地图传送门</h3><div id="portals-grid" class="sprite-grid wide"></div></div>',
  '    <div class="sprite-group"><h3>远古遗迹、秘境祭坛与补给箱</h3><div id="ruins-grid" class="sprite-grid wide"></div></div>',
  '    <div class="sprite-group"><h3>作物生长阶段</h3><div id="crops-grid" class="sprite-grid crops"></div></div>',
  '    <div class="sprite-group"><h3>动态火焰与信标</h3><div class="stage pixel-frame"><canvas id="fx-canvas" width="1120" height="240"></canvas></div><div class="stage-caption"><span>从左到右：营火火焰、已点亮的归航信标、未点亮信标、解封后的星核祭坛</span><span>逐帧绘制</span></div></div>',
  '  </section>',
  '  <section class="section" id="sec-icons">',
  '    <div class="section-head"><span class="section-num">04</span><h2>物品与系统图标</h2><p>16×16 逻辑像素网格上的 40 个物品与装备图标、4 个状态图标与 5 个时段图标，可任意整数倍缩放而不失真。</p></div>',
  '    <div class="sprite-group"><h3>物品图标</h3><div id="items-grid" class="icon-grid"></div></div>',
  '    <div class="sprite-group"><h3>状态与时段</h3><div id="system-grid" class="icon-grid narrow"></div></div>',
  '  </section>',
  '</main>',
  '<footer class="footer">',
  '  <div><b>PIXEL WILDS ART</b> · 从《像素世界生存 · PIXEL WILDS》提取的像素美术代码与资源</div>',
  '  <div><a href="https://github.com/alermery/mypixelart" target="_blank" rel="noreferrer">github.com/alermery/mypixelart</a> · MIT License © 2026 alermery</div>',
  '</footer>',
].join('\n');

function byId<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error('缺少 #' + id);
  return el as T;
}

function makePlayer(x: number, y: number): PlayerState {
  return {
    x, y, hp: 100, maxHp: 100, hunger: 100, maxHunger: 100, stamina: 100, maxStamina: 100,
    vx: 0, vy: 0, knockX: 0, knockY: 0, moveDirX: 0, moveDirY: 0, aim: 0.25, moving: false, walk: 0, facing: 1,
    swingT: 0, swingDur: 0.24, swingAim: 0, swingTool: null, swingHit: false, dodgeT: 0, dodgeCd: 0, dodgeDirX: 1, dodgeDirY: 0,
    iframe: 0, hurtT: 0, lastHurt: -99, lastSprint: -99, sprinting: false, dead: false, stepT: 0, exhaustT: 0, lift: 0,
  };
}

function makeEnemy(kind: EnemyKind, id: number, x: number, y: number): Enemy {
  return {
    id, kind, x, y, hp: 100, maxHp: 100, knockX: 0, knockY: 0, facing: 1, attackCd: 0, hitFlash: 0,
    dead: false, deathT: 0, targetBeacon: false, structTarget: null, blockedTime: 0, spikeCd: 0,
    spawnT: 1, anim: 0, moving: true, attacking: 0, slowT: 0, slideT: 0, slideDir: 1, lift: 0,
    guardianRuin: kind === 'guardian' ? 1 : kind === 'boss' ? 1 : null, slamCd: 0, slamCharge: 0,
  };
}

function makeStructure(kind: StructureKind, x: number, y: number, lit = false): Structure {
  return { id: 1, kind, tx: 0, ty: 0, x, y, hp: 100, maxHp: 100, lit, flash: 0, lastHit: -99, trigger: 0, placedAt: 0, lift: 0 };
}

function makeResource(kind: ResourceKind, variant: number): ResourceEntity {
  return { id: 1, kind, x: 0, y: 0, tx: 0, ty: 0, hp: 1, maxHp: 1, variant, depleted: false, respawnAt: 0, shake: 0, flash: 0, sway: 0, lift: 0 };
}

function makeRuin(over: Partial<RuinSite> = {}): RuinSite {
  return {
    id: 1, name: '晨星遗迹', tx: 0, ty: 0, x: 0, y: 0, lift: 0, elevation: 1, variant: 0,
    guardianSpawned: false, guardianDefeated: false, coreTaken: false, reward: 'core', ...over,
  };
}

function makeCache(opened: boolean): CacheSite {
  return { id: 1, tx: 0, ty: 0, x: 14, y: 26, lift: 0, opened, variant: 0 };
}

// ---------------------------------------------------------------------------
// 公共卡片工具
// ---------------------------------------------------------------------------

function spriteCard(label: string, sub: string, width: number, height: number, scale: number, paint: (g: CanvasRenderingContext2D, c: HTMLCanvasElement) => void): HTMLElement {
  const card = document.createElement('div');
  card.className = 'sprite-card';
  const box = document.createElement('div');
  box.className = 'sprite-box';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const g = canvas.getContext('2d');
  if (!g) throw new Error('Canvas 2D 不可用');
  g.imageSmoothingEnabled = false;
  paint(g, canvas);
  canvas.style.width = Math.round(width * scale) + 'px';
  box.appendChild(canvas);
  const b = document.createElement('b');
  b.textContent = label;
  const s = document.createElement('small');
  s.textContent = sub;
  card.append(box, b, s);
  return card;
}

// ---------------------------------------------------------------------------
// 01 地形
// ---------------------------------------------------------------------------

const world = new World();
const heroIcon = byId<HTMLCanvasElement>('hero-icon');
{
  const g = heroIcon.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.setTransform(4, 0, 0, 4, 0, 0);
  drawItemIcon(g, 'core');
}

const HERO_W = 1120, HERO_H = 440, HERO_SCALE = 2;
const VIEW_W = HERO_W / HERO_SCALE, VIEW_H = HERO_H / HERO_SCALE;

function findScenicWindow(): { x0: number; y0: number } {
  const tw = Math.ceil(VIEW_W / TILE) + 1;
  const th = Math.ceil(VIEW_H / TILE) + 1;
  let best = { tx: 8, ty: 8, score: -1 };
  for (let ty = 5; ty <= MAP_H - th - 5; ty += 3) {
    for (let tx = 5; tx <= MAP_W - tw - 5; tx += 3) {
      let water = 0, high = 0, low = 0;
      const kinds = new Set<number>();
      for (let y = 0; y < th; y++) {
        for (let x = 0; x < tw; x++) {
          const t = world.terrainAt(tx + x, ty + y);
          kinds.add(t);
          if (t === TERRAIN.DEEP || t === TERRAIN.SHALLOW) water++;
          else if (world.elevationAt(tx + x, ty + y) >= 2) high++;
          else low++;
        }
      }
      const total = tw * th;
      let score = kinds.size * 6;
      if (water > total * 0.07 && water < total * 0.52) score += water * 0.4;
      if (high > total * 0.08) score += Math.min(high, total * 0.42) * 0.55;
      if (low > total * 0.18) score += Math.min(low, total * 0.55) * 0.25;
      if (kinds.has(TERRAIN.SNOW)) score += 4;
      if (kinds.has(TERRAIN.MOUNTAIN)) score += 3;
      if (kinds.has(TERRAIN.CINDER) || kinds.has(TERRAIN.MAGMA)) score += 5;
      if (score > best.score) best = { tx, ty, score };
    }
  }
  return { x0: best.tx * TILE, y0: best.ty * TILE };
}

const view = findScenicWindow();
const heroCanvas = byId<HTMLCanvasElement>('hero-canvas');
const heroCtx = heroCanvas.getContext('2d')!;

function findLandTileNear(wx: number, wy: number): { tx: number; ty: number } {
  const ctx = Math.floor(wx / TILE), cty = Math.floor(wy / TILE);
  let best = { tx: ctx, ty: cty, d: Infinity };
  for (let dy = -10; dy <= 10; dy++) {
    for (let dx = -12; dx <= 12; dx++) {
      const tx = ctx + dx, ty = cty + dy;
      if (!world.inBounds(tx, ty) || world.isWaterTile(tx, ty)) continue;
      const cx = tx * TILE + TILE / 2, cy = ty * TILE + TILE / 2;
      if (cx < view.x0 + 26 || cx > view.x0 + VIEW_W - 26) continue;
      if (cy < view.y0 + 26 || cy > view.y0 + VIEW_H - 12) continue;
      const d = Math.hypot(cx - wx, (cy - wy) * 1.4);
      if (d < best.d) best = { tx, ty, d };
    }
  }
  return { tx: best.tx, ty: best.ty };
}

const heroTile = findLandTileNear(view.x0 + VIEW_W * 0.55, view.y0 + VIEW_H * 0.62);
function findFireTile(): { tx: number; ty: number } {
  for (const [dx, dy] of [[-2, 0], [-2, 1], [-3, 0], [-1, 0], [-2, -1], [2, 0], [2, 1], [1, 0]]) {
    const tx = heroTile.tx + dx, ty = heroTile.ty + dy;
    if (world.inBounds(tx, ty) && !world.isWaterTile(tx, ty)) return { tx, ty };
  }
  return heroTile;
}
const fireTile = findFireTile();
const heroPlayer = makePlayer(0, 0);

function renderHero(time: number): void {
  const g = heroCtx;
  g.imageSmoothingEnabled = false;
  g.fillStyle = '#142e3c';
  g.fillRect(0, 0, HERO_W, HERO_H);
  g.drawImage(world.terrainCanvas, view.x0, view.y0, VIEW_W, VIEW_H, 0, 0, HERO_W, HERO_H);
  g.save();
  g.scale(HERO_SCALE, HERO_SCALE);
  g.translate(-view.x0, -view.y0);
  drawWaterWaves(g, world, view.x0, view.y0, view.x0 + VIEW_W, view.y0 + VIEW_H, time);
  g.restore();

  // 营火
  const fx = (fireTile.tx * TILE + TILE / 2 - view.x0) * HERO_SCALE;
  const fyWorld = fireTile.ty * TILE + TILE / 2 - world.liftAt(fireTile.tx, fireTile.ty);
  const fy = (fyWorld - view.y0) * HERO_SCALE;
  const fireSpr = getStructureSprite('campfire');
  g.drawImage(fireSpr, Math.round(fx - fireSpr.width / 2), Math.round(fy + 9 - 22));
  drawFlame(g, Math.round(fx), Math.round(fy + 4), time, 1, 'fire', 1.3);

  // 旅行者
  const px = (heroTile.tx * TILE + TILE / 2 - view.x0) * HERO_SCALE;
  const pyWorld = heroTile.ty * TILE + TILE / 2 - world.liftAt(heroTile.tx, heroTile.ty);
  const py = (pyWorld - view.y0) * HERO_SCALE;
  heroPlayer.x = px; heroPlayer.y = py; heroPlayer.lift = 0;
  heroPlayer.facing = 1; heroPlayer.moving = true; heroPlayer.walk = time * 8; heroPlayer.aim = 0.25;
  drawPlayer(g, heroPlayer, time, 'spear', true);
}

const TERRAIN_CARDS: Array<[number, string]> = [
  [TERRAIN.DEEP, '深水'], [TERRAIN.SHALLOW, '浅水'], [TERRAIN.SAND, '沙滩'], [TERRAIN.GRASS, '草地'],
  [TERRAIN.FOREST, '森林'], [TERRAIN.STONE, '低地岩地'], [TERRAIN.MEADOW, '百花草甸'], [TERRAIN.MARSH, '湿地'],
  [TERRAIN.HIGHLAND, '高地草甸'], [TERRAIN.PINE, '高地松林'], [TERRAIN.MOUNTAIN, '山岩'], [TERRAIN.SNOW, '雪顶'],
  [TERRAIN.CINDER, '焦土'], [TERRAIN.MAGMA, '岩浆'],
];
const terrainGrid = byId('terrain-grid');
for (const [terrain, name] of TERRAIN_CARDS) {
  let spot: { tx: number; ty: number } | null = null;
  for (let ty = 3; ty < MAP_H - 3 && !spot; ty++) {
    for (let tx = 3; tx < MAP_W - 3 && !spot; tx++) {
      if (world.terrainAt(tx, ty) !== terrain) continue;
      let clean = true;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (world.terrainAt(tx + dx, ty + dy) !== terrain) { clean = false; break; }
      }
      if (clean) spot = { tx, ty };
    }
  }
  if (!spot) {
    for (let ty = 2; ty < MAP_H - 2 && !spot; ty++) for (let tx = 2; tx < MAP_W - 2 && !spot; tx++) if (world.terrainAt(tx, ty) === terrain) spot = { tx, ty };
  }
  if (!spot) continue;
  const lift = world.liftAt(spot.tx, spot.ty);
  const card = document.createElement('div');
  card.className = 'tile-card';
  const c = document.createElement('canvas');
  c.width = 96; c.height = 96;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  g.drawImage(world.terrainCanvas, spot.tx * TILE, spot.ty * TILE - lift, TILE, TILE, 0, 0, 96, 96);
  const span = document.createElement('span');
  span.textContent = name;
  card.append(c, span);
  terrainGrid.appendChild(card);
}

// ---------------------------------------------------------------------------
// 02 角色与敌人
// ---------------------------------------------------------------------------

const actorsCanvas = byId<HTMLCanvasElement>('actors-canvas');
const actx = actorsCanvas.getContext('2d')!;
const actorPlayer = makePlayer(0, 0);
const actorEnemies: Enemy[] = [
  makeEnemy('slime', 11, 0, 0),
  makeEnemy('wolf', 12, 0, 0),
  makeEnemy('brute', 13, 0, 0),
  makeEnemy('guardian', 14, 0, 0),
];
const ACTOR_XS = [120, 340, 550, 760, 985];
const ACTOR_LABELS = ['旅行者', '夜泥', '影狼', '腐化巨兽', '遗迹守卫'];
const ACTOR_SUBS = ['PLAYER · TORCH', 'SLIME', 'WOLF', 'BRUTE', 'GUARDIAN'];

function renderActors(time: number): void {
  const g = actx;
  const grad = g.createLinearGradient(0, 0, 0, 260);
  grad.addColorStop(0, '#131c15');
  grad.addColorStop(0.62, '#1f2f1c');
  grad.addColorStop(1, '#111a11');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1120, 260);
  g.fillStyle = 'rgba(126, 171, 94, 0.2)';
  g.fillRect(0, 196, 1120, 64);
  g.fillStyle = 'rgba(158, 211, 106, 0.34)';
  for (let i = 0; i < 70; i++) {
    g.fillRect((i * 97 + ((i * i) % 53)) % 1116, 200 + ((i * 31) % 46), 2, 2);
  }
  g.fillStyle = 'rgba(244, 232, 200, 0.12)';
  g.fillRect(0, 196, 1120, 1);

  const baseY = 194;
  actorPlayer.x = ACTOR_XS[0]; actorPlayer.y = baseY; actorPlayer.lift = 0;
  actorPlayer.facing = 1; actorPlayer.moving = true; actorPlayer.walk = time * 8.5;
  actorPlayer.swingT = 0; actorPlayer.aim = 0.2;
  drawPlayer(g, actorPlayer, time, 'spear', true);

  actorEnemies.forEach((e, i) => {
    e.x = ACTOR_XS[i + 1];
    e.y = baseY;
    e.lift = 0;
    e.facing = i % 2 === 0 ? 1 : -1;
    e.anim = time;
    e.moving = true;
    e.attacking = 0;
    e.slamCharge = 0;
    if (e.kind === 'guardian') {
      const c = time % 4.2;
      const charging = c > 3.58;
      e.slamCharge = charging ? 4.2 - c : 0;
      e.attacking = charging ? e.slamCharge : Math.max(0, Math.sin(time * 1.4) * 0.08);
      e.moving = !charging;
    } else if (e.kind === 'brute') {
      e.attacking = Math.max(0, Math.sin(time * 1.6) * 0.32);
    }
    drawEnemy(g, e, time);
  });

  g.textAlign = 'center';
  g.font = '800 13px "Microsoft YaHei", "PingFang SC", sans-serif';
  for (let i = 0; i < ACTOR_LABELS.length; i++) {
    g.fillStyle = '#f4e8c8';
    g.fillText(ACTOR_LABELS[i], ACTOR_XS[i], 230);
    g.font = '700 10px "Bahnschrift", "Consolas", monospace';
    g.fillStyle = 'rgba(244, 232, 200, 0.48)';
    g.fillText(ACTOR_SUBS[i], ACTOR_XS[i], 249);
    g.font = '800 13px "Microsoft YaHei", "PingFang SC", sans-serif';
  }
}

// ---------------------------------------------------------------------------
// 02b 地图首领（3 位天时首领 + 2 位秘境守卫）
// ---------------------------------------------------------------------------

const bossesCanvas = byId<HTMLCanvasElement>('bosses-canvas');
const bctx = bossesCanvas.getContext('2d')!;
const BOSS_CARDS: Array<{ ruin: number; name: string; sub: string }> = [
  { ruin: 1, name: '惊蛰 · 春雷巨像', sub: 'THUNDER · SPRING' },
  { ruin: 2, name: '夜魇 · 蚀月魔像', sub: 'MOON · AUTUMN' },
  { ruin: 3, name: '霜牙 · 凛冬领主', sub: 'FROST · WINTER' },
  { ruin: 4, name: '熔渊 · 炎心巨像', sub: 'FLAME · LAVA REALM' },
  { ruin: 5, name: '沧澜 · 潮汐魔像', sub: 'TIDE · TIDE REALM' },
];
const bossActors: Enemy[] = BOSS_CARDS.map((b, i) => {
  const e = makeEnemy('boss', 21 + i, 0, 0);
  e.guardianRuin = b.ruin;
  return e;
});
const BOSS_XS = [140, 350, 560, 770, 990];
const BOSS_H = 310;

function renderBosses(time: number): void {
  const g = bctx;
  const grad = g.createLinearGradient(0, 0, 0, BOSS_H);
  grad.addColorStop(0, '#121a1c');
  grad.addColorStop(0.55, '#24321f');
  grad.addColorStop(1, '#0f160f');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1120, BOSS_H);
  const glows = ['rgba(255,227,110,0.12)', 'rgba(255,122,217,0.12)', 'rgba(191,239,255,0.12)', 'rgba(255,154,76,0.14)', 'rgba(111,233,240,0.14)'];
  for (let i = 0; i < BOSS_CARDS.length; i++) {
    const cx = BOSS_XS[i], cy = 190;
    const rg = g.createRadialGradient(cx, cy, 10, cx, cy, 140);
    rg.addColorStop(0, glows[i]);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg;
    g.fillRect(cx - 140, cy - 140, 280, 280);
  }
  g.fillStyle = 'rgba(126, 171, 94, 0.2)';
  g.fillRect(0, 242, 1120, 68);
  g.fillStyle = 'rgba(244, 232, 200, 0.12)';
  g.fillRect(0, 242, 1120, 1);
  g.fillStyle = 'rgba(158, 211, 106, 0.3)';
  for (let i = 0; i < 70; i++) g.fillRect((i * 97 + ((i * i) % 53)) % 1116, 246 + ((i * 31) % 52), 2, 2);

  const baseY = 236;
  bossActors.forEach((e, i) => {
    e.x = BOSS_XS[i];
    e.y = baseY;
    e.lift = 0;
    e.anim = time;
    e.spawnT = 1;
    e.facing = i % 2 === 0 ? 1 : -1;
    const c = (time + i * 1.15) % 5.6;
    const charging = c > 4.9;
    e.slamCharge = charging ? 5.6 - c : 0;
    e.attacking = charging ? e.slamCharge : Math.max(0, Math.sin(time * 1.5 + i) * 0.08);
    e.moving = !charging;
    drawEnemy(g, e, time);
  });

  g.textAlign = 'center';
  for (let i = 0; i < BOSS_CARDS.length; i++) {
    g.font = '800 13px "Microsoft YaHei", "PingFang SC", sans-serif';
    g.fillStyle = '#f4e8c8';
    g.fillText(BOSS_CARDS[i].name, BOSS_XS[i], 281);
    g.font = '700 10px "Bahnschrift", "Consolas", monospace';
    g.fillStyle = 'rgba(244, 232, 200, 0.48)';
    g.fillText(BOSS_CARDS[i].sub, BOSS_XS[i], 298);
  }
}

// ---------------------------------------------------------------------------
// 03 资源、建筑、遗迹、作物、特效
// ---------------------------------------------------------------------------

const resourcesGrid = byId('resources-grid');
const RESOURCE_CARDS: Array<[ResourceKind, string, number]> = [
  ['tree', '树木', 7], ['rock', '岩石', 4], ['bush', '浆果丛', 4], ['grass', '纤维草', 4],
  ['emberRock', '赤晶矿脉', 2], ['sulfurRock', '硫磺矿', 2], ['frostCrystal', '霜晶簇', 2], ['coral', '珊瑚丛', 2], ['cactus', '仙人掌', 2],
];
for (const [kind, name, count] of RESOURCE_CARDS) {
  for (let v = 0; v < count; v++) {
    const spr = getResourceSprite(makeResource(kind, v));
    resourcesGrid.appendChild(spriteCard(name + ' #' + (v + 1), 'variant ' + (v + 1) + ' · ' + spr.canvas.width + '×' + spr.canvas.height, spr.canvas.width, spr.canvas.height, 2, (g) => {
      g.drawImage(spr.canvas, 0, 0);
    }));
  }
}

const structuresGrid = byId('structures-grid');
const STRUCTURE_CARDS: Array<[StructureKind, string]> = [
  ['campfire', '营火'], ['wall', '木墙'], ['spike', '尖刺陷阱'], ['beacon', '归航信标'],
];
for (const [kind, name] of STRUCTURE_CARDS) {
  const spr = getStructureSprite(kind);
  structuresGrid.appendChild(spriteCard(name, 'STRUCTURE · ' + spr.width + '×' + spr.height, spr.width, spr.height, 2, (g) => {
    g.drawImage(spr, 0, 0);
  }));
}

const portalsGrid = byId('portals-grid');
const PORTAL_CARDS: Array<{ kind: PortalSite['kind']; name: string; sub: string; bg: [string, string]; id: number }> = [
  { kind: 'lava', name: '熔岩矿窟', sub: 'PORTAL · LAVA REALM', bg: ['#2a1a17', '#3d241e'], id: 1 },
  { kind: 'tide', name: '潮汐遗境', sub: 'PORTAL · TIDE REALM', bg: ['#123a45', '#1c5560'], id: 2 },
  { kind: 'home', name: '返回传送门', sub: 'PORTAL · RETURN', bg: ['#1b3327', '#254a36'], id: 3 },
];
for (const pc of PORTAL_CARDS) {
  portalsGrid.appendChild(spriteCard(pc.name, pc.sub, 124, 146, 2, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, 146);
    bg.addColorStop(0, pc.bg[0]);
    bg.addColorStop(1, pc.bg[1]);
    g.fillStyle = bg;
    g.fillRect(0, 0, 124, 146);
    g.fillStyle = 'rgba(255,255,255,0.05)';
    for (let i = 0; i < 12; i++) g.fillRect((i * 23 + 7) % 124, 116 + ((i * 7) % 26), 6, 3);
    const portal: PortalSite = { id: pc.id, kind: pc.kind, target: pc.kind === 'home' ? null : pc.kind, tx: 0, ty: 0, x: 62, y: 112, lift: 0, name: pc.name };
    drawPortal(g, portal, 1.6);
  }));
}

const ruinsGrid = byId('ruins-grid');
for (let i = 0; i < 3; i++) {
  const spr = getRuinPillarSprite(i);
  ruinsGrid.appendChild(spriteCard('遗迹石柱 #' + (i + 1), i === 0 ? '完整柱头' : i === 1 ? '半截石柱' : '低矮残柱', spr.width, spr.height, 2, (g) => {
    g.drawImage(spr, 0, 0);
  }));
}

function ruinSceneCard(label: string, sub: string, over: Partial<RuinSite>, theme: 'grass' | 'lava' | 'tide' = 'grass'): HTMLElement {
  return spriteCard(label, sub, 176, 150, 1, (g) => {
    const pal = theme === 'lava' ? ['#35292a', '#4a3836', '#231a1c'] : theme === 'tide' ? ['#c9b379', '#dcc68f', '#b39a64'] : ['#2c472a', '#35552f', '#2a4228'];
    g.fillStyle = pal[0];
    g.fillRect(0, 0, 176, 150);
    g.fillStyle = pal[1];
    for (let i = 0; i < 70; i++) g.fillRect((i * 37 + 11) % 176, (i * 53 + 7) % 150, 3, 2);
    g.fillStyle = pal[2];
    for (let i = 0; i < 40; i++) g.fillRect((i * 61 + 5) % 176, (i * 29 + 3) % 150, 2, 1);
    const ruin = makeRuin({ ...over, x: 88, y: 112, lift: 0 });
    drawRuinGround(g, ruin, 1.4);
    const pillars: Array<[number, number, number]> = [[-44, -30, 0], [44, -30, 1], [-44, 20, 2], [44, 20, 1]];
    const draws: Array<{ y: number; draw: () => void }> = pillars.map(([dx, dy, v]) => ({
      y: ruin.y + dy,
      draw: () => {
        const spr = getRuinPillarSprite(ruin.variant + v);
        g.drawImage(spr, Math.round(ruin.x + dx) - 16, Math.round(ruin.y + dy) - 60);
      },
    }));
    draws.push({ y: ruin.y, draw: () => drawRuinAltar(g, ruin, 1.4) });
    draws.sort((a, b) => a.y - b.y);
    for (const d of draws) d.draw();
  });
}
ruinsGrid.appendChild(ruinSceneCard('远古遗迹 · 封印', '守卫未击败 · 星核暗淡', {}));
ruinsGrid.appendChild(ruinSceneCard('远古遗迹 · 解封', '守卫已击败 · 星核发光', { guardianDefeated: true }));
ruinsGrid.appendChild(ruinSceneCard('熔心祭坛 · 炎心', '秘境奖励 · 炎心晶体', { id: 4, name: '熔心祭坛', reward: 'flameHeart', guardianDefeated: true }, 'lava'));
ruinsGrid.appendChild(ruinSceneCard('潮心祭坛 · 潮心', '秘境奖励 · 潮心晶体', { id: 5, name: '潮心祭坛', reward: 'tideHeart', guardianDefeated: true }, 'tide'));
for (const opened of [false, true]) {
  ruinsGrid.appendChild(spriteCard(opened ? '补给箱 · 已开启' : '补给箱 · 未开启', 'drawSupplyCache · 28×30', 28, 30, 3, (g) => {
    drawSupplyCache(g, makeCache(opened), 1.2);
    if (opened) {
      g.clearRect(0, 0, 1, 1);
    }
  }));
}

const cropsGrid = byId('crops-grid');
const CROP_CARDS: Array<[CropKind, string]> = [['wheat', '小麦'], ['carrot', '胡萝卜'], ['pumpkin', '南瓜']];
const STAGE_NAMES = ['种子', '幼苗', '成长', '成熟'];
const CROP_GROWTH = [0.1, 0.36, 0.72, 1];
for (const [crop, name] of CROP_CARDS) {
  const card = document.createElement('div');
  card.className = 'sprite-card crop-card';
  const title = document.createElement('b');
  title.textContent = name + ' · 4 个生长阶段';
  const row = document.createElement('div');
  row.className = 'crop-stages';
  for (let stage = 0; stage < 4; stage++) {
    const wrap = document.createElement('div');
    wrap.className = 'crop-stage';
    const c = document.createElement('canvas');
    c.width = 24; c.height = 36;
    const g = c.getContext('2d')!;
    g.imageSmoothingEnabled = false;
    const plot: FarmPlot = {
      tx: stage * 3 + 1, ty: 2, x: 12, y: 18, lift: 0, moisture: 85, crop, growth: CROP_GROWTH[stage], notified: false,
    };
    drawFarmPlot(g, plot, 0.6);
    const label = document.createElement('span');
    label.textContent = STAGE_NAMES[stage];
    wrap.append(c, label);
    row.appendChild(wrap);
  }
  const sub = document.createElement('small');
  sub.textContent = 'drawFarmPlot · ' + crop;
  card.append(title, row, sub);
  cropsGrid.appendChild(card);
}

const fxCanvas = byId<HTMLCanvasElement>('fx-canvas');
const fx = fxCanvas.getContext('2d')!;
const fxBeaconLit = makeStructure('beacon', 470, 180, true);
const fxBeaconOff = makeStructure('beacon', 720, 180, false);
const fxRuin = makeRuin({ x: 950, y: 166, lift: 0, guardianDefeated: true, id: 2 });

function renderFx(time: number): void {
  const g = fx;
  const grad = g.createLinearGradient(0, 0, 0, 240);
  grad.addColorStop(0, '#111912');
  grad.addColorStop(0.7, '#1c2a19');
  grad.addColorStop(1, '#0e150e');
  g.fillStyle = grad;
  g.fillRect(0, 0, 1120, 240);
  g.fillStyle = 'rgba(126, 171, 94, 0.18)';
  g.fillRect(0, 180, 1120, 60);
  g.fillStyle = 'rgba(244, 232, 200, 0.1)';
  g.fillRect(0, 180, 1120, 1);

  // 营火
  const camp = getStructureSprite('campfire');
  g.drawImage(camp, 200 - camp.width / 2, 180 + 9 - 22);
  drawFlame(g, 200, 184, time, 1, 'fire', 1.3);

  // 已点亮信标
  drawBeaconBack(g, fxBeaconLit, time);
  const beac = getStructureSprite('beacon');
  g.drawImage(beac, 470 - beac.width / 2, 180 + 9 - 74);
  drawBeaconFront(g, fxBeaconLit, time);

  // 未点亮信标
  g.drawImage(beac, 720 - beac.width / 2, 180 + 9 - 74);

  // 解封祭坛
  drawRuinGround(g, fxRuin, time);
  const pillars: Array<[number, number, number]> = [[-44, -30, 0], [44, -30, 1], [-44, 20, 2], [44, 20, 1]];
  const draws: Array<{ y: number; draw: () => void }> = pillars.map(([dx, dy, v]) => ({
    y: fxRuin.y + dy,
    draw: () => {
      const spr = getRuinPillarSprite(fxRuin.variant + v);
      g.drawImage(spr, Math.round(fxRuin.x + dx) - 16, Math.round(fxRuin.y + dy) - 60);
    },
  }));
  draws.push({ y: fxRuin.y, draw: () => drawRuinAltar(g, fxRuin, time) });
  draws.sort((a, b) => a.y - b.y);
  for (const d of draws) d.draw();
}

// ---------------------------------------------------------------------------
// 04 图标
// ---------------------------------------------------------------------------

const ITEM_ICONS: Array<[ItemId, string]> = [
  ['wood', '木材'], ['stone', '石头'], ['fiber', '纤维'], ['flint', '燧石'], ['berry', '浆果'], ['rawMeat', '生肉'],
  ['cookedMeat', '烤肉'], ['bread', '面包'], ['stew', '南瓜浓汤'], ['carrot', '胡萝卜'], ['pumpkin', '南瓜'], ['wheat', '小麦'],
  ['bandage', '绷带'], ['core', '归航核心'], ['wheatSeed', '小麦种子'], ['carrotSeed', '胡萝卜种子'], ['pumpkinSeed', '南瓜种子'],
  ['axe', '石斧'], ['pickaxe', '石镐'], ['spear', '长矛'], ['hoe', '锄头'], ['watercan', '水壶'], ['torch', '火把'], ['seeds', '种子袋'],
  ['campfire', '营火'], ['wall', '木墙'], ['spike', '尖刺陷阱'], ['beacon', '归航信标'],
  ['emberOre', '赤晶矿'], ['sulfur', '硫磺'], ['flameHeart', '炎心'], ['frostCrystal', '霜晶'], ['cactusFruit', '仙人掌果'],
  ['coral', '珊瑚'], ['tideHeart', '潮心'], ['pearl', '海珠'], ['emberCharm', '炎息护符'], ['frostCloak', '霜纹披风'],
  ['tideCharm', '潮汐护符'], ['starCompass', '星辉罗盘'],
];
const itemsGrid = byId('items-grid');
for (const [id, label] of ITEM_ICONS) {
  const chip = document.createElement('div');
  chip.className = 'icon-chip';
  chip.title = label + ' · ' + id;
  const c = createIconCanvas(id, 48, 'item');
  const span = document.createElement('span');
  span.textContent = label;
  chip.append(c, span);
  itemsGrid.appendChild(chip);
}

const SYSTEM_ICONS: Array<[StatIcon | Period, string, 'stat' | 'period']> = [
  ['hp', '生命', 'stat'], ['hunger', '饱食', 'stat'], ['stamina', '体力', 'stat'], ['bandage', '绷带', 'stat'],
  ['dawn', '黎明', 'period'], ['morning', '清晨', 'period'], ['afternoon', '午后', 'period'], ['dusk', '黄昏', 'period'], ['night', '夜晚', 'period'],
];
const systemGrid = byId('system-grid');
for (const [id, label, kind] of SYSTEM_ICONS) {
  const chip = document.createElement('div');
  chip.className = 'icon-chip';
  chip.title = label + ' · ' + id;
  const c = createIconCanvas(id, 48, kind);
  const span = document.createElement('span');
  span.textContent = label;
  chip.append(c, span);
  systemGrid.appendChild(chip);
}

// ---------------------------------------------------------------------------
// 动画循环
// ---------------------------------------------------------------------------

function tick(nowMs: number): void {
  const time = nowMs / 1000;
  renderHero(time);
  renderActors(time);
  renderBosses(time);
  renderFx(time);
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);
