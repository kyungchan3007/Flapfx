// 작업 0276 — "쌈 · 비쌈" 문구 바꾸기(A) 기능 e2e (사용자 결정: 보고한 문구안 · 시안 없음)
//   바뀐 곳: 홈 구간 제목 "가장 저렴한 달은 N월, 가장 비싼 달은 M월" · 말풍선 "가장 저렴한 달 / 가장 비싼 달" · 환율 판정 "낮음 · 보통 · 높음"(핀 · 눈금) · 소개 판정 제목 · 창밖 꼬리표
//   바뀌지 않는 곳(사용자 결정: 그대로 둠): 홈 카드 제목 "이번 주 가장 싸게 갈 수 있는 곳" · 달력 제목 "언제 떠나면 쌀까" · 꾸미는 말 "싼 편 · 비싼 편"
//   한 글자로 끊은 낱말 "쌈" · "비쌈" · "쌉니다" 와 "가장 싼 달 · 날 · 요일 · 출발" 은 홈 · 통화 상세 · 소개 · 여행 물가 · 여행 타이밍에 남지 않음(0276 홈 · 판정 · 소개 · 창밖 + 0277 여행 물가 · 항공료)
//   "가로로 넘치지 않는다"는 사용자 조건 — 문구가 길어진 홈 휴대폰 제목 · 말풍선 폭 · 판정 줄에서 확인
import { expect, test } from "@playwright/test";
import { forceDefaultHero } from "./default-hero";

test.beforeEach(async ({ page }) => {
  await forceDefaultHero(page);
});

/** 낱말 하나로 끊은 "쌈" · "비쌈" (한글 앞뒤가 없는 경우) */
/** 낱말 "쌉니다"(앞에 '비'가 붙은 "비쌉니다"는 새 문구라 제외) · "가장 싼 달 · 날 · 요일 · 출발" */

test.describe('"쌈 · 비쌈" 문구 바꾸기 (작업 0276 · A)', () => {
    // 작업 0505: 넓은 화면 프로젝트는 1280 · 휴대폰 프로젝트는 390 한 번씩
    test("문구가 길어진 홈 12달 제목 · 도착지 판정 줄에서 가로 넘침 없음 · 제목이 화면 안", async ({ page, isMobile }) => {
      const [width, height] = isMobile ? [390, 844] : [1280, 800];
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await page.waitForLoadState("networkidle");
      const title = page.locator("#year-title");
      test.skip((await title.count()) === 0, "12달 구역 없음");
      await title.scrollIntoViewIfNeeded();
      const b = (await title.boundingBox())!;
      expect(b.x, "제목 왼쪽").toBeGreaterThanOrEqual(-1);
      expect(b.x + b.width, "제목 오른쪽").toBeLessThanOrEqual(width + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), "가로 넘침").toBeLessThanOrEqual(0);
    });
});
