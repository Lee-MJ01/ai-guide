import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'dashboard',
  component: 'Pane',
  requestId: 'dashboard',
  props: {
    title: '대시보드',
    isFocused: false,
    bodyColumns: 60,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('창이 실행한 도구가 끝나면 수정 파일에 올라온다', async ($, on) => {
  on('command.register', () => ({ value: { command: 'x' } }))
  on('ui.open', () => ({ value: { isPlaced: true } }))
  on('clock.now', () => ({ value: 1700000000000 }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('tool.call', () => ({ result: {} }))
  on('session.usage', () => ({
    value: {
      startedAt: 0,
      context: { tokens: 50000, window: 200000, percent: 25 },
      rateLimits: [],
    },
  }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })
  await $.tool.call({
    tool: 'Edit',
    file_path: '/a/b/Foo.java',
    old_string: 'a',
    new_string: 'b',
  })

  const ui = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect((await ui.find({ type: 'Text', text: /Foo\.java/ }))?.text).toMatch(
    /Edit Foo\.java/,
  )
  expect(await ui.find({ type: 'Text', text: /25%/ })).toBeTruthy()
  await ui.unmount()
})

test('메모 탭은 비어 있으면 안내를 보여 준다', async ($, on) => {
  on('session.usage', () => ({
    value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] },
  }))
  const ui = await $.ui.mount({ ...PANE, surface: 'terminal' })
  await ui.press({ key: 'tab-notes' })
  expect(await ui.find({ type: 'Text', text: /메모 없음/ })).toBeTruthy()
  await ui.unmount()
})
