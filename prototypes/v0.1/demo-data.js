/* 演示数据 · 无脉络膜症（CHM）· 小夜宝 ChoroPal v0.1
 *
 * 全部内容为**虚构演示数据**，不含任何真实病历、真实姓名、真实报告编号。
 * 两套档案：
 *   A = 早期（夜盲为主、视力尚好、检查记录少）
 *   B = 中后期（视野明显缩小、记录多、辅具多）
 * 切换档案时整页联动重取本对象，不串档（原型内 currentProfileKey 唯一，页面状态随档重建）。
 *
 * 数据形状刻意分成三层，便于将来接生产库：
 *   ① 事实层：centralVision / visualField / scenes / aids / carePrep（每条带日期与来源说明）
 *   ② 可比组：同一指标换设备/换方法 = 新 comparableGroup，跨组不连线
 *   ③ 读模型：指标卡与一图秀都由 ①② 现算，不另存一份数值
 */
window.CHM_DEMO = {
  meta: {
    demo: true,
    version: '0.1.0',
    generatedAt: '2026-11-25',
    notice: '本文件全部为虚构演示数据，用于原型验证；不构成任何个人的检查记录或医学依据。'
  },
  defaultProfile: 'A',

  /* 指标目录：分组顺序在指标页与一图秀共用（同一口径） */
  metricCatalog: [
    { categoryId: 'central', categoryLabel: '中心视力', items: [
      { code: 'VA-OD', label: '中心视力 · 右眼（OD）', short: 'VA-OD', unit: 'logMAR', cat: 'va',
        comparableGroup: 'ETDRS-4m', device: 'ETDRS 4m 灯箱', note: '小数为常用读法时换算可自行做，本台不改写原值' },
      { code: 'VA-OS', label: '中心视力 · 左眼（OS）', short: 'VA-OS', unit: 'logMAR', cat: 'va',
        comparableGroup: 'ETDRS-4m', device: 'ETDRS 4m 灯箱', note: '与右眼同设备同方法，可各自成线，不与视野同轴比较' }
    ] },
    { categoryId: 'field', categoryLabel: '视野', items: [
      { code: 'VF-MD-OD', label: '视野平均偏差 · 右眼（OD）', short: 'MD-OD', unit: 'dB', cat: 'field',
        comparableGroup: 'HVF-30-2', device: 'Humphrey 30-2（SITA-Fast）', note: 'MD 是设备给出的指数，不同设备与程序不可比' },
      { code: 'VF-MD-OS', label: '视野平均偏差 · 左眼（OS）', short: 'MD-OS', unit: 'dB', cat: 'field',
        comparableGroup: 'HVF-30-2', device: 'Humphrey 30-2（SITA-Fast）', note: '同一可比组内连线；换设备另成组' }
    ] }
  ],

  /* 场景字典：夜盲/暗适应按场景记录，不做综合评分 */
  sceneDict: [
    { id: 'night-travel', label: '夜间出行', hint: '例如：天黑后走路、过马路、找门牌' },
    { id: 'indoor-dim', label: '室内弱光', hint: '例如：只开一盏灯的走廊、餐厅、影院' },
    { id: 'unfamiliar', label: '陌生环境', hint: '例如：第一次去的地方、台阶与障碍物不明' }
  ],
  sceneOutcomes: [
    { id: 'cope', label: '可以应付' },
    { id: 'hard', label: '吃力' },
    { id: 'gaveup', label: '放弃原计划' }
  ],
  aidCategories: [
    { id: 'optical', label: '光学类' },
    { id: 'electronic', label: '电子类' },
    { id: 'nonOptical', label: '非光学类' }
  ],

  profiles: [
    /* ---------------- 档案 A：早期 ---------------- */
    {
      key: 'A',
      label: '档案 A · 早期（夜盲为主，视力尚好）',
      isDemo: true,
      badge: '演示档案 A',
      person: {
        sex: '男',
        ageBand: '30–39 岁',
        firstVisitYear: 2019,
        geneNote: '演示：CHM 基因致病变异，家系中另有 1 位男性成员有类似夜间视物困难',
        familyNote: '演示：母亲无明显症状；妹妹尚未做携带者检测'
      },
      visit: { last: '2026-04-08', lastLabel: '最近一次眼科复查', next: '2026-10-15', nextLabel: '下次复查（视野 + 眼底）' },
      centralVision: [
        { id: 'A-va-od', code: 'VA-OD', eye: 'OD', device: 'ETDRS 4m 灯箱', unit: 'logMAR', comparableGroup: 'ETDRS-4m',
          points: [
            { date: '2025-03-11', value: -0.10, source: '演示：门诊视力检查单（左起第 3 行）' },
            { date: '2026-04-08', value: -0.08, source: '演示：门诊视力检查单（左起第 3 行）' }
          ] },
        { id: 'A-va-os', code: 'VA-OS', eye: 'OS', device: 'ETDRS 4m 灯箱', unit: 'logMAR', comparableGroup: 'ETDRS-4m',
          points: [
            { date: '2025-03-11', value: -0.10, source: '演示：门诊视力检查单（左起第 3 行）' },
            { date: '2026-04-08', value: -0.10, source: '演示：门诊视力检查单（左起第 3 行）' }
          ] }
      ],
      visualField: [
        { id: 'A-vf-md-od', code: 'VF-MD-OD', eye: 'OD', device: 'Humphrey 30-2（SITA-Fast）', unit: 'dB', comparableGroup: 'HVF-30-2',
          points: [ { date: '2026-04-08', value: -3.1, source: '演示：视野报告首页（MD 行）' } ] },
        { id: 'A-vf-md-os', code: 'VF-MD-OS', eye: 'OS', device: 'Humphrey 30-2（SITA-Fast）', unit: 'dB', comparableGroup: 'HVF-30-2',
          points: [ { date: '2026-04-08', value: -2.4, source: '演示：视野报告首页（MD 行）' } ] },
        { id: 'A-vf-area', code: 'VF-AREA', eye: 'OU', device: 'Goldmann 手动视野（III4e）', unit: '%', comparableGroup: 'GOLDMANN-III4e',
          label: '剩余视野面积（机构估算）',
          points: [ { date: '2024-06-02', value: 92, source: '演示：手动视野记录（医师手绘草图旁注）' } ],
          crossDeviceNote: '与 Humphrey 的 MD 不是同一设备、也不是同一量纲，本台不与上面两条连线。' }
      ],
      scenes: [
        { id: 'A-s1', date: '2026-05-18', scene: 'night-travel', outcome: 'hard', company: '独自',
          aids: ['手机手电筒'], note: '演示：小区路灯坏了两盏，走到门口花了平时两倍时间' },
        { id: 'A-s2', date: '2026-04-30', scene: 'indoor-dim', outcome: 'cope', company: '家人陪同',
          aids: ['手机手电筒'], note: '演示：餐厅只开氛围灯，看菜单要靠手机补光' },
        { id: 'A-s3', date: '2026-03-22', scene: 'unfamiliar', outcome: 'hard', company: '家人陪同',
          aids: [], note: '演示：第一次去的商场，台阶与扶手颜色相近，没看清' },
        { id: 'A-s4', date: '2026-02-14', scene: 'night-travel', outcome: 'cope', company: '独自',
          aids: ['头灯'], note: '演示：带了自己买的头灯，路上顺利' }
      ],
      aids: [
        { id: 'A-a1', type: '手机手电筒 / 补光', category: 'nonOptical', scene: '夜间出行、室内弱光', since: '2025-11',
          effectNote: '自述：近距离补光有用，远处还是看不清门牌', active: true },
        { id: 'A-a2', type: '手机放大 / 屏幕放大', category: 'electronic', scene: '看菜单、看说明', since: '2024-08',
          effectNote: '自述：看短文本够用，长文容易找不到行', active: true }
      ],
      readingModes: [
        { mode: '手机屏幕放大看短文本', detail: '把屏幕放大到能看清一行字', effectNote: '自述：看菜单、看消息够用，长文容易丢行' },
        { mode: '打印大字版', detail: '把要看的说明打印成 A4 大字', effectNote: '自述：一两页的文档还行，翻页麻烦' }
      ],
      carePrep: {
        visitQuestions: [
          { id: 'A-q1', text: '这次视野的 MD 从 -3.1 到 -2.4（另一只眼），是不是同一台机器做的？', sourceNote: '对应本台：视野两条记录' },
          { id: 'A-q2', text: '夜间出行越来越吃力，低视力门诊能不能做助视器验配？', sourceNote: '对应本台：场景记录 3 条' },
          { id: 'A-q3', text: '下次复查要不要同时做 OCT？', sourceNote: '演示：本人想确认的项目' }
        ],
        geneticQuestions: [
          { id: 'A-g1', text: '妹妹要不要做携带者检测？做了以后对她生育计划有什么影响？', sourceNote: '对应本台：家系说明' },
          { id: 'A-g2', text: '家系里还有一位男性亲属有类似症状，怎么把他也纳入随访？', sourceNote: '对应本台：家系说明' }
        ],
        bringFiles: ['最近一次视野报告（演示）', '最近一次视力检查单（演示）', '基因检测报告（演示）']
      },
      events: [
        { date: '2025-03-11', kind: 'visit', label: '眼科复查' },
        { date: '2026-04-08', kind: 'exam', label: '视野 + 视力' },
        { date: '2026-10-15', kind: 'plan', label: '下次复查' }
      ]
    },

    /* ---------------- 档案 B：中后期 ---------------- */
    {
      key: 'B',
      label: '档案 B · 中后期（视野明显缩小）',
      isDemo: true,
      badge: '演示档案 B',
      person: {
        sex: '男',
        ageBand: '50–59 岁',
        firstVisitYear: 2011,
        geneNote: '演示：CHM 基因致病变异，家系中 3 代有男性成员受累',
        familyNote: '演示：女儿为携带者，已做过一次遗传咨询'
      },
      visit: { last: '2026-06-03', lastLabel: '最近一次低视力门诊', next: '2026-12-09', nextLabel: '下次复查（视野 + 助视器复评）' },
      centralVision: [
        { id: 'B-va-od', code: 'VA-OD', eye: 'OD', device: 'ETDRS 4m 灯箱', unit: 'logMAR', comparableGroup: 'ETDRS-4m',
          points: [
            { date: '2022-05-19', value: 0.32, source: '演示：门诊视力检查单' },
            { date: '2023-06-14', value: 0.38, source: '演示：门诊视力检查单' },
            { date: '2024-07-02', value: 0.42, source: '演示：门诊视力检查单' },
            { date: '2025-06-26', value: 0.46, source: '演示：门诊视力检查单' },
            { date: '2026-06-03', value: 0.48, source: '演示：低视力门诊视力检查单' }
          ] },
        { id: 'B-va-os', code: 'VA-OS', eye: 'OS', device: 'ETDRS 4m 灯箱', unit: 'logMAR', comparableGroup: 'ETDRS-4m',
          points: [
            { date: '2022-05-19', value: 0.36, source: '演示：门诊视力检查单' },
            { date: '2023-06-14', value: 0.40, source: '演示：门诊视力检查单' },
            { date: '2024-07-02', value: 0.46, source: '演示：门诊视力检查单' },
            { date: '2025-06-26', value: 0.50, source: '演示：门诊视力检查单' },
            { date: '2026-06-03', value: 0.52, source: '演示：低视力门诊视力检查单' }
          ] }
      ],
      visualField: [
        { id: 'B-vf-md-od', code: 'VF-MD-OD', eye: 'OD', device: 'Humphrey 30-2（SITA-Fast）', unit: 'dB', comparableGroup: 'HVF-30-2',
          points: [
            { date: '2022-05-19', value: -18.4, source: '演示：视野报告（MD 行）' },
            { date: '2024-07-02', value: -21.0, source: '演示：视野报告（MD 行）' },
            { date: '2025-06-26', value: -23.2, source: '演示：视野报告（MD 行）' },
            { date: '2026-06-03', value: -24.7, source: '演示：视野报告（MD 行）' }
          ] },
        { id: 'B-vf-md-os', code: 'VF-MD-OS', eye: 'OS', device: 'Humphrey 30-2（SITA-Fast）', unit: 'dB', comparableGroup: 'HVF-30-2',
          points: [
            { date: '2022-05-19', value: -16.2, source: '演示：视野报告（MD 行）' },
            { date: '2024-07-02', value: -19.4, source: '演示：视野报告（MD 行）' },
            { date: '2025-06-26', value: -21.8, source: '演示：视野报告（MD 行）' },
            { date: '2026-06-03', value: -23.5, source: '演示：视野报告（MD 行）' }
          ] },
        { id: 'B-vf-area', code: 'VF-AREA', eye: 'OU', device: 'Goldmann 手动视野（III4e）', unit: '%', comparableGroup: 'GOLDMANN-III4e',
          label: '剩余视野面积（机构估算）',
          points: [
            { date: '2022-05-19', value: 18, source: '演示：手动视野草图旁注' },
            { date: '2025-06-26', value: 12, source: '演示：手动视野草图旁注' }
          ],
          crossDeviceNote: '与 Humphrey 的 MD 不是同一设备、也不是同一量纲：本台不与上面两条连线，只在「视野」页单独成组显示。' }
      ],
      scenes: [
        { id: 'B-s1', date: '2026-06-20', scene: 'unfamiliar', outcome: 'gaveup', company: '家人陪同',
          aids: ['盲杖'], note: '演示：去新的政务大厅，问询台没找到，改天再来' },
        { id: 'B-s2', date: '2026-06-11', scene: 'night-travel', outcome: 'gaveup', company: '家人陪同',
          aids: ['盲杖', '头灯'], note: '演示：晚饭后天已黑，放弃去超市，改为次日白天' },
        { id: 'B-s3', date: '2026-05-28', scene: 'indoor-dim', outcome: 'hard', company: '独自',
          aids: ['便携电子助视器'], note: '演示：走廊只开一盏灯，靠助视器看清门牌号' },
        { id: 'B-s4', date: '2026-05-09', scene: 'night-travel', outcome: 'hard', company: '独自',
          aids: ['头灯', '盲杖'], note: '演示：走熟悉路线，靠头灯照路沿' },
        { id: 'B-s5', date: '2026-04-17', scene: 'indoor-dim', outcome: 'cope', company: '独自',
          aids: ['台式电子助视器'], note: '演示：在家看说明书，台式的够用' },
        { id: 'B-s6', date: '2026-03-30', scene: 'unfamiliar', outcome: 'hard', company: '家人陪同',
          aids: ['便携电子助视器'], note: '演示：医院新楼电梯按钮不熟悉，靠家人指位' },
        { id: 'B-s7', date: '2026-02-21', scene: 'night-travel', outcome: 'cope', company: '家人陪同',
          aids: ['头灯', '盲杖'], note: '演示：有人陪同，走慢一些可以完成' },
        { id: 'B-s8', date: '2026-01-15', scene: 'indoor-dim', outcome: 'hard', company: '独自',
          aids: ['滤光镜片'], note: '演示：商场灯光反光强，戴滤光片好些，但仍吃力' },
        { id: 'B-s9', date: '2025-12-05', scene: 'unfamiliar', outcome: 'cope', company: '家人陪同',
          aids: ['便携电子助视器', '盲杖'], note: '演示：提前让人带着走了一遍路线' }
      ],
      aids: [
        { id: 'B-a1', type: '台式电子助视器', category: 'electronic', scene: '居家阅读、看说明书与账单', since: '2019-03',
          effectNote: '自述：读长文最稳，但只能在固定位置用', active: true },
        { id: 'B-a2', type: '便携电子助视器', category: 'electronic', scene: '外出看门牌、菜单、标签', since: '2021-09',
          effectNote: '自述：看清门牌号有帮助，电量与对焦要花时间', active: true },
        { id: 'B-a3', type: '滤光镜片（套镜）', category: 'optical', scene: '强光与反光环境', since: '2020-05',
          effectNote: '自述：商场反光时舒服一些，但整体变暗', active: true },
        { id: 'B-a4', type: '阅读裂口器', category: 'nonOptical', scene: '读纸质长文时定位行', since: '2022-11',
          effectNote: '自述：容易串行的问题改善明显', active: true },
        { id: 'B-a5', type: '盲杖', category: 'nonOptical', scene: '陌生路面、台阶与夜间出行', since: '2024-02',
          effectNote: '自述：敢独自走一段了，但还不敢过没有声音提示的路口', active: true }
      ],
      readingModes: [
        { mode: '台式电子助视器读纸质', detail: '固定位置、放大 6–8 倍', effectNote: '自述：长文最稳，但坐姿受限、只能在桌前用' },
        { mode: '便携助视器看标签与门牌', detail: '随身带、单手举着看短目标', effectNote: '自述：短目标可用，找焦距要花时间' },
        { mode: '听书 / 语音播报', detail: '把长文改成听', effectNote: '自述：省力，但要回头找某一段不方便' }
      ],
      carePrep: {
        visitQuestions: [
          { id: 'B-q1', text: '现在的助视器放大倍率还够吗？要不要复评？', sourceNote: '对应本台：辅具清单 5 条' },
          { id: 'B-q2', text: '夜间出行基本放弃了，有没有出行训练或定向行走的资源？', sourceNote: '对应本台：场景记录 4 条夜间出行' },
          { id: 'B-q3', text: '视野 MD 这几年一直在降，下一次复查间隔要不要调整？', sourceNote: '对应本台：视野 4 次记录' },
          { id: 'B-q4', text: '女儿是携带者，她生育前的遗传咨询该找谁、要带什么材料？', sourceNote: '对应本台：遗传咨询清单' }
        ],
        geneticQuestions: [
          { id: 'B-g1', text: '携带者的孩子风险怎么解释才不会说错？', sourceNote: '演示：本人希望当面确认' },
          { id: 'B-g2', text: '产前检测与植入前检测在这个家系里分别要满足什么条件？', sourceNote: '演示：属遗传咨询门诊评估范围' },
          { id: 'B-g3', text: '家系里第三代要不要现在就开始随访？', sourceNote: '演示：家系说明' }
        ],
        bringFiles: ['近三年视野报告（演示）', '助视器验配记录（演示）', '基因检测报告（演示）', '家系图（演示，本人手绘）']
      },
      events: [
        { date: '2022-05-19', kind: 'exam', label: '视野 + 视力' },
        { date: '2023-06-14', kind: 'visit', label: '眼科复查' },
        { date: '2024-02-08', kind: 'aid', label: '盲杖训练' },
        { date: '2024-07-02', kind: 'exam', label: '视野 + 视力' },
        { date: '2025-06-26', kind: 'exam', label: '视野 + 视力' },
        { date: '2026-06-03', kind: 'exam', label: '低视力门诊' },
        { date: '2026-12-09', kind: 'plan', label: '下次复查' }
      ]
    }
  ]
}
