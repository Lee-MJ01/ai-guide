import { test, expect, mock } from 'claude-code/testing'

const spawn = (prompt: string, extra: object = {}) =>
  ({ tool_use_id: 't', prompt, description: 'd', subagentType: 'Explore',
     provider: { plugin: 'engine', tier: 'core' }, parentModel: 'sonnet', background: false, fork: false, ...extra }) as never

test('기본 꺼짐 → 켜면 단순 요청만 haiku', async ($, on) => {
  mock.store(on)
  let seen: string | undefined = 'unset'
  on('agent.spawn', (_$, e) => ((seen = e.model), { model: e.model ?? 'sonnet', agentId: 'a' }))

  await $.agent.spawn(spawn('Find where X is defined'))
  expect(seen).toBeUndefined() // 꺼짐

  await $.command.run({ command: 'thrifty', args: 'on' } as never)
  await $.agent.spawn(spawn('Find where X is defined'))
  expect(seen).toBe('haiku')

  await $.agent.spawn(spawn('Find where X is defined', { model: 'opus' }))
  expect(seen).toBe('opus') // 명시 모델 유지
  await $.agent.spawn(spawn('Fix the login bug'))
  expect(seen).toBeUndefined() // 복잡 → 원래 모델

  const { text } = await $.command.run({ command: 'thrifty', args: 'stats' } as never)
  expect(text).toContain('1건')
})
