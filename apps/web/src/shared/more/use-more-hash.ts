// 주소(#…)로 "더 보기" 시트 열기 (작업 0643) — 휴대폰에서만 · 접은 칸으로 가던 주소가 갈 곳을 잃지 않게
//   처음 들어올 때 · hashchange · 같은 화면을 가리키는 링크 누름 · 닫으면 주소에서 # 만 지워 다시 저절로 열리지 않음
import { useEffect, useRef } from "react";
import { PHONE } from "@/shared/sheet/use-chip-sheet";

export const hashOpens = (locationHash: string, hash: string | undefined) => !!hash && locationHash === `#${hash}`;

const trimSlash = (path: string) => path.replace(/\/+$/, "");

export function useMoreHash(hash: string | undefined, show: () => void, mounted: boolean) {
  const latest = useRef(show);
  useEffect(() => {
    latest.current = show;
  });

  useEffect(() => {
    if (!hash) return;
    const phone = () => window.matchMedia(PHONE).matches;
    const onHash = () => {
      if (phone() && hashOpens(window.location.hash, hash)) latest.current();
    };
    // 같은 주소를 다시 누르거나 Next 링크로 누르면 hashchange 가 나지 않아 누름을 직접 들음 (시트 안 링크는 그 시트가 처리)
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !phone()) return;
      const link = (e.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.closest('[role="dialog"]')) return;
      const url = new URL(link.href);
      if (url.origin !== window.location.origin || trimSlash(url.pathname) !== trimSlash(window.location.pathname) || !hashOpens(url.hash, hash)) return;
      e.preventDefault();
      latest.current();
    };
    onHash();
    window.addEventListener("hashchange", onHash);
    document.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("hashchange", onHash);
      document.removeEventListener("click", onClick, true);
    };
  }, [hash]);

  const wasMounted = useRef(false);
  useEffect(() => {
    if (mounted) {
      wasMounted.current = true;
      return;
    }
    if (!wasMounted.current) return;
    wasMounted.current = false;
    if (hashOpens(window.location.hash, hash)) window.history.replaceState(null, "", window.location.pathname + window.location.search);
  }, [mounted, hash]);
}

/** 주소의 # 을 바꾸고 알림 — 다른 시트를 닫은 뒤 이 주소의 시트를 열 때 */
export function openByHash(hash: string) {
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}#${hash}`);
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}
