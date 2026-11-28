/* 小脉络宝 ChmPal · 无脉络膜症（Choroideremia，CHM · 罕见病 R3 #12）演示数据（prototypes/v0.1 & SQLite 唯一同源种子）
 * 诚实声明：0 患者访谈 · 0 临床审核；以下双档案（周子轩 / 沈明泽）均为贴合《86个罕见病病种诊疗指南（2025年版）》第12项（P63起）、
 * GeneReviews NBK1337 与《中国低视力康复临床指南（2021）》的虚构合成示例。
 */
;(function (global) {
  'use strict'

  var TODAY = '2026-11-28'

  var METRIC_GROUPS = [
    { key: 'central_vision', title: '1. 中心视力（ETDRS / logMAR · 同设备可比）' },
    { key: 'visual_field', title: '2. 视野检查（Humphrey / Goldmann 可比组）' },
    { key: 'dark_adaptation', title: '3. 夜盲与暗适应场景表现（表达面）' },
    { key: 'retinal_oct', title: '4. 黄斑 OCT 与椭圆体带（EZ）结构' },
    { key: 'fundus_faf', title: '5. 眼底自发荧光（FAF）残存 RPE 岛面积' },
    { key: 'microperimetry_erg', title: '6. 微视野（MAIA/MP-1）与电生理 ERG' },
    { key: 'anterior_iop', title: '7. 眼压与伴随晶状体/前节随访' },
    { key: 'low_vision_aids', title: '8. 低视力辅具适配与阅读效率' },
    { key: 'contrast_daily_life', title: '9. 对比敏感度与日光/强光适应' }
  ]

  var METRIC_DEFS = [
    /* 组 1：中心视力 */
    {
      key: 'BCVA_LOGMAR_OD',
      title: '右眼最佳矫正视力（BCVA · OD · logMAR）',
      shortTitle: '右眼视力OD',
      category: 'central_vision',
      unit: 'logMAR',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#1e5a8a',
      ctcaeTerm: 'Visual acuity (OD)',
      note: 'ETDRS 4m 灯箱测量（0.00≈小数视力 1.0，数值越小视力越好）；不同灯箱与距离分可比组记录，不改写原始读数。'
    },
    {
      key: 'BCVA_LOGMAR_OS',
      title: '左眼最佳矫正视力（BCVA · OS · logMAR）',
      shortTitle: '左眼视力OS',
      category: 'central_vision',
      unit: 'logMAR',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: 'Visual acuity (OS)',
      note: 'ETDRS 4m 灯箱左眼测量；CHM 中心视力在相当长时间里可相对保留，按同设备纵向记录。'
    },
    {
      key: 'ETDRS_LETTERS_OD',
      title: '右眼 ETDRS 视标字母数（OD）',
      shortTitle: 'ETDRS字母OD',
      category: 'central_vision',
      unit: '字母',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#3182ce',
      ctcaeTerm: null,
      note: '标准 ETDRS 视力表右眼辨认字母数（85 字母≈20/20，每 5 字母为 1 行）；临床随访与国际自然史常用口径。'
    },
    {
      key: 'ETDRS_LETTERS_OS',
      title: '左眼 ETDRS 视标字母数（OS）',
      shortTitle: 'ETDRS字母OS',
      category: 'central_vision',
      unit: '字母',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4299e1',
      ctcaeTerm: null,
      note: '标准 ETDRS 视力表左眼辨认字母数；仅与同设备同距离记录纵向对照。'
    },

    /* 组 2：视野检查 */
    {
      key: 'VF_MD_OD',
      title: '右眼静态视野平均偏差（Humphrey 30-2 MD · OD）',
      shortTitle: '右眼视野MD',
      category: 'visual_field',
      unit: 'dB',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#0f766e',
      ctcaeTerm: 'Visual field MD (OD)',
      note: 'Humphrey 30-2 SITA-Fast 设备给出的 MD 指数（负值越大提示敏感度越低）；换设备或换 10-2 程序另起可比组不连线。'
    },
    {
      key: 'VF_MD_OS',
      title: '左眼静态视野平均偏差（Humphrey 30-2 MD · OS）',
      shortTitle: '左眼视野MD',
      category: 'visual_field',
      unit: 'dB',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2c7a7b',
      ctcaeTerm: 'Visual field MD (OS)',
      note: 'Humphrey 30-2 SITA-Fast 左眼 MD；同步核对报告固视丢失率与假阳性率。'
    },
    {
      key: 'GOLDMANN_VF_AREA_PCT',
      title: 'Goldmann III4e 动态视野剩余面积比例（独立可比组）',
      shortTitle: 'Goldmann视野%',
      category: 'visual_field',
      unit: '%',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#319795',
      ctcaeTerm: null,
      note: 'Goldmann III4e 手动/半自动动态视野残存面积估算；与 Humphrey 静态 MD 属不同设备与量纲，不可混合连线。'
    },
    {
      key: 'VISUAL_FIELD_RING_GRADE',
      title: '周边视野缩窄/管状视野范围观察分级（0–3 级）',
      shortTitle: '视野范围分级',
      category: 'visual_field',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#d69e2e',
      ctcaeTerm: 'Visual field constriction',
      note: '离散散点（0–3 级）：0=中周部轻度暗点/残存 >50° · 1=环形暗点/残存 20°–50° · 2=明显缩窄 10°–20° · 3=管状视野 <10°。'
    },

    /* 组 3：夜盲与暗适应场景 */
    {
      key: 'NYCTALOPIA_MOBILITY_GRADE',
      title: '夜间行动与暗适应困难场景分级（0–3 级）',
      shortTitle: '夜盲行动分级',
      category: 'dark_adaptation',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#c05621',
      ctcaeTerm: 'Nyctalopia mobility',
      note: '离散散点（0–3 级）：0=暗处基本应付 · 1=弱光/傍晚需补光 · 2=夜间熟悉路线吃力需头灯/陪同 · 3=陌生暗处或晚间常放弃独自出行。'
    },
    {
      key: 'NIGHT_HARD_EPISODES_30D',
      title: '近 30 天暗处/夜行吃力或放弃场景次数',
      shortTitle: '30天夜行吃力',
      category: 'dark_adaptation',
      unit: '次/30天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#dd6b20',
      ctcaeTerm: null,
      note: '表达面客观计数：统计近 30 天夜间出行、室内弱光、陌生环境三类场景中记录为「吃力」或「放弃原计划」的次数。'
    },
    {
      key: 'DARK_ADAPT_MINUTES',
      title: '明转暗后可辨轮廓适应时长（日常自述估读）',
      shortTitle: '暗适应时长',
      category: 'dark_adaptation',
      unit: '分钟',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#b7791f',
      ctcaeTerm: null,
      note: '从明亮室外进入弱光室内/楼道后能够分辨台阶与轮廓的大致时长（分钟），仅作日常表达面记录。'
    },

    /* 组 4：黄斑 OCT 与 EZ 结构 */
    {
      key: 'OCT_CMT_OD',
      title: '右眼黄斑中心凹视网膜厚度（SD-OCT CMT · OD）',
      shortTitle: '右眼OCT-CMT',
      category: 'retinal_oct',
      unit: 'μm',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#6b4c9a',
      ctcaeTerm: null,
      note: 'SD-OCT 测量右眼黄斑中心 1 mm 厚度（常规参考约 220–300 μm）；同步抄录是否伴黄斑囊样水肿（CME）或外层视网膜小管。'
    },
    {
      key: 'OCT_CMT_OS',
      title: '左眼黄斑中心凹视网膜厚度（SD-OCT CMT · OS）',
      shortTitle: '左眼OCT-CMT',
      category: 'retinal_oct',
      unit: 'μm',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#805ad5',
      ctcaeTerm: null,
      note: 'SD-OCT 测量左眼黄斑中心凹厚度；不同 OCT 机型（如 Heidelberg Spectralis vs Zeiss Cirrus）不跨机型直比。'
    },
    {
      key: 'OCT_EZ_WIDTH_OD',
      title: '右眼中心凹椭圆体带（EZ）残存宽度（OD）',
      shortTitle: '右眼EZ宽度',
      category: 'retinal_oct',
      unit: 'μm',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#553c9a',
      ctcaeTerm: null,
      note: 'SD-OCT 水平扫描中心凹完整椭圆体带（光感受器内/外节连接带）残存宽度（μm），为 CHM 随访与影像研究常用结构指标。'
    },

    /* 组 5：眼底自发荧光 FAF */
    {
      key: 'FAF_AREA_OD',
      title: '右眼眼底自发荧光（FAF）残存 RPE 岛面积（OD）',
      shortTitle: '右眼FAF面积',
      category: 'fundus_faf',
      unit: 'mm²',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#2f855a',
      ctcaeTerm: null,
      note: '488 nm 短波自发荧光（SW-FAF）测量的残存相对完好视网膜色素上皮（RPE）岛面积（mm²）；需注明仪器视角（30°/55°/超广角）。'
    },
    {
      key: 'FAF_AREA_OS',
      title: '左眼眼底自发荧光（FAF）残存 RPE 岛面积（OS）',
      shortTitle: '左眼FAF面积',
      category: 'fundus_faf',
      unit: 'mm²',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#38a169',
      ctcaeTerm: null,
      note: '左眼 SW-FAF 残存 RPE 面积；同仪器同扫描视角下纵向记录，保存原始 DICOM 光盘备复诊核对。'
    },

    /* 组 6：微视野与电生理 */
    {
      key: 'MICROPERIMETRY_OD',
      title: '右眼黄斑微视野平均敏感度（MAIA · OD）',
      shortTitle: '右眼微视野',
      category: 'microperimetry_erg',
      unit: 'dB',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#2b6cb0',
      ctcaeTerm: null,
      note: '黄斑中心固视追踪微视野（MAIA 10-2）平均敏感度（dB）；可反映中心凹残存视网膜岛局部光敏感度。'
    },
    {
      key: 'MICROPERIMETRY_OS',
      title: '左眼黄斑微视野平均敏感度（MAIA · OS）',
      shortTitle: '左眼微视野',
      category: 'microperimetry_erg',
      unit: 'dB',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4c51bf',
      ctcaeTerm: null,
      note: '左眼黄斑微视野平均敏感度（dB）；与右眼同程序（如 68 点网格）各自独立追踪。'
    },

    /* 组 7：眼压与前节 */
    {
      key: 'IOP_OD',
      title: '右眼眼压（IOP · OD）',
      shortTitle: '右眼眼压',
      category: 'anterior_iop',
      unit: 'mmHg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#4a6078',
      ctcaeTerm: 'Intraocular pressure (OD)',
      note: '常规参考区间 10–21 mmHg；常规眼科复查及评估伴随晶状体混浊（如后囊下白内障）时同步记录。'
    },
    {
      key: 'IOP_OS',
      title: '左眼眼压（IOP · OS）',
      shortTitle: '左眼眼压',
      category: 'anterior_iop',
      unit: 'mmHg',
      decimals: 1,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#718096',
      ctcaeTerm: 'Intraocular pressure (OS)',
      note: '左眼眼压（常规参考 10–21 mmHg）；注明压平眼压计或非接触眼压计。'
    },

    /* 组 8：低视力辅具与阅读 */
    {
      key: 'LOW_VISION_AID_DEPENDENCE_GRADE',
      title: '低视力辅具与定向行走依赖观察分级（0–3 级）',
      shortTitle: '辅具依赖分级',
      category: 'low_vision_aids',
      unit: '级',
      decimals: 0,
      chartMode: 'dots',
      discrete: true,
      changeMode: 'abs',
      color: '#e53e3e',
      ctcaeTerm: 'Low vision aid usage',
      note: '离散散点（0–3 级）：0=仅常规屈光/补光 · 1=弱光/阅读偶用大字或滤光镜 · 2=日常稳定使用光学或电子助视器 · 3=外出与阅读综合依赖电子助视器、滤光镜与盲杖。'
    },
    {
      key: 'READING_SPEED_CPM',
      title: '借助在用助视器/大字版连续阅读速度',
      shortTitle: '连续阅读速度',
      category: 'low_vision_aids',
      unit: '字/分',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'pct',
      color: '#9b2c2c',
      ctcaeTerm: null,
      note: '对应《中国低视力康复临床指南（2021）》低视力康复随访指标，记录在常用字号/电子助视器下的中文连续阅读速度（字/分）。'
    },

    /* 组 9：对比敏感度与强光适应 */
    {
      key: 'CONTRAST_SENSITIVITY_OU',
      title: '双眼对比敏感度（Pelli-Robson 对数读数）',
      shortTitle: '对比敏感度',
      category: 'contrast_daily_life',
      unit: 'logCS',
      decimals: 2,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#285e61',
      ctcaeTerm: null,
      note: '常规成人参考约 1.65–2.00 logCS；反映灰阶台阶、门框与低对比度文本的辨识能力，辅助照明与滤光适配。'
    },
    {
      key: 'GLARE_DISCOMFORT_DAYS_30D',
      title: '近 30 天强光/反光眩光需滤光避光天数',
      shortTitle: '强光眩光天数',
      category: 'contrast_daily_life',
      unit: '天/30天',
      decimals: 0,
      chartMode: 'curve',
      changeMode: 'abs',
      color: '#d69e2e',
      ctcaeTerm: null,
      note: '记录近 30 天因日光直射、商场地面反光或车灯眩光需要佩戴滤光套镜（如 450 nm 遮光片）或主动避光的天数。'
    }
  ]

  var TRIAL_SAMPLES = [
    {
      nctId: 'NCT05892041',
      recordId: 'CTGOV:NCT05892041',
      title: '中国及亚太地区遗传性视网膜变性（含无脉络膜症 CHM 与女性携带者）基因型-表型与低视力康复长期登记队列',
      fullTitle: 'Multicenter Genotype-Phenotype, Multimodal Retinal Imaging and Low Vision Rehabilitation Registry for Choroideremia (CHM) and X-Linked Female Carriers in China and Asia-Pacific',
      conditions: ['Choroideremia (CHM)', 'X-Linked Female Carriers', 'Low Vision Rehabilitation'],
      interventions: ['Observational Genetic, Multimodal Imaging & Low Vision Aid Registry'],
      studyType: 'OBSERVATIONAL',
      phase: 'REGISTRY',
      overallStatus: 'RECRUITING（登记状态，未核实）',
      hasChinaSite: true,
      healthyVolunteers: false,
      isChmSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT05892041'
    },
    {
      nctId: 'NCT04483440',
      recordId: 'CTGOV:NCT04483440',
      title: '4D-110 玻璃体腔注射基因替代载体用于无脉络膜症（CHM）患者的 I/II 期剂量探索与长期随访研究',
      fullTitle: 'A Phase 1/2 Open-Label, Dose-Escalation Study of Intravitreal 4D-110 in Male Patients With Choroideremia',
      conditions: ['Choroideremia (CHM)', 'Intravitreal Gene Delivery', 'REP1'],
      interventions: ['4D-110 (R100-REP1) Intravitreal Injection'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE1/PHASE2',
      overallStatus: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isChmSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT04483440'
    },
    {
      nctId: 'NCT03496012',
      recordId: 'CTGOV:NCT03496012',
      title: 'AAV2-REP1（Timrepigene emparvovec / BIIB111）视网膜下注射用于无脉络膜症（CHM）成年男性患者的 III 期随机对照研究（STAR）',
      fullTitle: 'A Randomized, Open Label, Outcomes-Assessor Masked, Prospective, Parallel Controlled Group, Phase 3 Clinical Trial of Retinal Gene Therapy for Choroideremia Using an Adeno-Associated Viral Vector (AAV2) Encoding REP1 (STAR)',
      conditions: ['Choroideremia (CHM)', 'CHM / REP1 Gene Mutation', 'Inherited Retinal Dystrophy'],
      interventions: ['Timrepigene emparvovec (BIIB111 / AAV2-REP1) Subretinal Injection'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE3',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isChmSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03496012'
    },
    {
      nctId: 'NCT03507686',
      recordId: 'CTGOV:NCT03507686',
      title: 'AAV2-REP1（BIIB111）双眼先后视网膜下注射治疗无脉络膜症（CHM）的 II 期开放标签安全性研究（GEMINI）',
      fullTitle: 'An Open-Label, Phase 2 Clinical Trial of Bilateral Retinal Gene Therapy for Choroideremia Using an Adeno-Associated Viral Vector (AAV2) Encoding REP1 (GEMINI)',
      conditions: ['Choroideremia', 'REP1 Deficiency', 'Bilateral Retinal Gene Therapy'],
      interventions: ['BIIB111 (AAV2-REP1) Bilateral Subretinal Injection'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE2',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isChmSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT03507686'
    },
    {
      nctId: 'NCT02994368',
      recordId: 'CTGOV:NCT02994368',
      title: '无脉络膜症（CHM）自然史、FAF 自发荧光面积、OCT 椭圆体带与微视野纵向多中心观察研究（NIGHT）',
      fullTitle: 'A Prospective, Natural History Study of Disease Progression in Subjects With Choroideremia (NIGHT)',
      conditions: ['Choroideremia (CHM)', 'Natural History', 'FAF & OCT Biomarkers'],
      interventions: ['Observational Multimodal Retinal Imaging (BCVA / FAF / SD-OCT / Microperimetry)'],
      studyType: 'OBSERVATIONAL',
      phase: 'PROSPECTIVE',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isChmSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT02994368'
    },
    {
      nctId: 'NCT01461213',
      recordId: 'CTGOV:NCT01461213',
      title: '无脉络膜症（CHM）视网膜下 AAV2-REP1 基因替代首创 I/II 期长期随访研究',
      fullTitle: 'An Open Label Dose Escalation Phase 1/2 Clinical Trial of Gene Therapy for Choroideremia Using an Adeno-Associated Viral Vector Encoding REP1',
      conditions: ['Choroideremia', 'CHM Gene Mutation', 'Retinal Degeneration'],
      interventions: ['rAAV2.REP1 Subretinal Injection'],
      studyType: 'INTERVENTIONAL',
      phase: 'PHASE1/PHASE2',
      overallStatus: 'COMPLETED（登记状态，未核实）',
      hasChinaSite: false,
      healthyVolunteers: false,
      isChmSpecific: true,
      url: 'https://clinicaltrials.gov/study/NCT01461213'
    }
  ]

  var profiles = [
    /* ---------------- 档案 A：周子轩（早期 · 家长代记 + 母亲携带者） ---------------- */
    {
      id: 'profile-a',
      name: '周子轩',
      ageYears: 8,
      isDemo: true,
      tag: '8岁 · 男 · CHM c.757C>T 无义变异 · 母亲李芳代记（早期夜盲为主）',
      headline: '8 岁小学二年级男童，傍晚及暗处易磕碰起病，基因报告检出 CHM 外显子 6 无义变异 c.757C>T (p.Arg253*)，母亲验证为 X 连锁携带者；中心视力目前保持良好（OD -0.04 / OS -0.02 logMAR），以每年同设备视野、FAF/OCT 影像留档及校园照明/大字适配为主。',
      anchorDate: '2025-05-12',
      anchorLabel: '基因确诊与眼科基线起点',
      actionPlan: '眼科遗传病门诊原话照录：① 每 6–12 个月在同一机构复查 ETDRS 中心视力、Humphrey 30-2 视野、SD-OCT 与超广角 FAF，保留原始图像光盘；② 户外强光注意防紫外线遮光，傍晚及楼道弱光随身携带小型补光灯防止磕碰；③ 若突发视力骤降、眼前闪光感或视物变形请及时眼科就诊（原话照录，本台不作处置判断）。',
      dashKeys: ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE'],
      chmRecord: {
        specimenDate: '2025-05-12',
        geneSymbolText: 'CHM (Xq21.2 · 编码 Rab 护送蛋白 1 / REP1)',
        variantVerbatimText: '外显子 6 杂合/半合子无义变异 NM_000390.4:c.757C>T (p.Arg253*)，报告归类致病变异（原话照录，工作台绝不重分类）。',
        inheritanceOriginText: '家系 Sanger 验证：母亲李芳为同位点杂合携带者；父亲野生型；外祖母侧舅舅自述自幼夜盲。',
        fundusBaselineText: '超广角眼底照相及 FAF 原话：双眼周边及中周部可见斑片状视网膜色素上皮（RPE）与脉络膜毛细血管萎缩区，黄斑区自发荧光岛形态相对完整，中心凹反光尚存。',
        familyCarrierSummary: '母亲（35 岁，已确认携带者，超广角眼底中周部可见轻度椒盐样色素斑沉着，日常无明显视力受限）；妹妹（5 岁，尚未做携带者基因验证，计划待眼科与遗传咨询门诊评估）。',
        counselingProxyText: '母亲李芳代记：关注母系家系女性成员携带者随访节奏及妹妹未来生育前遗传咨询准备。',
        reportOrg: '示例儿童眼科遗传中心',
        reportRef: 'DEMO-CHM-A-2025',
        subtypeLabel: 'CHM 外显子 6 c.757C>T · 早期储备期'
      },
      treatments: [
        {
          courseKind: 'lighting_filter_adapt',
          title: '校园大字课本与护眼防眩光台灯适配',
          regimenText: '照低视力康复门诊建议整理：家庭书桌采用无频闪高显色定向台灯（避免桌面反光），书包常备便携高亮度 LED 补光灯用于傍晚下楼。',
          startDate: '2025-06-01',
          endDate: null,
          adherencePct: 95,
          readingSpeedCpm: 168,
          lightingEnvNote: '教室调至靠窗前排且避开黑板直接反光，傍晚放学由家长接送。',
          statusText: '在用中',
          org: '家庭与学校协同',
          note: '按孩子自述与家长观察持续记录'
        },
        {
          courseKind: 'low_vision_aid_fitting',
          title: '户外紫外线阻隔太阳镜（UV400）日常防护',
          regimenText: '眼科门诊光防护宣教照录：强日光户外活动佩戴 UV400 宽边遮光镜，减少强光眩光刺激与明暗切换不适。',
          startDate: '2025-07-10',
          endDate: null,
          adherencePct: 90,
          readingSpeedCpm: null,
          lightingEnvNote: '体育课及晴天外出常规佩戴，室内摘除。',
          statusText: '在用中',
          org: '示例儿童眼科低视力门诊',
          note: '不作具体品牌推荐'
        },
        {
          courseKind: 'genetic_counseling',
          title: 'X 连锁家系首次遗传咨询与母亲眼底建档',
          regimenText: '遗传咨询门诊记录原话：完成三代家系图绘制与母亲超广角 FAF 基线留档，向家属解释 X 连锁隐性遗传规律。',
          startDate: '2025-09-18',
          endDate: '2025-09-18',
          adherencePct: 100,
          readingSpeedCpm: null,
          lightingEnvNote: null,
          statusText: '已完成',
          org: '示例医院医学遗传科',
          note: '保留家系图原件'
        }
      ],
      nyctalopiaSceneLogs: [
        {
          observedOn: '2026-11-12',
          sceneKind: 'night_travel',
          outcomeLabel: '吃力',
          nyctalopiaMobilityGrade: 1,
          darkAdaptMinutes: 14,
          companyMode: '家人陪同',
          aidsUsedText: '便携 LED 小手电',
          vfMdPairedDb: -2.8,
          bcvaPairedLogmar: -0.04,
          sceneDetailNote: '傍晚 18:10 放学进小区地下车库，顶灯间隔较远，未开手电时看不清减速带边缘；打开小手电后能顺利走完。',
          recorderOrg: '母亲李芳代记'
        },
        {
          observedOn: '2026-08-20',
          sceneKind: 'indoor_dim',
          outcomeLabel: '可以应付',
          nyctalopiaMobilityGrade: 1,
          darkAdaptMinutes: 12,
          companyMode: '家人陪同',
          aidsUsedText: '手机补光',
          vfMdPairedDb: -2.6,
          bcvaPairedLogmar: -0.04,
          sceneDetailNote: '电影院散场后廊道偏暗，拉着家长手适应约 12 分钟后能自己看清台阶夜光条。',
          recorderOrg: '母亲李芳代记'
        },
        {
          observedOn: '2026-03-15',
          sceneKind: 'unfamiliar_place',
          outcomeLabel: '吃力',
          nyctalopiaMobilityGrade: 1,
          darkAdaptMinutes: 15,
          companyMode: '家人陪同',
          aidsUsedText: '未带补光灯',
          vfMdPairedDb: -2.4,
          bcvaPairedLogmar: -0.04,
          sceneDetailNote: '第一次去科技馆暗室展厅，进入后撞到低矮展台拐角，随后由家长牵行参观。',
          recorderOrg: '母亲李芳代记'
        }
      ],
      visualFieldExams: [
        {
          examinedOn: '2026-10-18',
          deviceGroup: 'HVF-30-2-SITA-Fast',
          mdOdDb: -2.8,
          mdOsDb: -2.5,
          goldmannAreaPct: null,
          visualFieldRingGrade: 0,
          reliabilityNote: '固视丢失 1/14，假阳性 2%，可信度良好；与 2025-05、2026-04 属同一台 Humphrey 30-2 可比组。',
          nextDueNote: '2027-04 复查同一台 Humphrey 30-2',
          org: '示例儿童眼科中心'
        },
        {
          examinedOn: '2026-04-12',
          deviceGroup: 'HVF-30-2-SITA-Fast',
          mdOdDb: -2.6,
          mdOsDb: -2.3,
          goldmannAreaPct: null,
          visualFieldRingGrade: 0,
          reliabilityNote: '固视丢失 2/13，假阳性 3%，周边轻度敏感度下降。',
          nextDueNote: '6 个月后复查',
          org: '示例儿童眼科中心'
        },
        {
          examinedOn: '2025-05-12',
          deviceGroup: 'GOLDMANN-III4e',
          mdOdDb: null,
          mdOsDb: null,
          goldmannAreaPct: 88,
          visualFieldRingGrade: 0,
          reliabilityNote: 'Goldmann III4e 动态视野估算残存面积约 88%（残存直径 >55°）；与 Humphrey 静态 MD 跨设备不连线。',
          nextDueNote: '按需年度对照',
          org: '示例儿童眼科中心'
        }
      ],
      retinalImagingScreens: [
        {
          screenedOn: '2026-10-18',
          modalityTrack: 'oct',
          octCmtOdUm: 268,
          octCmtOsUm: 271,
          octEzWidthOdUm: 4850,
          fafAreaOdMm2: 82.5,
          fafAreaOsMm2: 84.1,
          octCmeNote: 'Heidelberg Spectralis SD-OCT 原话：双眼黄斑中心凹轮廓规整，椭圆体带（EZ）连续完整（OD 4850 μm / OS 4920 μm），未见黄斑囊样水肿（CME）。',
          fafErgNote: '超广角 FAF 原话：残存高自发荧光 RPE 面积 OD 82.5 mm²、OS 84.1 mm²；周边斑片状低荧光萎缩灶较前大致相仿。',
          nextDueNote: '2027-10 复查同机型 OCT + FAF',
          org: '示例儿童眼科影像科'
        },
        {
          screenedOn: '2025-05-12',
          modalityTrack: 'erg',
          octCmtOdUm: 272,
          octCmtOsUm: 274,
          octEzWidthOdUm: 4960,
          fafAreaOdMm2: 86.4,
          fafAreaOsMm2: 87.8,
          octCmeNote: '基线 OCT：黄斑分层清晰，未见囊样水肿或外层视网膜小管。',
          fafErgNote: '全视野 ERG 原话：暗适应视杆细胞反应显著下降，明适应视锥细胞反应轻度减低。',
          nextDueNote: 'ERG 无需频繁重复，以 OCT/FAF 随访为主',
          org: '示例儿童眼科电生理室'
        }
      ],
      lowVisionAidLogs: [
        {
          loggedOn: '2026-09-05',
          aidCategory: 'non_optical',
          aidName: '便携高显色 LED 小手电 / 书桌无频闪定向台灯',
          useScene: '傍晚楼道行走、暗室进出、居家写作业照明',
          lowVisionAidDependenceGrade: 1,
          readingModeNote: '常规纸质课本 + 明亮定向照明即可流畅阅读，偶遇小号注解配合大字打印。',
          effectSelfNote: '自述：带着小手电走黑楼道心里踏实，不再害怕踩空台阶。',
          active: true,
          org: '家庭自备'
        },
        {
          loggedOn: '2025-07-10',
          aidCategory: 'optical',
          aidName: '儿童 UV400 宽边户外防眩光遮光镜',
          useScene: '晴天户外活动、体育课',
          lowVisionAidDependenceGrade: 0,
          readingModeNote: '户外强光下减少眯眼，进室内后摘下。',
          effectSelfNote: '自述：大太阳下眼睛舒服一些。',
          active: true,
          org: '示例低视力门诊宣教'
        }
      ],
      familyCarrierScreens: [
        {
          loggedOn: '2025-09-18',
          relationLabel: '母亲（35 岁）',
          carrierTestStatus: '报告已明确携带',
          fundusSymptomNote: '超广角眼底及 FAF 原话：双眼中周部可见斑驳椒盐样色素沉着与小片自发荧光不均；白天及一般夜间视物尚无明显受限。',
          counselingTopicNote: '建议每 2–3 年常规眼科随访留存眼底基线，若有暗处视物变化提前复查。',
          org: '示例医院眼科与遗传科'
        },
        {
          loggedOn: '2025-09-18',
          relationLabel: '妹妹（5 岁）',
          carrierTestStatus: '未检测（未成年暂缓）',
          fundusSymptomNote: '日常未见明显夜盲或磕碰表现。',
          counselingTopicNote: '遗传咨询记录：待成年或生育计划前再行携带者基因验证与自主知情咨询（遵遗传伦理原则）。',
          org: '示例医院医学遗传科'
        }
      ],
      labs: [
        /* 中心视力 */
        { metricKey: 'BCVA_LOGMAR_OD', date: '2025-05-12', carePhase: '确诊基线', value: -0.06, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'BCVA_LOGMAR_OD', date: '2025-11-16', carePhase: '半年复查', value: -0.04, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'BCVA_LOGMAR_OD', date: '2026-04-12', carePhase: '年度复查', value: -0.04, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'BCVA_LOGMAR_OD', date: '2026-10-18', carePhase: '半年复查', value: -0.04, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },

        { metricKey: 'BCVA_LOGMAR_OS', date: '2025-05-12', carePhase: '确诊基线', value: -0.04, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'BCVA_LOGMAR_OS', date: '2026-04-12', carePhase: '年度复查', value: -0.02, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'BCVA_LOGMAR_OS', date: '2026-10-18', carePhase: '半年复查', value: -0.02, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },

        { metricKey: 'ETDRS_LETTERS_OD', date: '2025-05-12', carePhase: '确诊基线', value: 88, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'ETDRS_LETTERS_OD', date: '2026-04-12', carePhase: '年度复查', value: 87, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'ETDRS_LETTERS_OD', date: '2026-10-18', carePhase: '半年复查', value: 87, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },

        { metricKey: 'ETDRS_LETTERS_OS', date: '2025-05-12', carePhase: '确诊基线', value: 87, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },
        { metricKey: 'ETDRS_LETTERS_OS', date: '2026-10-18', carePhase: '半年复查', value: 86, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例儿童眼科中心' },

        /* 视野 */
        { metricKey: 'VF_MD_OD', date: '2025-05-12', carePhase: '确诊基线', value: -2.2, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例儿童眼科中心' },
        { metricKey: 'VF_MD_OD', date: '2025-11-16', carePhase: '半年复查', value: -2.4, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例儿童眼科中心' },
        { metricKey: 'VF_MD_OD', date: '2026-04-12', carePhase: '年度复查', value: -2.6, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例儿童眼科中心' },
        { metricKey: 'VF_MD_OD', date: '2026-10-18', carePhase: '半年复查', value: -2.8, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例儿童眼科中心' },

        { metricKey: 'VF_MD_OS', date: '2025-05-12', carePhase: '确诊基线', value: -2.0, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例儿童眼科中心' },
        { metricKey: 'VF_MD_OS', date: '2026-04-12', carePhase: '年度复查', value: -2.3, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例儿童眼科中心' },
        { metricKey: 'VF_MD_OS', date: '2026-10-18', carePhase: '半年复查', value: -2.5, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例儿童眼科中心' },

        { metricKey: 'GOLDMANN_VF_AREA_PCT', date: '2025-05-12', carePhase: '确诊基线', value: 88, unit: '%', method: 'Goldmann III4e', org: '示例儿童眼科中心' },
        { metricKey: 'GOLDMANN_VF_AREA_PCT', date: '2026-10-18', carePhase: '年度复查', value: 85, unit: '%', method: 'Goldmann III4e', org: '示例儿童眼科中心' },

        { metricKey: 'VISUAL_FIELD_RING_GRADE', date: '2025-05-12', carePhase: '确诊基线', value: 0, unit: '级', method: '视野范围观察', org: '示例儿童眼科中心', note: '残存直径 >55°，中周部轻度暗点' },
        { metricKey: 'VISUAL_FIELD_RING_GRADE', date: '2026-04-12', carePhase: '年度复查', value: 0, unit: '级', method: '视野范围观察', org: '示例儿童眼科中心', note: '残存直径 >55°' },
        { metricKey: 'VISUAL_FIELD_RING_GRADE', date: '2026-10-18', carePhase: '半年复查', value: 0, unit: '级', method: '视野范围观察', org: '示例儿童眼科中心', note: '与前次稳定' },

        /* 夜盲与暗适应 */
        { metricKey: 'NYCTALOPIA_MOBILITY_GRADE', date: '2025-05-12', carePhase: '确诊基线', value: 1, unit: '级', method: '母亲代记场景', org: '母亲李芳代记', note: '傍晚楼道需补光' },
        { metricKey: 'NYCTALOPIA_MOBILITY_GRADE', date: '2026-03-15', carePhase: '日常场景', value: 1, unit: '级', method: '母亲代记场景', org: '母亲李芳代记', note: '暗室展厅需牵行' },
        { metricKey: 'NYCTALOPIA_MOBILITY_GRADE', date: '2026-11-12', carePhase: '日常场景', value: 1, unit: '级', method: '母亲代记场景', org: '母亲李芳代记', note: '随身手电可应付' },

        { metricKey: 'NIGHT_HARD_EPISODES_30D', date: '2025-11-16', carePhase: '半年汇总', value: 5, unit: '次/30天', method: '场景计数', org: '母亲李芳代记' },
        { metricKey: 'NIGHT_HARD_EPISODES_30D', date: '2026-05-18', carePhase: '半年汇总', value: 4, unit: '次/30天', method: '场景计数', org: '母亲李芳代记' },
        { metricKey: 'NIGHT_HARD_EPISODES_30D', date: '2026-11-12', carePhase: '近期汇总', value: 4, unit: '次/30天', method: '场景计数', org: '母亲李芳代记' },

        { metricKey: 'DARK_ADAPT_MINUTES', date: '2025-11-16', carePhase: '日常估读', value: 13, unit: '分钟', method: '自述估读', org: '母亲李芳代记' },
        { metricKey: 'DARK_ADAPT_MINUTES', date: '2026-11-12', carePhase: '日常估读', value: 14, unit: '分钟', method: '自述估读', org: '母亲李芳代记' },

        /* OCT & FAF */
        { metricKey: 'OCT_CMT_OD', date: '2025-05-12', carePhase: '确诊基线', value: 272, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例儿童眼科影像科' },
        { metricKey: 'OCT_CMT_OD', date: '2026-10-18', carePhase: '年度复查', value: 268, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例儿童眼科影像科' },
        { metricKey: 'OCT_CMT_OS', date: '2025-05-12', carePhase: '确诊基线', value: 274, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例儿童眼科影像科' },
        { metricKey: 'OCT_CMT_OS', date: '2026-10-18', carePhase: '年度复查', value: 271, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例儿童眼科影像科' },

        { metricKey: 'OCT_EZ_WIDTH_OD', date: '2025-05-12', carePhase: '确诊基线', value: 4960, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例儿童眼科影像科' },
        { metricKey: 'OCT_EZ_WIDTH_OD', date: '2026-04-12', carePhase: '半年复查', value: 4900, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例儿童眼科影像科' },
        { metricKey: 'OCT_EZ_WIDTH_OD', date: '2026-10-18', carePhase: '年度复查', value: 4850, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例儿童眼科影像科' },

        { metricKey: 'FAF_AREA_OD', date: '2025-05-12', carePhase: '确诊基线', value: 86.4, unit: 'mm²', method: '超广角 SW-FAF', org: '示例儿童眼科影像科' },
        { metricKey: 'FAF_AREA_OD', date: '2026-04-12', carePhase: '半年复查', value: 84.3, unit: 'mm²', method: '超广角 SW-FAF', org: '示例儿童眼科影像科' },
        { metricKey: 'FAF_AREA_OD', date: '2026-10-18', carePhase: '年度复查', value: 82.5, unit: 'mm²', method: '超广角 SW-FAF', org: '示例儿童眼科影像科' },

        { metricKey: 'FAF_AREA_OS', date: '2025-05-12', carePhase: '确诊基线', value: 87.8, unit: 'mm²', method: '超广角 SW-FAF', org: '示例儿童眼科影像科' },
        { metricKey: 'FAF_AREA_OS', date: '2026-10-18', carePhase: '年度复查', value: 84.1, unit: 'mm²', method: '超广角 SW-FAF', org: '示例儿童眼科影像科' },

        /* 微视野与眼压 */
        { metricKey: 'MICROPERIMETRY_OD', date: '2025-05-12', carePhase: '确诊基线', value: 26.8, unit: 'dB', method: 'MAIA 10-2', org: '示例儿童眼科影像科' },
        { metricKey: 'MICROPERIMETRY_OD', date: '2026-10-18', carePhase: '年度复查', value: 26.2, unit: 'dB', method: 'MAIA 10-2', org: '示例儿童眼科影像科' },
        { metricKey: 'MICROPERIMETRY_OS', date: '2026-10-18', carePhase: '年度复查', value: 26.5, unit: 'dB', method: 'MAIA 10-2', org: '示例儿童眼科影像科' },

        { metricKey: 'IOP_OD', date: '2025-05-12', carePhase: '确诊基线', value: 14.5, unit: 'mmHg', method: '非接触眼压计', org: '示例儿童眼科中心' },
        { metricKey: 'IOP_OD', date: '2026-10-18', carePhase: '年度复查', value: 15.0, unit: 'mmHg', method: '非接触眼压计', org: '示例儿童眼科中心' },
        { metricKey: 'IOP_OS', date: '2026-10-18', carePhase: '年度复查', value: 14.8, unit: 'mmHg', method: '非接触眼压计', org: '示例儿童眼科中心' },

        /* 低视力辅具与对比敏感度 */
        { metricKey: 'LOW_VISION_AID_DEPENDENCE_GRADE', date: '2025-05-12', carePhase: '确诊基线', value: 0, unit: '级', method: '康复观察', org: '母亲李芳代记', note: '仅常规照明与户外遮光镜' },
        { metricKey: 'LOW_VISION_AID_DEPENDENCE_GRADE', date: '2026-09-05', carePhase: '日常观察', value: 1, unit: '级', method: '康复观察', org: '母亲李芳代记', note: '傍晚便携补光灯 + 书桌高显色照明' },
        { metricKey: 'LOW_VISION_AID_DEPENDENCE_GRADE', date: '2026-11-12', carePhase: '日常观察', value: 1, unit: '级', method: '康复观察', org: '母亲李芳代记', note: '校园座位与采光配合良好' },

        { metricKey: 'READING_SPEED_CPM', date: '2025-09-01', carePhase: '学期初', value: 155, unit: '字/分', method: '居家朗读计数', org: '母亲李芳代记' },
        { metricKey: 'READING_SPEED_CPM', date: '2026-10-20', carePhase: '学期中', value: 168, unit: '字/分', method: '居家朗读计数', org: '母亲李芳代记' },

        { metricKey: 'CONTRAST_SENSITIVITY_OU', date: '2025-05-12', carePhase: '确诊基线', value: 1.80, unit: 'logCS', method: 'Pelli-Robson', org: '示例儿童眼科中心' },
        { metricKey: 'CONTRAST_SENSITIVITY_OU', date: '2026-10-18', carePhase: '年度复查', value: 1.75, unit: 'logCS', method: 'Pelli-Robson', org: '示例儿童眼科中心' },

        { metricKey: 'GLARE_DISCOMFORT_DAYS_30D', date: '2026-07-15', carePhase: '夏季记录', value: 6, unit: '天/30天', method: '日常记录', org: '母亲李芳代记' },
        { metricKey: 'GLARE_DISCOMFORT_DAYS_30D', date: '2026-11-12', carePhase: '秋季记录', value: 3, unit: '天/30天', method: '日常记录', org: '母亲李芳代记' }
      ],
      meds: [
        { name: '玻璃酸钠滴眼液（无防腐剂）', schedule: '户外风沙或长时间阅读眼干时按需点眼（以眼科处方为准）', since: '2025-09-01', note: '对症缓解眼干，不作病因治疗' }
      ],
      visitPrep: [
        { kind: 'question', content: '2026-10 的 Humphrey 30-2 MD 较去年变化约 0.6 dB，是否在儿童重复测量的正常波动范围内？下次是否继续固定用同一台机器？', sourceRef: '视野可比组（HVF-30-2）', addedOn: '2026-11-14', answeredOn: null },
        { kind: 'question', content: '学校教室采光与傍晚放学路线防磕碰方面，低视力门诊有没有针对小学低年级的书面校园沟通建议？', sourceRef: '夜行与暗适应场景 3 条', addedOn: '2026-11-15', answeredOn: null },
        { kind: 'genetic_question', content: '母亲（已确诊携带者）超广角眼底有轻度椒盐样改变，建议隔几年复查一次 FAF？妹妹是否维持成年后再做携带者检测？', sourceRef: '家系携带者台账', addedOn: '2026-11-16', answeredOn: null }
      ],
      feelings: [
        { kind: 'family_counseling', notedOn: '2026-11-10', topic: '作为携带者母亲的内疚与自我安抚', body: '刚拿到家系 Sanger 验证报告那几个月晚上总是自责，后来在遗传咨询门诊听医生讲清楚 X 连锁遗传本身不是谁的错，心里稍微松了一点。这条只留给自己看，不进复诊导出和 AI。', author: '母亲李芳', private: true }
      ],
      reports: [
        { reportKey: 'R-CHM-A1', title: 'CHM 基因靶向测序与家系 Sanger 验证报告', kind: 'CHM基因检测报告', reportedOn: '2025-05-12', sourceState: '原件已登记', keyFinding: '检出 CHM (Xq21.2) 外显子 6 无义变异 c.757C>T (p.Arg253*)，母亲杂合携带。' },
        { reportKey: 'R-CHM-A2', title: '超广角 FAF + SD-OCT 年度影像原话摘录', kind: 'OCT与FAF影像', reportedOn: '2026-10-18', sourceState: '原件已登记', keyFinding: 'FAF 残存 RPE 面积 OD 82.5 mm² / OS 84.1 mm²；SD-OCT EZ 宽度 OD 4850 μm，未见黄斑囊样水肿。' }
      ],
      docs: [
        { name: '2025-05-12_CHM基因检测及家系Sanger报告.pdf', docType: '基因检测原件', docDate: '2025-05-12', state: '已核对' },
        { name: '2026-10-18_Spectralis_OCT_FAF_原始DICOM光盘登记.txt', docType: '影像原始数据', docDate: '2026-10-18', state: '已登记' }
      ],
      hospitals: [
        { name: '示例儿童眼科与视觉科学中心', dept: '眼科遗传病与低视力门诊', contact: '周二/周四上午专家号，复查前提前预约同台 Humphrey 30-2' },
        { name: '示例综合医院医学遗传科', dept: 'X 连锁遗传咨询门诊', contact: '随身携带三代家系图与父母基因验证原件' }
      ],
      savedTrials: [
        { nctId: 'NCT05892041', recordId: 'CTGOV:NCT05892041', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: 'RECRUITING（登记状态，未核实）' }
      ]
    },

    /* ---------------- 档案 B：沈明泽（中后期 · 本人自述 + 管状视野 + 多维辅具） ---------------- */
    {
      id: 'profile-b',
      name: '沈明泽',
      ageYears: 42,
      isDemo: true,
      tag: '42岁 · 男 · CHM Exon 6–8 缺失 · 中后期管状视野与低视力辅具（本人自述）',
      headline: '42 岁软件技术顾问，CHM 基因外显子 6–8 大片段缺失，育有一女（12 岁专性携带者已登记）。目前周边视野呈管状缩窄（残存约 8°），中心视力 OD 0.48 / OS 0.52 logMAR，日常稳定使用 8× 便携电子助视器、450 nm 滤光套镜与盲杖，并整理多模态 DICOM 影像备低视力复评与在研研究讨论。',
      anchorDate: '2022-05-19',
      anchorLabel: '低视力康复与多模态随访起点',
      actionPlan: '眼底病与低视力康复门诊原话照录：① 每 6 个月同设备复查 ETDRS 视力、Humphrey 10-2/30-2 视野、SD-OCT（关注中心凹残存 EZ 及有无囊样水肿）与眼压；② 夜间及陌生路面坚持使用盲杖与定向行走技巧，避免夜间独自穿越无声控提示路口；③ 晶状体轻度后囊下混浊继续定期观察，是否需要眼科手术由主诊医生评估（本台不写手术指征）。',
      dashKeys: ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'LOW_VISION_AID_DEPENDENCE_GRADE'],
      chmRecord: {
        specimenDate: '2018-11-04',
        geneSymbolText: 'CHM (Xq21.2 · REP1 基因外显子 6–8 缺失)',
        variantVerbatimText: 'MLPA 与全外显子联合检测原话：检出 CHM 基因 exon 6–8 半合子大片段缺失，预计导致 REP1 蛋白功能丧失（原话照录，工作台绝不重分类）。',
        inheritanceOriginText: 'X 连锁隐性遗传；家系中三代有男性亲属存在夜盲与视野缩窄病史；本人育有一女（专性携带者）。',
        fundusBaselineText: '眼底及超广角 FAF 原话：双眼广泛脉络膜及视网膜色素上皮萎缩，暴露白色巩膜底色及粗大脉络膜深层血管，仅黄斑中心凹保留微小残存 RPE 岛（OD 3.8 mm² / OS 3.2 mm²）。',
        familyCarrierSummary: '女儿（12 岁，按 X 连锁遗传规律为专性携带者，已于 2025 年完成首次眼科基线登记，目前视力与夜视均正常，已计划未来成年后安排生育前遗传咨询）。',
        counselingProxyText: '本人与配偶共同整理：关注女儿成年后的携带者随访与产前/植入前遗传咨询准备清单。',
        reportOrg: '示例眼底病与遗传病临床中心',
        reportRef: 'DEMO-CHM-B-2018',
        subtypeLabel: 'CHM Exon 6–8 缺失 · 中后期管状视野与低视力康复'
      },
      treatments: [
        {
          courseKind: 'low_vision_aid_fitting',
          title: '台式 + 8× 便携电子助视器与 450 nm 滤光套镜适配',
          regimenText: '低视力康复门诊验配原话：居家阅读与代码审阅采用高对比度反白大屏 + 台式电子助视器，外出看门牌与账单使用 8× 便携电子助视器，强光反光环境加戴 450 nm 滤光套镜。',
          startDate: '2022-06-15',
          endDate: null,
          adherencePct: 96,
          readingSpeedCpm: 94,
          lightingEnvNote: '室内保持柔和均匀漫射照明，避开高反光瓷砖与屏幕眩光。',
          statusText: '在用中',
          org: '示例医院低视力康复门诊',
          note: '每 12 个月复评放大倍率与对比模式'
        },
        {
          courseKind: 'orientation_mobility_training',
          title: '盲杖与夜间定向行走（O&M）系统康复训练',
          regimenText: '残联与医院低视力康复科联合训练记录：完成 8 次盲杖扫路、台阶定位、地铁换乘及弱光路口通行安全训练。',
          startDate: '2024-02-08',
          endDate: '2024-04-20',
          adherencePct: 100,
          readingSpeedCpm: null,
          lightingEnvNote: '外出常备可折叠盲杖 + 高流明防眩光头灯。',
          statusText: '已完成',
          org: '示例低视力康复中心',
          note: '熟悉路线可独立通行，陌生夜间路线改为白天或家属陪同'
        },
        {
          courseKind: 'anterior_cataract_care',
          title: '晶状体轻度后囊下混浊定期随访观察',
          regimenText: '眼底及白内障门诊病历原话：双眼晶状体轻度后囊下混浊，暂继续观察，每半年复查裂隙灯与眼底 OCT（是否手术由主诊医生评估）。',
          startDate: '2025-06-26',
          endDate: null,
          adherencePct: 100,
          readingSpeedCpm: null,
          lightingEnvNote: '强光眩光加重时提前复查。',
          statusText: '复评观察中',
          org: '示例眼科中心白内障与眼底联合门诊',
          note: '本台不写手术指征'
        }
      ],
      nyctalopiaSceneLogs: [
        {
          observedOn: '2026-11-18',
          sceneKind: 'unfamiliar_place',
          outcomeLabel: '放弃原计划',
          nyctalopiaMobilityGrade: 3,
          darkAdaptMinutes: 35,
          companyMode: '家人陪同',
          aidsUsedText: '盲杖 + 8× 便携电子助视器',
          vfMdPairedDb: -22.4,
          bcvaPairedLogmar: 0.48,
          sceneDetailNote: '傍晚去新装修政务大厅，大厅灯带反光强且地面标识对比度低，找问询台困难，改为次日上午提前预约陪同办理。',
          recorderOrg: '本人自记'
        },
        {
          observedOn: '2026-10-25',
          sceneKind: 'night_travel',
          outcomeLabel: '吃力',
          nyctalopiaMobilityGrade: 3,
          darkAdaptMinutes: 32,
          companyMode: '独自',
          aidsUsedText: '盲杖 + 头灯',
          vfMdPairedDb: -22.4,
          bcvaPairedLogmar: 0.48,
          sceneDetailNote: '走家门口熟悉路线取快递，天已全黑，靠盲杖探路沿与头灯照明可缓慢完成，但遇到迎面电动车远光灯需停步等 3 分钟恢复。',
          recorderOrg: '本人自记'
        },
        {
          observedOn: '2026-09-12',
          sceneKind: 'indoor_dim',
          outcomeLabel: '吃力',
          nyctalopiaMobilityGrade: 2,
          darkAdaptMinutes: 28,
          companyMode: '独自',
          aidsUsedText: '8× 便携电子助视器（反白模式）',
          vfMdPairedDb: -21.8,
          bcvaPairedLogmar: 0.46,
          sceneDetailNote: '医院新楼走廊仅开半数顶灯，借助便携电子助视器反白模式勉强看清诊室门牌号。',
          recorderOrg: '本人自记'
        }
      ],
      visualFieldExams: [
        {
          examinedOn: '2026-10-12',
          deviceGroup: 'HVF-30-2-SITA-Fast',
          mdOdDb: -22.4,
          mdOsDb: -23.1,
          goldmannAreaPct: null,
          visualFieldRingGrade: 3,
          reliabilityNote: '固视丢失 1/15，呈典型向心性管状视野（中心残存直径 OD 8.5° / OS 7.8°）；与 2022–2025 属同设备可比组。',
          nextDueNote: '2027-04 同设备复查并加测 10-2 中心程序',
          org: '示例眼底病中心'
        },
        {
          examinedOn: '2025-06-26',
          deviceGroup: 'HVF-30-2-SITA-Fast',
          mdOdDb: -21.2,
          mdOsDb: -21.9,
          goldmannAreaPct: null,
          visualFieldRingGrade: 3,
          reliabilityNote: '管状视野残存直径约 9.5°，固视配合稳定。',
          nextDueNote: '年度复查',
          org: '示例眼底病中心'
        },
        {
          examinedOn: '2025-06-26',
          deviceGroup: 'GOLDMANN-III4e',
          mdOdDb: null,
          mdOsDb: null,
          goldmannAreaPct: 12,
          visualFieldRingGrade: 3,
          reliabilityNote: 'Goldmann III4e 剩余视野面积约 12%（较 2022 年 18% 缩小）；与 Humphrey MD 跨设备不连线。',
          nextDueNote: '与低视力复评同步',
          org: '示例眼底病中心'
        }
      ],
      retinalImagingScreens: [
        {
          screenedOn: '2026-10-12',
          modalityTrack: 'oct',
          octCmtOdUm: 186,
          octCmtOsUm: 182,
          octEzWidthOdUm: 1120,
          fafAreaOdMm2: 3.80,
          fafAreaOsMm2: 3.20,
          octCmeNote: 'Heidelberg Spectralis SD-OCT 原话：黄斑中心凹外核层与椭圆体带（EZ）残存宽度 OD 1120 μm / OS 980 μm，CMT 186 μm，周边可见少量外层视网膜小管（ORT），未见黄斑囊样水肿（CME）。',
          fafErgNote: '30° SW-FAF 原话：双眼黄斑中心凹保留界限清晰微小残存 RPE 岛（OD 3.80 mm² / OS 3.20 mm²），已刻录原始 DICOM 光盘备查。',
          nextDueNote: '2027-04 复查同机型 OCT + FAF',
          org: '示例眼底病影像科'
        },
        {
          screenedOn: '2024-07-02',
          modalityTrack: 'faf',
          octCmtOdUm: 198,
          octCmtOsUm: 194,
          octEzWidthOdUm: 1380,
          fafAreaOdMm2: 4.95,
          fafAreaOsMm2: 4.30,
          octCmeNote: 'OCT 原话：中心凹 EZ 尚连续，无明显囊样水肿。',
          fafErgNote: '30° SW-FAF 原话：残存 RPE 岛 OD 4.95 mm² / OS 4.30 mm²。',
          nextDueNote: '年度复查对比',
          org: '示例眼底病影像科'
        }
      ],
      lowVisionAidLogs: [
        {
          loggedOn: '2026-06-03',
          aidCategory: 'electronic',
          aidName: '8× 便携电子助视器（支持黑底黄字反白模式）',
          useScene: '外出看门牌、药品标签、电梯按钮与短文档',
          lowVisionAidDependenceGrade: 3,
          readingModeNote: '黑底黄字高对比度反白模式最省眼，配合手机屏幕朗读处理长文。',
          effectSelfNote: '自述：弱光走廊看门牌号非常实用，但单手对焦较耗时且需留意续航。',
          active: true,
          org: '示例低视力康复门诊'
        },
        {
          loggedOn: '2025-11-20',
          aidCategory: 'optical',
          aidName: '450 nm 波长截止滤光套镜',
          useScene: '强光室外、商场地面反光与眩光环境',
          lowVisionAidDependenceGrade: 3,
          readingModeNote: '室外强光佩戴可显著减轻白茫茫眩光感，进弱光室内须立即摘下。',
          effectSelfNote: '自述：对反光舒适度改善明显，但会令暗处视野显得更暗。',
          active: true,
          org: '示例低视力康复门诊'
        },
        {
          loggedOn: '2024-02-08',
          aidCategory: 'non_optical',
          aidName: '可折叠盲杖 + 阅读裂口器',
          useScene: '陌生路面、台阶探测、夜间出行及纸质单据定位行',
          lowVisionAidDependenceGrade: 3,
          readingModeNote: '纸质化验单用裂口器对齐行号，减少管状视野下的串行与丢行。',
          effectSelfNote: '自述：经过定向行走训练后熟悉路线可以安全慢行。',
          active: true,
          org: '示例低视力康复中心'
        }
      ],
      familyCarrierScreens: [
        {
          loggedOn: '2025-08-14',
          relationLabel: '女儿（12 岁）',
          carrierTestStatus: '专性携带者（已登记眼底基线）',
          fundusSymptomNote: '超广角眼底检查原话：周边视网膜可见极轻度散在色素颗粒，中心视力双眼 1.0，夜间行动正常。',
          counselingTopicNote: '留档备用：未来成年及生育计划前，需向医学遗传科咨询携带者妊娠风险及产前/植入前遗传学检测评估条件。',
          org: '示例眼科遗传咨询门诊'
        }
      ],
      labs: [
        /* 中心视力 */
        { metricKey: 'BCVA_LOGMAR_OD', date: '2022-05-19', carePhase: '基线复查', value: 0.34, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'BCVA_LOGMAR_OD', date: '2023-06-14', carePhase: '年度复查', value: 0.38, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'BCVA_LOGMAR_OD', date: '2024-07-02', carePhase: '年度复查', value: 0.42, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'BCVA_LOGMAR_OD', date: '2025-06-26', carePhase: '年度复查', value: 0.46, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'BCVA_LOGMAR_OD', date: '2026-10-12', carePhase: '低视力复评', value: 0.48, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },

        { metricKey: 'BCVA_LOGMAR_OS', date: '2022-05-19', carePhase: '基线复查', value: 0.38, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'BCVA_LOGMAR_OS', date: '2024-07-02', carePhase: '年度复查', value: 0.46, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'BCVA_LOGMAR_OS', date: '2025-06-26', carePhase: '年度复查', value: 0.50, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'BCVA_LOGMAR_OS', date: '2026-10-12', carePhase: '低视力复评', value: 0.52, unit: 'logMAR', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },

        { metricKey: 'ETDRS_LETTERS_OD', date: '2022-05-19', carePhase: '基线复查', value: 68, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'ETDRS_LETTERS_OD', date: '2024-07-02', carePhase: '年度复查', value: 64, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'ETDRS_LETTERS_OD', date: '2026-10-12', carePhase: '低视力复评', value: 61, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },

        { metricKey: 'ETDRS_LETTERS_OS', date: '2022-05-19', carePhase: '基线复查', value: 66, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },
        { metricKey: 'ETDRS_LETTERS_OS', date: '2026-10-12', carePhase: '低视力复评', value: 59, unit: '字母', method: 'ETDRS 4m灯箱', org: '示例眼底病中心' },

        /* 视野 */
        { metricKey: 'VF_MD_OD', date: '2022-05-19', carePhase: '基线复查', value: -18.4, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例眼底病中心' },
        { metricKey: 'VF_MD_OD', date: '2024-07-02', carePhase: '年度复查', value: -20.1, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例眼底病中心' },
        { metricKey: 'VF_MD_OD', date: '2025-06-26', carePhase: '年度复查', value: -21.2, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例眼底病中心' },
        { metricKey: 'VF_MD_OD', date: '2026-10-12', carePhase: '低视力复评', value: -22.4, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例眼底病中心' },

        { metricKey: 'VF_MD_OS', date: '2022-05-19', carePhase: '基线复查', value: -19.0, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例眼底病中心' },
        { metricKey: 'VF_MD_OS', date: '2025-06-26', carePhase: '年度复查', value: -21.9, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例眼底病中心' },
        { metricKey: 'VF_MD_OS', date: '2026-10-12', carePhase: '低视力复评', value: -23.1, unit: 'dB', method: 'Humphrey 30-2 SITA-Fast', org: '示例眼底病中心' },

        { metricKey: 'GOLDMANN_VF_AREA_PCT', date: '2022-05-19', carePhase: '基线复查', value: 18, unit: '%', method: 'Goldmann III4e', org: '示例眼底病中心' },
        { metricKey: 'GOLDMANN_VF_AREA_PCT', date: '2025-06-26', carePhase: '年度复查', value: 12, unit: '%', method: 'Goldmann III4e', org: '示例眼底病中心' },

        { metricKey: 'VISUAL_FIELD_RING_GRADE', date: '2022-05-19', carePhase: '基线复查', value: 2, unit: '级', method: '视野范围观察', org: '示例眼底病中心', note: '残存直径约 12°' },
        { metricKey: 'VISUAL_FIELD_RING_GRADE', date: '2024-07-02', carePhase: '年度复查', value: 3, unit: '级', method: '视野范围观察', org: '示例眼底病中心', note: '残存直径 <10°' },
        { metricKey: 'VISUAL_FIELD_RING_GRADE', date: '2026-10-12', carePhase: '低视力复评', value: 3, unit: '级', method: '视野范围观察', org: '示例眼底病中心', note: 'OD 8.5° / OS 7.8°' },

        /* 夜盲与暗适应 */
        { metricKey: 'NYCTALOPIA_MOBILITY_GRADE', date: '2022-05-19', carePhase: '基线观察', value: 2, unit: '级', method: '场景自述', org: '本人自记', note: '夜间熟悉路线需强光头灯' },
        { metricKey: 'NYCTALOPIA_MOBILITY_GRADE', date: '2024-07-02', carePhase: '年度观察', value: 3, unit: '级', method: '场景自述', org: '本人自记', note: '陌生夜间环境多放弃独自出行' },
        { metricKey: 'NYCTALOPIA_MOBILITY_GRADE', date: '2026-11-18', carePhase: '近期观察', value: 3, unit: '级', method: '场景自述', org: '本人自记', note: '靠盲杖熟悉路线可慢行' },

        { metricKey: 'NIGHT_HARD_EPISODES_30D', date: '2024-07-02', carePhase: '年度汇总', value: 14, unit: '次/30天', method: '场景计数', org: '本人自记' },
        { metricKey: 'NIGHT_HARD_EPISODES_30D', date: '2025-06-26', carePhase: '年度汇总', value: 13, unit: '次/30天', method: '场景计数', org: '本人自记' },
        { metricKey: 'NIGHT_HARD_EPISODES_30D', date: '2026-11-18', carePhase: '近期汇总', value: 12, unit: '次/30天', method: '场景计数', org: '本人自记' },

        { metricKey: 'DARK_ADAPT_MINUTES', date: '2024-07-02', carePhase: '日常估读', value: 30, unit: '分钟', method: '自述估读', org: '本人自记' },
        { metricKey: 'DARK_ADAPT_MINUTES', date: '2026-11-18', carePhase: '日常估读', value: 35, unit: '分钟', method: '自述估读', org: '本人自记' },

        /* OCT & FAF */
        { metricKey: 'OCT_CMT_OD', date: '2024-07-02', carePhase: '年度复查', value: 198, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },
        { metricKey: 'OCT_CMT_OD', date: '2025-06-26', carePhase: '年度复查', value: 192, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },
        { metricKey: 'OCT_CMT_OD', date: '2026-10-12', carePhase: '低视力复评', value: 186, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },

        { metricKey: 'OCT_CMT_OS', date: '2024-07-02', carePhase: '年度复查', value: 194, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },
        { metricKey: 'OCT_CMT_OS', date: '2026-10-12', carePhase: '低视力复评', value: 182, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },

        { metricKey: 'OCT_EZ_WIDTH_OD', date: '2024-07-02', carePhase: '年度复查', value: 1380, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },
        { metricKey: 'OCT_EZ_WIDTH_OD', date: '2025-06-26', carePhase: '年度复查', value: 1240, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },
        { metricKey: 'OCT_EZ_WIDTH_OD', date: '2026-10-12', carePhase: '低视力复评', value: 1120, unit: 'μm', method: 'Spectralis SD-OCT', org: '示例眼底病影像科' },

        { metricKey: 'FAF_AREA_OD', date: '2022-05-19', carePhase: '基线复查', value: 6.10, unit: 'mm²', method: '30° SW-FAF', org: '示例眼底病影像科' },
        { metricKey: 'FAF_AREA_OD', date: '2024-07-02', carePhase: '年度复查', value: 4.95, unit: 'mm²', method: '30° SW-FAF', org: '示例眼底病影像科' },
        { metricKey: 'FAF_AREA_OD', date: '2025-06-26', carePhase: '年度复查', value: 4.32, unit: 'mm²', method: '30° SW-FAF', org: '示例眼底病影像科' },
        { metricKey: 'FAF_AREA_OD', date: '2026-10-12', carePhase: '低视力复评', value: 3.80, unit: 'mm²', method: '30° SW-FAF', org: '示例眼底病影像科' },

        { metricKey: 'FAF_AREA_OS', date: '2024-07-02', carePhase: '年度复查', value: 4.30, unit: 'mm²', method: '30° SW-FAF', org: '示例眼底病影像科' },
        { metricKey: 'FAF_AREA_OS', date: '2026-10-12', carePhase: '低视力复评', value: 3.20, unit: 'mm²', method: '30° SW-FAF', org: '示例眼底病影像科' },

        /* 微视野与眼压 */
        { metricKey: 'MICROPERIMETRY_OD', date: '2024-07-02', carePhase: '年度复查', value: 11.4, unit: 'dB', method: 'MAIA 10-2', org: '示例眼底病影像科' },
        { metricKey: 'MICROPERIMETRY_OD', date: '2026-10-12', carePhase: '低视力复评', value: 9.8, unit: 'dB', method: 'MAIA 10-2', org: '示例眼底病影像科' },
        { metricKey: 'MICROPERIMETRY_OS', date: '2026-10-12', carePhase: '低视力复评', value: 9.1, unit: 'dB', method: 'MAIA 10-2', org: '示例眼底病影像科' },

        { metricKey: 'IOP_OD', date: '2025-06-26', carePhase: '年度复查', value: 16.2, unit: 'mmHg', method: '压平眼压计', org: '示例眼底病中心' },
        { metricKey: 'IOP_OD', date: '2026-10-12', carePhase: '低视力复评', value: 15.8, unit: 'mmHg', method: '压平眼压计', org: '示例眼底病中心' },
        { metricKey: 'IOP_OS', date: '2026-10-12', carePhase: '低视力复评', value: 16.4, unit: 'mmHg', method: '压平眼压计', org: '示例眼底病中心' },

        /* 低视力辅具与对比敏感度 */
        { metricKey: 'LOW_VISION_AID_DEPENDENCE_GRADE', date: '2022-05-19', carePhase: '基线评估', value: 2, unit: '级', method: '低视力门诊', org: '示例低视力康复门诊', note: '开始使用台式电子助视器' },
        { metricKey: 'LOW_VISION_AID_DEPENDENCE_GRADE', date: '2024-02-08', carePhase: '康复训练', value: 3, unit: '级', method: '低视力门诊', org: '示例低视力康复门诊', note: '加入盲杖与定向行走训练' },
        { metricKey: 'LOW_VISION_AID_DEPENDENCE_GRADE', date: '2026-06-03', carePhase: '复评记录', value: 3, unit: '级', method: '低视力门诊', org: '示例低视力康复门诊', note: '8× 便携电子助视器 + 450 nm 滤光镜 + 盲杖' },

        { metricKey: 'READING_SPEED_CPM', date: '2024-07-02', carePhase: '复评记录', value: 102, unit: '字/分', method: '台式助视器实测', org: '示例低视力康复门诊' },
        { metricKey: 'READING_SPEED_CPM', date: '2026-06-03', carePhase: '复评记录', value: 94, unit: '字/分', method: '台式助视器实测', org: '示例低视力康复门诊' },

        { metricKey: 'CONTRAST_SENSITIVITY_OU', date: '2024-07-02', carePhase: '年度复查', value: 1.15, unit: 'logCS', method: 'Pelli-Robson', org: '示例眼底病中心' },
        { metricKey: 'CONTRAST_SENSITIVITY_OU', date: '2026-10-12', carePhase: '低视力复评', value: 1.05, unit: 'logCS', method: 'Pelli-Robson', org: '示例眼底病中心' },

        { metricKey: 'GLARE_DISCOMFORT_DAYS_30D', date: '2025-07-20', carePhase: '夏季记录', value: 18, unit: '天/30天', method: '日常记录', org: '本人自记' },
        { metricKey: 'GLARE_DISCOMFORT_DAYS_30D', date: '2026-11-18', carePhase: '近期记录', value: 12, unit: '天/30天', method: '日常记录', org: '本人自记' }
      ],
      meds: [
        { name: '人工泪液（羧甲基纤维素钠滴眼液）', schedule: '长时间使用电子助视器后眼表干涩时按需使用（以处方为准）', since: '2024-01-10', note: '对症护眼' }
      ],
      visitPrep: [
        { kind: 'question', content: '2026-10 的 SD-OCT 椭圆体带（EZ）宽度 OD 为 1120 μm、FAF 残存岛 3.80 mm²，明年复查是否需要把视野改成 Humphrey 10-2 中心程序？', sourceRef: 'OCT/FAF 与视野台账', addedOn: '2026-11-18', answeredOn: null },
        { kind: 'question', content: '双眼轻度后囊下晶状体混浊目前对夜间车灯眩光有叠加影响，下一次随访如何评估观察节奏？', sourceRef: '晶状体前节随访与强光眩光记录', addedOn: '2026-11-19', answeredOn: null },
        { kind: 'genetic_question', content: '女儿（12 岁专性携带者）成年后若计划生育，遗传咨询门诊通常建议提前多久准备产前/植入前检测材料？', sourceRef: '家系携带者台账', addedOn: '2026-11-20', answeredOn: null }
      ],
      feelings: [
        { kind: 'work_commute', notedOn: '2026-11-16', topic: '职场通勤与使用盲杖的心理适应', body: '第一次在公司楼下把折叠盲杖拿出来的时候其实非常紧张，担心同事问东问西；但用顺手以后反而比硬扛着磕碰更有尊严。这条只给自己留着，不进复诊和 AI。', author: '本人', private: true }
      ],
      reports: [
        { reportKey: 'R-CHM-B1', title: 'CHM 基因 MLPA 外显子 6–8 缺失检测报告', kind: 'CHM基因检测报告', reportedOn: '2018-11-04', sourceState: '原件已登记', keyFinding: '检出 CHM 基因 Exon 6–8 半合子缺失。' },
        { reportKey: 'R-CHM-B2', title: '30° SW-FAF + SD-OCT 中心凹结构随访报告', kind: 'OCT与FAF影像', reportedOn: '2026-10-12', sourceState: '原件已登记', keyFinding: 'FAF 残存 RPE 岛 OD 3.80 mm² / OS 3.20 mm²；OCT EZ 宽度 OD 1120 μm / OS 980 μm，未见 CME。' }
      ],
      docs: [
        { name: '2018-11-04_CHM_MLPA_外显子6-8缺失原件.pdf', docType: '基因检测原件', docDate: '2018-11-04', state: '已核对' },
        { name: '2026-10-12_OCT_FAF_DICOM刻录光盘清单.pdf', docType: '影像原始数据', docDate: '2026-10-12', state: '已核对' },
        { name: '2026-06-03_低视力助视器验配与复评记录.pdf', docType: '康复评估单', docDate: '2026-06-03', state: '已登记' }
      ],
      hospitals: [
        { name: '示例国家级眼底病临床中心', dept: '遗传性视网膜变性专病门诊', contact: '每 6 个月预约同设备 ETDRS + OCT + FAF，复诊带 DICOM 光盘' },
        { name: '示例医院低视力康复中心', dept: '助视器验配与定向行走康复科', contact: '复评助视器倍率与 450 nm 滤光片' }
      ],
      savedTrials: [
        { nctId: 'NCT05892041', recordId: 'CTGOV:NCT05892041', tierLabel: '字段都对得上', matchedCount: 3, checkedCount: 3, unknownCount: 1, statusNote: 'RECRUITING（登记状态，未核实）' },
        { nctId: 'NCT04483440', recordId: 'CTGOV:NCT04483440', tierLabel: '字段都对得上', matchedCount: 2, checkedCount: 2, unknownCount: 2, statusNote: 'ACTIVE_NOT_RECRUITING（登记状态，未核实）' }
      ]
    }
  ]

  global.DEMO_DATA = {
    TODAY: TODAY,
    METRIC_GROUPS: METRIC_GROUPS,
    METRIC_DEFS: METRIC_DEFS,
    TRIAL_SAMPLES: TRIAL_SAMPLES,
    profiles: profiles
  }
})(typeof window !== 'undefined' ? window : globalThis)
