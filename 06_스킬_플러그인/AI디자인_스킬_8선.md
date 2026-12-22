# AI 디자인 스킬 8선 · 화면에서 AI 티 지우기와 다듬기

> 요약: Unslop·Taste Skill·Impeccable 등 화면 디자인 스킬 8개의 역할 차이, 상황별 선택, 공식 README로 확인한 설치 명령. | 언제: 만든 화면이 AI가 만든 것처럼 보일 때, 새 랜딩 페이지 제작, UI 코드 점검, 애니메이션 다듬기 | 키워드: 디자인 스킬, UI, AI 티, unslop, taste-skill, impeccable, 애니메이션, 접근성 | 관련 스킬: ecc:make-interfaces-feel-better, ecc:frontend-design-direction | 출처: https://app.notion.com/p/AI-8-1ecaac5810c44e69bdae0ed58b19145b | 갱신: 2026-12-22

## 자료 정보

- **글:** "AI 디자인 스킬 티어리스트 8종" · 작성 투쏠 · 2026-12-07 공식 문서 기준이라고 표기
- S~C 티어는 글쓴이가 릴스에서 매긴 **개인 평가**다. 아래 상황별 선택은 README를 읽고 따로 정리한 AI 의견이다.
- **확인 방식:** 공개 노션을 내장 브라우저로 읽고 8개 공식 README와 대조(2026-12-22). Impeccable만 desktop-ntuj7e4에 설치했고(4.13.16), 나머지는 설치하지 않았다.

## 상황별 선택

| 상황 | 쓸 것 | 이유 |
| --- | --- | --- |
| 이미 만든 화면이 AI 티가 난다 | **Unslop** | 문제 목록과 방향을 먼저 제안한 뒤 여백·색·글꼴 순으로 고침 |
| 방향은 유지하고 더 과감하게·차분하게, 출시 전 점검 | **Impeccable** | 명령이 잘게 나뉘고, AI 없이 도는 규칙 검사기가 있어 CI에도 넣을 수 있음 |
| 새 랜딩 페이지·포트폴리오를 처음부터 | **Taste Skill** | 배치·문구를 정하고 브라우저로 결과를 확인 |
| 버튼·모서리·클릭 영역 같은 작은 디테일 | **ecc:make-interfaces-feel-better** | ECC가 깔린 PC에는 같은 이름의 스킬이 이미 있다. 원본을 또 깔지 않는다 |
| 접근성·폼·포커스 등 코드 규칙 점검 | **Vercel Web Design Guidelines** | 100개 이상 규칙으로 파일을 검토. MJLee PC에는 설치 기록이 있다 |
| 애니메이션 속도·곡선 점검 | **Emil Kowalski 스킬** | `review-animations` 등 동작 전용 |
| 스타일·색·글꼴 조합 제안이 필요 | UI UX Pro Max | 서비스 종류에 맞춘 조합 제안 |
| 실제 앱 화면을 참고 자료로 | Uizze | 스킬은 무료, 레퍼런스에 직접 접속하는 MCP는 유료(글 기준) |

**고르는 원칙:** Unslop·Impeccable·Taste Skill은 역할이 겹치므로 **하나만** 깐다. 기존 화면 개선이 주목적이면 Impeccable이나 Unslop부터 시험한다.

## 티어와 설치 명령

| 티어(글쓴이) | 이름 · 저장소 | 설치 | 첫 명령 |
| --- | --- | --- | --- |
| S | Unslop · `heydamir/unslop` | 터미널: `claude plugin marketplace add heydamir/unslop` → `claude plugin install unslop@heydamir` | `/unslop this dashboard` |
| S | Taste Skill · `Leonxlnx/taste-skill` | `/plugin marketplace add Leonxlnx/taste-skill` → `/plugin install taste-skill@taste-skill` 또는 `npx skills add Leonxlnx/taste-skill --skill design-taste-frontend` | 만들 페이지 설명과 자료를 주고 요청 |
| A | Impeccable · `pbakaus/impeccable` | 전역, 훅 없이: `npx impeccable install --providers=claude --scope=global --no-hooks --yes` (프로젝트별 설치는 그 폴더에서 `npx impeccable install`) | `/impeccable init` → `/impeccable critique <대상>` |
| A | Make Interfaces Feel Better · `jakubkrehel/make-interfaces-feel-better` | `npx skills add jakubkrehel/make-interfaces-feel-better` | "이 화면 빠르게 점검해 줘" |
| B | Web Design Guidelines · `vercel-labs/agent-skills` | `npx skills add vercel-labs/agent-skills --skill web-design-guidelines` | 검토할 파일 경로 지정 |
| B | Emil Kowalski · `emilkowalski/skills` | `/plugin marketplace add emilkowalski/skills` → `/plugin install emil@emilkowalski` | `/emil:review-animations` |
| C | UI UX Pro Max · `nextlevelbuilder/ui-ux-pro-max-skill` | `/plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill` → `/plugin install ui-ux-pro-max@ui-ux-pro-max-skill` | 서비스 종류를 알려 주고 스타일 요청 |
| C | Uizze · `uizze/uizze` | `npx skills@latest add uizze/uizze` | 설치 때 스킬 선택 |

## 바로 써먹을 것

1. **한 구역씩 맡긴다.** Impeccable README도 페이지 전체보다 좁은 대상이 결과가 낫다고 안내한다. 예: `/impeccable critique 가격 카드`
2. **진단을 먼저 받는다.** "고치기 전에 AI 티가 나는 곳과 수정 방향부터 보여 줘"라고 하면 스킬 없이도 같은 흐름을 쓸 수 있다.
3. **설치 없이 검사만:** `npx impeccable detect src/`, 화면까지 보려면 `npx impeccable detect http://localhost:5173`
4. **최종 점검은 따로.** 꾸미는 스킬과 별개로 접근성·폼·포커스를 Web Design Guidelines로 확인한다.
5. Figma 디자인 시스템으로 옮기는 단계는 `07_디자인/MVP화면_디자인시스템_전환_가이드.md`로 이어 간다.

## 주장과 확인할 점

- 8개 저장소 모두 존재하고 최근(2026-12-11~22) 갱신됐다. 글의 기능 설명은 README와 대체로 맞는다.
- Taste Skill의 검사 스크립트는 Node 22 이상과 Chrome·Edge·Chromium이 필요하다. 검사하는 페이지의 스크립트가 실행되므로 믿을 수 있는 로컬 프로젝트에만 쓴다.
- Impeccable의 자동 검사 훅은 UI 파일을 고칠 때마다 모델 승인과 별개로 실행된다. README는 켜기를 권하지만 이 PC에는 빼고 설치했다. 보라색 그라데이션 제목을 넣은 시험용 HTML에서 `detect`가 문제 5건을 찾는 것까지 확인했고, `/impeccable` 명령은 아직 써 보지 않았다.
- Impeccable은 새 디자인을 시작할 때 외부 사이트에서 시안 목록을 가져오고, 통계 전송이 켜져 있으면 선택 기록을 익명으로 보낸다.
- Unslop의 이미지 생성은 유료 서비스를 쓸 수 있으며, 실행 전 매번 확인한다고 적혀 있다. 라이선스는 CC BY 4.0(출처 표시).
- ECC에 든 make-interfaces-feel-better는 커뮤니티 PR에서 가져왔다고 적혀 있어 원본 최신판과 내용이 다를 수 있다.

## 분석 한계

- 티어를 매긴 릴스 영상은 링크가 없어 보지 못했다. 티어의 근거는 확인할 수 없다.
- 같은 화면으로 8개를 비교 시험하지 않았다.

## 출처

- https://app.notion.com/p/AI-8-1ecaac5810c44e69bdae0ed58b19145b
- 위 표의 GitHub 저장소 README, https://impeccable.style/
