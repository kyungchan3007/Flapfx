// 휴대폰에서 접힌 칸은 "더 보기" 시트 안에서 · 640 이상은 본문 그대로 (작업 0643)
import { moreRow, openMore } from "./more";

/** 그 칸을 보는 자리 — 휴대폰이면 시트를 열고(이미 열렸으면 그대로) 시트를 · 아니면 본문 */
export async function inMore(row: string): Promise<HTMLElement> {
  if (!moreRow(row)?.checkVisibility()) return document.body;
  return document.querySelector<HTMLElement>(`[data-testid="more-${row}"]`) ?? openMore(row);
}
/** 지금 보는 자리 — 시트가 열렸으면 시트 · 아니면 본문 */
export const area = (row: string) => document.querySelector<HTMLElement>(`[data-testid="more-${row}"]`) ?? document.body;
