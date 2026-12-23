// 작업 0638 — 인트로 도시 모델을 두 번에 나눠 받기: 1단계 화면에 걸리는 종류 먼저 (테스트 먼저 · 구현 전에는 FAIL 이 정상)
//
// builder 가 만들 것 — apps/web/src/features/intro/scene/city-waves.ts (React · WebGL 없음)
//   export type CitySlot = { k: string; x: number; z: number; size: number; sky: boolean }   // x · z = 자리 · size = 가장 긴 수평 길이 · sky = 고층
//   export function inViewOf(shot: Shot, aspect: number): (slot: CitySlot) => boolean      // shot = flight.ts 의 { target, zoom, yaw } · aspect = 너비/높이
//     scene.ts 의 카메라와 같은 정사영 (VIEW 30 · ELEV 32° · yaw 에 45° 더함 · aspect<1 이면 half = VIEW/aspect/1.4)
//   export function cityWaves(slots: CitySlot[], inView: (slot: CitySlot) => boolean, near: Vec3): { first: string[]; later: string[] }
//     near = 2단계 카메라 목표 · later 는 그 종류의 가장 가까운 자리가 near 에 가까운 순서
//   export function loadInTurn(kinds: readonly string[], parallel: number, stopped: () => boolean, load: (kind: string) => Promise<unknown>): Promise<void>
//     kinds 순서대로 · 동시에 parallel 개까지 · 새로 시작하기 전마다 stopped() 확인 · 실패한 종류만 건너뜀 · 시작한 것이 모두 끝나면 resolve
import * as THREE from "three";
import { describe, expect, it } from "vitest";
import { type CitySlot, cityWaves, inViewOf, loadInTurn } from "./city-waves";
import type { Shot, Vec3 } from "./flight";

const STEP1: Shot = { target: [-8, 2, -11], zoom: 2.1, yaw: 165 };
const NEAR_TARGET: Vec3 = [-6, 3, -2];
const slot = (k: string, x: number, z: number, opts: { size?: number; sky?: boolean } = {}): CitySlot => ({ k, x, z, size: opts.size ?? 2, sky: opts.sky ?? false });

/** 정답 — scene.ts 와 같은 값으로 만든 three 카메라에서, 화면 위 (nx, ny) 로 보이는 바닥(y=0) 자리 */
function groundAt(aspect: number, nx: number, ny: number): [number, number] {
  const half = aspect < 1 ? 30 / aspect / 1.4 : 30;
  const camera = new THREE.OrthographicCamera(-half * aspect, half * aspect, half, -half, 0.1, 600);
  const az = ((45 + STEP1.yaw) * Math.PI) / 180;
  const elev = (32 * Math.PI) / 180;
  const look = new THREE.Vector3(...STEP1.target);
  camera.position.set(look.x + 160 * Math.cos(elev) * Math.sin(az), look.y + 160 * Math.sin(elev), look.z + 160 * Math.cos(elev) * Math.cos(az));
  camera.zoom = STEP1.zoom;
  camera.lookAt(look);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  const from = new THREE.Vector3(nx, ny, -1).unproject(camera);
  const dir = camera.getWorldDirection(new THREE.Vector3());
  const t = -from.y / dir.y;
  return [from.x + dir.x * t, from.z + dir.z * t];
}
const slotAt = (aspect: number, nx: number, ny: number, opts: { size?: number; sky?: boolean } = {}) => slot("x", ...groundAt(aspect, nx, ny), opts);

describe("도시 모델 두 묶음 (cityWaves)", () => {
  const slots = [slot("a", 0, 0), slot("b", 10, 0), slot("a", 50, 0), slot("c", 20, 0), slot("d", 30, 0), slot("c", 60, 0)];

  it("두 묶음은 겹치지 않고, 합치면 모든 종류가 한 번씩", () => {
    const { first, later } = cityWaves(slots, (s) => s.x < 15, NEAR_TARGET);
    expect([...first, ...later].sort()).toEqual(["a", "b", "c", "d"]);
    expect(first.filter((k) => later.includes(k))).toEqual([]);
  });

  it("여러 자리 중 하나만 걸려도 첫 묶음", () => {
    const { first, later } = cityWaves(slots, (s) => s.x === 60, NEAR_TARGET);
    expect(first).toEqual(["c"]);
    expect(later).not.toContain("c");
  });

  it("하나도 안 걸리면 첫 묶음은 비고 둘째가 전체", () => {
    const { first, later } = cityWaves(slots, () => false, NEAR_TARGET);
    expect(first).toEqual([]);
    expect([...later].sort()).toEqual(["a", "b", "c", "d"]);
  });

  it("둘째 묶음은 2단계 목표에 가까운 순서 — 종류마다 가장 가까운 자리로", () => {
    const at = (k: string, away: number) => slot(k, NEAR_TARGET[0] + away, NEAR_TARGET[2]);
    const { later } = cityWaves([at("far", 40), at("two", 90), at("mid", 20), at("two", 5), at("near", 2)], () => false, NEAR_TARGET);
    expect(later).toEqual(["near", "two", "mid", "far"]);
  });
});

describe("1단계 카메라에 걸리는지 (inViewOf)", () => {
  it.each([0.8, 1.6, 2.4])("화면 비율 %s — 화면 안 자리는 걸리고, 좌우 · 위로 멀리 벗어난 자리는 안 걸림", (aspect) => {
    const seen = inViewOf(STEP1, aspect);
    for (const [nx, ny] of [[0, 0], [0.7, 0], [-0.7, 0], [0, 0.6], [0, -0.6]]) expect(seen(slotAt(aspect, nx, ny)), `안 ${nx},${ny}`).toBe(true);
    for (const [nx, ny] of [[1.8, 0], [-1.8, 0], [0, 1.8]]) expect(seen(slotAt(aspect, nx, ny)), `밖 ${nx},${ny}`).toBe(false);
  });

  it("바닥이 화면 아래에 있어도 건물 윗부분이 올라오면 걸림 · 고층은 더 아래에서도 걸림", () => {
    const seen = inViewOf(STEP1, 1.6);
    expect(seen(slotAt(1.6, 0, -1.3))).toBe(true);
    expect(seen(slotAt(1.6, 0, -1.75))).toBe(false);
    expect(seen(slotAt(1.6, 0, -1.75, { sky: true }))).toBe(true);
  });

  it("화면을 다 덮는 큰 건물(꼭짓점이 모두 화면 밖)도 걸린 것으로 봄", () => {
    expect(inViewOf(STEP1, 1.6)(slot("big", STEP1.target[0], STEP1.target[2], { size: 500 }))).toBe(true);
  });

  it("화면 비율이 달라지면 묶음도 달라짐", () => {
    const slots = [{ ...slotAt(2.5, 0, 0), k: "center" }, { ...slotAt(2.5, 0.7, 0), k: "side" }];
    expect(cityWaves(slots, inViewOf(STEP1, 2.5), NEAR_TARGET).first.sort()).toEqual(["center", "side"]);
    expect(cityWaves(slots, inViewOf(STEP1, 1), NEAR_TARGET)).toEqual({ first: ["center"], later: ["side"] });
  });
});

describe("차례로 받기 (loadInTurn)", () => {
  /** 받기를 손으로 끝내는 가짜 — started = 시작한 순서 · done/fail 로 하나씩 끝냄 */
  function loader() {
    const started: string[] = [];
    const open = new Map<string, { ok: () => void; no: () => void }>();
    let most = 0;
    const load = (kind: string) =>
      new Promise<void>((ok, no) => {
        started.push(kind);
        open.set(kind, { ok: () => ok(), no: () => no(new Error(kind)) });
        most = Math.max(most, open.size);
      });
    const end = async (kind: string, how: "ok" | "no" = "ok") => {
      const p = open.get(kind);
      expect(p, `${kind} 는 받는 중이어야 함`).toBeDefined();
      open.delete(kind);
      p![how]();
      await flush();
    };
    return { started, open, load, end, most: () => most };
  }
  const flush = () => new Promise((r) => setTimeout(r, 0));
  const track = (p: Promise<void>) => {
    const state = { done: false };
    void p.then(() => (state.done = true));
    return state;
  };
  const KINDS = ["a", "b", "c", "d", "e", "f", "g"];

  it("순서대로 · 한 번에 4개를 넘지 않음 · 하나 끝나면 다음 하나 · 모두 끝나야 resolve", async () => {
    const l = loader();
    const all = track(loadInTurn(KINDS, 4, () => false, l.load));
    await flush();
    expect(l.started).toEqual(["a", "b", "c", "d"]);
    await l.end("c");
    expect(l.started).toEqual(["a", "b", "c", "d", "e"]);
    for (const k of ["a", "b", "d", "e", "f"]) await l.end(k);
    expect(l.started).toEqual(KINDS);
    expect(all.done, "g 를 받는 중").toBe(false);
    await l.end("g");
    expect(all.done).toBe(true);
    expect(l.most()).toBe(4);
  });

  it("멈춤 신호 뒤에는 새로 시작하지 않음 · 받던 것이 끝나면 resolve", async () => {
    const l = loader();
    let stop = false;
    const all = track(loadInTurn(KINDS, 4, () => stop, l.load));
    await flush();
    stop = true;
    for (const k of ["a", "b", "c"]) await l.end(k);
    expect(all.done, "d 를 받는 중").toBe(false);
    await l.end("d");
    expect(l.started).toEqual(["a", "b", "c", "d"]);
    expect(all.done).toBe(true);
  });

  it("처음부터 멈춤 신호가 켜져 있으면 아무것도 받지 않음", async () => {
    const l = loader();
    await loadInTurn(KINDS, 4, () => true, l.load);
    expect(l.started).toEqual([]);
  });

  it("하나가 실패해도 나머지는 계속", async () => {
    const l = loader();
    const all = track(loadInTurn(KINDS.slice(0, 3), 1, () => false, l.load));
    await flush();
    await l.end("a", "no");
    await l.end("b", "no");
    await l.end("c");
    expect(l.started).toEqual(["a", "b", "c"]);
    expect(all.done).toBe(true);
  });

  it("받을 것이 없으면 바로 resolve", async () => {
    const l = loader();
    await loadInTurn([], 4, () => false, l.load);
    expect(l.started).toEqual([]);
  });
});
