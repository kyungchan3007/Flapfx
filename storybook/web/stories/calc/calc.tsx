// 직구 계산 본문 + 입력 도구 (작업 0508)
import { expect, userEvent, waitFor } from "storybook/test";
import { CalcPage } from "@/features/import-calc/calc-page";
import { closeMore, moreRow, openMore } from "../_play/more";
import { customs, customsTrend, importPrice, latest, usdMonths } from "../_fixtures/fx";

/** rates: 이 스토리에만 더 둘 통화 */
export const Calc = ({ rates = [] }: { rates?: typeof latest.rates }) => <CalcPage latest={{ ok: true, data: { ...latest, rates: [...latest.rates, ...rates] } }} customs={customs} trend={customsTrend} usdMonths={usdMonths} importPrice={importPrice} />;

const input = (root: Element, selector: string) => root.querySelector<HTMLInputElement>(selector)!;
async function fill(el: HTMLInputElement, text: string) {
  await userEvent.clear(el);
  if (text) await userEvent.type(el, text);
}
/** 휴대폰은 관세율 칸이 "더 정확하게" 시트 안 (작업 0643) */
export async function setDuty(root: Element, duty: string) {
  const own = input(root, "#duty");
  if (own.checkVisibility() || !moreRow("detail")?.checkVisibility()) return fill(own, duty);
  if (own.value === duty) return;
  await openMore("detail");
  await fill(document.querySelector<HTMLInputElement>("#sheet-duty")!, duty);
  await closeMore("detail");
}
/** 결과를 보는 자리 — 휴대폰은 결과 줄을 눌러 시트의 카드 (작업 0643) · 640 이상은 본문 카드 */
export async function openResult(): Promise<HTMLElement> {
  const line = document.querySelector<HTMLElement>('[data-testid="calc-summary"]');
  if (!line?.checkVisibility()) return document.querySelector<HTMLElement>('[data-testid="calc-result"]')!;
  await userEvent.click(line);
  const card = () => document.querySelector<HTMLElement>('[data-testid="calc-result-sheet"] [data-testid="calc-result"]');
  await waitFor(() => expect(card(), `결과 시트 · 줄 펼침=${line.getAttribute("aria-expanded")} · 시트=${!!document.querySelector('[data-testid="calc-result-sheet"]')} · 값=${line.textContent}`).not.toBeNull(), { timeout: 5000 });
  await waitFor(() => expect(card()).toBeVisible());
  await waitFor(() => expect(card()!.querySelectorAll('[data-testid="rolling-number"][data-state="rolling"]')).toHaveLength(0), { timeout: 8000 });
  return card()!;
}
export async function closeResult() {
  if (!document.querySelector('[data-testid="calc-result-sheet"]')) return;
  await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(document.querySelector('[data-testid="calc-result-sheet"]')).toBeNull());
  // 닫힌 뒤 초점이 줄로 돌아온 다음에야 다시 누를 수 있음
  await waitFor(() => expect(document.querySelector('[data-testid="calc-summary"]')).toHaveFocus());
}
/** 통화 USD · 물건 값 · 관세율을 넣고 숫자가 멈출 때까지 기다림 */
export async function enter(root: Element, price: string, duty = "") {
  await userEvent.selectOptions(root.querySelector<HTMLSelectElement>("#currency")!, "USD");
  await fill(input(root, "#price"), price);
  await setDuty(root, duty);
  await waitFor(() => expect(root.querySelectorAll('[data-testid="calc-result"] [data-testid="rolling-number"][data-state="rolling"]')).toHaveLength(0), { timeout: 8000 });
  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
}
export const slot = (root: Element, name: string) => root.querySelector<HTMLElement>(`[data-testid="calc-result"] [data-testid="rolling-number"][data-slot="${name}"]`);
/** 작업 0584: 결과 카드의 보이는 층만 — 숨긴 높이 층([inert])의 같은 글 · 줄은 뺌 */
export const HIDDEN = "[inert], [inert] *, script, style";
export const liveRows = (card: Element) => [...card.querySelectorAll("dl > div")].filter((r) => !r.closest("[inert]"));
