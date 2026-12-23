// 화면 맨 아래 자주 묻는 질문 구역 확인 (작업 0620) — 여행 타이밍 · 예산 · 직구가 함께 씀
import { expect, userEvent, waitFor } from "storybook/test";
import { overflowX, spill } from "./page";

export const faqSection = (id: string) => document.getElementById(id)?.closest("section") ?? null;

export async function faqWorks(id: string, want: { q: string; a: string; open: boolean }[]) {
  const section = await waitFor(() => {
    const el = faqSection(id);
    if (!el) throw new Error("질문 구역 없음");
    return el;
  });
  const items = [...section.querySelectorAll<HTMLDetailsElement>('[data-testid="faq-item"]')];
  await expect(items).toHaveLength(3);
  // 화면의 글 = 구조화 자료가 쓰는 함수의 글 · 휴대폰(640 미만)은 처음부터 모두 닫힘 (작업 0641)
  const phone = window.matchMedia("(max-width: 639.98px)").matches;
  await waitFor(() => expect(items.map((d) => d.open)).toEqual(want.map((i) => (phone ? false : i.open))));
  await expect(items.map((d) => [d.querySelector("summary")!.firstChild!.textContent, d.querySelector("p")!.textContent])).toEqual(want.map((i) => [i.q, i.a]));
  const third = items[2]!;
  const summary = third.querySelector("summary")!;
  // 키보드 초점이 닿음 — Enter 로 펼치는 것은 브라우저 기본 동작이라 가상 키보드로는 일어나지 않아 누름으로 확인
  summary.focus();
  await expect(summary).toHaveFocus();
  await userEvent.click(summary);
  await waitFor(() => expect(third.open).toBe(true));
  await userEvent.click(summary);
  await waitFor(() => expect(third.open).toBe(false));
  await expect(spill(section)).toEqual([]);
  await expect(overflowX()).toBeLessThanOrEqual(0);
}
