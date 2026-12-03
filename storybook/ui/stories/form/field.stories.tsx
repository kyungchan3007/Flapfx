import type { Meta, StoryObj } from "@storybook/react-vite";
import { FieldLabel, Input, Select, UnitInput } from "@hav/ui/form/field";

const meta = { title: "범용/form/Field" } satisfies Meta;
export default meta;

type Story = StoryObj;

export const Default: Story = {
  name: "기본",
  render: () => (
    <div className="grid max-w-sm gap-4">
      <FieldLabel label="물건 값">
        <UnitInput unit="USD" defaultValue="120" inputMode="decimal" />
      </FieldLabel>
      <FieldLabel label="통화">
        <Select defaultValue="USD">
          <option value="USD">미국 달러</option>
          <option value="JPY">일본 엔</option>
        </Select>
      </FieldLabel>
    </div>
  ),
};
export const Empty: Story = {
  name: "빈 값",
  render: () => <FieldLabel label="도시 검색"><Input placeholder="도시 · 나라 검색" /></FieldLabel>,
};
export const Invalid: Story = {
  name: "오류",
  render: () => (
    <div className="max-w-sm">
      <FieldLabel label="물건 값">
        <Input aria-invalid="true" aria-describedby="price-error" defaultValue="-1" />
      </FieldLabel>
      <p id="price-error" className="mt-2 text-small text-expensive">0보다 큰 숫자를 넣어 주세요</p>
    </div>
  ),
};
