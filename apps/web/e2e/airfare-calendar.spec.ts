// 작업 0234 — 여행 타이밍(/flights) "항공권 출발일 달력" 새 구역 e2e · 테스트 먼저 (R1 ~ R8)
//   작업 문서: .agents/specs/0234-airfare-calendar/ · 요구 R1 ~ R12: prd.md · 구조: sdd.md
//   기준: 스크린샷 .tmp/handoff-1120/airfare-1280.png · airfare-390.png · airfare-flying.png · airfare-no-scroll.png · airfare-picked-old-layout.png (주 저장소)
//   참고 구현: .tmp/motion-pages/m-airfare.src.js · m-airfare.css (시안)
//
//   DOM 계약 (※ 이름은 시안의 구조를 testid 로 옮긴 이 테스트의 가정 — 다르게 하면 lead 에게 알려 테스트를 맞춤)
//     구역 [data-testid="airfare-section"] aria-labelledby="airfare-title" — window-section 바로 다음 형제 (R1)
//       라벨 "항공권 출발일 달력" · h2 #airfare-title "언제 떠나면 쌀까"(작업 0282: 줄표 뒤를 설명으로) · 설명 [data-testid="airfare-lede"] 한 줄 (R2)
//       도시 칩 [data-testid="airfare-chip"] 버튼 · data-airport="NRT" · aria-pressed · 안에 국기 [data-testid="airfare-chip-flag"] + 도시 이름 (R2)
//       자료가 없으면(빌드 때 못 받음) 구역은 있되 [data-testid="airfare-empty"] "아직 받지 못했습니다" · 칩 · 날짜 띠 · 숫자 없음 (R10)
//     탑승권 [data-testid="airfare-pass"]: 꼬리표 airfare-tag("가장 싼 출발"|"고른 출발") · 도착 airfare-to(공항 코드 포함) · 출발 airfare-dep · 돌아옴 airfare-ret ("12.29(화)" 모양)
//       글자판 airfare-board — aria-hidden · data-final="274873" · 자리마다 굴러감 · 읽는 글 airfare-price-sr "274,873원 · 12월 29일(화) 출발 1주 왕복" (R3)
//       파인 동그라미(구멍 · 노치 · 펀치) 없음: 탑승권 안에 testid 에 hole · notch · punch 가 든 것이 없음
//     머리 문장 airfare-head "도쿄는 12월 29일(화) 출발이 가장 저렴합니다" · 풀이 airfare-sub (R4)
//     날짜 띠: 밀기 칸 airfare-scroll · 날짜 칸 airfare-day(버튼 · data-depart · data-tier="low|mid|high" · data-best="true"|없음 · aria-pressed) 안에 요일 airfare-day-wd · 날짜 airfare-day-dt · 가격 airfare-day-pr("27.5" 만 원)
//       범위 글 airfare-range · ‹ airfare-prev · › airfare-next · 고른 날 표시 airfare-sel (파랑 둥근 네모 · 위치 = 칸 실제 픽셀(left transform px · width px · 퍼센트 금지)) · 비행기 airfare-plane (R5 · R8)
//     요일 막대 airfare-week-row ×7(월 → 일) · 채움 airfare-week-fill · 요약 airfare-fact ×2(이름표 dt · 큰 값 dd.big · 풀이 dd.say) · 안내 airfare-note (R6 · R7)
//   자료: e2e/fixtures/airfare-calendar.json (도쿄 NRT · 오사카 KIX · 방콕 BKK · 파리 CDG · 각 42일 · 받은 날 2026-11-19) — 고정 자료로 빌드해야 함(e2e/fixture-api.mjs 머리말)
//     값 의존 테스트(R3 ~ R8 · 고정 자료의 날짜 · 가격을 기대)는 AIRFARE_FIXTURE=1 고정 자료 빌드에서만 돌고, 그 밖의 빌드(CI · 운영 API)에서는 건너뜀(작업 0241) — 값에 기대지 않는 검사(R1 구역 위치 · R2 제목 · R10 자료 유무)는 어느 빌드에서나 돎
//     (CI 가 고정 자료로 빌드해 R3 ~ R8 도 CI 에서 지키는 일은 따로 — 팀 튜닝 작업)
//     값(고정 자료): 도쿄 가장 싼 날 12-29(화) 274,873 · 오사카 12-02 227,700 · 방콕 11-24 446,200 · 파리 11-27 813,200 · 날짜 11-20 ~ 12-31(42일)
//   칸 수: 넓은 화면(1280) 14일 · 휴대폰(390) 7일 · 화면 크기는 이 파일이 정함(기기 프로젝트의 크기를 쓰지 않음) · 넓은 화면 프로젝트만 실행(휴대폰 프로젝트는 건너뜀)
import { type Page, expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

type Day = { depart: string; return: string; price: number };
const fixture = JSON.parse(readFileSync(fileURLToPath(new URL("./fixtures/airfare-calendar.json", import.meta.url)), "utf8")) as { fetchedOn: string; cities: { airport: string; city: string; days: Day[] }[] };

const FIXTURE_REQUIRED = process.env.AIRFARE_FIXTURE === "1";
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const SIZES = [
  { name: "1280", viewport: { width: 1280, height: 900 }, perView: 14 },
  { name: "390", viewport: { width: 390, height: 844 }, perView: 7 },
];
const CHIP: Record<string, string> = { NRT: "도쿄", KIX: "오사카", BKK: "방콕", CDG: "파리" };

async function openFlights(page: Page) {
  await page.goto("/flights");
  await page.waitForLoadState("load");
}
const hasData = async (page: Page) => (await tid(page, "airfare-chip").count()) > 0;
/**
 * 값 의존 테스트(고정 자료의 날짜 · 가격을 기대하는 R3 ~ R8) 앞에서 — 고정 자료 빌드(AIRFARE_FIXTURE=1)에서만 돌고 그 밖에서는 건너뜀 (작업 0241)
 *   "자료가 없으면 건너뜀"만으로는 운영에 실제 가격이 생기면(2026-11-20 첫 수집) CI(운영 API 빌드)에서 실제 값으로 돌아 실패함
 */
/** 칸 · 표시 · 비행기 · 판 글자를 매 프레임 모음 (requestAnimationFrame) */
/** 파랑 표시가 그 칸에 닿음 — 두 상자가 겹침 (흰 글자는 이때부터만 · 시안 주석 "파랑이 거의 닿은 뒤") */
/** 끝 상태 — 파랑이 칸 위에 거의 정확히 놓임 */

for (const size of SIZES) {
  test.describe(`항공권 출발일 달력 · ${size.name}`, () => {
    test.use({ viewport: size.viewport });
    test.beforeEach(({}, testInfo) => test.skip(testInfo.project.name === "휴대폰", "화면 크기는 이 파일이 정함 — 휴대폰 프로젝트는 건너뜀"));

    // ───────── R1 · R2 · R10 (자료와 상관없이 항상) ─────────
    test("R1 구역 위치 — 창밖 12달(window-section) 바로 아래 · 기존 구역은 그대로", async ({ page }) => {
      await openFlights(page);
      await expect(tid(page, "flights-hero")).toHaveCount(1);
      const win = tid(page, "window-section");
      if ((await win.count()) === 0) test.skip(true, "창밖 12달 구역이 자료 조건으로 없음");
      const next = await win.evaluate((el) => el.nextElementSibling?.getAttribute("data-testid"));
      expect(next).toBe("airfare-section");
      await expect(tid(page, "flights-ticket")).toHaveCount(1); // 기존 hero 탑승권 · 빼거나 바꾸지 않음
      const order = await page.evaluate(() => ["flights-hero", "window-section", "airfare-section"].map((id) => document.querySelector(`[data-testid="${id}"]`)?.getBoundingClientRect().top ?? NaN));
      expect(order[0]).toBeLessThan(order[1]);
      expect(order[1]).toBeLessThan(order[2]);
    });

    test("R10 자료 유무 — 있으면 칩 · 탑승권 · 날짜 띠 / 없으면 '아직 받지 못했습니다' 와 숫자 없음 (지어내지 않음)", async ({ page }) => {
      await openFlights(page);
      const section = tid(page, "airfare-section");
      await expect(section).toHaveCount(1);
      const data = await hasData(page);
      if (data) {
        await expect(tid(page, "airfare-empty")).toHaveCount(0);
        await expect(tid(page, "airfare-day").first()).toBeAttached();
      } else {
        await expect(tid(page, "airfare-empty")).toContainText("아직 받지 못했습니다");
        for (const id of ["airfare-chip", "airfare-day", "airfare-pass", "airfare-board"]) await expect(tid(page, id), id).toHaveCount(0);
        expect(await section.innerText()).not.toMatch(/\d{2,3},\d{3}원/); // 가격 숫자를 만들지 않음
      }
    });

    test("R2 제목 위 라벨 · 제목 · 설명 한 줄 · 도시 칩(국기 + 이름)", async ({ page }) => {
      await openFlights(page);
      const section = tid(page, "airfare-section");
      await expect(section).toContainText("항공권 출발일 달력");
      await expect(page.locator("#airfare-title")).toHaveText("언제 떠나면 쌀까"); // 작업 0282: 줄표 뒤 "인천 출발 1주 왕복"을 설명으로 옮김
      await expect(tid(page, "airfare-lede")).toHaveText("인천 출발 · 1주 왕복 최저가");
      await expect(section).toHaveAttribute("aria-labelledby", "airfare-title");
      const label = await section.evaluate((el) => {
        const t = el.querySelector("#airfare-title")!.getBoundingClientRect().top;
        const l = [...el.querySelectorAll("p, span")].find((n) => n.textContent?.trim() === "항공권 출발일 달력")?.getBoundingClientRect().top;
        return { t, l: l ?? Number.NaN };
      });
      expect(label.l, "라벨은 제목 위").toBeLessThan(label.t);
      if (!(await hasData(page))) return;
      await expect(tid(page, "airfare-lede")).toBeVisible();
      const chips = tid(page, "airfare-chip");
      expect(await chips.count()).toBeGreaterThan(0);
      if (FIXTURE_REQUIRED) await expect(chips).toHaveCount(fixture.cities.length);
      for (const c of await chips.all()) {
        await expect(c.locator('[data-testid="airfare-chip-flag"]')).toBeVisible();
        const a = (await c.getAttribute("data-airport")) ?? "";
        if (CHIP[a]) await expect(c).toContainText(CHIP[a]);
      }
      expect(await page.locator('[data-testid="airfare-chip"][aria-pressed="true"]').count()).toBe(1);
    });

    // ───────── R3 · R4 · R5 · R6 · R7 (고정 자료) ─────────

    // ───────── R8 움직임 ─────────
  });
}
