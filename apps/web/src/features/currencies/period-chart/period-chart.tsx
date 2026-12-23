"use client";

// 1년 흐름 — 새 디자인(작업 0219 · 시안 F): 왼쪽 큰 제목 "○ 흐름" · 오른쪽 기간 알약 묶음 "1개월 · 3개월 · 1년" · 가로 전체 2D 선 그래프(공통 LineChart · 0216) — 그라데이션 면 · 값 · 날짜 눈금 · 최고(빨강) · 최저(남색) 점 · 평균 점선 · 끝 "오늘" 큰 숫자 말풍선 · 순서 움직임(한 번)
//   빌드 때 받은 1년치를 화면에서 자르기만 함 (다시 받지 않음) · 기간 탭 기능은 그대로 (6개월 칩은 화면에서 뺌) · 점은 모두 받은 실제 일별 값
import { LineChart } from "@hav/ui/data/line-chart";
import { CHIP_PERIODS } from "./period-chart-view";
import { PeriodMobile } from "./period-mobile";
import { usePeriodChart } from "./use-period-chart";
import { SUB_TITLE } from "@/shared/text/heading";

type Props = {
  rates: { date: string; baseRate: number }[];
  unit?: number;
  unitText: string;
  /** 100 단위 통화의 낱말("엔") — 좁은 화면 단위 글 */
  unitWord?: string;
  lastTone?: "cheap" | "normal" | "expensive" | null;
  /** "더 보기" 시트 안 — 제목 없이 (작업 0643) */
  inSheet?: boolean;
};

export function PeriodChart({ rates, unit = 1, unitText, unitWord = "", lastTone, inSheet = false }: Props) {
  const { id, setId, period, mobile, chart: v, still, gradientId } = usePeriodChart(rates, unit, `${unitText}${unitWord}`);
  void lastTone; // 판정 색은 그래프 끝 말풍선 대신 위 카드가 보임 (시안 F: 끝 말풍선은 울트라마린)
  return (
    <section data-testid="year-flow" aria-labelledby={inSheet ? undefined : "year-flow-title"} aria-label={inSheet ? `${period.label} 흐름` : undefined}>
      <div className="flex flex-wrap items-center justify-between gap-4">
        {!inSheet && (
          <h2 id="year-flow-title" className={SUB_TITLE}>
            {period.label} 흐름
          </h2>
        )}
        <div className="inline-flex rounded-pill border-2 border-line bg-card p-1 max-sm:w-full" role="group" aria-label="기간">
          {CHIP_PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={p.id === id}
              onClick={() => setId(p.id)}
              className={`press tap-44 rounded-pill px-4 py-1.5 text-small font-bold max-sm:flex-1 ${p.id === id ? "bg-pin-ink text-foam" : "text-fg hover:bg-surface-2"}`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>
      {/* 640 미만(휴대폰)은 겹친 글자 대신 휴대폰 모양 (작업 0517 · 0523) — 폭 나누기는 CSS 만 */}
      <div data-testid="period-chart" className={`mt-4 ${mobile ? "max-sm:hidden" : ""}`}>
        {v ? (
          <LineChart
            // 움직임은 처음 한 번만 — 칩으로 기간을 바꾼 뒤에는 바로 최종 모양
            still={still}
            aria={v.aria}
            x={v.x}
            y={v.y}
            xTicks={v.xTicks}
            series={[{ id: "rate", color: "var(--hav-pin-cheap)", points: v.points, area: 0.22, width: 2.6, end: v.end }]}
            marks={v.marks}
            refs={v.refs}
            height={380}
            heightPhone={300}
            pad={{ l: 56, t: 52 }}
            padPhone={{ l: 50, t: 44 }}
          />
        ) : (
          <p className="border-t-2 border-line py-6 text-sm text-fg-2">{period.label} 흐름을 그릴 기록이 모자랍니다</p>
        )}
      </div>
      {mobile && <PeriodMobile view={mobile} gradientId={gradientId} className="mt-4 hidden max-sm:block" />}
    </section>
  );
}
