# Craft Anything — AI로 웹·앱·게임을 분석해 새로 만드는 엔진

> 요약: 대상(웹사이트·데스크톱 앱·게임)을 분석 → 코딩 에이전트(Claude Code 등)가 새로 구현 → 원본과 비교 점수 → 다듬기를 자동으로 반복하는 Rust 오픈소스 도구. CLI·MCP 서버로 Claude Code에 붙인다. | 언제: "이 사이트/앱 비슷하게 만들어 줘", 화면 클론·리디자인 실험, 리버스 엔지니어링 도구 조사 | 키워드: craft-anything, 리버스 엔지니어링, 클론, clean room, MCP, Rust, ArtCraft, REA | 관련 스킬: — (외부 도구, 미설치) | 출처: https://github.com/storytold/craft-anything | 갱신: 2026-12-08

## 1. 정보

| 항목 | 내용 |
| --- | --- |
| 저장소 | `storytold/craft-anything` (ArtCraft 팀), 2026-10-31 생성 |
| 언어·라이선스 | 순수 Rust, MIT 또는 Apache-2.0 (듀얼) |
| 형태 | 데스크톱 앱(egui), `craft-anything-cli`, MCP 서버, WebAssembly 뷰어 |
| 엔진 도구 | 약 300개 (각각 CLI 명령이자 MCP 도구) |
| 상태 | 초기 알파, 릴리스 잦음 (v0.5.0 무렵, 2026-12 기준) |
| 형제 프로젝트 | REA(Reverse Engineer Anything) — 조사까지만. Craft Anything은 "만들고 비교"까지 |

## 2. 핵심 요약

**4단계 흐름**
1. **Study(분석):** 웹은 스크린샷·레이아웃·폰트·색상, 프로그램은 파일·동작을 수집. 이 단계는 AI 불필요.
2. **Build(구현):** 코딩 에이전트가 지정(또는 기본) 스택으로 새 프로젝트 생성.
3. **Check(비교):** 웹은 화면 폭 3가지로 닮음 점수, 게임은 자체 테스트 통과 여부.
4. **Ready(완성):** 미리 보고 수정 요청 → 최대 6라운드 다듬기.

**모드**
- **Clean room(기본):** 방문자가 보는 화면만 사용. 로고·사진·텍스트 복사를 피하려는 설정.
- **Deep:** JavaScript·코드·파일까지 읽고, 설치돼 있으면 Ghidra 사용. `--deep` / `--clean-room` 또는 `settings_set deep_mode true`.

**게임:** 엔진 12종 인식. Unreal·Godot는 같은 엔진으로, 나머지는 Unity로 재구현.

**에이전트:** Claude Code가 가장 많이 검증됨. Copilot CLI·OpenCode 등도 지원, Codex 어댑터는 미검증. 좋은 결과엔 유료 Claude 요금제 필요.

## 3. 바로 써먹을 것

설치(공식 README, 2026-11-28 사본 기준 · 소스 빌드는 Rust 1.97+):

```sh
git clone https://github.com/storytold/craft-anything && cd craft-anything
cargo install --path apps/craft-anything-cli   # CLI
cargo run --release -p craft-anything          # 데스크톱 앱 (Linux는 README의 apt 패키지 필요)
craft-anything-cli setup                       # 코딩 에이전트 앱에 연결
craft-anything-cli doctor                      # 설치·에이전트·엔진 점검
craft-anything-cli mcp                         # MCP 서버로 실행
```

자주 쓸 명령:

```sh
craft-anything-cli rebuild https://example.com "Recreate this website"
craft-anything-cli rebuild - "A snake game in Rust" --rounds 1
craft-anything-cli rebuild https://example.com "Make the header blue" --continue-in "<프로젝트 폴더>"
craft-anything-cli rebuild - "Add a contact form" --project-folder "<폴더>" --existing edit
```

- Windows·macOS·Linux·FreeBSD용 설치 파일은 GitHub Releases에 있다.
- **실행 위치:** 자동 모드가 기본이라 빌더가 내 권한으로 움직인다. 처음엔 VM·별도 계정·클라우드 작업 공간에서 돌린다.

### 그룹웨어·사내 시스템에 쓸 수 있나? → 거의 안 됨

| 이유 | 설명 |
| --- | --- |
| 로그인 | README는 "로그인·DRM·안티치트를 우회하지 않는다"고만 하고, 쿠키·세션·사내망 주소 지원은 언급이 없다. 그룹웨어 화면은 대부분 로그인 뒤 |
| 범위 | 웹은 보이는 화면(레이아웃·스타일·동작) 위주. 서버 로직·DB 복원은 설명 없음 → 결재선·권한·메일 같은 핵심 기능은 안 나온다 |
| 권한·보안 | "내 소유이거나 분석 허락받은 소프트웨어"만 대상. 회사 화면을 외부 AI로 보내면 보안 규정 위반 소지 |

**대안:**
1. 불편한 기능 하나(결재 조회, 일정 공유 등)만 골라 직접 설계한다.
2. 민감 정보를 가린 스크린샷 몇 장을 Claude Code에 주고 "이 흐름을 더 편하게 다시 설계해 줘" → 백엔드·DB는 직접 구현.
3. 도구 자체는 공개 데모 페이지나 내가 띄운 로컬 서버로만 실험한다.

## 4. 주장과 확인할 점

- 리뷰 기준 공개 8일 만에 별 약 2.1만·포크 약 4.2천 (2026-11 초 수치, 지금은 다를 수 있음).
- 테스트 923개 통과는 프로젝트 주장이며 리뷰어도 재현하지 않음.
- 상태 문서에 "만들었지만 실제로 돌려 보지 않은" 기능이 있다고 스스로 적음.
- 닮음 점수는 **겉모습**만 측정한다. 동작이 맞는지는 별도로 확인해야 한다.
- Claude 외 빌더에서 빌드 무한 반복·실패 이슈 보고.
- Clean room은 OS 샌드박스가 아니라 정책이다. 법적 책임은 사용자에게 있고, AI 결과물이 원본의 파생 저작물인지는 아직 정리되지 않은 문제다.
- 일부 블로그에 나온 `setup --client claude_code` 옵션은 README에서 확인되지 않음 → `craft-anything-cli setup` 기준으로 쓴다.

## 5. 분석 한계

- README(2026-11-28 사본)와 리뷰·소개 글로 정리했다. **직접 설치·실행하지 않았다.**
- 도구 목록(`docs/tools.md`)과 MCP 도구별 인자는 아직 읽지 않았다.

## 6. 출처

- 저장소: https://github.com/storytold/craft-anything
- 리뷰(andrew.ooo): https://andrew.ooo/posts/craft-anything-review-rust-reverse-engineering-ai-rebuild/
- 소개(PBX Science): https://pbxscience.com/craft-anything-an-open-source-rust-engine-that-lets-ai-study-and-rebuild-software/
- 소개(byteiota): https://byteiota.com/craft-anything-rebuild-any-app-with-ai-agents/
