// 작업 0407 — 4번 자료를 받지 못함: 맞춘 화면마다 DataEmpty 하나 · 기술 이유("연결 실패" · "HTTP" · "응답 모양")가 화면에 없음 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//   요청 원문: .agents/specs/0407-error-screens/request.md (4번) · 자료가 없는 화면은 빌드 때 정해져(정적) 값을 바꿀 수 없음 → 고정 자료 빌드에서만 돎
//   빌드 만들기(실패 종류마다 한 번씩 · 기술 이유가 종류마다 다르게 만들어지므로 셋 모두 확인):
//     FIXTURE_FAIL=fx,history,prices,travel,customs FIXTURE_FAIL_KIND=503|shape|drop node e2e/fixture-api.mjs &
//       →  TRIPFX_API_URL=http://127.0.0.1:4398 ERR_FIXTURE=fail npm run build  →  ERR_FIXTURE=fail npx playwright test -c e2e/empty.config.ts error-data-empty
//     (503 → "HTTP 503" · shape → "응답 모양이 다름: …" · drop → "연결 실패" 가 reason 으로 만들어짐 — 어느 것도 화면에 나오면 안 됨)
//   발표 전(준비 중) 빌드: FIXTURE_FAIL=travel FIXTURE_FAIL_KIND=empty … ERR_FIXTURE=pending — 지수가 빈 자료로 오면 "준비 중" 그대로(실패가 아님)
//   그 밖의 빌드(CI · 운영 API)에서는 건너뜀
//   계약: DataEmpty 루트 [data-testid="data-empty"] · 점 [data-testid="data-empty-dot"] 에 data-kind="missing|pending" (packages/ui/feedback/data-empty)
import { type Page, expect, test } from "@playwright/test";

const MODE = process.env.ERR_FIXTURE; // "fail" | "pending"
const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const TECH = /연결 실패|시간 초과|HTTP|응답 모양|fixture|undefined|NaN/;
const text = (page: Page) => page.locator("body").innerText();
const overflow = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

test.describe("자료를 받지 못한 빌드 (작업 0407)", () => {
  test.beforeEach(() => {
    test.skip(MODE !== "fail", "자료를 못 받는 고정 자료 빌드(ERR_FIXTURE=fail)에서만 돎");
  });

  // /prices/JPN 같은 나라 페이지는 물가를 못 받으면 빌드가 만들지 않아(없는 주소 404) 여기서 뺌
  const SCREENS = ["/prices", "/flights", "/currencies/USD", "/calc"];

  for (const path of SCREENS) {
    test(`${path} — DataEmpty 가 있고 기술 이유 글이 화면 어디에도 없음 · 가로 넘침 0`, async ({ page }) => {
      await page.goto(path);
      await expect(tid(page, "data-empty").first(), "맞춘 자리에 DataEmpty").toBeVisible();
      expect(await text(page)).not.toMatch(TECH);
      // 읽는 도구 · 검색이 보는 HTML 글(스크립트 데이터 제외)에도 이유 글이 없음
      const markup = await page.evaluate(() => {
        const c = document.documentElement.cloneNode(true) as HTMLElement;
        c.querySelectorAll("script, style").forEach((e) => e.remove());
        return c.outerHTML;
      });
      expect(markup).not.toMatch(/연결 실패|시간 초과|HTTP \d{3}|응답 모양이 다름/);
      expect(await overflow(page)).toBeLessThanOrEqual(0);
    });
  }

  test("/prices — 받지 못함 종류(빨간 점) · 예전 작은 안내 글 '(…)' 이유 괄호가 사라짐", async ({ page }) => {
    await page.goto("/prices");
    const card = tid(page, "data-empty").first();
    const dot = card.locator('[data-testid="data-empty-dot"]');
    await expect(dot).toHaveCount(1);
    await expect(dot).toHaveAttribute("data-kind", "missing");
    await expect(dot).toHaveAttribute("aria-hidden", "true");
    expect(await text(page)).not.toMatch(/받지 못했습니다 \(|비워 두었습니다 \(/);
    expect(await card.getByRole("link").count(), "그동안 볼 수 있는 링크").toBeGreaterThan(0);
  });

  test("/flights — 실패면 큰 제목이 '준비 중'이 아니라 받지 못함 카드: 제목 · 받으면 표시될 것 한 줄 · 그동안 볼 수 있는 것", async ({ page }) => {
    await page.goto("/flights");
    const card = tid(page, "data-empty").first();
    await expect(card.locator('[data-testid="data-empty-dot"]')).toHaveAttribute("data-kind", "missing");
    await expect(card).toContainText("국제항공료 지수를 아직 받지 못했습니다");
    await expect(card).toContainText("그동안 볼 수 있는 것");
    expect(await card.getByRole("link").count()).toBeGreaterThan(0);
    await expect(page.getByRole("heading", { level: 1 })).not.toContainText("준비 중");
    expect(await text(page)).not.toMatch(/준비 중 — 통계청/); // 예전 실패 안내 문단
    await expect(tid(page, "hero-board"), "숫자 · 글자판을 지어내지 않음").toHaveCount(0);
  });

  test("/currencies/USD — 신호 · 1년 기록 자리에 이유 괄호가 없음(괄호 글 자체가 없음)", async ({ page }) => {
    await page.goto("/currencies/USD");
    expect(await text(page)).not.toMatch(/받지 못했습니다 \(.*\)/);
  });

  test("/calc — 직구 계산이 DataEmpty 로 멈추고 이유 글 없음 · 숫자를 지어내지 않음", async ({ page }) => {
    await page.goto("/calc");
    await expect(tid(page, "data-empty").first()).toBeVisible();
    expect(await text(page)).not.toMatch(TECH);
    // 스크립트 데이터(client 컴포넌트 props)까지 포함한 HTML 전체에도 기술 이유가 없음 (e0361149 — 환율에서 reason 을 뺌)
    expect(await page.content(), "HTML 전체").not.toMatch(/연결 실패|시간 초과|HTTP \d{3}|응답 모양이 다름|"reason"/);
  });

  test("DataEmpty 가 들어가도 아래 요소가 움직이지 않음 — 빌드 때 정해지는 자리라 시간이 지나도 같은 위치", async ({ page }) => {
    for (const path of ["/prices", "/flights"]) {
      await page.goto(path);
      const at = () => tid(page, "data-empty").first().evaluate((el) => Math.round((el.getBoundingClientRect().top + scrollY) * 10) / 10);
      const first = await at();
      await page.waitForTimeout(1500);
      expect(await at(), path).toBe(first);
    }
  });

  test("그 밖의 화면(홈 · 통화 목록 · 소개)에도 기술 이유 글이 없음", async ({ page }) => {
    for (const path of ["/", "/currencies", "/about"]) {
      await page.goto(path);
      expect(await text(page), path).not.toMatch(TECH);
    }
  });
});

test.describe("아직 발표 전인 자료는 '준비 중' 그대로 (작업 0407)", () => {
  test.beforeEach(() => {
    test.skip(MODE !== "pending", "지수가 빈 자료로 오는 고정 자료 빌드(ERR_FIXTURE=pending)에서만 돎");
  });

  test("/flights — 발표 전이면 준비 중 안내 · 받지 못함 카드(data-kind=missing)가 아님 · 기술 이유 없음", async ({ page }) => {
    await page.goto("/flights");
    await expect(page.locator('[data-testid="data-empty-dot"][data-kind="missing"]')).toHaveCount(0);
    await expect(page.locator("main")).toContainText("준비 중");
    expect(await text(page)).not.toMatch(TECH);
  });
});
