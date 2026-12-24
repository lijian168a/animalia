# Animalia 动物图鉴

面向中文用户的哺乳动物分类查询与图鉴站点：**27 目 · 173 科 · 7,021 种**，包含分类查询、现代物种图库，以及一个已归档的擂台页面。

站点为**纯静态站点**，不需要后端、数据库或登录。

## 功能

- **分类查询**：按目、科、亚科、属浏览；支持中文名、学名、英文名搜索；资料卡包含分类、分布、体型、咬合力估算、相似种对比等。
- **现代物种图库**：621 张可商用图片，支持搜索、分类筛选、逐张复制/下载，并展示作者、许可与来源。
- **3D 地球 / 分布图**：国家与省州级记录展示。
- **中英双语界面**。
- `/archive/arena`：原「动物擂台」归档页；旧地址统一跳转到这里。

> 已下架：动物擂台、项目介绍页、古生物/已灭绝图片；IUCN 保护等级数据已移除。相关旧源码只保留在私有历史仓库，不在此仓库中。

## English overview

Animalia is an open-source, Chinese-first interactive field guide to mammals: **27 orders · 173 families · 7,021 species**. It is a fully static site — no backend, database, or login required.

- **Taxonomy browser** — browse by order, family, subfamily, and genus; search Chinese, scientific, and English names. Species cards include classification, range, body size, estimated bite force, and similar-species comparisons.
- **Modern species gallery** — 621 images under reusable licenses, with search, filters, per-image source and attribution, and copy/download actions.
- **3D globe & distribution maps** — national and sub-national occurrence records.
- **Bilingual interface** — Chinese and English.
- `/archive/arena` — archived page for the retired animal arena; old links redirect here.

> Retired: the animal arena, the project introduction page, and extinct-species images. IUCN Red List data has been removed. Old source history is kept only in a private archive, not in this repository.

**License:** code is MIT (see [LICENSE](LICENSE)); third-party data and images keep their own terms, documented in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md), `assets/source/署名.txt`, and `gallery/gallery-data.js`. The MIT license does not override those terms.

## 目录结构

```text
预览/                 页面源文件（框架路由演示、模块、manifest、sw）
data/                 分类、搜索、分布、品种等静态数据
assets/img/           图片与图标
gallery/              图库页面、数据与缩略图
archive/arena/        擂台归档页
tools/                构建与校验脚本（图库/SEO/发布前检查/版本）
_headers, _redirects   Cloudflare Pages 配置
```

## 本地预览

直接打开 `预览/框架路由演示.html` 可预览页面；根目录的 `动物分类查询.html` 由构建脚本生成，不纳入版本控制。

构建（需要 Python 3 与 Node.js）：

```bash
node tools/build_gallery.js
python tools/build_gallery_thumbs.py
python tools/promote_framework.py
python tools/preflight.py deploy
```

图片处理需要 Python 的 Pillow；页面是静态文件，可部署到任何静态托管（本项目使用 Cloudflare Pages）。

## 许可与来源

- **代码**：MIT，见 [LICENSE](LICENSE)。
- **数据**：分类骨架来自 MDD v2.5；猫科分类参考 IUCN/SSC Cat Specialist Group 2017（分类文献，不含 IUCN Red List 数据）；分布参考 MDD 与 GBIF；体型参考 PanTHERIA；中文名来自公开资料与社区校对。各来源有各自的许可与引用要求，见 [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md)。
- **保护等级数据未包含**：IUCN Red List 数据不允许再分发，因此本仓库和站点不包含 `iucn` 字段、保护等级展示或保护等级题目。
- **图片**：保留原作者的许可与署名，逐张记录在 `assets/source/署名.txt` 与 `gallery/gallery-data.js` 中；主要为 CC0、Public Domain、CC BY、CC BY-SA。CC BY / CC BY-SA 图片使用时应保留署名；CC BY-SA 有相同方式共享要求。**代码的 MIT 许可不覆盖第三方图片与数据。**

## 现状

- 图库 621 张，全部为可商用许可；另有约 522 张因版权或质量原因改为暂缺占位。
- 站点为个人非商业项目，内容以学习交流为主；不构成法律意见。
- 本仓库不包含部署凭据、后台代码、旧擂台素材或任何 API 密钥。

## 反馈

欢迎通过 Issue 指出物种分类、中文名、图片署名或页面问题。请勿提交受版权保护或来源不明的图片与数据。
