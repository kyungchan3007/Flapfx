"use client";

// 시트 안에서 그 시트를 닫고 이어서 할 때 (작업 0643) — 닫는 움직임이 끝나면 resolve · 값은 MoreRow 가 채움
import { createContext, useContext } from "react";

export const CloseContext = createContext<() => Promise<void>>(async () => {});

export const useMoreClose = () => useContext(CloseContext);
