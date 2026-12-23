// 작업 0221 사용자 결정 — 직구 계산 머리를 파랑 면으로 (시안 .tmp/redesign-1118/C/calc-blue.html · 파랑) (테스트 먼저 · 구현 전에는 FAIL 이 정상)
// 메뉴부터 제목 · 설명까지 파랑 면(메뉴와 한 면 · 홈 · 여행 물가와 같은 방식 · 같은 토큰 bg-pin-cheap) · 제목 흰 글자 · 금액 노랑 · 설명 옅은 흰 글자 · 라벨도 파랑 면 위 색
// 입력 카드 · 결과 꼬리표가 파랑 면과 흰 면 경계에 걸침(그리드 첫 줄만 파랑 · 카드는 위로 끌어올림) · 흰 카드는 그림자로 구분 · 제목 아래 세 줄 자리(0208 크기 고정)는 그대로 파랑 면 안
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it } from "vitest";

const WEB_SRC = resolve(__dirname, "..");
const page = readFileSync(join(WEB_SRC, "features/import-calc/calc-page.tsx"), "utf8");
const form = readFileSync(join(WEB_SRC, "features/import-calc/calculator/calc-form.tsx"), "utf8");
const code = (s: string) => s.replace(/\{\/\*[\s\S]*?\*\/\}/g, "").replace(/^\s*\/\/.*$/gm, "");

describe("직구 계산 — 파랑 첫 면", () => {
  it("파랑 띠는 그리드 첫 줄 전체 폭(bg-pin-cheap · col-span-3 · row-start-1) · 장식 표시 aria-hidden · data-testid=calc-band @design", () => {
    const m = /<div[^>]*data-testid="calc-band"[^>]*>/.exec(page)?.[0] ?? "";
    expect(m, "calc-band").not.toBe("");
    expect(m).toMatch(/aria-hidden/);
    expect(m).toMatch(/bg-pin-cheap/);
    expect(m).toMatch(/col-span-3/);
    expect(m).toMatch(/row-start-1/);
  });

  it("머리는 data-surface=\"dark\" 안(밝은 글자 토큰) · 큰 제목은 text-cheap 이 아님 · 금액은 bg=\"sea\"(노랑) · 설명은 text-fg-2 @design", () => {
    const c = code(page);
    expect(c).toMatch(/data-surface="dark"/);
    expect(c).not.toMatch(/<Title[^>]*text-cheap/);
    expect(c).toMatch(/<EmphText[^>]*bg="sea"/);
    // 작업 0496: 머리 설명 문장("물건 값을 넣으면 면세 한도 안인지 바로 알려 드립니다.")은 뺌 — 결과 칸이 같은 안내를 함
    expect(c).not.toContain("면세 한도 안인지 바로 알려 드립니다");
  });

  it("카드 줄은 파랑 띠 아래 둘째 줄에서 위로 끌어올려 경계에 걸침(-mt-) · 위에 보이게(relative z-10) @design", () => {
    const m = /<div[^>]*row-start-2[^>]*>/.exec(page)?.[0] ?? "";
    expect(m, "카드 줄").not.toBe("");
    expect(m).toMatch(/-mt-/);
    expect(m).toMatch(/relative z-10/);
  });

  it("제목 + 설명 덩어리의 자리(0208 크기 고정): 휴대폰도 두 줄 높이로 미리 잡음(작업 0296 · 0245 의 '639 이하는 미리 잡지 않음'을 바꿈) · 389 이하는 설명이 두 줄로 꺾여 한 줄 높이(13.6px) 더 · 768 이상은 한 줄 높이", () => {
    const c = code(page);
    // 작업 0496: 머리 설명을 뺐으므로 제목 자리는 설명 두 줄(3.4rem) 대신 0.75rem 만 더함 · 389 이하 보정(+13.6px)은 없어짐
    expect(c, "휴대폰 기본 min-h(두 줄 높이 + 0.75rem)").toMatch(/(?<![:\w-])min-h-\[calc\(2\.68\*clamp\(2\.25rem,4\.5vw,3\.5rem\)\+0\.75rem\)\]/);
    expect(c, "389 이하 +13.6px 보정은 없음(설명이 없어 줄 수 보정 불필요)").not.toMatch(/max-\[389px\]:min-h-\[calc\(/);
    expect(c, "768 이상 한 줄 높이").toMatch(/md:min-h-\[calc\(1\.34\*clamp\(2\.25rem,4\.5vw,3\.5rem\)/);
    expect(c, "옛 sm: 접두(640 이상만) 없음").not.toMatch(/sm:min-h-\[calc\(2\.68\*/);
    expect(c, "세 줄 높이(4.02) 기본 min-h 없음").not.toMatch(/(?<![:\w-])min-h-\[calc\(4\.02\*/);
    expect(c, "휴대폰 아래 여백 12.5rem (작업 0643: 큰 문장 자리 ↔ 결과 줄 24px)").toMatch(/(?<![:\w\]-])pb-\[12\.5rem\]/);
    expect(c, "359 이하(접은 폴드)만 11.75rem — 제목과 요약 상자 사이 24px (작업 0511)").toMatch(/max-\[359px\]:pb-\[11\.75rem\]/);
  });

  it("흰 카드(입력 · 결과)는 파랑 면 위에서 그림자 토큰으로 구분 · 휴대폰 요약 줄은 파랑 면 위에서도 보이게 가장자리 선(ring) @design", () => {
    expect(form).toMatch(/data-testid="calc-input"[^>]*shadow-(ticket|panel|pass)/);
    expect(readFileSync(join(WEB_SRC, "features/import-calc/calculator/calc-result.tsx"), "utf8")).toMatch(/data-testid="calc-result"[^>]*shadow-(ticket|panel|pass)/);
    // 작업 0643: 요약 줄이 <p> → 누르는 <button> · 클래스는 SUMMARY_BAR 에 모음
    expect(/<button[^>]*data-testid="calc-summary"[\s\S]*?<\/button>/.exec(form)?.[0] ?? "").toContain("className={SUMMARY_BAR}");
    expect(/const SUMMARY_BAR = \[[\s\S]*?\n\]/.exec(form)?.[0] ?? "").toMatch(/\bring-1\b/);
  });

  it("영문 라벨 없음 (사진 없음은 작업 0222 의 no-photos.test.ts 가 검사)", () => {
    expect(page).not.toMatch(/CUSTOMS|ITEM/);
  });
});
