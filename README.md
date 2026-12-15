# Parsifal · 第一人称 3D 矩阵展馆

这是无框架的原生静态 ESM 站点。浏览器从 `index.html` 加载 `src/main.js`，样式位于 `src/styles.css`，Three.js 使用本地 `vendor/` 资源。开发和构建脚本仅使用 Node.js 标准库；构建保持文件结构，不做打包、转译或压缩。

## 本地开发

使用带完整提交历史和标签的 Git 克隆，安装 Node.js（发布环境使用 24）。如果本地缺少归档标签，运行 `git fetch origin --tags`。在仓库根目录运行：

```sh
npm run dev
# 指定端口（命令行优先于环境变量）
npm run dev -- --port 4300
# 也可通过环境变量设置
PORT=4300 npm run dev
```

也可以直接运行 `node scripts/dev-server.mjs`。默认地址为 `http://127.0.0.1:4173/`，启动时会打印实际 URL；服务只监听本机。支持 GET / HEAD、常见静态资源 MIME 和目录的 `index.html`。缺失资源返回 404，不回退到首页；路径穿越、隐藏文件、`.git`、`.env`、`node_modules` 及指向站点外部的符号链接都会被阻止。

请通过 HTTP 地址预览；不要直接双击 HTML 使用 `file://` 打开 ESM 站点。修改后手动刷新浏览器。

## 构建与部署

```sh
npm run build
# 等价于
node scripts/build.mjs
```

构建仅清理仓库内的 `dist/`，再复制以下已存在的条目；缺失项会列出并跳过，不生成占位文件：

```text
index.html  music/  src/  vendor/  assets/  docs/  archive/
favicon.svg  site.webmanifest  CNAME  .nojekyll  robots.txt  sitemap.xml
```

依赖目录、测试、测试产物、隐藏配置与已知研究采集目录不会进入产物；输入符号链接及符号链接形式的 `dist` 会使构建失败。发布前仍需确认公开素材目录只包含适合公开的内容。

推送到 `master` 后，GitHub Actions 的 `.github/workflows/pages.yml` 会检出完整历史、运行测试、构建并发布 `dist/` 到 GitHub Pages。发布源为 GitHub Actions，正式域名为 `izmw.me`。

### 时间档案馆

本地预览与构建都会从 `archive/v1` 等 Git 标签读取历史站点，校验提交后提供 `/archive/v1/` 等独立路径。旧版入口会加上返回当前站点的链接和独立的页面元数据。新增归档时，从已发布的提交创建并推送 `archive/v2` 等新标签，在 `scripts/archives.mjs` 的 `versions` 中登记完整提交哈希，在 `archive/index.html` 加入入口与实景截图，再发布主分支。

## 内容与交互

项目资料集中维护在 `src/content.js`；按该文件现有字段修改产品简介、技术标签、展示层级与公开入口。私有项目只展示经确认的产品摘要，不放私有仓库链接、内部网络地址、凭据、账号配置或采集原文。

桌面端通过 **WASD** 移动、**拖拽**改变视角、**点击**展项查看详情；**地图**用于定位展区，**目录**用于直接浏览内容。场景音乐默认开启；浏览器允许时自动播放，否则在第一次点击或按键时启动。访客可随时关闭。

`/music/` 是独立试听室，设置面板提供入口。五段原创音乐试听，入口曲目 40 秒、其余各 24 秒，位于 `assets/audio/`，使用原生音频控件，播放另一首时暂停上一首，离开页面时暂停；试听室不自动播放，五首均已去掉噪声层。正式背景音乐由 src/soundtrack.js 管理：入口使用隐秘星图连贯版（64 秒循环，钟琴主旋律与流动竖琴伴奏），漫游使用混凝土上的雨，地图与前往展台使用信号漂流，作品索引和详情使用档案室，关于与联系使用人类节点。设置面板保持当前曲目，切歌采用 2 秒交叉淡入淡出；按需加载 WAV 循环素材，关闭或切到后台时暂停音频上下文，恢复时保持播放位置。

3D 模式需要支持 WebGL2 的浏览器和可用的图形上下文。无 WebGL2、3D 初始化失败或不适合漫游时，应能通过目录访问内容。低动态模式应遵循系统的“减少动态效果”偏好，并降低持续动画和镜头运动；目录也是避免漫游的入口。

## 本地验收步骤

1. 运行 `node --check scripts/dev-server.mjs` 和 `node --check scripts/build.mjs`，启动开发服务，确认终端地址可访问。
2. 检查浏览器控制台和 Network：入口、CSS、本地 Three.js、模型及音频资源按实际使用正常加载；不存在资源返回 404，不能返回首页 HTML。检查自定义端口与 HEAD 请求。
3. 检查 WASD、拖拽、展项点击、地图、目录与返回路径；打开详情或输入控件时，确认移动控制不会干扰操作。检查窄屏和触摸使用。
4. 首次进入检查自动播放或等待交互的状态；检查首次交互启声、手动关闭、场景切换及页面离开/恢复。
5. 在浏览器开发工具模拟 `prefers-reduced-motion: reduce`，检查低动态表现；模拟 WebGL2 不可用，确认目录和项目详情仍可使用。
6. 运行构建，确认 `dist/` 只包含公开站点文件，并检查私有项目仅有产品摘要。依赖或素材尚未齐备时，不把“构建完成”视为完整页面验收。

这些是交付验收步骤，不表示所有浏览器交互已由脚本自动测试。

## 音频素材生成

运行 python3 scripts/render-soundtracks.py 可重建全部纯净版试听 MP3 和无缝循环 WAV；需准备 numpy 与 ffmpeg；入口曲目另外使用 macOS 系统乐器库和 Swift 离线渲染，命令为 python3 scripts/render-hidden-celesta.py。常规站点构建不依赖这些音频制作工具。循环使用完整乐句中段，保留上一轮尾音，不添加随机噪声、磁带、雨声或电流声。
