"use client";

// 여행 물가 휴대폰 "더 보기" 묶음 (작업 0643) — 접은 예산 카드 · 세 칸 목록을 시트에 다시 그림
import type { TravelRow } from "@hav/shared/travel";
import type { ComponentProps } from "react";
import { MoreRow, MoreSection } from "@/shared/more/more-section";
import type { PriceBand } from "./bands/bands";
import { currencyFilter } from "./bands/currency-filter";
import { PriceBands } from "./bands/price-bands";
import { BudgetPlanner } from "./budget/budget-planner";
import { priceRows } from "./price-rows";

type Props = Omit<ComponentProps<typeof PriceBands>, "bands" | "unfolded" | "inSheet"> & { bands: PriceBand[]; missing: string[]; currency: string | null; rows: TravelRow[]; latestOf: ComponentProps<typeof BudgetPlanner>["latestOf"] };

export function PriceMore({ bands, missing, currency, rows, latestOf, ...list }: Props) {
  const f = currencyFilter(bands, missing, currency);
  const shown = f.kind === "filtered" ? f.bands : bands;
  return (
    <MoreSection>
      {priceRows({ budget: bands.length > 0, bands: shown.length > 0 }).map((row) => (
        <MoreRow key={row.id} id={row.id} title={row.title} note={row.note} hash={row.hash}>
          {row.id === "budget" ? <BudgetPlanner rows={rows} latestOf={latestOf} inSheet /> : <PriceBands {...list} bands={shown} unfolded inSheet />}
        </MoreRow>
      ))}
    </MoreSection>
  );
}
