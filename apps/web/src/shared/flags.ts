// 기능 플래그 (작업 0499) — 미완성 기능을 develop 에 두되 운영에서는 꺼 둠 (develop 통째로 main 에 반영하기 위함)
//   값 하나씩: 켜려면 true · 목록에 없거나 false 면 꺼짐 · 처음엔 비어 있음
export const FLAGS: Record<string, boolean> = {};

/** 목록에 있는 값 그대로 · 모르는 이름 · 상속된 이름(constructor · __proto__ 등)은 false */
export function isOn(name: string, flags: Record<string, boolean> = FLAGS): boolean {
  return Object.prototype.hasOwnProperty.call(flags, name) && flags[name] === true;
}
