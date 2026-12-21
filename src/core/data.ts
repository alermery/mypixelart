/**
 * 美术模块所需的最小类型与常量。
 * 从《像素世界生存 · PIXEL WILDS》的数据层裁剪而来：只保留精灵、图标、
 * 地形绘制会用到的形状与尺寸常量，不包含任何玩法数值或配方逻辑。
 */

export const TILE = 24;
export const MAP_W = 128;
export const MAP_H = 128;
export const WORLD_W = TILE * MAP_W;
export const WORLD_H = TILE * MAP_H;

/** 每一级台地抬升的视觉像素高度（低地 0，高地 10，山巅 20）。 */
export const ELEV_STEP = 10;
export const RUIN_COUNT = 3;
export const CACHE_COUNT = 6;

export type MaterialId =
  | 'wood' | 'stone' | 'fiber' | 'flint' | 'berry' | 'rawMeat' | 'cookedMeat' | 'bread' | 'stew'
  | 'carrot' | 'pumpkin' | 'wheat' | 'bandage' | 'core' | 'wheatSeed' | 'carrotSeed' | 'pumpkinSeed'
  | 'emberOre' | 'sulfur' | 'flameHeart' | 'frostCrystal' | 'cactusFruit' | 'coral' | 'tideHeart' | 'pearl';
export type ToolId = 'axe' | 'pickaxe' | 'spear' | 'hoe' | 'watercan' | 'torch';
export type PlaceableId = 'campfire' | 'wall' | 'spike' | 'beacon';
/** 不占快捷栏、制作后自动生效的秘境装备。 */
export type EquipId = 'emberCharm' | 'frostCloak' | 'tideCharm' | 'starCompass';
export type SeedItemId = 'wheatSeed' | 'carrotSeed' | 'pumpkinSeed';
export type CropKind = 'wheat' | 'carrot' | 'pumpkin';
export type SpecialItemId = 'seeds';
export type ItemId = MaterialId | ToolId | PlaceableId | SpecialItemId | EquipId;
export type ResourceKind = 'tree' | 'rock' | 'bush' | 'grass' | 'emberRock' | 'sulfurRock' | 'frostCrystal' | 'coral' | 'cactus';
export type StructureKind = PlaceableId;
export type EnemyKind = 'slime' | 'wolf' | 'brute' | 'guardian' | 'boss';
export type Terrain = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type Period = 'dawn' | 'morning' | 'afternoon' | 'dusk' | 'night';

export const TERRAIN = {
  DEEP: 0 as Terrain,
  SHALLOW: 1 as Terrain,
  SAND: 2 as Terrain,
  GRASS: 3 as Terrain,
  FOREST: 4 as Terrain,
  STONE: 5 as Terrain,
  MEADOW: 6 as Terrain,
  MARSH: 7 as Terrain,
  HIGHLAND: 8 as Terrain,
  PINE: 9 as Terrain,
  MOUNTAIN: 10 as Terrain,
  SNOW: 11 as Terrain,
  CINDER: 12 as Terrain,
  MAGMA: 13 as Terrain,
};

/** 仅用于地形示例图中资源与遗迹的间距/重生字段，保持与游戏一致的形状。 */
export const RESOURCE_DEFS: Record<ResourceKind, { name: string; hp: number; radius: number; respawnMinutes: number }> = {
  tree: { name: '树木', hp: 6, radius: 7, respawnMinutes: 2600 },
  rock: { name: '岩石', hp: 6, radius: 9, respawnMinutes: 2600 },
  bush: { name: '浆果丛', hp: 2, radius: 6, respawnMinutes: 820 },
  grass: { name: '纤维草', hp: 1, radius: 0, respawnMinutes: 430 },
  emberRock: { name: '赤晶矿脉', hp: 6, radius: 9, respawnMinutes: 1440 },
  sulfurRock: { name: '硫磺矿', hp: 5, radius: 8, respawnMinutes: 960 },
  frostCrystal: { name: '霜晶簇', hp: 5, radius: 8, respawnMinutes: 960 },
  coral: { name: '珊瑚丛', hp: 3, radius: 7, respawnMinutes: 480 },
  cactus: { name: '仙人掌', hp: 3, radius: 7, respawnMinutes: 480 },
};
