# Semrush → X 关键词与热门内容搜索方法

状态：可执行 Playbook
更新日期：2026-08-14
适用产品：[BO](https://bo.ancher.ai/home)、[Ancher](https://ancher.ai/)
配套结果：[Semrush 与 X 搜索结果](./semrush-x-search-results-2026-08-14.md)

## 目的

本方法解决两个不同问题：

1. **Semrush 回答“用户正在搜索什么”。**
2. **X 回答“创作者最近正在传播、复用和讨论什么”。**

两者不能互相替代。Semrush 有搜索量不代表 X 上存在可复用的热门案例；X 上很热也不代表它具有稳定的 Google 搜索需求。

```text
产品事实与用户任务
        │
        ▼
候选 Seed Keywords
        │
        ▼
Semrush：需求、难度、商业价值、SERP 意图
        │
        ▼
把 SEO 语言翻译成 X 创作者语言
        │
        ▼
X：Prompt、Workflow、Demo、模板与互动信号
        │
        ▼
去重、核验来源、评估产品适配度
        │
        ▼
工具页 / 模板页 / Prompt 页 / Workflow 页 / 暂不发布
```

## 第一部分：先建立搜索范围

### 1. 产品必须分开

| 产品 | 用户主要搜索的对象 | 适合收集的 X 内容 | 最终页面 |
| --- | --- | --- | --- |
| BO | 生成工具、生成结果、效果、场景、模板、Prompt | 视频 Prompt、生成 Demo、Before/After、模板、模型工作流 | 工具页、模板页、Prompt 页、场景合集 |
| Ancher | 知识管理、信息收藏、研究工作流、交付物、替代品 | Second-brain setup、research workflow、模板、工具栈、MCP Demo | 品类页、Workflow 页、模板页、对比页、教程 |

BO 不应把所有 X 热门视频都当作产品能力。Ancher 也不应照搬生图/视频 Prompt 库；它应该收集可复用的知识工作流和交付模板。

### 2. Seed Keyword 的八个来源

每个产品分别从以下维度建立候选词：

1. 产品品类：`ai video generator`、`ai knowledge management software`。
2. 输入：图片、文字、PDF、网页、视频、截图、笔记。
3. 输出：视频、Prompt、research brief、memo、deck、digest。
4. 使用场景：电商、人像、研究、内容生产、竞争分析。
5. 目标人群：创作者、Founder、研究者、营销人员、顾问。
6. 风格或控制项：cinematic、anime、camera movement、source-grounded。
7. 模板与教程：template、example、prompt、workflow、how to。
8. 替代品与比较：alternative、vs、migration。

## 第二部分：Semrush 搜索方法

### 1. 固定查询环境

- Database：United States。
- Device：Desktop。
- Currency：USD。
- 查询日期必须记录。
- 每次只研究一个语义词群。

不要把 BO 和 Ancher 的词混入同一个批次，也不要一次查询几十个不相关词。

### 2. 每个关键词记录的字段

| 字段 | 用途 |
| --- | --- |
| Keyword | 原始查询词 |
| Volume | 美国月均搜索量 |
| KD % | 进入前十结果的估算难度 |
| Intent | 信息、商业调查、交易或导航 |
| CPC | 商业价值的辅助信号 |
| Trend | 是否具有季节性或增长趋势 |
| SERP Features | 视频、图片、精选摘要等结果形态 |
| Related Keywords | 更自然或更低难度的变体 |
| Questions | 教程、FAQ 和资源页机会 |
| Top 10 page type | 当前结果主要是工具页、列表页、教程还是社区内容 |
| Product fit | 产品是否真实支持该需求 |
| Recommended page | 新建页面、并入现有页面、作为 Secondary 或放弃 |

### 3. 一个词群的执行顺序

```text
Seed keyword
  ├── Keyword Overview：Volume / KD / Intent / CPC / Trend
  ├── Related Keywords：寻找同义词和低难度变体
  ├── Questions：寻找教程、FAQ 和模板机会
  ├── SERP：判断 Google 希望展示哪种页面
  └── Existing URL：检查是否会造成关键词蚕食
```

### 4. Semrush 判断规则

优先级不应只按搜索量排序。建议使用：

```text
Semrush opportunity
= 30% 搜索需求
+ 20% KD 可行性
+ 20% 商业价值 / CPC
+ 20% 产品适配度
+ 10% 页面差异化能力
```

需要特别注意：

- 高 Volume + 高 KD：通常作为长期支柱页，不是短期胜率最高的页面。
- 中低 Volume + 低 KD + 高 CPC：经常是更好的首批转化页面。
- 没有数据：可以保留为 X 趋势观察词，但不要直接纳入核心 SEO 路线。
- 相近词：先判断 SERP 是否相同，再决定一个页面还是两个页面。

## 第三部分：把 Semrush 关键词翻译成 X 搜索语言

### 1. 为什么不能原样搜索

Google 用户常用“工具品类”表达需求，X 创作者更常使用模型名、效果名、任务、Workflow、Prompt、Breakdown 和 Before/After。

例如：

```text
Semrush：image to video ai

X 创作者语言：
- image to video prompt
- photo animation workflow
- first frame last frame
- cinematic camera movement
- product photo to video
- exact prompt / prompt breakdown
```

### 2. 通用翻译公式

```text
X query
= 核心任务词
+ Prompt / Workflow / Template / Tutorial / Breakdown
+ 当前模型词（仅使用真实支持或正在研究的模型）
+ 场景 / 风格 / 主体 / 输出约束
+ 媒体、互动和日期过滤
```

每次查询只组合一到两个扩展维度。过长的查询会漏掉作者使用不同措辞发布的高质量内容。

### 3. X 官方可用的筛选维度

[X Advanced Search](https://help.x.com/en/using-x/x-advanced-search) 支持精确词组、包含任意词、排除词、语言、账号与日期范围。[X Pro 搜索文档](https://help.x.com/using-twitter/advanced-tweetdeck-features)还列出了最低点赞/转发/回复数以及媒体过滤操作符。

常用组合：

```text
"exact phrase"
(word_a OR word_b)
-excluded_word
since:2026-07-15
until:2026-08-15
filter:media
filter:video
filter:images
-filter:replies
min_faves:100
min_reposts:10
```

### 4. 多语言与多地区原则

默认**不添加 `lang:` 限制**，不限制国家或地区。英文只是查询种子之一，不是收录条件。

每个词群按两轮搜索：

1. **全球宽搜**：用英文、模型名、产品名、通用 Prompt/Workflow 词搜索，不加 `lang:`。
2. **本地表达扩展**：根据首轮发现的作者、话题和原生术语，分别补充中文、日文、韩文、西班牙文、葡萄牙文、法文、德文等查询。优先使用当地创作者实际写法，不做机械逐字翻译。

处理多语言结果时：

- 永远保存原始语言、原帖正文和原 Prompt；
- 翻译只用于检索、展示和内部判断，不覆盖原文；
- 记录翻译语言、方式与状态（未翻译 / 机器翻译 / 人工校对）；
- 同一原帖的翻译转载应并入原帖的 `duplicate_cluster`，不重复计为热门案例；
- 互动阈值按语种与社区规模动态调整，不能用英文大账号的绝对点赞门槛淘汰小语种高质量内容。

X 搜索会按相关性、互动与平台质量信号过滤和排序，结果不是完整的全平台数据集。应通过多组措辞、多个时间窗和 Top/Latest 结果交叉查找。[X Search Results FAQ](https://help.x.com/en/using-x/top-search-results-faqs)

### 5. 三个固定时间窗

| 时间窗 | 目的 | 起始互动阈值 |
| --- | --- | --- |
| 最近 7 天 | 发现刚开始爆发的效果、模型和话题 | BO 50；Ancher 10–20 |
| 最近 30 天 | 发现可持续的热门格式 | BO 100；Ancher 20–50 |
| 最近 180 天 | 寻找长期经典 Prompt / Workflow | BO 300–500；Ancher 50–100 |

如果结果少于 10 条，降低互动阈值；如果结果超过 100 条，提高阈值或增加一个场景词。

## 第四部分：BO 的 X 搜索配方

### Image to Video

```text
"image to video" prompt filter:video min_faves:100 -filter:replies
```

```text
("image to video" OR "photo to video") (prompt OR workflow) filter:media min_faves:100
```

```text
("camera movement" OR "first frame last frame") prompt filter:video min_faves:50
```

```text
("product photo" OR "product ad") ("video prompt" OR workflow) filter:video min_faves:50
```

### Virtual Fashion

```text
("virtual try on" OR "outfit change") (prompt OR workflow) filter:video min_faves:50
```

### Comic / Manga

```text
(comic OR manga) (prompt OR workflow) filter:images min_faves:50
```

### Dance Video

```text
("dance video" OR choreography) prompt filter:video min_faves:100
```

### 模型查询

```text
("video prompt" OR "prompt breakdown") (MODEL_A OR MODEL_B) filter:video min_faves:100
```

`MODEL_A`、`MODEL_B` 必须来自 BO 当前支持的模型清单或当前研究对象，不能永久写死在模板中。

## 第五部分：Ancher 的 X 搜索配方

### AI Knowledge Management / Second Brain

```text
("second brain" OR "knowledge management") (workflow OR setup OR system) filter:media min_faves:30
```

### Research Brief

```text
"research brief" (template OR workflow OR example) filter:media min_faves:20
```

### Personal Knowledge Base / MCP

```text
(MCP "knowledge base") (demo OR workflow OR setup) filter:media min_faves:20
```

### 替代品和迁移

```text
(Readwise OR Raindrop OR Obsidian) (workflow OR alternative OR migration) min_faves:30
```

Ancher 的目标不是收集视觉 Prompt，而是沉淀：

- 可复用 research workflow；
- second-brain setup；
- 模板和 Playbook；
- 工具组合与迁移路径；
- 有真实来源的研究方法和交付案例。

## 第六部分：参考 YouMind 的 Gallery 字段合同

参考页面：[Prompt Library](https://youmind.com/zh-CN/prompts)、[GPT Image 2 Gallery](https://youmind.com/zh-CN/gpt-image-2-prompts)、[Profile / Avatar Gallery](https://youmind.com/zh-CN/prompts/image/profile-avatar) 与[详情页示例](https://youmind.com/zh-CN/prompts/cinematic-man-photographer-studio-portrait-31337)。

YouMind 的做法可以拆成四层。执行搜索时要采集完整记录，但 Gallery 卡片只展示帮助用户完成一次选择所必需的字段。

### 1. 每条候选必须抓取的源记录

| 字段组 | 必抓字段 | 规则 |
| --- | --- | --- |
| 记录身份 | `content_id`、canonical slug、标题、内容类型 | `content_id` 稳定；slug 可修改；标题需保留原文和本地化展示版 |
| 搜索来源 | SEO keyword/cluster、实际 X query、命中时间窗 | 能追溯这条内容为什么进入候选库 |
| 原帖来源 | 平台、post ID、原帖 URL、发布时间、采集时间 | 原帖 URL 必须为 canonical 来源，不用转载链接替代 |
| 作者 | handle、display name、头像、作者主页 URL | 优先原创作者；无法确认时标记待核验 |
| 语言 | `source_language`、原帖正文、原始 Prompt | 不限语言；原文不可被翻译覆盖 |
| 翻译 | 展示语言、翻译文本、翻译方式、翻译状态 | 可空；明确区分机器翻译、人工校对和未翻译 |
| 媒体 | 按原帖顺序的图片/视频数组、类型、URL、缩略图/Poster、宽高比、尺寸、时长、alt | 多图顺序不能丢；记录媒体数量和主封面 |
| 媒体去重 | 原文件 hash / perceptual hash、duplicate cluster | 识别搬运、裁剪、翻译转载和同源媒体 |
| 模型 | 模型、版本、提供商 | 未知则留空，不能猜测 |
| Prompt | 原始 Prompt、完整度（完整/部分/无）、重构 Prompt、重构置信度、审核状态 | 原文、翻译和重构必须为三个独立字段 |
| 分类 | medium、use case、style、subject、scenario/outcome | 使用多轴分类，不把所有标签塞进一个字符串 |
| 互动快照 | likes、reposts、replies、views、bookmarks、quotes/shares、`observed_at` | 数值允许为空；必须带采集时间，不声称实时 |
| 编辑判断 | 摘要、为什么走红、Featured 原因、产品适配度、风险标记 | 区分来源事实与编辑判断 |
| 归属与权利 | 嵌入/缓存/引用/再发布边界、授权状态、移除状态 | 未获授权时不下载和重新发布媒体 |
| 页面决策 | 推荐页面、CTA/生成目的地、发布状态 | 工具页、Prompt 页、合集页、Workflow 页或放弃 |

### 2. 每张普通 Gallery 卡片必须显示

| 必显字段 | 展示方式 |
| --- | --- |
| 主媒体 | 原帖第一张图片或视频 Poster；多媒体显示数量/轮播提示 |
| 简短标题 | 本地化展示标题；原语言可在详情页查看 |
| 模型 + Medium | 例如 `GPT Image 2 · Image`；未知模型不伪造 |
| 作者 | `@handle`，点击可到来源或详情页 |
| 发布时间 | 绝对日期或相对时间，详情页保留完整时间 |
| 原始语言 | `EN`、`ZH`、`JA` 等语言 Badge |
| 主场景 / Use case | 只显示一个最重要标签，其他分类进入详情页/筛选器 |
| 热度信号 | 一个紧凑信号，如 Likes + Views 或内部 Heat；互动为点时快照 |
| 主操作 | `查看完整 Prompt` / `Open`；每张卡片只保留一个主要动作 |
| 状态 | Featured、Prompt 不完整或 AI 重构等必要标签 |

如果产品已经支持对应模型，可增加次级 `立即生成` 动作；否则不显示虚假的生成入口。

### 3. Pack 卡片必须显示

YouMind 的 Prompt Pack 不是普通标签。每张 Pack 卡应包含：Pack 标题、用户结果/Job-to-be-done、一句策展理由、代表媒体、Prompt 数量、贡献者头像或人数、最近更新时间。进入 Pack 后还应保留成员顺序和入选理由。

### 4. 只在详情页显示

- 原始正文与完整 Prompt；
- 翻译文本、翻译状态与“查看翻译前”入口；
- AI 重构 Prompt、置信度和审核状态；
- 完整媒体轮播与媒体元数据；
- 全部互动指标及采集时间；
- 原作者、原帖跳转和来源说明；
- use case / style / subject / scenario 等完整分类；
- 使用步骤、复制、生成、分享与相关 Prompt；
- 授权、缓存、归属和风险说明。

不要把详情字段全部压进 Gallery 卡片。卡片负责“值不值得点开”，详情页负责“能否信任、理解和使用”。

## 第七部分：去重与来源核验

### 必须删除或降权

- 纯转发和无新增信息的引用帖；
- 搬运同一媒体的账号；
- 仅翻译、未注明原作者的副本；
- 相同 Prompt 的轻微改写；
- 只有互动、没有可复现步骤或输出证据的内容；
- 产品不支持或存在明显品牌、安全、成人、名人/IP 风险的案例。

### 必须保留

- 原帖 URL、作者、发布时间和采集时间；
- 原始语言与翻译状态；
- 原 Prompt 与编辑重构 Prompt 的区别；
- 媒体和互动数的点时快照；
- 为什么适合该关键词和产品。

不要直接下载和重新发布第三方媒体。作者未明确提供可复用 Prompt 时，只保存链接、摘要和可变参数，不把推测的 Prompt 冒充作者原文。

## 第八部分：热度与页面决策

### 候选评分

```text
Final opportunity
= 30% Semrush 搜索需求
+ 20% X 热度与传播速度
+ 20% 产品适配度
+ 15% 可复现性与内容完整度
+ 10% 新鲜度
+ 5% 来源可信度
```

避免直接用点赞数排序。大账号的绝对互动天然更高，应同时查看发布时间、账号规模、Reposts、Views 和内容是否可复现。

### 页面决策矩阵

| Semrush | X | 决策 |
| --- | --- | --- |
| 高需求 | 高热度 | P0 工具页或大型主题 Hub |
| 高需求 | 低热度 | 稳定工具页、教程、模板页 |
| 低需求 | 高热度 | 每周热门、趋势合集、实验页 |
| 低需求 | 低热度 | 暂不发布 |

内容形态建议：

- 1 条优秀原帖：候选详情记录，不急于建立索引页。
- 3–5 条同主题高质量内容：可建立小型精选合集。
- 10 条以上去重、可复现内容：可建立主题 Hub。
- 有稳定 Semrush 需求且产品可以直接完成任务：建立工具落地页。
- 只有 X 热度、尚无搜索需求：进入趋势栏目，观察后再决定是否索引。

## 第九部分：可直接交给 Codex 的指令

```text
请用 Computer Use 操作 Semrush 和已登录的 X，为指定产品完成一个关键词词群研究。

产品：<BO 或 Ancher>
词群：<例如 image to video / AI knowledge management>

第一阶段：Semrush
1. 使用 United States、Desktop。
2. 查询核心词、相关词和问题词。
3. 记录 Volume、KD、Intent、CPC、Trend、SERP Features。
4. 判断 SERP 的主流页面类型，以及是否与现有页面重复。
5. 选出值得进入 X 搜索的词，不要把无关词全部带入下一阶段。

第二阶段：翻译为 X 查询
1. 将 SEO 关键词拆成任务词、Prompt/Workflow 词、模型词、场景词、风格/主体词。
2. 生成 10–15 条不同查询，不要只重复一个精确词组。
3. 分别搜索最近 7、30、180 天。
4. 使用媒体、非回复和最低互动筛选；默认不限制语言和国家。
5. 为发现的非英文原生表达补充本地语言查询，保留原文并另存翻译。

第三阶段：收集与判断
1. 最多保留 30 条去重后的原创内容。
2. 按第六部分字段合同记录来源、原始语言、原文、翻译状态、互动快照、顺序媒体、模型、Prompt/Workflow 和产品适配度。
3. 删除搬运、重复媒体和翻译副本。
4. 不下载或重新发布第三方媒体。
5. 最终推荐做成工具页、模板页、Prompt/Workflow 详情页、合集页，或暂不发布。

先展示结果，不发布页面，不修改原始 Excel。
```

## 第十部分：本次项目可复制提示词

这一部分保留本次会话中形成的实际提示词。可以直接复制，也可以只替换产品、词群、市场和时间范围。

### Prompt A：先为两个产品建立关键词机会地图

```text
请帮我为下面两个产品分别建立 SEO 关键词机会地图：

产品一：
https://bo.ancher.ai/home

产品二：
https://ancher.ai/

参考这两个网站的内容组织方式：
https://cheerselfai.com/resources#model-lab
https://youmind.com/zh-CN/prompts

要求：

1. 先理解两个产品分别解决什么问题，不要把关键词混在一起。
2. 分析参考网站值得借鉴的分类方式，但不要直接复制它们的关键词和页面。
3. 分别从以下维度寻找关键词：
   - 产品品类
   - 用户问题
   - 使用场景
   - 目标人群
   - 生成结果或交付物
   - 模板与 Prompt
   - 竞品替代和产品对比
4. 先建立候选 Seed Keyword Map。
5. 每个关键词标注：
   - 所属产品
   - 搜索意图
   - 关键词词群
   - 推荐页面类型
   - 推荐目标 URL
   - 是否与现有页面重复
6. 先展示候选关键词和页面架构，不要立即进入 Semrush，也不要修改文件。
7. 告诉我第一轮最值得放进 Semrush 验证的 20 个种子词。
```

### Prompt B：用 Semrush 验证 BO 的一个词群

```text
请用 Computer Use 操作当前已登录的 SemrushBusiness 中文版。

读取：
/Users/ziye/Downloads/BO_SEO_Keyword_Mapping.xlsx

目标：
补充 BO.video 的美国英文 SEO 关键词库。

本轮只研究「Image to video」词群，依次查询：
- image to video ai
- free image to video ai
- ai image to video generator
- photo to video ai
- ai video generator from image

要求：
1. 数据库选择 United States，设备选择 Desktop。
2. 查看 Keyword Overview 和 Keyword Magic Tool。
3. 寻找相关词、长尾词、问题词和商业意图词。
4. 每个候选词记录：
   - Keyword
   - Volume
   - KD %
   - Intent
   - CPC
   - Trend
   - SERP Features
5. 排除品牌词、无关词和搜索意图不匹配的词。
6. 与 Excel 中现有关键词去重。
7. 按搜索意图聚类，判断哪些词应该放在同一个页面，哪些需要独立页面。
8. 输出推荐关键词表，并标注：
   - 推荐页面
   - Primary / Secondary keyword
   - 优先级
   - 选择理由
9. 先向我展示结果，不要修改 Excel。
10. 只通过页面进行有限的人工式查询，不做批量爬取。
```

### Prompt C：用 Semrush 验证 Ancher 的一个词群

```text
请用 Computer Use 操作当前已登录的 SemrushBusiness 中文版。

产品：
https://ancher.ai/

本轮只研究「AI knowledge management / second brain」词群。

第一批种子词：
- ai knowledge management software
- second brain app
- ai second brain
- second brain ai
- ai knowledge base
- personal knowledge management software
- research brief template

要求：
1. 数据库使用 United States，设备使用 Desktop。
2. 记录 Volume、KD、Intent、CPC、Trend 和 SERP Features。
3. 检查 Related Keywords、Questions 和 Top 10 SERP。
4. 区分个人知识管理、企业客服知识库和 Agent 知识库意图。
5. 检查是否与 Ancher 现有首页、博客、Use Case 和对比页面重复。
6. 为每个关键词给出：Primary / Secondary、推荐 URL、页面类型和优先级。
7. 优先寻找中低 KD、高 CPC、产品适配度高的机会，不要只按搜索量排序。
8. 先展示结果，不修改站点或文件。
9. 只通过页面进行有限的人工式查询，不做批量爬取。
```

### Prompt D：把 Semrush 词群翻译为 X 搜索，并寻找热门帖子

```text
请用 Computer Use 操作已登录的 X，为下面这个 SEO 关键词词群寻找热门帖子：

产品：BO
SEO 词群：image to video
目标关键词：
- image to video ai
- photo to video ai
- ai video prompts
- ai video templates

执行步骤：

1. 不要直接拿 SEO 关键词重复搜索。
2. 先将关键词转换成：
   - 任务词
   - Prompt / Workflow 词
   - 当前模型词
   - 使用场景词
   - 风格和效果词
3. 为这个词群生成 10–15 条不同的 X 搜索语句。
4. 分别搜索最近 7 天、30 天和 180 天。
5. 优先查找带图片或视频、非回复的帖子；不限语言和国家。
6. 从 min_faves:100 开始；结果不足则降低到 20，太多则提高到 500。
7. 收集最多 30 条去重后的帖子。

每条记录：
- 原帖 URL
- 作者
- 发布时间
- 原始语言与原帖正文
- 原始 Prompt、翻译 Prompt、AI 重构 Prompt及各自状态
- Likes、Reposts、Replies、Views、Bookmarks、Quotes/Shares
- 互动数据采集时间
- 模型和版本
- 使用场景
- Prompt 类型
- 按原帖顺序的视频或图片、媒体数量和主封面
- 为什么走红
- 与 BO 的适配程度
- 对应的 SEO 关键词
- 推荐做成工具页、模板页、Prompt 详情页还是合集页

规则：
- 不使用 `lang:` 限制；首轮全球宽搜后，再用发现的本地原生术语扩展查询。
- 永远保留原文；翻译只作为独立字段，不覆盖作者原文。
- 删除转发、搬运、重复媒体和翻译副本。
- 优先保留原创作者。
- 不要直接下载或重新发布第三方媒体。
- 作者明确允许复用 Prompt 时才能完整收录；否则只保存链接、摘要和可复用变量。
- 标明数据抓取日期，因为互动数字会继续变化。
- 先展示结果，不要发布页面。
```

### Prompt E：为 Ancher 搜索 X 上的 Workflow 和模板

```text
请用 Computer Use 操作已登录的 X，为 Ancher 寻找高质量的 Workflow、模板和真实使用案例。

产品：
https://ancher.ai/

Semrush 词群：
- ai knowledge management software
- second brain app
- research brief template
- ai knowledge base
- personal knowledge management software

不要把这些 SEO 关键词原样重复搜索。请把它们翻译成 X 创作者会使用的表达，例如：
- second brain setup
- knowledge management workflow
- research system
- research brief template
- personal knowledge base
- MCP knowledge base demo
- Readwise / Raindrop / Obsidian workflow or migration

要求：
1. 为每个词群生成 5–10 条 X 查询式。
2. 分别搜索最近 7 天、30 天和 180 天。
3. 不限制语言和国家；先全球宽搜，再根据发现的原生术语补充多语言查询。
4. 从 min_faves:20 或 30 开始，根据语种、社区规模和结果数量调整。
5. 优先保留有截图、视频、步骤、模板或实际交付物的原创帖子。
6. 收集 URL、作者、发布时间、原始语言、原文、翻译状态、互动快照、Workflow 摘要、使用工具和适合人群。
7. 判断它适合做成 Ancher 的 Workflow 页、模板页、教程、对比页还是资源合集。
8. 删除搬运、重复、缺少来源和只讲概念没有步骤的内容；翻译转载并回原创帖，不重复计数。
9. 不下载或重新发布第三方媒体；保留原帖链接和归属信息。
10. 先展示结果，不发布内容。
```

### Prompt F：口语化简版

```text
帮我把 BO 的 image to video 关键词翻译成适合 X 的搜索方式，分别找最近 7 天、30 天和半年的高赞视频 Prompt。去掉搬运和重复内容，告诉我哪些适合做 Prompt 详情页，哪些可以组成模板合集，哪些只是一时热点。
```

```text
帮我看看 X 上最近有哪些高赞的 second brain、knowledge management 和 research workflow。不要只搜精确关键词，找出真正带步骤、模板或 Demo 的原创帖子，并告诉我哪些适合 Ancher 做成 Workflow 页或模板页。
```

## 关联研究

- [AI model, X prompt, and production taxonomy survey](../research/survey-ai-models-prompt-taxonomy.md)
- [YouMind Prompt Library reference-site survey](./survey-youmind-prompt-library.md)
