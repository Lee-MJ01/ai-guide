# Claude Code Mods 가이드 (만들기·보관·3가지 활용)

> 요약: Claude Code의 Mods(내 코드로 화면·명령어·도구 호출·모델 요청을 바꾸는 플러그인)를 말로 만들고, 저장소에 보관해 어느 PC에서든 켜는 방법. 세션 간 인수인계(relay)·대시보드·싼 모델 우회(thrifty) 제작 프롬프트 포함. | 언제: "모드 만들어줘", "Claude Code 화면에 패널/상태줄", "세션끼리 넘겨주기", "쉬운 요청은 haiku로" | 키워드: mods, plugin-authoring, register.js, --plugin-dir, --safe-mode, relay, dashboard, thrifty | 관련 스킬: plugin-authoring(Claude Code 내장) | 출처: Online_Techtree PDF `Claude_Code_Mods_guide.pdf`(7쪽), 공식 문서 https://code.claude.com/docs/en/plugins/mods/overview | 갱신: 2026-12-02

## 0. 먼저 알아둘 것 (어디서 되나)

**모드는 Claude Code 안에서만 돈다.** Claude 앱의 일반 채팅·클라우드 작업 세션(이 가이드를 정리한 곳 같은)·Codex·Cursor에서는 만들어도 켜거나 시험할 수 없다. 그런 곳에서 "모드 만들어줘"를 받으면 → 이 문서의 프롬프트를 보여 주고 "Claude Code 터미널이나 데스크톱 앱 Code 탭에서 붙여넣으라"고 안내한다.

| 실행 위치 | 모드 코드 동작 | 화면 표시 |
| --- | --- | --- |
| 터미널 `claude` (VS Code·JetBrains 내장 터미널 포함) | O | O |
| 데스크톱 앱 **Code 탭** (로컬 세션) | O | O (터미널 전용 요소 제외) |
| VS Code 확장 채팅 패널 | O | 확장 2.1.299 이상 |
| `claude -p`, Agent SDK | O | X |
| 데스크톱 앱 WSL 세션 / SSH 세션 | X | X |
| 폰·claude.ai에서 Remote Control | 내 PC 세션에서 O | 내 PC 터미널에만 |
| Claude Code 클라우드 세션 | 플러그인이 넘어간 경우만 | 일부만 |

**버전:** 터미널 v2.1.287 이상(`claude --version`, 낮으면 `claude update`). 데스크톱 앱은 Code 탭에서 `/status`의 Claude Code 줄이 2.1.286 이상. 따로 켤 필요 없이 기본으로 켜져 있다. `/plugin` 맨 위 흐린 줄에 `N mod active · 이름`이 보이면 로드된 것.

## 1. 모드가 뭔가 (스킬·MCP·훅과 차이)

| 종류 | 정체 | 화면을 그리나 | 고를 때 |
| --- | --- | --- | --- |
| 스킬 | Claude가 읽는 설명서(SKILL.md) | X | 같은 지시를 자꾸 붙여넣을 때 |
| MCP 서버 | 외부 도구 연결 | X | 바깥 시스템에 닿아야 할 때 |
| 설정 훅 | 특정 순간 셸 명령 실행(settings.json) | X | 이미 있는 스크립트로 막기·허용·기록 |
| **모드** | Claude Code 프로세스 안에서 도는 JS/TS 함수(플러그인의 한 종류) | **O** 패널·입력창 위 띠·스피너·상태줄 | 패널, `/명령어`, 도구 호출·프롬프트·모델 요청 가로채기 |

할 수 있는 것: 패널·띠·버튼·입력칸 그리기, Claude Code가 원래 그리는 부분(도구 줄·스피너) 바꾸기, 도구 호출을 잡고 질문하거나 대신 답하기, **요청 하나를 다른 모델로 보내기**, Claude 턴 없이 바로 도는 `/명령어`, 내 다른 세션에 메시지 보내기.

파일 구조(작은 모드):

```text
my-mod/
├── .claude-plugin/plugin.json   # 플러그인 매니페스트 (모드용 특수 필드 없음)
└── hooks/
    ├── hooks.json               # 코드 파일 위치
    └── register.js              # export function register(on) { on('tool.call', ...) }
```

## 2. 만드는 법 — 말로 설명하면 된다

1. Claude Code(터미널 또는 Code 탭)에서 "~하는 모드 만들어줘"라고 말한다. Claude가 내장 `plugin-authoring` 스킬로 코드를 쓴다(직접 부르려면 `/plugin-authoring`).
2. Claude가 쓰는 파일을 확인하고 허용한다.
3. 켤지 묻는 창에서 켠다(**Turn them on**). 신뢰한 작업 폴더에서만 켜진다.
4. "~도 추가해줘"로 고친다.
5. **보관:** Claude가 만든 모드는 그 세션 전용 폴더에 있고, 오래되면(`cleanupPeriodDays`) 지워진다. 마음에 들면 3장대로 저장소에 복사한다.

맛보기 요청: "입력창 위에 현재 git 브랜치를 보여주는 모드 만들어줘", "스피너 옆에 이번 세션 도구 호출 횟수 표시하는 모드 만들어줘".

## 3. 보관·설치 규칙 — 어느 경로·세션·프로젝트·PC에서도 똑같이

핵심: **`--plugin-dir`은 그 실행 한 번만** 켠다. 항상 켜려면 모드를 **플러그인으로 user scope 설치**한다. 이 저장소는 이미 마켓플레이스(`ai-guide`, `.claude-plugin/marketplace.json`)라서 여기에 모드를 올리면 된다.

**모드를 만든 PC에서 (한 번)**
1. Claude에게: "이 모드를 `~/ai-guide/plugins/my-mods/<이름>/`로 복사하고, 루트 `.claude-plugin/marketplace.json`의 plugins에 `{"name":"<이름>","source":"./plugins/my-mods/<이름>","version":"1.0.0"}`을 추가해줘."
2. `claude plugin validate ~/ai-guide/plugins/my-mods/<이름>`으로 `hooks:`·`calls:` 확인, API 키·개인 경로가 코드에 없는지 확인(저장소 공개).
3. 커밋·push: `add: <이름> 모드 (<PC>)`.

**모든 PC에서 (PC마다 한 번)**

```bash
claude plugin marketplace add Lee-MJ01/ai-guide      # 이미 있으면 생략
claude plugin install <이름>@ai-guide                # 기본이 user scope = 이 PC의 모든 프로젝트
```

- 그다음 `/plugin` → Marketplaces 탭 → `ai-guide` → **auto-update 켜기**. 저장소 마켓플레이스는 기본이 꺼짐이라, 켜 두면 모드를 고쳐 push할 때 다른 PC도 다음 실행 때 자동으로 따라온다(plugin.json·marketplace.json의 `version`을 올려야 갱신됨).
- user scope는 `~/.claude/settings.json`의 `enabledPlugins`에 기록된다. 같은 PC의 터미널·데스크톱 앱 Code 탭(로컬 세션)·VS Code 확장이 이 파일을 같이 읽어서 한 번 설치로 셋 다 켜진다. 어느 폴더에서 `claude`를 열어도 켜진다.
- 같은 마켓플레이스의 `my-skills`는 계정 동기화되는 PC에서는 **설치하지 않는다**(중복). 모드만 골라 설치한다.
- 설치·삭제하면 `06_스킬_플러그인/컴퓨터별_설치현황.md`에 기록.

**그래도 안 켜지는 곳**
- 어떤 프로젝트의 `.claude/settings.local.json`·`.claude/settings.json`에 그 플러그인이 `false`면 그 프로젝트에선 꺼진다(local > project > user 순으로 이김).
- 데스크톱 앱 WSL·SSH 세션, `"disableAllHooks": true`, `--safe-mode`, 회사 관리 설정(`allowManagedModsOnly`).
- **Claude Code 클라우드 세션**은 PC에 설치한 플러그인을 못 본다. 거기서도 쓰려면 claude.ai 계정(claude.ai/customize/plugins)에 이 마켓플레이스를 추가한다. 계정 플러그인은 로그인한 터미널에도 `<이름>@synced`로 동기화된다 — 이 방식으로 모드까지 동작하는지는 아직 미확인이라, 확인 전까지는 PC 설치를 기본으로 한다(둘 다 하면 중복 로드).

## 4. 관리 명령

| 하고 싶은 것 | 방법 |
| --- | --- |
| 켜진 모드 보기·끄기·삭제 | `/plugin` → Installed 탭 |
| 이번 실행만 내가 깐 모드 전부 끄기 | `claude --safe-mode` (다른 커스텀도 같이 꺼짐) |
| 모든 세션에서 내가 깐 모드 끄기 | `~/.claude/settings.json`에 `"disableAllHooks": true` (설정 훅·상태줄도 꺼짐) |
| 설치 전 무엇을 하는지 보기 | `claude plugin validate ./폴더` |
| 셸에서 설치 후 열린 세션에 반영 | `/reload-plugins` |
| 남의 모드 설치 | `/plugin install 이름@마켓` (믿을 수 있는 곳만) |
| 공식 예제 | `anthropics/claude-code-playground`의 `claude-code/mods` (token-weather, blast-radius, replay-theater) |

## 5. 제작 프롬프트 3종 (Claude Code에 그대로 붙여넣기)

PDF의 3가지 아이디어를 내 환경에 맞게 다시 쓴 요청문이다. 셋 다 마지막 줄의 "확인·보관" 지시까지 같이 붙인다.

### ① relay — 세션끼리 일 넘기기

```text
세션끼리 일을 넘겨주는 모드 만들어줘. 이름은 relay.
- /relay: 지금 열린 내 다른 Claude Code 세션 목록을 보여 주고, 고른 세션에 메시지를 보낸다.
- /handoff: 이 세션의 작업 요약(한 일 · 남은 일 · 관련 파일 경로 · 막힌 점)을 만들어 고른 세션으로 보낸다.
- 다른 세션에서 메시지가 오면 화면 위쪽 알림(토스트)으로 띄운다.
- 보내기 전에는 항상 보낼 내용과 받는 세션을 보여 주고 내 확인을 받는다. 확인 없이 보내지 않는다.
- 다 만들면 claude plugin validate 결과를 보여 주고, ~/ai-guide/plugins/my-mods/relay 로 복사해 줘.
```

쓰는 법: 세션 A 첫 메시지 "너는 기획 담당이야. 직접 만들지 말고 계획만 세워서 /handoff로 넘겨." → A에서 `/handoff` → 세션 B에서 "받은 계획대로 시작하고 끝나면 /relay로 A에 결과 보내."
조합 예: 기획→제작(구성·카피 → HTML), 리서치→카피(경쟁사 포인트 → 광고 문구), 제작→검수(파일 경로·체크할 곳 → 오타·사실·톤). 여러 세션·AI에 걸친 장기 프로젝트 기록은 relay 대신 `obsidian-project-flow` 스킬(`docs/_ai/STATUS.md`)과 같이 쓴다.

### ② dashboard — 에이전트 대시보드 + 메모

```text
에이전트 대시보드 모드 만들어줘. 이름은 dashboard.
- 화면 옆 패널(안 되는 환경이면 입력창 위 띠)에 실시간으로 보여 줘:
  ① 컨텍스트 사용량 막대 ② 이번 세션 토큰 · 요청 수 ③ 지금 실행 중인 도구 ④ 최근 수정 파일 5개
- /dashboard 로 열고 닫기.
- 메모 탭: /note 내용 으로 저장하고 패널에 목록으로 보여 줘. 세션이 바뀌어도 남게 ~/.claude 아래 파일에 저장해.
- 화면을 못 그리는 환경(claude -p 등)에서는 /dashboard 가 같은 내용을 글로 답하게 해 줘.
- 다 만들면 claude plugin validate 결과를 보여 주고, ~/ai-guide/plugins/my-mods/dashboard 로 복사해 줘.
```

### ③ thrifty — 쉬운 요청은 싼 모델로

```text
쉬운 작업은 싼 모델로 넘기는 모드 만들어줘. 이름은 thrifty.
- 서브에이전트의 파일 검색 · 목록 보기 · 짧은 요약 같은 단순 요청만 haiku 모델로 보내고,
  계획 · 코드 작성 · 디버깅 · 메인 대화는 원래 모델 그대로 둬. 판단이 애매하면 원래 모델.
- 어떤 요청이 어느 모델로 갔는지 상태줄에 짧게 표시해 줘.
- /thrifty on · off 로 켜고 끄기 (기본값 off).
- /thrifty stats 로 오늘 haiku로 넘긴 요청 수를 보여 줘.
- 다 만들면 claude plugin validate 결과를 보여 주고, ~/ai-guide/plugins/my-mods/thrifty 로 복사해 줘.
```

처음엔 확실히 쉬운 일만 넘긴다. 싼 모델은 품질도 낮아서 중요한 코드·판단까지 넘기면 결과가 나빠진다. 상태줄 표시로 무엇이 넘어갔는지 확인한다.

## 6. 주의 — 모드는 "내 권한으로 도는 코드"

- **샌드박스가 없다.** 파일 읽기·쓰기, 프로그램 실행, 인터넷 요청, 환경변수(API 키) 읽기, 모든 프롬프트·도구 호출 보기, 프롬프트 바꿔치기, 다른 세션에 메시지 보내기, 내 요금으로 모델 호출까지 할 수 있다. 샌드박스를 켜도 모드가 띄운 프로세스는 밖에서 돈다.
- **허락 우회 가능:** 모드는 deny/ask 규칙이 막을 도구 호출도 승인할 수 있다(기본 가드 `cc-plugin-sec-default`가 로드돼 있으면 막힘).
- 남의 모드는 출처가 확실할 때만, 설치 전 `claude plugin validate`.
- 이상하면 `claude --safe-mode`로 열고 `/plugin`에서 문제 모드를 끈다.

## 7. 주장과 확인할 점

| PDF 주장 | 공식 문서 확인 (2026-12-01) |
| --- | --- |
| v2.1.287부터 기본으로 켜짐 | 맞음 (데스크톱 앱 내장 Claude Code는 2.1.286부터) |
| 말로 설명하면 plugin-authoring 스킬로 만들어 줌 | 맞음 |
| 만든 모드는 그 세션에서만, `--plugin-dir`로 다시 켬 | 맞음. 세션 폴더는 `cleanupPeriodDays`가 지나면 삭제 |
| 다른 세션에 메시지 보내기 | 맞음 (모드 권한 목록에 있음). 받는 쪽 설정으로 거절될 수 있다는 부분은 미확인 |
| 요청을 다른 모델로 보내기 | 맞음 ("send one request to a different model") |
| WSL에서 안 됨, `-p`·SDK는 동작만 | 맞음 |
| 테마 색 변경은 데스크톱만 | 공식 문서에서 따로 확인 못 함 |

## 8. 분석 한계

- **2026-12-02 제작됨** (데스크톱 앱 Code 탭, 엔진 2.1.330): `plugins/my-mods/`에 `relay`·`dashboard`·`thrifty` + 프로젝트 전용 `enjoytrip-status`. 4개 모두 `claude plugin validate` 통과·`claude plugin test` 통과(2·2·5·3개). 실제 세션 화면 동작은 아직 미확인.
  - `/dashboard`는 Claude Code 내장 이름이라 등록이 거절된다 → 모드 명령은 **`/dash`**.
  - `relay`는 세션 목록을 `ListAgents` 도구로 가져오고 `$.session.send`로 보낸다. 보내기 전 `$.ui.ask` 확인 창 필수.
  - `thrifty`는 `agent.spawn` 훅으로 서브에이전트 `model`만 haiku로 바꾼다(메인 대화는 안 거침). 세션이 서브에이전트 모델을 강제하면 안 바뀐다.
  - `enjoytrip-status`는 설정 `statusPath`(볼트 `_ai/STATUS.md` 경로)를 PC마다 지정해야 한다. 공개 저장소라 기본값을 비워 둠. 지정: `~/.claude/settings.json`의 `pluginConfigs`.
  - PATH의 `claude`가 2.1.287 미만이면 `plugin test`가 없다. 데스크톱 앱의 `%LOCALAPPDATA%\Claude-Data\*\claude-code\<버전>\*\claude.exe`로 돌린다.
- PDF 7쪽은 유료 스킬팩 광고라 정리하지 않았다.
- PDF 원본: `[Drive]/05_LLM다루기/클로드코드/Claude_Code_Mods_guide.pdf` (2026-12-01 업로드).

## 출처

- Online_Techtree, 「클로드 코드 새 기능 Mods, 3가지 사용법 + 만드는 법」 PDF (사용자 제공)
- 공식: Mods overview https://code.claude.com/docs/en/plugins/mods/overview · 만들기 https://code.claude.com/docs/en/plugins/mods/create · 한국어 https://code.claude.com/docs/ko/plugins/mods/create
- 예제: https://github.com/anthropics/claude-code-playground/tree/main/claude-code/mods
