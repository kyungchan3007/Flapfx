// 값 한 칸 (작업 0436) — 받지 못하면 "—" 를 보이고 낭독기에는 "값 없음"
import type { ReactNode } from "react";
import { SEA_COPY } from "./sea-copy";

export function SeaValue({ value, testid, children }: { value: string | number | null; testid?: string; /** 값 뒤에 붙는 단위 */ children?: ReactNode }) {
  return (
    <span data-testid={testid} className="whitespace-nowrap">
      {value === null ? (
        <>
          <span aria-hidden="true">—</span>
          <span className="sr-only">{SEA_COPY.none}</span>
        </>
      ) : (
        <>
          {value}
          {children}
        </>
      )}
    </span>
  );
}
