# 微光之境 · 星织 ｜ 法印万象

[**下载 v2.0.0 离线完整版 · HTML · 50.60 MB**](https://github.com/cpxzys/glimmer-starweave/releases/download/v2.0.0/Starweave-Offline.html)　[ZIP 备用下载 · 38.05 MB](https://github.com/cpxzys/glimmer-starweave/releases/download/v2.0.0/Starweave-Offline.zip)　[版本说明](https://github.com/cpxzys/glimmer-starweave/releases/tag/v2.0.0)

用新版 Chrome 或 Edge 打开 `Starweave-Offline.html` 即可游玩。ZIP 解压后得到同一个 HTML。画面、配乐和音效都已嵌入文件，断网也能玩。

## 先试一场

从标题页进入「自由试法」，按 **E → 搭配 → 镜里夹击 → E**。按住鼠标左键施法，靠近敌人时向它身后闪身。留在起点的残影会和你一起瞄准，两侧的魔法接连击中同一目标，就能剪出月弧。

按 **G** 选择关卡，直接试战第 8、16、24、32 层首领。想对比不同配装，战斗中按 **R** 可以带着当前搭配重置。阵亡后点击「重新开始」。

## 三种玩法

- **万象法潮**　穿过萤脉旧矿、涌泉地窟、深霜晶穴和烬辉天井共 32 层。星辰、潮汐与光束三把法杖逐层升级，每八层迎战一位首领。
- **自由试法**　28 枚符文和 16 项被动全部开放。可修改六套预设，在允许本地存储的浏览器里保存三套自选，也能逐杖关闭塑形。
- **四境连攀**　保留随机矿洞、拆杖编织与山顶首领。按 M 看路线、Q 交互、E 编杖。详见[四境攀升玩法说明](https://github.com/cpxzys/glimmer-starweave/blob/v1.1.0/README.md)。

### 万象法潮的成长路线

| 通关层数 | 获得的选择 |
| --- | --- |
| 2、5、11、19 | 每次三选一获得一枚符文，另可留一枚备用 |
| 8、16 | 击败首领后各选一项被动天赋 |
| 24、28 | 依次可改选一项天赋、一枚符文，也可保留原搭配 |

最多装备 **4 枚符文和 2 项天赋**，另有 2 个符文备用位。塑形最多 1 枚，触发最多 2 枚，调律可自由组合。生存天赋最多选 1 项。整局有两次重抽机会。首领战开始前按 E 可以调换备用符文。

### 万象法潮与自由试法操作

| 按键 | 操作 |
| --- | --- |
| A / D，W 或空格，S | 水平移动、飞行、下潜 |
| Shift | 闪身 |
| 按住左键 | 朝指针施法 |
| 1 / 2 / 3 或滚轮 | 切换法杖 |
| E，Esc | 查看或调整法印、暂停 |
| G，B | 自由试法选层、切换首领与敌潮 |
| Q，F，R | 自由试法调整双方等级、单独调整敌阶、重置战斗 |

## 从源码构建

使用 Node.js 24 和 pnpm，在仓库根目录运行以下命令。

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm run build
pnpm run check
```

打开 `dist/Starweave-Offline.html`。运行 `pnpm run dev` 可生成便于调试的 `dist/Starweave-Dev.html`。

[页面模板](Starweave.source.html)、[战斗界面](tide.html)、[主循环](tide.js)、[法印与预设](glyphs.js)、[被动天赋](talents.js)、[关卡](realms.js) 等模块由 [build.mjs](build.mjs) 组装。构建脚本会嵌入 [assets](assets/) 里的 45 份本地素材。校验命令会核对打包后的脚本、样式和素材。

发布版 HTML 的 SHA-256 为 `e99560ae56f9bce0f30d4de305dc22f4687adb4d82ad310454ca37302d566a1e`。

[历史版本 v1.1.0](https://github.com/cpxzys/glimmer-starweave/releases/tag/v1.1.0)　[历史版本 v1.0.0](https://github.com/cpxzys/glimmer-starweave/releases/tag/v1.0.0)
