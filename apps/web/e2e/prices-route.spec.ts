// 작업 0230 모션 3번 → 작업 0266(스크롤 고정을 풀고 나라 단추로 고르기) — 여행 물가 /prices e2e · 테스트 먼저
//   사용자 결정(작업 0266 · 시안 40번의 고정을 푼 모습): 노선이 화면에 붙어 스크롤로 정거장이 바뀌던 방식을 없애고, 나라 단추를 눌러 고름 · 구간은 내용만큼의 높이
//   DOM 계약(작업 0266 · 0230 의 표시 이름을 그대로 씀 — 바꾸지 않음)
//     [data-testid="route-section"] — 노선 전체 · aria-label 또는 aria-labelledby 가 새 제목 "나라별 물가 노선" · h2[data-testid="route-title"] "나라별 물가 노선" · 설명 "나라 이름을 누르면 그 나라로 갑니다 · 싼 나라에서 한국을 지나 비싼 나라 순서입니다"
//       [data-testid="route-stage"] — 판(고정되지 않음: position sticky 아님)
//       [data-testid="route-stops"] 안 [data-testid="route-stop"] 단추(정거장마다 · data-country · data-value · data-active="true"(지금 정거장) · 누르면 그 정거장으로 비행기 · 카드가 바뀜) — 휴대폰에서도 보임(가로로 밀 수 있는 한 줄)
//       [data-testid="route-ruler"] 자 · "route-pin"(한국 뺀 정거장마다) · "route-kr-tag"(글 "한국 100 기준") · "route-plane"(가운데 x = 지금 값의 자 위 위치 · data-dir)
//       [data-testid="route-card"] 카드 안 route-card-name · route-card-meta("띠 이름" · 작업 0285: 정거장 번호 삭제) · route-card-value · route-card-pct · route-card-budget · route-card-signal
//     처음에는 첫 정거장(가장 싼 나라)이 골라져 있음 · 스크롤로는 바뀌지 않음 · 값이 같은 나라 사이(작업 0251)는 비행기가 가만히
//     자바스크립트가 꺼져도 첫 정거장 카드와 자(물가 자)가 보임
//   노선 구간과 아래 세 칸 목록 사이 간격: 넓은 화면 96px · 휴대폰 72px (다른 구간과 같음 · 굵은 남색 선은 그대로)
//   위치를 재는 검사는 한 번만 재지 않고 최종 배치(움직임 · 하이드레이션 뒤)까지 다시 재며 기다림 (작업 0260 흔들림 교훈)
import { type Page, expect, test } from "@playwright/test";
import { hydrated } from "./helpers";

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const isPhone = (page: Page) => (page.viewportSize()?.width ?? 0) < 640;

const ready = async (page: Page, url = "/prices") => {
  await page.goto(url);
  return (await tid(page, "price-bands").count()) > 0;
};

type Pin = { name: string; value: number; pill: string | null };
/** 아래 세 칸 목록(필터 반영)의 구간마다 맨 위 두 줄 — 노선 정거장이 이 나라들이어야 함 */
async function listPins(page: Page): Promise<Pin[]> {
  // 줄이 아직 최종 배치가 되기 전에는 innerText 첫 줄에 이름 · 물가 · 알약이 한 줄로 붙어 읽힘('인도 국기인도물가 37 (한국 100)환율 없음') — 첫 줄이 이름뿐인 최종 모양이 되기를 기다림 (작업 0242)
  // 작업 0408: '최종 모양인지 확인'과 '값 읽기'를 한 번의 읽기로 — 둘이 따로면 확인이 통과한 뒤 읽기 전에 배치가 바뀌어 '인도 국기인도물가 37 (한국 100)…' 한 줄로 읽히는 경합이 있었음(CI)
  const read = () =>
    tid(page, "price-bands").locator("section").evaluateAll((secs) =>
      secs.flatMap((s) => Array.from(s.querySelectorAll("li")).slice(0, 2).map((li) => (li as HTMLElement).innerText)),
    );
  const final = (t: string) => t.includes("\n") && !t.split("\n")[0].includes("물가") && /물가\s*\d+/.test(t);
  let texts: string[] = [];
  await expect
    .poll(
      async () => {
        const got = await read();
        if (got.length > 0 && got.every(final)) texts = got;
        return got.length > 0 && got.every(final);
      },
      { message: "나라 줄이 최종 모양으로 그려지기를 기다림" },
    )
    .toBe(true);
  const pins = texts.map((t) => {
    const name = t.split("\n")[0].trim();
    const v = Number((t.match(/물가\s*(\d+)/) ?? [])[1]);
    const pill = (t.match(/환율 [^\n]*·[^\n]*/) ?? [])[0] ?? null;
    return { name, value: v, pill };
  });
  return pins.sort((a, b) => a.value - b.value);
}
const expectedStops = (pins: Pin[]) => {
  const before = pins.filter((p) => p.value < 100);
  const after = pins.filter((p) => p.value >= 100);
  return [...before.map((p) => ({ ...p, kr: false })), { name: "한국", value: 100, pill: null, kr: true }, ...after.map((p) => ({ ...p, kr: false }))];
};
const stopsOf = (page: Page) => tid(page, "route-stop").evaluateAll((els) => els.map((e) => ({ country: e.getAttribute("data-country") ?? "", value: Number(e.getAttribute("data-value")), text: (e.textContent ?? "").trim(), active: e.getAttribute("data-active") === "true" })));

/** 정거장이 그려지고(하이드레이션 뒤) 단추가 둘 이상일 때까지 기다림 */
async function stopsReady(page: Page) {
  await hydrated(tid(page, "route-stage"));
  await expect.poll(() => tid(page, "route-stop").count(), { message: "정거장 단추가 그려지기를 기다림" }).toBeGreaterThan(1);
}
/** 정거장 k 의 자 위 표시(핀 · 한국은 '한국 100' 꼬리표) 가운데 x */
async function stopX(page: Page, exp: ReturnType<typeof expectedStops>, k: number) {
  const kr = exp.findIndex((x) => x.kr);
  const loc = exp[k].kr ? tid(page, "route-kr-tag") : tid(page, "route-pin").nth(k - (k > kr ? 1 : 0));
  const b = (await loc.boundingBox())!;
  return b.x + b.width / 2;
}
const planeX = async (page: Page) => { const b = (await tid(page, "route-plane").boundingBox())!; return b.x + b.width / 2; };
/** 단추로 k 번째 정거장을 고르고 → 카드 · 단추 켜짐 · 비행기가 그 자리에 설 때까지(움직임이 끝난 최종 배치) 기다림 */
async function pickStop(page: Page, exp: ReturnType<typeof expectedStops>, k: number) {
  await tid(page, "route-stop").nth(k).scrollIntoViewIfNeeded();
  await tid(page, "route-stop").nth(k).click();
  await expect(tid(page, "route-card-name"), `${k + 1}번째 정거장 카드 이름`).toHaveText(exp[k].name, { timeout: 8000 });
  await expect.poll(async () => Math.abs((await planeX(page)) - (await stopX(page, exp, k))), { message: `${k + 1}번째 정거장 비행기 위치(px)`, timeout: 8000 }).toBeLessThanOrEqual(isPhone(page) ? 12 : 8);
  expect((await stopsOf(page)).map((x) => x.active), `${k + 1}번째 단추 켜짐`).toEqual((await stopsOf(page)).map((_, i) => i === k));
}

test.describe("여행 물가 — 나라 단추로 고르는 물가 노선 (작업 0266 · 스크롤 고정 해제)", () => {

  test("정거장 = 아래 목록의 맨 위 나라들 + 한국(값 오름차순) · 값은 목록의 '물가 N' 과 같음 · 핀은 위 · 아래 번갈아", async ({ page }) => {
    test.skip(!(await ready(page)), "물가 자료 없음");
    const exp = expectedStops(await listPins(page));
    const got = await stopsOf(page);
    expect(got.length, "정거장 수").toBe(exp.length);
    expect(got.map((g) => g.value)).toEqual(exp.map((e) => e.value));
    for (const [i, e] of exp.entries()) expect(got[i].text, `${i + 1}번째 정거장 이름`).toContain(e.name);
    expect(got.filter((g) => g.country === "KR").length).toBe(1);
    const pins = await tid(page, "route-pin").evaluateAll((els) => els.map((e) => ({ c: e.getAttribute("data-country"), v: Number(e.getAttribute("data-value")), side: e.getAttribute("data-side") })));
    expect(pins.length, "한국 뺀 정거장마다 핀").toBe(exp.length - 1);
    for (let i = 1; i < pins.length; i++) expect(pins[i].side, "핀 위 · 아래 번갈아").not.toBe(pins[i - 1].side);
    await expect(tid(page, "route-kr-tag")).toContainText("한국 100 기준");
  });

  test("같은 값인 이웃 나라로 옮겨도 비행기는 가만히(작업 0251) — 나라(카드 · 이름)만 바뀜", async ({ page }) => {
    test.skip(isPhone(page), "휴대폰(760 이하)은 세로 노선 — prices-route-mobile.spec.ts");
    test.skip(!(await ready(page)), "물가 자료 없음");
    const exp = expectedStops(await listPins(page));
    const k = exp.findIndex((e, i) => i > 0 && e.value === exp[i - 1].value);
    test.skip(k < 1, "값이 같은 이웃 나라가 없음");
    await stopsReady(page);
    await pickStop(page, exp, k - 1);
    const before = await planeX(page);
    const flipBefore = await tid(page, "route-plane").evaluate((e) => getComputedStyle(e.querySelector("svg") ?? e).transform);
    await tid(page, "route-stop").nth(k).click();
    // 옮겨 가는 동안 · 끝난 뒤 모두 비행기 가운데 x 가 그대로 · 좌우로 뒤집히지 않음
    for (let i = 0; i < 8; i++) {
      // 옮겨 가는 순간 비행기 칸이 잠깐 다시 그려져 상자를 못 읽을 수 있음(null) — 읽힌 순간의 값만 비교(작업 0268 · CI 흔들림)
      const b = await tid(page, "route-plane").boundingBox();
      if (b) expect(Math.abs(b.x + b.width / 2 - before), `옮겨 가는 중 ${i}`).toBeLessThanOrEqual(1.5);
      await page.waitForTimeout(100);
    }
    await expect(tid(page, "route-card-name")).toHaveText(exp[k].name, { timeout: 8000 });
    await expect.poll(async () => { const b = await tid(page, "route-plane").boundingBox(); return b ? Math.abs(b.x + b.width / 2 - before) : Number.POSITIVE_INFINITY; }, { message: "끝난 뒤 비행기 위치 변화(px)", timeout: 8000 }).toBeLessThanOrEqual(1.5);
    expect(await tid(page, "route-plane").evaluate((e) => getComputedStyle(e.querySelector("svg") ?? e).transform), "좌우 뒤집힘 없음").toBe(flipBefore);
  });

  test("통화로 거르기(/prices/currency/EUR · 작업 0481) — 노선 정거장이 걸러진 목록의 맨 위 나라들 + 한국 @wide", async ({ page }) => {
    test.skip(!(await ready(page, "/prices/currency/EUR")), "물가 자료 없음");
    test.skip((await tid(page, "price-bands").count()) === 0, "거른 목록이 비어 있음");
    await page.waitForTimeout(600);
    const exp = expectedStops(await listPins(page));
    const got = await stopsOf(page);
    expect(got.map((g) => g.value)).toEqual(exp.map((e) => e.value));
    for (const [i, e] of exp.entries()) expect(got[i].text).toContain(e.name);
  });
});
