# 廖天 | Tian Liao · tianliao.me

Public frontend based on the December 15, 2026 release V24 (V24.1b). Start here to edit the homepage. The repository includes the public templates, original artwork, local libraries and a preview server. No Drive archive, Sites account, credentials or hosting setup required.

## 统一开发入口 / Start here

Read [AGENTS.md](AGENTS.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [RELEASE.md](RELEASE.md).
所有客户端使用同一套检查。安装依赖后运行 `npm run doctor` 和 `npm run verify:all`。提交草稿 PR 并等待站主针对该 PR 的上线许可。

## 本地运行 / Local preview

Use Node 22.12+ and Python 3.11+ on Linux or WSL. On Debian/Ubuntu install Noto first. On macOS set TL_FONT to the absolute path of NotoSansCJK-Regular.ttc and TL_FONT_INDEX to the Simplified Chinese face (default 2).

    sudo apt-get install -y fonts-noto-cjk python3-venv
    python3 -m venv .venv
    . .venv/bin/activate
    python3 -m pip install -r requirements.txt
    npm run build
    npm test
    npm run dev

Open http://127.0.0.1:5173/ and stop with Ctrl+C. After changes rebuild, then refresh. Quick iteration with python3 scripts/build.py --quick skips regenerated images. Always run a full build for review.

GitHub Actions 的 localhost-preview 下载包已构建。解压后在 package.json 所在目录执行 npm run dev 即可预览。修改代码请下载仓库源码。预览中的天气和汇率是静态快照，分享二维码指向正式站。会员区只返回 403。

## Where to edit / 从哪里改

| Page or task | Source |
|---|---|
| 首页文字与精选案例 | scripts/centers.py → home, approved-profile.json |
| Work / Research / About | scripts/pages.py, scripts/centers.py, scripts/edition.py |
| 导航、页脚、交互 | scripts/edition.py, design/v3/ui.js, design/v2/site.js |
| 品牌与布局 | design/v3/brand/, design/v3/edition.css |
| 双语切换 | design/translations.json, design/v3/language.js, design/v3/locale-*.js |
| 项目、正文与英文路径 | registry.json, public/collection.json, public/read/, scripts/routes.py |
| 家庭工具及示例路书 | public/ 下对应目录，public/southbound/trip.js |
| 联系方式与收录许可 | contact.json, search-approvals.json, scripts/seo.py |
| 更新记录与新增译文 | changes/（每个 PR 一个文件，见 changes/README.md） |
| 本地预览与路由 | scripts/dev.mjs, scripts/preview.mjs, worker/index.js |

The summer guide uses the public export with selected contact addresses omitted. The public server only simulates routing. Production authentication, private files, databases, scheduled updates, deployment bindings and history stay outside this repo.

## Review / 审核

Read AGENTS.md. Run the build and non-browser checks with

    npm install --no-save --no-package-lock --ignore-scripts jsdom@27.4.0
    npm run verify

For browser checks install playwright@1.60.0 alongside jsdom in the same npm command, run npx playwright install chromium and start npm run dev. In a second terminal run node scripts/browser-qa.mjs. Screenshots and logs are written to qa-preview/. The preview workflow never deploys. A separate workflow triggers publication on merge to main. Use npm run verify:all for both browser suites and all other checks.

每次从最新版开分支，提交 PR 给 @timkok 审核。站主在对话中对某个 PR 明确说“上线”后，才可合并；合并到 main 后由私有部署流水线自动构建、测试、冒烟检查并发布。只移植已批准的前端改动，保留线上后端、权限、定时任务与数据绑定。不要用此仓库整体覆盖生产项目。GitHub 回退请为 revert 提交开 PR，生产回退应保留当前旅行隐私处理。
