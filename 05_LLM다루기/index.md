# 05_LLM다루기 · 인덱스

> 요약: LLM 도구·에이전트 구성·원격 제어·무료 API 등 AI 활용 환경 자료. | 갱신: 2026-12-22

| 문서·폴더 | 언제 연다 | 같이 쓰는 것 |
| --- | --- | --- |
| [Chrome DevTools MCP 자동 연결](../06_스킬_플러그인/Chrome_DevTools_MCP_자동연결_가이드.md) | 기존 Chrome 탭에서 콘솔·API 오류를 확인할 때 | 로컬 Codex·Claude Code |
| `AI-브라우저-업무자동화.md` | 로그인된 브라우저를 AI가 조작하는 방식, 정지 지점 설계 | — |
| `스마트폰-AI-원격제어.md` | 폰으로 Claude Code·Codex 이어서 지시 (`/remote-control`) | — |
| `GPT-Astra-개발환경-연동도구-3종.md` | Context7·GPT Researcher·LangGraph로 코딩 에이전트 환경 보강 | — |
| `Jev-TypeSafe-AI-초고속-판단모델.md` | 문장 대신 판단값만 주는 분류·판단 모델 | — |
| `Basic-Memory_AI공용노트_MCP.md` | 여러 AI가 같은 기억 노트를 쓰게 하는 MCP 세팅 (세션 이어가기). 프로젝트 저장소 안에서 이어가기는 `02_개발학습/Obsidian_개발팀_프로젝트_가이드.md` 9장 | basic-memory MCP |
| `3AI_분업_가이드.md` | Claude·Gemini·Codex 분업(개발 설계·구현·검토, 자소서 기업분석·작성·검토), 단계별 모델, 어느 AI·PC에서든 같은 스킬 쓰기, 설치·로그인 | tri-agent-flow, kr-cover-letter-trio |
| `AI업무위임_5단계_가이드.md` | 어떤 일을 AI에게 맡길지 고르기, 절차서 7칸, 위임 요청 틀, 절약 시간·오류 측정 | skill-creator |
| `에이전트_하나_매뉴얼_운영법.md` | 에이전트를 늘리지 않고 작업별 매뉴얼(=스킬)·툴박스·검증 목록으로 운영하기 | skill-creator |
| [Codex·Claude Code 세션 포크와 병렬 작업](클로드코드/Codex_Claude_세션_포크와_병렬_작업_가이드.md) | 같은 대화에서 대안을 포크하거나, 독립 과제를 위임하고 결과를 모을 때 | Codex 서브에이전트, Claude Code 서브에이전트·Agent Teams |
| `Craft-Anything_AI_앱재구현_엔진.md` | 웹·앱·게임을 분석해 Claude Code로 비슷하게 재구현·비교하는 도구(미설치), 그룹웨어 적용 가능성과 대안 | craft-anything-cli(MCP) |
| `Agent-Reach_웹수집_CLI.md` | Claude Code가 유튜브 자막·레딧·GitHub를 직접 검색·읽게 하는 CLI | youtube-watch와 나눠 씀 |
| `MULTI_AGENT_GATEWAY_BUILD.md` | 주 에이전트 + 저비용 보조 모델(OmniRoute) 구현 요청서. 에이전트에 그대로 전달용 | — |
| [무료 플러그인 5선](../06_스킬_플러그인/클로드코드_무료플러그인_5선.md) | Claude Code 토큰·한도 절약, 세션 기억, OmniRoute 설치와 주의점 | headroom, claude-mem |
| `FreeLLMAPI-Sync/index.md` | 무료 LLM 통합 API 설정 파일 안내 (파일 자체는 `[Drive]`) | freellmapi |
| `클로드코드/Claude_Code에서_Gemini_호출_Antigravity_CLI.md` | Claude Code가 `agy -p`로 Gemini에게 작업 위임 (약관 허용 범위, 설치·로그인·오류). 설계·구현·검토 3단 분업은 tri-agent-flow 스킬 | duel-chat, tri-agent-flow |
| `클로드코드/Claude_Code_Mods_가이드.md` | Claude Code에 패널·명령어·세션 간 인수인계·싼 모델 우회를 모드로 추가 (Claude Code에서만 동작) | plugin-authoring(내장) |
| `클로드코드/index.md` | Claude Code 활용 노하우 PDF 목록 (PDF는 `[Drive]`), 외부 무료 가이드 모음(게으른 빌더 89편) | — |

- 스킬·플러그인 자체의 목록과 설치 현황은 `06_스킬_플러그인/`에서 관리한다.
