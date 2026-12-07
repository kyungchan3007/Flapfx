// 작업 0481 (#627) — 통화 걸러 보기를 통화별 정적 페이지로 · /prices 는 서버 그림을 그대로 이어받음
//   예전: ?currency= 를 useSearchParams 로 읽어 노선 · 세 칸 목록을 브라우저에서 통째로 다시 그림 → 교체 순간 옛 요소를 읽은 e2e 가 흔들림
//   지금: /prices/currency/<코드> 를 빌드 때 만듦 · 옛 주소 301 은 워커 단위 테스트(worker/prices-route.test.ts) — e2e 서버는 워커를 지나지 않음
import { expect, test } from "@playwright/test";

test.describe("여행 물가 통화별 정적 페이지 (작업 0481)", () => {

  test("사이트맵의 통화별 물가 주소는 모두 열리고(200) 안내가 있음 · 제목에 통화 코드 @wide", async ({ request }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const paths = [...xml.matchAll(/<loc>[^<]*?(\/prices\/currency\/[A-Z]{3})<\/loc>/g)].map((m) => m[1]);
    expect(paths.length, "사이트맵에 통화별 물가 주소").toBeGreaterThan(0);
    for (const p of paths) {
      const res = await request.get(p);
      expect(res.status(), p).toBe(200);
      const html = await res.text();
      expect(html, `${p} 제목`).toContain(`(${p.slice(-3)}) 쓰는 나라 물가`);
      if (html.includes('data-testid="price-bands"')) expect(html, `${p} 안내`).toContain('data-testid="price-filter"');
    }
  });
});
