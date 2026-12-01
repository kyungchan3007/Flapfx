import { describe, expect, it, vi } from "vitest";
import { captureEvidence } from "./evidence";

describe("장애 화면 증거", () => {
  it("모바일 화면을 캡처하고 이미지 응답만 받는다", async () => {
    const quickAction = vi.fn().mockResolvedValue(new Response(new Blob(["png"], { type: "image/png" }), { headers: { "Content-Type": "image/png" } }));
    const photo = await captureEvidence({ quickAction } as never, "mobile");
    expect(photo?.size).toBe(3);
    expect(quickAction).toHaveBeenCalledWith("screenshot", expect.objectContaining({ viewport: { width: 390, height: 844 } }));
  });

  it("캡처 실패 시 문자 알림을 보낼 수 있도록 빈 값으로 돌린다", async () => {
    const quickAction = vi.fn().mockRejectedValue(new Error("down"));
    expect(await captureEvidence({ quickAction } as never, "desktop")).toBeNull();
  });
});
