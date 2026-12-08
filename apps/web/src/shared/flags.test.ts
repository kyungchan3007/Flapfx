// 기능 플래그 (작업 0499 7단계 · 테스트 먼저 — flags.ts 구현 전에는 FAIL 이 정상)
//
// [계약] flags.ts
//   export const FLAGS: Record<string, boolean>   처음엔 빈 목록 · 값은 true / false 만
//   export function isOn(name: string, flags = FLAGS): boolean   목록에 있는 값 그대로 · 모르는 이름 false · 상속된 이름(constructor · toString · __proto__)도 false
import { describe, expect, it } from "vitest";
import { FLAGS, isOn } from "./flags";

describe("기능 플래그", () => {
  it("모르는 이름은 false", () => {
    expect(isOn("없는-기능")).toBe(false);
    expect(isOn("")).toBe(false);
  });

  it("목록에 있는 값 그대로 — true 는 true · false 는 false", () => {
    expect(isOn("a", { a: true })).toBe(true);
    expect(isOn("a", { a: false })).toBe(false);
    expect(isOn("b", { a: true })).toBe(false);
  });

  it("상속된 이름은 켜진 것으로 보지 않음", () => {
    for (const name of ["constructor", "toString", "__proto__", "hasOwnProperty"]) expect(isOn(name, {})).toBe(false);
    expect(isOn("constructor")).toBe(false);
  });

  it("FLAGS 는 객체이고 값은 모두 불리언 (처음엔 비어 있어도 됨)", () => {
    expect(typeof FLAGS).toBe("object");
    expect(FLAGS).not.toBeNull();
    for (const v of Object.values(FLAGS)) expect(typeof v).toBe("boolean");
  });

  it("기본 목록으로 부르면 FLAGS 값 그대로", () => {
    for (const [name, v] of Object.entries(FLAGS)) expect(isOn(name)).toBe(v);
  });
});
