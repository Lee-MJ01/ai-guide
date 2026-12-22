# 06_스킬_플러그인 · 인덱스

> 요약: 내가 만든 스킬, 남이 만든 스킬·플러그인의 목록·설치법·PC별 설치 현황. "이 작업에 쓸 스킬 있어?"의 답을 여기서 찾는다. | 갱신: 2026-12-22

## AI 사용 순서

1. `스킬_플러그인_레지스트리.md`에서 작업 키워드로 맞는 항목을 찾는다.
2. 지금 PC 이름(`hostname`)으로 `컴퓨터별_설치현황.md`를 보고, 설치돼 있으면 바로 쓴다.
3. 기록이 없거나 낡았으면 실제로 확인한다(`claude plugin list`, `~/.claude/skills/`). 없으면 레지스트리의 설치 명령을 사용자에게 보여 주고 승인 후 설치 → 현황 파일 갱신.

| 문서·폴더 | 언제 연다 |
| --- | --- |
| [Chrome DevTools MCP 자동 연결](Chrome_DevTools_MCP_자동연결_가이드.md) | 로그인한 Chrome 탭을 로컬 Codex·Claude Code로 점검하고 연결을 검증할 때 |
| `스킬_플러그인_레지스트리.md` | 작업에 맞는 스킬·플러그인 찾기, 설치 명령 확인 (항상 여기부터) |
| `컴퓨터별_설치현황.md` | 이 PC에 무엇이 깔려 있는지 확인·기록 |
| `새_PC_세팅_체크리스트.md` | 새 PC나 포맷 후 한 번에 세팅 |
| `외부_추천_플러그인_25선.md` | 남이 추천한 GitHub 스킬·플러그인 25개 (설치 전 검토용) |
| `한국어_휴머나이저_korean-skills.md` | AI가 쓴 한국어 티 지우기 스킬 (릴스 정리) |
| `휴먼스코프_scope_AI티_구성_스킬.md` | 말투가 아니라 이야기 구성에서 AI 티 지우기 (StoryScope 논문, scope 스킬 zip) |
| `Find_Skills_스킬검색_설치_가이드.md` | 레지스트리에 없는 스킬을 `npx skills`·find-skills로 찾고 신뢰도 따져 설치 |
| `취업AI도구_hiring-panel_career-ops.md` | 이력서 심사단 스킬(hiring-panel), 공고 거르기·지원 관리(career-ops) 설치·사용 |
| `클로드코드_무료플러그인_5선.md` | 세션 기억·토큰 절약·세팅 추천·스킬 개선·한도 대체 플러그인 비교 (claude-mem, headroom, claude-code-setup, task-observer, OmniRoute) |
| `AI디자인_스킬_8선.md` | 화면의 AI 티 지우기·다듬기·점검 스킬 고르기 (unslop, taste-skill, impeccable 등) |
| `EarShot_에이전트_효과음_도구.md` | 에이전트가 효과음을 만들고 소리를 듣게 하는 플러그인·MCP (v1.0 설치법) |
| `plugins/my-skills/` (저장소 루트) | 내가 만든 스킬 11종 원문. 고칠 때는 `00_공통기준/저장소_운영_규칙.md` 6장 |
