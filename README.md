# BIIITBF · 摸鱼画集

摸鱼时攒了些画，搓了个小网站存一存，顺便晒一晒。

[进来逛逛 ↗](https://biiitbf.framer.website/) · [小红书视频演示 ↗](https://xhslink.com/o/3NwWcAqJrlV "一个通宵搓出来了个个人网站☝️")

[![BIIITBF 首页封面画作](assets/images/6H0gwU75Sl2pq8G0yHTaZAfawSA.jpg)](https://biiitbf.framer.website/)

有的画随手就画完了，有的一画就是四个半月。都放在这里，连同画画那天想说的话。

- [她](https://biiitbf.framer.website/projects/painterly-illustration)　慢慢磨出来的厚涂
- [连接](https://biiitbf.framer.website/projects/illustration)　插画，还有在圆明园写生的枯荷
- [随笔](https://biiitbf.framer.website/projects/sketch)　想到哪儿画到哪儿
- [画布之外](https://biiitbf.framer.website/projects/others)　网站设计和家居陪伴机器人

试试把鼠标从封面上划过去，画面会泛起一层斜斜的彩光。

## 在本地打开

这里放的是 [Framer 原站](https://biiitbf.framer.website/) 的可编辑静态版，用 HTML、CSS 和 JavaScript 写成。下载仓库并解压，直接打开 `index.html` 就能看，无需安装依赖。

- 在 [src/content.js](src/content.js) 里改文字、作品顺序和图片文件名。
- 图片放在 [assets/images](assets/images) 里。打开 `assets/index.html` 可以按系列看缩略图。
- [src/style.css](src/style.css) 管排版，[src/app.js](src/app.js) 管页面和导航。
- [src/cover-effect.js](src/cover-effect.js) 加载 Unicorn Studio 的 Folds 封面效果，浏览器没有 WebGL 2 时会用 Canvas 2D 绘制。

原站使用 [FTC Studio](https://www.framer.com/@future-things/) 的 Magnetto 模板，封面动效来自 [Unicorn Studio](https://www.unicorn.studio/)。
