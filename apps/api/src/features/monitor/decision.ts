/** 브라우저 검사기가 남기는 한 번의 관측값. */
export type Observation = {
  httpStatus: number | null;
  rendered: boolean;
  headingVisible: boolean;
  displayedFxDate: string | null;
  collectedFxDate: string | null;
  /** 수집 실패·미발표·재빌드 진행 중에는 날짜 차이를 장애로 판단하지 않는다. */
  dataReady: boolean;
};

export type Incident = "unreachable" | "http-error" | "blank-screen" | "missing-content" | "stale-data";
export type Decision = { incident: Incident | null; detail: string };

/** 우선순위: 접속 → HTTP → 화면 → 콘텐츠 → 데이터. 한 번에 가장 앞선 원인만 보고한다. */
export function decide(o: Observation): Decision {
  if (o.httpStatus === null) return { incident: "unreachable", detail: "사이트 접속 실패" };
  if (o.httpStatus < 200 || o.httpStatus >= 400) return { incident: "http-error", detail: `HTTP ${o.httpStatus}` };
  if (!o.rendered) return { incident: "blank-screen", detail: "빈 화면" };
  if (!o.headingVisible) return { incident: "missing-content", detail: "핵심 콘텐츠 누락" };
  if (o.dataReady && o.collectedFxDate && o.displayedFxDate !== o.collectedFxDate) {
    return { incident: "stale-data", detail: `수집 기준일 ${o.collectedFxDate}, 화면 기준일 ${o.displayedFxDate ?? "없음"}` };
  }
  return { incident: null, detail: "정상" };
}

export type AlertState = { incident: Incident | null; confirmed: boolean };
export type AlertAction = "failure" | "recovery" | null;

/** 같은 원인을 재검사로 확인한 뒤 알리고, 이후 중복 알림을 막는다. */
export function advance(state: AlertState, incident: Incident | null): { state: AlertState; action: AlertAction } {
  if (!incident) return { state: { incident: null, confirmed: false }, action: state.confirmed ? "recovery" : null };
  if (state.incident !== incident) return { state: { incident, confirmed: false }, action: null };
  if (state.confirmed) return { state, action: null };
  return { state: { incident, confirmed: true }, action: "failure" };
}
