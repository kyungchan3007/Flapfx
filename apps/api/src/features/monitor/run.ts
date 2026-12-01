import { advance, decide, type Observation } from "./decision";
import { probePage, type Viewport } from "./probe";
import { monitorStore } from "./store";
import { sendTelegram } from "./telegram";
import { captureEvidence } from "./evidence";

const URL = "https://flapfx.com/";
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

export type MonitorEnv = { DB: D1Database; BROWSER: BrowserRun; TELEGRAM_BOT_TOKEN: string; TELEGRAM_CHAT_ID: string };

/** 수집 후 실행. 재빌드를 요청했다면 화면 기준일이 바뀔 시간을 주고, 같은 오류는 곧바로 재확인한다. */
export async function runMonitor(env: MonitorEnv, rebuildRequested: boolean): Promise<void> {
  const row = await env.DB.prepare("select max(date) as date from fx_rates").first<{ date: string | null }>();
  const expectedDate = row?.date ?? null;
  const store = monitorStore(env.DB);
  for (const viewport of ["desktop", "mobile"] as const) {
    const previous = await store.latest(viewport);
    let result = await probePage(env.BROWSER, URL, viewport);
    // 새 값으로 재빌드한 회차에만 최대 5분 더 기다린다. 화면이 먼저 갱신되면 바로 진행한다.
    if (rebuildRequested && expectedDate) {
      for (let i = 0; i < 5 && result.observation.displayedFxDate !== expectedDate; i++) {
        await sleep(60_000);
        result = await probePage(env.BROWSER, URL, viewport);
      }
    }
    const classify = (observation: Observation) => decide({ ...observation, collectedFxDate: expectedDate, dataReady: true });
    let decision = classify(result.observation);
    let next = advance(previous, decision.incident);
    if (decision.incident && !next.state.confirmed) {
      await sleep(5_000);
      result = await probePage(env.BROWSER, URL, viewport);
      decision = classify(result.observation);
      next = advance(next.state, decision.incident);
    }
    const at = new Date().toISOString();
    if (next.action) {
      const photo = next.action === "failure" ? await captureEvidence(env.BROWSER, viewport as Viewport) : null;
      await sendTelegram({ token: env.TELEGRAM_BOT_TOKEN, chatId: env.TELEGRAM_CHAT_ID, action: next.action, viewport: viewport as Viewport, decision, at, photo });
    }
    await store.record(viewport, at, decision, next.state, result.browserMs);
  }
}
