/* 无脉络膜症（Choroideremia，CHM · 小脉络宝 ChmPal · 罕见病 R3 #12）规范化数据模型（schema.sql / 0001_initial）
 *
 * 家族四条契约：
 *   1. 看法恒不为结论（viewpoints 只是本人与家属随访视角记录，无 is_conclusion 列）；
 *   2. 显式 null ≠ 0：未知日期、缺失测量值一律 NULL，不用空串或 0 冒充；
 *   3. 更正只新增版本，不覆盖（事实表带 ver 与 superseded_by，历史行保留）；
 *   4. 事实四层不合并（原始文件 / 导入候选 / 核对事实 / 指标观测分表存放）。
 *
 * 无脉络膜症（CHM）数据层红线（0 主观判断列）：
 *   A. 全库不设任何主观判断类、综合评分推算类或入选资格类列名；
 *   B. CHM（Xq21.2 / REP1）基因检测位点、X 连锁家系携带者验证及眼底表现仅原话照录，工作台绝不推算；
 *   C. 9 大分组 24 项核心指标（含 NYCTALOPIA_MOBILITY_GRADE / VISUAL_FIELD_RING_GRADE / LOW_VISION_AID_DEPENDENCE_GRADE 离散散点）仅存客观测量值、设备可比组与报告自带参考区间；
 *   D. 临床研究粗筛仅存核对项数（matched_count / checked_count / unknown_count），pct 读时计算；
 *   E. 私密记录三出口隔离：所有含隐私敏感风险的表均设 is_private（feelings_logs 缺省为 1），
 *      读模型看板摘要 / 复诊导出 / AI 上下文三出口共用同一 filterPublicRecords() 强制排除 is_private=1。
 */

PRAGMA foreign_keys = ON;

/* ---------- 一、档案与页面目录（4） ---------- */

CREATE TABLE IF NOT EXISTS subjects (
  profile_key   TEXT PRIMARY KEY,
  name          TEXT NOT NULL,
  age_years     INTEGER,
  meta          TEXT,            -- 侧栏第二行（如 32岁 · 男 · CHM 外显子6无义变异 · 早期夜盲为主 / 53岁 · 男 · CHM 剪接位点变异 · 中后期低视力辅具）
  headline      TEXT,            -- 看板顶部客观事实摘要
  anchor_date   TEXT,            -- CHM 确诊或基线眼科随访锚点（YYYY-MM-DD，无则 NULL）
  anchor_label  TEXT,            -- 如「基因确诊随访起点」「低视力康复随访起点」
  action_plan   TEXT,            -- 医生随访与安全出行提示【原话照录】，界面不生成；无则 NULL
  dash_keys     TEXT,            -- JSON 数组：看板快捷卡键序
  created_on    TEXT,
  is_demo       INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS section_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  key         TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, key)
);

CREATE TABLE IF NOT EXISTS metric_defs (
  key           TEXT PRIMARY KEY,
  title         TEXT NOT NULL,
  category      TEXT NOT NULL,   -- 9大随访分组 key
  unit          TEXT NOT NULL,
  decimals      INTEGER NOT NULL DEFAULT 1,
  chart_mode    TEXT NOT NULL DEFAULT 'curve', -- curve（连续曲线） / dots（离散散点，不连折线）
  change_mode   TEXT NOT NULL DEFAULT 'pct',   -- pct / abs
  color         TEXT NOT NULL,
  ctcae_term    TEXT,            -- 关联 NHC 2025（目录第12项）/ GeneReviews NBK1337 / 低视力康复指南条目，无则 NULL
  note          TEXT,
  ord           INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS metric_group_titles (
  profile_key TEXT NOT NULL REFERENCES subjects(profile_key),
  category    TEXT NOT NULL,
  title       TEXT NOT NULL,
  ord         INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (profile_key, category)
);

/* ---------- 二、核心眼科测量与随访指标（1） ---------- */

CREATE TABLE IF NOT EXISTS lab_results (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  metric_key    TEXT NOT NULL REFERENCES metric_defs(key),
  measured_on   TEXT,            -- YYYY-MM-DD，未知则 NULL
  care_phase    TEXT,            -- 确诊基线 / 年度眼科复查 / 低视力门诊复评 / 专项影像随访 / 日常场景自记
  value         REAL,            -- 数值型测量值
  value_text    TEXT,            -- 补充文本
  unit          TEXT,
  ref_low       REAL,            -- 报告自带参考下限
  ref_high      REAL,            -- 报告自带参考上限
  method        TEXT,            -- ETDRS 4m灯箱 / Humphrey 30-2 SITA-Fast / Goldmann III4e / Spectralis OCT / FAF / 患者自述场景
  org           TEXT,            -- 检查机构或「患者自记」
  report_id     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  note          TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 三、无脉络膜症（CHM）专属临床实体（7） ---------- */

/* 1. CHM / REP1 基因检测档案与 X 连锁家系携带者原话照录 */
CREATE TABLE IF NOT EXISTS chm_genetic_profiles (
  id                      INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key             TEXT NOT NULL REFERENCES subjects(profile_key),
  specimen_date           TEXT,            -- 基因检测或确诊报告日期
  gene_symbol_text        TEXT NOT NULL,   -- CHM (Xq21.2 / REP1) 报告原文
  variant_verbatim_text   TEXT NOT NULL,   -- 变异位点、外显子与蛋白截短/剪接报告原文（工作台绝不重分类）
  inheritance_origin_text TEXT,            -- X 连锁隐性遗传来源与家系验证原文
  fundus_baseline_text    TEXT,            -- 眼底脉络膜与视网膜色素上皮萎缩范围病历原话照录
  family_carrier_summary  TEXT,            -- 家系中女性携带者（母亲/姐妹/女儿）与男性亲属情况原话
  counseling_proxy_text   TEXT,            -- 遗传咨询门诊记录原话与本人/家属关注点
  report_org              TEXT,
  report_ref              TEXT,
  is_private              INTEGER NOT NULL DEFAULT 0,
  ver                     INTEGER NOT NULL DEFAULT 1,
  superseded_by           INTEGER,
  created_on              TEXT
);

/* 2. 低视力康复、辅具适配、伴随眼部处理与在研随访历程（同步一图秀泳道） */
CREATE TABLE IF NOT EXISTS rehab_intervention_logs (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  course_kind         TEXT NOT NULL,     -- low_vision_aid_fitting / orientation_mobility_training / lighting_filter_adapt / anterior_cataract_care / macular_complication_care / genetic_counseling / other
  title               TEXT NOT NULL,     -- 简短标签（用于一图秀泳道）
  regimen_text        TEXT,              -- 照病历/康复处方抄录的适配与随访原话（不给手术指征、不推荐具体产品）
  start_date          TEXT NOT NULL,
  end_date            TEXT,              -- NULL 表示持续执行/在用中
  adherence_pct       REAL,              -- 日常使用/训练频次完成率自述（%）
  reading_speed_cpm   REAL,              -- 适配后实测连续阅读速度（字/分）
  lighting_env_note   TEXT,              -- 照明、遮光滤光与对比度适配备注原话
  status_text         TEXT,              -- 在用中 / 已完成 / 复评观察中
  org                 TEXT,
  note                TEXT,
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER,
  created_on          TEXT
);

/* 3. 夜盲与暗适应日常场景台账（表达面与同期视野/中心视力并置，零因果推断） */
CREATE TABLE IF NOT EXISTS nyctalopia_scene_logs (
  id                         INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                TEXT NOT NULL REFERENCES subjects(profile_key),
  observed_on                TEXT NOT NULL,
  scene_kind                 TEXT NOT NULL,   -- night_travel / indoor_dim / unfamiliar_place
  outcome_label              TEXT NOT NULL,   -- 可以应付 / 吃力 / 放弃原计划
  nyctalopia_mobility_grade  INTEGER,         -- 夜间行动与暗适应困难场景分级（0–3 离散节点）
  dark_adapt_minutes         REAL,            -- 进入暗处后可辨轮廓适应时长估计（分钟）
  company_mode               TEXT,            -- 独自 / 家人陪同
  aids_used_text             TEXT,            -- 当次使用辅具（头灯/手电/盲杖/便携电子助视器）
  vf_md_paired_db            REAL,            -- 同期并置视野平均偏差 MD（dB，仅并列展示不写因果）
  bcva_paired_logmar         REAL,            -- 同期并置中心视力（logMAR，仅并列展示不写因果）
  scene_detail_note          TEXT,            -- 场景经过与照明/台阶/障碍物客观描述原话
  recorder_org               TEXT,
  note                       TEXT,
  is_private                 INTEGER NOT NULL DEFAULT 0,
  ver                        INTEGER NOT NULL DEFAULT 1,
  superseded_by              INTEGER,
  created_on                 TEXT
);

/* 4. 视野检查独立轨道（严格区分设备与程序可比组：Humphrey / Goldmann / 微视野） */
CREATE TABLE IF NOT EXISTS visual_field_exams (
  id                       INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key              TEXT NOT NULL REFERENCES subjects(profile_key),
  examined_on              TEXT NOT NULL,
  device_group             TEXT NOT NULL,   -- HVF-30-2-SITA-Fast / HVF-10-2 / GOLDMANN-III4e / MAIA-Microperimetry
  md_od_db                 REAL,            -- 右眼视野平均偏差 MD（dB）
  md_os_db                 REAL,            -- 左眼视野平均偏差 MD（dB）
  goldmann_area_pct        REAL,            -- Goldmann III4e 剩余视野面积比例（%）
  visual_field_ring_grade  INTEGER,         -- 周边视野缩窄/管状视野范围观察分级（0–3 离散节点）
  reliability_note         TEXT,            -- 固视丢失/假阳性/假阴性报告原话与跨设备不可比说明
  next_due_note            TEXT,            -- 下次视野复查安排原话
  org                      TEXT,
  note                     TEXT,
  is_private               INTEGER NOT NULL DEFAULT 0,
  ver                      INTEGER NOT NULL DEFAULT 1,
  superseded_by            INTEGER
);

/* 5. 黄斑 OCT、眼底自发荧光（FAF）与视网膜电图（ERG）多模态影像独立轨道 */
CREATE TABLE IF NOT EXISTS retinal_imaging_screens (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key        TEXT NOT NULL REFERENCES subjects(profile_key),
  screened_on        TEXT NOT NULL,
  modality_track     TEXT NOT NULL,   -- oct / faf / erg
  oct_cmt_od_um      REAL,            -- 右眼黄斑中心凹厚度 CMT（μm）
  oct_cmt_os_um      REAL,            -- 左眼黄斑中心凹厚度 CMT（μm）
  oct_ez_width_od_um REAL,            -- 右眼椭圆体带 EZ 残存宽度（μm）
  faf_area_od_mm2    REAL,            -- 右眼 FAF 残存自发荧光面积（mm²）
  faf_area_os_mm2    REAL,            -- 左眼 FAF 残存自发荧光面积（mm²）
  oct_cme_note       TEXT,            -- OCT 黄斑结构与是否伴囊样水肿/外层视网膜小管报告原话
  faf_erg_note       TEXT,            -- FAF 残存 RPE 岛边界与 ERG 暗视/明视波形报告原话
  next_due_note      TEXT,
  org                TEXT,
  note               TEXT,
  is_private         INTEGER NOT NULL DEFAULT 0,
  ver                INTEGER NOT NULL DEFAULT 1,
  superseded_by      INTEGER
);

/* 6. 低视力辅具（光学 / 电子 / 非光学）与阅读方式自述台账 */
CREATE TABLE IF NOT EXISTS low_vision_aid_logs (
  id                               INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key                      TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on                        TEXT NOT NULL,
  aid_category                     TEXT NOT NULL,   -- optical / electronic / non_optical
  aid_name                         TEXT NOT NULL,   -- 如 台式电子助视器 / 便携电子助视器 / 滤光套镜 / 阅读裂口器 / 盲杖
  use_scene                        TEXT,            -- 使用场景（居家读长文 / 外出看门牌 / 强光防眩光 / 夜间定向行走）
  low_vision_aid_dependence_grade  INTEGER,         -- 低视力辅具与定向行走依赖观察分级（0–3 离散节点）
  reading_mode_note                TEXT,            -- 当前阅读方式与放大倍率/听书搭配自述
  effect_self_note                 TEXT,            -- 本人自述使用感受与局限（不作产品推荐）
  active_flag                      INTEGER NOT NULL DEFAULT 1,
  org                              TEXT,
  note                             TEXT,
  is_private                       INTEGER NOT NULL DEFAULT 0,
  ver                              INTEGER NOT NULL DEFAULT 1,
  superseded_by                    INTEGER
);

/* 7. X 连锁家系女性携带者与家族成员随访及遗传咨询台账 */
CREATE TABLE IF NOT EXISTS family_carrier_screens (
  id                     INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key            TEXT NOT NULL REFERENCES subjects(profile_key),
  logged_on              TEXT NOT NULL,
  relation_label         TEXT NOT NULL,   -- 母亲 / 妹妹 / 女儿 / 舅舅 / 表弟（仅称谓，不含真实姓名）
  carrier_test_status    TEXT NOT NULL,   -- 报告已明确携带 / 待安排检测 / 未检测 / 男性受累亲属
  fundus_symptom_note    TEXT,            -- 眼底色素改变或夜间视物自述原话
  counseling_topic_note  TEXT,            -- 生育前遗传咨询/产前或植入前检测需向门诊确认的问题原话
  org                    TEXT,
  note                   TEXT,
  is_private             INTEGER NOT NULL DEFAULT 0,
  ver                    INTEGER NOT NULL DEFAULT 1,
  superseded_by          INTEGER
);

/* ---------- 四、私密感受、复诊准备与临床研究（4） ---------- */

CREATE TABLE IF NOT EXISTS feelings_logs (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  kind          TEXT NOT NULL,   -- feel / mobility_anxiety / work_commute / family_counseling
  noted_on      TEXT NOT NULL,
  topic         TEXT,            -- 夜间独立出行压力 / 职场阅读大字沟通 / 家系遗传情绪
  body          TEXT NOT NULL,
  author        TEXT,            -- 本人 / 家属
  is_private    INTEGER NOT NULL DEFAULT 1,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS visit_prep_items (
  id                  INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key         TEXT NOT NULL REFERENCES subjects(profile_key),
  item_kind           TEXT NOT NULL, -- question / genetic_question / checklist
  content             TEXT NOT NULL,
  source_ref          TEXT,          -- 来源说明（如 视野设备差异 / 夜行场景记录 / 助视器复评 / 女儿遗传咨询）
  selected_for_export INTEGER NOT NULL DEFAULT 1,
  added_on            TEXT,
  answered_on         TEXT,          -- NULL = 待问
  is_private          INTEGER NOT NULL DEFAULT 0,
  ver                 INTEGER NOT NULL DEFAULT 1,
  superseded_by       INTEGER
);

CREATE TABLE IF NOT EXISTS trials_matches (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key       TEXT NOT NULL REFERENCES subjects(profile_key),
  nct_id            TEXT NOT NULL,
  record_id         TEXT NOT NULL,
  snapshot_date     TEXT NOT NULL,
  tier_label        TEXT NOT NULL, -- 字段都对得上 / 部分对得上 / 需补充信息 / 硬性条件不满足
  matched_count     INTEGER NOT NULL DEFAULT 0,
  checked_count     INTEGER NOT NULL DEFAULT 0,
  unknown_count     INTEGER NOT NULL DEFAULT 0,
  evidence_json     TEXT,
  status_note       TEXT NOT NULL DEFAULT '登记状态，未核实',
  is_saved          INTEGER NOT NULL DEFAULT 0,
  user_track_state  TEXT,          -- 在跟 / 准备问 / 已归档
  saved_on          TEXT,
  note              TEXT,
  UNIQUE (profile_key, nct_id)
);

CREATE TABLE IF NOT EXISTS viewpoints (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  scope         TEXT,
  body          TEXT NOT NULL,
  author        TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

/* ---------- 五、资料档案、用药、医院与导入闭环（9） ---------- */

CREATE TABLE IF NOT EXISTS reports (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  report_key    TEXT,
  title         TEXT NOT NULL,
  kind          TEXT,            -- CHM基因检测报告 / 视野检查报告 / OCT与FAF影像 / 低视力门诊评估
  reported_on   TEXT,
  source_state  TEXT,            -- 原件已登记 / 官方入口 / 未取得原件 / 仅题录
  key_finding   TEXT,            -- 报告原话摘录
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS hospitals (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  dept          TEXT,
  contact       TEXT,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  doc_type      TEXT,
  doc_date      TEXT,
  state         TEXT,            -- 已登记 / 已核对 / 待核对
  file_path     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  created_on    TEXT
);

CREATE TABLE IF NOT EXISTS meds (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  name          TEXT NOT NULL,
  schedule_text TEXT,            -- 处方医嘱原文照录（以处方为准）
  since_on      TEXT,
  note          TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER
);

CREATE TABLE IF NOT EXISTS profile_facts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  fact_key      TEXT NOT NULL,
  fact_value    TEXT NOT NULL,
  fact_date     TEXT,
  is_private    INTEGER NOT NULL DEFAULT 0,
  ver           INTEGER NOT NULL DEFAULT 1,
  superseded_by INTEGER,
  UNIQUE (profile_key, fact_key, ver)
);

CREATE TABLE IF NOT EXISTS import_batches (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  profile_key   TEXT NOT NULL REFERENCES subjects(profile_key),
  imported_on   TEXT,
  source_desc   TEXT,
  status        TEXT             -- pending / partial / done / failed
);

CREATE TABLE IF NOT EXISTS import_candidates (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  target_table  TEXT NOT NULL,
  payload       TEXT NOT NULL,
  in_use        INTEGER NOT NULL DEFAULT 0,
  is_private    INTEGER NOT NULL DEFAULT 0,
  review_note   TEXT
);

CREATE TABLE IF NOT EXISTS import_conflicts (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  batch_id      INTEGER NOT NULL REFERENCES import_batches(id),
  candidate_id  INTEGER REFERENCES import_candidates(id),
  conflict_kind TEXT,            -- duplicate / unit_mismatch / method_mismatch
  detail        TEXT,
  resolved_on   TEXT
);

CREATE TABLE IF NOT EXISTS app_setting (
  key        TEXT PRIMARY KEY,
  value      TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

/* ---------- 六、查询索引 ---------- */

CREATE INDEX IF NOT EXISTS idx_lab_profile_metric ON lab_results(profile_key, metric_key, measured_on);
CREATE INDEX IF NOT EXISTS idx_chm_genetic_profile ON chm_genetic_profiles(profile_key, specimen_date);
CREATE INDEX IF NOT EXISTS idx_rehab_intervention_profile ON rehab_intervention_logs(profile_key, start_date);
CREATE INDEX IF NOT EXISTS idx_nyctalopia_scene_profile ON nyctalopia_scene_logs(profile_key, observed_on);
CREATE INDEX IF NOT EXISTS idx_visual_field_profile ON visual_field_exams(profile_key, examined_on);
CREATE INDEX IF NOT EXISTS idx_retinal_imaging_profile ON retinal_imaging_screens(profile_key, screened_on);
CREATE INDEX IF NOT EXISTS idx_low_vision_aid_profile ON low_vision_aid_logs(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_family_carrier_profile ON family_carrier_screens(profile_key, logged_on);
CREATE INDEX IF NOT EXISTS idx_feelings_profile ON feelings_logs(profile_key, noted_on, is_private);
CREATE INDEX IF NOT EXISTS idx_visits_profile ON visit_prep_items(profile_key, added_on);
CREATE INDEX IF NOT EXISTS idx_trials_profile ON trials_matches(profile_key, is_saved);
