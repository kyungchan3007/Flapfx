// 코드 자리 검사 (작업 0125 · 0126 · 0137 · 0312) — 화면 · 훅 · 로직 · 기능 경계는 src/role-boundary.test.ts (어드민과 같은 규칙)
//   여기는 운영 앱에만 있는 자리 규칙: 앱 공통(src/shared)의 목록 · 패키지 파일은 묶음 폴더 안 · API 기능 폴더끼리 직접 가져오지 않음
import { readFileSync, readdirSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const SRC = resolve(__dirname, "..");

function files(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = join(dir, d.name);
    if (d.isDirectory()) return files(p);
    return /\.tsx?$/.test(d.name) && !/\.test\.tsx?$/.test(d.name) ? [p] : [];
  });
}

describe("코드 자리 (작업 0126 · 0137 · 0312)", () => {
  it("앱 공통(src/shared)에는 이 사이트 고유 파일만 · 묶음 폴더(nav · seo · outage · signal · customs · errors · text)로 — 두 앱이 함께 쓰면 @hav/shared · @hav/ui · @hav/edge", () => {
    // errors: 오류 화면에서 쓰는 글 · 링크 · 로그 · 훅(작업 0407)
    // nav: 상단 메뉴 · 링크 / seo: 검색 · 공유 정보(메타 · 구조화 자료 · sitemap · 공유 이미지 글꼴) / outage: 장애 안내
    // signal: 판정 핀 · 점 색 · 판정 글 · 신호 맵 · 눈금 위치 / trip: 여행지 고르기 · 바꾸기 · 도착지 줄 / rate: 통화 국기 · 1년 그래프 · 기준일 안내 (운영만 쓰는 도메인 UI · 작업 0312 에 @hav/ui 에서 옮김)
    // facts: 숫자 칸(글래스) 계산 · 그리기 · 홈 hero 와 나라 물가가 함께 씀 (작업 0396)
    // more: 휴대폰에서 덜 중요한 칸을 접어 두는 "더 보기" 묶음 (작업 0641)
    // ticker: 흐르는 환율 띠(홈 hero 아래 · 홈 밖 바닥 고정 — 두 곳 이상이 씀 · 작업 0399)
    // customs: 직구 면세 한도 · 과세환율 고르기 · 금액 읽기 (홈 블프 hero 와 /calc 가 함께 씀 · 기능 폴더끼리 가져오기 금지라 shared 로 · 작업 0381)
    // footer: 푸터 "업데이트 내역" 링크 — 홈 · 항공권 · 여행 물가 · 나라 · 통화 · 예산 · 직구 · 소개 · 오류 · 없는 페이지 10곳이 함께 씀 (기능 폴더끼리 가져오기 금지라 shared 로 · 작업 0575)
    const allowed = [
      "airfare/airfare.ts", // 작업 0483: 웹만 쓰는 파일을 @hav/shared 에서 옮김 (아래 rate · trip · seo · prices 의 같은 표시 포함)
      "chips/push-front.ts", // 작업 0615: 고른 값을 맨 앞에 · 통화 칩과 항공 도시 칩이 함께 씀
      "chips/use-chip-flip.ts", // 작업 0615: 칩 자리바꿈 움직임 · 통화 · 도시 칩이 함께 씀
      "chart/line-path.ts", // 작업 0517: 선 경로 계산 (/flights 작은 선 · 통화 흐름이 함께 씀)
      "customs/customs-rate.ts",
      "customs/parse-amount.ts",
      "customs/rules.ts",
      "errors/error-copy.ts",
      "errors/error-links.tsx",
      "errors/fetch-log.ts",
      "errors/use-crash-screen.ts",
      "facts/facts-card.tsx",
      "facts/facts.ts",
      "faq/faq-section.tsx", // 작업 0620: 자주 묻는 질문 구역 · 여행 타이밍 · 예산 · 직구가 함께 씀
      "faq/use-faq-items.ts", // 작업 0641: 휴대폰에서는 질문을 모두 닫음 · 질문 구역과 같은 곳들이 씀
      "more/more-section.tsx", // 작업 0641: 휴대폰 "더 보기" 묶음 · 0642 · 0643 의 페이지들이 함께 씀
      "more/use-more-close.ts", // 작업 0643: 시트 안에서 그 시트를 닫는 훅 (.tsx 는 상태 훅을 직접 가져오지 않음)
      "sheet/phone.ts", // 작업 0643: 휴대폰 폭 기준 · 서버 판정 파일도 가져옴
      "more/use-more-hash.ts", // 작업 0643: 주소(#)로 더 보기 시트 열기 · 여행 물가 · 직구 계산이 씀
      "more/use-more-title.ts", // 작업 0641: 더 보기 묶음 제목의 id (.tsx 는 상태 훅을 직접 가져오지 않음)
      "footer/updates-link.tsx", // 작업 0575: 푸터 업데이트 내역 링크 · 10곳이 함께 씀
      "nav/nav-links.ts",
      "nav/site-nav.tsx",
      "nav/trip-switch.tsx", // 작업 0641: 여행 타이밍 · 예산 여행지 전환 (두 기능이 함께 씀)
      "outage/outage-notice.tsx",
      "outage/outage.ts",
      "outage/use-outage-visible.ts",
      "seo/track-exception.ts", // 작업 0520: 브라우저 오류를 GA4 로
      "seo/use-error-tracking.ts",
      "seo/analytics-script.tsx",
      "seo/analytics.ts",
      "seo/json-ld.tsx",
      "seo/og-fonts.server.ts",
      "seo/seo.ts",
      "seo/sitemap-entries.ts",
      "seo/track-click.ts",
      "seo/use-analytics-enabled.ts",
      "seo/use-click-tracking.ts",
      "seo/verification.ts",
      "rate/currency-flag.tsx",
      "rate/freshness.ts",
      "rate/month-points.ts", // 작업 0616: 월 단위 기록 → 그래프 점 · /flights · /calc 가 함께 씀
      "rate/notice.ts", // 작업 0592: 환율 고시 기준 문구 · 통화 상세 · 환전 칸 · 홈 카드가 함께 씀
      "rate/fx-schedule.ts",
      "rate/freshness-note.tsx",
      "rate/use-freshness.ts",
      "rate/use-year-chart.ts",
      "rate/year-chart-scale.ts",
      "prices/route-tabs.ts",
      "seo/geo-visit.ts",
      "trip/destination-search.ts",
      "prices/currency-path.ts", // 작업 0481: 통화별 물가 경로 · 통화 상세 · 워커 · 사이트맵이 함께 씀
      "rate/year-chart.tsx",
      "sheet/detail-sheet.tsx", // 작업 0629: 휴대폰 상세 시트 · 항공(0628)과 통화 상세가 함께 씀 (features/flights 에서 옮김)
      "sheet/use-chip-sheet.ts", // 작업 0511: 휴대폰 칩 더보기 시트 · 통화 상세와 항공 도시 칩이 함께 씀
      "signal/scale-position.ts",
      "signal/signal-maps.ts",
      "signal/signal-pin-text.ts",
      "signal/signal-pin.tsx",
      "signal/signal-tone.ts",
      "ticker/fixed-ticker.tsx",
      "ticker/rate-ticker.tsx",
      "ticker/ticker.ts",
      "ticker/use-fixed-ticker.ts",
      "ticker/use-rate-ticker.ts",
      "tap/tap-guard.ts", // 작업 0589: 연타 방어 공통 훅 · 함수 (통화 · 기간 · 노선 · 즐겨찾기가 함께 씀)
      "tap/use-tap-guard.ts",
      "text/heading.ts", // 작업 0582: 섹션 제목 className 상수 · 나라 · 통화 · 시트가 함께 씀
      "trip/destination-row.tsx",
      "trip/pick-trip.tsx",
      "trip/save-picked-trip.ts",
      "trip/trip-copy.ts",
      "trip/trip-switcher.tsx",
      "trip/use-list-keys.ts",
      "trip/use-pick-trip.ts",
      "trip/use-picked-trip.ts",
      "trip/use-trip-switcher.ts",
      "site.ts",
      "flags.ts", // 작업 0499: 기능 플래그(값 하나씩 · 처음엔 빈 목록) · 계획한 자리
    ];
    const here = files(join(SRC, "shared")).map((f) => relative(join(SRC, "shared"), f)).sort();
    expect(here).toEqual([...allowed].sort());
  });

  it("패키지 파일은 묶음 폴더 안에 — 바로 아래에 두지 않음 (작업 0137)", () => {
    const PKG = resolve(SRC, "../../../packages");
    const loose = (dir: string) => readdirSync(dir, { withFileTypes: true }).filter((d) => d.isFile() && /\.tsx?$/.test(d.name) && !/\.test\.tsx?$/.test(d.name)).map((d) => join(relative(PKG, dir), d.name));
    expect([loose(join(PKG, "ui/src")), loose(join(PKG, "ui/src/components")), loose(join(PKG, "ui/src/hooks")), loose(join(PKG, "ui/src/lib")), loose(join(PKG, "shared/src"))].flat()).toEqual([]);
  });

  it("API 기능 폴더끼리 직접 가져오지 않음 (작업 0126)", () => {
    const API = resolve(SRC, "../../api/src/features");
    const bad = files(API).flatMap((f) => {
      const slice = relative(API, f).split("/")[0];
      return [...readFileSync(f, "utf8").matchAll(/from\s*"(\.[^"]+)"/g)]
        .map((m) => relative(API, resolve(f, "..", m[1]!)))
        .filter((rel) => !rel.startsWith("..") && rel.split("/")[0] !== slice)
        .map((rel) => `${relative(API, f)} → ${rel}`);
    });
    expect(bad).toEqual([]);
  });
});
