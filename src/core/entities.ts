import type { CropKind, EnemyKind, MaterialId, PlaceableId, ResourceKind, StructureKind } from './data';

export interface ResourceEntity {
  id: number;
  kind: ResourceKind;
  x: number;
  y: number;
  tx: number;
  ty: number;
  hp: number;
  maxHp: number;
  variant: number;
  depleted: boolean;
  respawnAt: number;
  shake: number;
  flash: number;
  sway: number;
  /** 所在格子的视觉抬升像素（低地 0，高地 8，山巅 16）。 */
  lift: number;
}

export interface Structure {
  id: number;
  kind: StructureKind;
  tx: number;
  ty: number;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  lit: boolean;
  flash: number;
  lastHit: number;
  trigger: number;
  placedAt: number;
  lift: number;
}

export interface Drop {
  id: number;
  item: MaterialId;
  count: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  z: number;
  vz: number;
  age: number;
  grounded: boolean;
}

export interface Enemy {
  id: number;
  kind: EnemyKind;
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  knockX: number;
  knockY: number;
  facing: number;
  attackCd: number;
  hitFlash: number;
  dead: boolean;
  deathT: number;
  targetBeacon: boolean;
  structTarget: number | null;
  blockedTime: number;
  spikeCd: number;
  spawnT: number;
  anim: number;
  moving: boolean;
  attacking: number;
  slowT: number;
  slideT: number;
  slideDir: number;
  lift: number;
  /** 遗迹守卫所属的遗迹 id；其他敌人为 null。 */
  guardianRuin: number | null;
  /** 震地攻击冷却与蓄力倒计时（蓄力期间原地不动并显示范围预警）。 */
  slamCd: number;
  slamCharge: number;
}

export interface RuinSite {
  id: number;
  name: string;
  tx: number;
  ty: number;
  x: number;
  y: number;
  lift: number;
  elevation: number;
  variant: number;
  guardianSpawned: boolean;
  guardianDefeated: boolean;
  coreTaken: boolean;
  /** 祭坛奖励：主遗迹为归航核心，秘境祭坛为炎心 / 潮心。 */
  reward: MaterialId;
}

/** 地图传送门（用于绘制金圈符文传送门与悬浮名称）。 */
export interface PortalSite {
  id: number;
  kind: 'lava' | 'tide' | 'home';
  target: string | null;
  tx: number;
  ty: number;
  x: number;
  y: number;
  lift: number;
  name: string;
}

export interface CacheSite {
  id: number;
  tx: number;
  ty: number;
  x: number;
  y: number;
  lift: number;
  opened: boolean;
  variant: number;
}

export type ParticleKind = 'pixel' | 'smoke' | 'spark' | 'leaf';

export interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: ParticleKind;
  drag: number;
}

export interface AmbientMote {
  x: number;
  y: number;
  phase: number;
  speed: number;
  kind: 'firefly' | 'leaf' | 'mote' | 'ember';
  drift: number;
}

export interface Assault {
  active: boolean;
  elapsed: number;
  total: number;
  spawnTimer: number;
  spawned: number;
  lightningT: number;
  nextLightning: number;
  brutesSpawned: number;
  /** 最后 15 秒「夜潮狂涌」是否已经播报。 */
  surgeAnnounced: boolean;
}

export interface FarmPlot {
  tx: number;
  ty: number;
  x: number;
  y: number;
  lift: number;
  moisture: number;
  crop: CropKind | null;
  growth: number;
  notified: boolean;
}

export interface FarmHint {
  tx: number;
  ty: number;
  x: number;
  y: number;
  lift: number;
  valid: boolean;
  mode: 'till' | 'water' | 'plant' | 'harvest';
}

export interface PlacementPreview {
  kind: PlaceableId;
  tx: number;
  ty: number;
  x: number;
  y: number;
  valid: boolean;
}

export interface Floater {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  bold: boolean;
}

export interface PlayerState {
  x: number;
  y: number;
  hp: number;
  maxHp: number;
  hunger: number;
  maxHunger: number;
  stamina: number;
  maxStamina: number;
  vx: number;
  vy: number;
  knockX: number;
  knockY: number;
  moveDirX: number;
  moveDirY: number;
  aim: number;
  moving: boolean;
  walk: number;
  facing: number;
  swingT: number;
  swingDur: number;
  swingAim: number;
  swingTool: string | null;
  swingHit: boolean;
  dodgeT: number;
  dodgeCd: number;
  dodgeDirX: number;
  dodgeDirY: number;
  iframe: number;
  hurtT: number;
  lastHurt: number;
  lastSprint: number;
  sprinting: boolean;
  dead: boolean;
  stepT: number;
  exhaustT: number;
  lift: number;
}
