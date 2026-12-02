import { expect, test } from 'claude-code/testing'

test('들어온 세션 메시지는 토스트로 알리고 그대로 통과시킨다', async ($, on) => {
  const toasts: string[] = []
  on('ui.toast', (_, e) => {
    toasts.push(e.text)
    return { value: undefined }
  })
  on('session.receive', (_, e) => ({ text: e.text }))

  const r = await $.session.receive({
    origin: { kind: 'peer' },
    text: '빌드 끝났어요\n두번째 줄',
  })

  expect(r.text).toBe('빌드 끝났어요\n두번째 줄')
  expect(toasts.length).toBe(1)
  expect(toasts[0]).toContain('빌드 끝났어요')
  expect(toasts[0]).not.toContain('두번째 줄')
})

test('/relay, /handoff 명령을 등록한다', async ($, on) => {
  const names: string[] = []
  on('command.register', (_, e) => {
    names.push(e.name)
    return { value: { command: e.name } }
  })
  on('session.start', (_, e) => ({ cwd: e.cwd }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })

  expect(names).toEqual(['relay', 'handoff'])
})
