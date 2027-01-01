# 새 PC 세팅 체크리스트

> 요약: 새 PC에서 이 가이드와 스킬·플러그인을 쓰기까지의 순서. 위에서부터 하면 된다. 개발 프로젝트용 점검은 4장. | 언제: 새 PC, 포맷 후, 실습실 PC, 팀 프로젝트 첫날 | 갱신: 2027-01-01

## 1. 기본 (계정만으로 끝나는 것)

- [ ] Claude 데스크톱 앱 로그인 → 계정 스킬(kr-cover-letter 등)이 자동으로 들어온다
- [ ] (큰 자료가 필요할 때만) Google Drive 데스크톱 설치·로그인 → `G:\내 드라이브\AI_공통_작업_가이드`
  - PDF 분석·freellmapi를 쓸 PC라면 이 폴더를 "오프라인 사용 가능"으로 설정 (온라인 전용 파일은 AI가 못 열 수 있음)
  - 용량이 부족하면 스트리밍 모드로 두고, 필요한 파일만 오프라인으로 지정

## 2. Claude Code를 쓸 PC라면

- [ ] Node.js, Git 설치 → Claude Code 설치·로그인 (`claude --version`으로 확인)
- [ ] 가이드 받기: PowerShell에서 `git clone --depth 1 https://github.com/Lee-MJ01/ai-guide.git "$env:USERPROFILE\ai-guide"` (Drive 폴더 안에 받지 않는다. 명령 프롬프트면 `%USERPROFILE%\ai-guide`)
- [ ] `~/.claude/CLAUDE.md`에 `00_공통기준/AI_연결_설정.md`의 2번 문구 추가
- [ ] 필요한 플러그인만 설치 (`스킬_플러그인_레지스트리.md`의 B·E 표)
  - 개발 작업: ECC (`scripts/install-ecc.cmd` 더블클릭으로 설치+로그)
  - 글 다듬기: korean-skills
  - 영상: hyperframes
  - `my-skills@ai-guide`는 계정 동기화가 되면 설치하지 않는다(중복)
- [ ] `claude plugin list` 결과를 `컴퓨터별_설치현황.md`에 기록하고 push

## 3. 스킬별 추가 준비 (쓸 때만)

| 스킬 | 필요한 것 |
| --- | --- |
| pdf-drive-analyzer | Python + `pip install pymupdf`, Google Drive 폴더 |
| freellmapi | Docker Desktop, Google Drive 폴더 |
| duel-chat | Codex CLI + 로컬 MCP 서버 `duel` 등록 |
| tri-agent-flow, kr-cover-letter-trio | Antigravity CLI(`agy`) + Codex CLI 설치, 각각 사람이 직접 로그인. 설치 명령·프로필은 `05_LLM다루기/3AI_분업_가이드.md` 4장. 자소서는 Google Drive 데스크톱 앱도 필요. 막힌 사이트를 내 크롬으로 열려면 크롬 원격 디버깅 + agy에 chrome-devtools MCP(`--autoConnect`) 등록(같은 가이드 4장) |
| youtube-watch | Claude 데스크톱 앱 (내장 브라우저) |
| basic-memory | Python 3.12+, uv |

## 4. 개발 프로젝트를 할 PC라면

먼저 점검 스크립트로 지금 상태를 본다. 설치, 로그인, 설정 변경, push는 하지 않는다. `주의`는 공지와 팀 기술에 필요한 것만 해결하면 된다.

```powershell
powershell -NoProfile -ExecutionPolicy RemoteSigned -File "$env:USERPROFILE\ai-guide\scripts\check-dev-env.ps1"
```

`-RepoRoot C:\dev`를 붙이면 그 아래 저장소의 커밋 안 한 변경과 안 올린 커밋을, `-GitHost <서버 주소>`를 붙이면 Git 서버 연결을 함께 본다. 저장소 이름이 나오는 결과는 그대로 공유하지 않는다.

- [ ] **JDK:** 공지가 정한 버전을 설치하고, PATH의 `java`와 `JAVA_HOME`이 그 버전인지 본다
- [ ] **Git 이름·이메일:** 팀 저장소에서는 그 Git 서버 계정의 이메일을 `git config --local user.email "<이메일>"`로 넣는다. 다르면 내 커밋으로 연결되지 않을 수 있다
- [ ] **저장소 위치:** `C:\dev`처럼 한글·공백이 없고 Drive·OneDrive 밖인 폴더
- [ ] **줄바꿈:** 팀 저장소에 `.gitattributes`가 있는지 본다. 없으면 첫 회의에서 정한다
- [ ] **DB·Docker (쓰기로 했으면):** Docker Desktop을 켜고 팀이 정한 DB에 접속해 본다
- [ ] **로그인:** Git 서버와, 쓰기로 한 AI CLI(`claude`, `codex`, `agy`)에 사람이 직접 로그인한다. 토큰은 저장소나 문서에 적지 않는다
- [ ] **팀 저장소면 팀 모드:** `02_개발학습/팀프로젝트_운영_가이드.md` 6장의 `git config` 두 줄
- [ ] 첫 실행: README만 보고 빌드, 테스트, 실행까지 해 본다

## 5. 주의

- 플러그인을 많이 켜 두면 매 대화마다 스킬 설명이 컨텍스트에 실려 토큰이 늘어난다. 안 쓰는 플러그인은 `/plugin`에서 끈다.
- 공용 PC(실습실 등)에서는 작업 후 Claude·Drive·GitHub 로그아웃. `[Drive]/05_LLM다루기/FreeLLMAPI-Sync`에 비밀키가 있다.
