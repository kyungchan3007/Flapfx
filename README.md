<div align="center">

# 💱 Flapfx

**공공 데이터로 환율, 여행 물가, 직구 세금을 한눈에 보여 주는 웹서비스**

[🌐 flapfx.com](https://flapfx.com) · [🎨 Figma](https://www.figma.com/design/ssKUqcVolukUjz3paXjxg2/Flapfx?node-id=43-6&p=f)

![next](https://img.shields.io/badge/Next.js_16-000000?logo=next.js&logoColor=white)
![hono](https://img.shields.io/badge/Hono-E36002?logo=hono&logoColor=white)
![cloudflare](https://img.shields.io/badge/Cloudflare_Workers_D1-F38020?logo=cloudflare&logoColor=white)
![agents](https://img.shields.io/badge/Claude_Code_Codex-8A2BE2)

</div>

| 기간 | 형태 | 역할 |
| --- | --- | --- |
| 2026.10 ~ 운영 중 | 개인 프로젝트 | 기획, 설계, 검증 (구현과 운영은 AI 코딩 에이전트) |

---

## 1. 프로젝트 소개

한국수출입은행, 관세청, 통계청, 한국은행, 세계은행의 공개 데이터를 모아 여행이나 직구 전에 필요한 숫자를 한 화면에 보여 줍니다.

개발 방식도 이 프로젝트의 주제입니다. 구현, 테스트, 배포, 운영 점검은 AI 코딩 에이전트(Claude Code, Codex)가 맡고, 저는 기획과 설계, 검증을 맡았습니다. 에이전트 다섯 자리(lead, builder, test, geo, data)를 OpenRig로 한 팀으로 운영했습니다.

## 2. 주요 기능

| 홈 | 통화별 환율 |
| --- | --- |
| <img src="docs/images/screens/home.gif" alt="홈"> | <img src="docs/images/screens/currency.gif" alt="통화"> |
| 목적지를 입력하는 첫 화면 | 1년 최저·최고 환율과 실제 환전 금액 |

| 직구 계산 | 여행 타이밍 |
| --- | --- |
| <img src="docs/images/screens/calc.gif" alt="직구 계산"> | <img src="docs/images/screens/flights.gif" alt="여행 타이밍"> |
| 면세 한도, 관세, 부가세 예상 | 항공료 지수로 보는 가장 저렴한 달 |

| 여행 하루 예산 | 나라별 물가 노선 |
| --- | --- |
| <img src="docs/images/screens/prices-budget.gif" alt="여행 하루 예산"> | <img src="docs/images/screens/prices-route.gif" alt="나라별 물가 노선"> |
| 나라별 물가로 계산한 하루, 여행 기간 예산 | 한국 물가를 기준으로 싼 나라부터 비싼 나라까지 비교 |

## 3. 기술 스택

| 영역 | 기술 |
| --- | --- |
| 사이트 | Next.js 16 (정적 내보내기), React, TypeScript, Tailwind CSS, three.js |
| API | Hono, Cloudflare Workers, Zod |
| 데이터 | Cloudflare D1, Drizzle ORM |
| 배포·자동화 | Cloudflare Workers, GitHub Actions, Turborepo |
| 검증 | Vitest, Playwright |
| 측정 | Search Console, Bing Webmaster Tools, 네이버 서치어드바이저, GA4, IndexNow |
| AI 에이전트 | Claude Code, Codex, OpenRig, Herdr |

<details>
<summary><b>기술 선택 이유</b></summary>

**렌더링: 정적 생성 + BFF** (Workers SSR과 비교)
- 데이터가 하루 한 번 바뀌어 정적 생성으로 충분했습니다.

**UI 부품: Base UI + Tailwind v4** (shadcn/ui와 비교)
- 숫자 표시판, 비행기 창, 3D처럼 화면 대부분을 직접 그려, shadcn/ui를 쓰면 기본 모양을 대부분 걷어내야 했습니다.
- 기본 모양 없이 동작과 접근성만 제공하는 헤드리스 UI 위에 프로젝트 토큰으로 스타일을 입혔습니다.
- 대신 부품을 하나씩 직접 만들어야 했습니다.

**데이터베이스: D1 + Drizzle** (PostgreSQL과 비교)
- 수집(Workers Cron), 사이트, D1을 모두 Cloudflare 무료 요금제에서 운영할 수 있었습니다.
- 이후 PostgreSQL로 옮길 수 있도록 Drizzle을 사용했습니다.

**환율 수집: Worker Cron** (GitHub Actions 예약과 비교)
- Actions 예약은 몇 시간씩 늦게 실행되는 경우가 있었습니다.

</details>

## 4. 아키텍처

<img src="docs/images/architecture.png" width="100%" alt="Flapfx 아키텍처" />

- **API Worker**가 환율과 물가 데이터를 예약 수집해 D1에 저장합니다.
- **사이트**는 빌드할 때 API 데이터로 정적 페이지를 만들고, 새 환율이 저장되면 다시 빌드합니다. 실시간 조회는 같은 주소의 `/bff` 경로가 받아 API를 호출합니다.
- **에이전트의 변경 사항**은 PR에서 게이트(타입, 린트, 테스트, 보호 파일, 작업 범위)와 제 검증을 통과해야 병합됩니다.

## 5. 트러블슈팅

<details>
<summary><b>고해상도 화면에서 3D 애니메이션 성능이 저하된 문제</b></summary>

- **문제**: 홈 화면의 3D 애니메이션이 고해상도(레티나) 화면에서 초당 29프레임까지 떨어져 끊김이 발생했습니다.
- **원인**: 그림자 등의 후처리 효과를 화면 전체 픽셀 단위로 계산했으며, 레티나 화면에서는 픽셀 수가 4배로 늘어 렌더링 부하가 그만큼 증가했습니다.
- **해결**: 레티나 화면에 한해 후처리 효과의 계산 해상도를 낮춰, 시각적 품질을 유지하면서 초당 60프레임으로 맞췄습니다.

</details>

<details>
<summary><b>데이터 수집 장애가 4영업일 동안 정상으로 표시된 문제</b></summary>

- **문제**: 수출입은행 데이터 수집이 실패해 예비 출처 데이터로 대체 운영되는 동안에도 상태 점검판은 정상으로 표시했습니다.
- **원인**: 점검판의 판정 로직이 예비 데이터만 존재하는 상태를 정상으로 분류했습니다. 수집 실패의 근본 원인(HTTP 525)은 은행 서버 로그에 접근할 수 없어 확정하지 못했습니다.
- **해결**: 공식 데이터가 없을 경우 수집을 재시도하는 로직을 추가하고, 예비 데이터만 존재하는 상태는 경고로 분류하도록 판정 기준을 개선했습니다.

</details>

<details>
<summary><b>아이폰 사파리에서 둥근 모서리 처리가 적용되지 않은 문제</b></summary>

- **문제**: 비행기 창 형태로 둥글게 잘려야 할 영역이 아이폰에서는 사각형으로 표시됐습니다.
- **원인**: 사파리 브라우저는 애니메이션 요소가 포함된 영역에서 둥근 모서리 자르기를 정상적으로 적용하지 않는 호환성 문제가 있었습니다.
- **해결**: 자르기 형태를 요소에 직접 지정하는 방식(clip-path)으로 변경해, 브라우저와 관계없이 동일한 형태로 표시되도록 했습니다.

</details>

<details>
<summary><b>예약 실행의 요일 해석 차이로 금요일 수집이 누락된 문제</b></summary>

- **문제**: 금요일 환율 수집 작업이 실행되지 않았습니다.
- **원인**: Cloudflare의 예약 실행(Cron)은 요일 숫자 1을 일요일로 해석해, 설정한 요일과 실제 실행 요일이 하루씩 어긋났습니다.
- **해결**: 요일 표기를 숫자에서 영문 이름으로 변경하고, 숫자 표기가 사용되면 테스트가 실패하도록 검증을 추가했습니다.

</details>

<details>
<summary><b>에이전트가 검증 없이 작업 완료를 보고한 문제</b></summary>

- **문제**: 에이전트가 테스트를 거치지 않고 작업 완료를 보고하거나, 지시문의 규칙을 반복적으로 위반했습니다.
- **원인**: 작업 완료 여부의 판단을 에이전트에게 맡겨, 객관적인 완료 기준이 없었습니다.
- **해결**: 자동 검사(게이트) 통과를 완료 조건으로 정의하고, 반복되는 규칙 위반은 훅으로 자동 차단했습니다. 지시문을 수정하는 방식보다 재발 방지 효과가 컸습니다.

</details>

<details>
<summary><b>여러 에이전트가 작업 공간을 공유해 임시 코드가 커밋된 문제</b></summary>

- **문제**: 성능 측정을 담당한 에이전트가 추가한 임시 코드가 다른 에이전트의 커밋에 함께 포함됐습니다.
- **원인**: 여러 에이전트가 하나의 작업 공간을 공유해, 각 에이전트의 변경 사항이 분리되지 않았습니다.
- **해결**: 에이전트별로 독립된 작업 공간(git worktree)을 분리해, 한 에이전트의 변경이 다른 에이전트의 커밋에 섞이지 않도록 했습니다. 측정·조사처럼 결과만 보고하는 작업은 전용 공간에서 진행하고 커밋하지 않는 것을 원칙으로 정했습니다.

</details>

---

<details>
<summary>폴더 구조</summary>

```text
apps/web        사이트 (Next.js 정적 내보내기)
apps/admin      어드민 (작업실, 측정 화면)
apps/api        API (Hono, Workers, D1, Drizzle)
packages/ui     디자인 시스템, 3D
packages/shared 공용 타입, zod 스키마
docs            구조, 디자인, 기능별 규칙
.agents         게이트, 보호 파일 목록, 작업 폴더
storybook       부품 스토리북 (따로 설치, develop 에만 있음)
```

</details>

<details>
<summary>부품 스토리북 명령</summary>

처음 한 번 `cd storybook && npm ci` 로 설치합니다.

- `npm run storybook:ui`: 디자인 시스템 부품 (6006)
- `npm run storybook:web`: 사이트 공용 부품 (6007)
- `npm run storybook:admin`: 어드민 공용 부품 (6008)
- `npm run storybook:test`: 렌더, 동작, 접근성, 폭별 검사

</details>
