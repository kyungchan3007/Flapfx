import type { Observation } from "./decision";

export type Viewport = "desktop" | "mobile";
type Browser = Pick<BrowserRun, "quickAction">;

const VIEWPORT = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
} as const;

type ContentResult = { success: true; result: string; meta: { status: number } };

/** Browser Run의 렌더링 결과를 판정기가 읽을 수 있는 관측값으로 바꾼다. */
export async function probePage(browser: Browser, url: string, viewport: Viewport): Promise<{ observation: Observation; browserMs: number | null }> {
  const empty: Observation = {
    httpStatus: null,
    rendered: false,
    headingVisible: false,
    displayedFxDate: null,
    collectedFxDate: null,
    dataReady: false,
  };
  try {
    const response = await browser.quickAction("content", {
      url,
      viewport: VIEWPORT[viewport],
      gotoOptions: { waitUntil: "networkidle2", timeout: 30_000 },
    });
    const used = Number(response.headers.get("X-Browser-Ms-Used"));
    const browserMs = Number.isFinite(used) && used > 0 ? used : null;
    if (!response.ok) return { observation: empty, browserMs };
    const body = await response.json() as ContentResult;
    if (!body.success || typeof body.result !== "string") return { observation: empty, browserMs };
    const html = body.result;
    const hasHero = /data-testid=["']home-hero["']/.test(html);
    const hasHeading = /<h1\b[^>]*id=["']timing-title["'][^>]*>/.test(html);
    const displayedFxDate = /data-fx-date=["'](\d{4}-\d{2}-\d{2})["']/.exec(html)?.[1] ?? null;
    return {
      observation: {
        ...empty,
        httpStatus: body.meta.status,
        rendered: /<body\b/i.test(html) && hasHero,
        headingVisible: hasHeading,
        displayedFxDate,
      },
      browserMs,
    };
  } catch {
    return { observation: empty, browserMs: null };
  }
}
