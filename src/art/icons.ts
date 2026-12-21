import type { ItemId, Period } from '../core/data';

type G = CanvasRenderingContext2D;

/** 在 16×16 的逻辑像素网格中绘制一个色块。 */
function P(g: G, x: number, y: number, w: number, h: number, c: string): void {
  g.fillStyle = c;
  g.fillRect(x, y, w, h);
}

function drawWood(g: G): void {
  // 两根交叠的原木
  P(g, 2, 3, 12, 5, '#4a2b18');
  P(g, 2, 4, 12, 3, '#b97b43');
  P(g, 3, 4, 10, 1, '#dea86a');
  P(g, 3, 7, 10, 1, '#7e4a27');
  P(g, 2, 4, 2, 3, '#f2d19a');
  P(g, 3, 5, 1, 1, '#b98752');
  P(g, 12, 4, 2, 3, '#f2d19a');
  P(g, 13, 5, 1, 1, '#b98752');
  // 小枝
  P(g, 10, 2, 2, 1, '#8e5a32');
  P(g, 11, 1, 1, 2, '#c18a51');

  P(g, 1, 8, 13, 6, '#3f2414');
  P(g, 2, 9, 11, 4, '#a96c3b');
  P(g, 3, 9, 9, 1, '#d9a366');
  P(g, 3, 12, 9, 1, '#6f4022');
  P(g, 1, 9, 3, 4, '#f2d19a');
  P(g, 2, 10, 1, 2, '#b98752');
  P(g, 12, 9, 2, 4, '#f2d19a');
  P(g, 13, 10, 1, 2, '#b98752');
  P(g, 6, 10, 3, 1, '#8e5a32');
}

function drawStone(g: G): void {
  P(g, 7, 1, 4, 1, '#5c6468');
  P(g, 5, 2, 7, 1, '#778083');
  P(g, 4, 3, 9, 1, '#a9b0ad');
  P(g, 3, 4, 11, 2, '#b9bfb8');
  P(g, 2, 6, 12, 4, '#9ba3a0');
  P(g, 2, 10, 12, 2, '#7c8586');
  P(g, 3, 12, 10, 2, '#5c6568');
  P(g, 5, 14, 6, 1, '#434a4f');
  // 高光切面
  P(g, 5, 3, 4, 2, '#dfe3db');
  P(g, 4, 5, 3, 2, '#cfd4cd');
  P(g, 8, 4, 4, 2, '#b1b8b2');
  // 暗部与裂纹
  P(g, 11, 6, 3, 4, '#6e7779');
  P(g, 4, 11, 8, 1, '#545c60');
  P(g, 7, 7, 1, 3, '#596266');
  P(g, 8, 9, 2, 1, '#596266');
  P(g, 12, 10, 1, 2, '#4c5458');
}

function drawFiber(g: G): void {
  // 背后的草叶
  P(g, 5, 10, 2, 3, '#376f3a');
  P(g, 5, 7, 2, 3, '#4f9a46');
  P(g, 4, 4, 2, 3, '#5da64f');
  P(g, 3, 2, 3, 2, '#9cd46b');
  P(g, 3, 1, 1, 1, '#c7ed91');

  P(g, 9, 11, 2, 2, '#376f3a');
  P(g, 9, 8, 2, 3, '#5da64f');
  P(g, 10, 5, 2, 3, '#6cb85a');
  P(g, 11, 2, 2, 3, '#9cd46b');
  P(g, 11, 1, 1, 1, '#d4f29d');

  // 中间主叶
  P(g, 7, 11, 2, 3, '#3a773e');
  P(g, 7, 8, 2, 3, '#4f9a46');
  P(g, 7, 5, 2, 3, '#64b054');
  P(g, 8, 2, 2, 3, '#a5dc75');
  P(g, 8, 1, 1, 1, '#d9f4a5');

  // 右侧短叶
  P(g, 10, 11, 2, 2, '#3a773e');
  P(g, 11, 8, 2, 3, '#72b95c');
  P(g, 12, 5, 2, 3, '#8dca69');
  P(g, 13, 4, 1, 1, '#c0e58a');

  // 捆扎绳
  P(g, 5, 8, 6, 3, '#6f4924');
  P(g, 6, 8, 5, 2, '#d9a55f');
  P(g, 6, 8, 5, 1, '#f3d195');
  P(g, 6, 10, 5, 1, '#8f6034');
}

function drawFlint(g: G): void {
  P(g, 10, 1, 2, 2, '#748294');
  P(g, 9, 3, 3, 2, '#c7d5df');
  P(g, 8, 5, 4, 2, '#7c8a9b');
  P(g, 7, 7, 5, 2, '#a9b8c5');
  P(g, 5, 9, 6, 2, '#586476');
  P(g, 4, 11, 6, 2, '#3d4758');
  P(g, 4, 13, 4, 1, '#252d3a');
  P(g, 10, 2, 1, 2, '#f2f8fb');
  P(g, 9, 4, 2, 2, '#eef5f9');
  P(g, 7, 7, 2, 2, '#d0dde7');
  P(g, 10, 6, 2, 2, '#8fa0b1');
  P(g, 6, 9, 2, 2, '#6f7d90');
  P(g, 5, 12, 2, 1, '#2a3341');
  P(g, 13, 3, 1, 1, '#bfe7f3');
  P(g, 2, 7, 1, 1, '#bfe7f3');
}

function drawCore(g: G): void {
  // 悬浮的青色星核：菱形晶体 + 金色环扣与高光
  P(g, 7, 0, 2, 2, '#ffcf6e');
  P(g, 7, 1, 2, 1, '#fff0b8');
  P(g, 6, 2, 4, 2, '#5fd3ea');
  P(g, 5, 4, 6, 2, '#4cc2dd');
  P(g, 4, 5, 8, 2, '#7ee9f3');
  P(g, 3, 6, 10, 4, '#3fb2ce');
  P(g, 4, 9, 8, 2, '#2c8ca8');
  P(g, 5, 11, 6, 2, '#246f88');
  P(g, 6, 13, 4, 1, '#1a5068');
  P(g, 1, 7, 4, 2, '#ffcf6e');
  P(g, 1, 8, 2, 1, '#fff0b8');
  P(g, 11, 7, 4, 2, '#c9771e');
  P(g, 13, 7, 2, 1, '#ffcf6e');
  P(g, 5, 5, 2, 2, '#b8f6fd');
  P(g, 6, 6, 4, 4, '#d9fbff');
  P(g, 7, 6, 2, 4, '#ffffff');
  P(g, 10, 10, 1, 1, '#9beeff');
  P(g, 2, 4, 1, 1, '#b8f6fd');
  P(g, 13, 12, 1, 1, '#9beeff');
}

function drawBerry(g: G): void {
  // 叶片与果柄
  P(g, 8, 3, 1, 3, '#5a3a24');
  P(g, 6, 2, 3, 2, '#5fa64a');
  P(g, 9, 1, 3, 2, '#8dca69');
  P(g, 10, 1, 2, 1, '#c3e88e');
  P(g, 5, 3, 2, 1, '#3f7c3c');

  const blob = (cx: number, cy: number, base: string, light: string, dark: string) => {
    P(g, cx - 1, cy - 3, 3, 1, dark);
    P(g, cx - 3, cy - 2, 7, 1, dark);
    P(g, cx - 4, cy - 1, 8, 3, dark);
    P(g, cx - 3, cy + 2, 7, 1, dark);
    P(g, cx - 1, cy + 3, 3, 1, dark);
    P(g, cx - 2, cy - 2, 4, 1, base);
    P(g, cx - 3, cy - 1, 6, 3, base);
    P(g, cx - 2, cy + 2, 4, 1, base);
    P(g, cx - 2, cy - 1, 2, 2, light);
    P(g, cx + 1, cy + 1, 2, 1, dark);
  };
  blob(5, 9, '#d83b52', '#ff7d89', '#7e1e31');
  blob(11, 9, '#c93148', '#f66a7a', '#701a2b');
  blob(8, 6, '#e34a5f', '#ff909a', '#872036');
  blob(8, 11, '#d63a52', '#ff7a87', '#7e1e31');
  P(g, 6, 5, 1, 1, '#ffe2e4');
  P(g, 4, 8, 1, 1, '#ffe2e4');
}

function drawMeat(g: G, cooked: boolean): void {
  const c = cooked
    ? ['#4f2717', '#8a4827', '#bb6a37', '#e59a54', '#f9cf8b', '#5f2c1a']
    : ['#6f1f2e', '#b73747', '#e45a66', '#ff8f97', '#ffe0d4', '#953046'];
  // 骨头
  P(g, 0, 9, 2, 2, '#fff8e8');
  P(g, 1, 8, 2, 1, '#fff8e8');
  P(g, 1, 11, 2, 1, '#d5c7ae');
  P(g, 2, 9, 4, 3, '#f2e4ca');
  P(g, 3, 10, 3, 1, '#c9b99e');
  // 肉块轮廓
  P(g, 5, 5, 5, 1, c[0]);
  P(g, 4, 6, 8, 1, c[1]);
  P(g, 3, 7, 11, 2, c[2]);
  P(g, 4, 9, 11, 3, c[1]);
  P(g, 6, 12, 8, 1, c[0]);
  P(g, 13, 8, 2, 3, c[0]);
  // 高光与脂肪纹理
  P(g, 5, 6, 4, 1, c[3]);
  P(g, 5, 7, 3, 1, c[4]);
  P(g, 9, 6, 3, 1, c[3]);
  P(g, 4, 8, 2, 1, c[3]);
  P(g, 10, 8, 3, 1, c[3]);
  P(g, 7, 10, 5, 1, c[2]);
  P(g, 11, 10, 2, 1, c[0]);
  if (cooked) {
    P(g, 5, 8, 1, 3, c[5]);
    P(g, 8, 8, 1, 3, c[5]);
    P(g, 11, 8, 1, 2, c[5]);
    P(g, 6, 3, 1, 2, '#f4ead7');
    P(g, 10, 2, 1, 2, '#f4ead7');
    P(g, 8, 1, 1, 2, '#f4ead7');
  } else {
    P(g, 6, 9, 1, 2, '#ffd5cb');
    P(g, 11, 9, 1, 1, '#ffd5cb');
  }
}

function drawBandage(g: G): void {
  // 外轮廓
  P(g, 5, 2, 6, 1, '#8d897c');
  P(g, 3, 3, 10, 1, '#8d897c');
  P(g, 2, 4, 12, 8, '#8d897c');
  P(g, 3, 12, 10, 1, '#8d897c');
  P(g, 5, 13, 6, 1, '#6f6b60');
  // 布卷
  P(g, 5, 3, 6, 1, '#f7f2e4');
  P(g, 3, 4, 10, 2, '#fbf8ec');
  P(g, 3, 6, 10, 4, '#f1ecdd');
  P(g, 3, 10, 10, 2, '#ddd6c4');
  P(g, 5, 12, 6, 1, '#c6beaa');
  P(g, 4, 4, 3, 2, '#ffffff');
  P(g, 10, 9, 2, 2, '#c9c1ae');
  // 红十字
  P(g, 7, 4, 2, 8, '#d94854');
  P(g, 5, 7, 6, 2, '#d94854');
  P(g, 7, 4, 1, 3, '#ff8a92');
  P(g, 5, 7, 2, 1, '#ff8a92');
  P(g, 8, 9, 1, 2, '#b5323e');
  // 卷边
  P(g, 12, 5, 1, 2, '#b8b09e');
  P(g, 11, 10, 2, 1, '#aaa28f');
}

function diagHandle(g: G, fromX: number, fromY: number, steps: number): void {
  for (let i = 0; i < steps; i++) {
    const x = fromX + i;
    const y = fromY - i;
    P(g, x, y, 2, 2, i % 2 === 0 ? '#a96c3b' : '#c48a52');
    P(g, x, y, 2, 1, i % 2 === 0 ? '#c99159' : '#dda86d');
    if (i === steps - 1 || i === 0) P(g, x, y + 1, 2, 1, '#6f4223');
  }
}

function drawAxe(g: G): void {
  diagHandle(g, 2, 14, 9);
  // 斧头轮廓
  P(g, 8, 2, 5, 1, '#4e585c');
  P(g, 8, 3, 1, 3, '#4e585c');
  P(g, 9, 3, 4, 1, '#d7dedb');
  P(g, 9, 4, 2, 2, '#b9c3c1');
  P(g, 12, 4, 2, 1, '#f7faf6');
  P(g, 10, 5, 2, 2, '#8f9b9c');
  P(g, 12, 5, 2, 2, '#edf2ee');
  P(g, 11, 6, 2, 1, '#a5b1b0');
  P(g, 13, 7, 1, 2, '#f7faf6');
  P(g, 11, 7, 2, 1, '#c6d0cd');
  P(g, 11, 8, 2, 1, '#e3eae5');
  P(g, 10, 8, 1, 1, '#7d898a');
  P(g, 12, 8, 1, 1, '#aab5b3');
  // 绑带
  P(g, 8, 6, 3, 2, '#e0b877');
  P(g, 8, 7, 3, 1, '#8a5a30');
}

function drawPickaxe(g: G): void {
  diagHandle(g, 2, 14, 8);
  // 弧形镐头
  const arc: Array<[number, number]> = [
    [4, 5], [5, 4], [6, 4], [7, 3], [8, 3], [9, 3], [10, 4], [11, 4], [12, 5],
  ];
  for (const [x, y] of arc) {
    P(g, x, y, 2, 2, '#5d686b');
  }
  for (const [x, y] of arc) {
    P(g, x, y, 2, 1, '#d7dedb');
  }
  P(g, 7, 4, 4, 1, '#f3f7f3');
  P(g, 2, 6, 2, 1, '#8f9b9c');
  P(g, 1, 7, 3, 2, '#e3eae5');
  P(g, 2, 9, 2, 1, '#7d898a');
  P(g, 13, 5, 1, 1, '#8f9b9c');
  P(g, 13, 6, 2, 2, '#edf2ee');
  P(g, 13, 8, 1, 2, '#a5b1b0');
  P(g, 8, 5, 3, 2, '#dbaa68');
  P(g, 8, 6, 3, 1, '#8a5a30');
}

function drawSpear(g: G): void {
  // 长柄
  for (let i = 0; i < 9; i++) {
    const x = 1 + i;
    const y = 14 - i;
    P(g, x, y, 2, 2, i % 2 === 0 ? '#9b6437' : '#bd8350');
    P(g, x, y, 2, 1, i % 2 === 0 ? '#c38a54' : '#d6a36a');
  }
  // 绑带
  P(g, 9, 6, 3, 2, '#d94854');
  P(g, 9, 6, 3, 1, '#ff8a92');
  P(g, 9, 8, 3, 1, '#8c2a35');
  // 石质矛头
  P(g, 10, 4, 2, 2, '#7c898b');
  P(g, 11, 3, 2, 2, '#cbd4d1');
  P(g, 12, 2, 2, 2, '#eef3ef');
  P(g, 13, 1, 2, 2, '#ffffff');
  P(g, 14, 0, 1, 1, '#bfe7f3');
  P(g, 11, 5, 1, 1, '#9cacb0');
  P(g, 12, 4, 1, 1, '#ffffff');
  P(g, 10, 6, 1, 1, '#657276');
}

function drawTorch(g: G): void {
  // 木柄
  P(g, 7, 7, 3, 8, '#8a5a33');
  P(g, 7, 7, 1, 8, '#c18a51');
  P(g, 9, 7, 1, 8, '#5c3a20');
  P(g, 6, 9, 5, 1, '#d9b06d');
  P(g, 6, 12, 5, 1, '#b98e54');
  // 火焰
  P(g, 5, 5, 6, 3, '#ff7b2e');
  P(g, 6, 3, 4, 3, '#ff9a32');
  P(g, 7, 1, 2, 3, '#ff6b25');
  P(g, 8, 4, 2, 3, '#ffd35a');
  P(g, 7, 5, 3, 2, '#fff2b0');
  P(g, 5, 6, 1, 2, '#ff5b23');
  P(g, 10, 5, 1, 2, '#ff5b23');
  P(g, 10, 1, 1, 2, '#ffb347');
  P(g, 3, 3, 1, 1, '#ffd35a');
  P(g, 12, 2, 1, 1, '#ff9a32');
}

function drawCampfire(g: G): void {
  // 外围石圈
  P(g, 3, 11, 10, 3, '#4a5054');
  P(g, 2, 11, 2, 2, '#8e9694');
  P(g, 4, 12, 2, 2, '#aab1ad');
  P(g, 7, 12, 2, 2, '#7b8485');
  P(g, 10, 12, 2, 2, '#aab1ad');
  P(g, 12, 11, 2, 2, '#727b7d');
  // 交叉木柴
  P(g, 3, 10, 10, 2, '#5a371f');
  P(g, 4, 9, 8, 2, '#9c6636');
  P(g, 5, 9, 4, 1, '#c98f58');
  P(g, 9, 11, 4, 1, '#7e4a27');
  // 火焰
  P(g, 4, 7, 8, 4, '#ff6b25');
  P(g, 5, 4, 3, 4, '#ff8a2e');
  P(g, 9, 5, 2, 5, '#ff7b2e');
  P(g, 7, 2, 2, 4, '#ff9a32');
  P(g, 6, 6, 4, 4, '#ffc247');
  P(g, 7, 4, 2, 3, '#ffd35a');
  P(g, 7, 7, 2, 3, '#fff1ac');
  P(g, 5, 3, 1, 2, '#ffb347');
  P(g, 11, 4, 1, 2, '#ffb347');
  P(g, 8, 0, 1, 2, '#ffd35a');
  P(g, 3, 5, 1, 1, '#ff9a32');
}

function drawWall(g: G): void {
  // 四根尖头木桩
  const logs: Array<[number, number, string, string, string]> = [
    [0, 4, '#8a5a33', '#b97d48', '#5e3a20'],
    [4, 2, '#9c6636', '#ce955c', '#6b4124'],
    [8, 3, '#85552f', '#b97d48', '#5a371f'],
    [12, 5, '#9c6636', '#c99159', '#6b4124'],
  ];
  for (const [x, top, base, light, dark] of logs) {
    P(g, x + 1, top, 2, 2, light);
    P(g, x, top + 2, 4, 12, dark);
    P(g, x + 1, top + 2, 2, 12, base);
    P(g, x + 1, top + 2, 1, 11, light);
    P(g, x + 2, top + 5, 1, 2, dark);
    P(g, x + 1, top + 9, 2, 1, dark);
  }
  // 横向绑带
  P(g, 0, 7, 16, 2, '#4a2d1a');
  P(g, 1, 7, 14, 1, '#d9a55f');
  P(g, 3, 7, 1, 2, '#6f4924');
  P(g, 7, 7, 1, 2, '#6f4924');
  P(g, 11, 7, 1, 2, '#6f4924');
  P(g, 0, 12, 16, 2, '#4a2d1a');
  P(g, 1, 12, 14, 1, '#c69456');
  P(g, 5, 12, 1, 2, '#6f4924');
  P(g, 10, 12, 1, 2, '#6f4924');
  // 底部阴影
  P(g, 0, 14, 16, 1, '#3a2416');
  P(g, 1, 15, 14, 1, '#2b1a10');
}

function drawSpike(g: G): void {
  // 木底板
  P(g, 0, 12, 16, 3, '#4a2c18');
  P(g, 1, 12, 14, 2, '#a0683b');
  P(g, 2, 12, 12, 1, '#d9a366');
  P(g, 4, 13, 1, 2, '#5b371f');
  P(g, 8, 13, 1, 2, '#5b371f');
  P(g, 12, 13, 1, 2, '#5b371f');
  // 尖刺
  const spikes: Array<[number, number]> = [[2, 4], [7, 2], [12, 4]];
  for (const [x, tipY] of spikes) {
    P(g, x + 1, tipY, 1, 2, '#f3f7f3');
    P(g, x, tipY + 2, 3, 3, '#c6d0cd');
    P(g, x, tipY + 2, 1, 3, '#eef3ef');
    P(g, x + 2, tipY + 2, 1, 3, '#7d898a');
    P(g, x - 1, tipY + 5, 5, 2, '#98a4a4');
    P(g, x - 1, tipY + 5, 2, 1, '#d7dedb');
    P(g, x - 2, tipY + 7, 7, 2, '#5f6b6e');
    P(g, x - 1, tipY + 7, 3, 1, '#919c9d');
  }
}

function drawBeacon(g: G): void {
  // 底座
  P(g, 2, 13, 12, 2, '#4b5157');
  P(g, 3, 12, 10, 1, '#8d969b');
  P(g, 1, 14, 14, 1, '#383d43');
  // 塔身
  P(g, 6, 6, 5, 7, '#6e6a61');
  P(g, 6, 6, 3, 7, '#b8b09f');
  P(g, 7, 6, 1, 7, '#e2d9c3');
  P(g, 6, 8, 5, 1, '#777267');
  P(g, 6, 10, 5, 1, '#777267');
  P(g, 6, 11, 5, 1, '#e2b35c');
  P(g, 6, 12, 5, 1, '#8a6a33');
  P(g, 5, 12, 7, 1, '#6e6a61');
  // 火盆
  P(g, 4, 4, 8, 1, '#ffe08a');
  P(g, 3, 5, 10, 2, '#d99a3d');
  P(g, 4, 5, 5, 1, '#ffe08a');
  P(g, 5, 7, 6, 1, '#8a5a28');
  P(g, 3, 6, 1, 1, '#a86f2c');
  P(g, 12, 6, 1, 1, '#a86f2c');
  // 青蓝火焰与光点
  P(g, 6, 1, 4, 4, '#48c6dc');
  P(g, 7, 0, 2, 5, '#a8f4ff');
  P(g, 6, 2, 4, 2, '#7ee9f3');
  P(g, 7, 2, 2, 2, '#f2feff');
  P(g, 4, 1, 1, 1, '#7ee9f3');
  P(g, 11, 1, 1, 1, '#7ee9f3');
  P(g, 3, 2, 1, 1, '#b6f6ff');
  P(g, 12, 2, 1, 1, '#b6f6ff');
  P(g, 9, 0, 1, 1, '#d9fbff');
}

function drawHoe(g: G): void {
  diagHandle(g, 2, 14, 9);
  // 锄头：横向短颈 + 垂直向下的扁平石刃
  P(g, 9, 2, 4, 3, '#5d686b');
  P(g, 10, 2, 4, 2, '#d7dedb');
  P(g, 11, 1, 3, 1, '#f7faf6');
  P(g, 12, 4, 3, 3, '#b9c3c1');
  P(g, 11, 7, 4, 4, '#e3eae5');
  P(g, 13, 5, 2, 8, '#f7faf6');
  P(g, 13, 12, 2, 2, '#c6d0cd');
  P(g, 11, 10, 2, 2, '#98a4a4');
  P(g, 9, 5, 2, 2, '#dbaa68');
}

function drawWatercan(g: G): void {
  // 桶身
  P(g, 3, 7, 9, 6, '#486b78');
  P(g, 4, 6, 8, 7, '#6f97a5');
  P(g, 4, 6, 2, 6, '#b5d7df');
  P(g, 3, 6, 9, 2, '#d4e8ec');
  P(g, 5, 11, 6, 2, '#547d8c');
  // 提手
  P(g, 5, 3, 6, 2, '#5f8794');
  P(g, 4, 4, 2, 3, '#5f8794');
  P(g, 10, 4, 2, 3, '#4c6f7b');
  // 壶嘴
  P(g, 12, 8, 3, 2, '#6f97a5');
  P(g, 14, 5, 2, 4, '#8bb5c0');
  P(g, 15, 4, 1, 2, '#d4e8ec');
  // 水滴与叶形标记
  P(g, 14, 10, 1, 2, '#8fe6ff');
  P(g, 12, 11, 1, 1, '#8fe6ff');
  P(g, 5, 8, 1, 3, '#d4e8ec');
  P(g, 7, 8, 3, 2, '#8fc47a');
  P(g, 8, 7, 1, 1, '#b6e09d');
}

function drawSeeds(g: G): void {
  // 种子袋
  P(g, 4, 6, 8, 7, '#6f5232');
  P(g, 3, 8, 10, 5, '#9a7850');
  P(g, 4, 8, 2, 4, '#c4a06c');
  P(g, 5, 12, 6, 2, '#5f4529');
  P(g, 6, 5, 4, 2, '#d9b06d');
  P(g, 7, 4, 2, 2, '#7a5a37');
  // 嫩芽
  P(g, 7, 1, 2, 4, '#6fb05a');
  P(g, 5, 2, 2, 2, '#8dca6c');
  P(g, 9, 2, 2, 2, '#8dca6c');
  P(g, 8, 1, 1, 2, '#b6e09d');
  // 袋身上的谷粒图案
  P(g, 6, 9, 2, 2, '#f0d48a');
  P(g, 9, 8, 2, 2, '#e8c66a');
  P(g, 8, 11, 2, 1, '#5f4529');
}

function drawWheat(g: G): void {
  const stalk = ['#d9b64a', '#e8c95e', '#cfaa42', '#d9b64a'];
  const xs = [4, 7, 10, 12];
  xs.forEach((x, i) => {
    P(g, x, 4 + (i % 2), 2, 10 - (i % 2), stalk[i]);
    P(g, x + 1, 5, 1, 6, '#b89238');
  });
  P(g, 3, 2, 3, 3, '#f0d67a'); P(g, 4, 1, 2, 2, '#fff0a8'); P(g, 3, 4, 2, 2, '#e0b84a');
  P(g, 6, 1, 3, 3, '#f0d67a'); P(g, 7, 0, 2, 2, '#fff0a8'); P(g, 6, 3, 2, 2, '#e0b84a');
  P(g, 9, 2, 3, 3, '#f0d67a'); P(g, 10, 1, 2, 2, '#fff0a8'); P(g, 9, 4, 2, 2, '#d9b64a');
  P(g, 12, 4, 3, 3, '#e8c95e'); P(g, 13, 3, 2, 2, '#fff0a8'); P(g, 12, 6, 2, 2, '#cfaa42');
  P(g, 4, 11, 9, 2, '#7f5d2a'); P(g, 5, 11, 6, 1, '#d9a55f');
  P(g, 2, 8, 2, 1, '#d9b64a'); P(g, 14, 9, 1, 2, '#cfaa42');
}

function drawCarrot(g: G): void {
  P(g, 5, 8, 6, 3, '#e88330');
  P(g, 5, 8, 5, 1, '#ffb35c');
  P(g, 5, 11, 4, 2, '#e88330');
  P(g, 6, 13, 2, 2, '#e88330');
  P(g, 7, 14, 1, 1, '#c96322');
  P(g, 9, 9, 2, 2, '#c96322');
  P(g, 7, 10, 1, 1, '#b8561e');
  P(g, 6, 3, 2, 5, '#4f9a4b'); P(g, 4, 4, 2, 3, '#6fbd5e');
  P(g, 9, 3, 2, 4, '#6fbd5e'); P(g, 10, 5, 2, 3, '#4f9a4b');
  P(g, 7, 1, 2, 3, '#8ed374'); P(g, 7, 5, 2, 3, '#3f7f40');
}

function drawPumpkin(g: G): void {
  P(g, 5, 5, 6, 2, '#b8561e');
  P(g, 3, 7, 10, 6, '#b8561e');
  P(g, 4, 6, 8, 1, '#e88330');
  P(g, 2, 8, 12, 4, '#e88330');
  P(g, 3, 12, 10, 2, '#8f4117');
  P(g, 5, 7, 2, 6, '#f5a046');
  P(g, 8, 7, 2, 6, '#c96322');
  P(g, 11, 7, 1, 5, '#f29a40');
  P(g, 4, 7, 1, 2, '#ffbf6e');
  P(g, 7, 2, 2, 4, '#5b7d3a'); P(g, 8, 2, 1, 3, '#86a856');
  P(g, 9, 3, 3, 2, '#5fa153'); P(g, 3, 4, 2, 2, '#6fb05a');
}

function drawBread(g: G): void {
  P(g, 4, 4, 8, 2, '#b9772f');
  P(g, 2, 6, 12, 5, '#b9772f');
  P(g, 3, 7, 10, 1, '#f0b35a');
  P(g, 2, 8, 12, 3, '#d98d3e');
  P(g, 4, 11, 8, 2, '#9a5a22');
  P(g, 5, 3, 4, 1, '#e2a04e');
  P(g, 4, 5, 3, 1, '#ffe09a');
  P(g, 5, 6, 1, 3, '#8f5120'); P(g, 8, 5, 1, 4, '#8f5120'); P(g, 11, 6, 1, 3, '#8f5120');
  P(g, 3, 7, 2, 1, '#ffe09a'); P(g, 10, 9, 2, 1, '#f0b35a');
}

function drawStew(g: G): void {
  P(g, 2, 6, 12, 2, '#d9b06d');
  P(g, 3, 8, 10, 4, '#8fa6ad');
  P(g, 4, 8, 8, 1, '#c4d6d9');
  P(g, 4, 12, 8, 2, '#5e747b');
  P(g, 3, 7, 10, 2, '#e88330');
  P(g, 4, 7, 4, 1, '#ffb35c');
  P(g, 6, 7, 2, 1, '#f0d67a'); P(g, 10, 7, 1, 1, '#6fb05a');
  P(g, 5, 3, 1, 3, '#e6efef'); P(g, 8, 2, 1, 3, '#e6efef'); P(g, 11, 3, 1, 3, '#e6efef');
  P(g, 5, 14, 6, 1, '#445257');
  P(g, 3, 9, 1, 3, '#c4d6d9');
}

function drawWheatSeed(g: G): void {
  P(g, 4, 7, 4, 3, '#d9b64a'); P(g, 3, 8, 6, 2, '#e8c95e'); P(g, 5, 7, 2, 1, '#fff0a8');
  P(g, 8, 10, 4, 3, '#c9a13e'); P(g, 7, 11, 6, 2, '#d9b64a'); P(g, 9, 10, 2, 1, '#f0d67a');
  P(g, 4, 12, 3, 2, '#b89238'); P(g, 5, 13, 2, 1, '#e0b84a');
  P(g, 11, 5, 2, 2, '#7fbd64'); P(g, 12, 4, 2, 2, '#9fd37a'); P(g, 11, 6, 1, 2, '#5c994c');
}

function drawCarrotSeed(g: G): void {
  P(g, 3, 9, 3, 2, '#c98d52'); P(g, 2, 10, 5, 1, '#9f6a3a'); P(g, 5, 11, 1, 1, '#7f552e');
  P(g, 7, 11, 3, 2, '#c98d52'); P(g, 6, 12, 5, 1, '#9f6a3a');
  P(g, 10, 8, 3, 2, '#d9a25f'); P(g, 9, 9, 5, 1, '#9f6a3a');
  P(g, 7, 4, 2, 5, '#6fb05a'); P(g, 5, 5, 2, 2, '#8dca6c'); P(g, 9, 5, 2, 2, '#8dca6c');
  P(g, 8, 2, 1, 2, '#a4dc7f');
}

function drawPumpkinSeed(g: G): void {
  P(g, 4, 6, 3, 5, '#f2e2b5'); P(g, 3, 8, 5, 2, '#f2e2b5'); P(g, 5, 8, 2, 2, '#e2c98f');
  P(g, 9, 8, 3, 4, '#eddcb0'); P(g, 8, 10, 5, 2, '#eddcb0'); P(g, 10, 10, 1, 2, '#d6bb80');
  P(g, 11, 5, 2, 2, '#7fbd64'); P(g, 12, 4, 2, 2, '#9fd37a'); P(g, 11, 6, 1, 2, '#5c994c');
}

function drawEmberOre(g: G): void {
  P(g, 3, 7, 11, 7, '#3a2c2d'); P(g, 4, 6, 9, 7, '#4d3a37'); P(g, 2, 11, 12, 3, '#241c1e');
  P(g, 6, 4, 3, 8, '#b03a16'); P(g, 7, 3, 2, 8, '#ff8a3c'); P(g, 8, 2, 1, 5, '#ffe08a');
  P(g, 10, 6, 2, 6, '#b03a16'); P(g, 11, 5, 1, 6, '#ffc24a'); P(g, 4, 8, 2, 2, '#ff7a3c');
  P(g, 12, 11, 2, 2, '#161214'); P(g, 2, 13, 3, 1, '#161214');
}
function drawSulfur(g: G): void {
  P(g, 4, 9, 9, 5, '#443a30'); P(g, 5, 8, 7, 5, '#5a4b3a'); P(g, 3, 12, 11, 2, '#2c2622');
  P(g, 6, 4, 3, 6, '#a8941f'); P(g, 7, 2, 2, 8, '#f2e15c'); P(g, 7, 1, 1, 4, '#fffbd0');
  P(g, 10, 5, 2, 5, '#c9b42c'); P(g, 11, 4, 1, 4, '#e8d44a'); P(g, 4, 7, 2, 3, '#d8c23c');
}
function drawFlameHeart(g: G): void {
  P(g, 4, 3, 3, 3, '#ff7a3c'); P(g, 9, 3, 3, 3, '#ff7a3c');
  P(g, 3, 5, 10, 4, '#ff8a3c'); P(g, 4, 9, 8, 3, '#e2551f'); P(g, 5, 12, 6, 2, '#b03a16'); P(g, 7, 14, 2, 1, '#7a2711');
  P(g, 6, 4, 4, 4, '#ffd257'); P(g, 7, 6, 2, 5, '#fff3c4'); P(g, 5, 6, 2, 2, '#ffbe5c'); P(g, 10, 6, 2, 2, '#ffbe5c');
  P(g, 11, 2, 1, 1, '#ffe9a8'); P(g, 3, 2, 1, 1, '#ffe9a8');
}
function drawFrostCrystal(g: G): void {
  P(g, 6, 2, 4, 13, '#3f98b0'); P(g, 7, 1, 2, 13, '#69d6ea'); P(g, 8, 0, 1, 7, '#c9f8ff'); P(g, 9, 4, 1, 9, '#e8fdff');
  P(g, 3, 7, 3, 8, '#4faec4'); P(g, 4, 6, 1, 7, '#8fe8f6'); P(g, 10, 6, 3, 9, '#4faec4'); P(g, 11, 5, 1, 7, '#a8f0fa');
  P(g, 5, 14, 6, 2, '#2c6c80'); P(g, 2, 9, 1, 1, '#e8fdff'); P(g, 13, 8, 1, 1, '#e8fdff');
}
function drawCactusFruit(g: G): void {
  P(g, 4, 5, 8, 9, '#7a2546'); P(g, 5, 4, 6, 10, '#d84a78'); P(g, 6, 4, 4, 8, '#ff7d9c'); P(g, 7, 5, 1, 5, '#ffd0dc');
  P(g, 4, 3, 3, 2, '#ff9db5'); P(g, 9, 3, 3, 2, '#ff9db5'); P(g, 7, 1, 2, 3, '#4f9a52'); P(g, 9, 0, 3, 2, '#6dc16a');
  P(g, 6, 9, 1, 1, '#ffe08a'); P(g, 10, 7, 1, 1, '#ffe08a'); P(g, 8, 12, 1, 1, '#ffe08a');
}
function drawCoral(g: G): void {
  P(g, 7, 5, 2, 10, '#b83a63'); P(g, 8, 4, 1, 11, '#ff7d9c'); P(g, 5, 2, 2, 4, '#ffb3c6'); P(g, 4, 5, 3, 2, '#f2668a');
  P(g, 10, 2, 2, 4, '#ffb3c6'); P(g, 10, 5, 3, 2, '#f2668a'); P(g, 4, 8, 2, 6, '#b83a63'); P(g, 3, 8, 2, 3, '#ff9db5');
  P(g, 11, 8, 2, 6, '#b83a63'); P(g, 12, 9, 2, 3, '#ff9db5'); P(g, 5, 13, 6, 2, '#7a2546');
  P(g, 2, 14, 4, 1, '#f2d7a8'); P(g, 11, 14, 4, 1, '#8ed3d8');
}
function drawTideHeart(g: G): void {
  P(g, 4, 3, 3, 3, '#2fa8bd'); P(g, 9, 3, 3, 3, '#2fa8bd');
  P(g, 3, 5, 10, 4, '#54e0e8'); P(g, 4, 9, 8, 3, '#2fa8bd'); P(g, 5, 12, 6, 2, '#1d768f'); P(g, 7, 14, 2, 1, '#14566b');
  P(g, 6, 4, 4, 4, '#8ff4ff'); P(g, 7, 6, 2, 5, '#f2ffff'); P(g, 5, 6, 2, 2, '#c4fbff'); P(g, 10, 6, 2, 2, '#c4fbff');
  P(g, 11, 2, 1, 1, '#c4fbff'); P(g, 3, 2, 1, 1, '#c4fbff');
}
function drawPearl(g: G): void {
  P(g, 5, 3, 6, 1, '#d7e6ee'); P(g, 3, 5, 10, 5, '#e6f3f8'); P(g, 2, 7, 12, 4, '#b9d2e2'); P(g, 4, 11, 8, 3, '#8fb2c9');
  P(g, 5, 13, 6, 1, '#6f93ab'); P(g, 5, 4, 2, 2, '#ffffff'); P(g, 7, 3, 2, 1, '#ffffff'); P(g, 10, 7, 2, 2, '#f8fdff');
  P(g, 4, 9, 2, 1, '#9abdd2'); P(g, 11, 10, 1, 1, '#7fa2b8');
}
function drawEmberCharm(g: G): void {
  P(g, 7, 0, 2, 6, '#b8862a'); P(g, 6, 1, 4, 4, '#9c6b2a'); P(g, 3, 5, 10, 2, '#ffcf6e'); P(g, 4, 6, 8, 1, '#fff0b8');
  P(g, 6, 6, 4, 2, '#7a2711'); P(g, 5, 8, 6, 4, '#e2551f'); P(g, 6, 8, 4, 4, '#ff8a3c'); P(g, 7, 9, 2, 3, '#ffe08a');
  P(g, 6, 12, 4, 2, '#b03a16'); P(g, 7, 14, 2, 1, '#7a2711'); P(g, 3, 9, 1, 2, '#ffcf6e'); P(g, 12, 9, 1, 2, '#ffcf6e');
}
function drawFrostCloak(g: G): void {
  P(g, 5, 1, 6, 3, '#c9f8ff'); P(g, 4, 4, 8, 3, '#69d6ea'); P(g, 2, 7, 12, 6, '#4faec4'); P(g, 3, 12, 10, 2, '#2c6c80');
  P(g, 3, 7, 2, 6, '#e8fdff'); P(g, 11, 7, 2, 6, '#8fe8f6'); P(g, 7, 6, 2, 9, '#bff4ff'); P(g, 7, 3, 2, 2, '#ffffff');
  P(g, 5, 9, 6, 1, '#d6f2fb'); P(g, 1, 6, 2, 3, '#1d5b6b'); P(g, 13, 6, 2, 3, '#1d5b6b'); P(g, 7, 14, 2, 2, '#ffcf6e');
}
function drawTideCharm(g: G): void {
  P(g, 7, 0, 2, 5, '#7fc6cf'); P(g, 4, 4, 8, 3, '#5a9aa4'); P(g, 3, 6, 10, 2, '#c9fbff');
  P(g, 6, 7, 4, 2, '#1d768f'); P(g, 5, 9, 6, 4, '#2fa8bd'); P(g, 6, 9, 4, 4, '#54e0e8'); P(g, 7, 10, 2, 3, '#f2ffff');
  P(g, 6, 13, 4, 2, '#1d768f'); P(g, 3, 10, 1, 2, '#c9fbff'); P(g, 12, 10, 1, 2, '#c9fbff'); P(g, 7, 5, 2, 2, '#fff3c4');
}
function drawStarCompass(g: G): void {
  P(g, 5, 1, 6, 2, '#9c6b2a'); P(g, 3, 3, 10, 10, '#b8862a'); P(g, 4, 4, 8, 8, '#f2d8a0'); P(g, 5, 5, 6, 6, '#2c4b5c');
  P(g, 7, 3, 2, 10, '#8feaf5'); P(g, 3, 7, 10, 2, '#8feaf5'); P(g, 6, 6, 4, 4, '#ffe36e'); P(g, 7, 2, 2, 3, '#ff7d7a');
  P(g, 7, 11, 2, 3, '#fff3c4'); P(g, 2, 11, 3, 3, '#ffcf6e'); P(g, 11, 11, 3, 3, '#ffcf6e');
}

export function drawItemIcon(g: G, id: ItemId): void {
  g.save();
  switch (id) {
    case 'wood': drawWood(g); break;
    case 'stone': drawStone(g); break;
    case 'fiber': drawFiber(g); break;
    case 'flint': drawFlint(g); break;
    case 'berry': drawBerry(g); break;
    case 'rawMeat': drawMeat(g, false); break;
    case 'cookedMeat': drawMeat(g, true); break;
    case 'bandage': drawBandage(g); break;
    case 'core': drawCore(g); break;
    case 'axe': drawAxe(g); break;
    case 'pickaxe': drawPickaxe(g); break;
    case 'spear': drawSpear(g); break;
    case 'torch': drawTorch(g); break;
    case 'campfire': drawCampfire(g); break;
    case 'wall': drawWall(g); break;
    case 'spike': drawSpike(g); break;
    case 'beacon': drawBeacon(g); break;
    case 'hoe': drawHoe(g); break;
    case 'watercan': drawWatercan(g); break;
    case 'seeds': drawSeeds(g); break;
    case 'wheat': drawWheat(g); break;
    case 'carrot': drawCarrot(g); break;
    case 'pumpkin': drawPumpkin(g); break;
    case 'bread': drawBread(g); break;
    case 'stew': drawStew(g); break;
    case 'wheatSeed': drawWheatSeed(g); break;
    case 'carrotSeed': drawCarrotSeed(g); break;
    case 'pumpkinSeed': drawPumpkinSeed(g); break;
    case 'emberOre': drawEmberOre(g); break;
    case 'sulfur': drawSulfur(g); break;
    case 'flameHeart': drawFlameHeart(g); break;
    case 'frostCrystal': drawFrostCrystal(g); break;
    case 'cactusFruit': drawCactusFruit(g); break;
    case 'coral': drawCoral(g); break;
    case 'tideHeart': drawTideHeart(g); break;
    case 'pearl': drawPearl(g); break;
    case 'emberCharm': drawEmberCharm(g); break;
    case 'frostCloak': drawFrostCloak(g); break;
    case 'tideCharm': drawTideCharm(g); break;
    case 'starCompass': drawStarCompass(g); break;
  }
  g.restore();
}

export type StatIcon = 'hp' | 'hunger' | 'stamina' | 'bandage';

export function drawStatIcon(g: G, icon: StatIcon): void {
  if (icon === 'hunger') {
    drawItemIcon(g, 'cookedMeat');
    return;
  }
  if (icon === 'bandage') {
    drawItemIcon(g, 'bandage');
    return;
  }
  if (icon === 'hp') {
    P(g, 3, 2, 2, 1, '#511521');
    P(g, 11, 2, 2, 1, '#511521');
    P(g, 2, 3, 4, 2, '#511521');
    P(g, 10, 3, 4, 2, '#511521');
    P(g, 2, 5, 12, 3, '#511521');
    P(g, 3, 8, 10, 2, '#511521');
    P(g, 4, 10, 8, 2, '#511521');
    P(g, 6, 12, 4, 1, '#511521');
    P(g, 7, 13, 2, 1, '#511521');
    P(g, 3, 4, 3, 2, '#ff6878');
    P(g, 10, 4, 3, 2, '#ff6878');
    P(g, 3, 6, 10, 2, '#ef4459');
    P(g, 4, 8, 8, 2, '#e33a50');
    P(g, 5, 10, 6, 1, '#d33047');
    P(g, 6, 11, 4, 1, '#c22a41');
    P(g, 7, 12, 2, 1, '#a92238');
    P(g, 4, 4, 2, 2, '#ffb0b7');
    P(g, 3, 6, 1, 1, '#ffa1aa');
    P(g, 11, 8, 1, 2, '#bb2840');
    P(g, 8, 10, 1, 2, '#b0253b');
    return;
  }
  // stamina: 闪电
  P(g, 9, 0, 1, 3, '#51360f');
  const bolt: Array<[number, number, number, number, string]> = [
    [9, 1, 4, 2, '#fff2a6'], [8, 3, 4, 2, '#ffe06a'], [7, 5, 4, 2, '#ffd24a'],
    [6, 7, 5, 2, '#ffc53d'], [5, 8, 8, 2, '#ffe06a'], [8, 10, 3, 1, '#ffc53d'],
    [7, 11, 3, 2, '#f7ad2e'], [6, 13, 2, 2, '#e8921f'], [6, 14, 1, 1, '#b56b12'],
  ];
  for (const [x, y, w, h, c] of bolt) P(g, x, y, w, h, c);
  P(g, 10, 2, 2, 1, '#fffbe0');
  P(g, 9, 4, 2, 1, '#fff2a6');
  P(g, 7, 8, 3, 1, '#fff7c9');
  P(g, 6, 13, 1, 1, '#9a5810');
}

export function drawPeriodIcon(g: G, period: Period): void {
  if (period === 'morning' || period === 'afternoon') {
    P(g, 7, 1, 2, 2, '#ffcf5a');
    P(g, 7, 13, 2, 2, '#ffcf5a');
    P(g, 1, 7, 2, 2, '#ffcf5a');
    P(g, 13, 7, 2, 2, '#ffcf5a');
    P(g, 3, 3, 2, 2, '#ffb84d');
    P(g, 11, 3, 2, 2, '#ffb84d');
    P(g, 3, 11, 2, 2, '#ffb84d');
    P(g, 11, 11, 2, 2, '#ffb84d');
    P(g, 5, 4, 6, 8, '#ffd35e');
    P(g, 4, 5, 8, 6, '#ffd35e');
    P(g, 5, 5, 4, 4, '#fff0a6');
    P(g, 6, 4, 3, 2, '#fff0a6');
    P(g, 9, 10, 2, 1, '#e8a13b');
    return;
  }
  if (period === 'dawn' || period === 'dusk') {
    const c1 = period === 'dawn' ? '#ffcf7a' : '#ff9a6c';
    const c2 = period === 'dawn' ? '#ffb34f' : '#ff784f';
    P(g, 2, 10, 12, 1, c1);
    P(g, 6, 3, 4, 3, c1);
    P(g, 4, 5, 8, 4, c1);
    P(g, 3, 7, 10, 2, c2);
    P(g, 5, 5, 5, 3, period === 'dawn' ? '#ffe6a6' : '#ffc07a');
    P(g, 7, 1, 2, 2, c1);
    P(g, 2, 4, 2, 2, c2);
    P(g, 12, 4, 2, 2, c2);
    P(g, 2, 12, 12, 2, period === 'dawn' ? '#4d7b8d' : '#57405e');
    P(g, 4, 12, 4, 1, period === 'dawn' ? '#86b7c3' : '#b37b8f');
    P(g, 10, 13, 3, 1, period === 'dawn' ? '#86b7c3' : '#b37b8f');
    return;
  }
  // 夜间弯月
  P(g, 8, 2, 3, 1, '#d7ebff');
  P(g, 6, 3, 3, 1, '#d7ebff');
  P(g, 5, 4, 3, 2, '#d7ebff');
  P(g, 4, 6, 3, 4, '#d7ebff');
  P(g, 5, 10, 3, 2, '#c5def8');
  P(g, 6, 12, 3, 1, '#b3d0ee');
  P(g, 8, 13, 3, 1, '#9fc2e8');
  P(g, 7, 3, 2, 2, '#ffffff');
  P(g, 6, 5, 2, 2, '#ffffff');
  P(g, 5, 7, 1, 2, '#eaf5ff');
  P(g, 12, 4, 1, 1, '#ffe89a');
  P(g, 12, 8, 1, 1, '#bfe0ff');
  P(g, 11, 9, 3, 1, '#bfe0ff');
  P(g, 12, 7, 1, 3, '#bfe0ff');
  P(g, 10, 12, 1, 1, '#ffe89a');
  P(g, 14, 12, 1, 1, '#d7ebff');
}

/** 创建一个用于 HUD 的像素图标画布。size 建议为 16 的整数倍。 */
export function createIconCanvas(id: ItemId | StatIcon | Period, size: number, kind: 'item' | 'stat' | 'period' = 'item'): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const g = c.getContext('2d')!;
  g.imageSmoothingEnabled = false;
  const s = size / 16;
  g.setTransform(s, 0, 0, s, 0, 0);
  if (kind === 'item') drawItemIcon(g, id as ItemId);
  else if (kind === 'stat') drawStatIcon(g, id as StatIcon);
  else drawPeriodIcon(g, id as Period);
  return c;
}
