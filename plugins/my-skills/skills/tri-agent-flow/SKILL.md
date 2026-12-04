---
name: "tri-agent-flow"
description: "무거운 개발 작업(새 기능, 여러 파일 수정, 리팩터링·마이그레이션, 설계 판단이 필요한 일)을 Claude 설계 → Gemini 구현(agy -p) → Codex 검토(codex review/exec) 3단 분업으로 진행할 때 사용. '플로우로 해 줘', '설계·구현·검토 나눠서', '제미나이한테 구현 맡기고 코덱스로 검토', 큰 기능 구현 요청 시."
---

# Tri-Agent Flow · 설계(Claude) → 구현(Gemini) → 검토(Codex)

원칙 세 가지.
1. **역할을 나눈다.** Claude는 설계와 최종 판단, Gemini는 구현, Codex는 검토만 한다.
2. **구현한 모델은 검토하지 않는다.** 대체 배치를 쓸 때도 이 규칙은 지킨다.
3. **대화가 아니라 파일로 넘긴다.** 계획·구현 기록·검토 결과를 저장소 안 md로 남겨 누가 이어받아도 같은 정보를 본다.

세 AI가 각자 자기 구독 한도 안에서 일하므로 한 곳 한도가 바닥나도 작업이 멈추지 않는다(6장 대체 배치).

## 0. 이 플로우를 쓸지 판정

| 무거운 작업 → 플로우 사용 | 가벼운 작업 → Claude 혼자 처리 |
| --- | --- |
| 새 기능·화면·API 추가 | 한 파일 안의 버그 수정, 오타, 이름 변경 |
| 파일 3개 이상 바뀌거나 30분 넘게 걸릴 일 | 설명·질문·코드 읽기 |
| 리팩터링, 라이브러리 교체, DB 마이그레이션 | 설정값 한 줄, 문서 수정 |
| 설계 선택지가 둘 이상인 일 | 알고리즘 문제 풀이(Java) |

- 애매하면 가벼운 쪽으로 처리하고, 끝에 "플로우로 다시 돌릴까요?"를 한 줄 묻는다.
- 사용자가 "플로우로", "나눠서"라고 하면 크기와 상관없이 쓴다. "그냥 네가 해"라고 하면 쓰지 않는다.
- 시작할 때 한 줄로 알린다: "무거운 작업이라 설계(Claude) → 구현(Gemini) → 검토(Codex)로 진행할게요."

## 1. 준비 (매번, 30초)

1. **실행 환경:** 셸이 있는 곳(Claude Code, 또는 기기 셸 `device_bash`가 연결된 세션)에서만 끝까지 돈다. 셸이 없는 일반 채팅이면 2장 설계까지만 하고, PLAN.md와 아래 명령을 사용자에게 넘긴다.
2. **도구 확인:** `agy --version`, `codex --version`. 처음이면 로그인은 사람이 직접 한다(터미널에서 `agy` → Google 로그인, `codex` → ChatGPT 로그인). 없거나 한도 초과면 6장 대체 배치.
3. **체크포인트:** `git status`가 깨끗한지 확인하고, 새 브랜치 `flow/<slug>`를 만든다. 남이 만든 미커밋 변경이 있으면 손대지 말고 사용자에게 묻는다.
4. **모델 확인:** 1.5장 표대로 단계별 모델을 정한다. 처음이면 `agy models`로 쓸 수 있는 Gemini 슬러그를 확인한다.
5. **작업 폴더:** `docs/_ai/tasks/YYYY-MM-DD-<slug>/`. obsidian-project-flow 볼트가 있으면 그 `_ai/` 아래를 쓰고, STATUS.md의 "지금 하는 일"에 이 폴더를 링크한다.

## 1.5 단계별 모델 지정

정하는 순서: **사용자 요청 > 프로젝트 `AGENTS.md`의 `models:` 줄(8장) > 아래 기본값.** 모델 이름은 자주 바뀌므로 스킬에 고정하지 않고, 실제로 쓴 모델과 강도를 BUILD_LOG 맨 위에 적는다.

| 단계 | 지정 방법 | 기본값 |
| --- | --- | --- |
| 설계 (Claude) | Claude Code `/model <이름>` 또는 실행 시 `claude --model <이름>` | 지금 세션 모델. 설계 선택지가 많거나 큰 작업이면 Opus급으로 바꾸자고 한 줄 제안 |
| 구현 (Gemini) | `agy -p ... --model <슬러그>` | `agy models` 목록의 Pro급 최신. 반복·단순 단위(테스트 보일러플레이트, 이름 변경 등)는 Flash급 |
| 검토 (Codex) | `codex exec -m <모델> -c model_reasoning_effort="high"` 또는 프로필 `--profile flow-review` | 최신 기본 코딩 모델 + 추론 강도 `high`. 보안·동시성·데이터 변경이면 `xhigh` |
| 재검토 (5장 3단계) | 위와 같고 강도만 조정 | 강도 `medium` |
| 대체 검토 (Claude 서브에이전트) | 서브에이전트의 `model` 지정 | 설계 모델과 같은 급 |

- `agy`는 모르는 슬러그를 주면 다른 모델로 바꾸지 않고 오류로 끝난다. 실패하면 `agy models`로 다시 확인한다.
- Codex 추론 강도 값: `minimal | low | medium | high | xhigh`. 자주 쓰는 조합은 프로필 파일로 만든다. Codex 0.134 이후는 `~/.codex/flow-review.config.toml`(최상위 키만), 그 전 버전은 `config.toml`의 `[profiles.flow-review]` 표:
  ```toml
  # ~/.codex/flow-review.config.toml
  model = "<검토용 모델>"
  model_reasoning_effort = "high"
  ```
- 사용자가 "이번엔 구현을 Flash로", "검토는 xhigh로"처럼 말하면 그 작업에만 적용하고, "앞으로 계속"이라고 하면 프로젝트 `AGENTS.md`의 `models:` 줄을 고친다.

## 2. 설계 — Claude

코드를 읽고 `PLAN.md`를 쓴다. 이 단계에서 Claude는 코드를 고치지 않는다.

```markdown
# PLAN: <작업 이름>
## 목표            (한두 문장, 사용자 요청 그대로의 의도)
## 범위 / 범위 밖   (고칠 것 / 절대 건드리지 않을 것)
## 설계 결정        (선택지와 고른 이유. 큰 결정은 ADR로)
## 작업 단위        (U1, U2 … 각각: 바꿀 파일, 할 일, 끝났다는 기준)
## 수용 기준        (실행할 테스트·명령, 기대 결과)
## 위험·주의        (호환성, 데이터, 보안, 성능)
```

- 작업 단위는 Gemini에게 한 번에 넘길 수 있는 크기(파일 1~5개)로 자른다.
- 되돌리기 어려운 결정(DB 스키마, 공개 API, 파일 삭제)이나 사용자 의도가 갈리는 지점이 있으면 PLAN을 보여 주고 확인받은 뒤 진행한다. 아니면 바로 3장으로 간다.
- PLAN.md를 커밋한다: `plan: <slug>`.

## 3. 구현 — Gemini (`agy -p`)

작업 단위마다 넘긴다. 프롬프트는 PLAN 경로를 가리키고, 계획 전문을 다시 붙이지 않는다.

```bash
agy models   # 처음 한 번, 쓸 모델 슬러그 확인
agy -p "docs/_ai/tasks/<폴더>/PLAN.md를 읽고 작업 단위 U1만 구현해 줘.
규칙: PLAN의 '범위 밖' 파일은 수정 금지. 계획과 다르게 해야 하면 멈추고 이유를 적어.
끝나면 같은 폴더 BUILD_LOG.md에 'U1: 바꾼 파일 / 한 일 / 실행한 테스트와 결과 / 남은 문제'를 추가해." \
  --model <구현 슬러그> --output-format json --print-timeout 900s
```

- 이어서 시킬 때는 `--continue`(`-c`)로 같은 대화를 잇는다.
- 승인 안 된 도구 작업은 헤드리스에서 막힌다(종료 코드 0, stderr에 안내). 필요한 명령만 Antigravity 설정 `permissions.allow`에 넣는다.
- 단위가 끝날 때마다 Claude가 확인한다: `git diff --stat`이 PLAN 범위 안인지, 수용 기준 테스트가 도는지. 범위를 벗어났으면 되돌리라고 다시 지시한다(Claude가 대신 다시 짜지 않는다. 몇 줄짜리 연결 코드만 예외).
- 단위별로 커밋: `build(U1): <요약>`.

## 4. 검토 — Codex (읽기 전용)

전체 단위가 끝나면 Codex에게 넘긴다. Codex는 고치지 않고 지적만 한다.

```bash
# 방법 A: 기본 브랜치 대비 변경 검토 (옵션 이름은 codex review --help로 확인)
codex review --profile flow-review
# 방법 B: 계획 대비 검토를 직접 지시 (exec는 기본이 read-only 샌드박스)
codex exec -s read-only -m <검토 모델> -c model_reasoning_effort="high" "docs/_ai/tasks/<폴더>/PLAN.md와 BUILD_LOG.md를 읽고, main 대비 이 브랜치의 변경을 검토해 줘.
확인: PLAN 수용 기준 충족 여부, 버그·엣지 케이스, 보안, 범위 밖 변경, 빠진 테스트.
각 지적에 [차단]/[권장]/[사소] 등급, 파일:줄, 근거, 고칠 방향을 적어. 코드는 수정하지 마." > docs/_ai/tasks/<폴더>/REVIEW.md
```

## 5. 반영 — Claude가 판정, Gemini가 수정

1. Claude가 REVIEW.md의 지적마다 **수용/거절**을 정하고 이유를 한 줄씩 적는다(리뷰어 말을 그대로 따르지 않는다).
2. 수용한 [차단]·[권장] 항목만 Gemini에게 `agy -p ... -c`로 넘겨 고치게 한다.
3. Codex에게 수정분만 다시 검토받는다(`codex exec resume --last "수정분만 다시 검토"` 또는 4장 반복).
4. **최대 2라운드.** 2라운드 뒤에도 [차단]이 남으면 멈추고, 남은 쟁점과 선택지를 사용자에게 보여 준다.
5. 마무리: 수용 기준 테스트 전체 실행 → 커밋 `fix(review): …` → obsidian 볼트가 있으면 STATUS·세션 기록 갱신. push와 PR은 사용자가 원할 때만.

## 6. 대체 배치 (도구가 없거나 한도 초과일 때)

| 상황 | 설계 | 구현 | 검토 |
| --- | --- | --- | --- |
| 기본 | Claude | Gemini | Codex |
| Gemini 없음·한도 초과 | Claude | Codex (`codex exec -s workspace-write`) | Gemini (`agy -p`, 수정 금지 지시) 또는 새 Claude 서브에이전트 |
| Codex 없음·한도 초과 | Claude | Gemini | 새 Claude 서브에이전트(구현 과정을 모르는 상태로 PLAN+diff만 받음) |
| 둘 다 없음 | Claude | Claude | 새 Claude 서브에이전트 + duel-chat 가능하면 활용 |
| Claude 한도 임박 | PLAN이 이미 있으면 Codex가 이어서 조율 | Gemini | Codex |

어떤 배치든 **구현한 쪽 ≠ 검토한 쪽**. 배치를 바꾸면 사용자에게 한 줄로 알리고 BUILD_LOG에 적는다.

## 7. 하지 않을 것

- `--dangerously-skip-permissions`, `--sandbox danger-full-access`, `--yolo` 같은 승인·샌드박스 해제 옵션을 쓰지 않는다.
- Antigravity·Codex 로그인 토큰을 다른 프로그램에 넣거나 계정을 공유하지 않는다.
- API 키·비밀번호·`.env` 내용을 프롬프트에 붙이지 않는다.
- 가벼운 작업에 플로우를 억지로 쓰지 않는다(한도와 시간 낭비).
- 사용자 허락 없이 push, PR 머지, 브랜치 삭제를 하지 않는다.

## 8. 프로젝트에 고정하기 (선택)

사용자가 "이 프로젝트는 항상 이 플로우로"라고 하면 루트 `AGENTS.md` 끝에 아래 블록을 추가한다(있으면 손대지 않음). `CLAUDE.md`가 없으면 `@AGENTS.md` 한 줄로 만든다. Codex·Gemini도 AGENTS.md를 읽으므로 셋이 같은 규칙을 본다.

```markdown
<!-- tri-agent-flow -->
## 작업 분업
- 무거운 작업(새 기능, 파일 3개 이상, 리팩터링·마이그레이션)은 설계 Claude → 구현 Gemini → 검토 Codex.
- 작업 기록: docs/_ai/tasks/<날짜-slug>/ PLAN.md · BUILD_LOG.md · REVIEW.md
- 구현자는 PLAN의 '범위 밖'을 건드리지 않는다. 검토자는 코드를 고치지 않는다.
- 구현한 모델은 같은 변경을 검토하지 않는다.
- models: 설계=<Claude 모델> / 구현=<agy 슬러그>(단순 단위=<Flash급 슬러그>) / 검토=<Codex 모델>, effort=high
<!-- /tri-agent-flow -->
```

## 9. 끝나고 보고 (3~5줄)

무엇을 만들었는지 / 배치와 단계별 모델(대체 배치를 썼다면 이유) / 검토 지적 수용·거절 개수 / 남은 문제 / 브랜치·폴더 위치.

## 출처와 한계

- 전체 안내(환경별 사용법·설치·문제 해결): ai-guide `05_LLM다루기/3AI_분업_가이드.md`. Claude가 아닌 AI가 이 스킬을 지휘하면 "Claude" 단계는 `claude -p "<요청>" --model opus`로 넘긴다
- 분업 구조: 프롬왓(@prompt_what) 인스타그램 게시물 슬라이드 6 "설계·구현·검토 분업" (2026-12-04) https://www.instagram.com/p/DghHMGZEc13/
- `agy -p` 사용법·약관: ai-guide `05_LLM다루기/클로드코드/Claude_Code에서_Gemini_호출_Antigravity_CLI.md`
- `codex exec`·`codex review`: OpenAI Codex 문서 Non-interactive mode (2026-12 확인)
- 게시물은 역할 배치와 "한도 분산" 이유만 보여 준다. 판정 기준, 파일 인계 형식, 검토 라운드 제한, 대체 배치는 이 스킬에서 덧붙인 운영 규칙이다.
- CLI 옵션은 자주 바뀐다. 명령이 실패하면 `agy --help`, `codex exec --help`로 먼저 확인한다.
