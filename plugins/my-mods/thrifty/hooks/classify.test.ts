import { test, expect } from 'claude-code/testing'
import { isSimpleSubagent } from './classify'

const base = { prompt: '', subagentType: 'Explore', fork: false }

test('Explore 짧은 탐색은 단순', async () => {
  expect(isSimpleSubagent({ ...base, prompt: 'Find where UserService is defined' })).toBe(true)
})
test('복잡한 키워드는 제외', async () => {
  expect(isSimpleSubagent({ ...base, prompt: 'Find the bug and fix it' })).toBe(false)
  expect(isSimpleSubagent({ ...base, prompt: '이 모듈 구현해줘' })).toBe(false)
})
test('general-purpose는 짧고 읽기 전용일 때만', async () => {
  const g = { ...base, subagentType: 'general-purpose' }
  expect(isSimpleSubagent({ ...g, prompt: 'List all .sql files' })).toBe(true)
  expect(isSimpleSubagent({ ...g, prompt: 'Do the thing' })).toBe(false)
  expect(isSimpleSubagent({ ...g, prompt: 'List files ' + 'x'.repeat(600) })).toBe(false)
})
test('모델 지정·fork·Plan·플러그인 에이전트는 그대로', async () => {
  expect(isSimpleSubagent({ ...base, prompt: 'find x', model: 'opus' })).toBe(false)
  expect(isSimpleSubagent({ ...base, prompt: 'find x', fork: true })).toBe(false)
  expect(isSimpleSubagent({ ...base, prompt: 'find x', subagentType: 'Plan' })).toBe(false)
  expect(isSimpleSubagent({ ...base, prompt: 'find x', subagentType: 'lab:runner' })).toBe(false)
})
