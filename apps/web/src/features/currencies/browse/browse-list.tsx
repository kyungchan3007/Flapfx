"use client";

// "둘러보기" 표 (작업 0365 · 0540) — /currencies 와 모든 통화 상세에서 나라 물가 링크와 자주 묻는 질문 사이 · 자료는 틀(browse-layout)이 준 items (통화를 바꿔도 같은 표)
import { FadeUpGroup } from "@hav/ui/motion/fade-up";
import { Eyebrow } from "@hav/ui/text/heading";
import { useMoreContext } from "../more/use-more-context";
import { CurrencyTable } from "./currency-table";

export function BrowseList() {
  const { items } = useMoreContext();
  return (
    <FadeUpGroup id="currency-list" data-testid="currency-list" className="mt-[4.5rem] min-w-0 sm:mt-24">
      <Eyebrow data-fu={0}>둘러보기</Eyebrow>
      <div data-fu={3} className="mt-4">
        <CurrencyTable items={items} />
      </div>
    </FadeUpGroup>
  );
}
