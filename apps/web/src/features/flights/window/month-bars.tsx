// 여행 타이밍 달 고르기 막대 묶음 (작업 0628) — window-months 의 구역 안 묶음을 그대로 옮긴 부품 · 구역과 휴대폰 "12달 모두 보기" 시트가 함께 씀
//   구역: testid window-band · window-month · 묶음 data-brief · 버튼 data-key(먼저 보이는 줄) · 움직이는 선(wm-line · wm-slide)은 구역에만
//   시트: window-sheet-band · window-sheet-month · data-brief 없음(12달 전부) · 고르면 onPick
import { type WindowMonth, barHeightPx, barWidthPct } from "./window-months-view";

type Props = {
  months: WindowMonth[];
  /** 고른 달 */
  current: number;
  vmin: number;
  vmax: number;
  onPick: (month: number) => void;
  /** 시트 안인가 — testid 가 다르고 data-brief · 움직이는 선이 없음 */
  inSheet?: boolean;
  /** 구역 안: 고른 달 칸 자리(0 부터) · 시트에서는 쓰지 않음 */
  idx?: number;
};

export function MonthBars({ months, current, vmin, vmax, onPick, inSheet = false, idx = 0 }: Props) {
  const n = months.length;
  const id = inSheet ? "window-sheet" : "window";
  return (
    <div data-testid={`${id}-band`} role="group" aria-label="달 고르기" data-brief={inSheet ? undefined : ""} className="wm-band relative" style={{ ["--n" as string]: n }}>
      {months.map((m) => (
        <button
          key={m.month}
          type="button"
          data-testid={`${id}-month`}
          data-month={m.month}
          data-value={m.text}
          data-tone={m.tone ?? "mid"}
          data-now={m.now || undefined}
          data-key={m.key && !inSheet ? "" : undefined}
          aria-pressed={m.month === current}
          onClick={() => onPick(m.month)}
          className="press wm-btn"
        >
          <span className="wm-track" aria-hidden="true">
            <span className="wm-bar" style={{ ["--vh" as string]: `${barHeightPx(m.text, vmin, vmax)}px`, ["--vw" as string]: `${barWidthPct(m.text, vmin, vmax)}%` }} />
          </span>
          <span className="wm-month">{m.month}월</span>{" "}
          {m.now && (
            <>
              <span className="wm-now">이번 달</span>{" "}
            </>
          )}
          <span className="wm-tag">{m.rowTag ?? ""}</span>{" "}
          <span className="wm-val">{m.text}</span>
          <span className="wm-srv sr-only">{m.text}</span>
          <span className="sr-only"> 지수</span>
        </button>
      ))}
      {!inSheet && (
        <>
          <span aria-hidden="true" className="wm-line" />
          <span aria-hidden="true" className="wm-slide" style={{ width: `calc((100% - ${(n - 1) * 6}px) / ${n})`, transform: `translateX(calc(${idx} * (100% + 6px)))` }} />
        </>
      )}
    </div>
  );
}
