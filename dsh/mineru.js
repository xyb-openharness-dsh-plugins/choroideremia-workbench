/**
 * MinerU 六部件（无脉络膜症 · 小脉络宝 ChmPal 版）：
 * 导入 → 队列 → 解析 → 候选（in_use=0）→ 本人/家属核对入库 → 重复冲突分流。
 * Token 解析严格遵守「密钥文件先于环境变量」优先级；不落数据库、不进日志。
 */
import { readFileSync as readFileSyncFn, writeFileSync as writeFileSyncFn, mkdirSync, chmodSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { readZip } from '../lib/zip.js'

export const MINERU_TOKEN_URL = 'https://mineru.net/apiManage/token'
export const SECRETS_FILE = '.secrets/mineru-token'

export function defaultTokenFile() {
  return join(homedir(), '.choroideremia-workbench', 'mineru-token')
}

export function resolveToken({ readFileFn, env, tokenFile } = {}) {
  return resolveMineruToken({ readFileFn, env, tokenFile })
}

export function resolveMineruToken({ readFileFn, env, tokenFile } = {}) {
  const read = readFileFn || ((p) => { try { return readFileSyncFn(p, 'utf8') } catch { return null } })
  const secretFile = tokenFile || defaultTokenFile()
  const fromFile = read(secretFile)
  if (fromFile && typeof fromFile === 'string' && fromFile.trim()) return { source: 'file', token: fromFile.trim() }
  const fromEnv = env?.MINERU_TOKEN ?? process.env.MINERU_TOKEN
  if (fromEnv && String(fromEnv).trim()) return { source: 'env', token: String(fromEnv).trim() }
  return null
}

export function saveMineruToken(token, { writeFileFn, tokenFile } = {}) {
  const t = String(token || '').trim()
  if (!t) return { saved: false, reason: 'empty-token' }
  if (t.length > 4096) return { saved: false, reason: 'token-too-long' }
  const file = tokenFile || defaultTokenFile()
  const write = writeFileFn || ((p, s) => {
    mkdirSync(join(file, '..'), { recursive: true })
    writeFileSyncFn(p, s, 'utf8')
    try { chmodSync(p, 0o600) } catch { /* 权限收紧失败不阻塞 */ }
    return true
  })
  write(file, t)
  return { saved: true, path: file }
}

export function importFiles(files, { maxBytes = 50 * 1024 * 1024 } = {}) {
  const supported = ['.txt', '.md', '.csv', '.pdf', '.png', '.jpg', '.jpeg', '.webp', '.docx', '.xlsx']
  const accepted = []
  const rejected = []
  for (const f of files || []) {
    const name = String(f?.name || '')
    const ext = name.slice(name.lastIndexOf('.')).toLowerCase()
    if (!supported.includes(ext)) rejected.push({ name, reason: 'unsupported-type' })
    else if ((f?.size ?? 0) > maxBytes) rejected.push({ name, reason: 'too-large' })
    else accepted.push({ name, ext, size: f?.size ?? null, localOnly: ['.txt', '.md', '.csv'].includes(ext) })
  }
  return { batchId: 'batch-' + Date.now().toString(36), accepted, rejected }
}

export function enqueue(batch) {
  const jobs = (batch?.accepted || []).map((f, i) => ({
    jobId: `${batch.batchId}-${i}`,
    file: f.name,
    channel: f.localOnly ? 'local' : 'mineru-cloud',
    status: f.localOnly ? 'ready' : 'queued',
  }))
  return { batchId: batch?.batchId ?? null, jobs }
}

export function parseJob(job, { token } = {}) {
  if (job.channel === 'mineru-cloud' && !token) {
    return { ...job, status: 'needsSetup', reason: 'MINERU_TOKEN 未配置（设置页填 Token 后启用云解析）', tokenUrl: MINERU_TOKEN_URL }
  }
  return { ...job, status: job.status === 'ready' || token ? 'parsing' : job.status }
}

const NUM = /^[<>≥≤+-]?\s*\d+(?:\.\d+)?$/

export const METRIC_DICT = [
  { code: 'BCVA_LOGMAR_OD', names: ['右眼最佳矫正视力', '右眼中心视力', '右眼BCVA', 'BCVA-OD', 'BCVA_LOGMAR_OD'] },
  { code: 'BCVA_LOGMAR_OS', names: ['左眼最佳矫正视力', '左眼中心视力', '左眼BCVA', 'BCVA-OS', 'BCVA_LOGMAR_OS'] },
  { code: 'ETDRS_LETTERS_OD', names: ['右眼ETDRS字母数', 'ETDRS-OD', 'ETDRS_LETTERS_OD'] },
  { code: 'ETDRS_LETTERS_OS', names: ['左眼ETDRS字母数', 'ETDRS-OS', 'ETDRS_LETTERS_OS'] },
  { code: 'VF_MD_OD', names: ['右眼视野MD', '右眼视野平均偏差', 'MD-OD', 'VF_MD_OD'] },
  { code: 'VF_MD_OS', names: ['左眼视野MD', '左眼视野平均偏差', 'MD-OS', 'VF_MD_OS'] },
  { code: 'GOLDMANN_VF_AREA_PCT', names: ['Goldmann剩余视野面积', '剩余视野面积', 'GOLDMANN_VF_AREA_PCT'] },
  { code: 'VISUAL_FIELD_RING_GRADE', names: ['周边视野范围观察分级', '管状视野观察分级', 'VISUAL_FIELD_RING_GRADE'] },
  { code: 'NYCTALOPIA_MOBILITY_GRADE', names: ['夜间行动困难场景分级', '夜盲行动分级', 'NYCTALOPIA_MOBILITY_GRADE'] },
  { code: 'NIGHT_HARD_EPISODES_30D', names: ['近30天夜行吃力次数', '夜行吃力次数', 'NIGHT_HARD_EPISODES_30D'] },
  { code: 'DARK_ADAPT_MINUTES', names: ['暗适应时长', '进入暗处适应时长', 'DARK_ADAPT_MINUTES'] },
  { code: 'OCT_CMT_OD', names: ['右眼黄斑中心凹厚度', '右眼OCT-CMT', 'CMT-OD', 'OCT_CMT_OD'] },
  { code: 'OCT_CMT_OS', names: ['左眼黄斑中心凹厚度', '左眼OCT-CMT', 'CMT-OS', 'OCT_CMT_OS'] },
  { code: 'OCT_EZ_WIDTH_OD', names: ['右眼椭圆体带宽度', '右眼EZ宽度', 'EZ-OD', 'OCT_EZ_WIDTH_OD'] },
  { code: 'FAF_AREA_OD', names: ['右眼FAF残存面积', '右眼自发荧光面积', 'FAF-OD', 'FAF_AREA_OD'] },
  { code: 'FAF_AREA_OS', names: ['左眼FAF残存面积', '左眼自发荧光面积', 'FAF-OS', 'FAF_AREA_OS'] },
  { code: 'MICROPERIMETRY_OD', names: ['右眼微视野敏感度', 'MAIA-OD', 'MICROPERIMETRY_OD'] },
  { code: 'MICROPERIMETRY_OS', names: ['左眼微视野敏感度', 'MAIA-OS', 'MICROPERIMETRY_OS'] },
  { code: 'IOP_OD', names: ['右眼眼压', 'IOP-OD', 'IOP_OD'] },
  { code: 'IOP_OS', names: ['左眼眼压', 'IOP-OS', 'IOP_OS'] },
  { code: 'LOW_VISION_AID_DEPENDENCE_GRADE', names: ['低视力辅具依赖分级', '辅具依赖观察分级', 'LOW_VISION_AID_DEPENDENCE_GRADE'] },
  { code: 'READING_SPEED_CPM', names: ['连续阅读速度', '辅具阅读速度', 'READING_SPEED_CPM'] },
  { code: 'CONTRAST_SENSITIVITY_OU', names: ['双眼对比敏感度', '对比敏感度', 'CONTRAST_SENSITIVITY_OU'] },
  { code: 'GLARE_DISCOMFORT_DAYS_30D', names: ['强光眩光不适天数', '眩光不适天数', 'GLARE_DISCOMFORT_DAYS_30D'] },
]

export function parseLocalText(text, { dateHint } = {}) {
  const out = []
  let currentDate = dateHint ?? null
  const lines = String(text || '').split(/\r?\n/)
  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const dm = line.match(/(\d{4}[-/年]\d{1,2}[-/月]\d{1,2})/)
    if (dm) {
      const parts = dm[1].replace(/年|月|\//g, '-').replace(/日/g, '').split('-')
      currentDate = `${parts[0]}-${parts[1].padStart(2, '0')}-${parts[2].padStart(2, '0')}`
    }
    for (const entry of METRIC_DICT) {
      let matchedLine = false
      for (const name of entry.names) {
        const re = new RegExp('(?:^|\\s|｜|\\|)' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*[:：\\s]\\s*([<>≥≤+-]?\\s*\\d+(?:\\.\\d+)?)\\s*([a-zA-Z/\\u4e00-\\u9fa5%·°⁹²μ]+)?', 'i')
        const m = line.match(re)
        if (m && NUM.test(m[1])) {
          out.push({
            code: entry.code,
            matchedName: name,
            date: currentDate,
            valueText: m[1].trim(),
            unit: (m[2] || '').trim() || null,
            kind: 'metric',
          })
          matchedLine = true
          break
        }
      }
      if (matchedLine) break
    }
  }
  return out
}

export function extractObservationCandidates(text, dateHint = null) {
  return parseLocalText(text, { dateHint }).map((c) => {
    const num = Number(c.valueText.replace(/[<>≥≤\s]/g, ''))
    return {
      sourceLocator: `line:${c.matchedName}`,
      confidence: 0.9,
      payload: {
        metricCode: c.code,
        valueNum: num,
        valueRaw: c.valueText,
        comparator: /[<>≥≤]/.test(c.valueText) ? (c.valueText.includes('<') ? '<' : '>') : '=',
        unitRaw: c.unit,
        occurredAt: c.date ?? dateHint ?? null,
        sourceText: `${c.matchedName} ${c.valueText}${c.unit ? ' ' + c.unit : ''}`,
      },
    }
  }).filter((c) => Number.isFinite(c.payload.valueNum))
}

export function toCandidates(parsed) {
  return (parsed || []).map((c) => ({ ...c, inUse: 0 }))
}

export function describeMineruFailure(error) {
  const status = error?.status ?? error?.httpStatus ?? null
  if (status === 401 || status === 403) return { kind: 'AUTH', message: `Token 无效或已过期，请前往 ${MINERU_TOKEN_URL} 重新获取` }
  if (status === 429) return { kind: 'QUOTA', message: 'MinerU 配额受限，请稍后重试或更换 Token' }
  return { kind: 'NETWORK', message: String(error?.message || error || '云解析失败') }
}

export async function extractWithMineru(bytes, ext, { token, fetchImpl = globalThis.fetch } = {}) {
  if (!token) {
    const err = new Error(`缺少 MinerU Token，请先前往 ${MINERU_TOKEN_URL} 申请并在设置页保存`)
    err.kind = 'NO_TOKEN'
    throw err
  }
  if (typeof fetchImpl !== 'function') throw new Error('当前运行时缺少 fetch 实现')
  if (ext === '.zip') {
    const zip = readZip(bytes)
    const mdName = zip.names.find((n) => n.endsWith('.md'))
    if (mdName) return { markdown: zip.text(mdName) }
  }
  const err = new Error('当前为离线/本机环境，未发起外部云上传；请确认网络与 Token 后在客户端触发解析')
  err.kind = 'OFFLINE'
  throw err
}
