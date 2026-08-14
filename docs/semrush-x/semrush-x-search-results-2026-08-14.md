# Semrush 与 X 搜索结果 — 2026-08-14

状态：Semrush 首轮完成；X 热帖采集待执行
执行环境：SemrushBusiness · United States · Desktop · USD
方法：[Semrush → X 搜索方法](./semrush-to-x-search-method.md)
产品：[BO](https://bo.ancher.ai/home)、[Ancher](https://ancher.ai/)

## 结果边界

本文件把“搜索方法”和“实际结果”分开：

- 本文件只记录点时查询结果、判断和下一轮搜索队列。
- Semrush 数字会随数据库更新变化。
- X 互动数字也会持续变化，后续必须记录 `captured_at`。
- 本轮未批量爬取 X，也未修改原始 Excel。

## 一、Ancher：Semrush 实际查询结果

### 核心品类与支柱词

| Keyword | US Volume | KD | Intent | CPC | 结论 |
| --- | ---: | ---: | --- | ---: | --- |
| `knowledge management software` | 2.4K | 46 | 混合/商业相关 | $21.02 | 大品类支柱；竞争中等，搜索意图可能偏团队/企业 |
| `ai knowledge base` | 1.9K | 50 | 信息 | $18.59 | 价值高；需区分个人知识库、企业客服知识库和 Agent 知识库 |
| `ai research assistant` | 1.9K | 88 | 信息 | $3.98 | 流量大但竞争过高，适合作为长期支柱而非首批快赢页 |
| `second brain app` | 320 | 30 | 信息 | $3.12 | 产品适配度高，适合核心品类落地页 |
| `ai knowledge management software` | 210 | 30 | 商业调查 | $23.73 | 本轮最佳商业机会 |
| `ai second brain` | 170 | 43 | 信息 | $3.18 | 可承接定义和产品解释；需避免与现有文章重复 |
| `personal knowledge management software` | 30 | 24 | 信息 | $4.58 | 量小但产品适配度高，可作为 Secondary 或专题支持词 |
| `ai bookmark manager` | 40 | 31 | 信息 | $0 | 小而明确；需要结合浏览器扩展和自动整理能力证明 |
| `ai web clipper` | N/A | N/A | N/A | N/A | 当前精确词无有效数据，不作为独立核心页 |

### 相关变体中的机会

| Related keyword | US Volume | KD | 来源词 | 判断 |
| --- | ---: | ---: | --- | --- |
| `second brain ai` | 170 | 24 | `ai second brain` | 相同需求的低难度变体，优先作为同页 Secondary |
| `second brain apps` | 210 | 21 | `second brain app` | 与单数词合并承接 |
| `best second brain app` | 110 | 10 | `second brain app` | 强内容/商业调查机会，可做独立比较型文章或板块 |
| `best second brain apps` | 70 | 12 | `second brain app` | 与上一词合并，避免两个近义页面 |
| `ai powered knowledge base software` | 1.9K | 37 | `ai knowledge base` | 量与难度组合突出；先检查 SERP 是否偏企业客服知识库 |
| `knowledge base ai` | 480 | 41 | `ai knowledge base` | 同一支柱页的自然变体 |
| `ai based knowledge management system` | 390 | 40 | `ai knowledge base` | 可作为 AI knowledge management 页面 Secondary |
| `best knowledge management software` | 590 | 28 | `knowledge management software` | 有商业调查价值，但需诚实比较多个产品 |
| `best ai knowledge management software 2025 comparison` | 110 | 13 | `ai knowledge management software` | 年份已过；应建立可持续更新的无年份 canonical 页面 |

### 模板、工作流与替代品

| Keyword | US Volume | KD | Intent | CPC | 结论 |
| --- | ---: | ---: | --- | ---: | --- |
| `research brief template` | 170 | 17 | 信息 | $2.06 | 低难度、高产品适配；适合作为首批模板页 |
| `market research brief template` | 30 | 0 | 相关词 | — | 可作为同一 Hub 的垂直模板或独立高质量子页 |
| `ai research brief generator` | N/A | N/A | N/A | N/A | 精确词无数据；不要以 Generator 页面为主，改做模板 + 产品 CTA |
| `how to organize saved articles` | N/A | N/A | N/A | N/A | 精确表达不自然；在 X/Google 建议词中寻找用户真实措辞 |
| `turn saved links into notes` | N/A | N/A | N/A | N/A | 保留为产品文案和 X workflow 查询，不作为核心 SEO 页 |
| `ai search my notes` | N/A | N/A | N/A | N/A | 语义相关但精确词没有信号；寻找 `semantic search notes` 等变体 |
| `mcp personal knowledge base` | N/A | N/A | N/A | N/A | 新兴开发者词；优先用 X、GitHub、文档流量验证 |
| `raindrop.io alternative` | 10 | N/A | N/A | $0 | 变体总量约 120；量小但替代意图强 |
| `readwise reader alternative` | 10 | N/A | N/A | $0 | 变体约 20–30；作为后期比较页候选 |

## 二、Ancher：首批页面决策

### P0

1. `/ai-knowledge-management-software`
   - Primary：`ai knowledge management software`
   - Secondary：`ai based knowledge management system`
   - 理由：210 Volume、KD 30、CPC $23.73，商业价值和可行性最均衡。

2. `/second-brain-app`
   - Primary：`second brain app`
   - Secondary：`second brain apps`、`ai second brain`、`second brain ai`
   - 支持内容：`best second brain app`，但不要与核心落地页争抢同一意图。

3. `/templates/research-brief`
   - Primary：`research brief template`
   - Secondary：`research brief example`、`market research brief template`
   - 必须提供真实可预览、可复制、可在 Ancher 中执行的模板。

### P1

4. `/ai-knowledge-base`
   - 先检查 SERP；如果 Top 10 主要是企业客服知识库，则页面必须明确 Ancher 的个人研究/私有来源边界。

5. `/best-ai-knowledge-management-software`
   - 需要真实比较表、更新时间、方法和明确披露，不能做只推荐自家产品的薄列表。

6. Readwise / Raindrop / Mem / Capacities alternative 页面
   - 量不大但接近购买决策；只有在可以持续维护事实比较时发布。

## 三、BO：Semrush 新增实查结果

| Keyword | US Volume | KD | Intent | CPC | 结论 |
| --- | ---: | ---: | --- | ---: | --- |
| `ai video maker` | 27.1K | 75 | 商业调查 | $1.56 | 大词；由首页或核心页承接，不是短期快赢词 |
| `ai video templates` | 90 | 37 | 信息 | $1.80 | 适合建立模板总入口，与产品现有模板库存直接连接 |
| `product video generator` | 40 | N/A | N/A | $8.69 | 精确词量小；相关 `ai product video generator` 更自然 |
| `ai storybook generator` | 110 | 56 | 信息/商业相关 | $1.37 | 产品确认真实支持后再建页 |

### BO 现有关键词表中的优先机会

来源：`/Users/ziye/Downloads/BO_SEO_Keyword_Mapping.xlsx`，Semrush US Desktop 手工记录日期为 2026-08-13。

| Keyword | US Volume | KD | 建议 |
| --- | ---: | ---: | --- |
| `ai manga generator` | 480 | 10 | 低难度机会；先判断是否与 Comic 共用页面 |
| `ai fashion model generator` | 260 | 16 | 适合时尚/电商垂直页，必须展示真实输出 |
| `ai video prompts` | 260 | 20 | 适合 Prompt Hub，并连接到 BO 生成流程 |
| `ai dance video generator` | 260 | 33 | 适合模板合集，不要使用未经授权的角色/IP 主词 |
| `virtual try on` | 1.3K | 38 | 高适配；与 Clothes Changer 必须区分意图和页面内容 |
| `ai comic generator` | 1.9K | 43 | 需求清晰；Comic/Manga 是否拆页由 SERP 与真实功能决定 |
| `ai product video generator` | 390 | 66 | 难度偏高但商业价值明确；先用案例和模板积累支撑 |

## 四、BO：首批页面决策

### P0

1. 首页/核心页同时承接 `ai video generator` 与 `ai video maker`。
2. `/ai-video-templates`：建立真实模板总入口，不做只有文字的 SEO 页。
3. `/ai-video-prompts`：按场景、模型、风格和主体组织，并保留来源与生成结果。
4. 强化 `/virtual-try-on`、`/ai-comic-generator` 现有或规划页面。

### P1

1. Manga 作为 Comic 页的 Secondary 起步；只有 SERP 和产品输出差异足够时再拆页。
2. `/ai-fashion-model-generator`：确认产品支持的输入、输出、地区和商业使用边界。
3. `/templates/ai-dance-video`：使用原创或授权模板，避免名人、角色和受保护 IP。
4. `/ai-storybook-generator`：确认产品当前确实支持完整 Storybook 生成后再发布。

## 五、X 搜索结果状态

本轮尚未执行 X 原帖采集，因此此处不伪造热帖、作者或互动数据。

### 下一轮 BO 查询队列

```text
"image to video" prompt filter:video min_faves:100 -filter:replies
```

```text
("image to video" OR "photo to video") (prompt OR workflow) filter:media min_faves:100
```

```text
(comic OR manga) (prompt OR workflow) filter:images min_faves:50
```

```text
("virtual try on" OR "outfit change") (prompt OR workflow) filter:video min_faves:50
```

```text
("dance video" OR choreography) prompt filter:video min_faves:100
```

### 下一轮 Ancher 查询队列

```text
("second brain" OR "knowledge management") (workflow OR setup OR system) filter:media min_faves:30
```

```text
"research brief" (template OR workflow OR example) filter:media min_faves:20
```

```text
(MCP "knowledge base") (demo OR workflow OR setup) filter:media min_faves:20
```

```text
(Readwise OR Raindrop OR Obsidian) (workflow OR alternative OR migration) min_faves:30
```

## 六、X 搜索结果记录表

后续执行 X 搜索时默认不限语言和国家。每条结果追加到下面的结构中；原文不得被翻译覆盖，互动数必须带采集时间。完整媒体、Prompt、授权与 Gallery 字段合同见[搜索方法第六部分](./semrush-to-x-search-method.md#第六部分参考-youmind-的-gallery-字段合同)。

| Product | SEO cluster | X query | Source post | Author | Language | Published | Captured | Likes | Reposts | Replies | Views | Bookmarks | Quotes | Media count/type | Model | Use case | Prompt status | Original / translation summary | Product fit | Duplicate status | Rights | Recommended page |
| --- | --- | --- | --- | --- | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — |

### Gallery 发布前检查

- 卡片必显：主媒体、简短标题、模型 + Medium、作者、发布时间、原始语言、主场景、一个热度信号、一个主操作、必要状态标签。
- 详情必有：原文、翻译/重构标签、完整 Prompt、顺序媒体、全部互动快照、来源、分类、使用方法、相关内容与权利说明。
- Pack 卡片另需：结果承诺、策展理由、代表媒体、Prompt 数量、贡献者与更新时间。

## 七、下一步执行顺序

1. BO：先跑 `image to video`，再跑 `comic/manga` 和 `virtual try on`。
2. Ancher：先跑 `second brain / knowledge management workflow`，再跑 `research brief template`。
3. 每个词群最多保留 30 条去重后的原创结果。
4. 只有 Semrush 需求、X 证据、产品能力和独特内容同时成立时，才进入页面生产。
5. 完成 X 搜索后更新本文件，不覆盖原始 Semrush 查询日期。
