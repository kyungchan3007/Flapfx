"use client";

// "둘러보기" 표 (작업 0365 · 0540) — /currencies 와 모든 통화 상세에서 나라 물가 링크와 자주 묻는 질문 사이 · 자료는 틀(browse-layout)이 준 items (통화를 바꿔도 같은 표)
import { FadeUpGroup } from "@hav/ui/motion/fade-up";
import { Eyebrow } from "@hav/ui/text/heading";
import { useMoreContext } from "../more/use-more-context";
import { SheetButton } from "@/shared/sheet/detail-sheet";
import { CurrencyTable } from "./currency-table";
import { BRIEF_ROWS, allText } from "./rate-table";
import { useBrowseAll } from "../more/use-browse-all";

/** brief: 휴대폰에서 앞 5줄만 · 아래 "N개 통화 모두 보기" 가 "다른 나라 통화" 시트를 엶 (오늘 환율을 못 받은 화면은 시트가 없어 brief 를 주지 않음) */
export function BrowseList({ brief = false }: { brief?: boolean }) {
  const { items } = useMoreContext();
  const all = useBrowseAll();
  return (
    <FadeUpGroup id="currency-list" data-testid="currency-list" className="mt-[4.5rem] min-w-0 sm:mt-24">
      <Eyebrow data-fu={0}>둘러보기</Eyebrow>
      <div data-fu={3} className="mt-4">
        <CurrencyTable items={items} brief={brief} />
      </div>
      {brief && items.length > BRIEF_ROWS && (
        <div className="cur-all mt-[1.125rem] sm:hidden">
          <SheetButton sheet={all} testId="currency-all">
            {allText(items.length)}
          </SheetButton>
        </div>
      )}
    </FadeUpGroup>
  );
}
