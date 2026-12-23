"use client";

// 통화 상세 휴대폰 "더 보기" 묶음 (작업 0643) — 접은 칸을 같은 내용으로 시트에 다시 그림
import type { FxRate } from "@hav/shared/fx";
import { MoreRow, MoreSection } from "@/shared/more/more-section";
import { useMoreClose } from "@/shared/more/use-more-close";
import { SECTION_TITLE } from "@/shared/text/heading";
import { CurrencyTable } from "../browse/currency-table";
import { Converter } from "../converter/converter";
import { FxSheetBody } from "../fx-drivers/fx-sheet-body";
import type { DriversView } from "../fx-drivers/fx-drivers-view";
import { useMoreContext } from "../more/use-more-context";
import { PeriodChart } from "../period-chart/period-chart";
import type { ComponentProps } from "react";
import { type DetailRowId, detailRows } from "./more-rows";

type Props = {
  code: string;
  rate: FxRate;
  /** 1년 기록이 없으면 null */
  chart: Omit<ComponentProps<typeof PeriodChart>, "inSheet"> | null;
  /** 지표가 없거나 모두 못 받았으면 null */
  drivers: DriversView | null;
};

/** 둘러보기 표 — 통화를 고르면 시트를 먼저 닫음 */
function SheetTable() {
  const { items } = useMoreContext();
  const close = useMoreClose();
  return <CurrencyTable items={items} beforePick={close} />;
}

export function DetailMore({ code, rate, chart, drivers }: Props) {
  const { items } = useMoreContext();
  const body = (id: DetailRowId) => {
    if (id === "converter") return <Converter code={code} rate={rate} inSheet />;
    if (id === "year") return chart && <PeriodChart {...chart} inSheet />;
    if (id === "browse") return <SheetTable />;
    return (
      drivers && (
        <div className="grid gap-6">
          {drivers.cards.map((card) => (
            <div key={card.id}>
              <h3 className={SECTION_TITLE}>{card.title}</h3>
              <FxSheetBody card={card} months={drivers.months} axis={drivers.axis} />
            </div>
          ))}
        </div>
      )
    );
  };
  return (
    <MoreSection>
      {detailRows({ history: !!chart, drivers: !!drivers, count: items.length }).map((row) => (
        <MoreRow key={row.id} id={row.id} title={row.title} note={row.note}>
          {body(row.id)}
        </MoreRow>
      ))}
    </MoreSection>
  );
}
