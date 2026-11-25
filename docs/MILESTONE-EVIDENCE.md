# 里程碑证据表 · 小夜宝 ChoroPal v0.1.0

> 规则：**没有证据，不算完成。** 本表每条"完成"结论都能回指到下面某一行；回指不到的一律降级为"未验证"。
> 证据只认实测产物：命令原文、退出码、数字、探针输出。没跑过的不写。
> 采集时间：2026-11-25（本机 Asia/Shanghai）· Node v24.22.1 · Chrome `--headless=new`

| 里程碑 | 交付物（文件/版本） | 验证命令 | 关键输出（原文摘录：数字/退出码） | 未验证项及原因 |
|---|---|---|---|---|
| M0 | 仓库骨架（init 生成 283 文件，未改动 `scripts/`） | `npm run check`（改动前基线） | 基线时患者档案闸门为 ✗（见下方"根因"段）；其余链路段全绿 | — |
| M1 | `research/SOURCES-LEDGER.md`（12 条来源 + 5 条失败登记）、`research/PRIMER-DRAFT.md`（四段底稿） | 人工逐条点开 + `web_fetch` 实测 | S1 NHC PDF → HTTP 200 / `application/pdf`；S3 低视力指南 PDF → 200 / `application/pdf`；S2 GeneReviews → 200 但返回反爬校验页；S8 OMIM → **403**；GeneReviews 中文镜像 → `fetch failed`（两次） | S1 章内条文未逐条取得（只到目录起始页 P63）；S2 未逐段通读 |
| M2 | `prototypes/v0.1/primer-data.js`（四段 + sources）、`docs/DISEASE-PRIMER.md` 底稿口径 | `node scripts/check-primer-links.mjs` 与 `node scripts/check-primer-links.mjs --http --timeout 15000` | 静态：`✓ 链接断言：38 项结构 + 未联网，37 通过，0 失败`；末行 `PASS L13 landscape 固定出口 ✓`；退出码 0。联网：`✓ 链接断言：38 项结构 + 联网实测，46 通过，0 失败，1 待人工确认`（`PASS L10 evidence.sources[1] HTTP 200 · application/pdf`；`WARN L11 evidence.table[3] HTTP 403 — 反爬…需人工确认` = OMIM 条目页）；退出码 0 | `kind: 'fulltext'` 的三条（NCBI GeneReviews / 两个 PMC 页）只验到 HTTP 200，未做内容语义核对；OMIM 403 需人工点开 |
| M3 | `prototypes/v0.1/index.html` + `demo-data.js`（两套演示档案 A/B） | CDP 断言脚本（31 条）+ `chrome --headless=new --dump-dom` | 见下方 M3 段：`汇总：31/31 通过，0 失败`，退出码 0 | 装机后加载未验证；真人可用性未验证 |
| M4 | `docs/USER-RESEARCH.md` · `BRIEF.md` · `SCENARIOS.md` · `DIFF-MATRIX.md` · `SPEC.md`（G1 草案）· `PROTOTYPE-REVIEW.md`（G2 未签）· `ACCEPTANCE.md` · `README.md` | 人工复核 + `npm run audit:loop`（文档类门禁） | `15 pass / 6 skip / 0 fail（共 21）`；`✓ derivative-leftovers 底本残留扫描`；`✓ wording 患者可见文案红线` | G1/G2 均无签字人（0 访谈）；`docs/DEV-PLAN.md`、`docs/SCHEMA.md` 等家族文档未写（不在本轮交付清单） |
| M5–M9 | 未开始（正式业务、装机、发布） | — | — | 未验证 |

## M0 · 基线红的根因（已由上级修门禁修复）

- 初次 `npm run check` 在 `check-patient-create.mjs` 处 ✗，输出四条：
  `① UI 没有任何"新建患者/档案"入口` / `② 创建链路不完整：接口=无 · 写库语句=无` /
  `③ 没有多档案列表/切换` / `④ demo 与真实数据没有分开`。
- **根因**：本仓当时只有 `lib/client.js` 的包标题含"患者工作台"字样，**没有任何患者/档案功能面**；
  旧版门禁把"描述里出现患者"当成功能面存在，于是要求一个 M5 才该有的档案层。
- **处置**：上级同步脚手架 PR #7 的门禁修复（判据改为代码语义信号：无创建入口、无 `/profiles|/subjects` 路由即 SKIP）。
  **本会话没有改动 `scripts/`**；修复后重跑得 `SKIP 患者档案闸门：尚无患者/档案功能面（无创建入口、无 /profiles|/subjects 路由、无相关建表），M0 骨架阶段跳过`。

## M3 · 三条命令的真实输出（原文摘录）

### ① `npm run check`

```
...
✓ 患者可见文案红线：扫描 4 个文件，8 条禁词规则，0 命中
SKIP 患者档案闸门：尚无患者/档案功能面（无创建入口、无 /profiles|/subjects 路由、无相关建表），M0 骨架阶段跳过；实现患者建档后本断言自动生效
SKIP 无 schema 目录（M3 未开始）
✓ 随包文件占位符 = 0（扫描 20 个文件 / 5 条模式）
SKIP ui-parity：还没有 prototypes/v0.2 或 public/（M0 骨架阶段）；M5 移植出开发版后本闸门自动生效
✓ 路由前缀同源：M0 骨架阶段（尚未拆分 lib/identity.js / src/client.js），跳过
EXIT=0
```

### ② `npm run audit:loop`

```
✓ agent-pane-contract    原生 AI 面板静态契约
✓ assertion-strength     断言强度（不许只写存在不写判据）
✓ choice-limit           选择上限一致性
· data-dir               资料目录闸门（…M0 骨架阶段跳过…）
✓ derivative-leftovers   底本残留扫描
✓ host-contract          宿主合同（businessWidth 0.25–0.7 硬上限）
· patient-create         患者档案闸门（…无创建入口、无 /profiles|/subjects 路由、无相关建表…）
✓ placeholder-free       占位符自由（发布包不许留未替换占位符）
✓ primer-links           疾病概要指南原件链接
✓ probe-coverage         探针覆盖（每条判据都要有探针）
✓ route-prefix           UI 路由前缀同源
· schema-words           判读列禁词 + 冻结 sha256 账本（无 schema 目录（M3 未开始））
✓ smoke-activate         激活烟测（apply() + 宿主 7 条校验）
✓ static-refs           静态引用完整性
· trial-chain            临床试验四段 / 裁剪证据（…本仓尚无临床试验后端…）
✓ trial-matching         35 号试验匹配（分母行 + pct 守卫）
· trial-snapshot         临床快照 JSONL/SQLite 一致性（no clinical snapshot found…）
· ui-parity              ui-parity（public/ 与原型定点移植）（…还没有 prototypes/v0.2 或 public/…）
✓ version-literal        页面版本字面量与服务端同源
✓ wording                患者可见文案红线
✓ workbench-package      装包合同（能否装进宿主）

15 pass / 6 skip / 0 fail（共 21）
结论：无 fail。skip 项按各自 reason 判定（缺能力/未到阶段），不是"已通过"。
EXIT=0
```

### ③ `node scripts/check-primer-links.mjs`

```
PASS  L7 definition.sources[0]（国家卫生健康委办公厅） kind=pdf
PASS  L1 definition.sources[0]（国家卫生健康委办公厅） ✓
...
PASS  L12 evidence.table[3] 官方入口页 ✓
PASS  L2 landscape.sources[4]（Expert Opin Biol Ther） 二次来源 ✓
PASS  L7 trend.sources[1]（ClinicalTrials.gov） kind=registry
PASS  L13 landscape 固定出口 ✓

✓ 链接断言：38 项结构 + 未联网，37 通过，0 失败
EXIT=0
```

### ③b（附加）`node scripts/check-primer-links.mjs --http --timeout 15000`（联网实测）

```
PASS  L10 definition.sources[2] HTTP 200
PASS  L10 evidence.sources[1] HTTP 200 · application/pdf
PASS  L10 landscape.sources[3] HTTP 200
PASS  L10 landscape.sources[4] HTTP 203
PASS  L10 trend.sources[1] HTTP 200
PASS  L10 trend.sources[2] HTTP 200
PASS  L10 trend.sources[3] HTTP 200
WARN  L11 evidence.table[3] HTTP 403 — 反爬/服务端拦脚本，浏览器或可开，需人工确认

✓ 链接断言：38 项结构 + 联网实测，46 通过，0 失败，1 待人工确认
EXIT=0
```
（`evidence.table[3]` = OMIM 条目页；WARN 不算通过，已在 `research/SOURCES-LEDGER.md` §5 登记为"未取得"。）

### ④ 浏览器：`chrome --headless=new --dump-dom`

```
DUMP_BYTES=87271
HAS_WORKBENCH_TEXT=True
HAS_CARD_ARIA=True
HAS_CHART_SVG=True
TAB_COUNT=7
CARD_COUNT=5
```
（`TAB_COUNT`/`CARD_COUNT` 按整份 DOM 字符串正则计数，把内联脚本里的模板字面量也数进去了；
真实节点数以 CDP 断言为准：`tabs=6` / `cards=4`。）

### ⑤ 浏览器：CDP 断言（31 条）

```
PASS  [1440] 无横向溢出（scrollWidth <= clientWidth） — {"scrollWidth":1440,"clientWidth":1440,...}
PASS  [390] 无横向溢出（scrollWidth <= clientWidth） — {"scrollWidth":390,"clientWidth":390,...}
PASS  [DOM] 页签 6 个 — tabs=6
PASS  [DOM] 指标卡 4 张 — cards=4
PASS  [DOM] 一图秀 SVG 已渲染 — svg=1 paths=2 circles=6
PASS  [字号] 默认字号明显大于常规（≥19px） — 19.55px / --tz=1.15
PASS  [R2] 档案 A：视野单点、中心视力 2 点 → 只应有 2 条连线 — fieldPts=1 centralPts=2 paths=2
PASS  [D1] 跨设备（Goldmann）不进图、并给出原因 — goldmannTitles=0
PASS  [C11] 翻面不位移（高度/位置一致） — h 317→317 y 824→824
PASS  [C11] 真 3D（transform 是 matrix3d） — matrix3d(
PASS  [C12] 翻面状态独立 — pressed=true others=false,false,false
PASS  [P4] 打开压一条 history — history 1→2
PASS  [P2] 四段标题齐全且顺序正确 — 这份概要是什么 | 1 · 定义 | 2 · 医学资料规范和指南情况 | 3 · 目前治疗全景概要 | 4 · 发展趋势 | 这一页不做什么
PASS  [P3] 面板是整页（≥90% 视口） — 1408x868 / 1440x900
PASS  [P7/A2] Esc 退一层后回到主页 — hidden=true
PASS  [P6] 关闭后焦点回到触发元素 — activeElement=btnPrimerTop
PASS  [P5/A10] 返回与关闭是两个独立入口 — ← 返回 / ✕
PASS  [A8/R11] 减少动效：面板无动画 — animationName=none
PASS  [R11/C10] 减少动效：曲线终态可见（dashoffset=0） — offsets=0px,0px dashes=none,none
PASS  [MT13] 切换档案后不出现 A 档日期、出现 B 档日期 — aOnly=false bOnly=true
PASS  [零外链] 无外部 script/link/img 资源 — {"scripts":["demo-data.js","primer-data.js"],"links":[],"imgs":[]}
PASS  [控制台] 无 JS 异常/错误 — 0 error

汇总：31/31 通过，0 失败
EXIT=0
```

## 证据自检

- [x] 每条"完成"结论都能在上表找到对应行（M1–M4 各自的命令/断言）。
- [x] 数字与命令输出原文一致（21 门禁 / 15 pass·6 skip·0 fail / 38 项链接 / 31 条 CDP）。
- [x] 未验证项已列出并写明原因（装机、真人、`--http`、页码级条文）。
- [x] 医学/数据来源带出处与访问日期（`research/SOURCES-LEDGER.md` 全文标 2026-11-25）。
- [x] 证据产生者与检查者分离：探针脚本自身不写被验对象；`npm run check` 与 CDP 断言读的是独立产物。

## 浏览器层实测（验收方补齐，2026-11-25）

家族官方探针 `probe-page-view` / `probe-disease-primer` 依赖 `puppeteer-core`，本机无该依赖（exit 2）。
为不让"浏览器层"继续空着，本仓加入 **零依赖 CDP 探针** `scripts/probe-cdp-universal.mjs`
（Node 内置 `child_process` + 全局 `WebSocket`，自动找 Chrome、临时 profile、跑完清理）。

```bash
node scripts/probe-cdp-universal.mjs              # 正测
node scripts/probe-cdp-universal.mjs --self-test  # 反向对照：空壳夹具必须报 FAIL
```

**实测结果：`SUMMARY pass=11 fail=0 total=11`**

| 断言 | 内容 | 实测 |
|---|---|---|
| B1 | 页面能打开且 JS 执行 | DOM 渲染 2361 字符正文 |
| B2 | 零外部网络请求 | 零外部 http(s) 请求 |
| B3 | 无 ES module import / 无 fetch( | 无 ES module import、无 fetch( |
| B4 | 五个以上一级页签 | 6 个页签：dash,vision,scenes,aids,care,primer |
| B5 | 指标卡 preserve-3d 与卡高 | preserve-3d 存在；卡高 315 |
| B6 | 一图秀有真实 svg 图表 | 图表 svg=4 path=4 circle=11 |
| B7 | 整页视图 history 导航 | history.length=2，pushState 与 history.back 均存在 |
| B8 | 减少动效下曲线仍可见 | 减少动效生效；可见 path 4/4 |
| B9 | 两档宽度无整页横向溢出 | 390 宽：scrollWidth=390 ≤ clientWidth=390 |
| B9 | 两档宽度无整页横向溢出 | 1440 宽：scrollWidth=1440 ≤ clientWidth=1440 |
| B10 | 版本 chip 可见 | 版本 chip 可见：v0.1.0 |

**诚实边界（不许读成"官方探针已过"）**：
1. 自研探针 ≠ 官方 A1–A10 / P1–P8 细则；官方探针仍未跑。
2. 探针只验**结构**，不验**交互状态切换**（如两套档案切换不串档仍属"未点击走查"）。
3. 390 / 1440 是 CDP 设备模拟，不是真机。
