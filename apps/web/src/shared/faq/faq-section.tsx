// 화면 맨 아래 자주 묻는 질문 구역 (작업 0620) — 여행 타이밍 · 예산 여행지 · 직구 계산이 함께 씀 · 나라 상세 구역과 같은 모양
// 문항은 화면마다 순수 함수가 만들고 라우트의 구조화 자료(FAQPage)도 같은 함수를 씀 · 문항이 없으면 그리지 않음
import { FaqList, type FaqListItem } from "@hav/ui/data/faq-list";
import { SECTION_TITLE } from "@/shared/text/heading";

export function FaqSection({ id, title, items }: { id: string; title: string; items: FaqListItem[] }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className="mt-16 max-w-[44rem] max-lg:max-w-none">
      <h2 id={id} className={SECTION_TITLE}>
        {title}
      </h2>
      <FaqList items={items} />
    </section>
  );
}
