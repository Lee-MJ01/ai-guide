# Find Skills · 작업을 말하면 스킬을 찾아 검증 후 설치

> 요약: vercel-labs/skills의 find-skills 스킬과 `npx skills` CLI로, 작업을 말하면 Claude Code가 skills.sh에서 맞는 스킬을 찾고 신뢰도를 따져 설치하게 하는 방법. 설치 판정 기준(설치 수·제작자·별) 포함. | 언제: "이 작업에 쓸 스킬 찾아 줘", 레지스트리에 맞는 스킬이 없을 때, 새 스킬 설치 전 신뢰도 점검 | 키워드: find-skills, npx skills, skills.sh, 스킬 검색, 스킬 설치 | 관련 스킬: find-skills(미설치), skill-creator | 출처: https://nobricks-site.vercel.app/guides/findskills | 갱신: 2026-12-04

## 정보

- **작성:** 노브릭스(@nobricks.ai) 웹 가이드. skills.sh 2026-12-02 기준 수치
- **분석 방식:** 웹 페이지 본문 수집 + `vercel-labs/skills` 공식 README 교차 확인(2026-12-04)
- **도구:** find-skills(스킬), `npx skills`(스킬 패키지 관리 CLI, MIT, GitHub 별 약 4만)

## 핵심 요약

find-skills를 깔아 두면 Claude Code가 작업을 받을 때 먼저 skills.sh에서 관련 스킬을 검색하고, 후보를 검증해 추천·설치까지 해 준다. 가이드는 설치용 프롬프트 파일, 요청 예시 20개, 신뢰할 스킬을 고르는 기준, 분야별 추천 스킬을 함께 제공한다. 무료 채팅(Claude·ChatGPT)에서는 명령을 안내받아 사용자가 터미널에 직접 붙여넣는 방식이다.

## 바로 써먹을 것

**준비:** Node.js(README 기준 22.20 이상) + Claude Code. `npx` 오류는 대개 Node 미설치나 구버전.

**명령 (공식 README로 확인)**

```bash
# find-skills 전역 설치 (-g: 모든 프로젝트, 없으면 현재 프로젝트에만)
npx skills add https://github.com/vercel-labs/skills --skill find-skills -g -y

npx skills find <영어 검색어>        # 검색 (영어가 더 정확)
npx skills add <owner/repo@skill> -g # 설치. -a claude-code 로 에이전트 지정 가능
npx skills list | check | update | remove <이름>
npx skills init <이름>               # 맞는 게 없으면 템플릿으로 직접 만들기
```

- 설치 후 Claude Code를 완전히 재시작해야 스킬이 로드된다.
- 레지스트리 분류로는 **C형(PC마다 설치)**이다. 자주 쓰게 되는 스킬은 계정 스킬(A형)로 올려 두면 모든 기기에서 따라온다(`스킬_플러그인_레지스트리.md` 원칙).

**설치해도 되는 스킬인지 판정 (가이드 기준 + 이 저장소 규칙)**

| 항목 | 우선 | 주의 |
| --- | --- | --- |
| skills.sh 설치 수 | 1천 이상 | 100 미만 |
| 만든 곳 | anthropics, vercel-labs, microsoft 등 공식 | 개인·처음 보는 계정 |
| GitHub 별 | 100 이상 | 100 미만 |
| 기타 | 최근 업데이트 | SKILL.md에 파일 삭제·비밀번호·키 요구 같은 지시 |

- 모르는 제작자의 스킬은 설치 전 SKILL.md를 반드시 읽는다. 라이선스도 스킬마다 다르다.
- 이 저장소 원칙대로 설치 명령은 사용자 승인 후 실행하고, 설치하면 `컴퓨터별_설치현황.md`에 기록한다.

**우리 저장소에서 쓰는 법**
1. 먼저 `스킬_플러그인_레지스트리.md`에서 찾는다.
2. 없으면 `npx skills find <키워드>`로 후보를 보고 위 표로 거른다.
3. 쓸 만하면 레지스트리 "검토 대기"에 올리고, 설치 후 해당 표로 옮긴다.

## 주장과 확인할 점

| 주장 | 확인 결과 |
| --- | --- |
| find-skills가 skills.sh 1위, 설치 약 460만 | 가이드 주장(2026-12-02). skills.sh에서 직접 확인 안 함. 수치는 계속 바뀜 |
| 등록 스킬 160만 개 이상 | 가이드 주장. 미확인 |
| MIT 라이선스, `skills/find-skills` 위치 | 공식 README와 일치 |
| `-y` 옵션 | README에 자세한 설명 없음. 확인 프롬프트 생략으로 보임 |
| Claude Code 사용에 Pro 구독 필요 | 가이드 주장. 요금제 조건은 바뀔 수 있음 |

## 분석 한계

- 가이드에 첨부된 설치 프롬프트(findskills-setup.txt)와 요청 예시 20개 원문은 옮기지 않았다(요약만).
- find-skills를 실제로 설치해 동작을 시험하지 않았다.

## 출처

- 가이드: https://nobricks-site.vercel.app/guides/findskills
- 공식 저장소: https://github.com/vercel-labs/skills
- 스킬 페이지: https://skills.sh/vercel-labs/skills/find-skills
