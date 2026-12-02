import type { Register } from 'claude-code'
import { isSimpleSubagent } from './classify'

const ENABLED_KEY = 'enabled'
const COUNTS_KEY = 'counts' // { 'YYYY-MM-DD': number }
const TARGET = 'haiku'

function today(): string {
  const d = new Date()
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

export const register: Register = on => {
  let sessionCount = 0

  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'thrifty',
      description: '단순 서브에이전트를 haiku로 돌려 비용 절약 (on/off/stats)',
      argumentHint: 'on | off | stats',
    })
    return next(e)
  })

  on('agent.spawn', async ($, e, next) => {
    // 메인 스레드는 이 이벤트를 타지 않지만, 방어적으로 서브에이전트만 다룬다.
    if ((await $.store.get(ENABLED_KEY)) !== true || !isSimpleSubagent(e)) return next(e)

    const ran = await next({ ...e, model: TARGET })
    if (ran.deny !== undefined) return ran

    sessionCount += 1
    const counts = ((await $.store.get(COUNTS_KEY)) ?? {}) as Record<string, number>
    const day = today()
    // 오늘 것만 남겨 저장소가 불어나지 않게 한다.
    await $.store.set(COUNTS_KEY, { [day]: (counts[day] ?? 0) + 1 })
    $.ui.status(`thrifty: ${sessionCount}→haiku`)
    return ran
  }).catch(($, e, next) => next(e)) // 실패하면 원래 모델로 그대로 진행

  on('command.run', { command: 'thrifty' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()
    if (arg === 'on' || arg === 'off') {
      await $.store.set(ENABLED_KEY, arg === 'on')
      if (arg === 'off') $.ui.status(undefined)
      return {
        text:
          arg === 'on'
            ? 'thrifty 켬: 단순한 서브에이전트(탐색·목록·짧은 요약)만 haiku로 보냅니다.'
            : 'thrifty 끔: 모든 요청이 원래 모델로 갑니다.',
      }
    }
    if (arg === 'stats') {
      const enabled = (await $.store.get(ENABLED_KEY)) === true
      const counts = ((await $.store.get(COUNTS_KEY)) ?? {}) as Record<string, number>
      const n = counts[today()] ?? 0
      return { text: `thrifty ${enabled ? '켜짐' : '꺼짐'} · 오늘 haiku로 돌린 서브에이전트: ${n}건 (이 세션: ${sessionCount}건)` }
    }
    const enabled = (await $.store.get(ENABLED_KEY)) === true
    return { text: `thrifty는 지금 ${enabled ? '켜짐' : '꺼짐'}입니다. 사용법: /thrifty on · /thrifty off · /thrifty stats` }
  })
}
