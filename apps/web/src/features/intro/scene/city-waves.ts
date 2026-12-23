// 인트로 도시 모델을 두 번에 나눠 받기 (작업 0638) — 1단계 화면에 걸리는 종류를 먼저, 나머지는 연 뒤에
//   React · WebGL 없음 (three 는 계산만) · 카메라 값은 scene.ts 도 여기서 가져다 씀
import * as THREE from "three";
import type { Shot, Vec3 } from "./flight";

/** 정사영 카메라 값 — 화면 높이의 절반(zoom 1) · 목표까지 거리 · 내려다보는 각 */
export const VIEW = 30;
export const DIST = 160;
export const ELEV = (32 * Math.PI) / 180;

/** 화면 비율(너비/높이)에 따른 세로 절반 — 세로 화면은 좌우가 잘리지 않게 키움 */
export const halfHeight = (aspect: number) => (aspect < 1 ? VIEW / aspect / 1.4 : VIEW);

/** x · z = 자리 · size = 가장 긴 수평 길이 · sky = 고층 */
export type CitySlot = { k: string; x: number; z: number; size: number; sky: boolean };

// 높이 · 모양은 모델을 받기 전에 모르므로 넉넉히 잡음
const HEIGHT = 8;
const SKY_HEIGHT = 16;
export const SKY_SCALE = 1.15;
const EDGE = 1.1; // 화면 가장자리 여유 10%

/** 그 카메라 화면에 건물이 걸리는지 — 상자의 여덟 꼭짓점을 비춘 네모가 화면과 겹치면 참 (화면보다 큰 건물도 잡힘) */
export function inViewOf(shot: Shot, aspect: number): (slot: CitySlot) => boolean {
  const half = halfHeight(aspect);
  const camera = new THREE.OrthographicCamera(-half * aspect, half * aspect, half, -half, 0.1, 600);
  const az = ((45 + shot.yaw) * Math.PI) / 180;
  const look = new THREE.Vector3(...shot.target);
  camera.position.set(look.x + DIST * Math.cos(ELEV) * Math.sin(az), look.y + DIST * Math.sin(ELEV), look.z + DIST * Math.cos(ELEV) * Math.cos(az));
  camera.zoom = shot.zoom;
  camera.lookAt(look);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const corner = new THREE.Vector3();

  return ({ x, z, size, sky }) => {
    const r = (size * (sky ? SKY_SCALE : 1)) / 2;
    const h = sky ? SKY_HEIGHT : HEIGHT;
    const screen = new THREE.Box2();
    const point = new THREE.Vector2();
    for (const dx of [-r, r])
      for (const y of [0, h])
        for (const dz of [-r, r]) {
          corner.set(x + dx, y, z + dz).project(camera);
          screen.expandByPoint(point.set(corner.x, corner.y));
        }
    return screen.max.x >= -EDGE && screen.min.x <= EDGE && screen.max.y >= -EDGE && screen.min.y <= EDGE;
  };
}

/** first = 한 자리라도 걸리는 종류 · later = 나머지 종류(가장 가까운 자리가 near 에 가까운 순서) */
export function cityWaves(slots: CitySlot[], inView: (slot: CitySlot) => boolean, near: Vec3): { first: string[]; later: string[] } {
  const first = new Set(slots.filter(inView).map((s) => s.k));
  const away = new Map<string, number>();
  for (const s of slots) {
    if (first.has(s.k)) continue;
    away.set(s.k, Math.min(away.get(s.k) ?? Infinity, Math.hypot(s.x - near[0], s.z - near[2])));
  }
  return { first: [...first], later: [...away].sort((a, b) => a[1] - b[1]).map(([k]) => k) };
}

/** kinds 를 순서대로, 동시에 parallel 개까지 받음 — 새로 시작하기 전마다 stopped 를 보고 참이면 그만 · 실패한 종류는 건너뜀 */
export async function loadInTurn(kinds: readonly string[], parallel: number, stopped: () => boolean, load: (kind: string) => Promise<unknown>): Promise<void> {
  const queue = [...kinds];
  const next = async () => {
    while (!stopped()) {
      const kind = queue.shift();
      if (kind === undefined) return;
      await load(kind).catch(() => undefined);
    }
  };
  await Promise.all(Array.from({ length: parallel }, next));
}
