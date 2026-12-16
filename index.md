# AI 공통 작업 가이드 · 루트 인덱스

> 요약: 모든 AI 작업의 출발점. 요청을 보고 아래 표에서 폴더를 고른 뒤, 그 폴더의 `index.md`만 열어 문서를 찾는다. | 갱신: 2026-12-16

- **원본(글):** GitHub `Lee-MJ01/ai-guide` (로컬 클론 `~/ai-guide`)
- **자료 보관소(큰 파일·비밀):** Google Drive `내 드라이브/AI_공통_작업_가이드/` — 문서에서는 `[Drive]/경로`로 표기
- **고치기 전에:** `00_공통기준/저장소_운영_규칙.md` (pull → 수정 → 인덱스 갱신 → 커밋 → 바로 push)

## 0. AI 탐색 규칙 (항상 지킨다)

1. **읽는 순서:** 이 파일 → 고른 폴더의 `index.md` → 문서 1~2개. 폴더 전체를 훑거나 문서를 여러 개 한꺼번에 열지 않는다.
2. **요약 줄 먼저:** 모든 문서는 맨 위 `> 요약:` 줄에 목적·언제·키워드가 있다. 그 줄로 맞는 문서인지 판단하고, 맞을 때만 끝까지 읽는다.
3. **스킬·플러그인 우선:** 작업에 맞는 스킬이나 플러그인이 있는지 `06_스킬_플러그인/index.md`에서 확인한다.
   - 지금 PC에 있으면 바로 쓴다. (Claude 앱: 사용 가능한 스킬 목록 / Claude Code: `claude plugin list`, `claude mcp list`)
   - **Claude가 아닌 AI(Codex·Gemini·Cursor 등):** 스킬 이름이 나오면 `plugins/my-skills/skills/<이름>/SKILL.md`를 끝까지 읽고 그대로 따른다. 여러 AI 분업 스킬은 `05_LLM다루기/3AI_분업_가이드.md` 3장.
   - 없으면 설치 명령을 사용자에게 보여 주고 승인을 받은 뒤 설치한다. 설치 후 `06_스킬_플러그인/컴퓨터별_설치현황.md`에 기록하고 push한다.
4. **열지 않는 파일:**
   - `[Drive]` 아래의 `.md` → 옛 안내문이다. GitHub 쪽 같은 경로를 본다.
   - 예외: `[Drive]/_개인/사용자_배경.md` (비공개 사용자 배경)와 `[Drive]/_개인/취업/` · Drive `자기소개서_AI_사전지식/` (자소서·기업분석·면접·협업용 비공개 자료, `00_INDEX.md`부터). 자소서·면접·기업분석·공고 선별·협업/채용 에티켓 질문일 때만 연다.
   - `[Drive]/_pdf_cache/*/full.md` 통째로 읽기 금지 → `notes.md`·`index.md`를 보고 `pages/pNNN.md`만 연다 (`tools/index.md`).
   - `[Drive]/05_LLM다루기/FreeLLMAPI-Sync/*.json` → 비밀키. freellmapi 작업일 때만, 값을 답변·문서에 옮기지 않는다.
   - `.pdf` 원본 → 먼저 `pdf-drive-analyzer` 스킬로 캐시를 만든 뒤 캐시를 읽는다.
   - `.gdoc` → 구글 문서 바로가기라 파일 안에 내용이 없다. 필요하면 Google Docs 커넥터로 연다.
5. **공통 원칙:** 답변 방식과 사실 검증 기준은 `00_공통기준/AI_작업_공통원칙.md`.
6. **새 자료 추가:** `00_공통기준/새_자료_정리_규칙.md` + `저장소_운영_규칙.md`.
7. **간단한 질문에는 가이드를 열지 않는다.** 반복 작업·스킬이 필요한 요청일 때만 쓴다.

## 1. 요청별 빠른 길

| 이런 요청이면 | 먼저 볼 곳 | 쓸 스킬·플러그인 |
| --- | --- | --- |
| 이력서·자소서 검토(1절), 실전 모의면접(2절), RPA·에이전트 설계(3절), 서비스 보안·배포 점검(4절), 외부 스킬·MCP 설치 전(5절) | [작업별 검증](00_공통기준/작업별_검증_가이드.md) 중 해당 절만 기존 분야 가이드와 함께 적용 | 기존 분야별 스킬 유지 |
| 공고 선별 → 기업분석 → 자소서 키워드·개조식 한 번에, 자소서 폴더 상태 정리 | `01_취업준비/지원_파이프라인_가이드.md` | kr-job-pipeline (3AI 분업은 kr-cover-letter-trio) |
| 채용공고 고르기, 기업·직무 분석 | `01_취업준비/index.md` | kr-company-research |
| 자소서 개조식 정리·첨삭, AI 티 지우기 | `01_취업준비/index.md` (구성 단위 AI 티는 `06_스킬_플러그인/휴먼스코프_scope_AI티_구성_스킬.md`) | kr-cover-letter, korean-skills(humanizer), scope(미설치) |
| 면접 준비 (직무·PT·AI·인성면접, 자기소개, 상황대처) | `01_취업준비/면접준비_가이드.md` (비공개 특강 정리본은 Drive `자기소개서_AI_사전지식/00_INDEX.md`의 `직무면접`·`인성면접`) | kr-company-research |
| 개발자 협업·커뮤니케이션·보고·갈등·AI 협업·채용전형 에티켓 | `01_취업준비/index.md` → Drive `자기소개서_AI_사전지식/01_개발자를_위한_커뮤니케이션_스킬.md` | — |
| Java 알고리즘 코드 리뷰 | `02_개발학습/Java_알고리즘_코드리뷰_가이드.md` | — |
| 프로젝트 코드 분석, Claude Code 개발 세팅 | `02_개발학습/index.md` | ECC |
| 큰 프로젝트를 여러 세션·여러 AI로 이어가기, 팀 문서 체계(Obsidian) | `02_개발학습/Obsidian_개발팀_프로젝트_가이드.md` | obsidian-project-flow |
| 조회수 기능 설계·구현 (중복·봇 제외, 인기순) | `02_개발학습/조회수_집계_설계_가이드.md` | — |
| 유튜브·릴스 분석, 강의를 스킬로 | `03_조사계획/index.md` | youtube-watch |
| PDF 분석·요약 | `tools/index.md` | pdf-drive-analyzer |
| AI 뉴스 요약, 여행 일정 | `03_조사계획/index.md` | — |
| 사진 편집, 영상 제작 | `04_콘텐츠제작/index.md` | hyperframes(설치된 PC만) |
| LLM 도구·에이전트·Claude Code 활용법 | `05_LLM다루기/index.md` | freellmapi, duel-chat |
| 대화 포크, 서브에이전트 병렬 작업·결과 취합 | [05_LLM다루기/index.md](05_LLM다루기/index.md)의 세션 포크와 병렬 작업 가이드 | Codex·Claude Code 내장 기능 |
| AI 바꿔도 작업 기억 이어가기 (개인 대화 기억) | `05_LLM다루기/Basic-Memory_AI공용노트_MCP.md` | basic-memory MCP |
| Claude Code 모드(Mods) 만들기·켜기: 패널, `/명령어`, 세션끼리 넘기기, 쉬운 요청 haiku로 | `05_LLM다루기/클로드코드/Claude_Code_Mods_가이드.md` | plugin-authoring(Claude Code 내장) |
| 스킬·플러그인 찾기, 새 PC 세팅 | `06_스킬_플러그인/index.md` | find-skills(미설치) |
| 무거운 개발 작업을 설계(Claude)·구현(Gemini)·검토(Codex)로 나눠 진행 | `05_LLM다루기/3AI_분업_가이드.md` | tri-agent-flow |
| 자소서를 기업분석(Gemini)·작성(Claude)·검토(Codex)로 나눠 진행 | `05_LLM다루기/3AI_분업_가이드.md` | kr-cover-letter-trio |
| Claude Code에서 Gemini에게 작업 맡기기 | `05_LLM다루기/클로드코드/Claude_Code에서_Gemini_호출_Antigravity_CLI.md` | Antigravity CLI(`agy -p`) |
| 앱 화면(MVP)을 Figma 디자인 시스템으로 | `07_디자인/index.md` | Figma 커넥터 |
| 영상·링크·PDF를 가이드에 정리해 넣기 | `00_공통기준/새_자료_정리_규칙.md` | ai-guide-intake |
| 이 가이드 자체를 고치기·정리하기 | `00_공통기준/저장소_운영_규칙.md` | — |

## 2. 폴더 목차

| 경로 | 담는 것 |
| --- | --- |
| `00_공통기준/` | 공통 원칙, 저장소 운영 규칙, 새 자료 정리 규칙, AI 연결 설정 문구 |
| `01_취업준비/` | 공고 선별, 기업·직무 분석, 자소서, 면접 |
| `02_개발학습/` | Java 코드 리뷰, 프로젝트 분석, Claude Code 개발 세팅(ECC), Obsidian 팀 문서·AI 인수인계 |
| `03_조사계획/` | 뉴스 요약, 여행 일정, 영상 분석 구조 |
| `04_콘텐츠제작/` | 사진·영상 등 결과물 제작 |
| `05_LLM다루기/` | LLM 도구, 에이전트, 원격제어, 기억(MCP), FreeLLMAPI·Claude Code 자료 목록 |
| `06_스킬_플러그인/` | 스킬·플러그인 레지스트리, 컴퓨터별 설치 현황, 새 PC 세팅 |
| `07_디자인/` | UI/UX, Figma 디자인 시스템 |
| `plugins/my-skills/` | 내가 만든 스킬 11종 원문 (Claude Code 마켓플레이스 형식) |
| `scripts/` | 설치 스크립트 (`install-ecc.cmd`) |
| `tools/index.md` | Drive에 있는 스킬 실행용 도구(`pdf_ingest.py`, `_pdf_cache`) 사용법 |
| `_정리대기.md` | 접근 못 한 링크, md로 안 바꾼 Drive PDF 목록. 사용자가 "정리 대기 처리해 줘"라고 할 때만 연다 |
