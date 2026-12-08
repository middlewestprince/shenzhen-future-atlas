# 深圳科幻文旅地图 · 未来漫游指南

从深圳地图进入南山区，查看四处建筑地标，再走进深圳湾文化广场的 3D 场景。地图区划和点位是展陈示意，封面与默认 3D 场景为建筑概念演示。

## 1. 在自己电脑上启动预览

1. 到 [Node.js 官网](https://nodejs.org/zh-cn/download) 下载并安装 LTS 版本。装好后打开 macOS 的「终端」或 Windows 的 PowerShell。
2. 进入项目文件夹。Mac 可输入 `cd `（末尾留一个空格），把「深圳科幻文旅地图」文件夹拖到终端，再按回车。
3. 逐行输入以下命令。第一次安装依赖可能要等几分钟。

```bash
node -v
npm -v
npm install
npm run dev
```

4. 打开终端显示的本地地址，通常是 `http://localhost:5173`。点「探索南山区」→「深圳湾文化广场」→「进入 3D 实景漫游」。结束预览时回到终端按 Ctrl+C。

电脑上用 WASD 或方向键走动，按住左键拖动环视，用滚轮缩放。手机上用左下摇杆走动，拖动场景环视，空中俯瞰可用双指缩放。现代浏览器需支持 WebGL 2 才能进入 3D。

## 2. 用 Vercel 生成手机和微信可打开的 HTTPS 链接

GitHub、Vercel 账号准备好后，导入过程通常只需几分钟。Vercel 免费 Hobby 适用于个人非商业项目。若用于面向甲方的商业演示，按 Vercel 条款用适用的付费方案。见 [Vercel 方案说明](https://vercel.com/docs/plans/hobby)。

1. 在 [GitHub 新建仓库](https://github.com/new)，例如 `shenzhen-future-atlas`。保留自动生成 README 选项的默认未勾选状态。创建后复制 GitHub 给出的 HTTPS 仓库地址。
2. 在已经进入项目文件夹的终端中执行以下两行。先把示例地址改成自己的仓库地址，按提示在 GitHub 登录。

   ```bash
   git remote add origin https://github.com/你的用户名/shenzhen-future-atlas.git
   git push -u origin main
   ```

3. 在 [Vercel 新建项目](https://vercel.com/new)，用 GitHub 登录，找到刚才的仓库并点 **Import**。框架选 **Vite**，构建命令填 `npm run build`，产物目录填 `dist`。点 **Deploy**，完成后打开页面提供的 HTTPS 链接。见 [Vercel 的 Vite 部署说明](https://vercel.com/docs/frameworks/frontend/vite)。
4. 把链接发到自己的微信，点开确认能进入 3D。要做扫码演示，可在桌面 Chrome 打开网址，从菜单「投放、保存和分享」里选「创建二维码」，用微信扫一扫。正式演示前，用现场网络和演示手机各走一遍地图到 3D 的流程。见 [Chrome 二维码分享说明](https://support.google.com/chrome/answer/10051760)。

项目也带 GitHub Pages 工作流。要使用它，在仓库的 **Settings → Pages → Source** 选择 **GitHub Actions**，再从 **Actions** 手动运行「部署到 GitHub Pages」。企业微信小程序的开发者可把审核通过、已配置为业务域名的 HTTPS 地址嵌入 `<web-view>`。静态服务器只需托管 `npm run build` 生成的 `dist/`。

## 3. 替换真实 3D 模型、实拍图和文案

- **3D 模型**。在混元 3D 或 Tripo3D 导出 GLB，将文件命名为 `shenzhen-bay-airpods.glb`，放到 `public/models/`。导出时把网格和贴图内嵌进一个文件，选常规 glTF 2.0 GLB，关闭 Draco、Meshopt、KTX2 等额外压缩。进入 3D 后会自动居中、缩放、贴地。模型缺失、无效或加载超时时会使用内置场景。
- **实拍封面**。把图片放进 `public/images/`。例如文化广场的默认文件名是 `shenzhen-bay-airpods.jpg`。需要用其他文件名时，打开 `src/data/shenzhen.ts`，把这个地标的 `coverImage` 改成 `'/images/你的文件.jpg'`。缺少照片时显示建筑概念插画。
- **文案和热点**。在同一个 `src/data/shenzhen.ts` 里找到对应地标，再修改 `description`（介绍）、`tip`（打卡建议）或 `visit`（开放与交通）。替换整体模型后，可调整 `hotspots` 的三个 `position`，顺序为左右方向、高度、前后方向。
- **看效果**。新增或替换素材后，重新启动本地预览。公网版需要把图片、模型和文案的改动提交并推送，让平台重新构建。项目只从自己发布的网站加载图片和模型。

场馆和交通文案参考 [深圳湾文化广场建筑介绍](https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_12421273.html)、[文化广场开放信息](https://www.sz.gov.cn/cn/xxgk/zfxxgj/gqdt/content/post_12604511.html)、[深圳人才公园出行指引](https://www.sz.gov.cn/cn/xxgk/bmtx/content/post_12989814.html)、[海上世界文化艺术中心](https://www.sz.gov.cn/szzt2010/szwtt/wtcg/whcg/content/post_11131232.html)。

## 4. 常用 Git 回溯命令速查

```bash
git log --oneline
git checkout 70ab842
git reset --hard 70ab842
```

第一行查看提交记录，第二行临时查看一个旧版本。看完可用 `git checkout main` 回到最新版本。第三行会把当前分支指向旧版本并丢弃已跟踪文件的未提交改动，执行前先用 `git status` 检查并备份。示例中的提交号可以换成你从日志里查到的提交号。
