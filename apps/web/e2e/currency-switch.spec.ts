// 작업 0231 모션 7(통화 바꾸기 전환) + 4(글자판 굴러가기) + 사용자 추가 요구(고르면 위로 올라감) — 통화 상세 e2e · 테스트 먼저
//   기준: 스크린샷 .tmp/lead-motion-1119/03-currency-7-pick.png · 04 · 05 · 참고 구현 .tmp/motion-pages/m-currencies-USD.js · 원본 .tmp/motion-1119/switch/index.html
//   전환 = Next 클라이언트 이동(주소 /currencies/XXX · 정적 자료 · 실행 중 API 없음) + 전환 기억(직전 통화 값에서 새 값으로)
//   순서: 고름 → (환율 자리가 화면 위로 벗어나 있으면) 환율 자리까지 부드럽게 올라간 뒤 → 칩이 맨 앞으로 밀림 → 국기가 칩에서 제목 옆 국기 자리로 포물선으로 날아감 → 이름 · 제목 · 신호 글이 바뀜 → 큰 환율 · 1년 최저 · 최고 · 평균이 직전 값에서 카운트업 → 막대 위 비행기가 새 자리로(왼쪽이면 기수를 돌림) → '실제로 바꿀 때' 글자판이 굴러가고 입력 · 빠른 금액이 그 통화로 → 1년 그래프 · 물가 링크도 그 통화
//   DOM 계약(새로 생기는 것)
//     [data-testid="currency-kicker"] — 머리 맨 위 국기 라벨 줄(국기 svg + '이름 · 코드') · 환율 자리의 기준(스크롤은 이 줄이 메뉴 띠 아래 96px 근처에 오게)
//     [data-testid="flag-fly"] — 전환 중에만 있는 날아가는 국기(position fixed · 칩 국기 자리에서 kicker 국기 자리까지 포물선 · 끝나면 DOM 에서 빠짐)
//     [data-testid="route-plane"][data-heading="left|right"] — 비행기가 움직이는 동안 가는 방향(왼쪽이면 기수를 돌림 = left) · 기존 data-position 은 그대로(새 통화 값)
//     글자판 [data-testid="flap-board"](role=img · aria-label 최종 글 한 번)은 그대로 · 안 숫자는 0227 RollingNumber(굴러가는 칸 data-moving="true")
//   끝 상태 = 그 통화 페이지를 새로 불러온 것과 같음(kicker · 큰 환율 · 최저 · 최고 · 평균 · 입력 · 빠른 금액 · 글자판 글 · 물가 링크 · 그래프) — 아래 pageSnap
//   처음 들어옴 · 새로 고침 · 주소로 바로 옴은 전환이 아니므로 flag-fly · 글자판 굴러감 · 스크롤 이동 없음
//   움직임 줄이기면 스크롤 · 국기 · 카운트업 · 칩 밀림 없이 바로 최종
import { type Page, expect, test } from "@playwright/test";
import { listLink, openSide } from "./currency-list";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);

/** 그 통화 페이지의 끝 상태 한 장 — 전환 뒤 값이 새로 불러온 페이지와 같은지 비교 */
async function pageSnap(page: Page) {
  return page.evaluate(() => {
    const t = (sel: string) => (document.querySelector(sel)?.textContent ?? "").replace(/\s+/g, " ").trim();
    const fin = (sel: string) => document.querySelector(sel + ' [data-testid="count-up"]')?.getAttribute("data-final") ?? null;
    const input = document.querySelector('[data-testid="converter"] input') as HTMLInputElement | null;
    return {
      path: location.pathname.replace(/\/$/, ""),
      kicker: t('[data-testid="currency-kicker"]'),
      title: (document.querySelector('[data-testid="big-rate"] > span') as HTMLElement | null)?.innerText.replace(/\s+/g, " ").trim() ?? "",
      big: fin('[data-testid="big-rate"]'),
      min: fin('[data-testid="route-min"]'), max: fin('[data-testid="route-max"]'), avg: t('[data-testid="route-avg"]'),
      pos: document.querySelector('[data-testid="route-plane"]')?.getAttribute("data-position") ?? null,
      amount: input?.value ?? null,
      board: document.querySelector('[data-testid="converter-board"] [data-testid="flap-board"]')?.getAttribute("aria-label") ?? null,
      presets: [...document.querySelectorAll('[data-testid="converter"] [role="group"] button')].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim()),
      note: t("#converter-note"),
      priceLink: [...document.querySelectorAll("a")].find((a) => /물가 보기/.test(a.textContent ?? ""))?.getAttribute("href") ?? null,
    };
  });
}

/** 1년 평균 줄을 화면에 넣고 세어 가는 움직임(약 1초 + 0.22초 기다림)이 끝나기를 기다림 (작업 0351) */
async function avgIntoView(page: Page) {
  await tid(page, "route-avg").scrollIntoViewIfNeeded();
  await page.waitForTimeout(1800);
}
const settle = async (page: Page, code: string, ms = 4500) => {
  await expect(page).toHaveURL(new RegExp(`/currencies/${code}/?$`), { timeout: 12000 });
  await page.waitForTimeout(ms);
};
/** 새로 불러온 그 통화 페이지의 끝 상태 */
async function freshSnap(page: Page, code: string) {
  const p = await page.context().newPage();
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.setViewportSize(page.viewportSize()!);
  await p.goto(`/currencies/${code}`);
  await p.waitForTimeout(1500);
  const s = await pageSnap(p);
  await p.close();
  return s;
}

test.describe("통화 바꾸기 전환 (작업 0231 · 모션 7 · 4)", () => {
  test("사이드바에서 고르면 사이드바가 닫히고 그 통화로 바뀜 — 끝 상태 = 그 통화 페이지를 새로 불러온 것과 같음 · 고른 표시가 옮겨 감 · 칩 맨 앞 (작업 0365: 맨 아래 표가 없어져 '위로 올라간 뒤 이동' 단계는 요구하지 않음) @critical @smoke", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/currencies/JPY");
    await page.waitForTimeout(800);
    await openSide(page);
    await listLink(page, "USD").click();
    await settle(page, "USD", 4000);
    await expect(tid(page, "currency-sidebar"), "사이드바가 닫힘").toBeHidden();
    await avgIntoView(page);
    expect(await pageSnap(page)).toEqual(await freshSnap(page, "USD"));
    await expect(listLink(page, "USD")).toHaveAttribute("aria-current", "page");
    await expect(listLink(page, "JPY")).not.toHaveAttribute("aria-current", "page");
    expect(await tid(page, "chip").first().getAttribute("data-code")).toBe("USD");
  });
});
