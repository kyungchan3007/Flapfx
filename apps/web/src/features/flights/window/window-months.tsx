"use client";

// 여행 타이밍 "창밖으로 보는 12달" — hero 바로 아래 새 구역 (작업 0229 · 모션 1번) · 날개 그림 없음
//   왼쪽(휴대폰은 위): 비행기 창 — 창밖 계절 풍경(캔버스) · 처음엔 덮개가 닫혀 있다가 화면에 보이면 올라감(서버가 그린 첫 그림부터 닫힘 · globals.css) · "다시 보기"를 누를 때만 닫혔다 열림
//   오른쪽(휴대폰은 아래): 달 글자판 · 계절 · 꼬리표 · 같은 달 평균 지수(홈 12달 막대와 같은 계산) · 달 고르기 막대 · 다시 보기 · 설명
//   지수는 페이지가 이미 받는 air-fare 로 계산(추가 API 없음) · 값이 없는 달은 없는 채로(지어내지 않음) · 숫자 · 달은 화면 읽기에도 같은 글 (글자판은 aria-hidden)
import { useFlapChar, useWindowMonths } from "./use-window-months";
import { WINDOW_ART } from "./window-art-colors";
import { type IndexPoint, barHeightPx, barWidthPct, flapChars, longestCmp, monthValues, oneDecimal, periodRange, windowMonths, windowNote, windowPick } from "./window-months-view";
import "./window-months.css";

function FlapCell({ char }: { char: string }) {
  const { ref, shown } = useFlapChar(char);
  return (
    <span
      ref={ref}
      className={`relative isolate grid h-[4.625rem] w-[3.25rem] place-items-center rounded-[5px] bg-flap-cell text-[2.75rem] leading-none font-bold text-sun [perspective:200px] after:absolute after:inset-x-0 after:top-1/2 after:-z-10 after:h-px after:bg-on-band max-sm:h-[3.875rem] max-sm:w-11 max-sm:text-[2.25rem]`}
    >
      {shown}
    </span>
  );
}

export function WindowMonths({ points, nowMonth = null }: { points: IndexPoint[] | null; /** 이번 달 — 브라우저에서 시각을 읽지 않고 받음 */ nowMonth?: number | null }) {
  const data = windowMonths(points, nowMonth);
  // 지수가 없으면 구역 자체가 없음 (hero 의 안내가 "준비 중" 을 이미 말함 · 숫자를 지어내지 않음)
  if (!data) return null;
  return <WindowSection data={data} range={periodRange(points)} />;
}

function WindowSection({ data, range }: { data: NonNullable<ReturnType<typeof windowMonths>>; range: string | null }) {
  const { months, lowest, complete } = data;
  const values = monthValues(months);
  const { month, shade, value, pick, replay, view, back, near, front, grain, trip } = useWindowMonths(months.map((m) => m.month), lowest, values);
  const { cur, vmin, vmax, idx, n, lowText } = windowPick(months, month, lowest);
  const chars = flapChars(cur.month);
  return (
    <section data-testid="window-section" aria-labelledby="window-title" className="bg-surface-2 px-4 pt-14 pb-[4.5rem] text-fg sm:px-8 max-sm:pt-10 max-sm:pb-14">
      <div className="mx-auto max-w-page">
        <p className="text-small text-accent">창밖으로 보는 12달</p>
        <h2 id="window-title" className="mt-1.5 text-[1.375rem] leading-tight font-bold tracking-display sm:text-[1.75rem]">
          달마다 항공료 지수
        </h2>
        <div ref={trip} className="mt-6 grid overflow-hidden rounded-[1.5rem] bg-card shadow-ticket max-[760px]:grid-cols-1 max-[760px]:rounded-[1.5rem] min-[761px]:grid-cols-[22.5rem_minmax(0,1fr)] min-[1101px]:grid-cols-[26.25rem_minmax(0,1fr)]">
          <div className="relative grid place-items-center bg-surface-2 py-10 max-[760px]:py-7" style={WINDOW_ART.wall}>
            <div
              className="relative w-[18.75rem] rounded-[7.375rem] p-4 max-[760px]:w-[min(15.625rem,70vw)] max-[760px]:rounded-[6.25rem] max-[760px]:p-[0.8125rem] min-[761px]:max-[1100px]:w-[16.875rem]"
              style={WINDOW_ART.frame}
            >
              <div
                ref={view}
                data-testid="window-view"
                data-state={shade}
                role="img"
                aria-label={`비행기 창밖 풍경. ${cur.month}월, ${cur.season} · ${cur.desc}`}
                className={`relative aspect-[3/4] w-full rounded-[6.5rem] ring-[5px] max-[760px]:rounded-[5.5rem] ${WINDOW_ART.viewClass}`}
              >
                {/* 사파리(WebKit)는 둥근 모서리 + overflow-hidden 만으로는 안쪽 합성 층(필터 · 섞기 · 움직이는 덮개)을 못 잘라 풍경이 네모로 보임 → 자르는 칸에 clip-path 로 둥근 모양을 직접 지정 (작업 0258) · 테두리 선(ring)은 바깥 칸에 둬 잘리지 않음 */}
                <div className="absolute inset-0 overflow-hidden rounded-[inherit] [clip-path:inset(0_round_6.5rem)] [isolation:isolate] max-[760px]:[clip-path:inset(0_round_5.5rem)]">
                <canvas ref={back} aria-hidden="true" className="absolute inset-0 block size-full" />
                <canvas ref={near} aria-hidden="true" className="absolute inset-0 block size-full transition-[filter] duration-[400ms] [&.moving]:blur-[0.9px]" />
                <canvas ref={front} aria-hidden="true" className="absolute inset-0 block size-full" />
                <div ref={grain} aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[length:160px_160px] opacity-55 mix-blend-multiply" />
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit]" style={WINDOW_ART.glare} />
                <div
                  data-testid="window-shade"
                  aria-hidden="true"
                  className={`absolute inset-x-0 top-0 z-[3] h-full after:absolute after:bottom-2.5 after:left-1/2 after:h-1.5 after:w-11 after:-translate-x-1/2 after:rounded-[0.25rem] ${WINDOW_ART.handleClass}`}
                  style={WINDOW_ART.shade}
                />
                </div>
              </div>
            </div>
          </div>
          <div className="relative flex min-w-0 flex-col px-11 pt-[2.375rem] pb-[2.125rem] max-[760px]:px-[1.125rem] max-[760px]:pt-6 max-[760px]:pb-[1.375rem]">
            <p className="text-small font-semibold text-fg-2">고른 달의 국제항공료 지수</p>
            {/* 계절 · 꼬리표 폭을 고정 — 달마다 줄바꿈이 같아 아래 막대 · 단추가 움직이지 않음 (작업 0615) */}
            <div className="mt-2.5 flex flex-wrap items-center gap-x-[1.125rem] gap-y-3">
              <div data-testid="window-flap" aria-hidden="true" className="flex gap-1">
                {chars.map((c, i) => (
                  <FlapCell key={i} char={c} />
                ))}
              </div>
              <div data-testid="window-season" className="min-w-[8rem] text-[1.375rem] leading-snug font-bold">
                {cur.season}
                <small className="block text-small font-normal whitespace-nowrap text-fg-2">{cur.desc}</small>
              </div>
              <span className="flex w-[7.5rem]">
                <span
                  data-testid="window-tag"
                  className={`inline-flex h-[1.875rem] items-center rounded-[6px] px-3.5 whitespace-nowrap text-[0.8125rem] font-bold ${cur.tone === "low" ? "bg-sun text-fg" : cur.tone === "high" ? "bg-pin-expensive text-on-accent" : "invisible"}`}
                >
                  {cur.tag ?? ""}
                </span>
              </span>
            </div>
            <div className="mt-6 border-t border-line pt-5">
              <p className="text-small font-semibold text-fg-2">국제항공료 지수 · 같은 달 평균</p>
              <div className="mt-0.5 flex flex-wrap items-baseline gap-x-2.5">
                <b data-testid="window-value" data-final={cur.text} className={`text-[3.5rem] leading-[1.05] font-bold tracking-display whitespace-nowrap tabular-nums max-sm:text-[3rem] ${cur.tone === "high" ? "text-expensive" : cur.tone === "low" ? "text-figure" : "text-fg"}`}>
                  {oneDecimal(value)}
                </b>
                <span className="text-small whitespace-nowrap text-fg-2">2020년 = 100</span>
              </div>
              <p data-testid="window-cmp" data-longest={longestCmp(months)} className="mt-1 grid min-h-[1.375rem] text-note after:invisible after:content-[attr(data-longest)] after:[grid-area:1/1]">
                <span className="[grid-area:1/1]">{cur.cmp}</span>
              </p>
            </div>
            <div className="relative mt-6 pb-3">
              <div data-testid="window-band" role="group" aria-label="달 고르기" className="wm-band relative" style={{ ["--n" as string]: n }}>
                {months.map((m) => (
                  <button
                    key={m.month}
                    type="button"
                    data-testid="window-month"
                    data-month={m.month}
                    data-value={m.text}
                    data-tone={m.tone ?? "mid"}
                    data-now={m.now || undefined}
                    aria-pressed={m.month === cur.month}
                    onClick={() => pick(m.month)}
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
                <span aria-hidden="true" className="wm-line" />
                <span aria-hidden="true" className="wm-slide" style={{ width: `calc((100% - ${(n - 1) * 6}px) / ${n})`, transform: `translateX(calc(${idx} * (100% + 6px)))` }} />
              </div>
            </div>
            <div className="mt-auto flex flex-col items-start gap-3.5 pt-5">
              <button type="button" data-testid="window-replay" onClick={replay} className="press tap-44 inline-flex cursor-pointer items-center gap-2 rounded-pill border-[1.5px] border-figure bg-card px-[1.125rem] py-[0.5625rem] text-[0.9375rem] font-bold text-figure hover:border-cheap hover:bg-surface-2">
                ↻ 다시 보기
              </button>
              <p data-testid="window-note" className="max-w-none text-[0.75rem] leading-[1.55] text-fg-2">
                {windowNote(range)}
              </p>
            </div>
            <p aria-live="polite" className="sr-only">
              {shade === "open" && month === lowest ? `${lowest}월이 ${complete ? "1년" : "받은 달"} 중 국제항공료 지수가 가장 낮습니다${lowText ? ` (${lowText})` : ""}` : ""}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
