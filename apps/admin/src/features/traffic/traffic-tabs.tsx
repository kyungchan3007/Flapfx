// 유입 | 오류 탭 줄 (작업 0520) — 그리기만 (이동 · 기억은 use-traffic-tab) · 모양은 어드민 묶음 버튼(adm-seg)과 같음
import type { KeyboardEvent } from "react";
import { TRAFFIC_TABS, type TrafficTab } from "./use-traffic-tab";

export function TrafficTabs({ tab, onSelect, onKeyDown }: { tab: TrafficTab; onSelect: (tab: TrafficTab) => void; onKeyDown: (e: KeyboardEvent<HTMLElement>) => void }) {
  return (
    <div>
      <div data-testid="traffic-tabs" role="tablist" aria-label="유입 화면 보기" className="adm-seg" onKeyDown={onKeyDown}>
        {TRAFFIC_TABS.map((t) => (
          <button
            key={t.id}
            id={`traffic-tab-${t.id}`}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            aria-controls={`traffic-panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1}
            onClick={() => onSelect(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
    </div>
  );
}
