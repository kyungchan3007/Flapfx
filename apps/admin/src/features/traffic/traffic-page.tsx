"use client";

// 유입 화면 (작업 0324 · 사용자 결정 "GA4 확인하는 화면 하나") — 날짜별 · 유입 경로별 · 많이 본 페이지 · 받지 못한 값은 빈 칸 · 그래프는 자료가 쌓인 뒤 따로
import { AdminNav } from "@/shared/nav/admin-nav";
import { MEASURE_START } from "@/shared/site";
import { Stamp } from "@/shared/ui/panel/panel";
import { ErrorsBody } from "./errors-body";
import { TrafficBody } from "./traffic-body";
import { TrafficTabs } from "./traffic-tabs";
import { useGa4Report } from "./use-ga4-report";
import { TRAFFIC_TABS, useTrafficTab } from "./use-traffic-tab";

export function TrafficPage() {
  const report = useGa4Report();
  const { tab, select, onKeyDown } = useTrafficTab();
  return (
    <AdminNav page="traffic">
      <div className="adm-top">
        <div>
          <p className="adm-eyebrow">유입</p>
          <h1>방문이 어디서 얼마나 오는지</h1>
          <p className="adm-lede">구글 애널리틱스(GA4)가 센 운영 사이트 방문을 매일 한 번 받아 날짜별로 남깁니다. 어드민 방문은 세지 않습니다.</p>
          <p data-testid="traffic-start" className="adm-lede">GA4 측정 시작 {MEASURE_START.ga4} — 그 전 날짜는 자료가 없습니다.</p>
        </div>
        <Stamp>매일 04:50 받음 · 최근 28일</Stamp>
      </div>
      <TrafficTabs tab={tab} onSelect={select} onKeyDown={onKeyDown} />
      {TRAFFIC_TABS.map((t) => (
        <div key={t.id} id={`traffic-panel-${t.id}`} role="tabpanel" aria-labelledby={`traffic-tab-${t.id}`} hidden={tab !== t.id} className={tab === t.id ? "flex flex-col gap-4 sm:gap-5" : undefined}>
          {tab === t.id && (t.id === "errors" ? <ErrorsBody report={report} /> : <TrafficBody report={report} />)}
        </div>
      ))}
    </AdminNav>
  );
}
