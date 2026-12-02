# 李晗｜AIGC 视频制作作品集

React + Vite。此目录已初始化 Git，包含网站源码、封面和 GitHub Pages 发布配置。随压缩包提供的 `private-media/` 包含本地预览用的首屏循环、720p 混剪和带水印的五部正式作品。Git 会忽略此目录。原站的私有存储和播放签名密钥仍由原站管理。

## 在电脑上预览

安装 Node.js 22.12 或更新版本。在解压后的 `lihan-portfolio` 文件夹打开终端，运行：

```sh
npm ci
npm run dev
```

打开终端显示的本机地址，通常是 `http://127.0.0.1:5173`。本机预览使用包内视频，并保留原有的播放交互。

## 用 GitHub Desktop 发布

1. 在 GitHub Desktop 选择 **File → Add Local Repository**，选中解压后的 `lihan-portfolio` 文件夹。
2. 点击 **Publish repository**。发布之前，确认愿意公开展示页面中的照片、邮箱和手机号码。若用 GitHub Free，GitHub Pages 通常需要公开仓库。
3. 在 GitHub 仓库打开 **Settings → Pages**，将 **Source** 设为 **GitHub Actions**。
4. 若首次推送早于 Pages 设置，在 **Actions → Deploy portfolio to GitHub Pages** 中点击 **Run workflow**。后续推送到 `main` 会自动更新。部署成功后可从 **Settings → Pages** 打开网站。

## GitHub Pages 上的播放方式

GitHub Pages 提供静态站点托管。此版本在首页使用静态海报，点击混剪或项目卡片时，弹窗会提供「前往原作品集观看」入口。视频继续通过原作品集的播放权限和短时签名链接访问。GitHub Pages 的发布产物和 Git 提交均排除 MP4。

要在新域名内嵌播放，同时继续使用私有视频和短时签名，需要在支持后端的托管环境部署播放服务，并接入相应的登录和私有对象存储。原有服务器代码保留在 `worker/`。

可用 `npm run build:pages` 构建 GitHub Pages 版本，再运行 `npm run preview:pages` 预览静态发布效果。

[GitHub Pages 发布设置](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
