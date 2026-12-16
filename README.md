# Particle World / 见微知界

Company website built with Vite and vanilla HTML, CSS and JavaScript. The homepage, updates index, and report page are independent HTML entries, with shared styles and a bundled JavaScript module. No framework runtime is required.

## Local preview

```sh
npm ci
npm run dev -- --port 8765
```

Use Node.js 22.12+ or 24+. Open http://localhost:8765 (Vite reports another port if it is already occupied). The updates page is at `/updates/`.

## Production build and deployment

```sh
npm run build
npm run preview
```

`dist/` contains the complete production website, including the publication pages and report PDF, bundled CSS and JavaScript, fonts, logo, font licenses, `CNAME`, and `.nojekyll`. Only referenced visual assets are bundled. Preview serves this production build locally; it does not publish it.

The GitHub Pages workflow installs dependencies with `npm ci`, builds the site, and uploads only `dist/`. Pushes to `main` or `gh-pages` trigger deployment, as does a manual workflow run. Relative asset URLs support the existing custom domain and GitHub Pages project paths. Do not publish the unbuilt source directory.

## Editing

- `index.html`: Chinese content and matching `data-en` translations.
- `styles.css`: responsive layout and visual tokens.
- `script.js`: language switching, preference persistence, metadata and year.
- `vite.config.js`: HTML build entries, relative asset paths and distribution metadata.
- `assets/particleworld-mark.png`: original unchanged logo mark.
- `assets/fonts/`: locally hosted font subsets and their SIL Open Font Licenses.
- `DESIGN.md`: selected design and implementation decisions.
- `design-qa.md`: browser verification and visual QA record.

## Fonts

Chinese uses Noto Serif SC, English uses Source Serif 4, and technical labels use IBM Plex Mono. The locally hosted WOFF2 files are subsetted to the site's current copy. No third-party font request is needed at runtime. On devices without the fonts, local files supply them; system fonts are fallbacks during loading.

After changing copy, regenerate subsets so new Chinese characters are included:

```sh
python3 -m venv .font-venv
.font-venv/bin/pip install fonttools brotli
.font-venv/bin/python scripts/build-fonts.py
```

This downloads original open-source fonts from the Google Fonts repository into a temporary cache, preserves license files, and writes renamed WOFF2 subsets. Redistribution licenses are in `assets/fonts/OFL-*.txt`.

The homepage defaults to Chinese. Its header switches between Chinese and English, and the selected language is saved in local storage. The Updates index and report are in English and do not load the homepage language script. All pages are readable without JavaScript.

## Updates

`updates/index.html` lists research and company updates. Each report lives in its own folder under `updates/`, with page-specific figures and a downloadable PDF. `updates/updates.css` contains publication styles.

The Newton force-guided RL report is at `/updates/newton-force-guided-rl/`. The web page presents the full English report, including all seven figures, both tables, and the public references. The seven figures use the original imagery with English captions; the four bench-recording annotation labels are translated for the web page. Its eight-page PDF preserves the source pages and public references; links to private code and companion files that were not supplied are inactive in the download.

To add a report, link it from the updates index, add its HTML entry and any downloadable files to `vite.config.js`, and regenerate font subsets. Test the production build on both `/` and a project subpath before publishing.

## 网站流量（Google Analytics 4）

1. 在 [Google Analytics](https://analytics.google.com/) 打开目标 GA4 媒体资源，在「管理 → 数据流」选择或创建 `https://particleworld.ai` 的 Web 数据流，复制 `G-…` 衡量 ID。[GA4 安装说明](https://support.google.com/analytics/answer/14183469)
2. 在 GitHub 仓库的 **Settings → Secrets and variables → Actions → Variables** 添加仓库变量 `GA4_MEASUREMENT_ID`。部署工作流在构建时读取它。合入分支后部署，或手动运行 **Deploy GitHub Pages** 使变量生效。
3. 访问线上首页、动态页和 Newton 报告页，在 GA4 的 **Realtime** 查看 `page_view` 和页面路径。后续可用 **Pages and screens** 比较各页访问量，用 **Traffic acquisition** 查看流量来源。

未设置 ID 时构建产物不包含 Google 标签。设置后标签仅在 `CNAME` 指定的生产域名加载，本地预览不会计入线上流量。启用前请确认隐私说明及访客同意安排符合网站的实际使用场景。

## SEO 基础指引

1. **接入 Search Console**。为 `particleworld.ai` 添加网域资源，按提示添加 DNS TXT 记录。部署后用 URL 检查工具核对首页、动态页及 Newton 报告能否被抓取和编入索引。[Search Console](https://search.google.com/search-console/about)
2. **统一规范网址**。为三页分别设置指向正式 HTTPS 地址的 `rel="canonical"`，并用这些地址生成根目录的 `sitemap.xml`。在 Search Console 提交站点地图，确认相关文件进入 `dist/` 并能在线访问。[站点地图指南](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
3. **维护页面标题和摘要**。每页使用独立、准确的 `<title>` 和 `meta description`，优先将首页摘要更新为当前的智能制造定位。保留从首页到动态页再到报告的可抓取链接，并为报告图表提供描述性替代文本。[Google SEO 入门指南](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
4. **按语言规划索引**。若需要让中英文首页分别出现在搜索结果中，为两种语言提供独立、可抓取的 URL，再互相标注 `hreflang`。当前首页通过同一个地址切换语言。[多语言网站指南](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
5. **发布后看两套数据**。用 Search Console 查看搜索展示、点击和索引情况，用 GA4 查看访客到站后的页面访问和流量来源。
