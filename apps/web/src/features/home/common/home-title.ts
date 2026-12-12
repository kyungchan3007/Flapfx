// 홈 첫 화면 제목 한 줄(h1)의 문장 (작업 0553) — 순수 함수 · 값은 빌드 때 받은 신호 · 최신 환율 날짜에서만
//   모두 낮은 편 · 일부만 낮은 편이면 개수를 넣고, 신호 · 날짜를 못 받았거나 낮은 편이 없으면 "오늘 환전 타이밍" 만 (숫자 · 날짜를 지어내지 않음)
//   넓은 문장 · 짧은 문장 두 벌 (화면 폭에 따라 CSS 가 하나만 보임) · em = "낮은 편" 강조 조각 (조각 글을 이으면 한 문장)
export type TitlePiece = { text: string; em?: true };
export type HomeTitle = { wide: TitlePiece[]; short: TitlePiece[] };
type SignalLike = { currency: string; signal: "cheap" | "normal" | "expensive" | null };

const LOW: TitlePiece = { text: "낮은 편", em: true };
const BARE: TitlePiece[] = [{ text: "오늘 환전 타이밍" }];

/** "2026-12-04" → "12.04" · 모양이 다르면 null */
const monthDay = (date: string | null): string | null => {
  const m = date ? /^\d{4}-(\d{2})-(\d{2})$/.exec(date) : null;
  return m ? `${m[1]}.${m[2]}` : null;
};

export function homeTitle(signals: readonly SignalLike[], date: string | null): HomeTitle {
  const known = signals.filter((s) => s.signal !== null);
  const low = known.filter((s) => s.signal === "cheap").length;
  const md = monthDay(date);
  if (known.length === 0 || low === 0 || !md) return { wide: BARE, short: BARE };
  const all = low === known.length;
  const wideCount = all ? `통화 ${known.length}개 모두` : `통화 ${known.length}개 중 ${low}개가`;
  return {
    wide: [{ text: `오늘 환전 타이밍 · ${md} 기준 ${wideCount} 90일 중 ` }, LOW],
    short: [{ text: `환전 타이밍 · ${all ? `통화 ${known.length}개 모두` : `통화 ${low}/${known.length}개`} ` }, LOW],
  };
}
