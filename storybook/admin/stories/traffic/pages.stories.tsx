// 어드민 유입 화면 — 페이지별 평균 머문 시간 열 · 검색에서 고른 나라 표 (작업 0566)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { TrafficBody } from "../../../../apps/admin/src/features/traffic/traffic-body";
import { Ga4Report } from "../../../../packages/shared/src/contracts/ga4";

// 1280 폭 — 좁은 폭의 표 가로 스크롤은 이 작업 전부터 있던 모양이라 여기서 보지 않음
const meta = { title: "어드민/traffic/페이지 · 검색 나라", globals: { viewport: { value: "w1280", isRotated: false } } } satisfies Meta;
export default meta;

type Story = StoryObj;

const page = { views: 10, sessions: 5, engagementRate: 0.5, bounceRate: 0.5, viewsPerSession: 2 };
const report = (extra: object) => ({
  ok: true as const,
  data: Ga4Report.parse({
    daily: [{ day: "2026-12-13", users: 3, sessions: 4, pageViews: 9 }],
    sources: [],
    pages: [],
    engagement: { from: "2026-11-16", to: "2026-12-13", pages: [{ ...page, path: "/calc", users: 374, engagementSeconds: 4675 }, { ...page, path: "/budget" }] },
    ...extra,
  }),
});

export const WithData: Story = {
  name: "값 있음",
  render: () => <TrafficBody report={report({ searchCountries: { from: "2026-11-16", to: "2026-12-13", countries: [{ code: "VNM", count: 2 }, { code: "JPN", count: 7 }, { code: "XYZ", count: 1 }] } })} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const stays = c.getAllByTestId("traffic-engagement-row").map((r) => r.querySelector('[data-col="stay"]')?.textContent);
    await expect(stays).toEqual(["12.5초", "–"]);
    await expect(c.getByRole("columnheader", { name: "평균 머문 시간" })).toBeVisible();
    const rows = c.getAllByTestId("traffic-search-country-row").map((r) => [r.querySelector('[data-col="country"]')?.textContent, r.querySelector('[data-col="count"]')?.textContent]);
    await expect(rows).toEqual([["일본", "7"], ["베트남", "2"], ["XYZ", "1"]]);
  },
};

export const NotCollected: Story = {
  name: "검색 나라 수집 전",
  render: () => <TrafficBody report={report({})} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId("traffic-search-countries-empty")).toHaveTextContent("맞춤 측정기준");
    await expect(c.queryAllByTestId("traffic-search-country-row")).toHaveLength(0);
  },
};

export const NonePicked: Story = {
  name: "검색 나라 0건",
  render: () => <TrafficBody report={report({ searchCountries: { from: "2026-11-16", to: "2026-12-13", countries: [] } })} />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    const empty = c.getByTestId("traffic-search-countries-empty");
    await expect(empty).toHaveTextContent("고른 나라가 없습니다");
    await expect(empty).not.toHaveTextContent("맞춤 측정기준");
  },
};
