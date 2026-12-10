// 작업 0170 → 작업 0267 → 작업 0466(누가 만드나요 삭제) — 소개(/about) 기준 카드 8개 → 작업 0496(카드마다 짧은 불릿 points · 자료 출처 카드 추가) (사용자 결정: 41번 · 팀 추천 문구)
// 환율 · 낮음 · 보통 · 높음 판정 · 여행 물가 · 항공료 지수 · 항공권 출발일 달력 · 직구 계산 · 방문 통계
// 글은 사용자가 본 문구(handoff 표 · 6번 · 7번은 사용자 결정 문구)라 그대로 고정 — 판정 설명은 사이트 신호 규칙(최근 90일 백분위 · SIG-05)
//
//   export const ABOUT_CARDS: readonly { id: string; title: string; points: readonly string[] }[]  // 8개 · 이 순서 · 불릿 하나 = 사실 하나
import { describe, expect, it } from "vitest";
import { ABOUT_CARDS } from "./criteria";

const card = (title: string) => ABOUT_CARDS.find((c) => c.title === title);
const text = (title: string) => (card(title)?.points ?? []).join("\n");

// 작업 0496: 사실은 그대로 · 문장만 짧은 불릿으로 (prd "FAQ · /about 기준 카드: 사실은 남기고 문장만 줄임")
const EXPECTED: [string, string[]][] = [
  ["환율", ["한국수출입은행 매매기준율 · 평일 낮 12시에 받음", "베트남 동 · 필리핀 페소 · 대만 달러는 한국은행 ECOS 매매기준율", "못 받으면 13시 30분 · 15시에 다시 받음", "그래도 없으면 해외 중앙은행 공개 환율 값"]],
  ["낮음 · 보통 · 높음 판정", ["최근 90일 중 오늘 환율의 위치로 판정", "낮은 쪽 30% 안이면 낮음 · 높은 쪽 30% 안이면 높음", "그 사이는 보통 · 앞으로를 예측하지 않음"]],
  ["여행 물가", ["세계은행 나라별 물가 수준 · 한국 = 100", "가계 소비 구매력평가(PA.NUS.PRVT.PP) ÷ 시장 환율(PA.NUS.FCRF)", "100보다 작으면 한국보다 물가가 낮음", "세계은행 자료에 없는 대만은 IMF 값"]],
  ["항공료 지수", ["통계청 국제항공료 · 해외단체여행비 지수 (2020년 = 100)", "실제 항공권 값이 아니라 달마다 오르내리는 정도"]],
  ["항공권 출발일 달력", ["인천 출발 · 1주 뒤 돌아오는 왕복 최저가 · 출발일마다", "받은 날의 가격이라 결제 가격과 다를 수 있음"]],
  ["직구 계산", ["면세 한도 · 미국 목록통관 200달러 · 그 밖 150달러", "관세청이 주마다 고시하는 과세환율로 원화 환산", "과세환율이 없으면 수출입은행 환율로 어림"]],
  ["방문 통계", ["쿠키를 쓰지 않음", "AI · 검색 봇 방문과 AI 서비스에서 넘어온 방문만 날짜별 횟수로 셈", "개인 정보는 저장하지 않음"]],
  ["자료 출처", ["환율 · 한국수출입은행 · 한국은행 ECOS (없는 날은 해외 중앙은행 공개 환율)", "물가 · 세계은행 · 대만은 IMF", "항공료 지수 · 통계청 KOSIS", "과세환율 · 관세청", "수입물가지수 · 한국은행 ECOS", "3D 모델 · Kenney (CC0)"]],
];

describe("기준 카드 8개 (작업 0267 · 0466 · 0496)", () => {
  it("제목 · 순서 — 항공료 지수 · 항공권 출발일 달력은 판정 · 물가 뒤 · 자료 출처는 마지막", () => {
    expect(ABOUT_CARDS.map((c) => c.title)).toEqual(EXPECTED.map(([t]) => t));
    expect(ABOUT_CARDS).toHaveLength(8);
  });

  it("id 는 서로 다르고 불릿은 비지 않음", () => {
    expect(new Set(ABOUT_CARDS.map((c) => c.id)).size).toBe(8);
    for (const c of ABOUT_CARDS) {
      expect(c.points.length, c.title).toBeGreaterThan(0);
      for (const p of c.points) expect(p.trim().length, `${c.title} 불릿`).toBeGreaterThan(0);
    }
  });

  it("불릿은 정한 문구 그대로 — 여덟 칸 모두 · 한 불릿 = 사실 하나(한 줄)", () => {
    for (const [title, points] of EXPECTED) expect(card(title)?.points, title).toEqual(points);
    for (const c of ABOUT_CARDS) for (const p of c.points) expect(p, `${c.title} 불릿에 줄바꿈 없음`).not.toContain("\n");
  });

  it("옛 글이 남지 않음 — 옛 제목(싼 편 · 비싼 편 신호) · '쿠키 없는 방문 수만' · 달러 기호 표기($200) · 옛 '1년 평균' 판정", () => {
    const all = ABOUT_CARDS.map((c) => `${c.title} ${c.points.join(" ")}`).join("\n");
    for (const old of ["싼 편 · 비싼 편 신호", "쿠키 없는 방문 수만", "$200", "$150", "1년 평균", "평일 12시", "대만은 비교에서 뺌"]) expect(all, old).not.toContain(old);
  });

  it("사실 — 판정 규칙 30% · 90일 · 받는 시각 12시 · 13시 30분 · 15시 · 면세 한도 200 · 150달러 · 예측하지 않음 · 지표 코드", () => {
    expect(text("낮음 · 보통 · 높음 판정")).toMatch(/90일[\s\S]*30%[\s\S]*30%/);
    expect(text("낮음 · 보통 · 높음 판정")).toContain("예측하지 않음");
    const rate = text("환율");
    for (const s of ["12시", "13시 30분", "15시", "한국은행 ECOS", "베트남 동", "필리핀 페소", "대만 달러", "해외 중앙은행 공개 환율"]) expect(rate, s).toContain(s);
    expect(rate, "예비 · Frankfurter 글자 없음").not.toMatch(/Frankfurter|예비/);
    const imp = text("직구 계산");
    for (const s of ["200달러", "150달러", "과세환율", "수출입은행"]) expect(imp, s).toContain(s);
    for (const s of ["PA.NUS.PRVT.PP", "PA.NUS.FCRF", "대만"]) expect(text("여행 물가"), s).toContain(s);
    for (const s of ["세계은행", "통계청", "관세청", "한국은행", "한국수출입은행"]) expect(text("자료 출처"), s).toContain(s);
  });

  it("항공권 자료의 제공처 이름은 넣지 않음(화면에 적혀 있지 않음 · 사용자 결정 대기)", () => {
    const all = ABOUT_CARDS.map((c) => c.points.join("\n")).join("\n");
    for (const name of ["SerpApi", "구글 항공권", "Google", "serpapi"]) expect(all, name).not.toContain(name);
  });
});
