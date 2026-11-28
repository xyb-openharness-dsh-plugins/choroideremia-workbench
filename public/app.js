/* 小脉络宝 ChmPal · 无脉络膜症（Choroideremia，CHM · 罕见病 R3 #12）患者与家系工作台前端核心
 * 严格遵守：
 *  1. 仅使用 style.css / primer.css / page-view.css 已定义类（未定义 CSS 类 = 0）；
 *  2. 9 大随访指标分组（24 项指标）+ 3D 翻转卡 + 5 刻度一图秀（padR=168 右侧非重叠末端标签 + 3 泳道 + 3 项离散散点 chartMode:'dots' 不连线）；
 *  3. 表达面（夜盲与暗适应场景、辅具自述）与指标面（同设备中心视力/视野/OCT/FAF）两列并置，零因果推断、零综合总评；
 *  4. 顶部与底部 add-treatment 按钮 + <dialog> 落库 SQLite；
 *  5. 临床研究粗筛走 window.TRIAL_MATCH；私密记录走三出口隔离。
 */
;(function () {
  'use strict'

  var APP_INFO = { version: '__VERSION_DISPLAY__', build: '__BUILD_DATE__' }
  var THEMES = ['healing-paper', 'clinical-sage', 'dawn-clarity', 'night-paper']

  var NAV_ITEMS = [
    { key: 'dashboard', label: '看板', sub: '表达面与指标面并置', subs: [{ key: 'overview', label: '全景并置总览' }, { key: 'alerts', label: '多模态轨道与复诊提醒' }] },
    { key: 'metrics', label: '指标', sub: '9大分组与3D翻转卡', subs: [{ key: 'cards', label: '9组指标卡（点击翻转）' }, { key: 'table', label: '全部测量明细' }] },
    { key: 'timeline', label: '一图秀', sub: '多指标趋势与离散散点', subs: [{ key: 'chart', label: '多指标一图秀' }, { key: 'discrete', label: '离散分级轨（夜盲/视野/辅具）' }] },
    { key: 'treatment', label: '基因与夜盲/康复', sub: 'CHM基因与并置记录', subs: [{ key: 'regimen_plan', label: '辅具适配与康复历程' }, { key: 'genetic_profile', label: 'CHM/REP1 基因与家系原话' }, { key: 'nyctalopia_scenes', label: '夜盲场景表达面与视野并置台账' }] },
    { key: 'care', label: '视野影像与辅具家系', sub: '设备可比组与独立轨道', subs: [{ key: 'visual_field', label: '视野检查（按设备拆可比组）' }, { key: 'retinal_imaging', label: 'OCT / FAF / ERG 影像轨道' }, { key: 'low_vision_aids', label: '低视力辅具（光学/电子/非光学）' }, { key: 'family_carriers', label: 'X 连锁家系携带者与遗传咨询' }] },
    { key: 'trials', label: '临床研究', sub: 'CHM 精准粗筛', subs: [{ key: 'match', label: '临床研究粗筛对照' }, { key: 'saved', label: '已收藏待问' }] },
    { key: 'records', label: '资料与报告', sub: '基因/视野/DICOM/解析', subs: [{ key: 'docs', label: '报告与原件' }, { key: 'meds', label: '照处方抄录滴眼液/药物' }, { key: 'hospitals', label: '就诊医院与专科门诊' }, { key: 'import', label: '本机文本抽取' }] },
    { key: 'visits', label: '复诊与私密', sub: '问题清单与私密区', subs: [{ key: 'prep', label: '复诊与遗传咨询问题清单' }, { key: 'feelings', label: '个人/家属私密感受（三出口隔离）' }] }
  ]

  var state = {
    profileId: 'profile-a',
    page: 'dashboard',
    sub: {
      dashboard: 'overview',
      metrics: 'cards',
      timeline: 'chart',
      treatment: 'regimen_plan',
      care: 'visual_field',
      trials: 'match',
      records: 'docs',
      visits: 'prep'
    },
    sel: ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE'],
    range: 'all',
    showEpisodes: true,
    pinnedPoint: null,
    flipped: {},
    themeIdx: 0,
    largeFont: false,
    trialPrefs: { type: 'all', region: 'all', subtype: 'all', keyword: '' },
    trialRecords: null,
    trialSnapshotTotal: 6,
    lastImportCandidates: []
  }

  function $(sel, root) { return (root || document).querySelector(sel) }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)) }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;')
  }

  function data() { return window.DEMO_DATA || { TODAY: '2026-11-28', METRIC_DEFS: [], METRIC_GROUPS: [], TRIAL_SAMPLES: [], profiles: [] } }

  function currentProfile() {
    var ps = data().profiles || []
    for (var i = 0; i < ps.length; i++) if (ps[i].id === state.profileId) return ps[i]
    return ps[0] || { id: 'empty', name: '未建档', labs: [], treatments: [] }
  }

  function metricDefs() { return data().METRIC_DEFS || [] }
  function metricGroups() { return data().METRIC_GROUPS || [] }
  function defOf(key) {
    var ds = metricDefs()
    for (var i = 0; i < ds.length; i++) if (ds[i].key === key) return ds[i]
    return null
  }

  function filterPublicRecords(rows) {
    return (Array.isArray(rows) ? rows : []).filter(function (r) { return r && !r.private && !r.is_private })
  }

  function countPrivateRecords(prof) {
    if (!prof) return 0
    var buckets = [prof.feelings, prof.labs, prof.nyctalopiaSceneLogs, prof.visualFieldExams, prof.retinalImagingScreens, prof.lowVisionAidLogs, prof.familyCarrierScreens, prof.visitPrep, prof.reports, prof.docs, prof.meds]
    var n = 0
    for (var i = 0; i < buckets.length; i++) {
      var arr = buckets[i] || []
      for (var j = 0; j < arr.length; j++) if (arr[j] && (arr[j].private || arr[j].is_private)) n++
    }
    return n
  }

  function dayDiff(fromIso, toIso) {
    if (!fromIso || !toIso) return null
    var a = Date.parse(fromIso + 'T00:00:00'), b = Date.parse(toIso + 'T00:00:00')
    if (!isFinite(a) || !isFinite(b)) return null
    return Math.round((b - a) / 86400000)
  }

  function fmtNum(v, dec) {
    if (v == null || !isFinite(Number(v))) return '—'
    var n = Number(v)
    return dec != null ? n.toFixed(dec) : String(n)
  }

  function isDiscrete(def) {
    return Boolean(def && (def.discrete || def.chartMode === 'dots' || def.chartMode === 'discrete_node'))
  }

  function shortTitleOf(def) {
    if (!def) return ''
    return def.shortTitle || def.title
  }

  function rangeCutoff(rangeKey) {
    var today = data().TODAY || '2026-11-28'
    var ms = Date.parse(today + 'T00:00:00')
    if (rangeKey === '3m') return ms - 92 * 86400000
    if (rangeKey === '6m') return ms - 183 * 86400000
    if (rangeKey === '1y') return ms - 366 * 86400000
    return 0
  }

  function labsFor(prof, key, rangeKey) {
    var cut = rangeCutoff(rangeKey || 'all')
    return filterPublicRecords(prof.labs).filter(function (l) {
      if (l.metricKey !== key || l.value == null || !isFinite(Number(l.value))) return false
      if (!cut || !l.date) return true
      return Date.parse(l.date + 'T00:00:00') >= cut
    }).sort(function (a, b) { return String(a.date || '').localeCompare(String(b.date || '')) })
  }

  function smoothPath(pts) {
    if (!pts.length) return ''
    if (pts.length === 1) return 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    var d = 'M' + pts[0].x.toFixed(1) + ',' + pts[0].y.toFixed(1)
    for (var i = 1; i < pts.length; i++) {
      var prev = pts[i - 1], cur = pts[i]
      var mx = ((prev.x + cur.x) / 2).toFixed(1)
      d += ' C' + mx + ',' + prev.y.toFixed(1) + ' ' + mx + ',' + cur.y.toFixed(1) + ' ' + cur.x.toFixed(1) + ',' + cur.y.toFixed(1)
    }
    return d
  }

  function swimColor(kind) {
    var map = {
      low_vision_aid_fitting: '#1e5a8a',
      orientation_mobility_training: '#2f855a',
      lighting_filter_adapt: '#0f766e',
      anterior_cataract_care: '#6b4c9a',
      macular_complication_care: '#c05621',
      genetic_counseling: '#b7791f'
    }
    return map[kind] || '#4a6078'
  }

  function courseKindLabel(kind) {
    var map = {
      low_vision_aid_fitting: '低视力助视器适配（光学/电子/非光学）',
      orientation_mobility_training: '盲杖与定向行走（O&M）康复训练',
      lighting_filter_adapt: '照明、遮光与滤光环境适配',
      anterior_cataract_care: '伴随晶状体/前节随访观察',
      macular_complication_care: '黄斑伴随问题随访记录',
      genetic_counseling: 'X 连锁家系遗传咨询与建档',
      other: '其他眼科/康复随访记录'
    }
    return map[kind] || kind || '随访记录'
  }

  function sceneKindLabel(kind) {
    var map = {
      night_travel: '夜间出行',
      indoor_dim: '室内弱光',
      unfamiliar_place: '陌生环境'
    }
    return map[kind] || kind || '暗处场景'
  }

  function aidCategoryLabel(cat) {
    var map = {
      optical: '光学类',
      electronic: '电子类',
      non_optical: '非光学类'
    }
    return map[cat] || cat || '其他类'
  }

  function showToast(msg) {
    var el = $('#toast')
    if (!el) return
    el.textContent = msg
    el.classList.add('show')
    clearTimeout(showToast._t)
    showToast._t = setTimeout(function () { el.classList.remove('show') }, 2600)
  }

  function postDraftToAgent(prompt) {
    if (window.parent !== window) {
      window.parent.postMessage({ type: 'choroideremia:agent-draft', prompt: prompt }, window.location.origin)
      showToast('已将脱敏复诊草稿发送到右侧 AI 会话（只填不自动发送）')
      return
    }
    var pane = $('#agent-pane'), inp = $('#agent-input')
    if (pane) pane.classList.remove('collapsed')
    if (inp) { inp.value = prompt; inp.focus() }
    showToast('脱敏草稿已填入 AI 演示坞输入框（不含私密记录）')
  }

  function buildVisitDraft(prof) {
    var gp = prof.chmRecord || {}
    var lines = [
      '【小脉络宝 ChmPal · 无脉络膜症（CHM）复诊与遗传咨询客观摘要（已排除全部私密记录）】',
      '随访对象：' + prof.name + (prof.ageYears != null ? '（' + prof.ageYears + '岁）' : ''),
      '档案标签：' + (prof.tag || '—'),
      'CHM / REP1 基因报告原话：' + (gp.geneSymbolText || '未登记') + '；' + (gp.variantVerbatimText || ''),
      '家系携带者情况原话：' + (gp.familyCarrierSummary || '未登记'),
      '最新核心眼科与日常表现指标（表达面与检查面并列）：'
    ]
    var keys = ['BCVA_LOGMAR_OD', 'BCVA_LOGMAR_OS', 'VF_MD_OD', 'VF_MD_OS', 'VISUAL_FIELD_RING_GRADE', 'NYCTALOPIA_MOBILITY_GRADE', 'NIGHT_HARD_EPISODES_30D', 'OCT_CMT_OD', 'OCT_EZ_WIDTH_OD', 'FAF_AREA_OD', 'FAF_AREA_OS', 'LOW_VISION_AID_DEPENDENCE_GRADE', 'READING_SPEED_CPM']
    for (var i = 0; i < keys.length; i++) {
      var d = defOf(keys[i])
      var rows = labsFor(prof, keys[i], 'all')
      var last = rows[rows.length - 1]
      if (d && last) lines.push('- ' + shortTitleOf(d) + '：' + fmtNum(last.value, d.decimals) + ' ' + d.unit + '（' + last.date + (last.method ? ' · ' + last.method : '') + '）')
    }
    var openQ = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
    if (openQ.length) {
      lines.push('待问眼科/低视力康复/遗传咨询门诊问题：')
      openQ.forEach(function (q, idx) { lines.push((idx + 1) + '. ' + q.content) })
    }
    lines.push('请帮我整理为简洁、有条理的眼科与遗传咨询复诊沟通用语（只并列客观事实，不跨设备混比、不作病情预测、不推荐具体治疗方案）。')
    return lines.join('\n')
  }

  function badgeForMetric(def, latest) {
    if (!latest) return '<span class="tag">暂无记录</span>'
    var v = Number(latest.value)
    if (def.key === 'BCVA_LOGMAR_OD' || def.key === 'BCVA_LOGMAR_OS') return '<span class="tag">' + fmtNum(v, 2) + ' logMAR</span>'
    if (def.key === 'VF_MD_OD' || def.key === 'VF_MD_OS') return '<span class="tag">' + fmtNum(v, 1) + ' dB</span>'
    if (def.key === 'NYCTALOPIA_MOBILITY_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 补光可应付</span>' : '<span class="tag">' + v + ' 级 · 暗处受限记录</span>'
    if (def.key === 'VISUAL_FIELD_RING_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 周边尚宽</span>' : '<span class="tag">' + v + ' 级 · 缩窄/管状记录</span>'
    if (def.key === 'LOW_VISION_AID_DEPENDENCE_GRADE') return v <= 1 ? '<span class="tag ok">' + v + ' 级 · 照明/遮光为主</span>' : '<span class="tag">' + v + ' 级 · 多类辅具适配</span>'
    if (def.key === 'FAF_AREA_OD' || def.key === 'FAF_AREA_OS') return '<span class="tag">' + fmtNum(v, 2) + ' mm²</span>'
    if (def.key === 'OCT_EZ_WIDTH_OD') return '<span class="tag">' + fmtNum(v, 0) + ' μm</span>'
    if (def.key === 'IOP_OD' || def.key === 'IOP_OS') return '<span class="tag ok">' + fmtNum(v, 1) + ' mmHg</span>'
    return '<span class="tag">已记录</span>'
  }

  function metricCardHtml(prof, def) {
    var rows = labsFor(prof, def.key, 'all')
    var latest = rows[rows.length - 1]
    var prev = rows.length > 1 ? rows[rows.length - 2] : null
    var flipped = Boolean(state.flipped[def.key])
    var valText = latest ? fmtNum(latest.value, def.decimals) : '—'
    var deltaText = '仅 1 条记录'
    if (latest && prev && isFinite(latest.value) && isFinite(prev.value)) {
      var diff = Number(latest.value) - Number(prev.value)
      if (def.changeMode === 'pct' && Number(prev.value) !== 0) {
        var pct = (diff / Math.abs(Number(prev.value))) * 100
        deltaText = (diff >= 0 ? '+' : '') + pct.toFixed(1) + '% 较前次'
      } else {
        deltaText = (diff >= 0 ? '+' : '') + fmtNum(diff, def.decimals) + ' ' + def.unit + ' 较前次'
      }
    } else if (!latest) {
      deltaText = '暂无记录'
    }

    var spark = ''
    if (rows.length >= 2 && !isDiscrete(def)) {
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = Math.min.apply(null, vals), maxV = Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r, i) {
        return { x: 8 + (i / (rows.length - 1)) * 164, y: 34 - ((Number(r.value) - minV) / span) * 26 }
      })
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true"><path d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.2" pathLength="1"/></svg>'
    } else if (rows.length >= 1) {
      var dots = rows.map(function (r, i) {
        var x = rows.length === 1 ? 90 : 14 + (i / (rows.length - 1)) * 152
        return '<circle cx="' + x.toFixed(1) + '" cy="20" r="4.5" fill="' + esc(def.color) + '"/>'
      }).join('')
      spark = '<svg class="spark" viewBox="0 0 180 40" aria-hidden="true">' + dots + '</svg>'
    }

    var histHtml = rows.slice(-4).reverse().map(function (r) {
      return '<li><span>' + esc(r.date) + '</span><b>' + fmtNum(r.value, def.decimals) + ' ' + esc(def.unit) + '</b></li>'
    }).join('') || '<li class="muted">暂无历史测量</li>'

    return '<div class="flip-card' + (flipped ? ' flipped' : '') + '" data-flip="' + esc(def.key) + '">' +
      '<div class="flip-inner">' +
        '<div class="flip-face flip-front">' +
          '<div class="fc-head"><span class="fc-title">' + esc(shortTitleOf(def)) + '</span>' + badgeForMetric(def, latest) + '</div>' +
          '<div class="fc-val"><strong style="color:' + esc(def.color) + '">' + esc(valText) + '</strong><span>' + esc(def.unit) + '</span></div>' +
          spark +
          '<div class="fc-foot"><span>' + esc(deltaText) + '</span><span class="fc-hint">点击翻转看明细 ↻</span></div>' +
        '</div>' +
        '<div class="flip-face flip-back">' +
          '<div class="fc-head"><strong>' + esc(def.title) + '</strong><span class="fc-hint">↻ 返回</span></div>' +
          '<p class="fc-ref">' + esc(def.refText || def.note || '') + '</p>' +
          '<ul class="fc-hist">' + histHtml + '</ul>' +
        '</div>' +
      '</div>' +
    '</div>'
  }

  function renderDashboard(prof, sub) {
    var today = data().TODAY || '2026-11-28'
    var days = dayDiff(prof.anchorDate, today)
    var privCount = countPrivateRecords(prof)
    var gp = prof.chmRecord || {}
    var bcvaOd = labsFor(prof, 'BCVA_LOGMAR_OD', 'all').pop()
    var vfMdOd = labsFor(prof, 'VF_MD_OD', 'all').pop()
    var nyct = labsFor(prof, 'NYCTALOPIA_MOBILITY_GRADE', 'all').pop()
    var hard30 = labsFor(prof, 'NIGHT_HARD_EPISODES_30D', 'all').pop()
    var fafOd = labsFor(prof, 'FAF_AREA_OD', 'all').pop()
    var ezOd = labsFor(prof, 'OCT_EZ_WIDTH_OD', 'all').pop()

    if (sub === 'alerts') {
      var openPrep = filterPublicRecords(prof.visitPrep).filter(function (v) { return !v.answeredOn })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>多模态眼科轨道与复诊准备提醒（本台无任何综合严重度总评）</h2><p>表达面（夜盲暗适应日常场景）与指标面（中心视力/同设备视野/OCT/FAF）两列并置，不同视野设备严格不混比</p></div>' +
        '<button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div>' +
        '<div class="grid-3">' +
          '<div class="stat-box"><span>表达面（暗处与夜行场景）</span><strong>夜盲行动 ' + (nyct ? fmtNum(nyct.value, 0) + ' 级 · 近30天 ' + (hard30 ? fmtNum(hard30.value, 0) : '—') + ' 次吃力' : '—') + '</strong><small>按夜间出行/室内弱光/陌生环境记录，不做视力综合评分</small></div>' +
          '<div class="stat-box"><span>指标面（中心视力与同设备视野）</span><strong>OD ' + (bcvaOd ? fmtNum(bcvaOd.value, 2) + ' logMAR' : '—') + ' · MD ' + (vfMdOd ? fmtNum(vfMdOd.value, 1) + ' dB' : '—') + '</strong><small>ETDRS 4m 与 Humphrey 30-2 同设备纵向对照</small></div>' +
          '<div class="stat-box"><span>结构影像（FAF / SD-OCT EZ）</span><strong>FAF ' + (fafOd ? fmtNum(fafOd.value, 2) + ' mm²' : '—') + ' · EZ ' + (ezOd ? fmtNum(ezOd.value, 0) + ' μm' : '—') + '</strong><small>' + esc(gp.subtypeLabel || gp.geneSymbolText || 'CHM 基因档案已登记') + '</small></div>' +
        '</div>' +
        '<h3 class="sub-h3">待问眼科/低视力康复/遗传咨询门诊清单（' + openPrep.length + ' 条）</h3>' +
        '<ul class="list">' + (openPrep.map(function (q) {
          return '<li><div><strong>' + esc(q.content) + '</strong><small>关联记录：' + esc(q.sourceRef || '复诊整理') + ' · ' + esc(q.addedOn || '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无待问条目</li>') + '</ul>' +
      '</section>'
    }

    var dashKeys = (Array.isArray(prof.dashKeys) && prof.dashKeys.length) ? prof.dashKeys : ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE']
    var quickCards = dashKeys.map(function (k) {
      var d = defOf(k)
      return d ? metricCardHtml(prof, d) : ''
    }).join('')

    return '<section class="card hero-card">' +
      '<div class="hero-top">' +
        '<div>' +
          '<div class="hero-kicker">罕见病 R3 #12 无脉络膜症（Choroideremia，CHM）· 患者与家系本机优先工作台</div>' +
          '<h2 class="hero-title">' + esc(prof.name) + '</h2>' +
          '<p class="hero-sub">' + esc(prof.headline || prof.tag || '') + '</p>' +
        '</div>' +
        '<div class="hero-badges">' +
          '<span class="pill-info">' + esc(prof.anchorLabel || '随访起点') + '：' + (days != null ? '第 ' + days + ' 天' : '—') + '</span>' +
          '<span class="pill-info">已隔离私密记录：' + privCount + ' 条</span>' +
        '</div>' +
      '</div>' +
      '<div class="grid-3">' +
        '<div class="stat-box"><span>表达面（夜盲与暗适应日常场景）</span><strong>夜盲行动 ' + (nyct ? fmtNum(nyct.value, 0) + ' 级 · 近30天 ' + (hard30 ? fmtNum(hard30.value, 0) : '—') + ' 次' : '—') + '</strong><small>最近记录：' + (nyct ? esc(nyct.date) : '—') + ' · 与视野并置不写因果</small></div>' +
        '<div class="stat-box"><span>指标面（ETDRS 视力与同设备视野）</span><strong>BCVA ' + (bcvaOd ? fmtNum(bcvaOd.value, 2) : '—') + ' · MD ' + (vfMdOd ? fmtNum(vfMdOd.value, 1) + ' dB' : '—') + '</strong><small>最近复查：' + (bcvaOd ? esc(bcvaOd.date) : '—') + ' · 同机构同设备可比</small></div>' +
        '<div class="stat-box"><span>CHM 基因档案与影像结构</span><strong>' + esc(gp.geneSymbolText || 'CHM / REP1') + '</strong><small>FAF ' + (fafOd ? fmtNum(fafOd.value, 2) + ' mm²' : '—') + ' · OCT EZ ' + (ezOd ? fmtNum(ezOd.value, 0) + ' μm' : '—') + '</small></div>' +
      '</div>' +
      (prof.actionPlan ? '<div class="callout-plan"><strong>门诊随访与安全提示（病历原话照录 · 突发视力骤降/闪光感/视物变形请立即眼科就诊）</strong><p>' + esc(prof.actionPlan) + '</p></div>' : '') +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>核心随访状态卡（点击 3D 翻转看历史与说明）</h2><p>共覆盖 9 大无脉络膜症随访分组（24 项指标）；进入「指标」页可查看全部 9 组</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="go-page" data-to="metrics">查看全部 9 组指标</button><button type="button" class="btn-primary" data-action="add-lab">＋ 登记检查/观察值</button></div></div>' +
      '<div class="flip-grid">' + quickCards + '</div>' +
    '</section>' +
    '<section class="card">' +
      '<div class="card-head"><div><h2>常用随访入口</h2><p>记录暗处/夜行场景、查看多指标一图秀、核对同设备视野与 OCT/FAF 轨道或整理复诊与遗传咨询清单</p></div></div>' +
      '<div class="action-grid">' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="timeline"><strong>打开多指标一图秀</strong><span>5 刻度趋势曲线 + 辅具/康复泳道 + 夜盲/视野/辅具 3 项离散散点</span></button>' +
        '<button type="button" class="action-tile" data-action="add-treatment"><strong>＋ 记录辅具适配/康复与随访事件</strong><span>助视器验配、定向行走训练、照明滤光与遗传咨询里程碑</span></button>' +
        '<button type="button" class="action-tile" data-action="go-page" data-to="care"><strong>进入视野、OCT/FAF 与低视力辅具</strong><span>区分 Humphrey/Goldmann 设备可比组、光学/电子/非光学辅具与携带者台账</span></button>' +
        '<button type="button" class="action-tile" data-action="draft-visit"><strong>生成眼科与遗传咨询复诊草稿</strong><span>脱敏客观记录一键填入 AI 面板，私密感受严格不进入上下文</span></button>' +
      '</div>' +
    '</section>'
  }

  function renderMetrics(prof, sub) {
    var defs = metricDefs()
    var groups = metricGroups()
    if (sub === 'table') {
      var rows = filterPublicRecords(prof.labs).slice().sort(function (a, b) { return String(b.date || '').localeCompare(String(a.date || '')) })
      return '<section class="card">' +
        '<div class="card-head"><div><h2>全部公开眼科检查与日常观察明细（' + rows.length + ' 条）</h2><p>按日期倒序展示，可核对检查机构、仪器型号（ETDRS/Humphrey/Goldmann/OCT/FAF）与方法学</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-lab">＋ 登记新测量</button></div>' +
        '<div class="table-wrap"><table class="data-table"><thead><tr><th>日期</th><th>指标</th><th>数值</th><th>随访阶段</th><th>设备/方法/来源</th><th>备注</th></tr></thead><tbody>' +
        (rows.map(function (r) {
          var d = defOf(r.metricKey)
          return '<tr><td>' + esc(r.date || '—') + '</td><td><strong>' + esc(d ? shortTitleOf(d) : r.metricKey) + '</strong></td><td>' + fmtNum(r.value, d ? d.decimals : 1) + ' ' + esc(r.unit || (d ? d.unit : '')) + '</td><td>' + esc(r.carePhase || '—') + '</td><td>' + esc((r.method || '') + (r.org ? ' · ' + r.org : '')) + '</td><td>' + esc(r.note || '—') + '</td></tr>'
        }).join('') || '<tr><td colspan="6" class="muted">暂无测量记录</td></tr>') +
        '</tbody></table></div>' +
      '</section>'
    }

    var groupBlocks = groups.map(function (g) {
      var gDefs = defs.filter(function (d) { return d.category === g.key })
      if (!gDefs.length) return ''
      return '<section class="card">' +
        '<div class="card-head"><div><h2>' + esc(g.title) + '</h2><p>点击卡片任意位置 3D 翻转查看指标说明与近 4 次历史记录</p></div>' +
        '<button type="button" class="btn-ghost" data-action="add-lab" data-cat="' + esc(g.key) + '">＋ 登记本组指标</button></div>' +
        '<div class="flip-grid">' + gDefs.map(function (d) { return metricCardHtml(prof, d) }).join('') + '</div>' +
      '</section>'
    }).join('')

    return groupBlocks || '<section class="card"><p class="muted">未加载指标分组定义</p></section>'
  }

  function renderTimeline(prof, sub) {
    var defs = metricDefs()
    if (sub === 'discrete') {
      var discDefs = defs.filter(isDiscrete)
      return discDefs.map(function (d) {
        var rows = labsFor(prof, d.key, 'all')
        return '<section class="card">' +
          '<div class="card-head"><div><h2>' + esc(d.title) + '（离散散点轨 · 不连续插值）</h2><p>' + esc(d.refText || d.note || '') + '</p></div></div>' +
          '<ul class="list">' + (rows.map(function (r) {
            return '<li><div><strong>' + esc(r.date) + ' · ' + fmtNum(r.value, 0) + ' ' + esc(d.unit) + '</strong> ' + badgeForMetric(d, r) + '<small>' + esc(r.carePhase || '') + (r.note ? ' · ' + r.note : '') + (r.org ? ' · ' + r.org : '') + '</small></div></li>'
          }).join('') || '<li class="muted">暂无该离散分级记录</li>') + '</ul>' +
        '</section>'
      }).join('')
    }

    var series = state.sel.map(function (k) {
      var d = defOf(k)
      return d ? { def: d, rows: labsFor(prof, k, state.range) } : null
    }).filter(Boolean)

    var allDates = []
    series.forEach(function (s) { s.rows.forEach(function (r) { if (r.date && allDates.indexOf(r.date) < 0) allDates.push(r.date) }) })
    if (state.showEpisodes) {
      ;(prof.treatments || []).forEach(function (t) {
        if (t.startDate && allDates.indexOf(t.startDate) < 0) allDates.push(t.startDate)
        if (t.endDate && allDates.indexOf(t.endDate) < 0) allDates.push(t.endDate)
      })
    }
    allDates.sort()
    if (!allDates.length) allDates = [data().TODAY || '2026-11-28']

    var tMin = Date.parse(allDates[0] + 'T00:00:00')
    var tMax = Date.parse(allDates[allDates.length - 1] + 'T00:00:00')
    var tSpan = Math.max(86400000, tMax - tMin)
    var W = 840, H = 336
    var padL = 46, padR = 168, padT = 74, padB = 34
    var plotW = W - padL - padR
    var plotH = H - padT - padB

    function xOf(iso) {
      var t = Date.parse(iso + 'T00:00:00')
      if (!isFinite(t)) return padL
      return padL + ((t - tMin) / tSpan) * plotW
    }

    var swimHtml = ''
    if (state.showEpisodes) {
      var trs = prof.treatments || []
      swimHtml = '<g class="swimlanes">' + trs.map(function (t, idx) {
        var x1 = xOf(t.startDate)
        var x2 = t.endDate ? xOf(t.endDate) : (padL + plotW)
        var y = 14 + (idx % 3) * 18
        var color = swimColor(t.courseKind)
        if (Math.abs(x2 - x1) < 6) {
          return '<polygon points="' + x1.toFixed(1) + ',' + (y - 5) + ' ' + (x1 + 5).toFixed(1) + ',' + y + ' ' + x1.toFixed(1) + ',' + (y + 5) + ' ' + (x1 - 5).toFixed(1) + ',' + y + '" fill="' + color + '"/>' +
            '<line x1="' + x1.toFixed(1) + '" y1="' + padT + '" x2="' + x1.toFixed(1) + '" y2="' + (H - padB) + '" stroke="' + color + '" stroke-dasharray="3,3" opacity="0.35"/>' +
            '<text x="' + (x1 + 8).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
        }
        return '<rect x="' + x1.toFixed(1) + '" y="' + (y - 6) + '" width="' + Math.max(10, x2 - x1).toFixed(1) + '" height="12" rx="6" fill="' + color + '" opacity="0.20" stroke="' + color + '"/>' +
          '<text x="' + (x1 + 6).toFixed(1) + '" y="' + (y + 4) + '" font-size="10.5" fill="' + color + '">' + esc(t.title) + '</text>'
      }).join('') + '</g>'
    }

    var gridHtml = [0, 0.25, 0.5, 0.75, 1].map(function (frac) {
      var y = padT + (1 - frac) * plotH
      return '<line x1="' + padL + '" y1="' + y.toFixed(1) + '" x2="' + (W - padR) + '" y2="' + y.toFixed(1) + '" stroke="#cfe0ee" stroke-dasharray="2,3"/>'
    }).join('')

    var endCandidates = []
    var curvesBody = series.map(function (s) {
      var def = s.def, rows = s.rows
      if (!rows.length) return ''
      var disc = isDiscrete(def)
      var vals = rows.map(function (r) { return Number(r.value) })
      var minV = disc ? 0 : Math.min.apply(null, vals)
      var maxV = disc ? 3 : Math.max.apply(null, vals)
      var span = (maxV - minV) || 1
      var pts = rows.map(function (r) {
        var norm = (Number(r.value) - minV) / span
        return { x: xOf(r.date), y: padT + (1 - norm) * plotH, row: r }
      })
      var pathEl = ''
      if (!disc && pts.length >= 2) {
        pathEl = '<path class="curve-path" data-metric="' + esc(def.key) + '" d="' + smoothPath(pts) + '" fill="none" stroke="' + esc(def.color) + '" stroke-width="2.5" pathLength="1"/>'
      }
      var dotsEl = pts.map(function (pt, idx) {
        var r = disc ? 6 : 4.5
        return '<circle class="chart-dot" cx="' + pt.x.toFixed(1) + '" cy="' + pt.y.toFixed(1) + '" r="' + r + '" fill="' + esc(def.color) + '" stroke="#fff" stroke-width="1.5" data-pin-metric="' + esc(def.key) + '" data-pin-idx="' + idx + '"><title>' + esc(shortTitleOf(def) + ' ' + pt.row.date + ': ' + fmtNum(pt.row.value, def.decimals) + ' ' + def.unit) + '</title></circle>'
      }).join('')
      var lastPt = pts[pts.length - 1]
      if (lastPt) {
        endCandidates.push({
          x: W - padR + 8,
          y: Math.max(padT + 10, Math.min(H - padB - 6, lastPt.y)),
          color: def.color,
          text: shortTitleOf(def) + ' ' + fmtNum(lastPt.row.value, def.decimals) + def.unit
        })
      }
      return '<g data-series="' + esc(def.key) + '">' + pathEl + dotsEl + '</g>'
    }).join('')

    /* 右侧末端标签防重叠算法（最小间距 16px，padR=168 完整不裁切） */
    endCandidates.sort(function (a, b) { return a.y - b.y })
    for (var ei = 1; ei < endCandidates.length; ei++) {
      if (endCandidates[ei].y - endCandidates[ei - 1].y < 16) endCandidates[ei].y = endCandidates[ei - 1].y + 16
    }
    var maxEndY = H - padB - 4
    if (endCandidates.length && endCandidates[endCandidates.length - 1].y > maxEndY) {
      endCandidates[endCandidates.length - 1].y = maxEndY
      for (var ej = endCandidates.length - 2; ej >= 0; ej--) {
        if (endCandidates[ej + 1].y - endCandidates[ej].y < 16) endCandidates[ej].y = endCandidates[ej + 1].y - 16
      }
    }
    var endLabelsHtml = endCandidates.map(function (c) {
      return '<text x="' + c.x.toFixed(1) + '" y="' + c.y.toFixed(1) + '" font-size="10.5" font-weight="600" fill="' + esc(c.color) + '">' + esc(c.text) + '</text>'
    }).join('')

    /* 5 刻度 X 轴 */
    var tickFracs = [0, 0.25, 0.5, 0.75, 1]
    var axisHtml = tickFracs.map(function (f, i) {
      var ts = new Date(tMin + f * tSpan)
      var lbl = ts.getFullYear() + '.' + String(ts.getMonth() + 1).padStart(2, '0')
      var x = padL + f * plotW
      var anchor = i === 0 ? 'start' : (i === tickFracs.length - 1 ? 'end' : 'middle')
      return '<text x="' + x.toFixed(1) + '" y="' + (H - 10) + '" font-size="10.5" fill="#50677d" text-anchor="' + anchor + '">' + esc(lbl) + '</text>'
    }).join('')

    var legendHtml = '<div class="chart-legend">' + series.map(function (s) {
      var d = s.def, rs = s.rows
      if (!rs.length) return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + '</b><em>暂无记录</em></span>'
      var vs = rs.map(function (r) { return Number(r.value) })
      var last = rs[rs.length - 1]
      var lo = fmtNum(Math.min.apply(null, vs), d.decimals), hi = fmtNum(Math.max.apply(null, vs), d.decimals)
      return '<span><i style="background:' + esc(d.color) + '"></i><b>' + esc(shortTitleOf(d)) + ' ' + esc(fmtNum(last.value, d.decimals)) + ' ' + esc(d.unit) + '</b><em>全期 ' + esc(lo) + '–' + esc(hi) + '（' + rs.length + '点' + (isDiscrete(d) ? ' · 离散散点' : '') + '）</em></span>'
    }).join('') + '</div>'

    var swimLegendHtml = (state.showEpisodes && (prof.treatments || []).length)
      ? '<div class="swim-legend">' + (prof.treatments || []).map(function (t) {
          return '<span><i style="background:' + swimColor(t.courseKind) + '"></i>' + esc(t.title) + '（' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + '）</span>'
        }).join('') + '</div>' : ''

    var checks = defs.map(function (d) {
      var checked = state.sel.indexOf(d.key) >= 0
      return '<label class="chk-pill' + (checked ? ' on' : '') + '">' +
        '<input type="checkbox" data-pick-metric="' + esc(d.key) + '"' + (checked ? ' checked' : '') + '>' +
        '<span class="dot" style="background:' + esc(d.color) + '"></span>' +
        '<span>' + esc(shortTitleOf(d)) + (isDiscrete(d) ? '（离散）' : '') + '</span>' +
      '</label>'
    }).join('')

    var pinBox = state.pinnedPoint
      ? '<div class="pin-box"><strong>已固定点位：' + esc(state.pinnedPoint.title) + '</strong> · ' + esc(state.pinnedPoint.date) + ' · <b>' + esc(state.pinnedPoint.value) + ' ' + esc(state.pinnedPoint.unit) + '</b>（' + esc(state.pinnedPoint.org || '眼科门诊/自记') + '）<button type="button" class="btn-mini" data-action="go-page" data-to="records">查看原件</button></div>'
      : ''

    return '<section class="card">' +
      '<div class="card-head"><div><h2>无脉络膜症视力、视野、影像与暗适应随访一图秀</h2><p>5 刻度时间轴 + 顶部 3 泳道康复与辅具历程；夜盲行动分级、视野范围分级与辅具依赖分级严格以离散散点（dots）渲染不连折线</p></div>' +
      '<div class="toolbar">' +
        '<select id="chart-range" aria-label="时间窗">' +
          '<option value="all"' + (state.range === 'all' ? ' selected' : '') + '>全部时间</option>' +
          '<option value="1y"' + (state.range === '1y' ? ' selected' : '') + '>近 1 年</option>' +
          '<option value="6m"' + (state.range === '6m' ? ' selected' : '') + '>近 6 个月</option>' +
          '<option value="3m"' + (state.range === '3m' ? ' selected' : '') + '>近 3 个月</option>' +
        '</select>' +
        '<label class="chk-pill' + (state.showEpisodes ? ' on' : '') + '"><input type="checkbox" id="toggle-episodes"' + (state.showEpisodes ? ' checked' : '') + '><span>显示辅具/康复泳道</span></label>' +
      '</div></div>' +
      '<div class="metric-picker">' + checks + '</div>' +
      legendHtml +
      '<div class="chart-wrap"><svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="无脉络膜症多指标一图秀">' +
        swimHtml + gridHtml + curvesBody + endLabelsHtml + axisHtml +
      '</svg></div>' +
      '<p class="chart-note">↑ 连续曲线按该指标全期范围独立归一化（0–100%），只呈现同一时间轴上同时发生了什么，不代表因果关系；跨设备视野不可混比；离散分级仅绘制圆点</p>' +
      pinBox +
      swimLegendHtml +
    '</section>'
  }

  function renderTreatment(prof, sub) {
    var gp = prof.chmRecord || {}
    if (sub === 'genetic_profile') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>CHM / REP1 基因检测档案与眼底基线病历原话照录</h2><p>只抄录基因报告与眼底检查原文，本台不做致病性重分类、不作分型推断</p></div></div>' +
        '<div class="kv-grid">' +
          '<div class="kv-item"><span>基因与染色体位置</span><strong>' + esc(gp.geneSymbolText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>X 连锁遗传来源与验证</span><strong>' + esc(gp.inheritanceOriginText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>遗传咨询关注点</span><strong>' + esc(gp.counselingProxyText || '未登记') + '</strong></div>' +
          '<div class="kv-item"><span>检测机构与报告日期</span><strong>' + esc((gp.reportOrg || '—') + ' · ' + (gp.specimenDate || '—')) + '</strong></div>' +
          '<div class="kv-item"><span>报告编号备注</span><strong>' + esc(gp.reportRef || '已隐去') + '</strong></div>' +
          '<div class="kv-item"><span>档案摘要标签</span><strong>' + esc(gp.subtypeLabel || '—') + '</strong></div>' +
        '</div>' +
        '<h3 class="sub-h3">变异位点与外显子报告原文</h3><p class="para">' + esc(gp.variantVerbatimText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">眼底脉络膜与 RPE 萎缩基线病历原话</h3><p class="para">' + esc(gp.fundusBaselineText || '暂无记录') + '</p>' +
        '<h3 class="sub-h3">家系女性携带者与家族成员概况原话</h3><p class="para">' + esc(gp.familyCarrierSummary || '暂无记录') + '</p>' +
      '</section>'
    }

    if (sub === 'nyctalopia_scenes') {
      var list = filterPublicRecords(prof.nyctalopiaSceneLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>夜盲与暗适应场景表达面与同期视野/视力两列并置台账</h2><p>左记夜间出行、室内弱光、陌生环境三类场景与三档结果（可以应付 / 吃力 / 放弃原计划），右列同期视野 MD 与中心视力，严禁因果推断</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-nyctalopia-scene">＋ 记录一次暗处/夜行场景</button></div>' +
        '<ul class="list">' + (list.map(function (m) {
          return '<li><div><strong>' + esc(m.observedOn) + ' · 【' + esc(sceneKindLabel(m.sceneKind)) + '】' + esc(m.outcomeLabel) + ' · 夜盲行动 ' + esc(m.nyctalopiaMobilityGrade != null ? m.nyctalopiaMobilityGrade + ' 级' : '—') + ' · 暗适应约 ' + fmtNum(m.darkAdaptMinutes, 0) + ' 分钟 ｜ 【并置检查面】视野 MD ' + fmtNum(m.vfMdPairedDb, 1) + ' dB · 中心视力 ' + fmtNum(m.bcvaPairedLogmar, 2) + ' logMAR</strong>' +
            '<p class="item-body">' + esc(m.sceneDetailNote || '') + '</p>' +
            '<small>陪同：' + esc(m.companyMode || '—') + (m.aidsUsedText ? ' · 辅具：' + esc(m.aidsUsedText) : '') + ' · 记录：' + esc(m.recorderOrg || '自记') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无夜盲场景记录</li>') + '</ul>' +
      '</section>'
    }

    var trs = prof.treatments || []
    return '<section class="card">' +
      '<div class="card-head"><div><h2>低视力辅具适配、定向行走康复、照明改造与随访历程（同步展示于一图秀泳道）</h2><p>照低视力康复门诊与病历原话抄录起始时间、使用频次与阅读速度，本台不作产品推荐、不写手术指征</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-treatment">＋ 记录辅具/康复与随访事件</button></div>' +
      '<ul class="list">' + (trs.map(function (t) {
        return '<li><div><strong><span class="dot" style="background:' + swimColor(t.courseKind) + ';display:inline-block;width:9px;height:9px;border-radius:50%;margin-right:6px;"></span>' + esc(t.title) + '</strong> <span class="tag">' + esc(t.statusText || '在用中') + '</span>' +
          '<p class="item-body">' + esc(t.regimenText || '') + '</p>' +
          '<small>' + esc(t.startDate || '') + (t.endDate ? ' 至 ' + esc(t.endDate) : ' 至今') + ' · ' + esc(courseKindLabel(t.courseKind)) + (t.adherencePct != null ? ' · 使用率 ' + t.adherencePct + '%' : '') + (t.readingSpeedCpm != null ? ' · 阅读速度 ' + t.readingSpeedCpm + ' 字/分' : '') + (t.lightingEnvNote ? ' · ' + esc(t.lightingEnvNote) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无辅具与康复随访记录</li>') + '</ul>' +
      '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="add-treatment">＋ 记录辅具/康复与随访事件</button></div>' +
    '</section>'
  }

  function renderCare(prof, sub) {
    if (sub === 'retinal_imaging') {
      var imgs = filterPublicRecords(prof.retinalImagingScreens)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>黄斑 SD-OCT（CMT / 椭圆体带 EZ）、眼底自发荧光（FAF）与 ERG 独立轨道</h2><p>同机型同视角纵向追踪残存 RPE 面积（mm²）与椭圆体带宽度（μm），同步留存原始 DICOM 光盘备查</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-retinal-imaging">＋ 登记 OCT/FAF/ERG 影像</button></div>' +
        '<ul class="list">' + (imgs.map(function (c) {
          return '<li><div><strong>' + esc(c.screenedOn) + ' · OCT CMT OD ' + fmtNum(c.octCmtOdUm, 0) + ' / OS ' + fmtNum(c.octCmtOsUm, 0) + ' μm · EZ 宽度 ' + fmtNum(c.octEzWidthOdUm, 0) + ' μm · FAF 残存面积 OD ' + fmtNum(c.fafAreaOdMm2, 2) + ' / OS ' + fmtNum(c.fafAreaOsMm2, 2) + ' mm²</strong>' +
            '<p class="item-body">OCT 报告原文：' + esc(c.octCmeNote || '—') + '</p>' +
            '<p class="item-body">FAF / ERG 报告原文：' + esc(c.fafErgNote || '—') + '</p>' +
            '<small>下次复查安排：' + esc(c.nextDueNote || '—') + (c.org ? ' · ' + esc(c.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无多模态视网膜影像记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'low_vision_aids') {
      var aids = filterPublicRecords(prof.lowVisionAidLogs)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>低视力辅具（光学类 / 电子类 / 非光学类）与阅读方式自述台账</h2><p>依据《中国低视力康复临床指南（2021）》分类登记在用助视器、使用场景与本人效果自述，方便带进复诊准备</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-low-vision-aid">＋ 登记低视力辅具</button></div>' +
        '<ul class="list">' + (aids.map(function (e) {
          return '<li><div><strong>' + esc(e.aidName) + '</strong> <span class="tag ok">' + esc(aidCategoryLabel(e.aidCategory)) + '</span> <span class="tag">辅具依赖 ' + esc(e.lowVisionAidDependenceGrade != null ? e.lowVisionAidDependenceGrade + ' 级' : '—') + '</span>' +
            '<p class="item-body">适用场景：' + esc(e.useScene || '—') + ' ｜ 阅读与使用方式：' + esc(e.readingModeNote || '—') + '</p>' +
            '<small>本人效果自述：' + esc(e.effectSelfNote || '—') + ' · ' + esc(e.loggedOn || '') + (e.org ? ' · ' + esc(e.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无低视力辅具记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'family_carriers') {
      var fcs = filterPublicRecords(prof.familyCarrierScreens)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>X 连锁家系女性携带者与家族成员随访台账</h2><p>仅记录亲属称谓（不含真实姓名）、检测状态与遗传咨询待问要点；是否检测及风险解读由遗传咨询门诊评估</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-family-carrier">＋ 登记家系成员随访</button></div>' +
        '<ul class="list">' + (fcs.map(function (n) {
          return '<li><div><strong>' + esc(n.relationLabel) + '</strong> <span class="tag">' + esc(n.carrierTestStatus) + '</span>' +
            '<p class="item-body">眼底与日常自述原话：' + esc(n.fundusSymptomNote || '—') + '</p>' +
            '<small>遗传咨询要点：' + esc(n.counselingTopicNote || '—') + ' · ' + esc(n.loggedOn || '') + (n.org ? ' · ' + esc(n.org) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无家系携带者记录</li>') + '</ul>' +
      '</section>'
    }

    var vfs = filterPublicRecords(prof.visualFieldExams)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>视野检查独立轨道（严格区分 Humphrey 30-2 / Goldmann III4e 设备可比组）</h2><p>同设备同程序纵向对比 MD（dB）；不同仪器、不同程序与手动动态视野（%）各自独立成组，绝不跨设备连线</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-visual-field">＋ 登记视野检查</button></div>' +
      '<ul class="list">' + (vfs.map(function (o) {
        return '<li><div><strong>' + esc(o.examinedOn) + ' · 【可比组：' + esc(o.deviceGroup) + '】' + (o.mdOdDb != null ? 'MD OD ' + fmtNum(o.mdOdDb, 1) + ' dB / OS ' + fmtNum(o.mdOsDb, 1) + ' dB' : '') + (o.goldmannAreaPct != null ? '剩余视野面积 ' + fmtNum(o.goldmannAreaPct, 0) + '%' : '') + ' · 视野范围 ' + esc(o.visualFieldRingGrade != null ? o.visualFieldRingGrade + ' 级' : '—') + '</strong>' +
          '<p class="item-body">可信度与设备差异备注：' + esc(o.reliabilityNote || '—') + '</p>' +
          '<small>下次复查安排：' + esc(o.nextDueNote || '—') + (o.org ? ' · ' + esc(o.org) : '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无视野检查记录</li>') + '</ul>' +
    '</section>'
  }

  function renderTrials(prof, sub) {
    if (sub === 'saved') {
      var saved = prof.savedTrials || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>已收藏待问临床研究（' + saved.length + ' 项）</h2><p>登记状态一律未核实，仅供患者与家属在眼科或遗传病门诊复诊时与主诊医生讨论</p></div></div>' +
        '<ul class="list">' + (saved.map(function (s) {
          return '<li><div><strong>' + esc(s.nctId) + '</strong> <span class="tag ok">' + esc(s.tierLabel) + '</span><small>' + esc(s.statusNote || '登记状态，未核实') + ' · 命中 ' + esc(s.matchedCount) + '/' + esc(s.checkedCount) + '（待确认 ' + esc(s.unknownCount) + '）</small></div></li>'
        }).join('') || '<li class="muted">暂无已收藏研究</li>') + '</ul>' +
      '</section>'
    }

    var TM = window.TRIAL_MATCH || window.ChoroideremiaTrialMatch
    var records = state.trialRecords || data().TRIAL_SAMPLES || []
    var kw = (state.trialPrefs.keyword || '').trim().toLowerCase()
    var filtered = records.filter(function (r) {
      if (!kw) return true
      return JSON.stringify(r).toLowerCase().includes(kw)
    })

    var cardsHtml = filtered.map(function (r) {
      var sc = TM ? TM.score(r, state.trialPrefs) : { pct: null, tier: '需补充信息', items: [], reason: '' }
      var scoreText = sc.pct == null ? '待补' : (sc.pct + '%')
      var tierCls = sc.pct >= 75 ? 'ok' : (sc.pct === 0 ? 'warn' : '')
      var evHtml = (sc.items || []).map(function (it) {
        return '<li><b>' + esc(it.state) + '</b> <span>' + esc(it.label) + '</span><small>' + esc(it.got) + '</small></li>'
      }).join('')
      return '<div class="trial-card">' +
        '<div class="tc-main">' +
          '<div class="tc-head"><h3>' + esc(r.title || r.fullTitle) + '</h3><span class="tag">' + esc(r.nctId) + '</span>' + (r.hasChinaSite ? '<span class="tag ok">含中国/港澳台中心</span>' : '') + '</div>' +
          '<p class="tc-meta">' + esc((r.phases || (r.phase ? [r.phase] : [])).join('/') || '未注明分期') + ' · ' + esc(r.studyType || r.rawStudyType || '') + ' · ' + esc(r.overallStatus || r.statusNote || '登记状态，未核实') + '</p>' +
          '<p class="tc-sub">干预/观察方案：' + esc((r.interventions || []).join(' / ') || '—') + '</p>' +
          '<ul class="tc-ev">' + evHtml + '</ul>' +
          '<div class="tc-foot"><span>' + esc(sc.reason) + '</span><a class="btn-mini" href="' + esc(r.sourceUrl || r.url || '#') + '" target="_blank" rel="noopener noreferrer">官方登记页 ↗</a></div>' +
        '</div>' +
        '<div class="tc-score ' + tierCls + '"><small>登记字段符合度</small><strong>' + esc(scoreText) + '</strong><span>' + esc(sc.tier) + '</span><em>' + esc(sc.ok) + ' / ' + esc(sc.m) + ' 项对得上</em></div>' +
      '</div>'
    }).join('')

    return '<section class="card">' +
      '<div class="card-head"><div><h2>无脉络膜症（CHM）临床研究粗筛对照（快照共 ' + (state.trialSnapshotTotal || records.length) + ' 项）</h2><p>仅对照已建档的档案字段与客观快照；健康志愿者/预防性疫苗试验一律硬排除（0%）；所有登记状态标注「未核实」</p></div></div>' +
      '<div class="toolbar wrap">' +
        '<select id="trial-type" aria-label="研究类型">' +
          '<option value="all"' + (state.trialPrefs.type === 'all' ? ' selected' : '') + '>全部类型</option>' +
          '<option value="interventional"' + (state.trialPrefs.type === 'interventional' ? ' selected' : '') + '>干预性研究</option>' +
          '<option value="observational"' + (state.trialPrefs.type === 'observational' ? ' selected' : '') + '>观察性/自然史研究</option>' +
        '</select>' +
        '<select id="trial-region" aria-label="地区偏好">' +
          '<option value="all"' + (state.trialPrefs.region === 'all' ? ' selected' : '') + '>全球多中心</option>' +
          '<option value="china"' + (state.trialPrefs.region === 'china' ? ' selected' : '') + '>优先含中国/港澳台中心</option>' +
        '</select>' +
        '<select id="trial-subtype" aria-label="研究方向偏好">' +
          '<option value="all"' + (state.trialPrefs.subtype === 'all' ? ' selected' : '') + '>全部 CHM 研究方向</option>' +
          '<option value="chm_gene_subretinal"' + (state.trialPrefs.subtype === 'chm_gene_subretinal' ? ' selected' : '') + '>视网膜下 AAV2-REP1（STAR / GEMINI）</option>' +
          '<option value="chm_gene_intravitreal"' + (state.trialPrefs.subtype === 'chm_gene_intravitreal' ? ' selected' : '') + '>玻璃体腔基因载体（4D-110 等）</option>' +
          '<option value="chm_natural_history"' + (state.trialPrefs.subtype === 'chm_natural_history' ? ' selected' : '') + '>自然史与 FAF/OCT 影像队列（NIGHT 等）</option>' +
          '<option value="chm_carrier_rehab"' + (state.trialPrefs.subtype === 'chm_carrier_rehab' ? ' selected' : '') + '>女性携带者与低视力康复登记</option>' +
        '</select>' +
        '<input type="search" id="trial-kw" value="' + esc(state.trialPrefs.keyword) + '" placeholder="筛选关键词 NCT / AAV2-REP1 / 4D-110 / NIGHT / 携带者…">' +
      '</div>' +
      '<div class="trial-list">' + (cardsHtml || '<p class="muted">没有匹配的研究快照</p>') + '</div>' +
    '</section>'
  }

  function renderRecords(prof, sub) {
    if (sub === 'meds') {
      var meds = filterPublicRecords(prof.meds)
      return '<section class="card">' +
        '<div class="card-head"><div><h2>照处方抄录的滴眼液与伴随用药台账</h2><p>固定标注「以处方为准」；本台不计算、不换算、不提示加量或减量</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-med">＋ 照处方抄录药物</button></div>' +
        '<ul class="list">' + (meds.map(function (m) {
          return '<li><div><strong>' + esc(m.name) + '</strong><p class="item-body">' + esc(m.schedule || '') + '</p><small>起始日期：' + esc(m.since || '—') + (m.note ? ' · ' + esc(m.note) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无在用滴眼液或药物记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'hospitals') {
      var hs = prof.hospitals || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>就诊医院与眼科/低视力/遗传咨询专科联络备忘</h2><p>记录遗传性视网膜变性专病门诊、低视力康复门诊与医学遗传科固定随访点</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-hospital">＋ 登记就诊医院</button></div>' +
        '<ul class="list">' + (hs.map(function (h) {
          return '<li><div><strong>' + esc(h.name) + '</strong><small>' + esc(h.dept || '') + (h.contact ? ' · ' + esc(h.contact) : '') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无医院记录</li>') + '</ul>' +
      '</section>'
    }

    if (sub === 'import') {
      return '<section class="card">' +
        '<div class="card-head"><div><h2>本机眼科检查单与影像报告文本解析（候选核对入库）</h2><p>粘贴视力（BCVA）、视野 MD、OCT-CMT / EZ 宽度或 FAF 面积报告文本，在本机抽取 CHM 核心指标候选（in_use=0），核对后再写入事实层</p></div></div>' +
        '<textarea id="local-import-text" rows="5" placeholder="示例：\n2026-11-28\n右眼最佳矫正视力: 0.48 logMAR\n右眼视野MD: -22.4 dB\n右眼FAF残存面积: 3.80 mm²\n右眼椭圆体带宽度: 1120 μm"></textarea>' +
        '<div class="card-foot-actions"><button type="button" class="btn-primary" data-action="run-local-extract">本机抽取候选</button></div>' +
        (state.lastImportCandidates.length
          ? '<ul class="list">' + state.lastImportCandidates.map(function (c) {
              return '<li><div><strong>' + esc(c.metricCode) + ' = ' + esc(c.valueNum) + ' ' + esc(c.unitRaw || '') + '</strong><small>日期：' + esc(c.occurredAt || '未识别') + ' · 原文：' + esc(c.sourceText || '') + '</small></div></li>'
            }).join('') + '</ul>'
          : '') +
      '</section>'
    }

    var reps = filterPublicRecords(prof.reports)
    var docs = filterPublicRecords(prof.docs)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>核心检查报告原文摘录（' + reps.length + ' 份）</h2><p>CHM 基因检测、视野检查、SD-OCT 与 FAF 原始报告摘录，与指标趋势同源互证</p></div>' +
      '<button type="button" class="btn-primary" data-action="add-doc">＋ 登记资料原件</button></div>' +
      '<ul class="list">' + (reps.map(function (r) {
        return '<li><div><strong>' + esc(r.title) + '</strong> <span class="tag ok">' + esc(r.sourceState || '原件已登记') + '</span><p class="item-body">' + esc(r.keyFinding || '') + '</p><small>' + esc(r.reportedOn || '') + ' · ' + esc(r.kind || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无报告摘要</li>') + '</ul>' +
      '<h3 class="sub-h3">已登记原件与 DICOM 清单（' + docs.length + ' 件）</h3>' +
      '<ul class="list">' + (docs.map(function (d) {
        return '<li><div><strong>' + esc(d.name) + '</strong> <span class="tag">' + esc(d.state || '已登记') + '</span><small>' + esc(d.docType || '') + ' · ' + esc(d.docDate || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无原件登记</li>') + '</ul>' +
    '</section>'
  }

  function renderVisits(prof, sub) {
    if (sub === 'feelings') {
      var feels = prof.feelings || []
      return '<section class="card">' +
        '<div class="card-head"><div><h2>个人与家属私密感受区（严格三出口隔离）</h2><p>本区记录缺省标记 is_private=1，绝对不会出现在看板摘要、复诊导出或 AI 对话上下文中</p></div>' +
        '<button type="button" class="btn-primary" data-action="add-feeling">＋ 写一条私密感受</button></div>' +
        '<ul class="list">' + (feels.map(function (f) {
          return '<li><div><strong>' + esc(f.topic || '私密随记') + '</strong> <span class="tag warn">🔒 私密隔离</span><p class="item-body">' + esc(f.body || '') + '</p><small>' + esc(f.notedOn || '') + ' · ' + esc(f.author || '本人') + '</small></div></li>'
        }).join('') || '<li class="muted">暂无私密记录</li>') + '</ul>' +
      '</section>'
    }

    var prep = filterPublicRecords(prof.visitPrep)
    return '<section class="card">' +
      '<div class="card-head"><div><h2>眼科、低视力康复与遗传咨询复诊问题清单（' + prep.length + ' 条）</h2><p>复诊前整理好要带去的视野/OCT/FAF 光盘与待问问题，一键生成脱敏复诊草稿</p></div>' +
      '<div class="toolbar"><button type="button" class="btn-ghost" data-action="add-visit-prep">＋ 新增待问问题</button><button type="button" class="btn-primary" data-action="draft-visit">送到 AI 整理</button></div></div>' +
      '<ul class="list">' + (prep.map(function (v) {
        return '<li><div><strong>' + esc(v.content) + '</strong> <span class="tag ' + (v.answeredOn ? 'ok' : '') + '">' + (v.answeredOn ? '已答复' : '待问') + '</span><small>来源：' + esc(v.sourceRef || '复诊整理') + ' · ' + esc(v.addedOn || '') + '</small></div></li>'
      }).join('') || '<li class="muted">暂无复诊问题</li>') + '</ul>' +
    '</section>'
  }

  function openDialog(title, bodyHtml, onSubmit) {
    var dlg = $('#dialog'), t = $('#dialog-title'), b = $('#dialog-body'), form = $('#dialog-form')
    if (!dlg || !form) return
    t.textContent = title
    b.innerHTML = bodyHtml
    form.onsubmit = function (ev) {
      ev.preventDefault()
      var fd = new FormData(form)
      var obj = {}
      fd.forEach(function (v, k) { obj[k] = v })
      onSubmit(obj)
      dlg.close()
    }
    dlg.showModal()
  }

  function persistRecord(kind, payload, localApply) {
    var prof = currentProfile()
    localApply(prof)
    render()
    if (window.CHOROIDEREMIA_LIVE_API) {
      fetch((window.CHOROIDEREMIA_API_BASE || '') + '/api/records', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ kind: kind, profileKey: prof.id, payload: payload })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status)
        showToast('已写入本机 SQLite 数据库')
      }).catch(function () {
        showToast('已在当前页面更新（离线演示态）')
      })
    } else {
      showToast('已保存至当前演示档案')
    }
  }

  function handleAction(act, el) {
    var prof = currentProfile()
    var today = data().TODAY || '2026-11-28'

    if (act === 'go-page') {
      var to = el.getAttribute('data-to')
      if (to) { state.page = to; render() }
      return
    }
    if (act === 'draft-visit') { postDraftToAgent(buildVisitDraft(prof)); return }

    if (act === 'create-subject') {
      openDialog('新建无脉络膜症（CHM）随访档案',
        '<label class="fld"><span>称呼/化名 *</span><input name="name" required placeholder="如：林致远"></label>' +
        '<label class="fld"><span>年龄（岁）</span><input name="ageYears" type="number" min="0" max="100" placeholder="如：28"></label>' +
        '<label class="fld"><span>基因位点与身份标签</span><input name="tag" placeholder="如：28岁 · 男 · CHM 变异 · 本人自记"></label>' +
        '<label class="fld"><span>确诊或随访起点日期</span><input name="anchorDate" type="date" value="' + today + '"></label>',
        function (v) {
          var newId = 'chm-' + Date.now().toString(36)
          var newProf = {
            id: newId, name: v.name.trim(), ageYears: v.ageYears ? Number(v.ageYears) : null, isDemo: false,
            tag: v.tag || '新建无脉络膜症（CHM）本机随访档案', headline: v.name.trim() + ' 的本机随访档案，可陆续录入 CHM/REP1 基因原文、同设备视力/视野可比组、夜盲暗适应场景及低视力辅具记录。',
            anchorDate: v.anchorDate || today, anchorLabel: '建档起点', dashKeys: ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE'],
            chmRecord: {}, nyctalopiaSceneLogs: [], treatments: [], labs: [], visualFieldExams: [], retinalImagingScreens: [], lowVisionAidLogs: [], familyCarrierScreens: [], meds: [], visitPrep: [], feelings: [], reports: [], docs: [], hospitals: [], savedTrials: []
          }
          data().profiles.push(newProf)
          state.profileId = newId
          render()
          if (window.CHOROIDEREMIA_LIVE_API) {
            fetch((window.CHOROIDEREMIA_API_BASE || '') + '/api/subjects', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: newId, name: newProf.name, ageYears: newProf.ageYears, tag: newProf.tag, anchorDate: newProf.anchorDate })
            }).then(function () { showToast('新随访档案已持久化至本机 SQLite') }).catch(function () {})
          } else { showToast('已新建随访档案：' + newProf.name) }
        })
      return
    }

    if (act === 'add-lab') {
      var cat = el.getAttribute('data-cat') || ''
      var opts = metricDefs().filter(function (d) { return !cat || d.category === cat }).map(function (d) {
        return '<option value="' + esc(d.key) + '">' + esc(shortTitleOf(d)) + '（' + esc(d.unit) + '）</option>'
      }).join('')
      openDialog('登记眼科检查或日常观察数值',
        '<label class="fld"><span>选择指标 *</span><select name="metricKey">' + opts + '</select></label>' +
        '<label class="fld"><span>日期 *</span><input name="date" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>客观数值 *</span><input name="value" type="number" step="any" required placeholder="输入检查报告或观察数值"></label>' +
        '<label class="fld"><span>设备可比组/测量方法</span><input name="method" placeholder="如：ETDRS 4m灯箱 / Humphrey 30-2 / Spectralis OCT"></label>' +
        '<label class="fld"><span>检查机构/备注</span><input name="note" placeholder="选填"></label>',
        function (v) {
          var d = defOf(v.metricKey)
          var rec = { metricKey: v.metricKey, date: v.date || today, value: Number(v.value), unit: d ? d.unit : '', carePhase: '随访复查', method: v.method || '手工登记', org: '本人/家属自记', note: v.note || '' }
          persistRecord('lab', rec, function (p) { p.labs = (p.labs || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-treatment') {
      openDialog('记录辅具适配、康复训练或随访事件（同步显示于一图秀泳道）',
        '<label class="fld"><span>事件类别 *</span><select name="courseKind">' +
          '<option value="low_vision_aid_fitting">低视力助视器适配（光学/电子/非光学）</option>' +
          '<option value="orientation_mobility_training">盲杖与定向行走（O&M）康复训练</option>' +
          '<option value="lighting_filter_adapt">照明、遮光与滤光环境适配</option>' +
          '<option value="anterior_cataract_care">伴随晶状体/前节随访观察</option>' +
          '<option value="macular_complication_care">黄斑伴随问题随访记录</option>' +
          '<option value="genetic_counseling">X 连锁家系遗传咨询与建档</option>' +
          '<option value="other">其他随访事件</option>' +
        '</select></label>' +
        '<label class="fld"><span>简短标题（用于泳道展示）*</span><input name="title" required placeholder="如：8×便携电子助视器适配 / 定向行走训练"></label>' +
        '<label class="fld"><span>康复/病历原文抄录</span><textarea name="regimenText" rows="2" placeholder="照病历或康复门诊记录抄录"></textarea></label>' +
        '<label class="fld"><span>开始日期 *</span><input name="startDate" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>结束日期（在用中可留空）</span><input name="endDate" type="date"></label>' +
        '<label class="fld"><span>照明与使用环境备注</span><input name="lightingEnvNote" placeholder="如：反白高对比模式 + 450nm滤光镜"></label>',
        function (v) {
          var rec = { courseKind: v.courseKind, title: v.title.trim(), regimenText: v.regimenText || '', startDate: v.startDate || today, endDate: v.endDate || null, lightingEnvNote: v.lightingEnvNote || '', statusText: v.endDate ? '已完成' : '在用中', org: '本人/家属自记' }
          persistRecord('treatment', rec, function (p) { p.treatments = (p.treatments || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-nyctalopia-scene') {
      openDialog('记录夜盲与暗适应日常场景（与视野/视力并置，不写因果）',
        '<label class="fld"><span>发生日期 *</span><input name="observedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>场景类别 *</span><select name="sceneKind"><option value="night_travel">夜间出行</option><option value="indoor_dim">室内弱光</option><option value="unfamiliar_place">陌生环境</option></select></label>' +
        '<label class="fld"><span>当次结果 *</span><select name="outcomeLabel"><option value="可以应付">可以应付</option><option value="吃力">吃力</option><option value="放弃原计划">放弃原计划</option></select></label>' +
        '<label class="fld"><span>夜间行动困难分级（0–3 级）</span><input name="nyctalopiaMobilityGrade" type="number" min="0" max="3" value="1"></label>' +
        '<label class="fld"><span>暗适应时长估计（分钟）</span><input name="darkAdaptMinutes" type="number" min="0" step="1" value="15"></label>' +
        '<label class="fld"><span>陪同情况</span><input name="companyMode" value="独自"></label>' +
        '<label class="fld"><span>使用的辅具</span><input name="aidsUsedText" placeholder="如：便携LED手电 / 头灯 / 盲杖"></label>' +
        '<label class="fld"><span>场景经过与照明细节</span><input name="sceneDetailNote"></label>',
        function (v) {
          var rec = {
            observedOn: v.observedOn || today,
            sceneKind: v.sceneKind || 'night_travel',
            outcomeLabel: v.outcomeLabel || '吃力',
            nyctalopiaMobilityGrade: v.nyctalopiaMobilityGrade !== '' ? Number(v.nyctalopiaMobilityGrade) : null,
            darkAdaptMinutes: v.darkAdaptMinutes !== '' ? Number(v.darkAdaptMinutes) : null,
            companyMode: v.companyMode || '独自',
            aidsUsedText: v.aidsUsedText || '',
            sceneDetailNote: v.sceneDetailNote || '',
            recorderOrg: '本人自记'
          }
          persistRecord('nyctalopia_scene', rec, function (p) { p.nyctalopiaSceneLogs = [rec].concat(p.nyctalopiaSceneLogs || []) })
        })
      return
    }

    if (act === 'add-visual-field') {
      openDialog('登记视野检查（标明设备可比组）',
        '<label class="fld"><span>检查日期 *</span><input name="examinedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>设备与程序可比组 *</span><select name="deviceGroup"><option value="HVF-30-2-SITA-Fast">Humphrey 30-2 (SITA-Fast)</option><option value="HVF-10-2">Humphrey 10-2</option><option value="GOLDMANN-III4e">Goldmann III4e 动态视野</option><option value="MAIA-Microperimetry">MAIA 微视野</option></select></label>' +
        '<label class="fld"><span>右眼 MD (dB，静态视野填)</span><input name="mdOdDb" type="number" step="0.1"></label>' +
        '<label class="fld"><span>左眼 MD (dB，静态视野填)</span><input name="mdOsDb" type="number" step="0.1"></label>' +
        '<label class="fld"><span>Goldmann 剩余视野面积 (%)</span><input name="goldmannAreaPct" type="number" step="1"></label>' +
        '<label class="fld"><span>周边视野范围分级（0–3 级）</span><input name="visualFieldRingGrade" type="number" min="0" max="3" value="1"></label>' +
        '<label class="fld"><span>固视可信度与设备差异备注</span><input name="reliabilityNote"></label>',
        function (v) {
          var rec = { examinedOn: v.examinedOn || today, deviceGroup: v.deviceGroup, mdOdDb: v.mdOdDb !== '' ? Number(v.mdOdDb) : null, mdOsDb: v.mdOsDb !== '' ? Number(v.mdOsDb) : null, goldmannAreaPct: v.goldmannAreaPct !== '' ? Number(v.goldmannAreaPct) : null, visualFieldRingGrade: v.visualFieldRingGrade !== '' ? Number(v.visualFieldRingGrade) : null, reliabilityNote: v.reliabilityNote || '', org: '本人/家属自记' }
          persistRecord('visual_field', rec, function (p) { p.visualFieldExams = [rec].concat(p.visualFieldExams || []) })
        })
      return
    }

    if (act === 'add-retinal-imaging') {
      openDialog('登记 SD-OCT / FAF / ERG 多模态影像',
        '<label class="fld"><span>检查日期 *</span><input name="screenedOn" type="date" value="' + today + '" required></label>' +
        '<label class="fld"><span>右眼 OCT CMT (μm)</span><input name="octCmtOdUm" type="number" step="1"></label>' +
        '<label class="fld"><span>右眼椭圆体带 EZ 宽度 (μm)</span><input name="octEzWidthOdUm" type="number" step="1"></label>' +
        '<label class="fld"><span>右眼 FAF 残存面积 (mm²)</span><input name="fafAreaOdMm2" type="number" step="0.01"></label>' +
        '<label class="fld"><span>左眼 FAF 残存面积 (mm²)</span><input name="fafAreaOsMm2" type="number" step="0.01"></label>' +
        '<label class="fld"><span>OCT 黄斑结构原文</span><input name="octCmeNote"></label>' +
        '<label class="fld"><span>FAF / ERG 报告原文</span><input name="fafErgNote"></label>',
        function (v) {
          var rec = { screenedOn: v.screenedOn || today, modalityTrack: 'oct', octCmtOdUm: v.octCmtOdUm !== '' ? Number(v.octCmtOdUm) : null, octEzWidthOdUm: v.octEzWidthOdUm !== '' ? Number(v.octEzWidthOdUm) : null, fafAreaOdMm2: v.fafAreaOdMm2 !== '' ? Number(v.fafAreaOdMm2) : null, fafAreaOsMm2: v.fafAreaOsMm2 !== '' ? Number(v.fafAreaOsMm2) : null, octCmeNote: v.octCmeNote || '', fafErgNote: v.fafErgNote || '', org: '本人/家属自记' }
          persistRecord('retinal_imaging', rec, function (p) { p.retinalImagingScreens = [rec].concat(p.retinalImagingScreens || []) })
        })
      return
    }

    if (act === 'add-low-vision-aid') {
      openDialog('登记低视力辅具与阅读方式',
        '<label class="fld"><span>辅具类别 *</span><select name="aidCategory"><option value="electronic">电子类</option><option value="optical">光学类</option><option value="non_optical">非光学类</option></select></label>' +
        '<label class="fld"><span>辅具名称 *</span><input name="aidName" required placeholder="如：8×便携电子助视器 / 450nm滤光套镜 / 盲杖"></label>' +
        '<label class="fld"><span>使用场景</span><input name="useScene" placeholder="如：外出看门牌、夜间走路、居家阅读"></label>' +
        '<label class="fld"><span>辅具依赖观察分级（0–3 级）</span><input name="lowVisionAidDependenceGrade" type="number" min="0" max="3" value="2"></label>' +
        '<label class="fld"><span>阅读方式与效果自述</span><input name="effectSelfNote"></label>',
        function (v) {
          var rec = { loggedOn: today, aidCategory: v.aidCategory, aidName: v.aidName.trim(), useScene: v.useScene || '', lowVisionAidDependenceGrade: v.lowVisionAidDependenceGrade !== '' ? Number(v.lowVisionAidDependenceGrade) : 1, effectSelfNote: v.effectSelfNote || '', active: true, org: '本人自记' }
          persistRecord('low_vision_aid', rec, function (p) { p.lowVisionAidLogs = [rec].concat(p.lowVisionAidLogs || []) })
        })
      return
    }

    if (act === 'add-family-carrier') {
      openDialog('登记 X 连锁家系成员随访（仅写称谓，不写姓名）',
        '<label class="fld"><span>亲属称谓 *</span><input name="relationLabel" required placeholder="如：母亲 / 妹妹 / 女儿"></label>' +
        '<label class="fld"><span>检测状态 *</span><select name="carrierTestStatus"><option value="报告已明确携带">报告已明确携带</option><option value="专性携带者（已登记眼底基线）">专性携带者（已登记眼底基线）</option><option value="待安排检测">待安排检测</option><option value="未检测（未成年暂缓）">未检测（未成年暂缓）</option></select></label>' +
        '<label class="fld"><span>眼底与日常自述原话</span><input name="fundusSymptomNote"></label>' +
        '<label class="fld"><span>遗传咨询待问要点</span><input name="counselingTopicNote"></label>',
        function (v) {
          var rec = { loggedOn: today, relationLabel: v.relationLabel.trim(), carrierTestStatus: v.carrierTestStatus, fundusSymptomNote: v.fundusSymptomNote || '', counselingTopicNote: v.counselingTopicNote || '', org: '本人/家属自记' }
          persistRecord('family_carrier', rec, function (p) { p.familyCarrierScreens = [rec].concat(p.familyCarrierScreens || []) })
        })
      return
    }

    if (act === 'add-visit-prep') {
      openDialog('新增复诊/遗传咨询待问问题',
        '<label class="fld"><span>问题内容 *</span><textarea name="content" rows="3" required placeholder="输入下次复诊想问眼科、低视力康复科或医学遗传科医生的问题"></textarea></label>' +
        '<label class="fld"><span>关联记录</span><input name="sourceRef" placeholder="如：视野可比组 / 夜行场景 / 辅具复评 / 遗传咨询"></label>',
        function (v) {
          var rec = { kind: 'question', content: v.content.trim(), sourceRef: v.sourceRef || '复诊整理', addedOn: today, answeredOn: null, selectedForExport: true }
          persistRecord('visit_prep', rec, function (p) { p.visitPrep = (p.visitPrep || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-feeling') {
      openDialog('写一条私密感受（严格三出口隔离）',
        '<label class="fld"><span>主题</span><input name="topic" placeholder="如：夜行心理压力或职场/家庭沟通心情"></label>' +
        '<label class="fld"><span>内容 *</span><textarea name="body" rows="3" required></textarea></label>',
        function (v) {
          var rec = { kind: 'feel', notedOn: today, topic: v.topic || '私密随记', body: v.body.trim(), author: '本人', private: true }
          persistRecord('feeling', rec, function (p) { p.feelings = [rec].concat(p.feelings || []) })
        })
      return
    }

    if (act === 'add-med') {
      openDialog('照处方抄录在用滴眼液或药物',
        '<label class="fld"><span>名称 *</span><input name="name" required placeholder="如：玻璃酸钠滴眼液（无防腐剂）"></label>' +
        '<label class="fld"><span>处方医嘱原文（以处方为准）</span><input name="schedule" placeholder="如：眼干时按需滴眼（以处方为准）"></label>' +
        '<label class="fld"><span>备注</span><input name="note"></label>',
        function (v) {
          var rec = { name: v.name.trim(), schedule: v.schedule || '以处方为准', since: today, note: v.note || '' }
          persistRecord('med', rec, function (p) { p.meds = (p.meds || []).concat([rec]) })
        })
      return
    }

    if (act === 'add-doc') {
      openDialog('登记检查原件或 DICOM 资料',
        '<label class="fld"><span>文件名称 *</span><input name="name" required placeholder="如：2026-11-28_Humphrey视野与OCT报告.pdf"></label>' +
        '<label class="fld"><span>资料类型</span><input name="docType" value="检查报告原件"></label>',
        function (v) {
          var rec = { name: v.name.trim(), docType: v.docType || '检查报告原件', docDate: today, state: '已登记' }
          persistRecord('doc', rec, function (p) { p.docs = [rec].concat(p.docs || []) })
        })
      return
    }

    if (act === 'add-hospital') {
      openDialog('登记就诊医院与眼科/遗传专科门诊',
        '<label class="fld"><span>医院名称 *</span><input name="name" required></label>' +
        '<label class="fld"><span>科室</span><input name="dept" placeholder="如：眼科遗传病门诊 / 低视力康复科"></label>' +
        '<label class="fld"><span>门诊时间/联络备忘</span><input name="contact"></label>',
        function (v) {
          var rec = { name: v.name.trim(), dept: v.dept || '', contact: v.contact || '' }
          prof.hospitals = (prof.hospitals || []).concat([rec])
          render()
          if (window.CHOROIDEREMIA_LIVE_API) {
            fetch((window.CHOROIDEREMIA_API_BASE || '') + '/api/hospitals', {
              method: 'POST', headers: { 'content-type': 'application/json' },
              body: JSON.stringify({ profileKey: prof.id, name: rec.name, dept: rec.dept, contact: rec.contact })
            }).catch(function () {})
          }
          showToast('已登记就诊医院')
        })
      return
    }

    if (act === 'run-local-extract') {
      var txt = ($('#local-import-text') && $('#local-import-text').value) || ''
      if (!txt.trim()) { showToast('请先粘贴报告文本'); return }
      var found = []
      var lines = txt.split(/\r?\n/)
      var curDate = today
      lines.forEach(function (line) {
        var dm = line.match(/(\d{4}-\d{2}-\d{2})/)
        if (dm) curDate = dm[1]
        metricDefs().forEach(function (d) {
          var m = line.match(new RegExp('(?:' + d.key + '|' + shortTitleOf(d).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')\\s*[:：\\s]\\s*([+-]?\\d+(?:\\.\\d+)?)', 'i'))
          if (m) found.push({ metricCode: d.key, valueNum: Number(m[1]), unitRaw: d.unit, occurredAt: curDate, sourceText: line.trim() })
        })
      })
      state.lastImportCandidates = found
      render()
      showToast(found.length ? '本机抽取 ' + found.length + ' 条候选' : '未识别出无脉络膜症核心指标')
    }
  }

  function render() {
    var prof = currentProfile()
    var sel = $('#profile-select')
    if (sel) {
      sel.innerHTML = (data().profiles || []).map(function (p) {
        return '<option value="' + esc(p.id) + '"' + (p.id === prof.id ? ' selected' : '') + '>' + esc(p.name) + '</option>'
      }).join('')
    }
    var meta = $('#profile-meta')
    if (meta) meta.textContent = prof.tag || ''

    var nav = $('#nav')
    if (nav) {
      nav.innerHTML = NAV_ITEMS.map(function (item) {
        return '<button type="button" class="nav-btn' + (state.page === item.key ? ' active' : '') + '" data-nav="' + item.key + '"><span>' + esc(item.label) + '</span><small>' + esc(item.sub) + '</small></button>'
      }).join('')
    }

    var curNav = NAV_ITEMS[0]
    for (var i = 0; i < NAV_ITEMS.length; i++) if (NAV_ITEMS[i].key === state.page) curNav = NAV_ITEMS[i]
    if ($('#page-title')) $('#page-title').textContent = curNav.label
    if ($('#page-sub')) $('#page-sub').textContent = curNav.sub

    var curSub = state.sub[curNav.key] || curNav.subs[0].key
    var subtabs = $('#subtabs')
    if (subtabs) {
      subtabs.innerHTML = curNav.subs.map(function (s) {
        return '<button type="button" role="tab" class="subtab' + (curSub === s.key ? ' active' : '') + '" aria-selected="' + (curSub === s.key ? 'true' : 'false') + '" data-sub="' + s.key + '">' + esc(s.label) + '</button>'
      }).join('')
    }

    var main = $('#main')
    if (main) {
      if (state.page === 'dashboard') main.innerHTML = renderDashboard(prof, curSub)
      else if (state.page === 'metrics') main.innerHTML = renderMetrics(prof, curSub)
      else if (state.page === 'timeline') main.innerHTML = renderTimeline(prof, curSub)
      else if (state.page === 'treatment') main.innerHTML = renderTreatment(prof, curSub)
      else if (state.page === 'care') main.innerHTML = renderCare(prof, curSub)
      else if (state.page === 'trials') main.innerHTML = renderTrials(prof, curSub)
      else if (state.page === 'records') main.innerHTML = renderRecords(prof, curSub)
      else if (state.page === 'visits') main.innerHTML = renderVisits(prof, curSub)
    }
  }

  function bindEvents() {
    document.addEventListener('click', function (ev) {
      var navBtn = ev.target.closest('[data-nav]')
      if (navBtn) { state.page = navBtn.getAttribute('data-nav'); render(); return }

      var subBtn = ev.target.closest('[data-sub]')
      if (subBtn) { state.sub[state.page] = subBtn.getAttribute('data-sub'); render(); return }

      var flipCard = ev.target.closest('[data-flip]')
      if (flipCard) {
        var k = flipCard.getAttribute('data-flip')
        state.flipped[k] = !state.flipped[k]
        flipCard.classList.toggle('flipped', state.flipped[k])
        return
      }

      var dot = ev.target.closest('[data-pin-metric]')
      if (dot) {
        var mk = dot.getAttribute('data-pin-metric'), idx = Number(dot.getAttribute('data-pin-idx'))
        var def = defOf(mk), rows = labsFor(currentProfile(), mk, state.range)
        if (def && rows[idx]) {
          state.pinnedPoint = { title: shortTitleOf(def), date: rows[idx].date, value: fmtNum(rows[idx].value, def.decimals), unit: def.unit, org: rows[idx].org }
          render()
        }
        return
      }

      var actBtn = ev.target.closest('[data-action]')
      if (actBtn) { handleAction(actBtn.getAttribute('data-action'), actBtn); return }
    })

    document.addEventListener('change', function (ev) {
      var t = ev.target
      if (t.id === 'profile-select') {
        state.profileId = t.value
        var prof = currentProfile()
        state.sel = (prof.dashKeys && prof.dashKeys.length) ? prof.dashKeys.slice() : ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE']
        state.pinnedPoint = null
        render()
      } else if (t.id === 'chart-range') {
        state.range = t.value; render()
      } else if (t.id === 'toggle-episodes') {
        state.showEpisodes = t.checked; render()
      } else if (t.hasAttribute('data-pick-metric')) {
        var k = t.getAttribute('data-pick-metric')
        var idx = state.sel.indexOf(k)
        if (t.checked && idx < 0) state.sel.push(k)
        if (!t.checked && idx >= 0) state.sel.splice(idx, 1)
        render()
      } else if (t.id === 'trial-type') { state.trialPrefs.type = t.value; render()
      } else if (t.id === 'trial-region') { state.trialPrefs.region = t.value; render()
      } else if (t.id === 'trial-subtype') { state.trialPrefs.subtype = t.value; render() }
    })

    document.addEventListener('input', function (ev) {
      if (ev.target.id === 'trial-kw') { state.trialPrefs.keyword = ev.target.value; render() }
    })

    if ($('#btn-theme')) $('#btn-theme').onclick = function () {
      state.themeIdx = (state.themeIdx + 1) % THEMES.length
      document.documentElement.setAttribute('data-theme', THEMES[state.themeIdx])
    }
    if ($('#btn-font')) $('#btn-font').onclick = function () {
      state.largeFont = !state.largeFont
      document.body.classList.toggle('large', state.largeFont)
    }
    if ($('#btn-menu')) $('#btn-menu').onclick = function () {
      var sb = $('#sidebar'); if (sb) sb.classList.toggle('open')
    }
    if ($('#agent-toggle')) $('#agent-toggle').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.toggle('collapsed')
    }
    if ($('#btn-agent-close')) $('#btn-agent-close').onclick = function () {
      var p = $('#agent-pane'); if (p) p.classList.add('collapsed')
    }
    if ($('#btn-agent-send')) $('#btn-agent-send').onclick = function () {
      var inp = $('#agent-input'), body = $('#agent-body')
      if (!inp || !body || !inp.value.trim()) return
      var txt = inp.value.trim()
      body.innerHTML += '<div class="agent-msg user">' + esc(txt) + '</div>' +
        '<div class="agent-msg bot">（演示模式）已收到脱敏复诊草稿；在 DSH Desktop 宿主态中，右侧将直接承接原生 AI 对话引擎。</div>'
      inp.value = ''
      body.scrollTop = body.scrollHeight
    }
    if ($('#dialog-close')) $('#dialog-close').onclick = function () { $('#dialog').close() }
    if ($('#dialog-cancel')) $('#dialog-cancel').onclick = function () { $('#dialog').close() }
  }

  window.CHOROIDEREMIA_APP = {
    info: APP_INFO,
    state: state,
    render: render
  }

  document.addEventListener('DOMContentLoaded', function () {
    bindEvents()
    render()
  })
})()


/* ── 开发版/宿主态数据源（scripts/migrate-public.mjs 注入点；原型无此块）── */
;(function () {
  var apiBase = "__API_BASE__"
  if (location.protocol === 'file:') return
  if (window.parent !== window) {
    var dieIds = ['agent-pane', 'agent-splitter', 'agent-toggle']
    for (var i = 0; i < dieIds.length; i++) {
      var dead = document.getElementById(dieIds[i])
      if (dead && dead.parentNode) dead.parentNode.removeChild(dead)
    }
  }
  window.CHOROIDEREMIA_API_BASE = apiBase
  fetch(apiBase + '/api/bootstrap').then(function (r) {
    if (!r.ok) throw new Error('HTTP ' + r.status)
    return r.json()
  }).then(function (b) {
    if (!b || !Array.isArray(b.profiles) || !b.profiles.length || b.TODAY == null) throw new Error('bootstrap 形状不符')
    window.CHOROIDEREMIA_LIVE_API = true
    window.DEMO_DATA.TODAY = b.TODAY
    window.DEMO_DATA.profiles = b.profiles
    if (Array.isArray(b.METRIC_DEFS) && b.METRIC_DEFS.length) window.DEMO_DATA.METRIC_DEFS = b.METRIC_DEFS
    if (Array.isArray(b.METRIC_GROUPS) && b.METRIC_GROUPS.length) window.DEMO_DATA.METRIC_GROUPS = b.METRIC_GROUPS
    var app = window.CHOROIDEREMIA_APP
    if (app && app.render) {
      app.state.profileId = b.profiles[0].id
      app.render()
    }
  }).catch(function (e) {
    console.warn('[chmpal] bootstrap 不可用，继续使用演示数据：', String((e && e.message) || e))
  })
  fetch(apiBase + '/api/trials').then(function (r) {
    return r.ok ? r.json() : null
  }).then(function (t) {
    if (t && Array.isArray(t.records) && t.records.length && window.CHOROIDEREMIA_APP) {
      window.CHOROIDEREMIA_APP.state.trialRecords = t.records
      if (t.total) window.CHOROIDEREMIA_APP.state.trialSnapshotTotal = t.total
      if (window.CHOROIDEREMIA_APP.state.page === 'trials') window.CHOROIDEREMIA_APP.render()
    }
  }).catch(function () {})
})()
