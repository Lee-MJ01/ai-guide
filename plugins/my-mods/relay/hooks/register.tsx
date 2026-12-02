import type { Register } from 'claude-code'

/** ListAgents 가 돌려주는 한 줄. */
type Row = {
  kind: string
  name?: string
  ref?: string
  id?: string
  type?: string
  status?: string
  cwd?: string
}

const MAX_LINE = 160
const SEND = '보내기'
const CANCEL = '취소'
const OTHER_HINT = '(Other에 직접 입력)'

const clip = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)
const firstLine = (s: string) => clip((s.split('\n')[0] ?? '').trim(), MAX_LINE)
const out = (text: string) => ({ text, isTextDisplayOnly: true as const })

/** 이 세션을 제외한, 메시지를 보낼 수 있는 다른 세션/에이전트 목록. */
async function listTargets($: any): Promise<{ rows: Row[]; raw: string; error?: string }> {
  try {
    const r = await $.tool.call({ tool: 'ListAgents' })
    if (r.deny) return { rows: [], raw: '', error: String(r.deny) }
    const res = (r.result ?? {}) as {
      listing?: string
      sections?: { kind: string; rows: Omit<Row, 'kind'>[] }[]
    }
    const rows: Row[] = []
    for (const s of res.sections ?? []) {
      for (const row of s.rows ?? []) rows.push({ ...row, kind: s.kind })
    }
    let self = ''
    try {
      self = await $.session.id()
    } catch {
      /* 무시 */
    }
    return { rows: rows.filter(x => !self || x.id !== self), raw: res.listing ?? r.text ?? '' }
  } catch (err) {
    return { rows: [], raw: '', error: err instanceof Error ? err.message : String(err) }
  }
}

const label = (r: Row) =>
  [r.name ?? r.id ?? r.ref ?? '(이름 없음)', r.status ? `[${r.status}]` : '', r.type ? `<${r.type}>` : '']
    .filter(Boolean)
    .join(' ')

const describe = (rows: Row[]) =>
  rows
    .map((r, i) => {
      const bits = [`${i + 1}. ${label(r)}`]
      if (r.id) bits.push(`id=${r.id}`)
      if (r.cwd) bits.push(`cwd=${r.cwd}`)
      return bits.join('  ')
    })
    .join('\n')

/** 번호, 이름, id, ref 중 하나로 세션을 찾는다. */
function findRow(rows: Row[], q: string): Row | undefined {
  const s = q.trim()
  if (!s) return undefined
  if (/^\d+$/.test(s)) return rows[Number(s) - 1]
  const lower = s.toLowerCase()
  return (
    rows.find(r => [r.name, r.id, r.ref].some(v => v && v.toLowerCase() === lower)) ??
    rows.find(r => [r.name, r.id].some(v => v && v.toLowerCase().startsWith(lower)))
  )
}

/** "<세션> <메시지...>" 를 가장 긴 접두 일치로 나눈다. */
function splitArgs(rows: Row[], args: string): { row?: Row; rest: string } {
  const text = args.trim()
  const words = text.split(/\s+/)
  for (let n = Math.min(words.length, 6); n >= 1; n--) {
    const head = words.slice(0, n).join(' ')
    const row = findRow(rows, head)
    if (row) return { row, rest: text.slice(head.length).trim() }
  }
  return { rest: text }
}

/** 보낸 사람을 밝히는 머리말. */
async function header($: any, title: string): Promise<string> {
  let id = '?'
  let cwd = '?'
  try {
    id = await $.session.id()
  } catch {
    /* 무시 */
  }
  try {
    cwd = await $.session.cwd()
  } catch {
    /* 무시 */
  }
  return `[${title}] 보낸 세션: ${id} (${cwd})`
}

/** 확인 없이는 절대 보내지 않는다: 정확한 내용과 대상을 보여 주고 버튼으로 확인받는다. */
async function confirmAndSend($: any, row: Row, text: string): Promise<string> {
  let answer = ''
  try {
    answer = await $.ui.ask(
      `다음 내용을 "${label(row)}" 세션으로 보낼까요?\n` +
        `대상: ${label(row)}${row.id ? ` (id ${row.id})` : ''}${row.cwd ? ` · ${row.cwd}` : ''}\n` +
        `----- 보낼 내용 -----\n${text}\n---------------------`,
      { header: '전송 확인', options: [SEND, CANCEL] },
    )
  } catch {
    return '확인 창이 닫혀 전송하지 않았습니다.'
  }
  if (answer !== SEND) return '취소했습니다. 아무것도 보내지 않았습니다.'

  const candidates = [
    row.name,
    row.name && row.ref ? `${row.name} [${row.ref}]` : undefined,
    row.ref,
    row.id,
  ].filter((v, i, a): v is string => !!v && a.indexOf(v) === i)
  let reason = '받는 쪽을 찾지 못했습니다.'
  for (const to of candidates) {
    try {
      const r = await $.session.send({ to, text })
      if (r.isDelivered) {
        return `보냈습니다 → ${label(row)} (상대 세션 대기열에 전달됨. 읽었는지는 알 수 없습니다)`
      }
      reason = r.reason ?? reason
    } catch (err) {
      reason = err instanceof Error ? err.message : String(err)
    }
  }
  return `전송 실패: ${reason}`
}

/** 대상 세션을 인자 또는 선택 창으로 정한다. */
async function chooseTarget(
  $: any,
  rows: Row[],
  query: string,
): Promise<{ row?: Row; message?: string }> {
  if (rows.length === 0) return { message: '메시지를 보낼 수 있는 다른 세션이 없습니다.' }
  if (query.trim()) {
    const row = findRow(rows, query)
    return row ? { row } : { message: `"${query.trim()}" 세션을 찾지 못했습니다.\n${describe(rows)}` }
  }
  if (rows.length === 1) return { row: rows[0] }
  if (rows.length > 4) {
    return { message: `세션이 많아 번호나 이름으로 지정하세요.\n${describe(rows)}` }
  }
  try {
    const picked = await $.ui.ask('어느 세션으로 보낼까요?', {
      header: '세션 선택',
      options: rows.map(label),
    })
    const row = rows.find(r => label(r) === picked) ?? findRow(rows, picked)
    return row ? { row } : { message: `"${picked}" 세션을 찾지 못했습니다.` }
  } catch {
    return { message: '선택 창이 닫혀 취소했습니다.' }
  }
}

type Msg = { role: string; text: string; toolUses: unknown[] }

/** 대화 끝부분을 모델 입력용 텍스트로 줄인다. */
function digest(messages: Msg[]): string {
  const lines = messages.slice(-40).map(m => {
    const tools = m.toolUses?.length ? ` [도구 ${m.toolUses.length}회]` : ''
    return `${m.role === 'user' ? '사용자' : 'Claude'}${tools}: ${clip(m.text.replace(/\s+/g, ' '), 600)}`
  })
  return clip(lines.join('\n'), 12000)
}

/** 모델 호출이 안 될 때의 단순 요약. */
function fallbackSummary(messages: Msg[]): string {
  const users = messages.filter(m => m.role === 'user' && m.text.trim()).slice(-3)
  const last = [...messages].reverse().find(m => m.role === 'assistant' && m.text.trim())
  const paths = new Set<string>()
  const re = /(?:[A-Za-z]:[\\/]|\.{0,2}\/)?[\w.-]+(?:[\\/][\w.-]+)+\.\w{1,8}/g
  for (const m of messages.slice(-40)) {
    for (const p of m.text.match(re) ?? []) {
      if (paths.size < 15) paths.add(p)
    }
  }
  return [
    '## 한 일 / 최근 상태',
    last ? clip(last.text.replace(/\s+/g, ' '), 800) : '(없음)',
    '## 남은 일',
    '(자동 요약 불가: 최근 사용자 요청을 참고)',
    ...users.map(u => `- ${clip(u.text.replace(/\s+/g, ' '), 200)}`),
    '## 관련 파일 경로',
    paths.size ? [...paths].map(p => `- ${p}`).join('\n') : '(없음)',
    '## 막힌 점',
    '(알 수 없음)',
  ].join('\n')
}

async function buildSummary($: any): Promise<{ text: string; viaModel: boolean }> {
  const messages = (await $.session.messages()) as Msg[]
  if (!Array.isArray(messages) || messages.length === 0) {
    return { text: '(이 세션에는 아직 대화가 없습니다.)', viaModel: false }
  }
  try {
    const r = await $.model.complete({
      model: 'haiku',
      effort: 'low',
      maxTokens: 900,
      timeoutMs: 45000,
      system:
        '너는 개발 세션 인수인계 요약을 쓰는 도우미다. 한국어로, 사실만 간결하게 쓴다. 비밀번호·토큰·키 같은 비밀 값은 절대 적지 않는다.',
      prompt:
        '아래는 Claude Code 세션 대화의 최근 부분이다. 다른 세션이 이어받을 수 있게 정확히 다음 네 항목으로 요약해라.\n' +
        '## 한 일\n## 남은 일\n## 관련 파일 경로 (대화에 실제로 나온 경로만)\n## 막힌 점\n\n' +
        '--- 대화 ---\n' +
        digest(messages),
    })
    if (r.isAnswered && r.text.trim()) return { text: r.text.trim(), viaModel: true }
  } catch {
    /* 아래 대체 요약 */
  }
  return { text: fallbackSummary(messages), viaModel: false }
}

const HELP =
  '사용법\n' +
  '  /relay                  다른 세션 목록 (세션이 4개 이하면 선택 창과 메시지 입력)\n' +
  '  /relay <세션> <메시지>   해당 세션에 메시지 (보내기 전 확인 창)\n' +
  '  /handoff [세션]         이 세션 요약을 만들어 보냄 (보내기 전 확인 창)\n' +
  '<세션>은 번호, 이름, id 중 하나입니다. 모든 전송은 확인 창에서 "보내기"를 눌러야 실행됩니다.'

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    try {
      await $.command.register({
        name: 'relay',
        description: '다른 Claude Code 세션 목록 보기 / 메시지 보내기 (전송 전 확인)',
        argumentHint: '[세션] [메시지]',
      })
      await $.command.register({
        name: 'handoff',
        description: '이 세션의 핸드오프 요약을 다른 세션에 보내기 (전송 전 확인)',
        argumentHint: '[세션]',
      })
    } catch {
      /* 등록 실패해도 세션은 계속 */
    }
    return next(e)
  })

  on('command.run', { command: 'relay' }, async ($, e) => {
    const args = e.args.trim()
    if (args === 'help' || args === '-h') return out(HELP)
    const { rows, raw, error } = await listTargets($)
    if (error) return out(`세션 목록을 가져오지 못했습니다: ${error}`)

    // /relay 만: 목록, 4개 이하면 선택 후 메시지 입력
    if (!args) {
      if (rows.length === 0) {
        return out(`메시지를 보낼 수 있는 다른 세션이 없습니다.${raw ? '\n' + raw : ''}`)
      }
      const listText = `다른 세션 ${rows.length}개\n${describe(rows)}\n\n${HELP}`
      if (rows.length > 4) return out(listText)
      const target = await chooseTarget($, rows, '')
      if (!target.row) return out(target.message ?? listText)
      let typed = ''
      try {
        typed = await $.ui.ask(`"${label(target.row)}" 세션에 보낼 메시지를 "Other"에 입력하세요.`, {
          header: '메시지 입력',
          options: [CANCEL, OTHER_HINT],
        })
      } catch {
        return out('입력 창이 닫혀 취소했습니다.')
      }
      if (typed === CANCEL || typed === OTHER_HINT || !typed.trim()) {
        return out('취소했습니다. 아무것도 보내지 않았습니다.')
      }
      const text = `${await header($, 'relay')}\n${typed.trim()}`
      return out(await confirmAndSend($, target.row, text))
    }

    // /relay <세션> <메시지>
    const { row, rest } = splitArgs(rows, args)
    if (!row) return out(`세션을 찾지 못했습니다.\n${describe(rows)}\n\n${HELP}`)
    if (!rest) return out(`보낼 메시지가 없습니다. /relay ${row.name ?? row.id} <메시지>`)
    const text = `${await header($, 'relay')}\n${rest}`
    return out(await confirmAndSend($, row, text))
  })

  on('command.run', { command: 'handoff' }, async ($, e) => {
    const { rows, error } = await listTargets($)
    if (error) return out(`세션 목록을 가져오지 못했습니다: ${error}`)
    const target = await chooseTarget($, rows, e.args)
    if (!target.row) return out(target.message ?? '대상 세션이 없습니다.')

    $.ui.toast('핸드오프 요약을 만드는 중…')
    const { text: summary, viaModel } = await buildSummary($)
    const text =
      `${await header($, 'relay 핸드오프')}\n(요약 방식: ${viaModel ? '모델 요약' : '단순 추출'})\n\n${summary}`
    return out(await confirmAndSend($, target.row, text))
  })

  // 다른 세션/에이전트에서 온 메시지를 토스트로 알린다. 메시지 자체는 그대로 통과.
  on('session.receive', async ($, e, next) => {
    try {
      const kind = e.origin.kind
      if (kind === 'peer' || kind === 'coordinator' || kind === 'peer-send-message') {
        const via = 'plugin' in e.origin && e.origin.plugin ? ` (${e.origin.plugin})` : ''
        $.ui.toast(`다른 세션에서 메시지${via}: ${firstLine(e.text)}`, { timeoutMs: 8000 })
      }
    } catch {
      /* 토스트 실패는 무시 */
    }
    return next(e)
  })
}
