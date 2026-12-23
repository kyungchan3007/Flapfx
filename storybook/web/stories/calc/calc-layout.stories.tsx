// 직구 본문 배치 · 간격 · 색 — e2e calc-blue · calc-gap · calc-design · calc-title · calc-redesign · calc-combined · copy-dash · pages 에서 옮김 (작업 0508)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent, userEvent, waitFor, within } from "storybook/test";
import { calcFaq } from "@/features/import-calc/calc-faq";
import { colorIn, contrast } from "../_play/color";
import { faqSection, faqWorks } from "../_play/faq";
import { byId, overflowX, rect, round } from "../_play/page";
import { closeMore, openMore } from "../_play/more";
import { at, custom, pixel } from "../_play/viewport";
import { Calc, HIDDEN, closeResult, enter, liveRows, openResult, setDuty } from "./calc";

const meta = { title: "운영/calc/배치", parameters: { layout: "fullscreen" }, render: () => <Calc /> } satisfies Meta;
export default meta;

type Story = StoryObj;
type Play = NonNullable<Story["play"]>;

const phone = () => window.innerWidth < 640;
const h1 = (c: Element) => c.querySelector("h1")!;
const docTop = (c: Element, id: string) => rect(byId(c, id)).top + window.scrollY;
const frames = () => new Promise((r) => setTimeout(r, 300));
/** 휴대폰에서는 결과 카드 · 수입물가가 접혀 있어 결과 줄 · 질문으로 잼 (작업 0643) */
const resultBox = (c: Element) => byId(c, phone() ? "calc-summary" : "calc-result");
const belowBox = (c: Element) => (phone() ? faqSection("calc-faq")! : byId(c, "import-price-section"));
const route = (c: HTMLElement) => within(within(c).getByRole("radiogroup", { name: "보내는 곳" })).getAllByRole("radio");

// 파랑 띠에 카드가 걸침 · 배치 순서 · 색 · 대비 · 안내 한 줄 · 그림자
const blue: Play = async ({ canvasElement: c }) => {
  await frames();
  const pin = colorIn(c, "var(--hav-pin-cheap)");
  const section = c.querySelector("section[aria-labelledby=calc-title]")!;
  await expect(getComputedStyle(h1(c)).color).toBe(colorIn(section, "var(--hav-fg)"));
  await expect(getComputedStyle(h1(c).querySelector("span")!).color).toBe(colorIn(section, "var(--hav-accent)"));
  await expect(c.textContent).not.toContain("물건 값을 넣으면 면세 한도 안인지 바로 알려 드립니다");
  await expect(contrast(getComputedStyle(section.querySelector("p")!).color, pin)).toBeGreaterThanOrEqual(4.5);

  const bandBottom = rect(byId(c, "calc-band")).bottom;
  for (const id of phone() ? ["calc-input"] : ["calc-input", "calc-result"]) {
    await expect(rect(byId(c, id)).top).toBeLessThan(bandBottom - 40);
    await expect(rect(byId(c, id)).bottom).toBeGreaterThan(bandBottom + 40);
  }
  await expect(getComputedStyle(byId(c, "calc-input")).boxShadow).not.toBe("none");
  if (phone()) {
    const summary = getComputedStyle(byId(c, "calc-summary"));
    await expect(byId(c, "calc-summary")).toBeVisible();
    await expect(contrast(summary.color, summary.backgroundColor)).toBeGreaterThanOrEqual(4.5);
  }

  const hint = [...byId(c, "calc-input").querySelector('label[for="price"]')!.parentElement!.parentElement!.querySelectorAll("p")].at(-1)!;
  await expect(rect(hint).height).toBeLessThanOrEqual(24);
  await expect(rect(c.querySelector("#route-label")!).top - rect(hint).bottom).toBeGreaterThanOrEqual(0);

  // 휴대폰은 결과 카드 · 수입물가 · 과세환율이 접혀 있음 (작업 0643)
  if (phone()) {
    for (const id of ["calc-result", "import-price-section", "customs-section"]) await expect(byId(c, id)).not.toBeVisible();
    return;
  }
  const [input, result, imports, customs] = ["calc-input", "calc-result", "import-price-section", "customs-section"].map((id) => rect(byId(c, id)));
  await expect(input.bottom).toBeLessThanOrEqual(imports.top + 1);
  await expect(result.bottom).toBeLessThanOrEqual(imports.top + 1);
  await expect(customs.top).toBeGreaterThanOrEqual(imports.top - 1);
  await expect(customs.bottom).toBeLessThanOrEqual(imports.bottom + 1);
  {
    await expect(input.left).toBeLessThan(result.left);
    await expect(Math.abs(imports.left - input.left)).toBeLessThan(2);
    await expect(Math.abs(imports.right - result.right)).toBeLessThan(2);
    await expect(customs.left).toBeGreaterThan(imports.left + 200);
    await expect(result.height).toBeGreaterThanOrEqual(input.height - 2);
  }
};

// 세금이 붙는 문장에서도 제목 글자가 파랑 면 위에서 읽힘
const taxTitle = async (c: HTMLElement) => {
  await enter(c, "350", "8");
  await waitFor(() => expect(h1(c).textContent).toContain("붙습니다"));
  const pin = colorIn(c, "var(--hav-pin-cheap)");
  for (const el of [h1(c), ...h1(c).querySelectorAll("span")]) await expect(contrast(getComputedStyle(el).color, pin)).toBeGreaterThanOrEqual(4.5);
};

export const Wide: Story = {
  name: "넓은 화면 · 파랑 띠 · 색 · 배치",
  globals: at(1280),
  play: async (ctx) => {
    await blue(ctx);
    await taxTitle(ctx.canvasElement);
  },
};
export const Phone: Story = {
  name: "휴대폰 · 파랑 띠 · 색 · 배치",
  ...pixel,
  play: async (ctx) => {
    const c = ctx.canvasElement;
    await blue(ctx);
    // 결과 카드(시트 안) 아래에 빈칸이 남지 않음
    const card = await openResult();
    const note = within(card).getByText("예상 금액입니다 · 세금은 통관 때 확정", { ignore: HIDDEN });
    await expect(rect(card).bottom - rect(note).bottom).toBeLessThanOrEqual(84);
    await closeResult();
    // 제목 ~ 설명 사이가 작고 값을 바꿔도 그대로 · 수입물가 숫자 카드 두 장 나란히
    const lede = () => rect(c.querySelector("main section p")!).top;
    const before = lede();
    await expect(before - rect(h1(c)).bottom).toBeLessThanOrEqual(24);
    await userEvent.clear(c.querySelector<HTMLInputElement>("#price")!);
    await userEvent.type(c.querySelector<HTMLInputElement>("#price")!, "250");
    await expect(Math.abs(lede() - before)).toBeLessThanOrEqual(1);
    const sheet = await openMore("import");
    const [k0, k1] = [...sheet.querySelectorAll('[data-testid="import-kpi"]')].map(rect);
    await expect(Math.abs(k0.top - k1.top)).toBeLessThan(2);
    await expect(k1.left).toBeGreaterThan(k0.right - 1);
    await closeMore("import");
    await taxTitle(c);
  },
};

// 입력 카드 세 구역 · 선 두 줄 · 간격 · 두 카드 아래 선 (1280) · 제목 ~ 카드 여백 · 결과 카드 최소 높이
export const InputCard: Story = {
  name: "입력 카드 구역 간격",
  globals: at(1280),
  play: async ({ canvasElement: c }) => {
    await frames();
    const form = byId(c, "calc-input");
    for (const title of ["물건", "보내는 곳", "더 정확하게 (선택)"]) await expect(within(form).getAllByText(title, { exact: true })[0]).toBeVisible();
    const kids = [...form.children];
    await expect(kids).toHaveLength(5);
    const lines = kids.filter((k) => k.children.length === 0);
    await expect(lines).toHaveLength(2);
    for (const line of lines) await expect(rect(line).height).toBeLessThanOrEqual(2);
    const [s1, s2, s3] = [kids[0], kids[2], kids[4]].map(rect);
    const [l1, l2] = lines.map(rect);
    const gaps = [l1.top - s1.bottom, s2.top - l1.bottom, l2.top - s2.bottom, s3.top - l2.bottom];
    await expect(Math.max(...gaps) - Math.min(...gaps)).toBeLessThanOrEqual(1);
    await expect(Math.min(...gaps)).toBeGreaterThanOrEqual(19);
    const [o1, o2] = [...form.querySelectorAll('[role="radiogroup"] > label')].map(rect);
    await expect(Math.abs(o2.top - o1.bottom - 8)).toBeLessThanOrEqual(1);
    await expect(Math.abs(rect(form).bottom - rect(byId(c, "calc-result")).bottom)).toBeLessThanOrEqual(1);
    // 제목 아래 ~ 카드 위 약 56px
    await expect(Math.abs(rect(form).top - rect(h1(c)).bottom - 56)).toBeLessThanOrEqual(14);
  },
};

// 결과 카드 최소 높이 (오류가 있어도)
const minHeight = (min: number): Play => async ({ canvasElement: c }) => {
  await frames();
  const wide = window.innerWidth >= 1024;
  const height = () => rect(byId(c, "calc-result")).height;
  await expect(byId(c, "calc-result")).toBeVisible();
  await expect(height()).toBeGreaterThanOrEqual(min - 0.5);
  await expect(height()).toBeLessThanOrEqual(Math.max(min + 8, wide ? rect(byId(c, "calc-input")).height + 1 : 0));
  await userEvent.clear(c.querySelector<HTMLInputElement>("#price")!);
  await userEvent.type(c.querySelector<HTMLInputElement>("#price")!, "0");
  await waitFor(() => expect(byId(c, "calc-result").textContent).toContain("물건 값은 0보다 커야 합니다"));
  await expect(height()).toBeGreaterThanOrEqual(min - 0.5);
};
export const MinWide: Story = { name: "결과 카드 최소 높이 1280", globals: at(1280), play: minHeight(580.8) };
export const MinPhone: Story = {
  name: "412 · 결과 카드는 접히고 오류는 결과 줄에 보임",
  ...pixel,
  play: async ({ canvasElement: c }) => {
    await frames();
    await expect(byId(c, "calc-result")).not.toBeVisible();
    await userEvent.clear(c.querySelector<HTMLInputElement>("#price")!);
    await userEvent.type(c.querySelector<HTMLInputElement>("#price")!, "0");
    await waitFor(() => expect(byId(c, "calc-summary").textContent).toContain("물건 값은 0보다 커야 합니다"));
    const card = await openResult();
    await expect(card.textContent).toContain("물건 값은 0보다 커야 합니다");
    await closeResult();
  },
};

// 391px — 결과 카드는 바깥에서 자름 · 가장 큰 금액에도 폭 그대로 · 화면 안
export const Clip391: Story = {
  name: "391 · 큰 금액에도 카드 폭 그대로",
  ...custom(391),
  play: async ({ canvasElement: c }) => {
    const card = byId(c, "calc-result");
    const before = rect(card);
    // 잘림 · 폭만 보므로 값을 한 번에 넣고, 굴림은 일정 간격으로만 확인 — 10자리 띠를 글자마다 다시 그리면 CI 에서 시간 초과 (작업 0514 · 0552)
    await userEvent.selectOptions(c.querySelector<HTMLSelectElement>("#currency")!, "USD");
    await fireEvent.input(c.querySelector("#price")!, { target: { value: "9999999999" } });
    await fireEvent.input(c.querySelector("#duty")!, { target: { value: "100" } });
    for (let i = 0; i < 60 && card.querySelector('[data-testid="rolling-number"][data-state="rolling"]'); i++) await new Promise((r) => setTimeout(r, 200));
    await expect(getComputedStyle(card).overflow).toBe("hidden");
    await expect(Math.abs(rect(card).width - before.width)).toBeLessThanOrEqual(1);
    await expect(rect(card).left).toBeGreaterThanOrEqual(0);
    await expect(rect(card).right).toBeLessThanOrEqual(391);
  },
};

// 작업 0574 — 결과 카드 위쪽 큰 합계 숫자: 가장 큰 금액에서 끝("원")까지 카드 안 한 줄에 보임 · 보통 금액은 글자 크기 그대로 (기능 테스트)
const setAmount = async (c: HTMLElement, price: string, duty: string) => {
  await userEvent.selectOptions(c.querySelector<HTMLSelectElement>("#currency")!, "USD");
  await fireEvent.input(c.querySelector("#price")!, { target: { value: price } });
  await fireEvent.input(c.querySelector("#duty")!, { target: { value: duty } });
  await frames();
  const card = byId(c, "calc-result");
  for (let i = 0; i < 60 && card.querySelector('[data-testid="rolling-number"][data-state="rolling"]'); i++) await new Promise((r) => setTimeout(r, 200));
};
const bigNumber = (c: Element) => byId(c, "calc-result").querySelector<HTMLElement>('[data-testid="rolling-number"][data-slot="big"]')!;
/** 큰 숫자의 끝(원)이 숫자 칸(p) · 카드 안에 있음 — 칸이 넘친 부분을 카드가 가려도 잡음 */
const bigFits: Play = async ({ canvasElement: c }) => {
  await setAmount(c, "9999999999", "100");
  const big = bigNumber(c);
  const box = big.closest("p")!;
  const end = big.querySelector('[data-testid="roll-suffix"]')!;
  await expect(box.scrollWidth).toBeLessThanOrEqual(box.clientWidth + 1);
  await expect(rect(end).right).toBeLessThanOrEqual(rect(box).right + 1);
  await expect(rect(big).left).toBeGreaterThanOrEqual(rect(box).left - 1);
  await expect(rect(end).right).toBeLessThanOrEqual(rect(byId(c, "calc-result")).right);
  await expect(rect(big).height).toBeLessThanOrEqual(rect(box).height + 1); // 한 줄
};
export const BigFit1024: Story = { name: "1024 · 가장 큰 금액도 큰 숫자 끝까지 보임", ...custom(1024), play: bigFits };
export const BigFit1200: Story = { name: "1200 · 가장 큰 금액도 큰 숫자 끝까지 보임", ...custom(1200), play: bigFits };
export const BigFit1340: Story = { name: "1340 · 가장 큰 금액도 큰 숫자 끝까지 보임", ...custom(1340), play: bigFits };

// 보통 금액($350 · 관세 8%)의 큰 숫자 글자 크기는 지금 그대로 — clamp(2.25rem, 6vw, 3.5rem) = 36 ~ 56px
const normalSize: Play = async ({ canvasElement: c }) => {
  await setAmount(c, "350", "8");
  const want = Math.min(56, Math.max(36, window.innerWidth * 0.06));
  await expect(Math.abs(parseFloat(getComputedStyle(bigNumber(c).closest("p")!).fontSize) - want)).toBeLessThanOrEqual(0.5);
};
export const NormalSize768: Story = { name: "768 · 보통 금액 큰 숫자 글자 크기 그대로", ...custom(768), play: normalSize };
export const NormalSize1024: Story = { name: "1024 · 보통 금액 큰 숫자 글자 크기 그대로", ...custom(1024), play: normalSize };
export const NormalSize1200: Story = { name: "1200 · 보통 금액 큰 숫자 글자 크기 그대로", ...custom(1200), play: normalSize };
export const NormalSize1340: Story = { name: "1340 · 보통 금액 큰 숫자 글자 크기 그대로", ...custom(1340), play: normalSize };

// 어떤 문장이어도 카드 · 아래 구간 위치 고정 (제목 두 줄까지 ±1px)
const STATES: [string, string, 0 | 1, string, RegExp][] = [
  ["180", "", 0, "USD", /세금 없이 받습니다/],
  ["29000", "", 0, "JPY", /세금 없이 받습니다/],
  ["350", "", 0, "USD", /관세율을 넣어 보세요/],
  ["350", "8", 0, "USD", /세금 약 [\d,.]+((만|억|조) )?원이 붙습니다/],
  ["99999999", "20", 0, "USD", /세금 약 [\d,.]+((만|억|조) )?원이 붙습니다/],
  ["", "", 0, "USD", /물건 값을 넣어 보세요/],
  ["0", "", 0, "USD", /입력한 값을 확인해 주세요/],
];
const titleLines = (el: Element) => {
  const range = document.createRange();
  range.selectNodeContents(el);
  return new Set([...range.getClientRects()].filter((x) => x.width > 2).map((x) => Math.round(x.top / 8))).size;
};
const titleStable: Play = async ({ canvasElement: c }) => {
  const w = window.innerWidth;
  await frames();
  const top = () => rect(belowBox(c)).top + window.scrollY;
  const [card0, below0] = [docTop(c, "calc-input"), top()];
  const counts: number[] = [];
  const fill = async (selector: string, text: string) => {
    const el = c.querySelector<HTMLInputElement>(selector)!;
    await userEvent.clear(el);
    if (text) await userEvent.type(el, text);
  };
  for (const [price, duty, from, currency, text] of STATES) {
    await userEvent.selectOptions(c.querySelector<HTMLSelectElement>("#currency")!, currency);
    await userEvent.click(route(c)[from]);
    await fill("#price", price);
    await setDuty(c, duty);
    await waitFor(() => expect(h1(c).textContent).toMatch(text));
    const n = titleLines(h1(c));
    counts.push(n);
    const tolerance = n <= 2 ? 1 : 120;
    await expect(Math.abs(docTop(c, "calc-input") - card0)).toBeLessThanOrEqual(tolerance);
    await expect(Math.abs(top() - below0)).toBeLessThanOrEqual(tolerance);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  }
  const max = Math.max(...counts);
  if (w < 640) await expect(max).toBeGreaterThan(Math.min(...counts));
  if (w >= 768) await expect(max).toBe(1);
  if (w >= 640) await expect(max).toBeLessThanOrEqual(2);
  await fill("#price", "180");
  const size = parseFloat(getComputedStyle(h1(c)).fontSize);
  const extra = rect(byId(c, "calc-input")).top - rect(h1(c)).bottom;
  await expect(extra).toBeLessThanOrEqual((w < 640 ? 116 : 60) + (max - 1) * size * 1.4 + 2);
  await expect(extra).toBeGreaterThan(0);
};
export const Title1280: Story = { name: "제목 문장 고정 1280", globals: at(1280), play: titleStable };
export const Title768: Story = { name: "제목 문장 고정 768", globals: at(768), play: titleStable };
export const Title640: Story = { name: "제목 문장 고정 640", ...custom(640), play: titleStable };
export const Title390: Story = { name: "제목 문장 고정 390", globals: at(390), play: titleStable };
export const Title389: Story = { name: "제목 문장 고정 389", ...custom(389), play: titleStable };
export const Title270: Story = { name: "제목 문장 고정 270", globals: at(270), play: titleStable };

// 값을 바꿔도(보내는 곳 · 결과 · 한도 넘음 · 빈 값 · 오류 · 예시 표시) 입력 · 결과 칸 높이와 아래 칸 위치가 그대로
const sizes = (c: Element) => {
  const [input, result, below] = [byId(c, "calc-input"), resultBox(c), belowBox(c)].map(rect);
  return [round(input.height), round(result.height), round(below.top - input.top)];
};
const rows = (c: Element) => {
  const top = rect(byId(c, "calc-result")).top;
  return liveRows(byId(c, "calc-result")).map((r) => Math.round(rect(r).top - top));
};
const fixedSize: Play = async ({ canvasElement: c }) => {
  await frames();
  const first = sizes(c);
  const same = async () => {
    await frames();
    for (const [i, v] of sizes(c).entries()) await expect(Math.abs(v - first[i])).toBeLessThanOrEqual(1);
  };
  // 예시 표시가 사라져도 그대로
  await expect(byId(c, "calc-example")).toBeVisible();
  await enter(c, "200");
  await expect(c.querySelector('[data-testid="calc-example"]')).toBeNull();
  await same();
  // 200 → 201: 결과 카드 안 줄 위치가 같음
  await waitFor(() => expect(byId(c, "calc-result").textContent).toContain("면세 한도"));
  const inside = rows(c);
  await enter(c, "201");
  await waitFor(() => expect(byId(c, "calc-result").textContent).toContain("세금 붙음"));
  await expect(inside).toHaveLength(6);
  // 줄 자리 비교는 e2e 가 보던 폭(1280 · 412)만 옮김
  if (window.innerWidth === 1280 || window.innerWidth === 412) await expect(rows(c)).toEqual(inside);
  await same();
  for (const value of ["250", "abc", "", "99999999", "180"]) {
    await enter(c, value, value === "250" ? "8" : "");
    await same();
  }
  await userEvent.type(c.querySelector<HTMLInputElement>("#shipping")!, "xyz");
  await same();
  await userEvent.click(route(c)[1]);
  await same();
};
export const FixedWide: Story = { name: "값을 바꿔도 칸 크기 고정 1280", globals: at(1280), play: fixedSize };
export const Fixed1024: Story = { name: "값을 바꿔도 칸 크기 고정 1024", ...custom(1024), play: fixedSize };
export const Fixed768: Story = { name: "값을 바꿔도 칸 크기 고정 768", globals: at(768), play: fixedSize };
export const FixedPhone: Story = { name: "값을 바꿔도 칸 크기 고정 412", ...pixel, play: fixedSize };
export const Example390: Story = {
  name: "예시 표시가 사라져도 입력 카드 높이 그대로 390",
  globals: at(390),
  play: async ({ canvasElement: c }) => {
    await frames();
    const height = () => rect(byId(c, "calc-input")).height;
    const first = height();
    await expect(byId(c, "calc-example")).toBeVisible();
    await enter(c, "350");
    await expect(c.querySelector('[data-testid="calc-example"]')).toBeNull();
    await expect(Math.abs(height() - first)).toBeLessThanOrEqual(1);
    await userEvent.type(c.querySelector<HTMLInputElement>("#shipping")!, "xyz");
    await frames();
    await expect(Math.abs(height() - first)).toBeLessThanOrEqual(1);
  },
};

// 작업 0584 — 결과 카드 높이 고정을 여러 폭에서: 빈 상태 · 한도 안 · 넘음 · 가장 큰 금액 · 오류 사이에 카드 높이 · 아래 구간 위치가 그대로
//   합산 문장이 뜰 때 카드가 늘어나는 것은 전과 같은 동작이라 보지 않음
//   값은 한 번에 넣음(글자마다 다시 그리면 좁은 폭에서 CI 시간 초과)
const put = async (c: HTMLElement, price: string, duty: string) => {
  await fireEvent.input(c.querySelector("#price")!, { target: { value: price } });
  await fireEvent.input(c.querySelector("#duty")!, { target: { value: duty } });
};
const settle = async (c: HTMLElement) => {
  const card = byId(c, "calc-result");
  for (let i = 0; i < 40; i++) {
    (card.getAnimations({ subtree: true }) as Animation[]).forEach((a) => a.finish());
    await frames();
    if (!card.querySelector('[data-testid="rolling-number"][data-state="rolling"]')) return;
  }
};
const place = (c: Element) => {
  const [result, below] = [resultBox(c), belowBox(c)].map(rect);
  return [round(result.height), round(below.top - result.top)];
};
const allStates: Play = async ({ canvasElement: c }) => {
  await userEvent.selectOptions(c.querySelector<HTMLSelectElement>("#currency")!, "USD");
  await put(c, "", "");
  await settle(c);
  const first = place(c);
  const same = async (state: string) => {
    await settle(c);
    for (const [i, v] of place(c).entries()) await expect(Math.abs(v - first[i]), `${state} · ${i ? "아래 구간 위치" : "카드 높이"}`).toBeLessThanOrEqual(1);
    await expect(overflowX(), state).toBeLessThanOrEqual(0);
  };
  for (const [state, price, duty] of [["한도 안", "100", ""], ["넘음 · 관세율 없음", "350", ""], ["넘음", "350", "8"], ["가장 큰 금액", "9999999999", "100"], ["가장 큰 금액 · 관세율 없음", "9999999999", ""], ["오류", "0", ""]]) {
    await put(c, price, duty);
    await same(state);
  }
};
export const States270: Story = { name: "모든 상태에서 결과 카드 높이 고정 270", globals: at(270), play: allStates };
export const States320: Story = { name: "모든 상태에서 결과 카드 높이 고정 320", ...custom(320), play: allStates };
export const States412: Story = { name: "모든 상태에서 결과 카드 높이 고정 412", ...pixel, play: allStates };
export const States640: Story = { name: "모든 상태에서 결과 카드 높이 고정 640", ...custom(640), play: allStates };
export const States900: Story = { name: "모든 상태에서 결과 카드 높이 고정 900", ...custom(900), play: allStates };
export const States1280: Story = { name: "모든 상태에서 결과 카드 높이 고정 1280", globals: at(1280), play: allStates };

// 높이를 잡는 숨긴 층은 보이지도, 읽히지도, 눌리지도 않음
export const HiddenLayer: Story = {
  name: "숨긴 높이 층은 읽기 · 초점 · 클릭에서 빠짐",
  globals: at(768), // 휴대폰은 본문 카드가 접힘 (작업 0643)
  play: async ({ canvasElement: c }) => {
    await enter(c, "350", "8");
    const card = byId(c, "calc-result");
    const layers = card.querySelectorAll<HTMLElement>('[inert][aria-hidden="true"]');
    await expect(layers).toHaveLength(1);
    const layer = layers[0];
    await expect(getComputedStyle(layer).visibility).toBe("hidden");
    await expect(layer.querySelectorAll('[data-testid], [aria-live]')).toHaveLength(0);
    await expect(rect(card).height).toBeGreaterThanOrEqual(rect(layer).height - 0.5);
    await expect(within(card).getAllByRole("navigation", { name: "다음에 볼 것" })).toHaveLength(1);
    await expect(within(card).getAllByRole("link")).toHaveLength(2);
    await expect(liveRows(card)).toHaveLength(6);
  },
};

// 작업 0619 — 크기 맞춤용 금액 · 날짜는 그림(CSS)으로만 · 화면의 글(검색 · AI 가 읽는 것)에 남지 않음
export const HiddenLayerText: Story = {
  name: "숨긴 높이 층의 글에 크기 맞춤용 금액 · 날짜가 없음",
  globals: at(390),
  play: async ({ canvasElement: c }) => {
    const layer = await waitFor(() => byId(c, "calc-result").querySelector<HTMLElement>('[inert][aria-hidden="true"]')!);
    await expect(layer.textContent).not.toMatch(/\d{1,3}(,\d{3})+/);
    await expect(layer.textContent).not.toMatch(/\d{4}-\d{2}-\d{2}|\d{2}-\d{2}/);
    const drawn = [...layer.querySelectorAll<HTMLElement>("[data-text]")];
    await expect(drawn.length).toBeGreaterThan(0);
    for (const el of drawn) await expect(getComputedStyle(el, "::before").content).toBe(JSON.stringify(el.dataset.text));
  },
};

// 작업 0620 — 과세환율 구역 다음의 자주 묻는 질문
const faq: Play = async ({ canvasElement: c }) => {
  await faqWorks("calc-faq", calcFaq());
  await expect(rect(faqSection("calc-faq")!).top).toBeGreaterThanOrEqual(rect(byId(c, "customs-section")).bottom - 1);
};
export const Faq: Story = { name: "자주 묻는 질문 — 셋 · 앞 둘 펼침 · 키보드 · 과세환율 아래", globals: at(1280), play: faq };
export const Faq270: Story = { name: "270 · 자주 묻는 질문 — 모두 닫힘 · 넘침 없음", globals: at(270), play: faq };
