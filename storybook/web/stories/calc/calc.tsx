// 직구 계산 본문 + 입력 도구 (작업 0508)
import { expect, userEvent, waitFor } from "storybook/test";
import { CalcPage } from "@/features/import-calc/calc-page";
import { customs, customsTrend, importPrice, latest, usdMonths } from "../_fixtures/fx";

/** rates: 이 스토리에만 더 둘 통화 */
export const Calc = ({ rates = [] }: { rates?: typeof latest.rates }) => <CalcPage latest={{ ok: true, data: { ...latest, rates: [...latest.rates, ...rates] } }} customs={customs} trend={customsTrend} usdMonths={usdMonths} importPrice={importPrice} />;

const input = (root: Element, selector: string) => root.querySelector<HTMLInputElement>(selector)!;
async function fill(el: HTMLInputElement, text: string) {
  await userEvent.clear(el);
  if (text) await userEvent.type(el, text);
}
/** 통화 USD · 물건 값 · 관세율을 넣고 숫자가 멈출 때까지 기다림 */
export async function enter(root: Element, price: string, duty = "") {
  await userEvent.selectOptions(root.querySelector<HTMLSelectElement>("#currency")!, "USD");
  await fill(input(root, "#price"), price);
  await fill(input(root, "#duty"), duty);
  await waitFor(() => expect(root.querySelectorAll('[data-testid="calc-result"] [data-testid="rolling-number"][data-state="rolling"]')).toHaveLength(0), { timeout: 8000 });
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}
export const slot = (root: Element, name: string) => root.querySelector<HTMLElement>(`[data-testid="calc-result"] [data-testid="rolling-number"][data-slot="${name}"]`);
/** 작업 0584: 결과 카드의 보이는 층만 — 숨긴 높이 층([inert])의 같은 글 · 줄은 뺌 */
export const HIDDEN = "[inert], [inert] *, script, style";
export const liveRows = (card: Element) => [...card.querySelectorAll("dl > div")].filter((r) => !r.closest("[inert]"));
