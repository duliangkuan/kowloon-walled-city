# 九龙城寨 · 雨夜（Kowloon Walled City 3D）

> 0 外部 3D 模型 · 0 外部照片贴图 · 0 外部音效素材  
> 由 **GPT-6.3 Astra** 自主考据史料并纯代码生成的 Three.js 可漫游 3D 世界，**完整单文件离线版 `offline.html` 仅 779.5 KB（0.76 MB，内置 Three.js 引擎与全部场景/音效代码）**。  
> **在线体验**：<https://kowloon.dufengyun.xyz>（默认开启实时合成环境音，支持横屏影片、自由视角与第一人称步行漫游）

![九龙城寨雨夜暗巷](./review/final/16x9_28.png)

## 亮点特性

- **纯代码程序化重建**：355 栋 10–14 层高密度楼宇、三进两院旧衙门、两口垂直天井、1.5 米宽逼仄暗巷、蝙蝠衔钱“押”字霓虹招牌、老式电表箱与报架雨靴，全部由 Three.js 代码程序化构建。
- **零外部素材 & 实时合成声场**：雨声、管线滴水、炉灶声、显像管底噪与客机贴顶掠过的多普勒轰鸣均由 Web Audio API 实时程序合成。
- **全端实时可漫游**：支持 **影片模式**（52 秒完整分镜 + 线框/渲染切换）、**自由视角**（鼠标拖拽缩放）与 **第一人称步行模式**（PC 端 WASD + 鼠标，移动端内置触屏摇杆，支持 5 个起点切换）。
- **单文件离线运行**：`offline.html` 精确体积仅 **779.5 KB（0.76 MB，798,182 字节）**，无需联网、无需安装，双击浏览器即可直接打开运行。

## 架构总览

```mermaid
flowchart LR
    A["index.html / offline.html"] --> B["src/main.js 调度与状态机"]
    B --> C["src/world.js 355栋楼宇与地形"]
    B --> D["src/alley.js & shops.js 暗巷、霓虹与商铺"]
    B --> E["src/flight.js 启德客机低空掠顶"]
    B --> F["src/atmosphere.js & post.js 雨雾、积水反射与泛光"]
    B --> G["src/sound.js Web Audio 程序合成环境音"]
    B --> H["src/navigation.js 影片 / 自由视角 / 步行碰撞"]
    B --> I["export.js Playwright + FFmpeg 60fps 逐帧导出"]
```

## 本地运行

```bash
# 安装依赖（如需离线导出视频）
npm install

# 启动本地静态预览服务（默认端口 5173）
node server.js
```

浏览器打开 `http://127.0.0.1:5173/`（横屏）或 `http://127.0.0.1:5173/?aspect=9x16`（竖屏）；也可直接双击 `offline.html` 离线运行。

## 关于作者｜研究Agent的云

作者：**风云**（GitHub: `@duliangkuan`）｜对外 IP：**研究Agent的云**

| 个人微信 | 公众号「研究Agent的云」 | GPT6.3 测评群 | 赞赏支持 |
| :---: | :---: | :---: | :---: |
| <img src="./assets/wechat_personal_qr.png" width="160" alt="个人微信" /> | <img src="./assets/wechat_official_qr.png" width="160" alt="公众号" /> | <img src="./assets/wechat_group_qr.jpg" width="160" alt="GPT6.3 测评群" /> | <img src="./assets/wechat_reward_qr.png" width="160" alt="赞赏码" /> |
