"use client";

// 휴대폰(640 미만)에서는 질문을 모두 닫은 채로 (작업 0641) — 서버 첫 그림은 처음 두 개가 열려 있고, 하이드레이션까지는 faq.css(data-boot)가 닫힌 모양으로 그림
import type { FaqListItem } from "@hav/ui/data/faq-list";
import { useMemo } from "react";
import { usePhone } from "@/shared/sheet/use-chip-sheet";

export function useFaqItems(items: FaqListItem[]): { items: FaqListItem[]; boot: boolean } {
  const phone = usePhone();
  const shown = useMemo(() => (phone ? items.map((it) => ({ ...it, open: false })) : items), [phone, items]);
  return { items: shown, boot: !phone };
}
