/* 36 号 · 疾病概要数据 · 无脉络膜症（CHM）
 *
 * 唯一源约定（docs/DISEASE-PRIMER.md §唯一源约定）：
 *   - 四段 id 固定 definition / evidence / landscape / trend，顺序不变；
 *   - 本文件自持四段，不委托 window.CHM_DEMO，不复制指南正文；
 *   - 只有病种名、目录编号、指南版本与已公开事实。
 *
 * 链接口径（36 号 §2.5）：original:true 必须声明 kind（pdf / fulltext / registry / dataset）；
 * 栏目页/详情页记 hub 且不得标 original；未取得原件的行给 original:false + secondaryUrl。
 * 每一行的出处与实测结果见 research/SOURCES-LEDGER.md。
 *
 * 本文件是演示原型的数据，医学口径属第 ② 层（解释），不生成任何针对个人的判断。
 */
window.DISEASE_PRIMER = {
  brand: '小夜宝 ChoroPal',
  name: '无脉络膜症',
  en: 'Choroideremia（CHM，CHM/REP1 相关）',
  updated: '2026-11-25',
  demo: true,
  sections: [
    {
      id: 'definition',
      title: '定义',
      intro: '无脉络膜症（choroideremia，CHM）是一种 X 连锁隐性遗传的脉络膜视网膜营养不良，由 X 染色体上的 CHM 基因致病变异引起；'
        + '该基因编码 Rab 护送蛋白 1（REP1），参与细胞内 Rab 蛋白的膜转运与修饰。'
        + '国内官方口径见《86 个罕见病病种诊疗指南（2025 年版）》（国家卫生健康委办公厅，2025-07-10 印发，病种在目录第 12 项、起始页 P63）——'
        + '本台只引用病种名、目录编号与版本，不复制该章正文。',
      points: [
        '谁会被累及：男性为主。女性若为杂合携带者，多数没有明显症状，少数在成年后出现夜盲或眼底色素改变——这就是本台把家系中的女性成员与家属也放进来的原因。',
        '典型经历的顺序（事实陈述，不是对某个人的预测）：儿童期起夜间或暗处视物困难 → 周边视野逐渐缩小 → 部分人在较晚阶段出现中心视力下降。中心视力在相当长时间里可以相对保留，但个体差异很大。',
        '眼底与检查上的常见表现：脉络膜与视网膜色素上皮的进行性萎缩、萎缩区可见脉络膜大血管与巩膜底色、残存相对完好的视网膜区域；视网膜电图与视野检查可显示相应改变。',
        '患病率口径：英文综述多引用约 1/50,000–1/100,000；不同人群与统计口径不同，本台不据此推算任何个人风险。',
        '遗传方式带来的实际差别：男性患者的女儿均为携带者、儿子不受影响；女性携带者每次妊娠传给下一代的概率需要由遗传咨询单独解释。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》· 无脉络膜症（目录第 12 项）', version: '2025-07-10 印发', original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: 'P63 起（目录所标起始页；结束页未取得）' },
        { org: 'NCBI Bookshelf（GeneReviews）', doc: 'GeneReviews · Choroideremia（NBK1337）', version: '在线版（更新日期待核）', original: true, kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1337/', page: '页码待核',
          note: '脚本访问被反爬校验页拦下，人工浏览器可读' },
        { org: 'Ther Adv Ophthalmol', doc: 'Choroideremia: from genetic and clinical phenotyping to gene therapy and future treatments（Mitsios 等）', version: '2018', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6311551/', page: '页码待核',
          note: '本台按检索返回的正文片段引用，未逐段通读' }
      ]
    },
    {
      id: 'evidence',
      title: '医学资料规范和指南情况',
      intro: '这个工作台里出现的每一条「该看什么、该记什么」，都应能追到下面某一份文件。'
        + '未取得原件的，在表里如实标出来，不假装看过；版本号必须写清——同一份文件隔一年，条目会变。',
      table: {
        head: ['机构', '文件', '版本 / 年份', '原件', '本台的用途'],
        rows: [
          ['国家卫生健康委办公厅',
            '《86 个罕见病病种诊疗指南（2025 年版）》· 无脉络膜症（目录第 12 项）',
            '2025-07-10 印发',
            { text: '已取得：官方 PDF', kind: 'pdf',
              url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf' },
            '中文官方定义、诊断与遗传咨询口径的依据；只引病种名/目录编号/版本，不引条文'],
          ['中华医学会眼科学分会眼视光学组 等',
            '《中国低视力康复临床指南（2021）》',
            '2021（中华眼视光学与视觉科学杂志 23(3):161-170）',
            { text: '已取得：官方 PDF', kind: 'pdf',
              url: 'https://lowvision.brivs.org/wp-content/uploads/2021/08/%E4%B8%AD%E5%9B%BD%E4%BD%8E%E8%A7%86%E5%8A%9B%E5%BA%B7%E5%A4%8D%E6%8C%87%E5%8D%972021.pdf' },
            '低视力评估、助视器类别与康复随访的依据（对应「辅具与阅读方式」页）'],
          ['NCBI Bookshelf（GeneReviews）',
            'GeneReviews · Choroideremia（NBK1337）',
            '在线版（更新日期待核）',
            { text: '已取得：在线全文页', kind: 'fulltext', url: 'https://www.ncbi.nlm.nih.gov/books/NBK1337/' },
            '表型、遗传方式与家系风险的英文综述依据'],
          ['OMIM',
            '#303100 CHOROIDEREMIA; CHM',
            '在线版（更新日期待核）',
            { text: '官方入口页（需自行点开核对）', kind: 'hub', url: 'https://omim.org/entry/303100',
              note: '条目页受反爬限制（本次实测 HTTP 403），本台未存档该页快照；仅作基因位点编号核对入口' },
            '基因位点与表型编号的交叉核对']
        ]
      },
      points: [
        '四条里没有一条被写成「指南推荐你怎么做」——文件给的是「通常怎么判断」，不是对某个人的方案。',
        '本台对未取得原件的文件只记「存在、大致讲什么」，不引用其具体条文；页码不明的写「页码待核」，不编。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》· 无脉络膜症', version: '2025-07-10 印发', original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: 'P63 起（结束页未取得）' },
        { org: '中华医学会眼科学分会眼视光学组 等', doc: '《中国低视力康复临床指南（2021）》', version: '2021', original: true, kind: 'pdf',
          url: 'https://lowvision.brivs.org/wp-content/uploads/2021/08/%E4%B8%AD%E5%9B%BD%E4%BD%8E%E8%A7%86%E5%8A%9B%E5%BA%B7%E5%A4%8D%E6%8C%87%E5%8D%972021.pdf', page: '页码待核' },
        { org: 'NCBI Bookshelf（GeneReviews）', doc: 'GeneReviews · Choroideremia（NBK1337）', version: '在线版（更新日期待核）', original: true, kind: 'fulltext',
          url: 'https://www.ncbi.nlm.nih.gov/books/NBK1337/', page: '页码待核' }
      ]
    },
    {
      id: 'landscape',
      title: '目前治疗全景概要',
      intro: '下面按「受累器官与病情轻重」列出文献与指南里出现过的手段类别。这是「世界上大致有哪些办法」的地图，'
        + '不是给你排的先后顺序，也不是可选项清单；手段只写类别，不写药名、剂量、疗程与手术指征。',
      groups: [
        {
          label: '一、以视功能受损为主时（夜盲、周边视野缩小带来的日常困难）',
          points: [
            '屈光矫正与助视器适配（光学类 / 电子类 / 非光学类三类）：验配前的屈光矫正与类别选择由低视力门诊或验配机构评估。',
            '低视力康复训练：助视器使用训练、定向行走与日常生活技能训练，内容按个人生活场景安排。',
            '环境与照明调整（对比度、照明方向与亮度、遮光与滤光）：属可自行尝试的适配类别，效果以本人自述记录为准。'
          ]
        },
        {
          label: '二、出现并发或伴随眼部问题时',
          points: [
            '眼科手术类处理（例如与晶状体相关的手术）：是否做、何时做由主诊医生评估，本台不写手术指征。',
            '眼底并发症的医学处理类别（如黄斑囊样水肿、脉络膜新生血管等情形的处理类别）：具体方案与时机属医生判断。'
          ]
        },
        {
          label: '三、病因层面的在研方向（尚未成为常规诊疗手段）',
          points: [
            '基因替代治疗（视网膜下注射）：处于临床研究阶段；是否可参加、能不能做属于医生与研究团队判断。',
            '小分子 / 其他分子策略：研究阶段，本台不写疗效与时间表。',
            '视网膜假体 / 人工视觉类手段：在特定外层视网膜条件下作为研究性手段被讨论。'
          ]
        },
        {
          label: '四、家系与生育相关',
          points: [
            '遗传咨询与家系成员筛查：X 连锁遗传方式下，家系中的女性成员与下一代风险需要单独解释。',
            '产前 / 植入前遗传学检测的咨询：属遗传咨询门诊的评估范围，本台只记「要问什么」，不给结论。'
          ]
        }
      ],
      points: [
        '排列口径：本台是非肿瘤慢性遗传病病种，按受累器官与病情轻重排列（与文件章节的展开顺序一致），不是疗效排序、不是先后顺序。',
        '以上是文献与指南里列出的手段类别，按受累器官与病情轻重排列，不代表任何一项适合你。选哪一个，这一句需要问你的医生。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》· 无脉络膜症', version: '2025-07-10 印发', original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: 'P63 起（结束页未取得）' },
        { org: '中华医学会眼科学分会眼视光学组 等', doc: '《中国低视力康复临床指南（2021）》', version: '2021', original: true, kind: 'pdf',
          url: 'https://lowvision.brivs.org/wp-content/uploads/2021/08/%E4%B8%AD%E5%9B%BD%E4%BD%8E%E8%A7%86%E5%8A%9B%E5%BA%B7%E5%A4%8D%E6%8C%87%E5%8D%972021.pdf', page: '页码待核' },
        { org: 'Ther Adv Ophthalmol', doc: 'Choroideremia: from genetic and clinical phenotyping to gene therapy and future treatments（Mitsios 等）', version: '2018', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6311551/', page: '页码待核' },
        { org: 'Clin Ophthalmol', doc: 'Choroideremia: Update On Clinical Features And Emerging Treatments', version: '2019', original: true, kind: 'fulltext',
          url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6874149/', page: '页码待核' },
        { org: 'Expert Opin Biol Ther', doc: 'Gene therapy for choroideremia: progress, potential and pitfalls', version: '2025-03', original: false,
          secondaryUrl: 'https://pubmed.ncbi.nlm.nih.gov/39893699/', note: '未取得原件，据 PubMed 摘要页；只引「仍在研究阶段」这一状态，不引疗效数字' }
      ]
    },
    {
      id: 'trend',
      title: '发展趋势',
      intro: '这一段只写已经发生的事：哪份文件换了版本、哪一天印发、登记平台上检索到多少条、章节结构有什么变化。'
        + '不写预测，不做评价，也不给任何倾向。',
      points: [
        '目录与指南更替：2023-09 国家卫生健康委等部门发布《第二批罕见病目录》，纳入 86 种罕见病；2025-07-10 国家卫生健康委办公厅印发《86 个罕见病病种诊疗指南（2025 年版）》，覆盖该目录 86 个病种，无脉络膜症在目录第 12 项（起始页 P63）。',
        '指南结构：该版按病种分章，章内条目包含概述、病因和流行病学、临床表现、辅助检查、诊断、鉴别诊断、治疗、临床管理、遗传咨询及产前筛查的建议、诊疗流程（只记结构存在，不引条文）。',
        '在研登记的规模与阶段分布：截至 2026-11-25，ClinicalTrials.gov 以 query.cond=Choroideremia 检索到 34 条登记记录；按试验分期计，I 期 2 条、II 期 4 条、I+II 期 5 条、III 期 2 条，其余 21 条为观察性研究、器械/视网膜假体研究或未标注分期。',
        '同一登记库中的时间点事实：视网膜下注射的基因替代治疗试验 NCT01461213 于 2011-10 登记启动，2026-11-25 检索时状态为 Completed；NCT03496012（III 期）与 NCT03507686（II 期）同为 Completed。',
        '公开文件的可及性变化：2021-03 起《中国低视力康复临床指南（2021）》以期刊论文形式发表并公开 PDF（中华眼视光学与视觉科学杂志 23(3):161-170），成为国内低视力康复的公开中文依据。'
      ],
      sources: [
        { org: '国家卫生健康委办公厅', doc: '《86 个罕见病病种诊疗指南（2025 年版）》', version: '2025-07-10 印发', original: true, kind: 'pdf',
          url: 'https://www.nhc.gov.cn/yzygj/c100068/202507/5b3f41180a42465eb9eec34597bacaf2/files/86%E4%B8%AA%E7%BD%95%E8%A7%81%E7%97%85%E7%97%85%E7%A7%8D%E8%AF%8A%E7%96%97%E6%8C%87%E5%8D%97%EF%BC%882025%E5%B9%B4%E7%89%88%EF%BC%89-20250709181724664.pdf',
          page: 'P63 起（结束页未取得）' },
        { org: 'ClinicalTrials.gov', doc: '登记库检索入口（query.cond=Choroideremia）', version: '检索日 2026-11-25', original: true, kind: 'registry',
          url: 'https://clinicaltrials.gov/search?cond=Choroideremia',
          note: '自采检索结果，未存档快照；数量与阶段分布为检索当日所见' },
        { org: '北京协和医院', doc: '〈国家卫生健康委发布我国第二批罕见病诊疗指南〉发布稿', version: '2025-07-11', original: false,
          secondaryUrl: 'https://www.pumch.cn/detail/42283.html', note: '未取得指南原件之处的佐证；医院发布稿不是指南原件' },
        { org: '人民日报健康客户端', doc: '〈立体化展示诊疗流程，86 个罕见病病种诊疗指南（2025 年版）发布〉', version: '2025-07-12', original: false,
          secondaryUrl: 'https://news.qq.com/rain/a/20250712A03TI200', note: '未取得原件，据二次来源；仅用于说明章节结构' },
        { org: '中华医学会眼科学分会眼视光学组 等', doc: '《中国低视力康复临床指南（2021）》', version: '2021', original: true, kind: 'pdf',
          url: 'https://lowvision.brivs.org/wp-content/uploads/2021/08/%E4%B8%AD%E5%9B%BD%E4%BD%8E%E8%A7%86%E5%8A%9B%E5%BA%B7%E5%A4%8D%E6%8C%87%E5%8D%972021.pdf', page: '页码待核' }
      ]
    }
  ]
}
