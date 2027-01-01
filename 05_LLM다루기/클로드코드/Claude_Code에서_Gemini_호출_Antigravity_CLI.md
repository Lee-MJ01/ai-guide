# Claude Code에서 Gemini에게 일 맡기기 · Antigravity CLI(`agy -p`)

> 요약: 구글 Antigravity 약관이 다른 에이전트에서 Antigravity CLI를 도구·서브에이전트로 부르는 것을 허용하므로, Claude Code가 `agy -p`(헤드리스)로 Gemini에게 구현 등 일부 작업을 위임하는 방법. 설치·로그인·금지 사항·오류 대처. | 언제: Claude 사용량을 아끼거나 두 번째 모델 의견이 필요할 때, Claude 설계 → Gemini 구현 → Codex 검토 분업 | 키워드: Antigravity, agy, Gemini, 헤드리스, 서브에이전트, 멀티 모델 | 관련 스킬: tri-agent-flow(3단 분업), duel-chat(Claude vs Codex), freellmapi | 출처: https://free.promptwhatstudio.com/claude-gemini-agy | 갱신: 2026-12-04

## 정보

- **작성:** 프롬왓(promptwhatstudio) 무료 자료 페이지, 기준일 2026-12-03. 판매 상품은 없고 문의·SNS 유도만 있음
- **분석 방식:** 페이지 본문 수집 + Antigravity 공식 약관·헤드리스 문서 교차 확인(2026-12-04)

## 핵심 요약

- Antigravity 약관은 수정하지 않은 공식 하네스를 다른 프로그램에서 도구나 서브에이전트로 호출하는 것, 헤드리스 CLI 사용을 허용한다.
- 금지: OAuth 토큰 등 인증 정보를 공식 런타임 밖에서 쓰는 것, 런타임을 고쳐 외부 에이전트용 모델 프록시로 쓰는 것, 개인 권한을 여러 명이 나눠 쓰거나 되파는 것.
- 위반 시 정지는 Antigravity에만 적용되고 구글 계정 전체에는 영향이 없다고 약관에 적혀 있다. 재활성화 이의 제기 경로가 있다.
- 그래서 Claude Code 채팅에서 "제미나이한테 맡겨 줘"라고 하면 Claude가 셸에서 `agy -p "<작업>"`을 실행하고 결과를 받아 이어서 정리하는 구조가 된다.

## 바로 써먹을 것

**1. 설치 (공식 설치 스크립트)**

```bash
# macOS / Linux
curl -fsSL https://antigravity.google/cli/install.sh | bash
# Windows PowerShell
irm https://antigravity.google/cli/install.ps1 | iex

agy --version
```

**2. 첫 로그인은 사람이 직접:** 터미널에서 `agy` 실행 → Google OAuth 선택. 헤드리스 모드는 이때 저장된 자격 증명을 쓴다. 개인 무료·Pro·Ultra 모두 된다고 자료는 설명한다.

**3. Claude Code에서 위임** (팀 프로젝트라면 공지와 팀 합의에서 외부 AI에 코드를 보내도 되는지 먼저 확인한다)
- 말로: "이 함수 구현은 제미나이한테 agy로 맡기고, 결과 받아서 검토해 줘"
- Claude가 실행할 명령 예:

```bash
agy models                                   # 쓸 수 있는 모델 슬러그 확인
agy -p "src/foo.ts에 X 기능 구현" --model <슬러그> --output-format json --print-timeout 600s
```

- `--output-format json`이면 `status`·`response`·`error`·`denied_actions` 필드가 나온다. **`status`가 `SUCCESS`이고 종료 코드가 0이어도 `denied_actions`가 있으면 일을 못 했을 수 있다**(2027-01-01, agy 1.6.7 시험). 바뀐 파일을 `git status --short`와 `git diff HEAD`로 직접 확인한다. `stream-json`은 진행 상황을 실시간으로 받는다.
- 이어서 지시: `--continue`(`-c`) 또는 `--conversation <ID>`.
- 헤드리스에는 확인 창이 없어 승인 안 된 도구 작업은 막힌다(종료 코드는 0, stderr에 안내). 필요한 명령만 설정 파일 `permissions.allow`에 넣는다. `--dangerously-skip-permissions`는 쓰지 않는다.

**4. 분업 예시 (선택):** Claude 설계 → Gemini 구현 → Codex 검토. 같은 작성자의 인스타 게시물(https://www.instagram.com/p/DghHMGZEc13/) 슬라이드 6이 이 구조를 "세 AI가 각자 구독 한도 안에서 일해 한 곳이 바닥나도 이어 간다"는 이유로 소개한다. 판정 기준·파일 인계·검토 라운드·대체 배치까지 정리한 절차는 **tri-agent-flow 스킬**(`plugins/my-skills/skills/tri-agent-flow/SKILL.md`), 전체 안내는 `05_LLM다루기/3AI_분업_가이드.md`. Codex는 따로 설치·로그인 필요. 둘의 토론형 검증은 duel-chat 스킬 참고.

**오류 대처**

| 증상 | 원인·조치 |
| --- | --- |
| `authentication required` | 아직 로그인 안 함. 터미널에서 `agy` 한 번 실행 |
| `agy`를 찾을 수 없음 | 설치 경로 `~/.local/bin`이 PATH에 없음. 전체 경로로 실행하거나 Claude 앱 재시작 |
| 알 수 없는 모델 지정 | 다른 모델로 대체되지 않고 오류 종료. `agy models`로 슬러그 재확인 |

**하지 않을 것**
- Antigravity 로그인 토큰을 다른 프로그램(FreeLLMAPI 등)에 넣지 않는다. 다른 도구에 Gemini를 직접 붙이려면 Gemini API 키를 쓴다.
- 계정을 팀원과 공유하지 않는다.

## 주장과 확인할 점

| 주장 | 확인 결과 |
| --- | --- |
| 다른 하네스에서 도구·서브에이전트로 호출 허용 | 공식 약관과 일치 |
| 토큰 추출·프록시·공유 금지 | 약관 6조와 일치(약관 표현은 "권한(entitlement) 공유") |
| 정지는 Antigravity만, 구글 계정 무관 | 약관에 명시 |
| 정지 해제 절차 있음 | 약관은 이의 제기 경로가 있다고만 함. 구체 절차 미확인 |
| 무료 요금제도 가능 | 자료 주장. 무료 한도·모델 범위는 미확인 |
| 헤드리스 문서가 다른 AI 에이전트 호출을 따로 다룬다 | 아니다. 문서는 스크립트·CI·프로그램 호출 기준으로 설명. 허용 근거는 약관 쪽 |

## 분석 한계

- 실제로 `agy`를 설치·실행해 보지 않았다. 옵션은 2026-12-04 공식 문서 기준이며 CLI 업데이트로 바뀔 수 있다.
- 약관은 바뀔 수 있으므로 쓰기 전 https://antigravity.google/terms 를 다시 확인한다.

## 출처

- 자료: https://free.promptwhatstudio.com/claude-gemini-agy
- 약관: https://antigravity.google/terms
- 헤드리스 문서: https://antigravity.google/docs/cli/headless
- 설치: https://antigravity.google/docs/install
