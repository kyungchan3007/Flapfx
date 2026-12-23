// 휴대폰 "더 보기" 시트 열기 · 닫기 (작업 0642)
import { expect, userEvent, waitFor } from "storybook/test";

const q = (id: string) => document.querySelector<HTMLElement>(`[data-testid="${id}"]`);
export const moreRow = (row: string) => document.querySelector<HTMLButtonElement>(`[data-testid="more-row"][data-row="${row}"]`)!;

/** 줄을 눌러 시트를 열고 그 시트를 돌려줌 */
export async function openMore(row: string) {
  await waitFor(() => expect(moreRow(row)).toBeVisible());
  moreRow(row).scrollIntoView({ block: "center" });
  await userEvent.click(moreRow(row));
  await waitFor(() => expect(q(`more-${row}`)).toBeVisible());
  return q(`more-${row}`)!;
}
export async function closeMore(row: string, how: "close" | "backdrop" | "escape" = "escape") {
  if (how === "close") await userEvent.click(q(`more-${row}-close`)!);
  else if (how === "backdrop") await userEvent.click(q(`more-${row}-backdrop`)!);
  else await userEvent.keyboard("{Escape}");
  await waitFor(() => expect(q(`more-${row}`)).toBeNull());
  await waitFor(() => expect(moreRow(row)).toHaveFocus());
}
/** 같은 id 가 두 개 생긴 것의 이름 */
export const doubledIds = () => {
  const ids = [...document.querySelectorAll("[id]")].map((e) => e.id);
  return ids.filter((v, i) => ids.indexOf(v) !== i);
};
