// 작업 0643 (#935) — 휴대폰 통화 상세 · 여행 물가 · 직구 계산: 접은 칸 · "더 보기" 시트 · 값 유지 · 주소(#)로 열기 · 결과 줄 · 문서 길이 · 서버 HTML
import type { Meta, StoryObj } from "@storybook/react-vite";
import axe from "axe-core";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, userEvent, waitFor } from "storybook/test";
import { finishAnimations } from "../../../ui/stories/_play/clock";
import { BrowseLayout } from "@/features/currencies/browse/browse-layout";
import { CurrencyDetail } from "@/features/currencies/detail/currency-detail";
import { INPUT } from "@/features/currencies/fx-drivers/fx-drivers.fixture";
import { Calc } from "../calc/calc";
import { changes, detailOf, latestAll, signalList } from "../_fixtures/currencies";
import { CurrencyPage, onPath } from "../currencies/page";
import { Country, Prices, onPrices } from "../prices/page";
import { closeMore, doubledIds, moreRow, openMore } from "../_play/more";
import { byId, overflowX, rect } from "../_play/page";
import { custom } from "../_play/viewport";

const meta = { title: "운영/more/휴대폰 통화 · 물가 · 직구", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj;

const q = (name: string) => document.querySelector<HTMLElement>(`[data-testid="${name}"]`);
const id = (name: string) => byId(document.body, name);
const rows = () => [...document.querySelectorAll<HTMLElement>('[data-testid="more-row"]')].map((r) => r.dataset.row);
/** 페이지(시트 밖)에서 보이는 것 */
const seen = (name: string) => [...document.querySelectorAll<HTMLElement>(`[data-testid="${name}"]`)].filter((e) => e.checkVisibility() && !e.closest('[role="dialog"]'));
const locked = () => [document.documentElement, document.body].some((e) => getComputedStyle(e).overflow.includes("hidden"));
const noViolations = async (el: Element) => expect((await axe.run(el)).violations.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
const place = () => [document.documentElement.scrollHeight, Math.round(window.scrollY)];

const phone = custom(390, 844);
/** 지표까지 있는 달러 화면 */
const Usd = () => (
  <BrowseLayout latest={{ ok: true, data: latestAll }} signals={{ ok: true, data: signalList }} changes={{ ok: true, data: changes }}>
    <CurrencyDetail {...detailOf("USD")} drivers={INPUT} />
  </BrowseLayout>
);
const usd = { beforeEach: onPath("/currencies/USD"), render: () => <Usd /> };
const jpy = { beforeEach: onPath("/currencies/JPY"), render: () => <CurrencyPage code="JPY" /> };
const prices = { beforeEach: onPrices("/prices"), render: () => <Prices /> };
const calc = { beforeEach: onPath("/calc"), render: () => <Calc /> };

/** 통화 · 물건 값을 넣고 숫자가 멈출 때까지 (배송비 · 관세율 칸은 휴대폰에서 접혀 있음) */
async function enter(price: string) {
  const main = document.getElementById("main")!;
  await userEvent.selectOptions(main.querySelector<HTMLSelectElement>("#currency")!, "USD");
  const input = main.querySelector<HTMLInputElement>("#price")!;
  await userEvent.clear(input);
  if (price) await userEvent.type(input, price);
  await waitFor(() => expect(main.querySelectorAll('[data-testid="rolling-number"][data-state="rolling"]')).toHaveLength(0), { timeout: 8000 });
}

/** 보이는 칸 사이의 빈 자리가 24px 이하 — 본문 안에서 글 · 입력 · 테두리 상자를 위아래 띠로 모아 띠 사이를 잼 */
const gaps = () => {
  const main = document.getElementById("main")!;
  const boxes: [number, number, string][] = [];
  for (const e of main.querySelectorAll<HTMLElement>("*")) {
    if (!e.checkVisibility({ visibilityProperty: true }) || e.closest('[role="dialog"], [aria-hidden="true"], .sr-only')) continue;
    const s = getComputedStyle(e);
    const r = rect(e);
    if (r.width <= 1 || r.height <= 1) continue;
    // 값에 따라 줄 수가 바뀌는 큰 문장의 자리 잡기(min-height)는 칸으로 봄
    const drawn = parseFloat(s.minHeight) > 0 || parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderBottomWidth) > 0 || /^(INPUT|SELECT|BUTTON|svg|IMG)$/i.test(e.tagName) || [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim());
    if (drawn) boxes.push([r.top, r.bottom, (e.textContent ?? "").trim().slice(0, 20)]);
  }
  const bad: string[] = [];
  let bottom = 0;
  let last = "";
  // 색 띠(파랑 면)의 끝을 걸치는 빈 자리는 띠 안 · 밖을 따로 잼 (sdd: 각각 24px)
  const edges = [...main.querySelectorAll<HTMLElement>('[data-testid$="-band"]')].map((e) => rect(e).bottom);
  for (const [top, end, text] of boxes.sort((a, z) => a[0] - z[0])) {
    const edge = edges.find((y) => y > bottom && y < top);
    const space = edge ? Math.max(edge - bottom, top - edge) : top - bottom;
    if (bottom && space > 24.5) bad.push(`${Math.round(space)}px: ${last} → ${text}`);
    if (end > bottom) [bottom, last] = [end, text];
  }
  return bad;
};

const short: Story["play"] = async () => {
  await waitFor(() => expect(id("more-section")).toBeVisible());
  await finishAnimations();
  await waitFor(() => expect(document.documentElement.scrollHeight / 844, "문서 길이(장)").toBeLessThanOrEqual(2.8));
  await expect(overflowX()).toBeLessThanOrEqual(0);
  // 직구 큰 문장 ↔ 결과 줄 42px 은 12-08 사용자 결정 — 예외 (calc/fold.stories 가 잼)
  await expect(gaps().filter((g) => !/(받습니다|붙습니다) → /.test(g)), "칸 사이 여백 24px 이하").toEqual([]);
};
export const UsdShort: Story = { name: "통화 상세 · 2.8장 · 여백", ...phone, ...usd, play: short };
export const PricesShort: Story = { name: "여행 물가 · 2.8장 · 여백", ...phone, ...prices, play: short };
export const CalcShort: Story = { name: "직구 계산 · 2.8장 · 여백", ...phone, ...calc, play: short };

const oneLine = (e: Element) => rect(e).height < parseFloat(getComputedStyle(e).lineHeight) * 1.5;
/** 시트 제목: 319 이하는 1rem 한 줄 · 320 부터는 원래 크기 · 닫기 단추와 겹치지 않음 */
const titleFits = async (sheet: Element, row: string) => {
  const title = sheet.querySelector("h2")!;
  const size = parseFloat(getComputedStyle(title).fontSize);
  if (window.innerWidth < 320) {
    await expect(size, `${row}: 270 제목 크기`).toBe(16);
    await expect(oneLine(title), `${row}: 제목 한 줄`).toBe(true);
  } else await expect(size, `${row}: 제목 크기 그대로`).toBeGreaterThan(16);
  await expect(rect(title).right, `${row}: 닫기와 겹치지 않음`).toBeLessThanOrEqual(rect(byId(sheet, `more-${row}-close`)).left);
};
/** 수입물가 카드 "전달보다" 줄은 휴대폰에서 한 줄 */
const deltaFits = async (sheet: Element) => {
  const lines = [...sheet.querySelectorAll('[data-testid="import-kpi-dot"]')].map((dot) => dot.nextElementSibling!);
  await expect(lines.length, "전달보다 줄").toBeGreaterThan(0);
  for (const line of lines) await expect(oneLine(line), line.textContent!).toBe(true);
};

/** 줄마다 열고 — 같은 id 없음 · 접근성 · 시트 안에서 다른 시트 없음 · 닫아도 높이 · 위치 그대로 */
const eachSheet = (expected: string[], folded: string[]): Story["play"] => async () => {
  await waitFor(() => expect(id("more-section")).toBeVisible());
  await expect(rows()).toEqual(expected);
  for (const name of folded) await expect(seen(name), `접힘: ${name}`).toHaveLength(0);
  for (const [i, row] of expected.entries()) {
    moreRow(row).scrollIntoView({ block: "center" });
    await finishAnimations();
    const before = place();
    const sheet = await openMore(row);
    await finishAnimations();
    await titleFits(sheet, row);
    if (row === "import") await deltaFits(sheet);
    await expect(doubledIds(), `${row}: 같은 id 없음`).toEqual([]);
    await expect(sheet.querySelector('button[aria-haspopup="dialog"]'), `${row}: 시트 안에서 다른 시트를 열지 않음`).toBeNull();
    await expect(overflowX()).toBeLessThanOrEqual(0);
    await expect((await axe.run(sheet)).violations.map((v) => `${row} ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" , ")}`)).toEqual([]);
    await closeMore(row, (["close", "escape", "backdrop"] as const)[i % 3]);
    await expect(locked(), "스크롤 잠금 해제").toBe(false);
    await expect(place(), `${row}: 높이 · 위치 그대로`).toEqual(before);
  }
};
const USD_ROWS = ["converter", "year", "drivers", "browse"];
const USD_FOLDED = ["converter-card", "period-chart", "fx-drivers"];
export const Usd270: Story = { name: "통화 상세 · 270 · 시트 네 개", ...custom(270), ...usd, play: eachSheet(USD_ROWS, USD_FOLDED) };
export const Usd390: Story = { name: "통화 상세 · 390 · 시트 네 개", ...phone, ...usd, play: eachSheet(USD_ROWS, USD_FOLDED) };
export const Usd639: Story = { name: "통화 상세 · 639 · 시트 네 개", ...custom(639), ...usd, play: eachSheet(USD_ROWS, USD_FOLDED) };
export const Usd320: Story = { name: "통화 상세 · 320 · 시트 네 개", ...custom(320), ...usd, play: eachSheet(USD_ROWS, USD_FOLDED) };
export const Jpy390: Story = { name: "달러가 아닌 통화 · 지표 줄 없음", ...phone, ...jpy, play: eachSheet(["converter", "year", "browse"], ["converter-card"]) };
export const Prices270: Story = { name: "여행 물가 · 270 · 시트 두 개", ...custom(270), ...prices, play: eachSheet(["budget", "bands"], ["budget", "price-bands"]) };
export const Prices390: Story = { name: "여행 물가 · 390 · 시트 두 개", ...phone, ...prices, play: eachSheet(["budget", "bands"], ["budget", "price-bands"]) };
export const Calc270: Story = { name: "직구 · 270 · 시트 두 개", ...custom(270), ...calc, play: eachSheet(["detail", "import"], ["calc-result"]) };
export const Calc320: Story = { name: "직구 · 320 · 시트 두 개", ...custom(320), ...calc, play: eachSheet(["detail", "import"], ["calc-result"]) };
export const Calc390: Story = { name: "직구 · 390 · 시트 두 개", ...phone, ...calc, play: eachSheet(["detail", "import"], ["calc-result"]) };
export const Calc639: Story = { name: "직구 · 639 · 시트 두 개", ...custom(639), ...calc, play: eachSheet(["detail", "import"], ["calc-result"]) };

export const SheetScroll: Story = {
  name: "넘치는 시트는 Tab 으로 스크롤 칸에 갈 수 있음 · 첫 초점은 닫기",
  ...custom(270),
  ...calc,
  play: async () => {
    const sheet = await openMore("import");
    await waitFor(() => expect(q("more-import-close")).toHaveFocus());
    const area = sheet.querySelector<HTMLElement>('[role="group"][tabindex="0"]')!;
    await expect(area.scrollHeight, "넘치는 칸").toBeGreaterThan(area.clientHeight);
    await expect(area).toHaveAccessibleName("수입물가와 환율");
    await userEvent.tab();
    await expect(area).toHaveFocus();
    await closeMore("import");
  },
};

export const ConverterKeeps: Story = {
  name: "환전 금액 · 닫았다 열어도 그대로 · 시트의 그래프가 끝까지 그려짐",
  ...phone,
  ...usd,
  play: async () => {
    const input = (sheet: Element) => sheet.querySelector<HTMLInputElement>("input")!;
    let sheet = await openMore("converter");
    await userEvent.clear(input(sheet));
    await userEvent.type(input(sheet), "250");
    const typed = input(sheet).value;
    const board = byId(sheet, "converter-board").textContent;
    await closeMore("converter");
    sheet = await openMore("converter");
    await expect(input(sheet).value).toBe(typed);
    await expect(byId(sheet, "converter-board").textContent).toBe(board);
  },
};

export const PickInSheet: Story = {
  name: "둘러보기 시트에서 통화를 고르면 닫히고 잠금이 풀림",
  ...phone,
  ...usd,
  play: async () => {
    const sheet = await openMore("browse");
    await expect(sheet.querySelectorAll('[data-testid="currency-row"]').length).toBeGreaterThan(5);
    const link = sheet.querySelector<HTMLAnchorElement>('a[href="/currencies/JPY"]')!;
    link.scrollIntoView({ block: "center" });
    await userEvent.click(link);
    await waitFor(() => expect(q("more-browse")).toBeNull());
    await waitFor(() => expect(locked()).toBe(false));
  },
};

/** "다른 나라 통화 보기" 버튼 — 열고 닫기(✕ · Esc · 바깥) · 초점 복귀 · 통화 고르기 */
const bigButton = (width: number): Story => ({
  name: `다른 나라 통화 보기 · ${width} · ✕ · Esc · 바깥 · 고르기 · 초점 복귀`,
  ...custom(width, 844),
  ...usd,
  play: async () => {
    const button = id("currency-more");
    const panel = () => q("currency-sidebar");
    const open = async () => {
      button.scrollIntoView({ block: "center" });
      await userEvent.click(button);
      await waitFor(() => expect(panel()).toBeVisible());
      await expect(button).toHaveAttribute("aria-expanded", "true");
      await finishAnimations();
    };
    const closed = async () => {
      await waitFor(() => expect(panel()?.checkVisibility() ?? false).toBe(false), { timeout: 4000 });
      await waitFor(() => expect(locked()).toBe(false));
    };
    for (const how of ["close", "escape", "backdrop"]) {
      await open();
      if (how === "close") await userEvent.click(id("currency-sidebar-close"));
      else if (how === "escape") await userEvent.keyboard("{Escape}");
      else await userEvent.click(document.elementFromPoint(window.innerWidth < 640 ? window.innerWidth / 2 : 20, 10)!);
      await closed();
      await waitFor(() => expect(button, how).toHaveFocus());
    }
    await open();
    const link = panel()!.querySelector<HTMLAnchorElement>('a[href="/currencies/JPY"]')!;
    link.scrollIntoView({ block: "center" });
    await userEvent.click(link);
    await closed();
  },
});
export const BigButton390 = bigButton(390);
export const BigButton1280 = bigButton(1280);

export const BudgetKeeps: Story = {
  name: "하루 예산 · 닫았다 열어도 그대로",
  ...phone,
  ...prices,
  play: async () => {
    let sheet = await openMore("budget");
    const daily = () => sheet.querySelector<HTMLInputElement>("input")!;
    const start = byId(sheet, "budget-day").textContent;
    await userEvent.clear(daily());
    await userEvent.type(daily(), "70000");
    const value = daily().value;
    await expect(value.replaceAll(",", ""), "넣은 값").toBe("70000");
    await waitFor(() => expect(byId(sheet, "budget-day").textContent).not.toBe(start));
    const day = byId(sheet, "budget-day").textContent;
    await closeMore("budget");
    sheet = await openMore("budget");
    await expect(daily().value).toBe(value);
    await waitFor(() => expect(byId(sheet, "budget-day").textContent).toBe(day));
  },
};

/** 주소(#)로 들어오면 열림 · 닫으면 # 이 지워져 다시 열리지 않음 · 링크를 누르면 다시 열림 */
const byHash = (row: string): Story["play"] => async () => {
  await waitFor(() => expect(q(`more-${row}`)).toBeVisible());
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(q(`more-${row}`)).toBeNull());
  await expect(window.location.hash).toBe("");
  window.dispatchEvent(new HashChangeEvent("hashchange"));
  await new Promise((r) => setTimeout(r, 300));
  await expect(q(`more-${row}`), "저절로 다시 열리지 않음").toBeNull();
  const link = document.createElement("a");
  link.href = `${window.location.pathname}#${row === "import" ? "customs" : row}`;
  link.textContent = "바로 가기";
  document.getElementById("main")!.append(link);
  for (let n = 0; n < 2; n++) {
    await userEvent.click(link);
    await waitFor(() => expect(q(`more-${row}`)).toBeVisible());
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(q(`more-${row}`)).toBeNull());
  }
  link.remove();
};
/** 그 스토리에서만 주소에 # 을 붙임 */
const hashed = (hash: string, before: () => () => void) => () => {
  const done = before();
  window.history.replaceState(null, "", `#${hash}`);
  return () => {
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
    done();
  };
};
export const BudgetHash: Story = { name: "#budget 으로 열기", ...phone, ...prices, beforeEach: hashed("budget", onPrices("/prices")), play: byHash("budget") };
export const CustomsHash: Story = { name: "#customs 로 열기", ...phone, ...calc, beforeEach: hashed("customs", onPath("/calc")), play: byHash("import") };

const summary = (width: number): Story => ({
  name: `직구 결과 줄 · ${width} · 메뉴 아래 붙음 · 값에 따라 글만 바뀜 · 결과 시트`,
  ...custom(width, 844),
  ...calc,
  play: async () => {
    const line = id("calc-summary");
    await expect(line.tagName).toBe("BUTTON");
    await expect(line).toHaveAttribute("aria-haspopup", "dialog");
    await expect(line).toHaveAccessibleName(/원.*결과 보기|결과 보기/);
    const height = rect(line).height;
    await expect(height).toBeGreaterThanOrEqual(44);
    const texts = new Set<string>();
    for (const price of ["100", "99999999", ""]) {
      await enter(price);
      await expect(rect(line).height, "줄 높이 그대로").toBe(height);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      texts.add(line.textContent!);
    }
    await expect(texts.size).toBe(3);
    await enter("300");
    // 내려도 메뉴 바로 아래
    const nav = document.querySelector<HTMLElement>("header, nav")!;
    window.scrollTo(0, rect(line).top + window.scrollY + 200);
    await finishAnimations();
    await waitFor(() => expect(Math.abs(rect(line).top - rect(nav).bottom), "메뉴와 틈 0").toBeLessThanOrEqual(0.5));
    const before = place();
    await userEvent.click(line);
    await waitFor(() => expect(q("calc-result-sheet")).toBeVisible());
    await expect(line).toHaveAttribute("aria-expanded", "true");
    const sheet = id("calc-result-sheet");
    const card = seen("calc-result").length ? seen("calc-result")[0] : document.querySelector<HTMLElement>('[data-testid="calc-result"]')!;
    const amounts = (root: Element) => [...root.querySelectorAll('[data-testid="rolling-number"]')].filter((e) => !e.closest("[inert], [role=dialog] [inert]")).map((e) => `${e.getAttribute("data-slot")}=${e.getAttribute("aria-label") ?? e.textContent}`);
    await finishAnimations();
    await waitFor(() => expect(sheet.querySelectorAll('[data-testid="rolling-number"][data-state="rolling"]')).toHaveLength(0), { timeout: 8000 });
    await expect(amounts(sheet).length).toBeGreaterThan(2);
    await expect(amounts(sheet), "본문 카드와 같은 값").toEqual(amounts(card));
    await expect(doubledIds()).toEqual([]);
    await noViolations(sheet);
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(q("calc-result-sheet")).toBeNull());
    await waitFor(() => expect(line).toHaveFocus());
    await expect(place()).toEqual(before);
  },
});
export const Summary270 = summary(270);
export const Summary390 = summary(390);

export const DutyFromSheet: Story = {
  name: "시트에서 넣은 배송비 · 관세율이 결과 줄에 바로 반영 · 닫았다 열어도 그대로",
  ...phone,
  ...calc,
  play: async () => {
    const main = document.getElementById("main")!;
    await userEvent.selectOptions(main.querySelector("#currency")!, "USD");
    await userEvent.clear(main.querySelector("#price")!);
    await userEvent.type(main.querySelector("#price")!, "300");
    const line = id("calc-summary");
    const before = line.textContent;
    await openMore("detail");
    await userEvent.type(document.getElementById("sheet-duty")!, "8");
    await userEvent.type(document.getElementById("sheet-shipping")!, "20000");
    await waitFor(() => expect(line.textContent).not.toBe(before));
    await closeMore("detail");
    await openMore("detail");
    await expect(document.getElementById("sheet-duty")).toHaveValue("8");
    await expect((document.getElementById("sheet-shipping") as HTMLInputElement).value.replaceAll(",", "")).toBe("20000");
  },
};

export const CustomsFromResult: Story = {
  name: "결과 시트의 과세환율 보기 → 결과 시트를 닫고 수입물가 시트가 열림",
  ...phone,
  ...calc,
  play: async () => {
    await enter("300");
    await userEvent.click(id("calc-summary"));
    await waitFor(() => expect(q("calc-result-sheet")).toBeVisible());
    const link = id("calc-result-sheet").querySelector<HTMLAnchorElement>('a[href="#customs"]')!;
    link.scrollIntoView({ block: "center" });
    await userEvent.click(link);
    await waitFor(() => expect(q("more-import")).toBeVisible());
    await expect(q("calc-result-sheet")).toBeNull();
    await userEvent.keyboard("{Escape}");
    await waitFor(() => expect(q("more-import")).toBeNull());
    await waitFor(() => expect(locked()).toBe(false));
  },
};

export const Wide: Story = {
  name: "640 · 직구 · 결과 줄 · 더 보기 없음 · 카드가 보임",
  ...custom(640),
  ...calc,
  play: async () => {
    await waitFor(() => expect(seen("calc-result")).toHaveLength(1));
    await expect(id("calc-summary")).not.toBeVisible();
    await expect(id("more-section")).not.toBeVisible();
  },
};

export const InHtml: Story = {
  name: "접은 칸의 글이 서버 HTML 에 있음",
  render: () => <p>서버 HTML 확인</p>,
  play: async () => {
    const [c, p, k] = [<Usd key="c" />, <Prices key="p" />, <Calc key="k" />].map((page) => renderToStaticMarkup(page));
    for (const name of ["converter-card", "data-testid=\"currency-row\""]) await expect(c).toContain(name);
    for (const name of ["budget-day", "price-bands"]) await expect(p).toContain(name);
    for (const name of ["calc-result", "국제 배송비", "이번 주 과세환율"]) await expect(k).toContain(name);
  },
};

export const CountryKeeps: Story = {
  name: "나라 물가 상세는 예산 카드가 그대로 보임 (접지 않음)",
  ...phone,
  beforeEach: onPrices("/prices/JPN"),
  render: () => <Country code="JPN" />,
  play: async () => {
    await waitFor(() => expect(seen("budget")).toHaveLength(1));
    await expect(q("more-section")).toBeNull();
  },
};
