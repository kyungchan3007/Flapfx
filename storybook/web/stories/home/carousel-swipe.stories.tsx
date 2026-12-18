// 홈 hero 를 손가락으로 밀기 (작업 0614) — 따라오기 · 놓았을 때 갈 장 · 다시 잡기 · 세로 스크롤 · 누름 막기 · 자동 넘김 · 높이 · 움직임 줄이기
//   실제 손가락 느낌은 여기서 볼 수 없음 (미리보기에서 휴대폰으로 확인)
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, waitFor } from "storybook/test";
import { type Clock, withClock } from "../../../ui/stories/_play/clock";
import { fullMotion, reducedMedia } from "../_play/motion";
import { byId, overflowX, rect } from "../_play/page";
import { at } from "../_play/viewport";
import { HomePage, onDefaultHero, onHome } from "./page";

const meta = {
  title: "운영/home/캐러셀 밀기",
  parameters: { layout: "fullscreen" },
  globals: at(390),
  beforeEach: onHome,
  render: () => <HomePage />,
} satisfies Meta;
export default meta;

type Story = StoryObj;

const id = (name: string) => byId(document.body, name);
const IDS = ["card", "board", "sea"] as const;
type Slide = (typeof IDS)[number];
const slide = (key: Slide) => document.querySelector<HTMLElement>(`[data-testid="hero-slide"][data-slide="${key}"]`)!;
const tab = (key: Slide) => document.querySelector<HTMLElement>(`[data-testid="hero-tab"][data-slide="${key}"]`)!;
const activeSlide = () => document.querySelector<HTMLElement>('[data-testid="hero-slide"][data-active="true"]')?.dataset.slide;
const stack = () => id("hero-live");
const width = () => rect(stack()).width;
/** 장이 제자리에서 옆으로 벗어난 거리(px) */
const offset = (key: Slide) => rect(slide(key)).left - rect(stack()).left;
const seen = (key: Slide) => {
  const s = getComputedStyle(slide(key));
  return s.visibility === "visible" && Number(s.opacity) > 0.99;
};
const ready = async () => {
  await waitFor(() => expect(id("hero-carousel")).toBeVisible());
  await document.fonts.ready;
};

/** 손가락 하나 — 누른 곳에서 (dx, dy) 만큼 · 이벤트는 누른 요소에서 올라가 window 까지 감 */
function finger(target: Element, pointerType: "touch" | "mouse" = "touch") {
  const box = rect(target);
  const [x0, y0] = [box.left + box.width / 2, box.top + Math.min(box.height / 2, 200)];
  const send = (type: string, dx: number, dy: number) => {
    const over = type === "pointerup" || type === "pointercancel";
    const button = type === "pointermove" ? -1 : 0;
    const init = { bubbles: true, cancelable: true, composed: true, pointerId: 1, pointerType, isPrimary: true };
    target.dispatchEvent(new PointerEvent(type, { ...init, button, buttons: over ? 0 : 1, clientX: x0 + dx, clientY: y0 + dy }));
  };
  let last = [0, 0];
  return {
    down: () => send("pointerdown", 0, 0),
    async move(clock: Clock, dx: number, dy = 0) {
      last = [dx, dy];
      send("pointermove", dx, dy);
      await clock.tick(16);
    },
    up: () => send("pointerup", last[0], last[1]),
    cancel: () => send("pointercancel", last[0], last[1]),
  };
}
type Finger = ReturnType<typeof finger>;
/** 방향이 정해지는 첫 움직임(px) */
const SLOP = 12;
/** 원점 — 처음 닿은 점에서 미는 쪽으로 10px 간 점 */
const ORIGIN = 10;
/** 가로로 잡아 원점에서 to 만큼 민 상태 */
async function drag(clock: Clock, f: Finger, to: number) {
  const s = Math.sign(to);
  f.down();
  await f.move(clock, s * SLOP);
  for (const part of [0.5, 1]) await f.move(clock, s * ORIGIN + to * part);
}
/** 멈춘 채 잠깐 둠 — 놓은 속도 0 (구현이 가짜 시계를 보든 이벤트의 실제 시각을 보든 100ms 를 넘게) */
async function rest(clock: Clock) {
  const real = Date.prototype.getTime; // Date.now 는 스토리에서 고정
  const from = real.call(new Date());
  while (real.call(new Date()) - from < 130) await clock.paint();
  await clock.tick(130);
}
/** 자리를 다 잡을 때까지 */
async function settle(clock: Clock) {
  for (let i = 0; i < 120 && stack().hasAttribute("data-drag"); i++) {
    await clock.tick(16);
    await clock.paint();
  }
  await clock.tick(16);
  await expect(stack()).not.toHaveAttribute("data-drag");
  for (const key of IDS) await expect(slide(key).getAttribute("style") ?? "", `${key} 에 남은 인라인 값`).toBe("");
}

export const Follow: Story = {
  name: "손가락을 1:1 로 따라옴 · 옆 장이 붙어 들어옴 · 높이 · 아래 위치 같음 · 조금 밀고 멈추면 제자리",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await expect(getComputedStyle(stack()).touchAction).toBe("pan-y pinch-zoom");
    const next = () => id("hero-carousel").nextElementSibling ?? id("hero-carousel").parentElement!.nextElementSibling!;
    const layout = () => [Math.round(rect(id("hero-carousel")).height), Math.round(rect(next()).top + window.scrollY)];
    const before = layout();
    const W = width();
    await withClock(async (clock) => {
      const f = finger(slide("card"));
      f.down();
      await f.move(clock, -SLOP);
      await expect(Math.abs(offset("card") + (SLOP - ORIGIN)), "10px 을 뺀 만큼만 움직임").toBeLessThanOrEqual(1);
      await f.move(clock, -ORIGIN - 60);
      await expect(Math.abs(offset("card") + 60)).toBeLessThanOrEqual(1);
      await expect(Math.abs(offset("board") - (W - 60)), "다음 장이 붙어 들어옴").toBeLessThanOrEqual(1);
      await expect(seen("board")).toBe(true);
      await expect(seen("sea")).toBe(false);
      for (const key of ["board", "sea"] as const) {
        await expect(slide(key)).toHaveAttribute("inert", "");
        await expect(slide(key)).toHaveAttribute("aria-hidden", "true");
      }
      await expect(layout()).toEqual(before);
      await expect(overflowX()).toBeLessThanOrEqual(0);
      await f.move(clock, -ORIGIN + 60);
      await expect(Math.abs(offset("card") - 60)).toBeLessThanOrEqual(1);
      await expect(Math.abs(offset("sea") - (60 - W)), "이전 장이 붙어 들어옴").toBeLessThanOrEqual(1);
      await expect(seen("sea")).toBe(true);
      await expect(seen("board")).toBe(false);
      await f.move(clock, -ORIGIN - 60);
      await rest(clock);
      f.up();
      await settle(clock);
    });
    await expect(activeSlide()).toBe("card");
    await expect(Math.abs(offset("card"))).toBeLessThanOrEqual(1);
    await expect(layout()).toEqual(before);
    await expect(overflowX()).toBeLessThanOrEqual(0);
  },
};

/** 밀고 놓았을 때 가는 장 */
const lands = (name: string, to: number, still: boolean, want: Slide): Story => ({
  name,
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await withClock(async (clock) => {
      const f = finger(slide("card"));
      await drag(clock, f, to);
      if (still) await rest(clock);
      f.up();
      await clock.tick(16);
      await expect(activeSlide(), "놓는 순간 지금 장이 정해짐").toBe(want);
      await settle(clock);
    });
    await expect(activeSlide()).toBe(want);
    await expect(Math.abs(offset(want))).toBeLessThanOrEqual(1);
    await expect(stack()).toHaveAttribute("aria-live", "polite");
  },
});
export const Flick: Story = lands("빠르고 짧게 튕기면 다음 장 · 알림 polite", -40, false, "board");
export const Far: Story = lands("절반 넘게 밀고 멈췄다 놓아도 다음 장", -240, true, "board");
export const Wrap: Story = lands("첫 장에서 오른쪽으로 튕기면 마지막 장", 40, false, "sea");

export const SingleMove: Story = {
  name: "이동 이벤트 하나로 끝난 빠른 손짓 — 왼쪽은 다음 장 · 오른쪽은 이전 장",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await withClock(async (clock) => {
      const flick = async (from: Slide, dx: number, want: Slide) => {
        const f = finger(slide(from));
        f.down();
        await clock.tick(16);
        await f.move(clock, dx);
        await expect(Math.abs(offset(from) - (dx - Math.sign(dx) * ORIGIN)), "10px 을 뺀 거리가 남음").toBeLessThanOrEqual(1);
        f.up();
        await clock.tick(16);
        await expect(activeSlide()).toBe(want);
        await settle(clock);
      };
      await flick("card", -80, "board");
      await flick("board", 80, "card");
    });
  },
};

export const CatchAgain: Story = {
  name: "넘어가는 중에 다시 잡으면 보이던 자리에서 이어짐",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await withClock(async (clock) => {
      const f = finger(slide("card"));
      await drag(clock, f, -60);
      f.up();
      for (let i = 0; i < 4; i++) {
        await clock.tick(16);
        await clock.paint();
      }
      const moving = offset("board");
      await expect(Math.abs(moving), "아직 자리 잡는 중").toBeGreaterThan(2);
      const g = finger(slide("board"));
      g.down();
      await clock.tick(16);
      const caught = offset("board");
      await expect(Math.abs(caught - moving), "잡는 순간 자리가 그대로").toBeLessThanOrEqual(Math.abs(moving) / 2);
      for (let i = 0; i < 6; i++) {
        await clock.tick(16);
        await clock.paint();
      }
      await expect(Math.abs(offset("board") - caught), "잡고 있는 동안 멈춤").toBeLessThanOrEqual(1);
      await g.move(clock, SLOP);
      await expect(Math.abs(offset("board") - (caught + SLOP - ORIGIN)), "다시 밀기 시작할 때 10px 을 뺀 만큼만").toBeLessThanOrEqual(1);
      await g.move(clock, ORIGIN + 30);
      await expect(Math.abs(offset("board") - (caught + 30))).toBeLessThanOrEqual(1);
      await rest(clock);
      g.up();
      await settle(clock);
    });
  },
};

export const Ignored: Story = {
  name: "세로 먼저 · 마우스 · 입력 칸 · 환율 띠에서 시작하면 장 그대로 · pointercancel 은 제자리",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await waitFor(() => expect(id("sea-search")).toBeVisible());
    await withClock(async (clock) => {
      const still = async (f: Finger, moves: [number, number][], why: string) => {
        f.down();
        for (const [dx, dy] of moves) await f.move(clock, dx, dy);
        await expect(Math.abs(offset("card")), why).toBeLessThanOrEqual(1);
        await expect(stack(), why).not.toHaveAttribute("data-drag");
        f.up();
        await clock.tick(16);
        await expect(activeSlide(), why).toBe("card");
      };
      const across: [number, number][] = [[-SLOP, 0], [-250, 0]];
      await still(finger(slide("card")), [[0, -20], [-250, -40]], "세로 먼저");
      await still(finger(slide("card"), "mouse"), across, "마우스");
      await still(finger(id("sea-search")), across, "입력 칸");
      await still(finger(id("rate-ticker")), across, "환율 띠");

      const f = finger(slide("card"));
      await drag(clock, f, -250);
      await expect(Math.abs(offset("card") + 250)).toBeLessThanOrEqual(1);
      f.cancel();
      await settle(clock);
      await expect(activeSlide()).toBe("card");
    });
  },
};

const chip = (city: string) => document.querySelector<HTMLElement>(`[data-testid="sea-chip"][data-city="${city}"]`)!;
const pressed = (city: string) => chip(city).getAttribute("aria-pressed");
const tap = (el: Element) => el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, composed: true, detail: 1 }));

export const ClickGuard: Story = {
  name: "밀고 뗀 자리는 눌리지 않음 · 그냥 누르기와 키보드 누르기는 됨",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await waitFor(() => expect(chip("세부")).toBeVisible());
    await withClock(async (clock) => {
      const f = finger(chip("세부"));
      await drag(clock, f, -30);
      await rest(clock);
      f.up();
      await expect(tap(chip("세부")), "밀고 뗀 click 은 막힘").toBe(false);
      await settle(clock);
      await expect(pressed("세부")).toBe("false");

      const g = finger(chip("세부"));
      g.down();
      g.up();
      tap(chip("세부"));
      await clock.tick(16);
      await expect(pressed("세부"), "그냥 누르기").toBe("true");
      await clock.tick(700); // 탑승권 넘김(0.65초) 중에 고르면 끝난 뒤에 반영됨

      const h = finger(chip("발리"));
      await drag(clock, h, -30);
      await rest(clock);
      h.up();
      chip("발리").click(); // detail 0 = 키보드
      await clock.tick(16);
      await expect(pressed("발리"), "키보드 누르기").toBe("true");
      await settle(clock);
    });
  },
};

export const Auto: Story = {
  name: "만지는 동안 자동 넘김 없음 · 뗀 뒤 이어감",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await withClock(async (clock) => {
      // 마우스 · 초점 없이 눌러 넘김 시간을 가짜 시계로 다시 시작
      tab("board").click();
      await clock.tick();
      tab("card").click();
      await clock.tick();
      const f = finger(slide("card"));
      await drag(clock, f, -60);
      await clock.tick(9000);
      await expect(activeSlide(), "만지는 동안 넘어가지 않음").toBe("card");
      await expect(Math.abs(offset("card") + 60)).toBeLessThanOrEqual(1);
      await rest(clock);
      f.up();
      await settle(clock);
      await expect(activeSlide()).toBe("card");
      await clock.tick(7100);
      await expect(activeSlide(), "뗀 뒤 이어감").toBe("board");
    });
  },
};

export const Reduced: Story = {
  name: "움직임 줄이기 — 따라오지 않고 놓으면 바로 바뀜 (50px 기준)",
  beforeEach: () => reducedMedia(true),
  play: async () => {
    await ready();
    await withClock(async (clock) => {
      const swipe = async (from: Slide, dx: number, want: Slide) => {
        const f = finger(slide(from));
        f.down();
        await f.move(clock, Math.sign(dx) * SLOP);
        await f.move(clock, dx);
        await expect(Math.abs(offset(from)), "미는 동안 그대로").toBeLessThanOrEqual(1);
        f.up();
        await clock.tick(16);
        await expect(activeSlide()).toBe(want);
        await expect(stack()).not.toHaveAttribute("data-drag");
        await expect(Math.abs(offset(want))).toBeLessThanOrEqual(1);
      };
      await swipe("card", -30, "card");
      await swipe("card", -80, "board");
      await swipe("board", 80, "card");
    });
  },
};

export const OneSlide: Story = {
  name: "한 장만 있는 기간 — 밀기 없음",
  beforeEach: [onDefaultHero, fullMotion],
  play: async () => {
    await ready();
    await withClock(async (clock) => {
      const f = finger(slide("sea"));
      await drag(clock, f, -250);
      await expect(Math.abs(offset("sea"))).toBeLessThanOrEqual(1);
      await expect(stack()).not.toHaveAttribute("data-drag");
      f.up();
      await clock.tick(16);
      await expect(activeSlide()).toBe("sea");
    });
  },
};

export const TitleAndDots: Story = {
  name: "제목 줄 · 점 줄에서 시작해도 장이 따라옴 · 제목과 점 줄은 제자리",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    const title = () => id("hero-carousel").firstElementChild!;
    const dots = () => id("hero-tabs");
    await expect(title()).not.toBe(stack());
    await expect(getComputedStyle(title()).touchAction).toBe("pan-y pinch-zoom");
    await expect(getComputedStyle(dots().parentElement!).touchAction).toBe("pan-y pinch-zoom");
    await expect(getComputedStyle(id("rate-ticker")).touchAction, "환율 띠는 그대로").not.toBe("pan-y pinch-zoom");
    const place = () => [title(), dots()].map((e) => [Math.round(rect(e).left), Math.round(rect(e).top)]);
    const before = place();
    await withClock(async (clock) => {
      for (const [start, name] of [[title, "제목 줄"], [dots, "점 줄"]] as const) {
        const f = finger(start());
        await drag(clock, f, -60);
        await expect(Math.abs(offset("card") + 60), name).toBeLessThanOrEqual(1);
        await expect(place(), name).toEqual(before);
        await rest(clock);
        f.up();
        await settle(clock);
        await expect(activeSlide(), name).toBe("card");
      }
    });
    await expect(place()).toEqual(before);
  },
};

const flipped = () => slide("board").querySelector("[data-flip]");

export const SwipedNoFlip: Story = {
  name: "밀어서 들어온 안내판은 글자를 다시 넘기지 않음",
  beforeEach: fullMotion,
  play: async () => {
    await ready();
    await expect(flipped()).toBeNull();
    await withClock(async (clock) => {
      const f = finger(slide("card"));
      await drag(clock, f, -40);
      f.up();
      await clock.tick(16);
      await expect(activeSlide()).toBe("board");
      await settle(clock);
      await clock.paint();
      await expect(flipped()).toBeNull();
      // 그 뒤 점으로 다시 들어와도 넘기지 않음
      tab("card").click();
      await clock.tick(16);
      tab("board").click();
      await clock.tick(16);
      await clock.paint();
      await expect(flipped()).toBeNull();
    });
  },
};

export const PickedFlip: Story = {
  name: "점으로 처음 들어간 안내판은 글자를 한 번 넘김",
  play: async () => {
    await ready();
    await expect(flipped()).toBeNull();
    tab("board").click();
    await waitFor(() => expect(flipped()).toHaveAttribute("data-flip", "on"));
  },
};
