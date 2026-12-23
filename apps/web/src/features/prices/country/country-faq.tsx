// 자주 묻는 질문 (작업 0344 · 시안 6-new) — <details> · 처음 두 개 펼침(휴대폰은 모두 닫힘) · 같은 문항이 구조화 자료(FAQPage)에도 들어감
import type { FaqItem } from "./country-view";
import { FaqSection } from "@/shared/faq/faq-section";

export function CountryFaq({ name, year, items }: { name: string; year: number; items: FaqItem[] }) {
  return <FaqSection id="country-faq" title={`${name} 여행 물가, 자주 묻는 질문`} items={items} track="faq_open_prices" />;
}
