# Codex·Claude Code 세션 포크와 병렬 작업 가이드

> 요약: 한 대화에서 정한 맥락을 바탕으로 대안을 포크하고, 독립적인 작업은 병렬로 맡겨 한 곳에서 검증하는 방법. | 언제: 같은 대화로 여러 대안을 시험하거나 서브에이전트에 독립 업무를 나눌 때 | 키워드: Codex, Claude Code, 세션 포크, 서브에이전트, Agent Teams, worktree | 관련 스킬: youtube-watch, ai-guide-intake | 출처: https://www.instagram.com/reel/DgchBPlxldt/ | 갱신: 2026-12-03

## 릴 정보와 핵심 요약

- 김부새·검수지표(@pd_inspection), 2026-12-02 게시, 약 33초.
- [00:05–00:08] 영상에선 Claude Code의 상위 세션 아래에 포맷, 검수·업로드, 편집, 대본 작업이 보인다.
- [00:15–00:18] 작성자는 현재 대화를 포크한 뒤, 메인 채팅에서 기존 맥락을 활용해 역할별 작업을 지시하는 예를 보여 준다.
- [00:20–00:23] 각 작업은 별도 세션에서 진행하고, 메인 채팅이 결과를 모으는 방식이라고 설명한다.

## 목적에 맞는 기능 고르기

| 목적 | Codex | Claude Code |
| --- | --- | --- |
| 같은 대화에서 다른 접근을 시도하고 별도 채팅으로 이어가기 | `/fork`가 제공되는 앱·CLI에서 현재 채팅을 복사. CLI에서 저장된 채팅은 `codex fork <SESSION_ID>`. 로컬 Git 파일도 격리하려면 `codex fork <SESSION_ID> --worktree` | 영상의 Desktop Code 세션 메뉴에서 **포크**. CLI에서 저장된 세션은 `claude --resume <SESSION_ID> --fork-session`. agent view가 켜진 CLI에서 현재 대화의 별도 백그라운드 세션을 만들 때는 `/fork [지시]` |
| 독립 과제를 동시에 맡기고 메인 채팅에서 보고 받기 | 프롬프트에서 서브에이전트 병렬 실행과 완료 대기를 명시 | 일반 서브에이전트 병렬 위임을 요청. 현재 대화 맥락 전체를 물려줄 과제는 지원되는 CLI에서 `/subtask <작업>` |
| 작업자끼리 직접 소통하고 공유 작업 목록으로 조율하기 | 메인 Codex가 서브에이전트의 과제와 후속 지시를 조율 | 실험 기능 Agent Teams. 대화 이력은 메인에 있으므로 팀원에게 필요한 맥락을 과제와 함께 전달 |

## 공통 진행 순서

1. 메인 채팅에 목표, 기준 자료, 제약, 완료 조건을 적는다. 대안을 따로 이어갈 목적이면 이 시점에 포크한다.
2. 병렬 위임이 요청됐으면 독립적인 과제만 필요한 수만큼 나눈다. 각 작업에 담당 범위와 보고 형식을 붙인다. 앞 작업의 결과를 써야 하는 과제는 그 결과가 나온 뒤 시작한다.
3. 조사·검토부터 읽기 전용으로 맡긴다. 둘 이상이 파일을 수정할 때는 담당 파일 범위를 겹치지 않게 배정하거나 별도 Git worktree를 쓴다. 대화 포크와 파일 격리는 별개이므로 수정 전에 각 세션의 작업 디렉터리와 기준 커밋을 확인한다.
4. 메인 채팅이 완료 결과를 모아 중복과 충돌을 검토하고, 파일·문서 근거와 변경 사항을 직접 확인한다. 변경이 있다면 통합한 상태에서 필요한 검증을 한 번 더 실행한다.
5. 위임 기능이 없는 환경에서는 같은 기준으로 순차 실행한다.

### Codex·Claude Code 공통 요청 예시

```text
현재 저장소의 변경분을 서브에이전트 두 명에게 병렬로 검토시켜 줘.
한 명은 요구사항과 동작이 일치하는지, 한 명은 빠진 테스트와 회귀 가능성을 살펴봐 줘.
파일은 읽기 전용으로 보고, 발견 사항마다 파일 경로·줄 번호와 이유를 알려줘.
두 결과가 돌아오면 메인 채팅에서 근거를 다시 확인하고 우선순위대로 정리해 줘.
```

### Claude Code에서 Agent Teams가 필요한 경우

팀원 간 직접 조율이 필요할 때 터미널의 해당 대화형 세션에서 `CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1`을 적용한다. macOS·Linux·WSL에서는 다음과 같이 실행한다.

```sh
CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 claude
```

Windows의 PowerShell 또는 명령 프롬프트에서는 새 `cmd` 프로세스에서 실행한다.

```bat
cmd /d /c "set CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1&& claude"
```

Agent Teams는 일반 서브에이전트 위임 동작에도 영향을 줄 수 있다. 위 공통 요청 예시는 기본 서브에이전트 기능으로 실행할 수 있다.

## 주장과 확인할 점

- 영상의 네 작업은 제작 사례다. 공식 문서는 세션 포크를 대화 복사, 병렬 위임을 작업자 실행으로 설명한다. 공통 요청으로 여러 작업을 시작하려면 각 역할을 프롬프트에 적는다.
- Claude Code CLI의 `/fork` 동작은 agent view 설정에 따라 달라진다. agent view가 꺼져 있으면 `/fork`가 포크된 서브에이전트를 시작한다. Claude Code Agent Teams 팀원은 프로젝트 지침과 담당 과제를 받으며, 메인 대화 이력이 필요한 경우 해당 맥락을 별도로 넘긴다.

## 분석 한계

- 게시물 캡션과 0.3–32.4초의 프레임 14장(약 2.5초 간격), 화면 자막을 사용했다. 음성은 별도 전사하지 않았다. 영상 속 네 작업의 호출 방식과 실제 완료 여부는 화면만으로 확인하기 어렵다.
- 기능과 명령은 아래 공식 문서에서 확인했다. 사용자 PC의 Claude Code에서 실제 실행 여부는 설치 버전에 따라 확인이 필요하다.

## 출처

- [Instagram 릴 · @pd_inspection](https://www.instagram.com/reel/DgchBPlxldt/)
- [Claude Code 명령 안내](https://code.claude.com/docs/en/commands), [CLI 참조](https://code.claude.com/docs/en/cli-reference), [서브에이전트](https://code.claude.com/docs/en/sub-agents), [Agent Teams](https://code.claude.com/docs/en/agent-teams)
- [Codex 서브에이전트](https://learn.chatgpt.com/docs/agent-configuration/subagents), [Codex 명령](https://learn.chatgpt.com/docs/developer-commands?surface=cli), [Git worktree](https://learn.chatgpt.com/docs/environments/git-worktrees)
