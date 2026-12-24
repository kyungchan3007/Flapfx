"use client";

// 휴대폰(640 미만) 하단 탭 바 + 그 높이만큼의 아래 여백 (작업 0641) — 레이아웃에 한 번 · 보임은 CSS 만
//   여백(tab-spacer)은 처음 그림부터 있어 페이지가 움직이지 않음
import "./tab-bar.css";
import { TabIcon } from "./tab-icon";
import { TABS } from "./tabs";
import { useTabBar } from "./use-tab-bar";

export function TabBar() {
  const { active, small } = useTabBar();
  return (
    <>
      <div aria-hidden className="tab-spacer" data-testid="tab-spacer" />
      {/* 360 이상은 더 많이 줄여도 누름 칸 44px 이 남음 · 움직임 줄이기는 전환도 크기 변화도 없음(기능 CSS 보다 앞서야 해 !) */}
      <nav aria-label="주요 페이지" className="tab-bar min-[360px]:[--tab-small:0.9] motion-reduce:transform-none! motion-reduce:transition-none!" data-testid="tab-bar" data-small={small || undefined}>
        {TABS.map((t) => (
          <a key={t.id} href={t.href} aria-current={t.id === active ? "page" : undefined} className="press-fade tab-link">
            <TabIcon id={t.id} />
            <span>{t.label}</span>
          </a>
        ))}
      </nav>
    </>
  );
}
