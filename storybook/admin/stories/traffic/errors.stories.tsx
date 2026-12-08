// 어드민 유입 화면의 오류 탭 (작업 0520) — 상태 네 가지 · 문구 미등록 안내 · 탭 키보드 · 좁은 화면 넘침
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import { ErrorsBody } from "../../../../apps/admin/src/features/traffic/errors-body";
import { TrafficTabs } from "../../../../apps/admin/src/features/traffic/traffic-tabs";
import { useTrafficTab } from "../../../../apps/admin/src/features/traffic/use-traffic-tab";
import { Ga4Report } from "../../../../packages/shared/src/contracts/ga4";
import { overflowX } from "../../../web/stories/_play/page";
import { custom } from "../../../web/stories/_play/viewport";

const meta = { title: "어드민/traffic/오류 탭" } satisfies Meta;
export default meta;

type Story = StoryObj;

const errors = {
  from: "2026-11-10",
  to: "2026-12-07",
  days: [{ day: "2026-12-05", count: 1 }, { day: "2026-12-07", count: 1234 }],
  messages: [
    { kind: "error", text: "Cannot read properties of undefined (reading 'averageExchangeRateOfTheSelectedCurrency')", count: 1200 },
    { kind: "rejection", text: "Failed to fetch https://flapfx.com/_next/static/chunks/app/currencies/page.js", count: 35 },
  ],
  paths: [{ path: "/currencies/USD/very-long-path-segment-without-any-break-opportunity", count: 1235 }],
  yesterday: { day: "2026-12-07", count: 1234, top: null },
};
const report = (value: unknown) => ({ ok: true as const, data: Ga4Report.parse({ daily: [], sources: [], pages: [], errors: value }) });
const body = (value: Parameters<typeof ErrorsBody>[0]["report"]): Story["render"] => () => <ErrorsBody report={value} />;
const TABLES = ["errors-days", "errors-messages", "errors-paths"];
const has = (root: HTMLElement, id: string) => root.querySelector(`[data-testid="${id}"]`) !== null;
const notice = (id: string, text: string): Story["play"] => async ({ canvasElement }) => {
  await expect(within(canvasElement).getByTestId(id)).toHaveTextContent(text);
  for (const table of TABLES) await expect(has(canvasElement, table)).toBe(false);
};

export const Loading: Story = { name: "받는 중", render: body(null), play: notice("errors-loading", "받는 중") };
export const Failed: Story = { name: "받지 못함", render: body({ ok: false, reason: "시간 초과" }), play: notice("errors-failed", "시간 초과") };
export const Missing: Story = { name: "아직 받은 값 없음", render: body(report(null)), play: notice("errors-missing", "아직 받은 오류 값이 없습니다") };
export const Empty: Story = {
  name: "오류 없음",
  render: body(report({ ...errors, days: [], messages: [], paths: [], yesterday: { day: "2026-12-07", count: 0, top: null } })),
  play: notice("errors-empty", "2026-11-10 ~ 2026-12-07"),
};

const tables: Story["play"] = async ({ canvasElement }) => {
  const c = within(canvasElement);
  for (const table of TABLES) await expect(c.getByTestId(table)).toBeVisible();
  const days = c.getAllByTestId("errors-day-row");
  await expect(days).toHaveLength(2);
  await expect(days[0]).toHaveTextContent("2026-12-07");
  await expect(days[0]).toHaveTextContent("1,234");
  await expect(c.getAllByTestId("errors-message-row")[0]).toHaveTextContent("화면 코드 오류");
  await expect(c.getAllByTestId("errors-path-row")).toHaveLength(1);
  // 긴 문구 · 경로가 있어도 화면 전체는 가로로 밀리지 않음 (표 안에서만)
  await expect(overflowX()).toBeLessThanOrEqual(0);
};
export const Tables: Story = { name: "표 세 개", render: body(report(errors)), play: tables };
export const Tables270: Story = { name: "270 · 표 세 개 · 화면 넘침 없음", ...custom(270), render: body(report(errors)), play: async (context) => {
  await expect(window.innerWidth).toBe(270);
  await tables!(context);
} };
export const Tables390: Story = { name: "390 · 표 세 개 · 화면 넘침 없음", ...custom(390), render: body(report(errors)), play: tables };
export const Tables1280: Story = { name: "1280 · 표 세 개", globals: { viewport: { value: "w1280", isRotated: false } }, render: body(report(errors)), play: tables };

export const Unregistered: Story = {
  name: "문구 미등록 안내 · 날짜 · 경로는 보임",
  render: body(report({ ...errors, messages: null })),
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByTestId("errors-messages-unregistered")).toHaveTextContent("맞춤 측정기준");
    await expect(has(canvasElement, "errors-messages-none")).toBe(false);
    await expect(c.getAllByTestId("errors-day-row").length).toBeGreaterThan(0);
    await expect(c.getAllByTestId("errors-path-row").length).toBeGreaterThan(0);
  },
};
export const NoMessages: Story = {
  name: "문구 0건은 미등록과 다른 글",
  render: body(report({ ...errors, messages: [] })),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByTestId("errors-messages-none")).toBeVisible();
    await expect(has(canvasElement, "errors-messages-unregistered")).toBe(false);
  },
};

function Tabs() {
  const { tab, select, onKeyDown } = useTrafficTab();
  return (
    <>
      <TrafficTabs tab={tab} onSelect={select} onKeyDown={onKeyDown} />
      {(["traffic", "errors"] as const).map((id) => (
        <div key={id} id={`traffic-panel-${id}`} role="tabpanel" aria-labelledby={`traffic-tab-${id}`} hidden={tab !== id}>
          <button type="button">{id} 내용 단추</button>
        </div>
      ))}
    </>
  );
}
const clearHash = () => window.history.replaceState(window.history.state, "", `${window.location.pathname}${window.location.search}`);
export const Keyboard: Story = {
  name: "탭 · 화살표 · Home · End · Tab · 선택 상태 · 주소 해시",
  beforeEach: () => {
    clearHash();
    return clearHash;
  },
  render: () => <Tabs />,
  play: async ({ canvasElement }) => {
    const c = within(canvasElement);
    await expect(c.getByRole("tablist", { name: "유입 화면 보기" })).toBeVisible();
    const traffic = c.getByRole("tab", { name: "유입" });
    const errorTab = c.getByRole("tab", { name: "오류" });
    const selected = async (on: HTMLElement, off: HTMLElement) => {
      await waitFor(() => expect(on).toHaveAttribute("aria-selected", "true"));
      await expect(off).toHaveAttribute("aria-selected", "false");
      await expect(on).toHaveAttribute("tabindex", "0");
      await expect(off).toHaveAttribute("tabindex", "-1");
    };
    await selected(traffic, errorTab);
    await userEvent.tab();
    await expect(traffic).toHaveFocus();
    for (const [key, on, off, hash] of [
      ["{ArrowRight}", errorTab, traffic, "#errors"],
      ["{ArrowRight}", traffic, errorTab, ""],
      ["{ArrowLeft}", errorTab, traffic, "#errors"],
      ["{Home}", traffic, errorTab, ""],
      ["{End}", errorTab, traffic, "#errors"],
    ] as const) {
      await userEvent.keyboard(key);
      await selected(on, off);
      await expect(on).toHaveFocus();
      await expect(window.location.hash).toBe(hash);
    }
    // Tab 은 다른 탭이 아니라 고른 탭의 내용으로 빠져나감
    await userEvent.tab();
    await expect(c.getByRole("button", { name: "errors 내용 단추" })).toHaveFocus();
  },
};
