import type { Viewport } from "./probe";

const VIEWPORT = {
  desktop: { width: 1280, height: 800 },
  mobile: { width: 390, height: 844 },
} as const;

/** 장애가 확인됐을 때만 캡처한다. 브라우저 또는 페이지가 실패하면 텍스트 알림으로 넘어간다. */
export async function captureEvidence(browser: BrowserRun, viewport: Viewport): Promise<Blob | null> {
  try {
    const response = await browser.quickAction("screenshot", {
      url: "https://flapfx.com/",
      viewport: VIEWPORT[viewport],
      screenshotOptions: { type: "png" },
      gotoOptions: { waitUntil: "networkidle2", timeout: 30_000 },
    });
    if (!response.ok || !response.headers.get("Content-Type")?.startsWith("image/")) return null;
    const photo = await response.blob();
    // Telegram sendPhoto 제한은 10MB. 초과하면 문자 알림만 보낸다.
    return photo.size > 0 && photo.size <= 10_000_000 ? photo : null;
  } catch {
    return null;
  }
}
