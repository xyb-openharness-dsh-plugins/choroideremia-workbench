/**
 * 小脉络宝 ChmPal · 真实 SQLite 持久化层（对应 schema/schema.sql & 0001_initial.sql）
 *
 * 硬约束：
 *  1. 迁移只增不改（schema/00*.sql 按编号执行并记录 sha256 账本）；
 *  2. 裸 SELECT 一律 ORDER BY rowid 保证读序确定；
 *  3. 演示种子直接同源读取 public/demo-data.js（开发态回退 prototypes/v0.1/demo-data.js），杜绝两套数据漂移；
 *  4. 三出口私密隔离走 lib/privacy.mjs 的 filterPublicRecords / stripPrivateFromBootstrap；
 *  5. 全部事实写入支持版本字段 ver，新建真实档案写 is_demo = 0 与周子轩/沈明泽演示档案并存。
 */
import { DatabaseSync } from 'node:sqlite'
import { readFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { runInNewContext } from 'node:vm'
import { filterPublicRecords, stripPrivateFromBootstrap, countPrivateRecords } from './privacy.mjs'

const HERE = dirname(fileURLToPath(import.meta.url))
export const ROOT_DIR = join(HERE, '..')
export const SCHEMA_DIR = join(ROOT_DIR, 'schema')

export function migrationFiles(dir = SCHEMA_DIR) {
  if (!existsSync(dir)) return []
  return readdirSync(dir).filter((f) => /^\d{4}_.*\.sql$/.test(f)).sort()
}

export function sha256(text) {
  return createHash('sha256').update(text).digest('hex')
}

export function openStore(file) {
  if (file !== ':memory:') mkdirSync(dirname(file), { recursive: true })
  const db = new DatabaseSync(file)
  db.exec('PRAGMA foreign_keys = ON;')
  db.exec('PRAGMA journal_mode = WAL;')
  migrate(db)
  return db
}

export function migrate(db, dir = SCHEMA_DIR) {
  db.exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
    migration TEXT PRIMARY KEY,
    sha256 TEXT NOT NULL,
    applied_at TEXT NOT NULL DEFAULT (datetime('now'))
  );`)
  const applied = new Set(
    db.prepare('SELECT migration FROM schema_migrations ORDER BY rowid').all().map((r) => r.migration),
  )
  const files = migrationFiles(dir)
  let ran = 0
  for (const f of files) {
    if (applied.has(f)) continue
    const sql = readFileSync(join(dir, f), 'utf8')
    db.exec('BEGIN')
    try {
      db.exec(sql)
      db.prepare('INSERT INTO schema_migrations (migration, sha256) VALUES (?,?)').run(f, sha256(sql))
      db.exec('COMMIT')
      ran += 1
    } catch (error) {
      db.exec('ROLLBACK')
      throw new Error(`迁移 ${f} 失败：${error.message}`)
    }
  }
  return { ran, total: files.length }
}

export function closeStore(db) {
  try { db?.close?.() } catch { /* 已关闭 */ }
}

export function tableNames(db) {
  return db.prepare(`SELECT name FROM sqlite_master WHERE type='table'
    AND name NOT LIKE 'sqlite_%' AND name <> 'schema_migrations' ORDER BY name`).all().map((r) => r.name)
}

let _cachedSeed = null
export function loadDemoSeed() {
  if (_cachedSeed) return _cachedSeed
  const cands = [
    join(ROOT_DIR, 'public', 'demo-data.js'),
    join(ROOT_DIR, 'prototypes', 'v0.1', 'demo-data.js'),
  ]
  const file = cands.find((p) => existsSync(p))
  if (!file) throw new Error('找不到 demo-data.js（既无 public/ 也无 prototypes/v0.1/）')
  const code = readFileSync(file, 'utf8')
  const sandbox = { window: {} }
  sandbox.globalThis = sandbox.window
  runInNewContext(code, sandbox, { filename: file })
  if (!sandbox.window.DEMO_DATA) throw new Error('demo-data.js 未导出 DEMO_DATA')
  _cachedSeed = sandbox.window.DEMO_DATA
  return _cachedSeed
}

export function hasDemoData(db) {
  const row = db.prepare('SELECT COUNT(*) AS n FROM subjects WHERE is_demo = 1').get()
  return Number(row?.n || 0) > 0
}

const CHILD_TABLES = [
  'lab_results', 'chm_genetic_profiles', 'rehab_intervention_logs', 'nyctalopia_scene_logs',
  'visual_field_exams', 'retinal_imaging_screens', 'low_vision_aid_logs',
  'family_carrier_screens', 'feelings_logs', 'visit_prep_items', 'trials_matches',
  'viewpoints', 'reports', 'hospitals', 'documents', 'meds', 'profile_facts',
  'section_titles', 'metric_group_titles',
]

export const DEFAULT_METRIC_GROUPS = [
  { key: 'central_vision', title: '1. 中心视力（ETDRS / logMAR · 同设备可比）' },
  { key: 'visual_field', title: '2. 视野检查（Humphrey / Goldmann 可比组）' },
  { key: 'dark_adaptation', title: '3. 夜盲与暗适应场景表现（表达面）' },
  { key: 'retinal_oct', title: '4. 黄斑 OCT 与椭圆体带（EZ）结构' },
  { key: 'fundus_faf', title: '5. 眼底自发荧光（FAF）残存 RPE 岛面积' },
  { key: 'microperimetry_erg', title: '6. 微视野（MAIA/MP-1）与电生理 ERG' },
  { key: 'anterior_iop', title: '7. 眼压与伴随晶状体/前节随访' },
  { key: 'low_vision_aids', title: '8. 低视力辅具适配与阅读效率' },
  { key: 'contrast_daily_life', title: '9. 对比敏感度与日光/强光适应' },
]

export function seedDemoData(db, { force = false } = {}) {
  if (!force && hasDemoData(db)) {
    const n = db.prepare('SELECT COUNT(*) AS n FROM subjects').get().n
    return { skipped: true, profiles: Number(n) }
  }
  const seed = loadDemoSeed()
  db.exec('BEGIN')
  try {
    if (force) {
      const demoKeys = db.prepare('SELECT profile_key FROM subjects WHERE is_demo = 1 ORDER BY rowid').all().map((r) => r.profile_key)
      for (const k of demoKeys) {
        for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(k)
        db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(k)
      }
    }

    const insMetric = db.prepare(`INSERT OR REPLACE INTO metric_defs
      (key, title, category, unit, decimals, chart_mode, change_mode, color, ctcae_term, note, ord)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    ;(seed.METRIC_DEFS || []).forEach((m, idx) => {
      insMetric.run(
        m.key, m.title, m.category, m.unit, m.decimals ?? 1,
        m.chartMode || 'curve', m.changeMode || 'pct',
        m.color || '#1e5a8a', m.ctcaeTerm ?? null, m.note ?? null, idx,
      )
    })

    const insSubject = db.prepare(`INSERT OR REPLACE INTO subjects
      (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`)
    const insGroupTitle = db.prepare(`INSERT OR REPLACE INTO metric_group_titles
      (profile_key, category, title, ord) VALUES (?,?,?,?)`)
    const insGenetic = db.prepare(`INSERT INTO chm_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text,
       fundus_baseline_text, family_carrier_summary, counseling_proxy_text,
       report_org, report_ref, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insRehab = db.prepare(`INSERT INTO rehab_intervention_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct,
       reading_speed_cpm, lighting_env_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insScene = db.prepare(`INSERT INTO nyctalopia_scene_logs
      (profile_key, observed_on, scene_kind, outcome_label, nyctalopia_mobility_grade,
       dark_adapt_minutes, company_mode, aids_used_text, vf_md_paired_db, bcva_paired_logmar,
       scene_detail_note, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,0,1,?)`)
    const insLab = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insVf = db.prepare(`INSERT INTO visual_field_exams
      (profile_key, examined_on, device_group, md_od_db, md_os_db, goldmann_area_pct,
       visual_field_ring_grade, reliability_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insImg = db.prepare(`INSERT INTO retinal_imaging_screens
      (profile_key, screened_on, modality_track, oct_cmt_od_um, oct_cmt_os_um, oct_ez_width_od_um,
       faf_area_od_mm2, faf_area_os_mm2, oct_cme_note, faf_erg_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insAid = db.prepare(`INSERT INTO low_vision_aid_logs
      (profile_key, logged_on, aid_category, aid_name, use_scene, low_vision_aid_dependence_grade,
       reading_mode_note, effect_self_note, active_flag, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
    const insCarrier = db.prepare(`INSERT INTO family_carrier_screens
      (profile_key, logged_on, relation_label, carrier_test_status, fundus_symptom_note,
       counseling_topic_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)
    const insMed = db.prepare(`INSERT INTO meds
      (profile_key, name, schedule_text, since_on, note, is_private, ver)
      VALUES (?,?,?,?,?,?,1)`)
    const insVisit = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,1)`)
    const insFeel = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
    const insReport = db.prepare(`INSERT INTO reports
      (profile_key, report_key, title, kind, reported_on, source_state, key_finding, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,1,?)`)
    const insDoc = db.prepare(`INSERT INTO documents
      (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on)
      VALUES (?,?,?,?,?,?,?,?)`)
    const insHosp = db.prepare(`INSERT INTO hospitals
      (profile_key, name, dept, contact, ver, created_on)
      VALUES (?,?,?,?,?,?)`)
    const insTrial = db.prepare(`INSERT OR REPLACE INTO trials_matches
      (profile_key, nct_id, record_id, snapshot_date, tier_label, matched_count, checked_count, unknown_count,
       evidence_json, status_note, is_saved, user_track_state, saved_on, note)
      VALUES (?,?,?,?,?,?,?,?,?,?,1,'准备问',?,NULL)`)
    const insFact = db.prepare(`INSERT OR REPLACE INTO profile_facts
      (profile_key, fact_key, fact_value, fact_date, is_private, ver)
      VALUES (?,?,?,?,0,1)`)

    const groups = Array.isArray(seed.METRIC_GROUPS) && seed.METRIC_GROUPS.length ? seed.METRIC_GROUPS : DEFAULT_METRIC_GROUPS

    for (const p of seed.profiles || []) {
      const dashKeys = Array.isArray(p.dashKeys) && p.dashKeys.length
        ? p.dashKeys
        : ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE']
      insSubject.run(
        p.id, p.name, p.ageYears ?? null, p.tag ?? null, p.headline ?? null,
        p.anchorDate ?? null, p.anchorLabel ?? null, p.actionPlan ?? null,
        JSON.stringify(dashKeys), seed.TODAY, p.isDemo ? 1 : 0,
      )
      groups.forEach((g, idx) => insGroupTitle.run(p.id, g.key, g.title, idx))

      if (p.chmRecord && p.chmRecord.geneSymbolText) {
        const gp = p.chmRecord
        insGenetic.run(
          p.id, gp.specimenDate ?? null, gp.geneSymbolText || '', gp.variantVerbatimText || '',
          gp.inheritanceOriginText ?? null, gp.fundusBaselineText ?? null, gp.familyCarrierSummary ?? null,
          gp.counselingProxyText ?? null, gp.reportOrg ?? null, gp.reportRef ?? null, seed.TODAY,
        )
        if (gp.subtypeLabel) insFact.run(p.id, 'chm_subtype_label', gp.subtypeLabel, seed.TODAY)
      }
      for (const sc of p.nyctalopiaSceneLogs || []) {
        insScene.run(
          p.id, sc.observedOn, sc.sceneKind || 'night_travel', sc.outcomeLabel || '吃力',
          sc.nyctalopiaMobilityGrade ?? null, sc.darkAdaptMinutes ?? null,
          sc.companyMode ?? null, sc.aidsUsedText ?? null, sc.vfMdPairedDb ?? null,
          sc.bcvaPairedLogmar ?? null, sc.sceneDetailNote ?? null,
          sc.recorderOrg ?? null, sc.note ?? null, seed.TODAY,
        )
      }
      for (const t of p.treatments || []) {
        insRehab.run(
          p.id, t.courseKind, t.title, t.regimenText ?? null, t.startDate, t.endDate ?? null,
          t.adherencePct ?? null, t.readingSpeedCpm ?? null, t.lightingEnvNote ?? null,
          t.statusText ?? null, t.org ?? null, t.note ?? null, seed.TODAY,
        )
      }
      for (const l of p.labs || []) {
        insLab.run(
          p.id, l.metricKey, l.date ?? null, l.carePhase ?? null, l.value ?? null, l.valueText ?? null,
          l.unit ?? null, l.refLow ?? null, l.refHigh ?? null, l.method ?? null,
          l.org ?? null, l.reportId ?? null, l.private ? 1 : 0, l.note ?? null,
        )
      }
      for (const vf of p.visualFieldExams || []) {
        insVf.run(
          p.id, vf.examinedOn, vf.deviceGroup || 'HVF-30-2-SITA-Fast', vf.mdOdDb ?? null,
          vf.mdOsDb ?? null, vf.goldmannAreaPct ?? null, vf.visualFieldRingGrade ?? null,
          vf.reliabilityNote ?? null, vf.nextDueNote ?? null, vf.org ?? null, vf.note ?? null, vf.private ? 1 : 0,
        )
      }
      for (const im of p.retinalImagingScreens || []) {
        insImg.run(
          p.id, im.screenedOn, im.modalityTrack || 'oct', im.octCmtOdUm ?? null,
          im.octCmtOsUm ?? null, im.octEzWidthOdUm ?? null, im.fafAreaOdMm2 ?? null,
          im.fafAreaOsMm2 ?? null, im.octCmeNote ?? null, im.fafErgNote ?? null,
          im.nextDueNote ?? null, im.org ?? null, im.note ?? null, im.private ? 1 : 0,
        )
      }
      for (const aid of p.lowVisionAidLogs || []) {
        insAid.run(
          p.id, aid.loggedOn, aid.aidCategory || 'electronic', aid.aidName,
          aid.useScene ?? null, aid.lowVisionAidDependenceGrade ?? null,
          aid.readingModeNote ?? null, aid.effectSelfNote ?? null,
          aid.active === false ? 0 : 1, aid.org ?? null, aid.note ?? null, aid.private ? 1 : 0,
        )
      }
      for (const fc of p.familyCarrierScreens || []) {
        insCarrier.run(
          p.id, fc.loggedOn, fc.relationLabel, fc.carrierTestStatus || '待安排检测',
          fc.fundusSymptomNote ?? null, fc.counselingTopicNote ?? null,
          fc.org ?? null, fc.note ?? null, fc.private ? 1 : 0,
        )
      }
      for (const m of p.meds || []) {
        insMed.run(p.id, m.name, m.schedule ?? null, m.since ?? null, m.note ?? null, m.private ? 1 : 0)
      }
      for (const v of p.visitPrep || []) {
        insVisit.run(
          p.id, v.kind || 'question', v.content, v.sourceRef ?? null,
          v.selectedForExport === false ? 0 : 1, v.addedOn ?? seed.TODAY, v.answeredOn ?? null, v.private ? 1 : 0,
        )
      }
      for (const f of p.feelings || []) {
        insFeel.run(p.id, f.kind || 'feel', f.notedOn, f.topic ?? null, f.body, f.author ?? '本人', f.private === false ? 0 : 1)
      }
      for (const r of p.reports || []) {
        insReport.run(p.id, r.reportKey ?? null, r.title, r.kind ?? null, r.reportedOn ?? null, r.sourceState ?? '原件已登记', r.keyFinding ?? null, r.private ? 1 : 0, seed.TODAY)
      }
      for (const d of p.docs || []) {
        insDoc.run(p.id, d.name, d.docType ?? null, d.docDate ?? null, d.state ?? '已登记', d.filePath ?? null, d.private ? 1 : 0, seed.TODAY)
      }
      for (const h of p.hospitals || []) {
        insHosp.run(p.id, h.name, h.dept ?? null, h.contact ?? null, 1, seed.TODAY)
      }
      for (const tr of p.savedTrials || []) {
        insTrial.run(
          p.id, tr.nctId, tr.recordId || `CTGOV:${tr.nctId}`, seed.TODAY,
          tr.tierLabel || '字段都对得上', tr.matchedCount ?? 3, tr.checkedCount ?? 3, tr.unknownCount ?? 1,
          JSON.stringify(tr.evidence || []), tr.statusNote || '登记状态，未核实', seed.TODAY,
        )
      }
    }

    db.exec('COMMIT')
    return { skipped: false, profiles: (seed.profiles || []).length }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function readMetricDefs(db) {
  return db.prepare('SELECT * FROM metric_defs ORDER BY ord, rowid').all().map((r) => ({
    key: r.key,
    title: r.title,
    category: r.category,
    unit: r.unit,
    decimals: r.decimals,
    chartMode: r.chart_mode,
    discrete: r.chart_mode === 'dots' || r.chart_mode === 'discrete_node',
    changeMode: r.change_mode,
    color: r.color,
    ctcaeTerm: r.ctcae_term,
    note: r.note,
  }))
}

export function readMetricGroups(db) {
  const rows = db.prepare('SELECT DISTINCT category, title, ord FROM metric_group_titles ORDER BY ord, rowid').all()
  if (!rows.length) return DEFAULT_METRIC_GROUPS
  const seen = new Set()
  const out = []
  for (const r of rows) {
    if (seen.has(r.category)) continue
    seen.add(r.category)
    out.push({ key: r.category, title: r.title })
  }
  return out
}

export function readSubject(db, profileKey) {
  const s = db.prepare('SELECT * FROM subjects WHERE profile_key = ?').get(profileKey)
  if (!s) return null
  const parseJson = (str, fallback) => { try { return str ? JSON.parse(str) : fallback } catch { return fallback } }
  const genRow = db.prepare('SELECT * FROM chm_genetic_profiles WHERE profile_key = ? ORDER BY rowid DESC LIMIT 1').get(profileKey)
  const subtypeFact = db.prepare("SELECT fact_value FROM profile_facts WHERE profile_key = ? AND fact_key = 'chm_subtype_label' ORDER BY ver DESC LIMIT 1").get(profileKey)
  const chmRecord = genRow ? {
    specimenDate: genRow.specimen_date,
    geneSymbolText: genRow.gene_symbol_text,
    variantVerbatimText: genRow.variant_verbatim_text,
    inheritanceOriginText: genRow.inheritance_origin_text,
    fundusBaselineText: genRow.fundus_baseline_text,
    familyCarrierSummary: genRow.family_carrier_summary,
    counselingProxyText: genRow.counseling_proxy_text,
    reportOrg: genRow.report_org,
    reportRef: genRow.report_ref,
    subtypeLabel: subtypeFact?.fact_value || genRow.gene_symbol_text || '',
  } : null

  const nyctalopiaSceneLogs = db.prepare('SELECT * FROM nyctalopia_scene_logs WHERE profile_key = ? ORDER BY observed_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    observedOn: r.observed_on,
    sceneKind: r.scene_kind,
    outcomeLabel: r.outcome_label,
    nyctalopiaMobilityGrade: r.nyctalopia_mobility_grade,
    darkAdaptMinutes: r.dark_adapt_minutes,
    companyMode: r.company_mode,
    aidsUsedText: r.aids_used_text,
    vfMdPairedDb: r.vf_md_paired_db,
    bcvaPairedLogmar: r.bcva_paired_logmar,
    sceneDetailNote: r.scene_detail_note,
    recorderOrg: r.recorder_org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const treatments = db.prepare('SELECT * FROM rehab_intervention_logs WHERE profile_key = ? ORDER BY start_date, rowid').all(profileKey).map((r) => ({
    id: r.id,
    courseKind: r.course_kind,
    title: r.title,
    regimenText: r.regimen_text,
    startDate: r.start_date,
    endDate: r.end_date,
    adherencePct: r.adherence_pct,
    readingSpeedCpm: r.reading_speed_cpm,
    lightingEnvNote: r.lighting_env_note,
    statusText: r.status_text,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const labs = db.prepare('SELECT * FROM lab_results WHERE profile_key = ? ORDER BY measured_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    metricKey: r.metric_key,
    date: r.measured_on,
    carePhase: r.care_phase,
    value: r.value,
    valueText: r.value_text,
    unit: r.unit,
    refLow: r.ref_low,
    refHigh: r.ref_high,
    method: r.method,
    org: r.org,
    reportId: r.report_id,
    private: Boolean(r.is_private),
    note: r.note,
  }))

  const visualFieldExams = db.prepare('SELECT * FROM visual_field_exams WHERE profile_key = ? ORDER BY examined_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    examinedOn: r.examined_on,
    deviceGroup: r.device_group,
    mdOdDb: r.md_od_db,
    mdOsDb: r.md_os_db,
    goldmannAreaPct: r.goldmann_area_pct,
    visualFieldRingGrade: r.visual_field_ring_grade,
    reliabilityNote: r.reliability_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const retinalImagingScreens = db.prepare('SELECT * FROM retinal_imaging_screens WHERE profile_key = ? ORDER BY screened_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    screenedOn: r.screened_on,
    modalityTrack: r.modality_track,
    octCmtOdUm: r.oct_cmt_od_um,
    octCmtOsUm: r.oct_cmt_os_um,
    octEzWidthOdUm: r.oct_ez_width_od_um,
    fafAreaOdMm2: r.faf_area_od_mm2,
    fafAreaOsMm2: r.faf_area_os_mm2,
    octCmeNote: r.oct_cme_note,
    fafErgNote: r.faf_erg_note,
    nextDueNote: r.next_due_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const lowVisionAidLogs = db.prepare('SELECT * FROM low_vision_aid_logs WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    aidCategory: r.aid_category,
    aidName: r.aid_name,
    useScene: r.use_scene,
    lowVisionAidDependenceGrade: r.low_vision_aid_dependence_grade,
    readingModeNote: r.reading_mode_note,
    effectSelfNote: r.effect_self_note,
    active: Boolean(r.active_flag),
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const familyCarrierScreens = db.prepare('SELECT * FROM family_carrier_screens WHERE profile_key = ? ORDER BY logged_on, rowid').all(profileKey).map((r) => ({
    id: r.id,
    loggedOn: r.logged_on,
    relationLabel: r.relation_label,
    carrierTestStatus: r.carrier_test_status,
    fundusSymptomNote: r.fundus_symptom_note,
    counselingTopicNote: r.counseling_topic_note,
    org: r.org,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const meds = db.prepare('SELECT * FROM meds WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    schedule: r.schedule_text,
    since: r.since_on,
    note: r.note,
    private: Boolean(r.is_private),
  }))

  const visitPrep = db.prepare('SELECT * FROM visit_prep_items WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.item_kind,
    content: r.content,
    sourceRef: r.source_ref,
    selectedForExport: Boolean(r.selected_for_export),
    addedOn: r.added_on,
    answeredOn: r.answered_on,
    private: Boolean(r.is_private),
  }))

  const feelings = db.prepare('SELECT * FROM feelings_logs WHERE profile_key = ? ORDER BY noted_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    kind: r.kind,
    notedOn: r.noted_on,
    topic: r.topic,
    body: r.body,
    author: r.author,
    private: Boolean(r.is_private),
  }))

  const reports = db.prepare('SELECT * FROM reports WHERE profile_key = ? ORDER BY reported_on DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    reportKey: r.report_key,
    title: r.title,
    kind: r.kind,
    reportedOn: r.reported_on,
    sourceState: r.source_state,
    keyFinding: r.key_finding,
    private: Boolean(r.is_private),
  }))

  const docs = db.prepare('SELECT * FROM documents WHERE profile_key = ? ORDER BY doc_date DESC, rowid DESC').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    docType: r.doc_type,
    docDate: r.doc_date,
    state: r.state,
    filePath: r.file_path,
    private: Boolean(r.is_private),
  }))

  const hospitals = db.prepare('SELECT * FROM hospitals WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    id: r.id,
    name: r.name,
    dept: r.dept,
    contact: r.contact,
  }))

  const savedTrials = db.prepare('SELECT * FROM trials_matches WHERE profile_key = ? ORDER BY rowid').all(profileKey).map((r) => ({
    nctId: r.nct_id,
    recordId: r.record_id,
    snapshotDate: r.snapshot_date,
    tierLabel: r.tier_label,
    matchedCount: r.matched_count,
    checkedCount: r.checked_count,
    unknownCount: r.unknown_count,
    evidence: parseJson(r.evidence_json, []),
    statusNote: r.status_note,
    userTrackState: r.user_track_state,
    savedOn: r.saved_on,
  }))

  const profile = {
    id: s.profile_key,
    name: s.name,
    ageYears: s.age_years,
    tag: s.meta || '',
    headline: s.headline || '',
    anchorDate: s.anchor_date,
    anchorLabel: s.anchor_label || '',
    actionPlan: s.action_plan,
    dashKeys: parseJson(s.dash_keys, ['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE']),
    isDemo: Boolean(s.is_demo),
    chmRecord,
    nyctalopiaSceneLogs,
    treatments,
    labs,
    visualFieldExams,
    retinalImagingScreens,
    lowVisionAidLogs,
    familyCarrierScreens,
    meds,
    visitPrep,
    feelings,
    reports,
    docs,
    hospitals,
    savedTrials,
  }
  profile.privateCount = countPrivateRecords(profile)
  return profile
}

export function readBootstrap(db) {
  const keys = db.prepare('SELECT profile_key FROM subjects ORDER BY is_demo DESC, rowid ASC').all().map((r) => r.profile_key)
  const profiles = keys.map((k) => readSubject(db, k)).filter(Boolean)
  const seed = (() => { try { return loadDemoSeed() } catch { return { TODAY: '2026-11-28' } } })()
  return {
    TODAY: seed.TODAY || '2026-11-28',
    METRIC_DEFS: readMetricDefs(db),
    METRIC_GROUPS: readMetricGroups(db),
    profiles,
  }
}

export function bootstrapForExit(db, exit = 'export') {
  const raw = readBootstrap(db)
  if (exit === 'raw') return raw
  return stripPrivateFromBootstrap(raw)
}

export function readDerivedStatus(db, profileKey, today = '2026-11-28') {
  const p = readSubject(db, profileKey)
  if (!p) return null
  const publicLabs = filterPublicRecords(p.labs)
  const latestByKey = {}
  for (const l of publicLabs) latestByKey[l.metricKey] = l
  const anchorDays = p.anchorDate ? Math.round((Date.parse(today + 'T00:00:00') - Date.parse(p.anchorDate + 'T00:00:00')) / 86400000) : null
  return {
    profileKey: p.id,
    name: p.name,
    anchorDate: p.anchorDate,
    anchorDays,
    privateCount: countPrivateRecords(p),
    latest: latestByKey,
  }
}

export function listSubjects(db) {
  return db.prepare('SELECT profile_key, name, age_years, meta, is_demo, created_on FROM subjects ORDER BY is_demo DESC, rowid ASC').all()
}

export function createSubject(db, input = {}) {
  const name = String(input.name || '').trim()
  if (!name) throw new Error('随访档案称呼不能为空')
  const key = String(input.profileKey || ('chm-' + Date.now().toString(36))).replace(/[^a-zA-Z0-9_-]/g, '')
  const today = new Date().toISOString().slice(0, 10)
  const ageYears = input.ageYears != null && input.ageYears !== '' ? Number(input.ageYears) : null
  const meta = String(input.meta || input.tag || '新建无脉络膜症（CHM）本机随访档案').trim()
  const headline = String(input.headline || `${name} 的本机随访档案，可陆续登记 CHM/REP1 基因报告原文、同设备中心视力与视野可比组、夜盲暗适应场景、OCT/FAF 影像与低视力辅具使用记录。`).trim()
  const anchorDate = input.anchorDate ? String(input.anchorDate).trim() : today
  const anchorLabel = String(input.anchorLabel || '首次建档随访起点').trim()

  db.prepare(`INSERT INTO subjects
    (profile_key, name, age_years, meta, headline, anchor_date, anchor_label, action_plan, dash_keys, created_on, is_demo)
    VALUES (?,?,?,?,?,?,?,NULL,?,?,0)`)
    .run(key, name, Number.isFinite(ageYears) ? ageYears : null, meta, headline, anchorDate, anchorLabel, JSON.stringify(['BCVA_LOGMAR_OD', 'VF_MD_OD', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE']), today)

  const insGroupTitle = db.prepare('INSERT OR REPLACE INTO metric_group_titles (profile_key, category, title, ord) VALUES (?,?,?,?)')
  DEFAULT_METRIC_GROUPS.forEach((g, idx) => insGroupTitle.run(key, g.key, g.title, idx))

  if (input.geneSymbolText || input.variantVerbatimText || input.familyCarrierSummary) {
    db.prepare(`INSERT INTO chm_genetic_profiles
      (profile_key, specimen_date, gene_symbol_text, variant_verbatim_text, inheritance_origin_text, family_carrier_summary, created_on)
      VALUES (?,?,?,?,?,?,?)`)
      .run(key, anchorDate, String(input.geneSymbolText || 'CHM (Xq21.2 / REP1) 待补充'), String(input.variantVerbatimText || '待补充基因报告原文'), input.inheritanceOriginText ?? null, input.familyCarrierSummary ?? null, today)
  }
  return { ok: true, profileKey: key, profile: readSubject(db, key) }
}

export function deleteSubject(db, profileKey) {
  const key = String(profileKey || '').trim()
  if (!key) throw new Error('缺少 profileKey')
  const row = db.prepare('SELECT is_demo FROM subjects WHERE profile_key = ?').get(key)
  if (!row) throw new Error('档案不存在：' + key)
  db.exec('BEGIN')
  try {
    for (const t of CHILD_TABLES) db.prepare(`DELETE FROM ${t} WHERE profile_key = ?`).run(key)
    const batches = db.prepare('SELECT id FROM import_batches WHERE profile_key = ?').all(key).map((b) => b.id)
    for (const bid of batches) {
      db.prepare('DELETE FROM import_conflicts WHERE batch_id = ?').run(bid)
      db.prepare('DELETE FROM import_candidates WHERE batch_id = ?').run(bid)
    }
    db.prepare('DELETE FROM import_batches WHERE profile_key = ?').run(key)
    db.prepare('DELETE FROM subjects WHERE profile_key = ?').run(key)
    db.exec('COMMIT')
    return { ok: true, deleted: key }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function saveHospital(db, input = {}) {
  const key = String(input.profileKey || '').trim()
  const name = String(input.name || '').trim()
  if (!key || !name) throw new Error('缺少 profileKey 或医院名称')
  const today = new Date().toISOString().slice(0, 10)
  const info = db.prepare('INSERT INTO hospitals (profile_key, name, dept, contact, ver, created_on) VALUES (?,?,?,?,1,?)')
    .run(key, name, input.dept ? String(input.dept).trim() : null, input.contact ? String(input.contact).trim() : null, today)
  return { ok: true, id: Number(info.lastInsertRowid) }
}

export function addRecord(db, input = {}) {
  const kind = String(input.kind || '').trim()
  const key = String(input.profileKey || '').trim()
  const p = input.payload || {}
  if (!key) throw new Error('缺少 profileKey')
  if (!db.prepare('SELECT 1 FROM subjects WHERE profile_key = ?').get(key)) throw new Error('档案不存在：' + key)
  const today = new Date().toISOString().slice(0, 10)

  if (kind === 'lab') {
    const metricKey = String(p.metricKey || '').trim()
    if (!metricKey) throw new Error('缺少指标代码 metricKey')
    const val = p.value !== undefined && p.value !== null && p.value !== '' ? Number(p.value) : null
    const info = db.prepare(`INSERT INTO lab_results
      (profile_key, metric_key, measured_on, care_phase, value, value_text, unit, ref_low, ref_high, method, org, report_id, is_private, note, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, metricKey, p.date || today, p.carePhase || '随访复查',
        Number.isFinite(val) ? val : null, p.valueText ?? null, p.unit ?? null,
        p.refLow != null ? Number(p.refLow) : null, p.refHigh != null ? Number(p.refHigh) : null,
        p.method || '手工登记', p.org || '本人/家属自记', p.reportId ?? null, p.private ? 1 : 0, p.note ?? null,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'treatment' || kind === 'rehab_intervention') {
    const title = String(p.title || '').trim()
    if (!title) throw new Error('康复/辅具或随访事件名称不能为空')
    const info = db.prepare(`INSERT INTO rehab_intervention_logs
      (profile_key, course_kind, title, regimen_text, start_date, end_date, adherence_pct, reading_speed_cpm, lighting_env_note, status_text, org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.courseKind || 'other', title, p.regimenText ?? null, p.startDate || today,
        p.endDate || null, p.adherencePct != null && p.adherencePct !== '' ? Number(p.adherencePct) : null,
        p.readingSpeedCpm != null && p.readingSpeedCpm !== '' ? Number(p.readingSpeedCpm) : null,
        p.lightingEnvNote ?? null, p.statusText || '在用中', p.org ?? null, p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'nyctalopia_scene') {
    const info = db.prepare(`INSERT INTO nyctalopia_scene_logs
      (profile_key, observed_on, scene_kind, outcome_label, nyctalopia_mobility_grade, dark_adapt_minutes, company_mode, aids_used_text, vf_md_paired_db, bcva_paired_logmar, scene_detail_note, recorder_org, note, is_private, ver, created_on)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1,?)`)
      .run(
        key, p.observedOn || today, p.sceneKind || 'night_travel', p.outcomeLabel || '吃力',
        p.nyctalopiaMobilityGrade != null && p.nyctalopiaMobilityGrade !== '' ? Number(p.nyctalopiaMobilityGrade) : null,
        p.darkAdaptMinutes != null && p.darkAdaptMinutes !== '' ? Number(p.darkAdaptMinutes) : null,
        p.companyMode || '独自', p.aidsUsedText ?? null,
        p.vfMdPairedDb != null && p.vfMdPairedDb !== '' ? Number(p.vfMdPairedDb) : null,
        p.bcvaPairedLogmar != null && p.bcvaPairedLogmar !== '' ? Number(p.bcvaPairedLogmar) : null,
        p.sceneDetailNote ?? null, p.recorderOrg || '本人自记', p.note ?? null, p.private ? 1 : 0, today,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visual_field') {
    const info = db.prepare(`INSERT INTO visual_field_exams
      (profile_key, examined_on, device_group, md_od_db, md_os_db, goldmann_area_pct, visual_field_ring_grade, reliability_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.examinedOn || today, p.deviceGroup || 'HVF-30-2-SITA-Fast',
        p.mdOdDb != null && p.mdOdDb !== '' ? Number(p.mdOdDb) : null,
        p.mdOsDb != null && p.mdOsDb !== '' ? Number(p.mdOsDb) : null,
        p.goldmannAreaPct != null && p.goldmannAreaPct !== '' ? Number(p.goldmannAreaPct) : null,
        p.visualFieldRingGrade != null && p.visualFieldRingGrade !== '' ? Number(p.visualFieldRingGrade) : null,
        p.reliabilityNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'retinal_imaging') {
    const info = db.prepare(`INSERT INTO retinal_imaging_screens
      (profile_key, screened_on, modality_track, oct_cmt_od_um, oct_cmt_os_um, oct_ez_width_od_um, faf_area_od_mm2, faf_area_os_mm2, oct_cme_note, faf_erg_note, next_due_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.screenedOn || today, p.modalityTrack || 'oct',
        p.octCmtOdUm != null && p.octCmtOdUm !== '' ? Number(p.octCmtOdUm) : null,
        p.octCmtOsUm != null && p.octCmtOsUm !== '' ? Number(p.octCmtOsUm) : null,
        p.octEzWidthOdUm != null && p.octEzWidthOdUm !== '' ? Number(p.octEzWidthOdUm) : null,
        p.fafAreaOdMm2 != null && p.fafAreaOdMm2 !== '' ? Number(p.fafAreaOdMm2) : null,
        p.fafAreaOsMm2 != null && p.fafAreaOsMm2 !== '' ? Number(p.fafAreaOsMm2) : null,
        p.octCmeNote ?? null, p.fafErgNote ?? null, p.nextDueNote ?? null, p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'low_vision_aid') {
    const aidName = String(p.aidName || '').trim()
    if (!aidName) throw new Error('低视力辅具名称不能为空')
    const info = db.prepare(`INSERT INTO low_vision_aid_logs
      (profile_key, logged_on, aid_category, aid_name, use_scene, low_vision_aid_dependence_grade, reading_mode_note, effect_self_note, active_flag, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, p.aidCategory || 'electronic', aidName, p.useScene ?? null,
        p.lowVisionAidDependenceGrade != null && p.lowVisionAidDependenceGrade !== '' ? Number(p.lowVisionAidDependenceGrade) : null,
        p.readingModeNote ?? null, p.effectSelfNote ?? null, p.active === false ? 0 : 1,
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'family_carrier') {
    const relationLabel = String(p.relationLabel || '').trim()
    if (!relationLabel) throw new Error('家系亲属称谓不能为空')
    const info = db.prepare(`INSERT INTO family_carrier_screens
      (profile_key, logged_on, relation_label, carrier_test_status, fundus_symptom_note, counseling_topic_note, org, note, is_private, ver)
      VALUES (?,?,?,?,?,?,?,?,?,1)`)
      .run(
        key, p.loggedOn || today, relationLabel, p.carrierTestStatus || '待安排检测',
        p.fundusSymptomNote ?? null, p.counselingTopicNote ?? null,
        p.org ?? null, p.note ?? null, p.private ? 1 : 0,
      )
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'visit_prep') {
    const content = String(p.content || '').trim()
    if (!content) throw new Error('复诊问题内容不能为空')
    const info = db.prepare(`INSERT INTO visit_prep_items
      (profile_key, item_kind, content, source_ref, selected_for_export, added_on, answered_on, is_private, ver)
      VALUES (?,?,?,?,1,?,NULL,?,1)`)
      .run(key, p.itemKind || 'question', content, p.sourceRef ?? null, p.addedOn || today, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'feeling') {
    const body = String(p.body || '').trim()
    if (!body) throw new Error('感受内容不能为空')
    const info = db.prepare(`INSERT INTO feelings_logs
      (profile_key, kind, noted_on, topic, body, author, is_private, ver)
      VALUES (?,?,?,?,?,?,?,1)`)
      .run(key, p.kind || 'feel', p.notedOn || today, p.topic ?? null, body, p.author || '本人', p.private === false ? 0 : 1)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'med') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('药物/滴眼液名称不能为空')
    const info = db.prepare('INSERT INTO meds (profile_key, name, schedule_text, since_on, note, is_private, ver) VALUES (?,?,?,?,?,?,1)')
      .run(key, name, p.schedule ?? null, p.since || today, p.note ?? null, p.private ? 1 : 0)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  if (kind === 'doc') {
    const name = String(p.name || '').trim()
    if (!name) throw new Error('资料名称不能为空')
    const info = db.prepare('INSERT INTO documents (profile_key, name, doc_type, doc_date, state, file_path, is_private, created_on) VALUES (?,?,?,?,?,?,?,?)')
      .run(key, name, p.docType || '检查报告原件', p.docDate || today, p.state || '已登记', p.filePath ?? null, p.private ? 1 : 0, today)
    return { ok: true, kind, id: Number(info.lastInsertRowid) }
  }

  throw new Error('未知记录类型：' + kind)
}
