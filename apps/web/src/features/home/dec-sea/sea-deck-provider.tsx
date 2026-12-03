"use client";

// 엽서 덱 틀 (작업 0436) — 덱 구성에는 함수가 있어 서버 컴포넌트에서 props 로 넘길 수 없으므로 브라우저 쪽에서 붙임
import type { ReactNode } from "react";
import { HeroDeckProvider } from "../hero/hero-deck";
import type { HeroData } from "../hero/use-hero-deck";
import { SEA_DECK } from "./sea-deck";

export function SeaDeckProvider({ data, children }: { data: HeroData; children: ReactNode }) {
  return (
    <HeroDeckProvider data={data} config={SEA_DECK}>
      {children}
    </HeroDeckProvider>
  );
}
