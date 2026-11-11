# MSAV-Script-100K website

这是可独立部署的静态网站，包含 HTML、CSS、JavaScript、图片、字体、5 条演示视频及对应 SSRS caption。

## 部署

将本目录内的 index.html、style.css、app.js 和 assets/ 原样上传到目标网站目录，保留文件名与相对目录结构。入口为 index.html，可部署到网站根目录或子目录。无需 npm 安装、构建、后端服务或 ChatGPT Sites 配置。

## 本地预览

在本目录执行 `python -m http.server 8000`，浏览器打开 http://localhost:8000/。也可直接打开 index.html；正式部署建议使用 HTTPS，以支持浏览器的复制 BibTeX 功能。

## 文件

- index.html：页面内容及 SSRS caption
- style.css：布局、配色与字体样式
- app.js：导航状态与 BibTeX 复制
- assets/：图片、图标、字体与字体许可文件
- assets/samples/：5 条 MP4 视频、封面、TXT caption 及 annotations.json

页面所需的展示资源均已包含在本包内。Dataset 和 Code 按钮链接到同一个 Hugging Face 数据集页面；Paper 链接到 arXiv，这些外部链接需要联网访问。
