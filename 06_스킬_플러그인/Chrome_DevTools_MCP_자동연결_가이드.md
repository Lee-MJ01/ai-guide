# Chrome DevTools MCP로 실행 중인 Chrome 연결하기

> 요약: 로그인 상태에서 재현한 화면을 로컬 Codex와 Claude Code로 점검한다. | 언제: 현재 탭의 콘솔 오류나 실패한 API 요청을 살펴볼 때 | 키워드: Chrome, DevTools, autoConnect, Codex, Claude Code, ChatGPT | 관련 스킬: Chrome DevTools MCP | 출처: [창조코딩](https://creative-of-coding.pages.dev/chrome-devtools-mcp-autoconnect) | 갱신: 2026-12-03

## 어떤 환경에서 쓸 수 있나

기본 실행은 MCP 전용 Chrome 프로필을 사용한다. `--autoConnect`를 주면 같은 컴퓨터에서 이미 실행 중인 Chrome에 연결을 요청한다. 개발자가 로그인하고 문제를 재현한 탭에서 이어서 조사할 때 유용하다.

| 환경 | 연결 방법 |
| --- | --- |
| 로컬 Codex CLI | PC에서 MCP 서버를 표준 입출력(stdio)으로 실행한다. Chrome에서 연결을 승인한다. |
| 로컬 Claude Code CLI·Claude 데스크톱의 로컬 Code 탭 | 사용자 범위로 등록한 stdio 서버를 같은 PC의 로컬 세션에서 사용한다. |
| 일반 ChatGPT 웹 | 로컬 실행 명령을 채팅에 붙여서는 연결되지 않는다. 사용자 지정 MCP는 원격 연결을 사용한다. 사내망·개발 PC 연동은 계정에서 지원하는 앱 권한과 Secure MCP Tunnel 등의 별도 구성이 필요하다. |

## Windows에서 등록하고 확인하기

1. `chrome://version`에서 Chrome 144 이상인지 확인한다. PowerShell에서 `node -v`, `npx -v`와 사용할 도구의 버전(`codex --version` 또는 `claude --version`)으로 실행 환경을 확인한다.
2. 작업에 사용할 Chrome에서 `chrome://inspect/#remote-debugging`을 열고 원격 디버깅을 켠다. 에이전트가 로그인된 화면을 읽고 조작할 수 있으므로 개발 작업에 사용할 브라우저에서 허용한다.
3. PowerShell에서 사용하는 도구에 맞는 명령으로 서버를 등록하고 이름과 인자를 확인한다.

**Codex CLI**

```powershell
codex mcp add chrome-devtools -- cmd.exe /d /c npx -y chrome-devtools-mcp@latest --autoConnect
codex mcp get chrome-devtools
```

**Claude Code CLI 및 Claude 데스크톱의 로컬 Code 탭**

```powershell
cmd.exe /d /c "claude.cmd mcp add --scope user --transport stdio chrome-devtools -- cmd.exe /d /c npx -y chrome-devtools-mcp@latest --autoConnect"
claude mcp get chrome-devtools
```

`--scope user`는 현재 Windows 사용자의 모든 로컬 프로젝트에서 서버를 쓸 수 있게 한다. 예시는 npm으로 설치한 Claude Code의 `claude.cmd`를 사용한다. 네이티브 설치본은 명령의 첫 `claude.cmd`를 `claude.exe`로 바꾼다. 새 Claude Code CLI 또는 데스크톱 로컬 Code 세션의 `/mcp`에서 서버를 확인한다.

4. Chrome에 `https://example.com`을 열어 두고 새 로컬 Codex 또는 Claude Code 세션에서 아래처럼 요청한다. Chrome이 디버깅 허용을 물으면 요청을 확인하고 승인한다.

> Chrome DevTools MCP의 list_pages로 내가 열어 둔 example.com 탭을 찾아줘. 그 탭의 제목만 알려줘.

5. 실제 도구 호출 결과에 기존 탭이 있고 제목이 `Example Domain`이면 연결 성공이다. 서버 등록만으로 브라우저 연결까지 확인한 것은 아니다. 새 Chrome이 뜨면 등록 인자에 `--autoConnect`가 있는지, 승인 창이 없으면 버전·원격 디버깅 설정·실행 중인 Chrome 채널이 일치하는지 확인한다. 작업을 마치면 같은 Chrome 설정에서 원격 디버깅을 끈다.

## 개발할 때 요청 예시

> 방금 테스트 환경에서 목록을 새로고침했어. 해당 탭에서 실패한 API 요청의 메서드, 경로, HTTP 상태와 관련 콘솔 오류만 정리해줘. 인증 헤더와 쿠키 값은 제외해줘.

원문에서 이메일 등록 없이 공개한 설명을 요약했다. 위 등록 명령과 검증 예시는 공식 문서에 맞춰 작성했다.

- [Chrome 자동 연결](https://developer.chrome.com/docs/devtools/agents/use-cases/auto-connect)
- [Claude Code MCP 설정](https://code.claude.com/docs/en/mcp)
- [Claude 데스크톱 Code 탭의 MCP 설정](https://code.claude.com/docs/en/desktop)
- [Codex MCP 설정](https://developers.openai.com/codex/mcp/)
- [ChatGPT 사용자 지정 MCP 지원 범위](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt)
