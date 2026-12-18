"use client";

// 안내판 장의 단추 두 개 (작업 0436)
import Link from "next/link";
import { SEA_COPY } from "./sea-copy";
import { useSeaPrices } from "./use-sea-prices";

export function SeaCtas() {
  const openSea = useSeaPrices();
  return (
    <div className="sb-ctas">
      <Link href="/prices" className="press sb-btn sb-main" onClick={openSea}>
        {SEA_COPY.pricesButton}
      </Link>
      <Link href={SEA_COPY.flightsHref} className="press sb-btn sb-ghost">
        {SEA_COPY.flightsButton}
      </Link>
    </div>
  );
}
