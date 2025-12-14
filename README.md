# 手写公式识别 (Handwriting Formula OCR)

一个网页版手写公式识别工具，在 iPad 或触屏设备上手写数学公式，识别成 LaTeX 代码。

## 功能

- 手写画布（支持鼠标、触控、Apple Pencil）
- 高分屏适配（解决 Canvas 模糊问题）
- 笔画粗细和颜色调节
- 撤销 / 清除功能
- OCR 公式识别（需配置 API）
- LaTeX 代码复制
- KaTeX 公式预览

## 使用方法

### 1. 安装依赖

无需安装，纯原生 HTML/CSS/JS。

### 2. 配置 OCR API

编辑 `server.js`，填入你的 Mathpix API Key：

```javascript
const MATHPIX_APP_ID = '你的APP_ID';
const MATHPIX_APP_KEY = '你的APP_KEY';
```

> Mathpix 注册地址：https://mathpix.com/ocr （每月免费 100 次）

### 3. 启动服务器

```bash
node server.js
```

### 4. 打开浏览器

访问 http://localhost:3000

iPad 访问：确保在同一 WiFi 下，访问 `http://你电脑的IP:3000`

## 技术栈

- 前端：HTML + CSS + JavaScript + Canvas API
- 后端：Node.js（API 中转）
- 公式渲染：KaTeX
- OCR 服务：Mathpix API

## 文件结构

```
├── index.html    # 前端页面
├── server.js     # Node.js 服务器
└── README.md
```

## License

MIT
