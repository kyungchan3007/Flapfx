// 업데이트 내역 페이지 (작업 0575 · 이슈 #812) — 큰 제목 · 날짜마다 가는 선 · 데스크톱 날짜 | 내용 두 칸 · 휴대폰 날짜 아래 · 페이지 아래 푸터 없음
// 목록은 updates.ts 를 읽어 그리기만 · 꼬리표 칸 폭을 고정해 문장 시작 위치를 맞춤
import { SiteNav } from "@/shared/nav/site-nav";
import { Title } from "@hav/ui/text/heading";
import { UPDATES } from "./updates";
import { UPDATES_LABEL, dayLabel, kindTone, sortUpdates } from "./updates-view";

const TONE = { accent: "bg-card text-accent", muted: "bg-card text-fg-2" } as const;

export function UpdatesPage() {
  return (
    <>
      <SiteNav page="about" />
      <main id="main" tabIndex={-1} data-testid="updates-page" className="bg-surface px-4 pt-10 pb-24 text-fg sm:px-8 sm:pt-14">
        <div className="mx-auto max-w-page">
          <Title as="h1" size="page" className="text-cheap">
            {UPDATES_LABEL}
          </Title>
          <div className="mt-10 sm:mt-14">
            {sortUpdates(UPDATES).map((day) => (
              <section key={day.date} data-testid="updates-day" className="grid gap-x-6 gap-y-2 border-t border-line py-5 last:border-b sm:grid-cols-[9rem_1fr] sm:py-6">
                <h2 data-testid="updates-date" className="text-body font-bold">
                  {dayLabel(day.date)}
                </h2>
                <ul className="min-w-0 space-y-3">
                  {day.items.map((item) => (
                    <li key={item.text} data-testid="updates-item" className="grid grid-cols-[4.75rem_1fr] items-baseline gap-x-3">
                      <span data-testid="updates-kind" className={`w-fit rounded-pill px-2.5 py-0.5 text-[0.75rem] leading-5 font-bold whitespace-nowrap ${TONE[kindTone(item.kind)]}`}>
                        {item.kind}
                      </span>
                      <span data-testid="updates-text" className="min-w-0 text-body">
                        {item.text}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
