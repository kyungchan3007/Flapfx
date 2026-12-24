"use client";

// 도착지별 환전 타이밍 목록 — 흰 판 하나 · 선으로 줄 나눔 · 줄마다 국기 · 도시 · 통화 · 막대(쌈 · 중간 · 비쌈)+동그라미 · 금액 · 상태 (작업 0217 · 시안 A 목록)
//   금액 카운트업과 동그라미가 같은 진행 비율(useCountUp 의 progress)로 제자리까지 · 움직임 줄이기 · 서버 첫 그림 = 최종 값(금액 · 위치) · 숫자 글은 한 번만
//   화면에 들어오면 줄이 위에서부터 차례로(약 100ms 간격) 투명 → 보임 + 살짝 위로 나타나고, 그 줄의 카운트업 · 동그라미가 같은 순간 시작 (한 번만 · 움직임 줄이기 · 서버 첫 그림 = 그대로 보임)
//   요약 알약 펼치기(작업 0228 · 모션 13번): 카드가 화면 아래면 알약(국기들 + 요약 글)으로 접어 두었다가 윗부분이 들어오면 약 1초 동안 펼침 — 높이 · 모서리 → 줄 0.07초 간격 → 점은 가운데에서 오늘 자리로 · 금액은 90일 중간값에서 오늘 값으로(같은 시간) → 신호 글은 마지막 · 끝 상태 = 지금 운영 카드(인라인 값 · 알약 없음)
//   서버 첫 그림 · 움직임 줄이기 · 자바스크립트 꺼짐 = 처음부터 끝 상태 · 중간값이 없으면 금액은 오늘 값 그대로(카운트업 없음 · 숫자를 지어내지 않음)
//   319px 이하(접은 폴드)는 금액 · 상태 묶음을 도시 아래 줄로 — 도시 이름이 한 글자씩 꺾이지 않게 (작업 0511)
//   눈금 · 판정은 사이트 신호 규칙 그대로 (최근 90일 안의 위치 · SIG-01~05) · 신호가 없으면 "신호 없음" · 줄 전체가 그 통화 상세로
import { Flag } from "@hav/ui/data/flag";
import { formatCount } from "@hav/ui/hooks/count/use-count-up";
import Link from "next/link";
import type { CSSProperties } from "react";
import { useDestinationsPill } from "./use-destinations-pill";
import type { DestinationRowData } from "../common/destinations";
import { PHONE_DESTS, type PillFrame, pillFrame, pillRows, rateAt } from "./dest-motion";
import { usePhone } from "@/shared/sheet/use-chip-sheet";
import { DestinationsPill } from "./destinations-pill";
import { rowLinkLabel } from "./row-link-label";

const DOT = { cheap: "bg-pin-cheap", normal: "bg-pin-line", expensive: "bg-pin-expensive" } as const;
const RING = { cheap: "ring-pin-cheap", normal: "ring-pin-line", expensive: "ring-pin-expensive" } as const;

// 끝 상태의 진행 — 모두 1 (운영 카드 그대로)
const DONE: PillFrame = { grow: 1, pill: 0, row: 1, move: 1, status: 1 };

// f = 이 줄의 펼침 진행 · motion=false 면(끝 상태) 인라인 값 없이 그대로 그림
// fold = 휴대폰에서 접는 줄 · last = 휴대폰에서 마지막으로 보이는 줄(아래 선 없음 · 스크립트가 꺼지면 모두 보여 선도 그대로)
function Row({ row, f, motion, fold, last }: { row: DestinationRowData; f: PillFrame; motion: boolean; fold: boolean; last: boolean }) {
  const shown = row.rateValue === null ? null : `${formatCount(rateAt(row.rateStart, row.rateValue, f.move, row.rateDigits), row.rateDigits)}원`;
  const pos = row.position === null ? null : 0.5 + (row.position - 0.5) * f.move; // 가운데 선 → 오늘 자리
  const rowStyle = motion ? { opacity: f.row, transform: `translateY(${(1 - f.row) * 10}px)` } : undefined;
  const statusStyle = motion ? { opacity: f.status, transform: `translateY(${(1 - f.status) * 4}px)` } : undefined;
  const body = (
    <div data-testid="dest-row" className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-4 py-5 sm:grid-cols-[minmax(0,1.1fr)_minmax(0,1.7fr)_minmax(0,0.8fr)] sm:gap-x-8 sm:gap-y-0">
      <div className="flex min-w-0 items-center gap-4 max-[319px]:col-span-2">
        <span data-testid="dest-flag" className="shrink-0" aria-hidden={row.href ? true : undefined}>
          <Flag country={row.flag} label={row.flagLabel} className="h-7 w-[2.625rem] sm:h-8 sm:w-12" />
        </span>
        <div className="min-w-0">
          <p data-testid="dest-city" className="text-[1.375rem] leading-tight font-bold tracking-display break-keep text-fg sm:text-[1.75rem]">
            {row.city}
          </p>{" "}
          <p className="mt-0.5 text-note">{row.currencyLabel}</p>
        </div>
      </div>{" "}
      <div className="text-right max-[319px]:col-span-2 sm:col-start-3 sm:row-start-1">
        {shown && (
          <p data-testid="dest-rate" data-final={row.rateText} data-start={row.rateStart ?? undefined} className="text-[1.375rem] leading-tight font-bold tracking-display text-fg tabular-nums sm:text-[1.75rem]">
            {shown}
          </p>
        )}{" "}
        {row.signal && row.pinText ? (
          <p data-testid="dest-status" style={statusStyle} className="mt-1 inline-flex items-center gap-1.5 text-small font-semibold text-fg-2">
            <span aria-hidden className={`size-2 rounded-full ${DOT[row.signal]}`} />
            {row.pinText}
          </p>
        ) : (
          <p className="mt-1 text-note">{row.note}</p>
        )}
      </div>
      {row.signal && pos !== null && (
        <div data-testid="dest-scale" className="col-span-2 sm:col-span-1 sm:col-start-2 sm:row-start-1">
          <div className="relative h-5" aria-hidden>
            <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 rounded-full bg-line" />
            <div className="absolute top-1/2 left-1/2 h-4 w-0.5 -translate-x-1/2 -translate-y-1/2 bg-fg" />
            <span
              data-testid="dest-dot"
              data-position={row.position}
              className={`absolute top-1/2 size-[1.125rem] -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-card ring-[1.5px] ${DOT[row.signal]} ${RING[row.signal]}`}
              style={{ left: `${pos * 100}%` }}
            />
          </div>
          <div className="mt-1 flex justify-between text-[0.75rem] text-fg-2" aria-hidden>
            {/* 눈금 글은 장식 — 글자 노드로 두면 줄 링크의 "보이는 글" 로 잡혀 낭독 이름과 어긋남 (작업 0471) */}
            <span data-label="낮음" className="before:content-[attr(data-label)]" />
            <span data-label="중간" className="before:content-[attr(data-label)]" />
            <span data-label="높음" className="before:content-[attr(data-label)]" />
          </div>
        </div>
      )}
    </div>
  );
  const lastLine = last ? "[@media(scripting:enabled)]:max-sm:border-b-0" : "";
  const folded = fold ? "" : undefined;
  return row.href ? (
    <Link href={row.href} aria-label={rowLinkLabel(row)} style={rowStyle} data-phone-fold={folded} className={`press-fade transition-none! block hover:bg-surface-2/60 ${lastLine}`}>
      {body}
    </Link>
  ) : (
    <div style={rowStyle} data-phone-fold={folded} className={lastLine}>
      {body}
    </div>
  );
}

export function DestinationTable({ rows, windowDays = 90 }: { rows: DestinationRowData[]; windowDays?: number }) {
  const { ref, state, t, full, boot } = useDestinationsPill<HTMLDivElement>(rows.length);
  const motion = state !== "final";
  const phone = usePhone();
  // 카드 자리(레이아웃 높이)는 처음부터 끝 높이로 고정(작업 0398 · 화면에 들어올 때 435 → 984px 늘어나 아래가 밀리던 것을 없앰)
  // 0228 의 자라는 움직임은 그 자리 안에서 그대로: 보이는 틀(::before · 클리핑) 높이 · 모서리만 알약(--pill-h · 반지름 = 높이의 절반)에서 끝(100% · 24px)으로 (끝에는 인라인 값 없음 · 틀 모양은 globals.css)
  const g = state === "pill" ? 0 : pillFrame(t, 0).grow;
  const style = motion
    ? ({ "--vh": `calc(var(--pill-h) + (${full}px - var(--pill-h)) * ${g})`, "--vr": `calc(var(--pill-h) / 2 + (24px - var(--pill-h) / 2) * ${g})` } as CSSProperties)
    : undefined;
  return (
    <div
      ref={ref}
      data-testid="dest-list"
      data-state={state}
      data-boot={boot ? "" : undefined}
      style={style}
      className="relative isolate mt-8 divide-y divide-line border-2 border-transparent px-5 py-2 [--pill-h:4.75rem] sm:px-8 sm:[--pill-h:4.5rem]"
    >
      {(state !== "final" || boot) && <DestinationsPill rows={pillRows(rows, phone)} windowDays={windowDays} fade={state === "expanding" ? pillFrame(t, 0).pill : 1} />}
      {rows.map((row, i) => (
        <Row key={row.id} row={row} f={state === "pill" ? pillFrame(0, i) : state === "expanding" ? pillFrame(t, i) : DONE} motion={motion} fold={i >= PHONE_DESTS} last={i === PHONE_DESTS - 1 && rows.length > PHONE_DESTS} />
      ))}
    </div>
  );
}
