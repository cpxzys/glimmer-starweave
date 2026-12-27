# 微光之境 · 星织 ｜ 四境攀升

[**下载四关完整版 · v1.1.0 · 30.58 MB**](https://github.com/cpxzys/glimmer-starweave/releases/download/v1.1.0/Starweave-Offline.html)　[发行说明](https://github.com/cpxzys/glimmer-starweave/releases/tag/v1.1.0)　[离线 ZIP 备用下载](https://github.com/cpxzys/glimmer-starweave/raw/refs/heads/main/Starweave-Offline.zip)

下载 `Starweave-Offline.html`，用新版 Chrome 或 Edge 打开即可断网游玩。备用 ZIP 解压后得到同一个 HTML。分享给朋友时只需要这一个 HTML 文件。

从一座发光的旧矿起飞，拆残杖、收集符文，把两支法杖编成连招。每一境都有八阶随机路线，第 4 阶的精英守着封印，第 8 阶的星门通往首领。

## 四境路线

在标题页选「四境连攀」可以带着装备、金币和符文一路登顶。也能点下方图标从指定地图开始，直接体验该境的初始双杖、庭院和首领试战。

| 地图 | 可以试试 | 山顶首领 |
| --- | --- | --- |
| 萤脉旧矿 | 射断铜钟的锁链，趁坠钟砸穿薄岩前闪开 | 鹿王 |
| 涌泉地窟 | 按住 W 穿过潮珠升空，或射破潮珠洒水引雷 | 溟海伞皇 |
| 深霜晶穴 | 射穿棱晶分出两束光梭，先冰封可以收窄夹角 | 霜脊翼龙 |
| 烬辉天井 | 点燃炉心逼退敌人，或用雨水把烈焰变成上升的蒸汽 | 烬日神鸟 |

在后三境分别激活三处不同的同类装置，可以获得「留响」「穿出」「蓄势」。每境解开两处矿印机关，集齐四印后击败全部首领，可以见到「四印归潮」。

## 第一局

1. 向风花施法，在气流里按住 **W** 上升。落地可以恢复飞行力。
2. 按 **M** 查看路线，按 **Q** 拆残杖或进商店，按 **E** 编织法杖。编杖时按空格可预演组合。
3. 看到金色星核时，立刻换另一把法杖，在 2.5 秒内射穿星核，接力触发原法术。
4. 到达山顶后，站在星门处按 **G** 迎战。胜利后选一枚首领符文，再进入下一境。

| 操作 | 按键 |
| --- | --- |
| 移动、飞行、下潜 | A / D、W 或空格、S |
| 闪身 | Shift |
| 瞄准并施法 | 移动鼠标，按住左键 |
| 切换法杖 | 1 / 2 或滚轮 |
| 装液、泼洒 | X、鼠标右键 |
| 地图、图鉴、行囊 | M、B、Esc |
| 帮助、衣柜、粒子效果 | H、C、V |

按 **M** 输入种子 `320682` 可以重走同一条路线。在标题页点「首领试战」，开战前按 **T** 切换深契，按 **Y** 单练破招。刷新会重开本局，浏览器允许本地存储时会保留外观和部分战绩。

## 从源码构建

[Starweave.source.html](Starweave.source.html) 包含可读的游戏代码和界面模板，[assets](assets/) 存放实际使用的 17 张 WebP 图和 20 段 MP3。构建时会把它们全部嵌入 HTML。

使用 Node.js 24 和 pnpm，在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run check
```

打开 `dist/Starweave-Offline.html` 即可游玩。运行 `pnpm run dev` 还能生成便于调试的 `dist/Starweave-Dev.html`。校验命令会解压脚本，检查脚本、样式与所有素材是否匹配。

[保留的 v1.0.0 离线版](https://github.com/cpxzys/glimmer-starweave/releases/tag/v1.0.0)
