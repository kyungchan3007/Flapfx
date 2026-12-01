import { describe, expect, it, vi } from "vitest";
import { decide } from "./decision";
import { probePage } from "./probe";

const browser = (response: Response) => ({ quickAction: vi.fn().mockResolvedValue(response) });
const content = (html: string, status = 200) => new Response(JSON.stringify({ success: true, result: html, meta: { status } }), {
  headers: { "X-Browser-Ms-Used": "1500" },
});

describe("Browser Run 화면 검사", () => {
  it("실제로 렌더링된 홈의 핵심 영역과 브라우저 사용 시간을 읽는다", async () => {
    const b = browser(content('<html><body><main data-fx-date="2026-12-01"><section data-testid="home-hero"><h1 id="timing-title">여행</h1></section></main></body></html>'));
    const result = await probePage(b as never, "https://flapfx.com/", "mobile");
    expect(result.observation).toMatchObject({ httpStatus: 200, rendered: true, headingVisible: true, displayedFxDate: "2026-12-01" });
    expect(result.browserMs).toBe(1500);
    expect(b.quickAction).toHaveBeenCalledWith("content", expect.objectContaining({ viewport: { width: 390, height: 844 } }));
  });

  it("본문이 비었거나 핵심 제목이 없으면 장애로 분류한다", async () => {
    const blank = await probePage(browser(content("<html><body></body></html>")) as never, "https://flapfx.com/", "desktop");
    expect(decide(blank.observation).incident).toBe("blank-screen");
    const missing = await probePage(browser(content('<body><section data-testid="home-hero"></section></body>')) as never, "https://flapfx.com/", "desktop");
    expect(decide(missing.observation).incident).toBe("missing-content");
  });

  it("사이트 HTTP 오류와 브라우저 호출 실패를 구분한다", async () => {
    const serverError = await probePage(browser(content("<body></body>", 503)) as never, "https://flapfx.com/", "desktop");
    expect(decide(serverError.observation).incident).toBe("http-error");
    const failed = await probePage({ quickAction: vi.fn().mockRejectedValue(new Error("timeout")) } as never, "https://flapfx.com/", "desktop");
    expect(decide(failed.observation).incident).toBe("unreachable");
  });
});
