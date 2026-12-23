"use client";

// 화면 맨 아래 자주 묻는 질문 구역 (작업 0620 · 0641 에 나라 · 통화 상세도 이 부품으로) — 휴대폰은 처음부터 모두 닫힘
// 문항은 화면마다 순수 함수가 만들고 라우트의 구조화 자료(FAQPage)도 같은 함수를 씀 · 문항이 없으면 그리지 않음
import { FaqList, type FaqListItem } from "@hav/ui/data/faq-list";
import { SECTION_TITLE } from "@/shared/text/heading";
import "./faq.css";
import { useFaqItems } from "./use-faq-items";

type Props = { id: string; title: string; items: FaqListItem[]; linkText?: string; track?: string; testId?: string; /** 구역 폭 */ className?: string };

export function FaqSection({ id, title, items, linkText, track, testId, className = "max-w-[44rem] max-lg:max-w-none" }: Props) {
  const faq = useFaqItems(items);
  if (items.length === 0) return null;
  return (
    <section data-testid={testId} aria-labelledby={id} data-boot={faq.boot || undefined} className={`faq mt-16 max-sm:mt-6 ${className}`}>
      <h2 id={id} className={SECTION_TITLE}>
        {title}
      </h2>
      <FaqList items={faq.items} linkText={linkText} track={track} />
    </section>
  );
}
