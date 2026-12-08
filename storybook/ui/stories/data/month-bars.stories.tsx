import type { Meta, StoryObj } from "@storybook/react-vite";
import { type MonthBar, MonthBars } from "@hav/ui/data/month-bars";

const meta = { title: "범용/data/MonthBars" } satisfies Meta;
export default meta;

type Story = StoryObj;

const bars = (rel: (m: number) => number | null): MonthBar[] => Array.from({ length: 12 }, (_, i) => ({ month: i + 1, tone: rel(i) === null ? "none" : i === 7 ? "high" : i === 10 ? "low" : "mid", rel: rel(i) }));
const ticks = [{ f: 0, t: "0" }, { f: 1, t: "100" }];

export const Default: Story = {
  name: "기본",
  render: () => <MonthBars aria="월별 항공료 · 8월이 가장 높고 11월이 가장 낮음" ticks={ticks} highText="가장 비쌈" lowText="가장 쌈" bars={bars((i) => (i === 7 ? 1 : i === 10 ? 0.4 : 0.7))} />,
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <MonthBars aria="자료 없음" ticks={ticks} highText="가장 비쌈" lowText="가장 쌈" bars={bars(() => null)} />,
};

const withValues = (): MonthBar[] => bars((i) => (i === 7 ? 1 : i === 10 ? 0.4 : 0.7)).map((b, i) => ({ ...b, value: (120 + i * 1.7).toFixed(1), now: b.month === 12, widthPct: 20 + (i / 11) * 80 }));
export const NowAndValues: Story = {
  name: "이번 달 · 값 글 (좁은 폭은 가로 막대)",
  render: () => <MonthBars aria="월별 항공료 지수 · 12월이 이번 달" ticks={ticks} highText="가장 비싼 달" lowText="가장 저렴한 달" nowText="이번 달" bars={withValues()} />,
};

// 폭에 따라 배치가 달라지는 곳은 경계 폭 스토리를 따로 둠 — 실행기가 폭을 돌지 않음 (작업 0513)
export const Default1280: Story = { ...Default, name: "기본 · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
export const NowAndValues1280: Story = { ...NowAndValues, name: "이번 달 · 값 글 (좁은 폭은 가로 막대) · 1280", globals: { viewport: { value: "w1280", isRotated: false } } };
