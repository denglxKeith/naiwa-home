# 奶蛙的家 · Naiwa Home

[直接开始游戏](https://denglxkeith.github.io/naiwa-home/) · 支持手机和电脑，无需注册

客厅的电台正播着荷塘之声，厨房里炖着番茄浓汤。控制奶蛙四处走走，在阁楼连起星座，在花园和锦鲤玩。每个房间都藏着三枚贴纸，集齐十二枚可以给奶蛙戴上小皇冠。

![阳光客厅](assets/home.webp)

## 怎么玩

点击地面移动，点击闪光的物件自动走过去互动。手机上可以用左下角的摇杆控制方向。进度保存在当前浏览器中。

| 按键 | 操作 |
| --- | --- |
| WASD 或方向键 | 移动 |
| E | 互动 |
| 空格 | 跳跃 |
| M / B | 打开地图或星星手册 |
| Esc | 关闭弹窗或取消自动移动 |

## 在本地运行

游戏使用原生 JavaScript、Three.js 和 Web Audio，所需的脚本、引擎、模型、图像和音效都随项目提供。在项目根目录运行以下命令，无需安装依赖或执行构建。

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

浏览器打开 [http://127.0.0.1:8000/](http://127.0.0.1:8000/) 即可试玩，按 Ctrl+C 退出。本地服务仅用于开发预览。若直接双击 HTML 文件，浏览器可能会阻止 ES 模块和模型资源加载。

使用 Node.js 20 或更新版本运行 `node --test world.test.js` 可验证房间路径、资源和贴纸配置。如需改用自制角色，请同步调整 `actor.js` 的节点映射与 `render.js` 的图集参数。

## GitHub Pages

在仓库的 Settings → Pages 里选择 Deploy from a branch，指定 `main` 分支和 `/ (root)` 目录。入口文件为 `index.html`。所有资源采用相对路径，可随仓库一起部署到子目录中。

## 从哪里改起

| 文件 | 负责的功能 |
| --- | --- |
| `world.js` | 房间入口、可行走边界、物件、对白和寻路 |
| `game.js` | 操作、镜头、存档、地图、收集和奖励 |
| `actor.js`、`render.js` | 动态骨骼、眨眼、走跳动画和 WebGL 2 渲染。没有 WebGL 2 时使用八方向动画 |
| `challenge.js`、`challenge.css` | 煮汤、连星、钓鱼 |
| `icons.js`、`stickers.js`、`sound.js` | SVG 图标、贴纸和浏览器实时合成的音乐及音效 |

## 许可和素材

- 原创程序代码和文档使用 [MIT 许可](LICENSE)。
- Three.js r180、GLTFLoader 与 BufferGeometryUtils 保留 [Three.js 的 MIT 许可](assets/THREE-LICENSE.txt)。
- 奶蛙模型、头像和八方向动作图集沿用[原模型许可](assets/NAIWA-MODEL-LICENSE.md)，仅供学习、练习及非商业使用。对应文件为 `assets/naiwa-refined.glb`、`assets/bust.webp`、`assets/poses.webp`。项目的 MIT 许可不涵盖它们，也不授予角色形象或商标权利。
- 四张房间背景为本游戏生成的场景插画，随项目提供。程序的 MIT 许可仅适用于代码和文档。

如需重新托管，请先核对所用素材的授权范围。可将备妥资源的网页文件放在静态服务器的根目录或子目录下，保留 `assets/` 的相对位置。
