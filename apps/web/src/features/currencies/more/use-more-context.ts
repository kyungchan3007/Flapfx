"use client";

// "다른 나라 통화 보기"가 쓰는 공통 자료 · 고른 통화를 나르는 컨텍스트 (작업 0356) — 만드는 것 · 읽는 훅만 (그리기는 more-provider.tsx)
import { createContext, useContext } from "react";
import type { ListItem } from "../browse/list";

export type MoreValue = {
  items: ListItem[];
  date: string | null;
  picked: string | null;
  setPicked: (code: string | null) => void;
  /** 둘러보기 표 "모두 보기" 버튼이 사이드바(시트)를 열 때 부름 — CurrencyMore 가 set 으로 넣고 치움 (작업 0629) */
  opener: Opener;
};
export type Opener = { set: (open: ((from: HTMLElement) => void) | null) => void; open: (from: HTMLElement) => void };

export const MoreContext = createContext<MoreValue>({ items: [], date: null, picked: null, setPicked: () => undefined, opener: { set: () => undefined, open: () => undefined } });

export const useMoreContext = (): MoreValue => useContext(MoreContext);
