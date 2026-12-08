// 작업 0365: 통화 상세(/currencies/XXX)에서는 이 표를 뺌 → 표 검사는 /currencies 목록 페이지에서 (이 페이지의 표는 그대로)
// 작업 0260 — 통화 "둘러보기"를 카드 22장에서 표로 (테스트 먼저 · 구현 전에는 FAIL 이 정상) · 기준: handoff.md "고치면" · 시안 32번 B안
//
// 화면에 다는 표시(builder 가 다는 것) — data-testid="currency-list"(기존 · 둘러보기 구간) 안:
//   nav[aria-label="통화 목록"] 안에 "currency-col"(단 · 넓은 화면 두 개 나란히 · 휴대폰은 위아래로 쌓여 한 단처럼) 둘
//   단마다 "currency-head"(머리 줄 · 글 "통화" · "오늘 환율" · "90일 최고보다" · 휴대폰에서는 둘째 단 머리를 숨겨도 됨) + ul > li(줄 하나) — 줄 = li[data-testid="currency-row"] 안에 줄 전체가 링크인 a[href="/currencies/코드"]
//   줄 안: "currency-name"(이름 · 굵게) 이 "currency-code"(통화 코드 · 넓은 화면에서만 보임)보다 DOM 에서 앞 · "currency-rate"(오늘 환율 글 · 숫자 + 원) · "currency-drop"(90일 최고보다 글: "−11.8%" · "최고" · "—") · "currency-bar"(막대 · 넓은 화면에서만 보임 · 길이 = 내린 폭)
//   줄(li)에 data-drop = 내린 폭 분수(예 "-0.118") · "top"(최고) · "none"(기록 없음) — 순서 · 막대 비교에 씀
//   a 의 aria-label 에 이름 · 환율 · 내린 폭(숫자 줄만)이 들어감 · 지금 보는 통화 줄은 a[aria-current="page"]
// 자료는 빌드한 사이트가 받은 신호 응답에 의존 — 옛 응답(max 없음)이면 모든 줄이 "—" 일 수 있어 순서 · 막대 검사는 숫자 줄이 둘 이상일 때만
import { type Page, expect, test } from "@playwright/test";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const list = (page: Page) => tid(page, "currency-list");

test.describe("통화 둘러보기 표 (작업 0260)", () => {

  test("지금 보는 통화 줄은 표시됨(aria-current) · 줄을 누르면 그 통화 상세로", async ({ page }) => {
    await page.goto("/currencies");
    const current = list(page).locator('a[aria-current="page"]');
    await expect(current).toHaveCount(1);
    await expect(current).toHaveAttribute("href", "/currencies/USD");
    const jpy = list(page).locator('a[href="/currencies/JPY"]');
    await jpy.scrollIntoViewIfNeeded();
    await jpy.click();
    await page.waitForURL(/\/currencies\/JPY/);
    await expect(list(page), "통화 상세에는 표가 없음(작업 0365) · 지금 통화 표시는 사이드바 목록에서").toHaveCount(0);
    await expect(tid(page, "currency-side-list").locator('a[aria-current="page"]')).toHaveAttribute("href", /\/currencies\/JPY\/?$/);
  });
});
