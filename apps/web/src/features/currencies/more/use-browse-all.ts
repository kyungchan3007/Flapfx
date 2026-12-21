"use client";

// "N개 통화 모두 보기" 버튼 (작업 0629) — 시트는 CurrencyMore 가 가지고 있어 여기서는 누른 버튼을 알려 주기만 함 (열면 이 버튼에서 늘어나고 닫으면 초점이 이 버튼으로)
import { useRef } from "react";
import { useMoreContext } from "./use-more-context";

export function useBrowseAll() {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const { opener } = useMoreContext();
  const show = () => {
    if (btnRef.current) opener.open(btnRef.current);
  };
  return { btnRef, show };
}
