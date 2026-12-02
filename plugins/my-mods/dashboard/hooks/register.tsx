import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type {
  DashboardFile,
  DashboardNote,
  DashboardRunning,
} from '../types'

const PANE = 'dashboard'
const MAX_NOTES = 100
const MAX_NOTE_CHARS = 500
const MAX_FILES = 5

// 저장 형식이 바뀌면 shape 태그를 올린다(이전 값은 무시됨).
const tokens = atom(
  { plugin: 'dashboard', key: 'tokens' } as const,
  { input: 0, output: 0, cacheRead: 0, cacheWrite: 0, requests: 0 },
  { shape: 'tokens-1' },
)
const running = atom({ plugin: 'dashboard', key: 'running' } as const, [], {
  shape: 'running-1',
})
const files = atom({ plugin: 'dashboard', key: 'files' } as const, [], {
  shape: 'files-1',
})
// 메모의 원본은 $.store. 이 값은 화면 갱신용 + store를 못 쓸 때의 메모리 사본.
const notes = atom(
  { plugin: 'dashboard', key: 'notes' } as const,
  { list: [] },
  { shape: 'notes-1' },
)
const isOpen = atom({ plugin: 'dashboard', key: 'isOpen' } as const, false)
const tab = atom({ plugin: 'dashboard', key: 'tab' } as const, 'status')

const pad = (n: number) => String(n).padStart(2, '0')
const clock = (ms: number) => {
  const d = new Date(ms)

  return `${pad(d.getHours())}:${pad(d.getMinutes())}`
}
const num = (n: number) => n.toLocaleString('en-US')

const labelOf = (input: Record<string, unknown>): string => {
  for (const key of [
    'command',
    'file_path',
    'notebook_path',
    'pattern',
    'url',
    'query',
    'description',
  ]) {
    const v = input[key]
    if (typeof v === 'string' && v.length > 0) {
      const one = v.replace(/\s+/g, ' ').trim()

      return one.length > 50 ? `${one.slice(0, 49)}…` : one
    }
  }

  return ''
}

const FILE_TOOLS: Record<string, string> = {
  Edit: 'file_path',
  Write: 'file_path',
  NotebookEdit: 'notebook_path',
}

const splitPath = (path: string) => {
  const clean = path.replace(/\\/g, '/')
  const at = clean.lastIndexOf('/')

  return at < 0
    ? { name: clean, dir: '' }
    : {
        name: clean.slice(at + 1),
        dir: clean.slice(0, at).split('/').slice(-2).join('/'),
      }
}

type Usage = {
  percent?: number
  tokens?: number
  window?: number
  usd?: number
  hasUnknownPrice?: boolean
} | null

// 엔진 `$`는 훅마다 같은 모양이라 도우미에서는 느슨하게 받는다.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Dollar = any

const loadUsage = async ($: Dollar): Promise<Usage> => {
  try {
    const u = await $.session.usage()

    return {
      percent: u.context.percent,
      tokens: u.context.tokens,
      window: u.context.window,
      usd: u.cost?.usd,
      hasUnknownPrice: u.cost?.hasUnknownPrice,
    }
  } catch {
    return null
  }
}

// 메모: store가 원본. store를 못 쓰면 메모리 사본(atom)으로 대신한다.
const loadNotes = async (
  $: Dollar,
): Promise<{ list: DashboardNote[]; isStored: boolean }> => {
  const mem = (await read($, notes)).list
  try {
    const raw = await $.store.get('notes')
    if (Array.isArray(raw)) {
      return { list: raw as DashboardNote[], isStored: true }
    }

    return { list: mem, isStored: true }
  } catch {
    return { list: mem, isStored: false }
  }
}

const saveNotes = async ($: Dollar, list: DashboardNote[]): Promise<boolean> => {
  let isStored = true
  try {
    await $.store.set('notes', list)
  } catch {
    isStored = false
  }
  await update($, notes, () => ({ list }))

  return isStored
}

type Snapshot = {
  usage: Usage
  tok: {
    input: number
    output: number
    cacheRead: number
    cacheWrite: number
    requests: number
  }
  running: DashboardRunning[]
  files: DashboardFile[]
}

const snapshot = async ($: Dollar): Promise<Snapshot> => ({
  usage: await loadUsage($),
  tok: await read($, tokens),
  running: await read($, running),
  files: (await read($, files)).slice(0, MAX_FILES),
})

const contextLine = (u: Usage): string => {
  if (u === null) return '컨텍스트: 이 환경에서는 사용량을 제공하지 않습니다.'
  if (u.tokens === undefined || u.percent === undefined) {
    return `컨텍스트: 아직 응답이 없어 측정 전 (창 크기 ${num(u.window ?? 0)} 토큰)`
  }

  return `컨텍스트: ${u.percent}% (${num(u.tokens)} / ${num(u.window ?? 0)} 토큰)`
}

const bar = (percent: number, width = 20) => {
  const filled = Math.max(
    0,
    Math.min(width, Math.round((percent / 100) * width)),
  )

  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

const tokenLines = (s: Snapshot): string[] => {
  const t = s.tok
  const lines = [
    `요청 ${num(t.requests)}회 · 출력 ${num(t.output)} · 입력 ${num(t.input)} (캐시 제외)`,
    `캐시 읽기 ${num(t.cacheRead)} · 캐시 쓰기 ${num(t.cacheWrite)}`,
  ]
  if (s.usage?.usd !== undefined) {
    lines.push(
      `비용 추정 $${s.usage.usd.toFixed(2)} (추정치, 실제 청구와 다를 수 있음${
        s.usage.hasUnknownPrice ? ', 가격 미상 모델 포함' : ''
      })`,
    )
  }

  return lines
}

const textReport = async ($: Dollar): Promise<string> => {
  const s = await snapshot($)
  const out: string[] = ['[대시보드]', contextLine(s.usage)]
  out.push(
    '세션 토큰 (이 모드가 켜진 뒤 집계):',
    ...tokenLines(s).map(l => `  ${l}`),
  )
  out.push(
    s.running.length === 0
      ? '실행 중인 도구: 없음'
      : `실행 중인 도구: ${s.running
          .map(r => `${r.tool}${r.label ? ` (${r.label})` : ''}`)
          .join(', ')}`,
  )
  out.push('최근 수정 파일 (Edit/Write/NotebookEdit):')
  if (s.files.length === 0) out.push('  없음')
  for (const f of s.files) out.push(`  ${clock(f.at)} ${f.tool} ${f.path}`)
  const n = await loadNotes($)
  out.push(
    `메모 ${n.list.length}개${n.isStored ? '' : ' (저장소를 쓸 수 없어 이 세션에만 유지)'}:`,
  )
  if (n.list.length === 0) out.push('  없음 (/note <내용> 으로 추가)')
  n.list.forEach((note, i) => out.push(`  ${i + 1}. ${note.text}`))

  return out.join('\n')
}

// 창과 밴드가 같은 본문을 그린다.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function body($: Dollar, e: any, isCompact: boolean) {
  const { Box, Text, Button } = $.ui.resolve(e)
  const current = await read($, tab)
  const s = await snapshot($)
  const n = await loadNotes($)

  const tabs = (
    <Box>
      <Button
        key="tab-status"
        label={current === 'status' ? '[상태]' : ' 상태 '}
        onPress={() => update($, tab, () => 'status')}
      />
      <Button
        key="tab-notes"
        label={
          current === 'notes' ? `[메모 ${n.list.length}]` : ` 메모 ${n.list.length} `
        }
        onPress={() => update($, tab, () => 'notes')}
      />
      <Button
        key="close"
        label=" 닫기 "
        onPress={() => $.ui.close({ id: PANE })}
      />
    </Box>
  )

  if (current === 'notes') {
    return (
      <Box flexDirection="column">
        {tabs}
        {!n.isStored && (
          <Text color="warning">저장소를 쓸 수 없어 이 세션에만 유지됩니다.</Text>
        )}
        {n.list.length === 0 && (
          <Text dimColor>메모 없음. /note &lt;내용&gt; 으로 추가</Text>
        )}
        {n.list.slice(isCompact ? -3 : -30).map((note: DashboardNote) => (
          <Box key={`note-${note.id}`}>
            <Text>{`${clock(note.at)} ${note.text} `}</Text>
            <Button
              key={`del-${note.id}`}
              label="삭제"
              onPress={async () => {
                const cur = await loadNotes($)
                await saveNotes(
                  $,
                  cur.list.filter(x => x.id !== note.id),
                )
              }}
            />
          </Box>
        ))}
      </Box>
    )
  }

  const u = s.usage
  const pct = u?.percent
  const color =
    pct === undefined
      ? undefined
      : pct >= 85
        ? 'error'
        : pct >= 60
          ? 'warning'
          : 'success'

  return (
    <Box flexDirection="column">
      {tabs}
      <Text bold>컨텍스트</Text>
      {pct === undefined ? (
        <Text dimColor>{contextLine(u)}</Text>
      ) : (
        <Text color={color}>{`${bar(pct)} ${contextLine(u)}`}</Text>
      )}
      <Text bold>세션 토큰</Text>
      {tokenLines(s).map(line => (
        <Text dimColor>{line}</Text>
      ))}
      <Text bold>실행 중인 도구</Text>
      {s.running.length === 0 && <Text dimColor>없음</Text>}
      {s.running.map(r => (
        <Text color="warning">{`▶ ${r.tool}${r.label ? ` ${r.label}` : ''}`}</Text>
      ))}
      <Text bold>최근 수정 파일</Text>
      {s.files.length === 0 && <Text dimColor>아직 없음</Text>}
      {s.files.map(f => {
        const p = splitPath(f.path)

        return (
          <Text>
            {`${clock(f.at)} ${f.tool} ${p.name}`}
            <Text dimColor>{p.dir ? `  ${p.dir}` : ''}</Text>
          </Text>
        )
      })}
    </Box>
  )
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    // /dashboard 는 Claude Code 내장 이름이라 /dash 로 등록한다.
    // 거절돼도 command.run 훅이 그 이름을 받으므로 따로 잡아 둔다.
    try {
      await $.command.register({
        name: 'dash',
        description: '대시보드 창 열기/닫기 (컨텍스트·토큰·도구·수정 파일·메모)',
        argumentHint: '[메모]',
      })
    } catch {
      // 내장 이름이면 등록 없이 command.run 훅만으로 처리한다.
    }
    try {
      await $.command.register({
        name: 'note',
        description: '메모 저장 (/note <내용>, /note 삭제 <번호>)',
        argumentHint: '<내용>',
      })
    } catch {
      // 이미 등록되어 있으면 그대로 둔다.
    }

    return next(e)
  })

  on('session.end', async ($, e, next) => {
    if (e.reason === 'clear') {
      await update($, tokens, () => ({
        input: 0,
        output: 0,
        cacheRead: 0,
        cacheWrite: 0,
        requests: 0,
      }))
      await update($, running, () => [])
      await update($, files, () => [])
    }

    return next(e)
  })

  // 요청마다 API가 알려 준 usage를 합산한다.
  on('turn.step', async function* ($, e, next) {
    const response = yield* next(e)
    const u = response.usage
    if (u !== null) {
      try {
        await update($, tokens, t => ({
          input: t.input + u.input_tokens,
          output: t.output + u.output_tokens,
          cacheRead: t.cacheRead + u.cache_read_input_tokens,
          cacheWrite: t.cacheWrite + u.cache_creation_input_tokens,
          requests: t.requests + 1,
        }))
        $.ui.invalidate('ui.render')
      } catch {
        // 집계 실패가 응답을 막지 않는다.
      }
    }

    return response
  })

  on('tool.call', async ($, e, next) => {
    const input = e as unknown as Record<string, unknown>
    const tool = String(e.tool)
    const id = String(e.tool_use_id)
    await update($, running, list =>
      [...list, { id, tool, label: labelOf(input) }].slice(-20),
    )
    let ran
    try {
      ran = await next(e)
    } finally {
      await update($, running, list => list.filter(r => r.id !== id))
    }

    const field = FILE_TOOLS[tool]
    const path = field === undefined ? undefined : input[field]
    const isFailed = ran.deny !== undefined || ran.isError === true
    if (typeof path === 'string' && !isFailed) {
      const at = await $.clock.now()
      await update($, files, list =>
        [{ path, tool, at }, ...list.filter(f => f.path !== path)].slice(0, 20),
      )
    }

    return ran
  })

  on('ui.close', async ($, e, next) => {
    if (e.id === PANE && e.origin.kind !== 'unload') {
      await update($, isOpen, () => false)
    }

    return next(e)
  })

  on('command.run', { command: 'dash' }, async ($, e) => {
    const arg = e.args.trim()
    if (arg === '메모' || arg === 'notes') {
      await update($, tab, () => 'notes')
    }
    const surfaces = await $.session.surfaces()
    if (surfaces.length === 0) {
      return { text: await textReport($) }
    }

    if ((await read($, isOpen)) && arg === '') {
      await update($, isOpen, () => false)
      await $.ui.close({ id: PANE })

      return { text: '대시보드를 닫았습니다.' }
    }

    await update($, isOpen, () => true)
    const opened = await $.ui.open({ id: PANE, title: '대시보드' })
    if (!opened.isPlaced) {
      return {
        text: '창을 놓을 자리가 없어 입력창 위 밴드로 표시합니다. 다시 /dash 로 닫을 수 있습니다.',
      }
    }

    return {
      text: '대시보드를 열었습니다. 다시 /dash 로 닫을 수 있습니다.',
    }
  })

  on('command.run', { command: 'note' }, async ($, e) => {
    const text = e.args.trim()
    const current = await loadNotes($)
    const del = /^(삭제|del|rm)\s+(\d+)$/.exec(text)

    if (text === '') {
      return {
        text:
          current.list.length === 0
            ? '메모가 없습니다. /note <내용> 으로 추가하세요.'
            : current.list.map((n, i) => `${i + 1}. ${n.text}`).join('\n'),
      }
    }

    if (del !== null) {
      const index = Number(del[2]) - 1
      if (index < 0 || index >= current.list.length) {
        return { text: `${del[2]}번 메모가 없습니다.` }
      }
      const gone = current.list[index]
      await saveNotes(
        $,
        current.list.filter((_, i) => i !== index),
      )

      return { text: `메모 ${index + 1}번을 지웠습니다: ${gone?.text ?? ''}` }
    }

    const now = await $.clock.now()
    const note: DashboardNote = {
      id: now,
      text: text.slice(0, MAX_NOTE_CHARS),
      at: now,
    }
    const isStored = await saveNotes(
      $,
      [...current.list, note].slice(-MAX_NOTES),
    )

    return {
      text: isStored
        ? `메모를 저장했습니다 (${current.list.length + 1}개).`
        : '저장소를 쓸 수 없어 이 세션에만 메모를 유지합니다.',
    }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, ($, e) =>
    body($, e, e.props.placement === 'widget'),
  )

  // 창이 자리를 못 잡았을 때(좁은 터미널 등) 입력창 위 밴드로 대신한다.
  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey || !(await read($, isOpen))) {
      return next(e)
    }
    const pane = (await $.ui.panes()).find(p => p.id === PANE)
    if (pane?.isPlaced === true) {
      return next(e)
    }

    return body($, e, true)
  })
}
