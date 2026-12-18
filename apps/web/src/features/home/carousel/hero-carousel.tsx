"use client";

// 첫 페이지 hero 캐러셀 (작업 0385 · 0436) — 그리기만 · 세 장(12월 동남아 엽서 · 안내판 · 여행 타이밍)은 home 이 서버에서 만들어 넘긴 요소를 같은 grid 칸에 겹쳐 둠(높이 = 긴 장 · JS 로 재지 않음)
//   APG 캐러셀(그룹 방식): 묶음 region · 장 group · 점 단추 aria-current · 멈춤/재생 단추 · 상태 · 시간표는 use-hero-carousel · 순서 · 이름은 carousel.ts · 보이는 모양은 carousel.css
import type { CSSProperties, ReactNode } from "react";
import { CAROUSEL_COPY, SLIDE_LABEL, SLIDE_MS, SLIDES, type SlideId, dotName, slideName } from "./carousel";
import "./carousel.css";
import { useHeroCarousel } from "./use-hero-carousel";

export function HeroCarousel({ slides, title = null, ticker = null }: { slides: Record<SlideId, ReactNode>; /** 장 위 제목 한 줄 (작업 0553 · 서버에서 만든 요소) */ title?: ReactNode; /** 맨 아래 흐르는 환율 띠 (작업 0399 · 서버에서 만든 요소) */ ticker?: ReactNode }) {
  const c = useHeroCarousel();
  return (
    <section data-testid="hero-carousel" data-surface="dark" data-slide={c.active} data-auto={c.auto ? "on" : "off"} data-held={String(c.held)} role="region" aria-roledescription={CAROUSEL_COPY.role} aria-label={CAROUSEL_COPY.name} className="hc" {...c.bind}>
      {title}
      <div data-testid="hero-live" className="hc-stack" aria-live={c.live}>
        {SLIDES.map((id) => (
          <div key={id} id={`hc-slide-${id}`} data-testid="hero-slide" data-slide={id} data-active={String(id === c.active)} role="group" aria-roledescription={CAROUSEL_COPY.slideRole} aria-label={c.inPeriod ? slideName(id) : SLIDE_LABEL[id]} aria-hidden={id !== c.active} inert={id !== c.active} className="hc-slide">
            {slides[id]}
          </div>
        ))}
      </div>
      <div className="hc-nav">
        <button type="button" data-testid="hero-prev" aria-label={CAROUSEL_COPY.prev} className="press hc-arrow" onClick={c.prev}>
          ‹
        </button>
        <div role="group" data-testid="hero-tabs" aria-label={CAROUSEL_COPY.dots} className="hc-tabs">
          {SLIDES.map((id) => (
            <button key={id} type="button" data-testid="hero-tab" data-slide={id} aria-label={dotName(id)} aria-current={id === c.active ? "true" : undefined} aria-controls={`hc-slide-${id}`} className="press hc-tab" onClick={() => c.pick(id)}>
              <span className="hc-dot" aria-hidden="true">
                {id === c.active && c.auto && <span key={c.epoch} data-testid="hero-progress" className="hc-fill" style={{ "--dur": `${SLIDE_MS[id]}ms` } as CSSProperties} />}
              </span>
            </button>
          ))}
        </div>
        <button type="button" data-testid="hero-next" aria-label={CAROUSEL_COPY.next} className="press hc-arrow" onClick={c.next}>
          ›
        </button>
        <button type="button" data-testid="hero-play" data-play="" aria-label={c.auto ? CAROUSEL_COPY.stop : CAROUSEL_COPY.play} className="press hc-arrow hc-play" onClick={c.toggle}>
          <svg viewBox="0 0 12 12" width="12" height="12" aria-hidden="true">
            <path d={c.auto ? "M2 1h3v10H2zM7 1h3v10H7z" : "M2 1l9 5-9 5z"} fill="currentColor" />
          </svg>
        </button>
      </div>
      {ticker}
    </section>
  );
}
