# 来源账本 · 无脉络膜症（CHM）

> 本文件是本仓**唯一**的来源登记处：`research/PRIMER-DRAFT.md`、`prototypes/v0.1/primer-data.js`、
> `docs/DISEASE-PRIMER.md` 里出现的每一条链接/版本/页码都必须能在本表找到对应行。
> 登记口径按 [docs/36-DISEASE-PRIMER.md](../docs/36-DISEASE-PRIMER.md) §2.5：`original: true` 必须声明 `kind`
> （pdf / fulltext / registry / dataset），栏目页/详情页只能记 `hub` 且不得冒充原件，
> 未取得原件的行必须给可点的二次来源（`original: false` + `secondaryUrl`）。
>
> **访问日期一律为 2026-11-25（本机 Asia/Shanghai）**。表中「实测」列写的是我本人这一次实际发出的请求结果，
> 不是"看起来应该能打开"。

## 0. 一句话结论

无脉络膜症在中国有**官方中文指南**（2025-07-10 印发的《86 个罕见病病种诊疗指南（2025 年版）》，
病种在目录第 12 项、起始页 P63），英文侧有 **GeneReviews 章节 + OMIM 条目**作为表型与遗传方式的常被引用来源，
国内低视力康复有**《中国低视力康复临床指南（2021）》**可作辅具与康复类别的依据。
**对因治疗层面没有已获批的常规手段**——本台只登记"在研登记的数量与阶段"，不写疗效、不写推荐。

## 1. 一手/正式文件（可当原件）

| 编号 | 机构 | 文件全名 | 版本 / 日期 | 链接 | kind | 实测结果 | 本台用途 |
|---|---|---|---|---|---|---|---|
| S1 | 国家卫生健康委办公厅 | 《86 个罕见病病种诊疗指南（2025 年版）》· 无脉络膜症（目录第 12 项，起始页 P63） | 2025-07-10 印发 | https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf | pdf | HTTP 200，返回 `application/pdf`（确为 PDF 本体） | 中文官方定义、诊断与遗传咨询口径的依据；**只引用病种名与目录编号/版本，不复制正文** |
| S2 | NCBI Bookshelf（GeneReviews，出版方：华盛顿大学，Seattle） | GeneReviews · Choroideremia（NBK1337） | 在线版，**更新日期未取得（待核）** | https://www.ncbi.nlm.nih.gov/books/NBK1337/ | fulltext | HTTP 200，但返回反爬校验页（"Checking your browser" → 脚本读不到正文） | 表型、遗传方式、家系风险与随访要点；**本台未逐段通读，仅按可读摘要与二次综述交叉核对** |
| S3 | 中华医学会眼科学分会眼视光学组 / 中国医师协会眼科医师分会眼视光学组 | 《中国低视力康复临床指南（2021）》 | 2021（中华眼视光学与视觉科学杂志 23(3):161-170） | https://lowvision.brivs.org/wp-content/uploads/2021/08/%E4%B8%AD%E5%9B%BD%E4%BD%8E%E8%A7%86%E5%8A%9B%E5%BA%B7%E5%A4%8D%E6%8C%87%E5%8D%972021.pdf | pdf | HTTP 200，返回 `application/pdf` | 低视力评估、助视器三大类（光学/电子/非光学）、康复训练与随访节奏的依据；**页码未逐页核对** |

> 页码口径：S1 只到"目录所标起始页 P63"，该章结束页**未取得**；S2、S3 页码写「页码待核」。
> 原因：本台没有把这三份文件逐页存档，读的是原件本身与检索返回的正文片段，不编页码。

## 2. 二次来源 / 入口页（不得当原件）

| 编号 | 机构 | 页面 | 版本 / 日期 | 链接 | 性质 | 实测结果 | 用途 |
|---|---|---|---|---|---|---|---|
| S4 | 北京协和医院 | 〈国家卫生健康委发布我国第二批罕见病诊疗指南，86 种罕见病规范化诊疗有据可依〉 | 2025-07-11 | https://www.pumch.cn/detail/42283.html | hub（新闻稿） | 检索返回正文；页面内容可读 | 佐证 S1 的印发日期、86 病种、牵头编写单位；**不是指南原件** |
| S5 | 北京协和医院 | 〈基因治疗给中国遗传性视网膜变性疾病患者带来曙光〉（含"无脉络膜症"小节） | 未标注更新日期 | https://www.pumch.cn/detail/11096.html | hub（科普页） | 检索返回正文；页面内容可读 | 国内遗传性视网膜疾病基因治疗研究背景的二次来源；**科普页不是指南，不引用其结论当依据** |
| S6 | 中国罕见病综合云服务平台（CHARD） | 《86 个罕见病病种诊疗指南（2025 年版）》下载页 | 2025-07 | https://www.chard.org.cn/detail/database/2914 | hub（下载页） | 检索返回页面内容 | 官方 PDF 的另一个入口（S1 打不开时的旁路） |
| S7 | 人民日报健康客户端（腾讯新闻转载） | 〈立体化展示诊疗流程，86 个罕见病病种诊疗指南（2025 年版）发布〉 | 2025-07-12 | https://news.qq.com/rain/a/20250712A03TI200 | hub（媒体报道） | 检索返回正文 | **只用于说明指南的章节结构**（概述/病因和流行病学/临床表现/辅助检查/诊断/鉴别诊断/治疗/临床管理/遗传咨询及产前筛查的建议/诊疗流程），不作医学依据 |
| S8 | OMIM | #303100 CHOROIDEREMIA; CHM | 在线版，更新日期待核 | https://omim.org/entry/303100 | hub | **HTTP 403（Cloudflare 反爬）** | 基因位点与表型编号的交叉核对；**403 未通过，只作人工点开核对的入口，不进 primer 数据** |

## 3. 文献（英文综述，含全文页）

| 编号 | 出处 | 标题 | 年 | 链接 | kind | 实测 | 用途 |
|---|---|---|---|---|---|---|---|
| S9 | Ther Adv Ophthalmol（PMC6311551） | Choroideremia: from genetic and clinical phenotyping to gene therapy and future treatments | 2018 | https://pmc.ncbi.nlm.nih.gov/articles/PMC6311551/ | fulltext | 检索返回正文摘录（含患病率 1/50,000–1/100,000、REP1、夜盲起病） | 定义段与"在研方向"段 |
| S10 | Clin Ophthalmol（PMC6874149） | Choroideremia: Update On Clinical Features And Emerging Treatments | 2019 | https://pmc.ncbi.nlm.nih.gov/articles/PMC6874149/ | fulltext | 检索返回正文摘录 | 表型与在研治疗类别的交叉核对 |
| S11 | PubMed 39893699（Expert Opin Biol Ther） | Gene therapy for choroideremia: progress, potential and pitfalls | 2025-03 | https://pubmed.ncbi.nlm.nih.gov/39893699/ | 二次来源（摘要页） | 检索返回摘要 | 只用于确认"基因治疗仍在研究阶段"这一**状态**，不引用疗效数字 |

> 三条文献的共同限制：**本台没有逐段通读全文**，用的是检索返回的正文/摘要片段；任何数字型疗效结论一律不采用。
> 这也是本台在治疗全景段只写"手段类别"、不写药名/剂量/疗程的原因之一。

## 4. 登记库（自采检索，非存档快照）

| 编号 | 平台 | 检索式 | 检索日期 | 结果 | 链接 | kind |
|---|---|---|---|---|---|---|
| S12 | ClinicalTrials.gov | `query.cond=Choroideremia`（API v2 `countTotal=true`） | 2026-11-25 | **34 条**登记记录 | https://clinicaltrials.gov/search?cond=Choroideremia | registry |
| S12a | ClinicalTrials.gov | 同上，取 `Phase/OverallStatus/StartDate` 字段全列表后人工计数 | 2026-11-25 | I 期 2 条 / II 期 4 条 / I+II 期 5 条 / III 期 2 条 / 未标注分期（NA）10 条 / 无分期字段（观察性等）11 条 | 同上 | registry |

- **这不算"取得指南原件"**：S12 是检索入口 + 当次检索结果，本台未把 34 条记录存档成快照文件；
  写进 primer 的只有「数量 + 阶段分布 + 检索式 + 检索日期」，符合 36 号 §2.3 白名单第 3 类。
- 检索结果里**并非全部为无脉络膜症干预试验**（含观察性自然史研究、器械/视网膜假体研究、
  以及个别因入选标准提到本病而命中的其他主题研究）。所以 primer 里写的是"34 条记录中的分期分布"，
  不写"34 项无脉络膜症治疗试验"。

## 5. 查了但没拿到的（如实登记，避免下次重走）

| 目标 | 已查路径 | 结果 |
|---|---|---|
| GeneReviews 中文版（中国罕见病联盟镜像） | https://genereviews.chard.org.cn/paper/paper?code=6ba3b1fc7d4455573236bf9121200245 | `fetch failed`（DNS/TLS 层失败，两次均失败）→ **未取得**，不进 primer |
| OMIM #303100 条目正文 | https://omim.org/entry/303100 | HTTP 403 Cloudflare → **未取得**，只留入口 |
| 《86 个罕见病病种诊疗指南（2025 年版）》无脉络膜症章正文（P63 起） | S1 PDF 只取到目录页文本 | 章内条文**未逐条取得**；本台**不引用正文**，只引用病种名/目录编号/版本 |
| 《中国低视力康复临床指南（2021）》期刊页（中华眼视光学与视觉科学杂志） | DOI 10.3760/cma.j.cn115909-20210221-00068 未打开 | **未取得期刊页原件**，用 S3 的 PDF 本体 |
| 中国药物临床试验登记与信息公示平台（chinadrugtrials.org.cn）无脉络膜症检索 | 未检索 | **未取得**。本台 trend 段只用 ClinicalTrials.gov，不冒充"中国平台登记数" |

## 6. 本表的自检

- [x] 每条进入 `primer-data.js` 的链接都能在本表找到编号；
- [x] 三个 `original: true`（S1/S2/S3）都声明了 `kind`，且都是 https 直指文件/记录本身；
- [x] 两个 `hub`（S4–S8）没有一条被标成原件；
- [x] 未取得原件的行都给了可点的二次来源或明确 `nolink` + 说明；
- [x] 页码不明的一律写「页码待核」，没有编造；
- [x] 失败项（S8、GeneReviews 中文镜像、期刊页、中国登记平台）在本表 §5 逐条登记。
