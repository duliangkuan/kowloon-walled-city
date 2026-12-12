# 九龙城寨雨夜｜制作与验收报告

## 交付

两版各 52 秒、60 fps、3,120 帧，H.264、CRF 18、yuv420p、BT.709，附 48 kHz 立体声环境音。竖版独立设置机位、视野和俯仰，店铺段从电视横移到粥锅。

- 横版 1920×1080　`D:\Dev\kowloon-walled-city\output\kowloon_16x9.mp4`
- 竖版 1080×1920　`D:\Dev\kowloon-walled-city\output\kowloon_9x16.mp4`
- 网页入口　`D:\Dev\kowloon-walled-city\index.html`
- 工程目录　`D:\Dev\kowloon-walled-city`

**真实感结论**　盲评认为第 19–20 秒落到巷口、第 27–29 秒的霓虹积水和第 34–35 秒露出店铺与楼梯的瞬间最像实拍。评审仍能从航拍楼群和店面细节辨认出三维制作，未达到全片与实拍无法区分的目标。

## 预览和重新导出

本机服务已启动。关闭后可在 PowerShell 里运行

```powershell
Set-Location -LiteralPath 'D:\Dev\kowloon-walled-city'
node .\server.js
```

打开[横版预览](http://127.0.0.1:5173/)或[竖版预览](http://127.0.0.1:5173/?aspect=9x16)。通过本机服务加载 Three.js，运行时无需联网。启动程序在 `D:\Dev\kowloon-walled-city\server.js`。

- 影片模式支持暂停、拖动时间、线框和全屏。字幕默认关闭，开启后第 2 至 7 秒显示「九龙城寨，1994 年拆除前」。
- 自由视角可拖动旋转、滚轮缩放、右键平移。步行模式用 WASD 移动，鼠标环视，Esc 释放。可从巷口、粥麵店、製麵坊、旧衙门或西侧廊出发。触屏有摇杆。
- 预览默认静音，点“声音”开启。两版视频都保留程序合成的雨声、管线滴水、炉声、电视底噪和客机掠过声。全片无人，无对白和配乐。

在工程目录另开 PowerShell，以下三条导出命令任选一条。

```powershell
node .\export.js
node .\export.js 16x9
node .\export.js 9x16
```

第一条顺序导出两版，后两条各导出一版。Playwright 以 1/60 秒推进时间，FFmpeg 负责合成。`D:\Dev\kowloon-walled-city\export.js` 自行启动临时本地服务。中断后重复原命令，脚本核对源码指纹、已编码分段与未合成帧的 SHA-256，复用完整结果。断点目录为 `D:\Dev\kowloon-walled-city\.frames`。

## 史料与取舍

- 按[日本都市计划学会的实测研究](https://doi.org/10.11361/journalcpij.28.439)和 [M+ 的 1989 年西南航拍解说](https://www.mplus.org.hk/en/audio-guide/9038-english/)安排高楼、内廊、中央低院、外围公屋、弯路与球场。依[香港古迹办记录](https://www.amo.gov.hk/tc/historic-buildings/monuments/kowloon/monuments_63/index.html)做三进两院的衙门。地块与建筑采用程序化近似，主巷宽 1.5 米。
- 参照 [M+ 巷道摄影](https://www.mplus.org.hk/en/collection/objects/kowloon-walled-cityalley-view-2-20181/)、[香港屋宇署的楼宇老化资料](https://www.bd.gov.hk/tc/safety-inspection/building-safety/index_bsi_defects.html)和[天文台气候常值](https://www.hko.gov.hk/en/cis/normal/1971_2000/normals.htm)处理架空管线、锈渍、雨雾和积水。招牌参考 [M+ 霓虹档案](https://www.mplus.org.hk/sc/collection/archives/china-neonlight-advertising-company-archive-ca14/)及[港大对当铺招牌的记录](https://cculture.hku.hk/content/hkculture/tm/custom/custom05.pdf#page=2)。店名、菜单及具体位置为场景创作。
- 生活场景取 1980 年代末的面貌。字幕沿用任务书。按[启德航线考证](https://www.hkej.com/editorchoice/article/id/4350617/promo.hkej.com)，正常进场并不从城寨正上方飞过。片中只高两三层楼的掠顶按分镜作戏剧化处理。历史图像只用于研究，工程没有使用下载的照片、背景图或模型。

## 四阶段与子代理评审摘要

| 阶段与轮次 | 发现和处理 |
|---|---|
| 1　骨架 | 先以简化体块测试八个时间点，修正穿到店内的窗和落井转场。网页与视频使用同一个三维世界和时间轴。 |
| 2　美术初审 | 评审指出双侧天台、门面、邮箱和灯箱太整齐。加入铁笼、外机、晾衣、违建、管线和旧告示，打散店面与道具。远景减少不易分辨的小件，用实例绘制重复物。 |
| 3　历史与结构 | 历史评审指出缺少低层院落与公园。据此调整布局，程序生成 355 栋 10–14 层楼，另建衙门、两口天井和支巷。结构评审找到天线穿水箱、立管挡柜台、横巷可穿墙，调整设备占地、支架、进深和碰撞范围。 |
| 3　航空与运镜 | 航空评审指出翼尖灯悬空、驾驶舱玻璃被埋、轮组重复。重建机身和双发，改正闪灯、机身接缝与掠顶时机。让第 14、20 秒前后的运镜连贯，缩短出井后的天空空镜。 |
| 3　材质、街巷与动态 | 两轮盲评集中指出霓虹缺少环境反光、货品复制、炉灶像发光垫。加入局部光照、移动阴影、水坑镜像、UnrealBloomPass 泛光和雾束。重做锅碗、蓝焰、显像管、信件、电表和楼梯。拟音制作按镜头调整声场与多普勒变化。 |
| 4　动态与对比评审 | 试编码发现左侧屋面过亮。用移动阴影和光束照亮雨丝，降低常亮屋面亮度。独立评审更认可有球场边界、错落公屋和蝙蝠衔钱“押”字牌的版本。再减弱过亮雨滴、打散外围低楼，给锅底加蓝色反光。 |
| 4　近景复审 | 商铺陈设仍太齐。补上报架、挂伞、雨靴、鸡公碗和手写点菜单，调整货架疏密。竖版第 41 秒发现抹布与柜台相交，修正布面后放大复查。 |
| 4　性能与导出 | 性能评审实测无损像素回读，选用 WebGL 直接读帧送到本机。预览缩小泛光和反射缓冲，静态亮窗与街灯预计算。成片每帧做 5 次快门与镜头采样，掠顶近段及小店用 10 次，兼顾运动模糊和细节。 |

## 检查结果

- **成片**　两版共解码 6,240 帧，时间戳均匀，未发现黑帧、相邻重复帧或时间戳跳变。两版在第 1.87 秒触发的亮度提示，逐帧复查确认是片头光带移出画面。抽查未见意外闪烁、穿墙或操作界面混入。
- **一致性**　固定种子与统一时间轴驱动镜头、灯光和粒子。处理贴图绘制差异后，两版第 38 秒各重复取帧 10 次，结果一致。下列 12 个时点重新从网页渲染，均与编码前原始像素的 SHA-256 匹配。压缩后的视频抽帧与网页相比，每个颜色通道的平均绝对误差为 2.38–3.09 级，满量程 255。
- **性能**　Intel Arc 核显、Direct3D 11，未使用 SwiftShader。无头浏览器在 1080p 下各测 8 段，每段 1.2 秒。Chromium 各段平均 47.5–57.1 fps，Edge 为 36.7–59.2 fps。测试中无外网资源请求。
- **通行**　两版按 60 fps 检查相机与楼体、近景静态物件，未检测到碰撞。以 20 厘米网格验证五个步行起点、两口天井和支巷连通。
- **断点**　竖版曾因浏览器临时数据占用过高而中断，恢复时复用 978 帧。导出脚本已改为分批释放内存、两版独立进程、传输失败自动重试。另一次模拟中断测试的 37 帧与正常导出一致。使用已校验分段再次合成后，两部视频的文件哈希均与重合成前一致。
- **版本**　四个阶段分别在本地 Git 提交。视频与渲染缓存保存在本机，未纳入 Git。

## 仍最想改的三处

1. 外围街区在高空仍能看出重复。下一步可按历史地籍逐街分块，细化每栋楼的加建年代与屋面。
2. 步行覆盖地面巷网、作坊门口和庭院，暂不支持沿楼梯进入各层住宅。下一步按楼层测绘补连廊、楼梯和室内。
3. 雨雾、热气和湿表面仍用近似计算。近看部分金属和亮窗有模型感。可加入更细的玻璃内景、材质分层和离线多次光线反弹。

## 两版各六张成片抽帧

**横版**

- 5 秒　`D:\Dev\kowloon-walled-city\review\final\16x9_5.png`
- 11 秒　`D:\Dev\kowloon-walled-city\review\final\16x9_11.png`
- 17 秒　`D:\Dev\kowloon-walled-city\review\final\16x9_17.png`
- 28 秒　`D:\Dev\kowloon-walled-city\review\final\16x9_28.png`
- 38 秒　`D:\Dev\kowloon-walled-city\review\final\16x9_38.png`
- 50 秒　`D:\Dev\kowloon-walled-city\review\final\16x9_50.png`

**竖版**

- 5 秒　`D:\Dev\kowloon-walled-city\review\final\9x16_5.png`
- 11 秒　`D:\Dev\kowloon-walled-city\review\final\9x16_11.png`
- 17 秒　`D:\Dev\kowloon-walled-city\review\final\9x16_17.png`
- 28 秒　`D:\Dev\kowloon-walled-city\review\final\9x16_28.png`
- 38 秒　`D:\Dev\kowloon-walled-city\review\final\9x16_38.png`
- 50 秒　`D:\Dev\kowloon-walled-city\review\final\9x16_50.png`
