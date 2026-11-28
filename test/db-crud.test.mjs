import test from 'node:test'
import assert from 'node:assert/strict'
import { openStore, closeStore, seedDemoData, readBootstrap, createSubject, deleteSubject, addRecord, saveHospital } from '../lib/db.mjs'

test('SQLite 演示播种（周子轩/沈明泽）、建档、新增 CHM 记录与删档闭环', () => {
  const db = openStore(':memory:')
  try {
    const seeded = seedDemoData(db)
    assert.equal(seeded.skipped, false)
    assert.equal(seeded.profiles, 2)

    const boot = readBootstrap(db)
    assert.equal(boot.METRIC_GROUPS.length, 9)
    assert.ok(boot.METRIC_DEFS.length >= 22)
    const dotKeys = boot.METRIC_DEFS.filter((m) => m.chartMode === 'dots').map((m) => m.key).sort()
    assert.deepEqual(dotKeys, ['LOW_VISION_AID_DEPENDENCE_GRADE', 'NYCTALOPIA_MOBILITY_GRADE', 'VISUAL_FIELD_RING_GRADE'])
    assert.equal(boot.profiles[0].id, 'profile-a')
    assert.equal(boot.profiles[0].name, '周子轩')
    assert.equal(boot.profiles[1].name, '沈明泽')
    assert.ok(boot.profiles[0].chmRecord.geneSymbolText.includes('CHM'))
    assert.ok(boot.profiles[1].chmRecord.variantVerbatimText.includes('exon 6–8'))

    const created = createSubject(db, { name: '林致远', ageYears: 28, tag: '28岁 · 男 · CHM 变异 · 本人自记', geneSymbolText: 'CHM (Xq21.2)', variantVerbatimText: 'c.877C>T' })
    assert.equal(created.ok, true)

    const r1 = addRecord(db, { kind: 'lab', profileKey: created.profileKey, payload: { metricKey: 'VF_MD_OD', value: -8.5, unit: 'dB' } })
    assert.equal(r1.ok, true)
    const r2 = addRecord(db, { kind: 'treatment', profileKey: created.profileKey, payload: { courseKind: 'low_vision_aid_fitting', title: '450nm 滤光镜适配', startDate: '2026-11-20' } })
    assert.equal(r2.ok, true)
    const r3 = addRecord(db, { kind: 'nyctalopia_scene', profileKey: created.profileKey, payload: { sceneKind: 'night_travel', outcomeLabel: '吃力', nyctalopiaMobilityGrade: 2, darkAdaptMinutes: 20 } })
    assert.equal(r3.ok, true)
    const r4 = saveHospital(db, { profileKey: created.profileKey, name: '示例眼科临床中心', dept: '遗传性视网膜变性专病门诊' })
    assert.equal(r4.ok, true)

    const del = deleteSubject(db, created.profileKey)
    assert.equal(del.ok, true)
  } finally {
    closeStore(db)
  }
})
