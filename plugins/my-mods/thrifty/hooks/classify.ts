// "단순 서브에이전트" 판정. 순수 함수: 확신이 없으면 false(= 원래 모델 유지).
export type SpawnLike = {
  prompt: string
  subagentType: string
  model?: string
  fork: boolean
  isTeammate?: true
  workflow?: unknown
  resume?: unknown
}

export const MAX_PROMPT_EXPLORE = 2000
export const MAX_PROMPT_GENERAL = 500

// 이 타입만 후보. 그 밖(Plan, 플러그인 에이전트, 팀원 등)은 원래 모델.
const EXPLORE_TYPES = ['Explore']
const GENERAL_TYPES = ['general-purpose', 'claude']

const READONLY = /\b(find|search|list|locate|grep|glob|where is|which files?|summari[sz]e|summary|tl;?dr|count)\b|찾|검색|나열|목록|위치|요약|몇 개/i
const COMPLEX =
  /\b(implement|write|create|edit|modify|fix|refactor|debug|design|plan|review|audit|analy[sz]e|investigate|migrate|optimi[sz]e|test|commit|deploy|delete|rename|install|run)\b|구현|수정|작성|생성|고쳐|디버그|설계|계획|리뷰|감사|분석|조사|리팩|최적화|테스트|커밋|배포|삭제|설치|실행/i

export function isSimpleSubagent(e: SpawnLike): boolean {
  if (e.model !== undefined) return false // 명시된 모델은 존중
  if (e.fork || e.isTeammate || e.workflow || e.resume) return false
  const prompt = e.prompt.trim()
  if (prompt.length === 0) return false
  if (COMPLEX.test(prompt)) return false
  if (EXPLORE_TYPES.includes(e.subagentType)) return prompt.length <= MAX_PROMPT_EXPLORE
  if (GENERAL_TYPES.includes(e.subagentType)) {
    return prompt.length <= MAX_PROMPT_GENERAL && READONLY.test(prompt)
  }
  return false
}
