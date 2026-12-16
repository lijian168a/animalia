# 第三方数据与图片说明

本项目的代码使用 MIT 许可；但代码许可**不覆盖**下列第三方数据、图片或名称。

## 数据来源

- **Mammal Diversity Database (MDD) v2.5**：哺乳动物分类骨架。
- **IUCN / SSC Cat Specialist Group 2017**：仅作为猫科分类文献参考；不包含 IUCN Red List 保护等级数据。
- **GBIF**：分布记录（仅使用 CC0 / CC BY 数据）；引用 GBIF.org。
- **PanTHERIA**：体型等生活史数据。Jones et al. 2009, *Ecology* 90:2648；数据可公开使用，但必须引用。
- **Wikidata / Wikipedia**：部分中文名与公开资料；Wikidata 数据为 CC0，Wikipedia 文本为 CC BY-SA，使用时请遵循各自条款。
- **Wilson & Reeder (2005)**：亚科分类参考。

以上来源各有自己的许可、引用与使用条款；分发或再利用本项目数据前，请逐项确认并保留来源说明。

### 明确移除的数据

- **IUCN Red List 保护等级**：IUCN 使用条款禁止再分发 Red List 数据；本仓库/站点已删除 `iucn` 字段、保护等级展示、保护等级相关 FAQ 统计与测验题。原始 `mdd.csv` 等数据也不在公开仓库中。

### 引用

- Mammal Diversity Database (Version 2.5). Mammal Diversity Database. https://www.mammaldiversity.org/ （引用信息以官网为准）
- PanTHERIA: Jones, K. E. et al. 2009. PanTHERIA: a species-level database of life history, ecology, and geography of extant and recently extinct mammals. *Ecology* 90:2648.
- GBIF: GBIF.org (见数据记录来源)；仅使用 CC0/CC BY 记录。
- Natural Earth: https://www.naturalearthdata.com/ (Public Domain).
- globe.gl: https://github.com/vasturiano/globe.gl (MIT).

## 图片与署名

图片逐张记录作者、许可与来源：

- `assets/source/署名.txt`
- `gallery/gallery-data.js` 中每条图片的 `credit` 字段

图库现仅保留可商用许可图片：CC0、Public Domain、CC BY、CC BY-SA（含版本号）。其中：

- **CC0 / Public Domain**：可自由使用。
- **CC BY**：使用时必须保留作者与许可信息。
- **CC BY-SA**：必须保留署名，并以相同方式共享衍生内容。

如发现某张图片的许可或署名有误，请通过 Issue 指出，我们会核实并下架或更正。本项目不提供法律意见。


## 第三方代码与底图

- **globe.gl 2.46.2**（`assets/globe/globe.gl.min.js`）：MIT 许可，作者 Vasco Asturiano；项目地址 https://github.com/vasturiano/globe.gl 。该文件内含其依赖库，分发时请保留相关许可声明。
- **Natural Earth**：110m 国家边界、50m 省州边界与 10m 省界简化数据，公有领域（Public Domain）；项目地址 https://www.naturalearthdata.com/ 。
- 其余页面与图库代码为本项目编写；如后续引入新的第三方库、字体或数据，请同步补充本文件。

## 已移除内容

动物擂台、项目介绍页、古生物/已灭绝图片，以及版权/许可不明或质量不合格的图片已从当前版本移除；旧版历史与素材不在本仓库中。
