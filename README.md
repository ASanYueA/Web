# Web 前端练习站

记录 HTML / CSS / JavaScript 练习的静态站点。只有一个外壳页 `index.html`，点击导航时用 `fetch` 取回子页面片段，写入主容器，页面不刷新。

没有构建工具和框架，也没有 npm 依赖，需要通过本地服务器访问（见下文）。

## 功能

- 导航切换：在「首页 / 诗词 / 列表 / 表格 / 登录·注册」之间切换，不整页刷新
- 主容器滚动：内容在容器上下边缘被裁剪，不穿过固定的导航栏和底部备案号，滚动条隐藏
- 统一排版：内容页共用 `.content-page` + `.cards` + `.card` 三组类
- 音频播放：保留原生 `<audio>` 控件，外层加一层容器控制外观
- 诗词页：三首古诗，每首一张卡片，标题旁标注作者
- 列表页：HTML / CSS / JavaScript 三张卡片
- 表格页：九九乘法表
- 登录 / 注册页：两张表单页，互相提供跳转链接

## 目录结构

```
Web/
├─ index.html            外壳页：导航、背景图、主容器、备案号
├─ style.css             全部样式（全局、导航、容器、卡片、表单、播放器）
├─ script.js             局部加载逻辑（导航点击、容器内链接委托）
├─ pages/                子页面片段（无 html/head/body 外壳）
│  ├─ poetry.html        诗词
│  ├─ list.html          前端三件套知识清单
│  ├─ table.html         九九乘法表
│  ├─ login.html         登录表单
│  └─ register.html      注册表单
├─ assets/
│  ├─ images/            背景图等图片资源
│  └─ fonts/             自定义字体（潇湘行书超大字库）
├─ .gitignore            忽略工具生成的临时目录
└─ LICENSE               AGPL-3.0
```

## 本地运行

由于使用 `fetch` 读取子页面文件，**不能直接双击 `index.html` 用 `file://` 打开**，浏览器会以跨域为由拦截请求，容器里只会显示「加载失败」。

任选一种方式启动本地服务器：

```bash
# 方式一：Python（需已安装 Python 3）
python -m http.server 8000

# 方式二：Node.js
npx serve .
```

然后访问 `http://localhost:8000/index.html`。

或在 VS Code 中安装 Live Server 插件，右键 `index.html` → Open with Live Server。

## 页面说明

| 页面 | 文件 | 内容 |
| --- | --- | --- |
| 首页 | `index.html` 内联 | 欢迎语、音频播放器、视频播放器 |
| 诗词 | `pages/poetry.html` | 《春晓》《咏鹅》《静夜思》 |
| 列表 | `pages/list.html` | 前端三件套知识点清单 |
| 表格 | `pages/table.html` | 九九乘法表 |
| 登录/注册 | `pages/login.html`、`pages/register.html` | 表单练习，两页互相跳转 |

## 实现要点

### 局部加载

`script.js` 的核心是三步：

1. 拦截导航链接的点击（`e.preventDefault()`），避免整页跳转
2. 用 `fetch(url)` 取回子页面的 HTML 文本
3. 用 `container.innerHTML = html` 整段替换容器内容

首页内容在脚本启动时备份到 `homeContent`，点击「首页」时还原备份，避免把 `index.html` 自己再嵌套进容器。

### 容器内链接

子页面里的链接（如「去注册」「去登录」）不在导航栏上，导航的点击处理捕获不到，因此在容器上做事件委托：`href` 以 `pages/` 开头的链接都改为调用 `loadPage`。用委托而不是逐个绑定，是因为容器内容每次都会被重建。

### 样式约定

- 子页面使用 `.content-page` + `.cards` + `.card`，卡片按 `auto-fit` + `minmax` 自动排列
- `.card.wide` 让卡片横跨整行，用于放表格
- 页面片段只写容器里的内容，不写 `<!DOCTYPE>`、`html`、`head`、`body`、`meta`，并保证标签成对闭合

## 注意事项

- 子页面里的相对路径以 `index.html` 为基准解析，例如图片写 `assets/images/xxx.jpg`，链接写 `pages/xxx.html`
- 表单的 `action`（`login` / `register`）没有后端接口，提交会跳到不存在的地址
- 子页面通过 `innerHTML` 注入，其中的 `<script>` 不执行；需要交互请写在 `script.js` 里，并在内容加载后重新绑定
- 音频、视频使用外部 CDN 链接，离线时无法播放

## 许可

本项目基于 [GNU Affero General Public License v3.0](LICENSE) 开源。
