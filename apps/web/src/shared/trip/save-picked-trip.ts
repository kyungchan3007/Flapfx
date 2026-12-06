// 고른 여행지 저장 · 알림 (작업 0456) — 여행지 시트와 카드 안 바꾸기가 같이 씀
// 인트로와 같은 저장 값(PickedTrip · writePicked)을 쓰고 PICK_EVENT 를 보내 홈 · 여행 물가가 바로 바뀜
// 예산은 인트로에서 고른 값을 이어 씀 (여기에는 예산 입력이 없음 · 처음이면 0 = 탑승권에 예산 줄을 보이지 않음)
import type { DestinationHit } from "@/shared/trip/destination-search";
import { PICK_EVENT, type PickedTrip, readPicked, writePicked } from "@hav/shared/travel";

export function savePickedTrip(hit: Pick<DestinationHit, "country" | "city">): void {
  let storage: Storage | null = null;
  try {
    storage = window.localStorage;
  } catch {
    storage = null; // 저장소 접근이 막힌 브라우저 — 저장 없이 알림만
  }
  const trip: PickedTrip = { v: 1, country: hit.country, city: hit.city, budget: readPicked(storage)?.budget ?? 0 };
  writePicked(storage, trip);
  window.dispatchEvent(new CustomEvent<PickedTrip>(PICK_EVENT, { detail: trip }));
}
