// 작업 0520 — 브라우저 오류를 GA4 exception 으로: 운영에서만 · 개인정보 가림 · 중복 한 번 · 5건 상한 · 다른 출처 제외
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Mod = typeof import("./track-exception");
let m: Mod;
beforeEach(async () => {
  vi.resetModules(); // 중복 · 상한은 페이지를 한 번 연 동안의 상태
  m = await import("./track-exception");
});
afterEach(() => vi.unstubAllGlobals());

function stage(hostname = "flapfx.com", path = "/calc", withGtag = true) {
  const gtag = vi.fn();
  vi.stubGlobal("window", { location: { hostname, pathname: path, origin: `https://${hostname}` }, ...(withGtag ? { gtag } : {}) });
  return gtag;
}

describe("cleanMessage — 개인정보를 보내지 않음", () => {
  it("주소의 ? · # 뒤를 지움", () => {
    const t = m.cleanMessage("fail https://flapfx.com/calc?amount=abc&q=secret and https://a.test/x#token-here end");
    expect(t).toContain("https://flapfx.com/calc");
    expect(t).toContain("https://a.test/x");
    expect(t).toContain("end");
    expect(t).not.toMatch(/amount|secret|token-here/);
  });
  it("세 자리 이상 숫자는 # · 두 자리는 그대로", () => {
    expect(m.cleanMessage("id 1234567 code 42 at 500")).toBe("id # code 42 at #");
  });
  it("이메일은 가림", () => {
    const t = m.cleanMessage("user someone.name+x@example.co.kr failed");
    expect(t).toBe("user (email) failed");
  });
  it("제어 문자는 공백 · 앞뒤 정리 · 100자", () => {
    expect(m.cleanMessage("  a\nb\tc\u0000d  ")).toBe("a b c d");
    expect(m.cleanMessage("x".repeat(300))).toHaveLength(100);
  });
});

describe("trackException — 보내기", () => {
  it("운영 주소: exception 이벤트 · 종류 · 가린 문구 · fatal 은 오류 화면만", () => {
    const gtag = stage();
    m.trackException("error", "bad 12345");
    m.trackException("rejection", "no");
    m.trackException("screen", "boom");
    expect(gtag.mock.calls).toEqual([
      ["event", "exception", { description: "bad #", error_kind: "error", fatal: false }],
      ["event", "exception", { description: "no", error_kind: "rejection", fatal: false }],
      ["event", "exception", { description: "boom", error_kind: "screen", fatal: true }],
    ]);
  });
  it("빈 문구는 unknown error", () => {
    const gtag = stage();
    m.trackException("error", "   ");
    expect(gtag.mock.calls[0]?.[2]).toMatchObject({ description: "unknown error" });
  });
  it("미리보기 · 로컬 · 어드민은 gtag 를 부르지 않음", () => {
    for (const host of ["localhost", "127.0.0.1", "agents-auto-web.workers.dev", "admin.flapfx.com"]) {
      const gtag = stage(host);
      m.trackException("error", "x");
      expect(gtag, host).not.toHaveBeenCalled();
    }
  });
  it("서버 · gtag 없음은 조용히 지나감", () => {
    vi.stubGlobal("window", undefined);
    expect(() => m.trackException("screen", "x")).not.toThrow();
    stage("flapfx.com", "/", false);
    expect(() => m.trackException("screen", "x")).not.toThrow();
  });
  it("같은 경로 · 종류 · 문구는 한 번만 · 하나라도 다르면 따로", () => {
    const gtag = stage();
    m.trackException("error", "same");
    m.trackException("error", "same");
    expect(gtag).toHaveBeenCalledTimes(1);
    m.trackException("rejection", "same");
    (window.location as { pathname: string }).pathname = "/flights";
    m.trackException("error", "same");
    expect(gtag).toHaveBeenCalledTimes(3);
    expect(m.exceptionKey("/a", "error", "m")).not.toBe(m.exceptionKey("/b", "error", "m"));
  });
  it("한 번 연 페이지에서 5건까지", () => {
    const gtag = stage();
    for (const text of ["a", "b", "c", "d", "e", "f", "g"]) m.trackException("error", text);
    expect(gtag).toHaveBeenCalledTimes(5);
  });
});

describe("fromErrorEvent · fromRejection — 우리 코드 오류만", () => {
  it("다른 출처 · Script error. 는 버림 · 같은 출처와 파일 없음은 남김", () => {
    stage();
    expect(m.fromErrorEvent({ message: "x", filename: "chrome-extension://abc/content.js" })).toBeNull();
    expect(m.fromErrorEvent({ message: "x", filename: "https://www.googletagmanager.com/gtag/js" })).toBeNull();
    expect(m.fromErrorEvent({ message: "x", filename: "https://flapfx.com.evil.com/a.js" })).toBeNull();
    expect(m.fromErrorEvent({ message: "Script error.", filename: "" })).toBeNull();
    expect(m.fromErrorEvent({ message: "x", filename: "https://flapfx.com/_next/a.js" })).toBe("x");
    expect(m.fromErrorEvent({ message: "x", filename: "" })).toBe("x");
  });
  it("거부 이유: Error 는 message · 글은 그대로 · 그 밖은 non-error rejection · 확장 프로그램은 버림", () => {
    stage();
    expect(m.fromRejection({ reason: new Error("nope") })).toBe("nope");
    expect(m.fromRejection({ reason: "text" })).toBe("text");
    for (const reason of [undefined, null, 42, { a: 1 }]) expect(m.fromRejection({ reason })).toBe("non-error rejection");
    const ext = Object.assign(new Error("from ext"), { stack: "Error: from ext\n at chrome-extension://abc/x.js:1:1" });
    expect(m.fromRejection({ reason: ext })).toBeNull();
  });
  it("거부 이유: stack 첫 주소가 다른 출처면 버림 · 우리 출처 · 주소 없음은 남김", () => {
    stage();
    const from = (stack: string | undefined, message = "boom") => m.fromRejection({ reason: Object.assign(new Error(message), { stack }) });
    const OURS = "https://flapfx.com/_next/a.js:1:1";
    const THEIRS = "https://www.googletagmanager.com/gtag/js:1:1";
    // Chrome 모양 · Firefox · Safari 모양
    expect(from(`Error: boom\n    at run (${THEIRS})`)).toBeNull();
    expect(from(`run@${THEIRS}`)).toBeNull();
    expect(from("Error: boom\n    at https://flapfx.com.evil.com/a.js:1:1")).toBeNull();
    expect(from("Error: boom\n    at moz-extension://abc/x.js:1:1")).toBeNull();
    expect(from(`Error: boom\n    at run (${OURS})`)).toBe("boom");
    // 맨 처음 난 곳으로 판정
    expect(from(`Error: boom\n    at a (${OURS})\n    at b (${THEIRS})`)).toBe("boom");
    expect(from(`Error: boom\n    at a (${THEIRS})\n    at b (${OURS})`)).toBeNull();
    expect(from("Error: boom\n    at <anonymous>")).toBe("boom");
    expect(from(undefined)).toBe("boom");
    // 문구 속 외부 주소는 판정에 쓰지 않음
    const message = "fetch https://api.other.test/rates failed";
    expect(from(`Error: ${message}\n    at run (${OURS})`, message)).toBe(message);
    expect(from(`Error: ${message}`, message)).toBe(message);
  });
});

describe("오류 화면", () => {
  it("useCrashScreen 이 screen 종류로 보냄", async () => {
    const gtag = stage();
    vi.doMock("react", () => ({ useEffect: (run: () => void) => run(), useCallback: <T,>(f: T) => f }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const { useCrashScreen } = await import("../errors/use-crash-screen");
    useCrashScreen(new Error("crash"));
    useCrashScreen(new Error("crash"));
    expect(gtag.mock.calls).toEqual([["event", "exception", { description: "crash", error_kind: "screen", fatal: true }]]);
    vi.doUnmock("react");
    vi.restoreAllMocks();
  });
});
