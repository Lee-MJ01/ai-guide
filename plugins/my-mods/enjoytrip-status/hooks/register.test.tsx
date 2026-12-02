import { expect, test } from 'claude-code/testing'

const BAND = {
  plugin: 'enjoytrip-status',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 5,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 5 },
    view: {},
  },
} as const

const RUN = {
  command: 'trip-status',
  args: '',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const

const STATUS = [
  '---',
  'phase: "여행방 1부 완료, 2부 설계 중"',
  'updated: 2026-12-02',
  '---',
  '# STATUS',
  '## 다음 할 일',
  '1. 첫째 일',
  '2. 둘째 일',
  '',
  '## 기타',
  '1. 무시',
].join('\n')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const engine = (on: any, top: string, status: string | null) => {
  on('command.register', () => ({ value: { command: 'trip-status' } }))
  on('session.start', (_: unknown, e: { cwd: string }) => ({ cwd: e.cwd }))
  on('session.cwd', () => ({ value: top }))
  on('process.run', (_: unknown, e: { argv: string[] }) => {
    const sub = e.argv.slice(1).join(' ')
    const out = sub.startsWith('rev-parse --show-toplevel')
      ? top
      : sub.startsWith('branch')
        ? 'feat/x'
        : ' M a.txt'

    return { value: { exitCode: 0, stdout: out + '\n', stderr: '' } }
  })
  on('fs.read', () => {
    if (status === null) throw new Error('ENOENT')

    return { value: status }
  })
}

test('a spring-project session shows branch, dirty mark and phase', { options: { statusPath: 'V:/vault/_ai/STATUS.md' } }, async ($, on) => {
  engine(on, 'C:/dev/spring-project', STATUS)
  await $.session.start({
    cwd: 'C:/dev/spring-project',
    surface: 'terminal',
    isInteractive: true,
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const row = await ui.find({ type: 'Text', text: /enjoyTrip/ })
  expect(row?.text).toContain('enjoyTrip · feat/x* · 여행방 1부 완료, 2부 설계 중')
  await ui.unmount()

  const ran = await $.command.run(RUN)
  expect(ran.text).toContain('갱신: 2026-12-02')
  expect(ran.text).toContain('1. 첫째 일')
  expect(ran.text).toContain('2. 둘째 일')
  expect(ran.text).not.toContain('무시')
})

test('a missing STATUS file is said so', { options: { statusPath: 'V:/vault/_ai/STATUS.md' } }, async ($, on) => {
  engine(on, 'D:/work/spring-project', null)
  await $.session.start({
    cwd: 'D:/work/spring-project',
    surface: 'terminal',
    isInteractive: true,
  })

  const ui = await $.ui.mount({ ...BAND, surface: 'terminal' })
  const row = await ui.find({ type: 'Text', text: /STATUS 없음/ })
  expect(row?.text).toContain('STATUS 없음')
  await ui.unmount()
})

test('another repo gets nothing', async ($, on) => {
  engine(on, 'C:/dev/other', STATUS)
  await $.session.start({
    cwd: 'C:/dev/other',
    surface: 'terminal',
    isInteractive: true,
  })

  const ran = await $.command.run(RUN)
  expect(ran.text).toBe('EnjoyTrip 세션이 아닙니다.')
})
