import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { TripInfo } from '../types'

const REPO_NAME = 'spring-project'
const DEBOUNCE_MS = 2000

// null: 이 세션은 EnjoyTrip 이 아님 (또는 아직 읽지 않음).
const info = atom({ plugin: 'enjoytrip-status', key: 'info' } as const, null, {
  shape: 'info-1',
})

const cut = (text: string, max: number) =>
  text.length > max ? `${text.slice(0, max - 1)}…` : text

const unquote = (value: string) => value.trim().replace(/^(['"])(.*)\1$/, '$2')

const frontmatter = (text: string): Record<string, string> => {
  const lines = text.replace(/^\uFEFF/, '').split(/\r?\n/)
  const fields: Record<string, string> = {}
  if (lines[0]?.trim() !== '---') return fields
  for (const line of lines.slice(1)) {
    if (line.trim() === '---') break
    const found = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line)
    if (found?.[1] !== undefined) fields[found[1]] = unquote(found[2] ?? '')
  }
  return fields
}

const nextTodos = (text: string): string[] => {
  const todos: string[] = []
  let isIn = false
  for (const line of text.split(/\r?\n/)) {
    if (/^#{1,6}\s/.test(line)) {
      if (isIn) break
      isIn = /^##\s*다음 할 일/.test(line)
      continue
    }
    if (!isIn) continue
    const item = /^\s*\d+[.)]\s+(.*\S)\s*$/.exec(line)
    if (item?.[1] !== undefined) todos.push(cut(item[1], 120))
    if (todos.length >= 4) break
  }
  return todos
}

type Engine = EngineInterface

const git = async ($: Engine, cwd: string, args: string[]) => {
  const ran = await $.process.run(['git', ...args], { cwd })

  return ran.exitCode === 0 ? ran.stdout.trim() : undefined
}

const refresh = async ($: Engine, statusPath: string) => {
  const cwd = await $.session.cwd()
  const top = await git($, cwd, ['rev-parse', '--show-toplevel']).catch(
    () => undefined,
  )
  const name = top?.split(/[\\/]/).filter(Boolean).pop()

  if (name !== REPO_NAME) {
    await update($, info, () => null)

    return
  }

  let branch = (await git($, cwd, ['branch', '--show-current'])) ?? ''
  if (branch === '') {
    const sha = (await git($, cwd, ['rev-parse', '--short', 'HEAD'])) ?? '?'
    branch = `(${sha})`
  }
  const isDirty = ((await git($, cwd, ['status', '--porcelain'])) ?? '') !== ''

  let fresh: TripInfo = {
    branch,
    isDirty,
    isMissing: true,
    phase: '',
    updated: '',
    todos: [],
  }
  if (statusPath !== '') try {
    const text = await $.fs.read(statusPath)
    const fields = frontmatter(text)
    fresh = {
      ...fresh,
      isMissing: false,
      phase: fields.phase ?? '',
      updated: fields.updated ?? '',
      todos: nextTodos(text),
    }
  } catch {
    // 파일이 없으면 isMissing 으로 남는다.
  }
  await update($, info, () => fresh)
}

export const register: Register = (on, options) => {
  const statusPath =
    typeof options.statusPath === 'string' && options.statusPath !== ''
      ? options.statusPath
      : ''
  let timer: { cancel: () => void } | undefined

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'trip-status',
      description: 'EnjoyTrip 브랜치·진행 단계·다음 할 일 요약',
    })
    void refresh($, statusPath).catch(() => undefined)

    return next(e)
  })

  for (const tool of ['Bash', 'Edit', 'Write'] as const) {
    on('tool.call', { tool }, async ($, e, next) => {
      const ran = await next(e)
      timer?.cancel()
      timer = $.clock.after(DEBOUNCE_MS, () => {
        void refresh($, statusPath).catch(() => undefined)
      })

      return ran
    })
  }

  on('command.run', { command: 'trip-status' }, async $ => {
    await refresh($, statusPath).catch(() => undefined)
    const now = await read($, info)

    if (now === null) return { text: 'EnjoyTrip 세션이 아닙니다.' }

    const lines = [`브랜치: ${now.branch}${now.isDirty ? ' (변경 있음 *)' : ''}`]
    if (now.isMissing) {
      lines.push(
        statusPath === ''
          ? 'STATUS 없음: 설정 statusPath 에 볼트의 _ai/STATUS.md 경로를 지정하세요'
          : `STATUS 없음: ${statusPath}`,
      )
    } else {
      lines.push(`단계: ${now.phase || '(phase 없음)'}`)
      lines.push(`갱신: ${now.updated || '(updated 없음)'}`)
      lines.push('다음 할 일:')
      if (now.todos.length === 0) lines.push('  (없음)')
      now.todos.forEach((todo, i) => lines.push(`  ${i + 1}. ${todo}`))
    }

    return { text: lines.join('\n') }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const now = await read($, info)

    if (now === null || e.props.hasSurvey) return next(e)

    const { Box, Text } = $.ui.resolve(e)
    const phase = now.isMissing
      ? 'STATUS 없음'
      : cut(now.phase || '(phase 없음)', 60)

    return (
      <Box>
        <Text dimColor>
          enjoyTrip · {now.branch}
          {now.isDirty ? '*' : ''} · {phase}
        </Text>
      </Box>
    )
  })
}
