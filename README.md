# 像素美术库 · PIXEL WILDS ART

[![License: MIT](https://img.shields.io/badge/License-MIT-ffb648.svg)](#许可协议)
[![Canvas 2D](https://img.shields.io/badge/Canvas-2D-78dbe8.svg)](https://developer.mozilla.org/docs/Web/API/Canvas_API)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.x-646cff.svg)](https://vite.dev/)

从俯视角像素生存游戏《像素世界生存 · PIXEL WILDS》中提取的**纯 Canvas 2D 像素美术代码与资源**。  
所有地形、断崖、角色、敌人、五位地图首领、建筑、传送门、遗迹、作物、物品与装备图标、火焰与光效都由色块逐像素实时绘制——**运行时不加载任何外部图片**，可独立运行、预览与复用。

![像素美术库画廊](docs/gallery-top.png)

> 在线画廊：`npm run dev` 后打开 http://127.0.0.1:5174  
> 完整整页截图见 [`docs/gallery.png`](docs/gallery.png)。

## 仓库内容

本仓库只包含**美术相关代码与资源**，不含完整玩法逻辑、音频、安卓工程与安装包。

```text
mypixelart/
├─ src/
│  ├─ art/
│  │  ├─ sprites.ts      # 精灵绘制：角色、敌人与五位首领、资源、建筑、传送门、遗迹、作物、火焰与信标特效
│  │  ├─ icons.ts        # 图标绘制：40 个物品/装备图标、状态与时段图标工厂 createIconCanvas
│  │  ├─ terrain.ts      # 地形绘制：14 种地表、128×128 程序化岛屿（含火山焦土带）、三级台地、断崖、过渡、装饰与水面波纹
│  │  └─ index.ts        # 美术模块统一出口
│  ├─ core/
│  │  ├─ data.ts         # 美术模块所需的最小类型与尺寸常量（无玩法数值）
│  │  ├─ entities.ts     # 精灵绘制函数使用的实体结构类型
│  │  └─ rng.ts          # 确定性随机数与噪声工具
│  ├─ main.ts            # 可交互画廊：所有分区自动从美术模块生成
│  └─ style.css          # 画廊页面样式
├─ assets/               # 应用图标与启动页源图（1024×1024 / 2732×2732）
├─ docs/
│  ├─ gallery-top.png    # 画廊首屏截图
│  ├─ gallery.png        # 画廊整页截图
│  └─ screenshots/       # 游戏内实际画面截图 26 张（展示美术在完整游戏中的效果）
├─ index.html
├─ package.json
├─ tsconfig.json
├─ vite.config.ts
├─ LICENSE               # MIT License
└─ README.md
```

## 快速开始

环境要求：Node.js 18 及以上。

```bash
npm install
npm run dev        # 打开画廊 http://127.0.0.1:5174
npm run build      # TypeScript 类型检查 + Vite 生产构建，输出到 dist/
npm run preview    # 预览生产构建 http://127.0.0.1:4174
```

画廊会实时展示：

- **地形与断崖**：自动从 128×128 程序化岛屿中挑选同时包含水域、台地与多样地表（火山焦土带加分）的上镜区域，叠加水面波纹、营火与旅行者；下方列出 14 种地表样本（含新增的焦土与岩浆）。
- **角色与敌人**：旅行者（携带长矛与火把）、夜泥、影狼、腐化巨兽、遗迹守卫（周期性进入蓄力姿态）；下方首领舞台展示五位地图首领——惊蛰 · 春雷巨像、夜魇 · 蚀月魔像、霜牙 · 凛冬领主、熔渊 · 炎心巨像、沧澜 · 潮汐魔像，各自拥有独立配色、元素光点与蓄力光环。
- **资源与建筑**：7 种树木、4 种岩石、4 种浆果丛、4 种纤维草，以及五种地图专属资源：赤晶矿脉、硫磺矿、霜晶簇、珊瑚丛、仙人掌（各 2 变体，并带采空残迹元数据）；营火、木墙、尖刺陷阱、归航信标；三种配色的金圈传送门（熔岩矿窟 / 潮汐遗境 / 返回传送门）；3 种遗迹石柱、封印/解封祭坛、熔心祭坛（炎心）与潮心祭坛（潮心）、开/合补给箱；三种作物的 4 个生长阶段。
- **动态火焰、信标与传送门**：营火火焰、已点亮信标的火焰与光柱、未点亮信标、解封后的星核祭坛；传送门涡流、地面符文与悬浮名称按时间参数绘制。
- **图标**：40 个物品与装备图标（新增赤晶矿、硫磺、炎心、霜晶、仙人掌果、珊瑚、潮心、海珠与四件秘宝装备）、4 个状态图标、5 个时段图标。

## 美术模块一览

### 1. 精灵 `src/art/sprites.ts`

所有精灵均为独立离屏 Canvas 或按帧绘制的像素画，主要导出：

| 导出 | 说明 |
| --- | --- |
| `drawPlayer(ctx, player, time, tool, hasTorch)` | 旅行者：行走摆动、朝向翻转、6 种手持工具动作、翻滚/受击状态、随身火把 |
| `drawEnemy(ctx, enemy, time)` | 夜泥、影狼、腐化巨兽、遗迹守卫与五位地图首领（5 套配色、缩放 1.26、环绕元素光点与蓄力光环）；含出生缩放、受击白闪、死亡塌缩与血条 |
| `getResourceSprite(resource)` | 树木（7 变体，含覆雪松树）、岩石（4）、浆果丛（4）、纤维草（4），以及赤晶矿脉、硫磺矿、霜晶簇、珊瑚丛、仙人掌（各 2 变体与采空残迹） |
| `getStructureSprite(kind)` | 营火、木墙、尖刺陷阱、归航信标 |
| `drawFlame / drawBeaconBack / drawBeaconFront` | 营火火焰、信标光柱与前景火焰动画 |
| `drawPortal(ctx, portal, time)` | 金圈符文传送门：三种配色涡流、石门柱、地面符文、上升光点与悬浮名称 |
| `getRuinPillarSprite / drawRuinGround / drawRuinAltar` | 远古遗迹与秘境祭坛：断裂石柱、符文地面、祭坛与悬浮奖励晶体（归航核心 / 炎心 / 潮心，封印/解封/已取走） |
| `drawSupplyCache` | 旅行者补给箱（关闭/开启两态与微光） |
| `drawFarmPlot` | 耕地与作物：干湿三档土壤、三种作物四阶段、缺水提示 |
| `SPRITE_INFO` | 精灵尺寸常量 |

### 2. 图标 `src/art/icons.ts`

| 导出 | 说明 |
| --- | --- |
| `drawItemIcon(ctx, id)` | 在 16×16 逻辑像素网格中绘制物品与装备图标（40 个，含 8 种秘境材料与 4 件秘宝装备） |
| `drawStatIcon(ctx, icon)` | 生命、饱食、体力、绷带 |
| `drawPeriodIcon(ctx, period)` | 黎明、清晨、午后、黄昏、夜晚 |
| `createIconCanvas(id, size, kind)` | 创建任意整数倍尺寸的图标 Canvas（画廊中的 48×48 图标即由此生成） |

### 3. 地形 `src/art/terrain.ts`

- **14 种地表**：深水、浅水、沙滩、草地、森林、低地岩地、百花草甸、湿地、高地草甸、高地松林、山岩、雪顶，以及新增的 **焦土**（暗红玄武岩地，带余烬裂纹）与 **岩浆**（橙红熔流、亮斑与结壳）。
- **三级台地**：低地 `lift=0`、高地 `lift=10`、山巅 `lift=20`，通过 `ELEV_STEP` 控制。
- **像素烘焙流水线**：按低地 → 高地 → 山巅分层绘制，依次叠加岩层断崖、受光边、侧缘过渡、崖底投影、地表装饰与出生点清场，最终烘焙为一张 `3072×3072` 的地形底图（128×128 格 × 24 px）。
- **动态水面**：`drawWaterWaves(ctx, world, x0, y0, x1, y1, time)` 只处理视野内水格，叠加波纹与岸线像素。
- **示例地图生成器**：`World` 类保留 128×128 程序化岛屿（含东南外环的火山焦土带：焦土、岩浆湖与余烬）、装饰、资源与遗迹布点，用于驱动画廊展示真实地形；它不是游戏主循环的一部分。

> `src/core/` 只提供绘制所需的最小类型、常量与确定性随机工具，不包含战斗、农耕、合成、任务或界面逻辑。

## 使用示例

美术模块全部是纯 Canvas 2D 函数，可在任意浏览器项目中直接复用：

```ts
import { createIconCanvas, getStructureSprite, getRuinPillarSprite, drawPlayer } from './src/art';
import type { PlayerState } from './src/core/entities';

// 1) 生成物品图标画布（48×48）
const icon = createIconCanvas('core', 48, 'item');
document.body.appendChild(icon);

// 2) 直接绘制建筑 / 遗迹精灵
const ctx = canvas.getContext('2d')!;
ctx.imageSmoothingEnabled = false;
const beacon = getStructureSprite('beacon');
ctx.drawImage(beacon, 100, 60);
ctx.drawImage(getRuinPillarSprite(0), 180, 60);

// 3) 按帧绘制角色（传入符合 PlayerState 结构的状态对象）
drawPlayer(ctx, playerState, performance.now() / 1000, 'spear', true);
```

使用地形模块：

```ts
import { World, drawWaterWaves } from './src/art/terrain';

const world = new World();               // 生成 128×128 的示例岛屿（含火山焦土带）
ctx.drawImage(world.terrainCanvas, 600, 480, 560, 220, 0, 0, 1120, 440);
// 放大 2 倍后在相同坐标系叠加动态波纹
ctx.save();
ctx.scale(2, 2);
ctx.translate(-600, -480);
drawWaterWaves(ctx, world, 600, 480, 1160, 700, time);
ctx.restore();
```

## 美术实现要点

- **零外部图片**：所有图形由 `ctx.fillRect` 像素块拼出；`assets/` 中的 PNG 只是图标/启动页的导出成品，运行时不依赖它们。
- **逻辑像素网格**：图标使用 16×16 网格并通过 `setTransform(size / 16, ...)` 整数倍缩放；地形瓦片为 24×24 像素。
- **确定性生成**：使用 `mulberry32`、`hash2`、`fbm` 等确定性随机算法，同一世界种子每次生成完全一致的地形、树木变体与装饰位置。
- **像素清晰度**：所有画布关闭抗锯齿（`imageSmoothingEnabled = false`），页面使用 `image-rendering: pixelated`，缩放后保持硬边像素。
- **动态细节**：火焰、信标光柱、水面波纹、传送门涡流、角色步伐与首领蓄力均在渲染时按时间参数计算，无需序列帧图片。
- **主题色板**：暗绿营地、琥珀火光、青色星核、灰白雪顶之外，新增雷金（惊蛰）、月紫（夜魇）、冰蓝（霜牙）、赤铜熔金（熔渊）、深海青（沧澜）五套首领色板，以及焦土暗红与熔岩橙红的火山主题色。

## 与完整游戏的关系

本仓库是《像素世界生存 · PIXEL WILDS》美术部分的独立整理版。完整游戏还包含三座可选出发岛屿、两处秘境、采集与农耕、四季与天气、五位首领与天时战斗、营火休整、四件秘宝装备、归航试炼、触屏操控与安卓外壳等玩法，均不在本仓库范围内。

以下截图来自完整游戏（全部 26 张见 `docs/screenshots/`），用于展示这些美术代码在实际场景中的组合效果：

| 标题界面 · 出发岛屿选择 | 赤砂岛 · 绿洲与仙人掌 | 霜脊岛 · 地热草甸与霜晶 |
| --- | --- | --- |
| ![标题界面](docs/screenshots/title.png) | ![赤砂岛](docs/screenshots/redsand.png) | ![霜脊岛](docs/screenshots/frost.png) |

| 翠野岛 · 火山焦土带与传送门 | 熔岩矿窟 · 焦土与返回传送门 | 潮汐遗境 · 浅滩与珊瑚 |
| --- | --- | --- |
| ![火山焦土带](docs/screenshots/volcano-portal.png) | ![熔岩矿窟](docs/screenshots/lava-realm.png) | ![潮汐遗境](docs/screenshots/tide-realm.png) |

| 惊蛰 · 春雷巨像 | 熔渊 · 炎心巨像 | 沧澜 · 潮汐魔像 |
| --- | --- | --- |
| ![惊蛰](docs/screenshots/boss-thunder.png) | ![熔渊](docs/screenshots/boss-lava.png) | ![沧澜](docs/screenshots/boss-tide.png) |

| 菜园与营火 | 远古遗迹 · 春雨 | 归航试炼 |
| --- | --- | --- |
| ![农田与营火](docs/screenshots/farm.png) | ![远古遗迹](docs/screenshots/ruins.png) | ![归航试炼](docs/screenshots/assault.png) |

| 制作台 · 秘境装备 | 夜间营地 | 触屏首领战 |
| --- | --- | --- |
| ![秘境装备](docs/screenshots/craft-relic.png) | ![夜间营地](docs/screenshots/night-camp.png) | ![触屏首领战](docs/screenshots/mobile-ruins.png) |

## 许可协议

本仓库代码、素材与截图以 **MIT License** 发布，版权归 © 2026 alermery 所有。你可以自由使用、修改、分发与商用，只需保留版权声明与许可声明。详见 [`LICENSE`](LICENSE)。

```text
MIT License · Copyright (c) 2026 alermery
```
