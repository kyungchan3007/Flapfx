// 소개 페이지 (작업 0609 · 이슈 #871) — 머리 · 할 수 있는 일 · 숫자 읽는 법 · 알아 둘 점 · 자료 출처 · 개인 정보 · 문구는 criteria.ts 가 만들고 여기는 그리기만
import Link from "next/link";
import type { ReactNode } from "react";
import type { Fetched } from "@hav/shared/api";
import type { SignalList } from "@hav/shared/signal";
import { PageFooter } from "@hav/ui/layout/page-footer";
import { SectionTitle, Title } from "@hav/ui/text/heading";
import { SiteNav } from "@/shared/nav/site-nav";
import { UpdatesLink } from "@/shared/footer/updates-link";
import { aboutCopy, type AboutCardData } from "./criteria";

/** 직구 판단 기준 — 기능 폴더끼리 직접 가져오지 않게 라우트에서 받음 */
export type DutyRules = { usList: number; other: number; source: { name: string; url: string; checked: string } };

// 구간 사이 간격 — 시안 값 그대로 (휴대폰 3rem → 넓은 화면 5.5rem)
const GAP = "pt-[clamp(3rem,7vw,5.5rem)]";
// 900px 이상(tablet)에서 왼쪽 칸 제목 · 오른쪽 칸 내용 · 그보다 좁으면 한 칸
const SECTION = `mx-auto grid max-w-page gap-5 px-4 sm:px-8 tablet:grid-cols-[15rem_1fr] tablet:gap-10 ${GAP}`;
const H2 = "text-[1.5rem] leading-tight tracking-[-0.01em] text-cheap";
const CARD = "rounded-[0.625rem] bg-surface-2 p-5";
// 막대 아래 이름표 정렬 — 왼쪽 · 가운데 · 오른쪽
const LABEL_ALIGN = ["", "text-center", "text-right"];
const CARD_LIST = "mt-3 list-disc space-y-0 pl-5 text-body text-fg-2";

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className={SECTION}>
      <SectionTitle id={id} className={H2}>
        {title}
      </SectionTitle>
      {children}
    </section>
  );
}

function InfoCard({ card }: { card: AboutCardData }) {
  return (
    <div className={CARD}>
      <SectionTitle as="h3" className="text-[1.25rem] leading-snug text-fg">
        {card.title}
      </SectionTitle>
      <p className="mt-1.5 text-body text-fg-2">{card.desc}</p>
      {card.points.length > 0 && (
        <ul className={CARD_LIST}>
          {card.points.map((p) => (
            <li key={p}>{p}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 규칙 숫자는 라우트가 넘긴 신호 규칙 · 면세 한도에서 읽음 · 신호를 못 받으면 숫자 없는 문구 (지어내지 않음)
export function AboutPage({ signals, duty }: { signals: Fetched<SignalList>; duty: DutyRules }) {
  const copy = aboutCopy(signals.ok ? signals.data.rule : null, duty);
  const { signal } = copy;
  return (
    <>
      <SiteNav page="about" />
      <main id="main" tabIndex={-1} className="bg-surface pb-[clamp(3rem,7vw,5.5rem)] text-fg">
        <section aria-labelledby="about-title" data-testid="about-head" className="mx-auto max-w-page px-4 pt-10 sm:px-8 sm:pt-14">
          <Title as="h1" size="page" id="about-title" className="leading-[1.25] text-cheap">
            {copy.head.lines[0]}
            <br />
            {copy.head.lines[1]}
          </Title>
          <p className="mt-5 text-[clamp(1rem,1.6vw,1.375rem)] leading-normal text-fg-2">{copy.head.lead}</p>
          <ul aria-label="사이트 요약" className="mt-4 flex flex-wrap gap-2">
            {copy.head.badges.map((b) => (
              <li key={b} className="rounded-full bg-surface-2 px-3 py-1 text-small text-fg">
                {b}
              </li>
            ))}
          </ul>
        </section>

        <Section id="about-use" title="할 수 있는 일">
          <div className="grid gap-3 sm:grid-cols-3">
            {copy.uses.map((u) => (
              <Link key={u.href} href={u.href} className="block rounded-[0.625rem] border border-line px-5 py-[1.125rem] transition-colors hover:border-cheap focus-visible:border-cheap">
                <b className="block text-[1.125rem] leading-snug text-fg">{u.title}</b>
                <span className="mt-1.5 block text-[0.9375rem] leading-normal text-fg-2">{u.desc}</span>
                <span className="mt-3 inline-block text-[0.875rem] font-semibold text-cheap">{u.cta}</span>
              </Link>
            ))}
          </div>
        </Section>

        <Section id="about-crit" title="숫자 읽는 법">
          <div className="grid gap-3">
            <div className={CARD} data-testid="about-signal">
              <SectionTitle as="h3" className="text-[1.25rem] leading-snug text-fg">
                {signal.title}
              </SectionTitle>
              <p className="mt-1.5 text-body text-fg-2">{signal.desc}</p>
              {signal.ratio && (
                <div aria-hidden className="mt-4 grid gap-[3px]" style={{ gridTemplateColumns: signal.ratio.map((r) => `${r}fr`).join(" ") }}>
                  <div className="h-3 rounded-[3px] bg-accent" />
                  <div className="h-3 rounded-[3px] bg-line" />
                  <div className="h-3 rounded-[3px] bg-expensive" />
                </div>
              )}
              <div aria-hidden className="mt-2 grid gap-[3px] text-[0.8125rem] leading-snug text-fg-2" style={{ gridTemplateColumns: (signal.ratio ?? [3, 4, 3]).map((r) => `${r}fr`).join(" ") }}>
                {signal.labels.map((l, i) => (
                  <span key={l.name} className={LABEL_ALIGN[i]}>
                    <b className="block text-[0.9375rem] text-fg">{l.name}</b>
                    {l.note}
                  </span>
                ))}
              </div>
              <p className="sr-only">{signal.reading}</p>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {copy.cards.map((c) => (
                <InfoCard key={c.title} card={c} />
              ))}
            </div>
          </div>
        </Section>

        <Section id="about-note" title="알아 둘 점">
          <div className="border-l-4 border-sun bg-surface py-1 pl-5">
            <ul className="list-disc pl-5 text-[1.0625rem] leading-[1.75] text-fg">
              {copy.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        </Section>

        <Section id="about-src" title="자료 출처">
          <dl className="m-0 grid grid-cols-[minmax(6.5rem,max-content)_1fr] [&>:nth-last-child(-n+2)]:border-b">
            {copy.sources.flatMap(([name, org]) => [
              <dt key={`${name}-t`} className="border-t border-line py-3 font-semibold text-fg">
                {name}
              </dt>,
              <dd key={`${name}-d`} className="m-0 border-t border-line py-3 pl-6 text-fg-2">
                {org}
              </dd>,
            ])}
          </dl>
        </Section>

        <Section id="about-priv" title="개인 정보">
          <ul className="list-disc pl-5 leading-[1.75] text-fg-2">
            {copy.privacy.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Section>
      </main>
      <PageFooter width="max-w-page">
        <UpdatesLink />
      </PageFooter>
    </>
  );
}
