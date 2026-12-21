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

`dist/` contains the complete production website, including the publication pages, bundled CSS and JavaScript, fonts, logo, font licenses, `CNAME`, and `.nojekyll`. Only referenced visual assets are bundled. Preview serves this production build locally; it does not publish it.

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

`updates/index.html` lists research and company updates. Each report lives in its own folder under `updates/`, with page-specific figures. `updates/updates.css` contains publication styles.

The Newton force-guided RL report is at `/updates/newton-force-guided-rl/`. The web page presents the full English report, including all seven figures, both tables, and the public references. The seven figures use the original imagery with English captions; the four bench-recording annotation labels are translated for the web page.

To add a report, link it from the updates index, add its HTML entry to `vite.config.js`, and regenerate font subsets. Test the production build on both `/` and a project subpath before publishing.

## 网站流量（Google Tag Manager 和 GA4）

生产站点的首页、动态页和 Newton 报告页会加载 Web 容器 `GTM-WHDT7P59`。生产构建仅在 `CNAME` 指定的域名启动容器，本地预览不会加载它。

1. 在 [Google Analytics](https://analytics.google.com/) 的「管理 → 数据流」选择或创建 `https://particleworld.ai` 的 Web 数据流，复制 `G-…` 衡量 ID。[GA4 设置说明](https://support.google.com/analytics/answer/14183469)
2. 在 [Google Tag Manager](https://tagmanager.google.com/) 打开 `GTM-WHDT7P59` 的工作区。进入 **Tags → New → Google tag**，在 **Tag ID** 填入 `G-…`，选择 **Initialization – All Pages** 触发器并保存。每个页面只需一个指向该数据流的 Google tag。[通过 Tag Manager 配置 GA4](https://support.google.com/tagmanager/answer/9442095)
3. 网站部署后，在容器工作区点击 **Preview**，用 Tag Assistant 连接 `https://particleworld.ai/`，访问三页并确认 Google tag 每页触发一次。
4. 在 GTM 点击 **Submit → Publish and Create Version → Publish**。退出预览后访问线上页面，在 GA4 的 **Realtime** 确认收到 `page_view`。

启用前请确认隐私说明及访客同意安排符合网站的实际使用场景。

## SEO 基础指引

1. **接入 Search Console**。使用网址前缀资源 `https://particleworld.ai/`，保留首页验证标签。部署后用 URL 检查工具核对首页、动态页及 Newton 报告能否被抓取和编入索引。[Search Console](https://search.google.com/search-console/about)
2. **统一规范网址**。在 `vite.config.js` 的 `pages` 中注册新的公开 HTML 入口。构建时会从 `CNAME` 和入口路径生成规范网址、站点地图与 robots.txt。在 Search Console 提交站点地图，确认相关文件进入 `dist/` 并能在线访问。[站点地图指南](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
3. **维护页面标题和摘要**。每页使用独立、准确的 `<title>` 和 `meta description`。保留从首页到动态页再到报告的可抓取链接，并为报告图表提供描述性替代文本。[Google SEO 入门指南](https://developers.google.com/search/docs/fundamentals/seo-starter-guide)
4. **按语言规划索引**。若需要让中英文首页分别出现在搜索结果中，为两种语言提供独立、可抓取的 URL，再互相标注 `hreflang`。当前首页通过同一个地址切换语言。[多语言网站指南](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
5. **发布后看两套数据**。用 Search Console 查看搜索展示、点击和索引情况，用 GA4 查看访客到站后的页面访问和流量来源。
