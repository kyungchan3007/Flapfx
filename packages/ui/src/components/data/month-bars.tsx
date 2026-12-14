"use client";

// 12달 막대(2D · 풍성한 모양) — 위쪽만 둥근 막대 · 아래로 옅어지는 그라데이션 · 그림자 · 5월(가장 비쌈) 빨강 · 11월(가장 쌈) 노랑 · 나머지 옅은 파랑 · 말풍선 · 지수 눈금 (작업 0217 · 시안 F/home.html)
//   움직임(화면에 들어오면 한 번 · useChartTimeline · 약 2.8초): 눈금 서서히 → 1월부터 차례로 자람 → 가장 비싼 · 싼 달이 튀며 색 → 말풍선 톡 · 움직임 줄이기 · 서버 첫 그림 = 최종 모양
//   높이 · 눈금 숫자는 쓰는 쪽이 받은 실제 지수로 계산해 넘김 · 휴대폰(폭 < 560)은 월 이름이 숫자 · 옆 막대와 겹치는 말풍선은 위로 올려 점선으로 이음
//   DOM 약속: svg[data-testid=year-bars][data-state] 안에 year-bar[data-month · data-tone · data-now · data-reveal] · year-value[data-month] · year-tag[data-kind=high|low · data-reveal] · year-now
//   작업 0493: 막대 위 값 글 · 이번 달(진한 파랑 · 말풍선) · 휴대폰(컨테이너 폭 < 560)은 같은 자료의 가로 막대 ol[data-testid=year-hbars] (두 모양을 모두 그려 CSS 로 고름 · month-bars.css)
import type { ReactNode } from "react";
import { useChartBox } from "../../hooks/chart/use-chart-box";
import { useChartTimeline } from "../../hooks/chart/use-chart-timeline";
import { useElementWidth } from "../../hooks/view/use-element-width";
import { ease, progressAt, textWidth } from "../../lib/chart/line-chart";
import { type Rect, placeMonthTags } from "../../lib/chart/month-bars-layout";
import "./month-bars.css";

export type MonthBar = {
  month: number;
  tone: "high" | "low" | "mid" | "none";
  /** 0~1 높이 (없으면 막대 없음) */
  rel: number | null;
  /** 막대 위 값 글 (없으면 안 그림) */
  value?: string | null;
  /** 이번 달 막대 */
  now?: boolean;
  /** 가로 막대 폭 % (없으면 가로 막대를 그리지 않음 · 휴대폰에서도 svg) */
  widthPct?: number | null;
};

const T0 = 450;
const GROW = 650;
const rv = (n: number) => (n >= 1 ? "1" : n <= 0 ? "0" : n.toFixed(3));
const span = (ms: number, at: number, dur: number, e: keyof typeof ease = "out") => ease[e](progressAt({ at, dur }, ms));

/** 위쪽만 둥근 막대 경로 */
const barPath = (x: number, w: number, top: number, B: number, r0: number) => {
  const h = B - top;
  if (h <= 0.5) return `M${x},${B}h${w}v0h${-w}Z`;
  const r = Math.min(r0, w / 2, h);
  return `M${x},${B}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${B}Z`;
};

export function MonthBars({ bars, ticks, aria, highText, lowText, nowText = "이번 달" }: { bars: MonthBar[]; /** 가로 눈금선(0~1 높이)과 왼쪽 숫자 */ ticks: { f: number; t: string }[]; aria: string; highText: string; lowText: string; /** 이번 달 말풍선 · 꼬리표 글 */ nowText?: string }): ReactNode {
  const { uid, box } = useChartBox();
  const W = Math.max(280, useElementWidth(box, 720));
  const phone = W < 560;
  const H = phone ? 300 : 404;
  const pad = phone ? { l: 34, r: 12, t: 56, b: 34 } : { l: 58, r: 24, t: 90, b: 40 };
  const L = pad.l;
  const R = W - pad.r;
  const T = pad.t;
  const B = H - pad.b;
  const PW = R - L;
  const PH = B - T;
  const slot = PW / 12;
  const bw = slot * (phone ? 0.68 : 0.62);
  const rad = phone ? 6 : 10;
  const STEP = phone ? 80 : 90;
  const hiAt = T0 + 11 * STEP + GROW - 150; // 모든 막대가 다 자란 뒤
  const total = hiAt + 260 + 120 + 480 + 40;
  const { ref, ms, state } = useChartTimeline<HTMLDivElement>(total);
  const X = (i: number) => L + slot * i + (slot - bw) / 2;
  const topOf = (rel: number, k: number) => B - PH * rel * k;
  const grid = span(ms, 0, 600);
  const axis = span(ms, 200, 600);
  const base = span(ms, 100, 700);
  const labelsA = span(ms, 300, 600);

  const high = bars.find((b) => b.tone === "high");
  const low = bars.find((b) => b.tone === "low");
  const nowBar = bars.find((b) => b.now && b.rel !== null);
  const hasH = bars.some((b) => b.widthPct != null);
  const TAIL = 7;
  const th = phone ? 24 : 30;
  // 값 글 칸(최종 높이 기준) — 말풍선이 걸리면 위로 올림
  const valueBox = (b: MonthBar): Rect | null => (b.value && b.rel !== null ? { x: X(b.month - 1) + bw / 2 - 20, y: topOf(b.rel, 1) - 19, w: 40, h: 15 } : null);
  const kinds = [
    { key: "high", bar: high, text: highText },
    { key: "low", bar: low, text: lowText },
    { key: "now", bar: nowBar, text: nowText },
  ].flatMap((k) => (k.bar && k.bar.rel !== null ? [{ ...k, bar: k.bar }] : []));
  const placed = placeMonthTags({
    tags: kinds.map((k) => {
      const own = valueBox(k.bar);
      const top = own ? own.y : topOf(k.bar.rel ?? 0, 1);
      return { key: k.key, cx: X(k.bar.month - 1) + bw / 2, w: textWidth(k.text, 12, true) + (phone ? 18 : 24), h: th, bottom: top - TAIL - 4 };
    }),
    obstacles: bars.flatMap((b) => valueBox(b) ?? []),
    bounds: { left: 4, right: W - 4 },
  });
  const tagOf = (kind: "high" | "low" | "now", k: number) => {
    const spec = kinds.find((x) => x.key === kind);
    const box = placed.boxes.find((x) => x.key === kind);
    if (!spec || !box) return null;
    const b = spec.bar;
    const cx = X(b.month - 1) + bw / 2;
    const own = valueBox(b);
    const top = own ? own.y : topOf(b.rel ?? 0, 1);
    const e = span(ms, hiAt + 260 + k * 120, 480, "back");
    const color = kind === "high" ? "var(--hav-pin-expensive)" : kind === "low" ? "var(--hav-sun)" : "var(--hav-pin-cheap)";
    const ink = kind === "low" ? "var(--hav-pin-ink)" : "var(--hav-card)";
    const tipY = box.y + box.h + TAIL;
    const oy = tipY;
    const tailX = Math.max(box.x + 10, Math.min(box.x + box.w - 10, cx));
    return (
      <g key={kind} data-testid={kind === "now" ? "year-now" : "year-tag"} data-kind={kind === "now" ? undefined : kind} data-reveal={rv(span(ms, hiAt + 260 + k * 120, 480))} opacity={e > 0 ? 1 : 0} transform={`translate(${tailX} ${oy}) scale(${Math.max(0.0001, e)}) translate(${-tailX} ${-oy})`} filter={`url(#${uid}s${kind === "now" ? "high" : kind})`}>
        {tipY < top - 4 && <line x1={cx} x2={cx} y1={tipY} y2={top - 2} stroke={color} strokeWidth={1.6} strokeDasharray="3 3" />}
        <rect x={box.x} y={box.y} width={box.w} height={box.h} rx={box.h / 2} fill={color} />
        <path d={`M${tailX - 6},${box.y + box.h - 1} L${tailX},${tipY} L${tailX + 6},${box.y + box.h - 1}Z`} fill={color} />
        <text x={box.x + box.w / 2} y={box.y + box.h / 2 + 4.3} textAnchor="middle" fontSize={12} fontWeight={700} fill={ink} className="font-sans">
          {spec.text}
        </text>
      </g>
    );
  };

  return (
    <div
      ref={(el) => {
        (box as { current: HTMLDivElement | null }).current = el;
        (ref as { current: HTMLDivElement | null }).current = el;
      }}
      data-h={hasH ? "" : undefined}
      className="mb-root relative overflow-hidden rounded-[0.875rem] bg-gradient-to-b from-card to-surface-2 ring-1 ring-line/60 ring-inset"
    >
      <svg data-testid="year-bars" data-state={state} width="100%" height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={aria} className="mb-wide block overflow-visible">
        <defs>
          <linearGradient id={`${uid}mid`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="color-mix(in srgb, var(--hav-pin-cheap) 26%, var(--hav-card))" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--hav-pin-cheap) 20%, var(--hav-card))" stopOpacity={0.35} />
          </linearGradient>
          <linearGradient id={`${uid}high`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--hav-pin-expensive)" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--hav-pin-expensive) 60%, var(--hav-card))" stopOpacity={0.45} />
          </linearGradient>
          <linearGradient id={`${uid}low`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--hav-sun)" />
            <stop offset="1" stopColor="color-mix(in srgb, var(--hav-sun) 55%, var(--hav-card))" stopOpacity={0.5} />
          </linearGradient>
          <linearGradient id={`${uid}now`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--hav-pin-cheap)" />
            <stop offset="1" stopColor="var(--hav-pin-cheap)" />
          </linearGradient>
          <filter id={`${uid}smid`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx={0} dy={4} stdDeviation={4} floodColor="var(--hav-pin-ink)" floodOpacity={0.12} />
          </filter>
          <filter id={`${uid}shigh`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx={0} dy={4} stdDeviation={4} floodColor="var(--hav-pin-expensive)" floodOpacity={0.32} />
          </filter>
          <filter id={`${uid}slow`} x="-30%" y="-30%" width="160%" height="160%">
            <feDropShadow dx={0} dy={4} stdDeviation={4} floodColor="var(--hav-sun-deep)" floodOpacity={0.32} />
          </filter>
        </defs>

        <g data-testid="chart-grid" data-reveal={rv(grid)} opacity={grid}>
          {ticks.map((tk) => (
            <line key={tk.f} x1={L} x2={R} y1={B - PH * tk.f} y2={B - PH * tk.f} stroke="color-mix(in srgb, var(--hav-pin-line) 16%, transparent)" strokeDasharray={tk.f === 1 ? undefined : "3 5"} />
          ))}
        </g>
        <g data-testid="chart-axis" data-reveal={rv(axis)} opacity={axis}>
          {ticks.map((tk) => (
            <text key={tk.f} x={L - 10} y={B - PH * tk.f + 4} textAnchor="end" fontSize={12} fontWeight={600} fill="var(--hav-fg-2)" className="font-sans tabular-nums">
              {tk.t}
            </text>
          ))}
        </g>
        <line x1={L} x2={L + PW * base} y1={B} y2={B} stroke="var(--hav-pin-ink)" strokeWidth={1.8} strokeLinecap="round" />

        {bars.map((b, i) => {
          if (b.rel === null) return null;
          const grow = span(ms, T0 + i * STEP, GROW);
          const hi = b.tone === "high" || b.tone === "low";
          const bounce = hi ? Math.sin(Math.PI * progressAt({ at: hiAt, dur: 520 }, ms)) * (phone ? 10 : 14) : 0;
          const colorIn = hi ? span(ms, hiAt + 40, 420) : 0;
          const d = barPath(X(i), bw, topOf(b.rel, grow) - bounce, B, rad);
          return (
            <g key={b.month} data-testid="year-bar" data-month={b.month} data-tone={b.tone} data-now={b.now ? "true" : undefined} data-reveal={rv(grow)} filter={`url(#${uid}smid)`}>
              <path d={d} fill={`url(#${uid}${b.now && !hi ? "now" : "mid"})`} />
              {hi && <path d={d} fill={`url(#${uid}${b.tone})`} opacity={colorIn} filter={`url(#${uid}s${b.tone})`} />}
            </g>
          );
        })}
        <g opacity={labelsA} transform={`translate(0 ${(1 - labelsA) * 6})`}>
          {bars.map((b, i) => (
            <text key={b.month} data-testid="year-month" x={X(i) + bw / 2} y={B + (phone ? 19 : 23)} textAnchor="middle" fontSize={12} fontWeight={b.tone === "high" || b.tone === "low" ? 700 : 400} fill={b.tone === "high" || b.tone === "low" ? "var(--hav-pin-ink)" : "var(--hav-fg-2)"} className="font-sans">
              {phone ? String(b.month) : `${b.month}월`}
            </text>
          ))}
        </g>
        {bars.map((b, i) => {
          if (b.rel === null || !b.value) return null;
          const hi = b.tone === "high" || b.tone === "low";
          const grow = span(ms, T0 + i * STEP, GROW);
          const bounce = hi ? Math.sin(Math.PI * progressAt({ at: hiAt, dur: 520 }, ms)) * (phone ? 10 : 14) : 0;
          return (
            <text key={b.month} data-testid="year-value" data-month={b.month} x={X(i) + bw / 2} y={topOf(b.rel, grow) - bounce - 7} textAnchor="middle" fontSize={12} fontWeight={b.now ? 700 : 600} fill={b.now ? "var(--hav-pin-cheap)" : "var(--hav-fg)"} opacity={grow} className="font-sans tabular-nums">
              {b.value}
            </text>
          );
        })}
        {tagOf("high", 0)}
        {tagOf("low", 1)}
        {tagOf("now", 2)}
      </svg>
      {hasH && (
        <ol data-testid="year-hbars" aria-label={aria} className="mb-h">
          {bars.flatMap((b) => {
            if (b.value == null || b.widthPct == null) return [];
            const kind = b.tone === "high" ? "high" : b.tone === "low" ? "low" : b.now ? "now" : null;
            const text = kind === "high" ? highText : kind === "low" ? lowText : nowText;
            return [
              <li key={b.month} data-testid="year-hrow" data-month={b.month} data-tone={b.tone} data-now={b.now ? "true" : "false"} className="mb-hrow">
                <span data-testid="year-hmonth" className="mb-hm">{`${b.month}월`}</span>
                <span data-testid="year-htrack" className="mb-ht">
                  <i data-testid="year-hfill" data-tone={b.tone} data-now={b.now ? "true" : "false"} className="mb-hf" style={{ width: `${b.widthPct}%` }} />
                </span>
                {kind ? (
                  <span data-testid="year-htag" data-kind={kind} className="mb-htag">{text}</span>
                ) : (
                  <span aria-hidden />
                )}
                <span data-testid="year-hvalue" className="mb-hv">{b.value}</span>
              </li>,
            ];
          })}
        </ol>
      )}
    </div>
  );
}
