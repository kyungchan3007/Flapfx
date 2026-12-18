// 작업 0229 모션 1번(창밖으로 넘어가는 12달) — 여행 타이밍 /flights 새 구역 e2e · 테스트 먼저
//   기준: 스크린샷 .tmp/lead-motion-1119/02-flights-1.png · 참고 구현 .tmp/motion-pages/m-flights.js · 원본 시안 .tmp/motion-1119/window2/index.html
//   위치: hero(flights-hero) 바로 아래 새 구역 — hero.nextElementSibling = [data-testid="window-section"] · 그 다음이 작업 0234 의 항공권 출발일 달력(airfare-section) · 그 아래가 기존 flights-back · 날개 그림 없음
//   DOM 계약
//     window-section 안: 작은 제목 "창밖으로 보는 12달" · h2 "달마다 항공료 지수"(작업 0496 · 설명 글은 뺌)
//     창 [data-testid="window-view"] role="img" aria-label="비행기 창밖 풍경. N월, 계절 · 한마디" · data-state="closed|opening|open" (서버 그림 · JS 꺼짐 · 움직임 줄이기는 처음부터 open 이어도 됨)
//       덮개 [data-testid="window-shade"] — 창 안을 덮는 층 · 열릴 때 transform 으로 위로 올라감 (덮은 비율 = 덮개 상자와 창 상자가 겹친 세로 길이 ÷ 창 높이 · 닫힘 1 → 열림 0 · 투명도로 가리는 방식 아님)
//         서버가 그린 첫 그림부터 닫힘(CSS @media (scripting: enabled) and (prefers-reduced-motion: no-preference) 안에서만 · JS 꺼짐 · 움직임 줄이기는 열린 모양)
//     오른쪽(휴대폰은 아래): 글자판 [data-testid="window-flap"] 글 "11월"(aria-hidden · 한 자리 달은 "1월") · [data-testid="window-season"] "가을" + 작은 글 "늦가을 · 건초" · [data-testid="window-tag"] ("N월 가장 쌈" · "N월 가장 비쌈" · 그 밖 달은 글 없음)
//       라벨 "고른 달의 국제항공료 지수" · "국제항공료 지수 · 같은 달 평균" · 큰 숫자 [data-testid="window-value"] data-final="119.8" (소수 한 자리 · 달이 바뀌면 약 0.4초 카운트업 뒤 data-final 과 같은 글) · "2020년 = 100" · 비교 글 [data-testid="window-cmp"]
//       달 고르기 [data-testid="window-band"] role="group" aria-label="달 고르기" 안에 [data-testid="window-month"] 버튼(값이 있는 달마다) data-month=1~12 data-value="119.8" aria-pressed 이름 = 내용("N월 [가장 저렴한 달] 119.8 지수" · aria-label 없음) · [data-testid="window-replay"] 버튼 "↻ 다시 보기" · [data-testid="window-note"] 설명 글
//   값: 홈 12달 막대와 같은 계산(같은 달 평균) — 가장 싼 달 · 가장 비싼 달 · 높낮이 순서가 홈과 같음 (단위 테스트가 값 · 문구를 확인: lib/window-months.test.ts)
//   움직임: 처음부터 닫힌 채 시작 → 화면에 보이면 바로(0.6초 안) 올라감 · 닫히는 모습은 보이면 안 됨(다른 페이지에서 클라이언트 이동으로 와도) · '다시 보기'를 누를 때만 닫혔다 열림 → 1월부터 12월까지 지나 가장 싼 달에서 멈춤
//   자료 없음(지수를 못 받음)이면 구역이 없음 · 건너뜀(자료 조건) — 구현이 없어서 건너뛰지 않음(hero 의 flights-ticket 은 지금 화면에도 있음)
import { type Page, expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

const tid = (page: Page, id: string) => page.locator(`[data-testid="${id}"]`);
const SEASONS = [["겨울", "깊은 눈"], ["겨울", "녹는 눈"], ["봄", "새싹"], ["봄", "벚꽃"], ["봄", "신록 · 꽃밭"], ["여름", "물 댄 논"], ["여름", "장마 비"], ["여름", "한여름 뭉게구름"], ["가을", "익는 들"], ["가을", "단풍"], ["가을", "늦가을 · 건초"], ["겨울", "첫눈 · 불 켜진 집"]];

const ready = async (page: Page) => {
  await page.goto("/flights");
  return (await tid(page, "window-section").count()) > 0 || (await tid(page, "flights-ticket").count()) > 0;
};
const months = async (page: Page) =>
  tid(page, "window-month").evaluateAll((els) => els.map((e) => ({ m: Number(e.getAttribute("data-month")), v: e.getAttribute("data-value") ?? "" })));
const extremes = (ms: { m: number; v: string }[]) => {
  let low = ms[0], high = ms[0];
  for (const x of ms) { if (Number(x.v) < Number(low.v)) low = x; if (Number(x.v) >= Number(high.v)) high = x; }
  return { low: low.m, high: high.m };
};
const waitOpen = (page: Page, ms = 6000) => expect.poll(async () => tid(page, "window-view").getAttribute("data-state"), { timeout: ms }).toBe("open");

test.describe("여행 타이밍 — 창밖으로 보는 12달 (작업 0229 · 모션 1번)", () => {

  test("달 고르기 — 글자판 · 계절 · 꼬리표 · 큰 숫자(카운트업 뒤 같은 값) · 비교 글 · 눌림 표시 · 창 설명이 함께 바뀜 @wide @critical @smoke", async ({ page }) => {
    test.skip(!(await ready(page)), "지수 자료 없음");
    await waitOpen(page, 15000).catch(() => {});
    const ms = await months(page);
    const complete = ms.length === 12;
    const { low, high } = extremes(ms);
    const lowV = Number(ms.find((x) => x.m === low)!.v);
    const picks = [...new Set([ms[0].m, high, low, ms[Math.floor(ms.length / 2)].m, ms[ms.length - 1].m])];
    for (const m of picks) {
      await tid(page, "window-month").filter({ has: page.locator("xpath=.") }).and(page.locator(`[data-month="${m}"]`)).click();
      const v = ms.find((x) => x.m === m)!.v;
      const [season, desc] = SEASONS[m - 1];
      await expect(tid(page, "window-flap"), `${m}월 글자판`).toHaveText(`${m}월`, { timeout: 2000 });
      await expect(tid(page, "window-season")).toContainText(season);
      await expect(tid(page, "window-season")).toContainText(desc);
      await expect(tid(page, "window-value")).toHaveAttribute("data-final", v);
      await expect(tid(page, "window-value"), `${m}월 큰 숫자(카운트업 뒤)`).toHaveText(v, { timeout: 2000 });
      const tag = m === low ? "가장 저렴한 달" : m === high ? "가장 비싼 달" : "";
      await expect(tid(page, "window-tag")).toHaveText(tag);
      const diff = (Number(v) - lowV).toFixed(1);
      const span = complete ? "1년" : "받은 달";
      const cmp = m === low ? `${span === "1년" ? "1년 중" : "받은 달 중"} 가장 낮은 달` : m === high ? `${span === "1년" ? "1년 중" : "받은 달 중"} 가장 높은 달 · ${low}월보다 ${diff} 높음` : `${low}월보다 ${diff} 높음`;
      await expect(tid(page, "window-cmp")).toHaveText(cmp);
      const pressed = await tid(page, "window-month").evaluateAll((els) => els.filter((e) => e.getAttribute("aria-pressed") === "true").map((e) => Number(e.getAttribute("data-month"))));
      expect(pressed, `${m}월 눌림 표시`).toEqual([m]);
      await expect(tid(page, "window-view")).toHaveAttribute("aria-label", `비행기 창밖 풍경. ${m}월, ${season} · ${desc}`);
      const mbtn = tid(page, "window-month").and(page.locator(`[data-month="${m}"]`));
      // 작업 0615: 이번 달(사이트를 만든 시각의 달)이면 이름에 "이번 달" — 넓은 화면은 막대 위 글 · 휴대폰은 꼬리표("이번 달 · 최저"처럼 합침)
      const isNow = (await mbtn.locator(".wm-now").count()) > 0;
      const nowShown = isNow && (await mbtn.locator(".wm-now").isVisible());
      const rowTag = !isNow ? tag : tag === "" ? "이번 달" : `이번 달 · ${m === low ? "최저" : "최고"}`;
      const shown = [nowShown ? "이번 달" : "", (await mbtn.locator(".wm-tag").isVisible()) ? rowTag : ""].filter(Boolean).map((t) => `${t} `).join("");
      await expect(mbtn).toHaveAccessibleName(`${m}월 ${shown}${v} 지수`); // 작업 0498: aria-label 없이 버튼 내용이 이름 · 보이는 글 순서 그대로 + 끝에 "지수"
    }
  });
});
