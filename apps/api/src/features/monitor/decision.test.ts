import { describe, expect, it } from "vitest";
import { advance, decide, type Observation } from "./decision";

const healthy: Observation = {
  httpStatus: 200,
  rendered: true,
  headingVisible: true,
  displayedFxDate: "2026-12-01",
  collectedFxDate: "2026-12-01",
  dataReady: true,
};

describe("사이트 감시 판정", () => {
  it("접속·HTTP·빈 화면·콘텐츠 누락을 구분한다", () => {
    expect(decide({ ...healthy, httpStatus: null }).incident).toBe("unreachable");
    expect(decide({ ...healthy, httpStatus: 503 }).incident).toBe("http-error");
    expect(decide({ ...healthy, rendered: false }).incident).toBe("blank-screen");
    expect(decide({ ...healthy, headingVisible: false }).incident).toBe("missing-content");
  });

  it("수집과 배포가 완료된 값만 화면 기준일과 비교한다", () => {
    expect(decide({ ...healthy, displayedFxDate: "2026-11-28" }).incident).toBe("stale-data");
    expect(decide({ ...healthy, displayedFxDate: null }).incident).toBe("stale-data");
    expect(decide({ ...healthy, dataReady: false, displayedFxDate: "2026-11-28" }).incident).toBeNull();
    expect(decide({ ...healthy, collectedFxDate: null, displayedFxDate: "2026-11-28" }).incident).toBeNull();
  });

  it("재확인 후 장애를 한 번 알리고 복구도 한 번 알린다", () => {
    const first = advance({ incident: null, confirmed: false }, "blank-screen");
    expect(first.action).toBeNull();
    const second = advance(first.state, "blank-screen");
    expect(second.action).toBe("failure");
    expect(advance(second.state, "blank-screen").action).toBeNull();
    const recovered = advance(second.state, null);
    expect(recovered.action).toBe("recovery");
    expect(advance(recovered.state, null).action).toBeNull();
  });

  it("재확인 전에 원인이 바뀌면 확인 횟수를 다시 시작한다", () => {
    const first = advance({ incident: null, confirmed: false }, "unreachable");
    const changed = advance(first.state, "http-error");
    expect(changed.action).toBeNull();
    expect(changed.state).toEqual({ incident: "http-error", confirmed: false });
  });
});
