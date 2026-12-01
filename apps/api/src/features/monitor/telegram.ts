import type { AlertAction, Decision } from "./decision";
import type { Viewport } from "./probe";

/** 토큰은 URL에만 사용하고, 응답 본문·URL·토큰은 오류나 로그에 넣지 않는다. */
export async function sendTelegram(input: {
  token: string;
  chatId: string;
  action: Exclude<AlertAction, null>;
  viewport: Viewport;
  decision: Decision;
  at: string;
  fetcher?: typeof fetch;
}): Promise<void> {
  const label = input.viewport === "mobile" ? "모바일" : "PC";
  const title = input.action === "failure" ? "⚠️ flapfx.com 화면 이상" : "✅ flapfx.com 화면 복구";
  const text = `${title}\n화면: ${label}\n시각: ${input.at}\n결과: ${input.decision.detail}`;
  let response: Response;
  try {
    response = await (input.fetcher ?? fetch)(`https://api.telegram.org/bot${input.token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: input.chatId, text }),
    });
  } catch {
    throw new Error("텔레그램 전송 실패: 네트워크 오류");
  }
  if (!response.ok) throw new Error(`텔레그램 전송 실패: HTTP ${response.status}`);
}
