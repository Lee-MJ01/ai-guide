# 3AI 분업 가이드 · Claude · Gemini · Codex

> 요약: 무거운 개발 작업과 자소서 준비를 Claude·Gemini(Antigravity `agy`)·Codex에 나눠 맡기는 방법. 역할표, 단계별 모델, 어느 AI·어느 PC에서든 같은 스킬을 쓰는 법, 설치·로그인, 인계 파일, 문제 해결. | 언제: "플로우로 해 줘", "자소서 분업으로", 새 PC에서 분업 세팅, Claude가 아닌 AI가 이 스킬을 따라야 할 때 | 키워드: 3AI, 분업, 설계 구현 검토, agy, codex exec, 모델 지정, 멀티 에이전트 | 관련 스킬: tri-agent-flow, kr-cover-letter-trio, kr-job-pipeline, duel-chat | 출처: https://www.instagram.com/p/DghHMGZEc13/ (슬라이드 6), Antigravity·Codex 공식 문서 | 갱신: 2027-01-01

## 1. 두 가지 분업과 역할

| 스킬 | 언제 | 1단계 | 2단계 | 3단계 | 반영 |
| --- | --- | --- | --- | --- | --- |
| `tri-agent-flow` | 무거운 개발 작업(새 기능, 파일 3개 이상, 리팩터링·마이그레이션, 설계 선택지 둘 이상) | 설계: Claude | 구현: Gemini | 검토: Codex | Claude 판정 → Gemini 수정 (최대 2라운드) |
| `kr-cover-letter-trio` | 자소서 지원 준비를 나눠서 할 때 | 기업분석: Gemini (기본 agy, 출처 상세표, 막힌 사이트는 내 크롬 세션 / 선택: 학교 Gemini 수동 인계) → 사실검증: Codex | 키워드·개조식: Claude | 검토: Codex | Claude 판정·수정 → `_v2` (최대 2라운드) |

공통 원칙 세 가지.
1. **쓴(구현한) 모델은 자기 결과를 검토하지 않는다.** 도구가 없어 배치를 바꿔도 지킨다.
2. **대화가 아니라 파일로 넘긴다.** 어느 AI가 이어받아도 같은 파일을 읽는다.
3. **최종 판단은 Claude.** 검토 지적은 그대로 따르지 않고 수용·거절을 정한다.

왜 이 배치인가: 출처 게시물은 "세 AI가 각자 구독 한도 안에서 일해 한 곳 한도가 바닥나도 작업을 이어 간다"를 이유로 든다. 자소서는 Gemini의 구글 검색·긴 문서 처리(기업분석), Claude의 한국어 문장(작성), 다른 계열 모델의 시선(검토)을 쓰려고 이렇게 나눴다(2026-12-04 사용자 결정). 가벼운 작업은 분업하지 않고 Claude 혼자 한다.

## 2. 단계별 모델 (2026-12 기준, 매번 목록으로 확인)

| 단계 | 모델 | 지정 방법 |
| --- | --- | --- |
| 개발 설계 (Claude) | 세션 모델. 큰 설계면 Opus급으로 바꾸자고 제안 | Claude 앱 모델 메뉴 / Claude Code `/model opus` |
| 개발 구현 (Gemini) | `agy models` 중 Pro급 최신, 단순 단위는 Flash급 | `agy -p ... --model <슬러그>` |
| 개발 검토 (Codex) | 기본 코딩 모델 + 추론 `high` (보안·데이터면 `xhigh`) | `codex exec -m <모델> -c model_reasoning_effort="high"`. 프로필이 있으면 `codex exec -p flow-review` |
| 자소서 기업분석 (Gemini) | **Pro 구독 최고 모델·최고 추론**: Gemini 4 Neon + Extra(xhigh) | `agy -p ... --model gemini-4-neon-xhigh` (또는 `--effort xhigh`) |
| 자소서 기업분석 (학교 Gemini 수동 인계, 선택) | 사용자가 학교 계정 Gemini 웹에서 직접 실행. 모델·한도는 Claude가 정하거나 추정하지 않음 | Claude가 요청문을 보여 주고 사용자가 붙여 넣음 (CLI·계정 설정 안 건드림) |
| 자소서 기업분석 사실검증 (Codex) | 기본 설정 모델 + 실시간 웹 검색 | `codex exec -s read-only --search` (`-m`·`-c` 없이) |
| 자소서 작성 (Claude) | **Opus 고정 시도** → 안 되면 세션 모델로 쓰되 Opus로 바꾸자고 제안 | Claude Code: Opus 서브에이전트에 작성 위임 / Claude 앱: 모델 메뉴 |
| 자소서 검토 (Codex) | **기본 설정 모델** (모델·강도 지정 안 함) | `codex exec`에 `-m`·`-c`·`--profile` 없이 |

- 모델 이름은 몇 달마다 바뀐다. `agy`는 모르는 슬러그를 주면 다른 모델로 바꾸지 않고 실패하므로 `agy models`로 다시 고른다. Gemini 4 Neon은 Pro **유료** 구독에서 쓸 수 있다(체험판은 목록에 없을 수 있음).
- Codex 추론 강도: `minimal | low | medium | high | xhigh` 등. 쓸 수 있는 값은 모델마다 달라 `codex`에서 `/model`로 확인한다. 프로필 파일은 Codex 0.134 이후 `~/.codex/<이름>.config.toml`(최상위 키만), 그 전 버전은 `config.toml`의 `[profiles.<이름>]`.
- 실제로 쓴 모델은 결과 파일 머리(개발: `BUILD_LOG.md`, 자소서: 기업분석 `분석 모델:` 줄)에 남긴다. 학교 Gemini 수동 인계는 `분석 도구: Gemini 웹(학교 계정, 수동 인계)`를 적고, 모델은 사용자가 알려 준 경우만 적는다. 확인 못 한 모델·사용 한도는 적지 않는다.

## 3. 어느 AI·어느 PC에서든 같은 스킬 쓰기

스킬 원문은 이 저장소 `plugins/my-skills/skills/<이름>/SKILL.md`에 있다. 환경마다 이렇게 쓴다.

| 환경 | 스킬을 쓰는 방법 |
| --- | --- |
| Claude 앱 (웹·데스크톱·모바일) | 계정 스킬로 자동. "자소서 분업으로", "플로우로" 같은 말로 부른다. 셸이 없는 채팅이면 아래 5장의 수동 인계로 진행 |
| Claude Code, 같은 계정 | 계정 스킬이 자동 동기화된다(`Synced from claude.ai`). 마켓플레이스 플러그인은 설치하지 않는다(중복 로드) |
| Claude Code, 다른 계정·동기화 안 되는 PC | `/plugin marketplace add Lee-MJ01/ai-guide` → `/plugin install my-skills@ai-guide` |
| Codex · Gemini(agy) · Cursor 등 Claude가 아닌 AI | 이 저장소를 클론하거나 raw로 읽고, 해당 `SKILL.md`를 **처음부터 끝까지 읽고 그대로 따른다.** 스킬 안에서 "Claude가 한다"는 단계는 지휘하는 AI가 Claude가 아니면 `claude -p "<요청>" --model opus`로 넘긴다(Claude Code CLI 필요). 자기 자신이 맡은 단계와 검토 단계가 겹치면 안 된다(원칙 1) |

- **팀 저장소에서 쓰기 전:** 불러온 `tri-agent-flow`·`obsidian-project-flow`에 `aiguide.mode`라는 말이 없으면 옛 버전이라 팀 파일을 바꾼다. 실행하지 말고 이 저장소의 `SKILL.md`를 읽고 따른다.
- raw 주소: `https://raw.githubusercontent.com/Lee-MJ01/ai-guide/master/plugins/my-skills/skills/<이름>/SKILL.md`
- 스킬이 다른 스킬을 부르면(예: kr-cover-letter-trio → kr-job-pipeline, kr-company-research, kr-cover-letter) 그 SKILL.md도 같은 폴더에서 읽는다.
- 개인 자료는 GitHub에 없다. `[Drive]/_개인/취업/`을 읽을 수 있는 환경(Google Drive 데스크톱 앱이 있는 PC 또는 Drive 커넥터)이어야 자소서 스킬이 끝까지 돈다.

## 4. 설치·로그인 (PC마다 한 번)

| 도구 | 설치 | 로그인·확인 |
| --- | --- | --- |
| Antigravity CLI (`agy`, Gemini) | macOS·Linux `curl -fsSL https://antigravity.google/cli/install.sh \| bash` / Windows PowerShell `irm https://antigravity.google/cli/install.ps1 \| iex` | 터미널에서 `agy` 한 번 실행 → Google 로그인. `agy --version`, `agy models` |
| Codex CLI | `npm install -g @openai/codex` | `codex login`(ChatGPT 계정). `codex --version` |
| Claude Code CLI (Claude가 아닌 AI가 지휘할 때만) | 공식 안내대로 설치 | `claude` 한 번 실행 → 로그인 |

자소서 기업분석에서 막힌 사이트를 **내 크롬 세션**으로 열려면 (선택, PC마다 한 번):
1. 크롬 `chrome://inspect/#remote-debugging`에서 원격 디버깅 켜기(작업 후 끄기). 크롬 144 이상.
2. Gemini(agy): `~/.gemini/config/mcp_config.json`에 `chrome-devtools` 서버 추가 → `npx -y chrome-devtools-mcp@latest --autoConnect` (Windows는 `cmd.exe /d /c npx ...`). `agy` 안에서 `/mcp`로 확인. 헤드리스용으로 읽기 도구만 `permissions.allow`에 넣기
3. Claude Code에서도 쓰려면 `06_스킬_플러그인/Chrome_DevTools_MCP_자동연결_가이드.md`의 등록 명령. Claude 앱이면 Claude in Chrome으로 충분
4. 첫 연결 때 크롬의 디버깅 허용 창은 사용자가 승인
- 크롬 세션에서는 읽기만 한다. 로그인 입력·클릭·폼 제출·쿠키 복사 금지.

선택: 개발 검토용 Codex 프로필 (`~/.codex/flow-review.config.toml`)

```toml
model = "<검토용 모델>"
model_reasoning_effort = "high"
```

- 이 프로필은 `codex exec -p flow-review`로 부른다. `codex review`는 `--profile`을 받지 않고, `--base`와 지시문을 함께 쓸 수도 없다(0.177.4 확인). 프로필이 없어도 `-m`·`-c`로 같은 검토를 할 수 있다.
- 로그인은 사람이 직접 한다. AI가 비밀번호·토큰을 입력하지 않는다.
- 설치하면 `06_스킬_플러그인/컴퓨터별_설치현황.md`에 기록한다.
- 헤드리스 실행에서 승인 안 된 도구 작업은 막힌다. 필요한 명령만 Antigravity 설정 `permissions.allow`에 넣고, 승인·샌드박스 해제 옵션(`--dangerously-skip-permissions`, `danger-full-access`, `--yolo`)은 쓰지 않는다.

## 5. 인계 파일

| 분업 | 위치 | 파일 |
| --- | --- | --- |
| 개발 | 프로젝트 `docs/_ai/tasks/YYYY-MM-DD-<slug>/` (Obsidian 볼트가 있으면 그 `_ai/` 아래) | `PLAN.md`(Claude) → `BUILD_LOG.md`(Gemini) → `REVIEW.md`(Codex) |
| 개발 (팀 저장소) | 저장소 밖 개인 볼트 `<aiguide.vault>/_ai/tasks/YYYY-MM-DD-<slug>/` | 같은 세 파일. Gemini는 `--add-dir "<폴더>"`, Codex는 `-s read-only -o "<폴더>/REVIEW.md"`로 연결한다. 규칙은 `tri-agent-flow` 0.5장 |
| 자소서 | `[취준]\나의 자소서\01_작성중\<기업명>\` 와 그 안 `_인계\` (완료·이동 후 `_작업과정\_인계\`), 기업분석 폴더 | `_인계/기업분석_요청.md` → 기업분석 파일(8장 출처 상세표) → (막힌 출처) `_인계/수집자료/*.md` → `<기업명>_기업분석_사실검증.md` → 키워드·개조식 → `_인계/검토_브리프.md` → `<기업명>_검토결과.md` → `_개조식_v2.md` |

**셸이 없을 때(수동 인계):** 지휘하는 AI가 요청 파일·브리프를 만들어 주면 사용자가 Gemini 앱(Deep Research, 최상위 모델 선택)이나 ChatGPT/Codex에 붙여 넣고 결과를 다시 넘긴다. 단계 결과 파일 머리에 `담당: <AI>(수동)`을 적는다.

**학교 Gemini 수동 인계 (자소서 기업분석, 선택):** "학교 Gemini로 기업분석해줘"라고 하면 셸이 있어도 이 경로를 쓴다. Claude가 공개 채용공고와 기업 공식 자료(자료별 URL·확인 위치)만 담은 `_인계/기업분석_요청.md`를 만들어 요청문을 보여 주고 **결과가 올 때까지 멈춘다.** 사용자가 학교 계정 Gemini에 붙여 넣고 결과를 돌려주면 Codex 사실검증 → Claude 초안 → Codex 독립 검토로 이어간다. 계정 전환·CLI 로그인 설정은 건드리지 않는다. 자세한 절차는 `kr-cover-letter-trio` SKILL.md 1-8.

## 6. 개인정보와 보안

- 자소서: 마스터·프로젝트 상세 **원본은 Claude만** 읽는다. Gemini에는 회사·공고·문항만(학교 계정 Gemini에는 공개 채용공고·기업 공식 자료만, 이력서·마스터·자소서·비공개 공고·개인 경험 제외), Codex에는 `검토_브리프.md`(지원 상황 + 이번 글에 쓴 사실 발췌 + 쓰지 말 것)만 넘긴다.
- 브리프·인계 파일은 Drive 개인 폴더에만 둔다. **이 저장소는 공개라서 절대 커밋하지 않는다.**
- **읽어도 되는 폴더를 요청문에 적는다.** Codex의 `read-only`는 쓰기만 막고 다른 폴더를 읽는 것은 막지 않는다. 범위를 안 적으면 작업과 상관없는 개인 문서까지 스스로 열 수 있다(2027-01-01 확인. 범위를 적은 뒤로는 밖을 읽지 않았다).
- 팀 프로젝트: 팀 코드·문서를 Gemini·Codex에 보내도 되는지 공지와 팀 합의를 먼저 확인한다. 합의 전에는 분업하지 않는다.
- API 키·`.env`를 프롬프트에 붙이지 않는다. 로그인 계정을 공유하지 않는다.

## 7. 문제 해결

| 증상 | 조치 |
| --- | --- |
| `agy`가 아무것도 출력하지 않음 | 셸이 터미널이 아닐 때 생기는 알려진 문제. `--output-format stream-json`으로 다시 실행하거나 사용자 터미널에서 한 번 실행 |
| `agy`가 종료 코드 0·`SUCCESS`인데 바뀐 게 없음 | `git status --short`와 `git diff HEAD --stat`으로 새 파일과 바뀐 파일을 확인하고, 출력 JSON의 `denied_actions`를 본다. 거부된 작업이 있으면 `--mode accept-edits`를 뺀 기본 모드로 다시 실행하거나 필요한 명령만 `permissions.allow`에 넣는다. 거부된 게 없으면 `response`와 기존 구현을 읽고 원인을 찾는다 |
| `agy` 알 수 없는 모델 | `agy models`로 슬러그 재확인. Neon이 없으면 목록 최상위 Gemini의 `xhigh`→`high` |
| `authentication required` | 사용자가 터미널에서 `agy` / `codex login` 실행 |
| Codex `--profile`이 안 먹음 | 0.134 이후는 별도 파일 방식. 위 4장 참고 |
| Codex가 Drive(G:) 파일을 못 읽음 | 원격 셸에 G:가 안 보일 수 있다. 로컬 임시 폴더로 복사해 `-C`로 넘기고 끝나면 정리 |
| Gemini가 페이지를 못 엶(로그인·봇 차단) | 크롬 원격 디버깅이 켜져 있는지, agy `/mcp`에 chrome-devtools가 있는지 확인. 안 되면 Claude가 Claude in Chrome으로 열어 `_인계/수집자료/`에 발췌 저장 |
| 크롬이 새 창으로 뜸 | 등록 인자에 `--autoConnect`가 빠짐 |
| Codex가 로그인 필요한 출처를 확인 못 함 | 비대화형 Codex는 MCP 승인이 막힐 수 있다. 수집자료로 대조하고, 없으면 `확인불가` → 기업분석에서 `미확인` |
| 한 도구의 한도 초과 | 각 SKILL.md의 대체 배치. 구현자 ≠ 검토자 유지 |
| 검토가 끝없이 반복 | 최대 2라운드. 남은 [차단]은 사용자에게 쟁점으로 보여 준다 |

## 8. 결정 기록

- 2027-01-01: 팀 저장소에서는 계획·기록·검토 파일을 저장소 밖에 두고, 팀 브랜치·커밋 규칙과 MR 대상 브랜치를 따른다(팀 모드). 저장소가 팀용인지는 커밋 인원수가 아니라 `git config --local aiguide.mode`로 정한다.
- 2026-12-04: 개발 분업은 게시물 배치(설계 Claude · 구현 Gemini · 검토 Codex)를 기본으로 함. 처음 제안한 "구현 Codex · 검토 Gemini"는 대체 배치로 둠.
- 2026-12-04: 자소서는 기업분석 Gemini(Pro 최고 성능), 작성 Claude(AI 티 기준: `06_스킬_플러그인/한국어_휴머나이저_korean-skills.md`, `06_스킬_플러그인/휴먼스코프_scope_AI티_구성_스킬.md`), 검토 Codex(기본 모델, 지원 상황·내 정보 브리프)로 정함.
- 2026-12-05: 자소서 기업분석은 Gemini가 출처 상세표(문장별 [S번호], 위치·발췌·접근 방식)를 쓰고, Codex가 출처를 직접 열어 사실검증. 자소서에는 `일치` 사실만 쓴다. 막힌 사이트는 사용자 크롬 세션(Gemini는 chrome-devtools MCP, 대체로 Claude in Chrome)으로 읽기만.
- 2026-12-07: 자소서 기업분석에 학교 Gemini 수동 인계 옵션 추가(공개 자료만 담은 요청문 → 사용자가 붙여 넣기 → Codex 검증). 기본 agy 경로와 3AI 분업은 그대로.
- 2026-12-04: 자소서 작성 모델은 세션 모델에 맡기지 않고 Opus 고정을 먼저 시도, 안 되면 바꾸자고 제안.
