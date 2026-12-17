// 작업 0609 (이슈 #871) — 소개(/about) 문구 원본: 규칙 숫자는 받은 규칙에서 읽고 · 신호 규칙을 못 받으면 숫자 없는 문장 · 문장은 명사형
//   기준: .agents/specs/0609-about-redesign/prd.md "지킬 것" · sdd "검증 계획"
//   aboutCopy(rule, duty) · signalRatio(rule) 의 모양은 builder 구현(criteria.ts)을 따름
import type { SignalRule } from "@hav/shared/signal";
import { describe, expect, it } from "vitest";
import { aboutCopy, signalRatio, type AboutCopy } from "./criteria";

const RULE: SignalRule = { windowDays: 90, cheapAt: 0.3, expensiveAt: 0.7, minCoverage: 0.8 };
const DUTY = { usList: 200, other: 150 };

/** 문구 모든 글자 — 이름 · 설명 · 불릿 · 출처 전부 */
function strings(c: AboutCopy): string[] {
  return [
    ...c.head.lines, c.head.lead, ...c.head.badges,
    ...c.uses.flatMap((u) => [u.title, u.desc, u.cta]),
    c.signal.title, c.signal.desc, c.signal.reading, ...c.signal.labels.flatMap((l) => [l.name, l.note]),
    ...c.cards.flatMap((k) => [k.title, k.desc, ...k.points]),
    ...c.notes, ...c.sources.flatMap((x) => [x.name, x.org]), ...c.privacy,
  ];
}
/** 문장(끝맺음 검사 대상) — 판정 이름(낮음 · 보통 · 높음)과 제목은 제외 */
function sentences(c: AboutCopy): string[] {
  return [
    c.head.lead, ...c.head.badges, ...c.uses.map((u) => u.desc), c.signal.desc, c.signal.reading,
    ...c.cards.flatMap((k) => [k.desc, ...k.points]), ...c.notes, ...c.privacy,
  ];
}

describe("막대 비율 — 신호 규칙에서 (cheapAt · expensiveAt − cheapAt · 1 − expensiveAt)", () => {
  it("지금 규칙 0.3 · 0.7 이면 30 · 40 · 30", () => {
    expect(signalRatio(RULE)).toEqual([30, 40, 30]);
  });

  it("규칙을 바꾸면 비율이 따라감 (화면 파일에 숫자가 박혀 있지 않음)", () => {
    expect(signalRatio({ ...RULE, cheapAt: 0.2, expensiveAt: 0.8 })).toEqual([20, 60, 20]);
    expect(signalRatio({ ...RULE, cheapAt: 0.25, expensiveAt: 0.9 })).toEqual([25, 65, 10]);
  });

  it("어떤 규칙이든 세 칸 합이 100", () => {
    for (const [a, b] of [[0.333, 0.667], [0.1, 0.95], [0.3, 0.7], [0.45, 0.55]] as const) {
      const r = signalRatio({ ...RULE, cheapAt: a, expensiveAt: b });
      expect(r[0] + r[1] + r[2], `${a} ${b}`).toBe(100);
    }
  });
});

describe("규칙 숫자가 문장으로 — 받은 값 그대로", () => {
  it("90일 · 30% 가 신호 규칙에서 읽힘", () => {
    const s = aboutCopy(RULE, DUTY).signal;
    expect(s.ratio).toEqual([30, 40, 30]);
    expect(s.desc).toContain("90일");
    expect(s.reading).toContain("90일");
    expect(s.reading).toContain("30%");
    expect(s.labels.map((l) => l.note).join(" ")).toContain("30%");
  });

  it("막대 · 이름표 칸 비율 문자열은 criteria 가 만들어 넘김 (화면에 숫자를 적지 않음)", () => {
    expect(aboutCopy(RULE, DUTY).signal.columns).toBe("30fr 40fr 30fr");
    expect(aboutCopy({ ...RULE, cheapAt: 0.2, expensiveAt: 0.8 }, DUTY).signal.columns).toBe("20fr 60fr 20fr");
  });

  it("규칙을 바꿔 넣으면 문장이 따라감 · 옛 숫자가 남지 않음", () => {
    const c = aboutCopy({ ...RULE, windowDays: 60, cheapAt: 0.2, expensiveAt: 0.8 }, DUTY);
    expect(c.signal.ratio).toEqual([20, 60, 20]);
    const all = strings(c).join("\n");
    expect(all).toContain("60일");
    expect(all).toContain("20%");
    expect(all).not.toContain("90일");
    expect(all).not.toContain("30%");
  });

  it("면세 한도 200 · 150달러가 넘긴 값 그대로 · 바꿔 넣으면 따라감", () => {
    const tax = (d: { usList: number; other: number }) => aboutCopy(RULE, d).cards.find((k) => k.title === "직구 세금")!.points.join("\n");
    expect(tax(DUTY)).toContain("미국 200달러");
    expect(tax(DUTY)).toContain("그 밖 150달러");
    expect(tax({ usList: 300, other: 100 })).toContain("미국 300달러");
    expect(tax({ usList: 300, other: 100 })).toContain("그 밖 100달러");
    expect(tax({ usList: 300, other: 100 })).not.toContain("200달러");
  });
});

describe("신호 규칙을 못 받음 (빌드 때 API 실패) — 숫자를 지어내지 않음", () => {
  const c = aboutCopy(null, DUTY);

  it("막대 비율 없음 · 판정 설명 · 이름표 · 읽기 글에 숫자 없음", () => {
    expect(c.signal.ratio).toBeNull();
    for (const t of [c.signal.desc, c.signal.reading, ...c.signal.labels.flatMap((l) => [l.name, l.note])]) expect(t, t).not.toMatch(/\d/);
  });

  it("이름표 칸은 균등 1fr 1fr 1fr (막대가 없으니 규칙 비율을 쓰지 않음)", () => {
    expect(c.signal.columns).toBe("1fr 1fr 1fr");
  });

  it("화면 글 어디에도 기간 · 퍼센트 숫자(90일 · 30% 같은 것)가 없음", () => {
    expect(strings(c).filter((t) => /\d+\s*일|\d+\s*%/.test(t))).toEqual([]);
  });

  it("알아 둘 점에도 기간 숫자 없음 · 판정 이름 셋은 그대로", () => {
    for (const n of c.notes) expect(n, n).not.toMatch(/\d/);
    expect(c.signal.labels.map((l) => l.name)).toEqual(["낮음", "보통", "높음"]);
  });

  it("면세 한도는 규칙과 따로 라우트 값이라 신호 실패여도 그대로", () => {
    expect(c.cards.find((k) => k.title === "직구 세금")!.points.join("\n")).toContain("미국 200달러");
  });
});

describe("구성 — 사용자가 확정한 시안 (prd 구성)", () => {
  const c = aboutCopy(RULE, DUTY);

  it("머리: 두 줄 제목 · 작은 표시 셋", () => {
    expect(c.head.lines).toEqual(["환전 · 직구 시점을", "숫자로 보는 곳"]);
    expect(c.head.badges).toEqual(["평일 낮 12시 갱신", "무료 · 가입 불필요", "쿠키 미사용"]);
  });

  it("할 수 있는 일: 링크 카드 셋 · 환전 시점 → /#today · 여행지 고르기 → /budget · 직구 결제액 → /calc", () => {
    expect(c.uses.map((u) => [u.title, u.href])).toEqual([["환전 시점", "/#today"], ["여행지 고르기", "/budget"], ["직구 결제액", "/calc"]]);
  });

  it("숫자 읽는 법: 판정 큰 카드 + 작은 카드 넷 (여행 물가 · 직구 세금 · 항공료 지수 · 항공권 달력)", () => {
    expect(c.cards.map((k) => k.title)).toEqual(["여행 물가", "직구 세금", "항공료 지수", "항공권 달력"]);
  });

  it("알아 둘 점 불릿 넷 · 자료 출처 여섯 줄(이름 · 기관) · 개인 정보 불릿 둘", () => {
    expect(c.notes).toHaveLength(4);
    expect(c.sources).toHaveLength(6);
    for (const { name, org } of c.sources) expect([name, org].every((t) => t.length > 0), name).toBe(true);
    expect(c.privacy).toHaveLength(2);
  });

  it("'만든 방식' 칸은 없음 (사용자 결정)", () => {
    expect(strings(c).join("\n")).not.toContain("만든 방식");
  });
});

describe("문장 규칙 — 명사형 · 개발 문서 말 없음", () => {
  for (const [name, rule] of [["규칙 있음", RULE], ["규칙 없음", null]] as const) {
    const c = aboutCopy(rule, DUTY);

    it(`${name}: '음 · 아님 · 없음' 으로 끝나는 문장 없음 (판정 이름 낮음 · 높음 은 문장이 아님)`, () => {
      expect(sentences(c).filter((s) => /(음|아님|없음)$/.test(s.trim()))).toEqual([]);
    });

    it(`${name}: 긴 줄표 없음`, () => {
      expect(strings(c).filter((s) => /[—–]/.test(s))).toEqual([]);
    });

    it(`${name}: 지표 코드 · 재시도 시각 같은 개발 문서 말이 화면 글에 없음`, () => {
      expect(strings(c).filter((s) => /PA\.NUS|PRVT|FCRF|13시 30분|15시|재시도|ECOS|매매기준율/.test(s))).toEqual([]);
    });
  }
});
