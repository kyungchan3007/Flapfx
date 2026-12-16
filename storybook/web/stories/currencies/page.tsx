// 통화 화면 본문 (둘러보기 틀 + 상세) · 주소 고정 (작업 0508) · 둘러보기 표는 상세가 그림 — /currencies 와 상세가 같은 화면 (작업 0540)
import { BrowseLayout } from "@/features/currencies/browse/browse-layout";
import { CurrencyDetail } from "@/features/currencies/detail/currency-detail";
import { setPathname } from "../../mocks/next-navigation";
import { changes, detailOf, latestAll, signalList } from "../_fixtures/currencies";

/** 예비 출처 문구 확인용 — 그 통화의 출처만 바꿈 (작업 0592) */
const detail = (code: string, source?: "frankfurter") => {
  const d = detailOf(code);
  return source ? { ...d, rate: { ...d.rate, source } } : d;
};

export const CurrencyPage = ({ code, source }: { code: string; source?: "frankfurter" }) => (
  <BrowseLayout latest={{ ok: true, data: latestAll }} signals={{ ok: true, data: signalList }} changes={{ ok: true, data: changes }}>
    <CurrencyDetail {...detail(code, source)} />
  </BrowseLayout>
);

/** 그 스토리에서만 주소를 바꾸고 끝나면 기본값으로 */
export const onPath = (path: string, recent: string[] = []) => () => {
  localStorage.clear();
  if (recent.length) localStorage.setItem("flapfx:recent-currencies", JSON.stringify(recent));
  window.scrollTo(0, 0);
  setPathname(path);
  return () => {
    setPathname("/currencies");
    localStorage.clear();
    window.scrollTo(0, 0);
  };
};
