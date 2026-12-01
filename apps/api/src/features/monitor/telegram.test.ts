import { describe, expect, it, vi } from "vitest";
import { sendTelegram } from "./telegram";

describe("텔레그램 알림", () => {
  it("장애와 복구 메시지를 한국어로 보낸다", async () => {
    const fetcher = vi.fn().mockImplementation(async () => new Response('{"ok":true}', { status: 200 }));
    await sendTelegram({ token: "test-token", chatId: "123", action: "failure", viewport: "mobile", decision: { incident: "blank-screen", detail: "빈 화면" }, at: "2026-12-01 12:00 KST", fetcher });
    const [, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(JSON.parse(init.body as string)).toEqual({ chat_id: "123", text: expect.stringContaining("⚠️ flapfx.com 화면 이상\n화면: 모바일") });
    await sendTelegram({ token: "test-token", chatId: "123", action: "recovery", viewport: "mobile", decision: { incident: null, detail: "정상" }, at: "2026-12-01 13:30 KST", fetcher });
    expect(JSON.parse((fetcher.mock.calls[1] as [string, RequestInit])[1].body as string).text).toContain("화면 복구");
  });

  it("장애 화면이 있으면 사진과 설명을 한 메시지로 보낸다", async () => {
    const fetcher = vi.fn().mockResolvedValue(new Response('{"ok":true}', { status: 200 }));
    await sendTelegram({ token: "test", chatId: "123", action: "failure", viewport: "desktop", decision: { incident: "blank-screen", detail: "빈 화면" }, at: "2026-12-01", photo: new Blob(["png"], { type: "image/png" }), fetcher });
    const [url, init] = fetcher.mock.calls[0] as [string, RequestInit];
    expect(url).toContain("/sendPhoto");
    const form = init.body as FormData;
    expect(form.get("chat_id")).toBe("123");
    expect(form.get("caption")).toContain("빈 화면");
    expect(form.get("photo")).toBeInstanceOf(File);
  });

  it("전송 실패 시 토큰이나 응답 본문을 오류에 노출하지 않는다", async () => {
    const call = sendTelegram({ token: "secret", chatId: "123", action: "failure", viewport: "desktop", decision: { incident: "unreachable", detail: "사이트 접속 실패" }, at: "2026-12-01", fetcher: vi.fn().mockResolvedValue(new Response("secret", { status: 401 })) });
    await expect(call).rejects.toThrow("텔레그램 전송 실패: HTTP 401");
    const network = sendTelegram({ token: "secret", chatId: "123", action: "failure", viewport: "desktop", decision: { incident: "unreachable", detail: "사이트 접속 실패" }, at: "2026-12-01", fetcher: vi.fn().mockRejectedValue(new Error("secret")) });
    await expect(network).rejects.toThrow("텔레그램 전송 실패: 네트워크 오류");
  });
});
