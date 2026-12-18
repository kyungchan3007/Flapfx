// 빈 상태 공통 부품 (작업 0346 · 시안 3-new) — 값을 못 받은 날 "자료 없음" 글자만 남지 않게: 흰 카드 · 제목 · "그동안 볼 수 있는 것" 링크 칩
// 글 · 링크는 부품이 정하지 않고 받은 것만 그림(쓰는 화면이 emptyCopy 로 만들어 넘김) · 흰 카드라 파랑 면 위에 올려도 글자가 보임 · 훅 · 브라우저 전용 값 없음(서버에서 그려도 됨)
// 종류(작업 0407): missing = 받으려다 실패(빨간 점) · pending = 출처가 아직 발표 전(노란 점) · 없으면 지금 모양 그대로(점 없음) — 기술 이유는 글에 넣지 않고 쓰는 쪽이 console 로그로만
export type DataEmptyKind = "missing" | "pending";
const DOT: Record<DataEmptyKind, string> = { missing: "bg-[var(--hav-dot-missing)]", pending: "bg-[var(--hav-dot-pending)]" };

type Props = { /** 이름표 — 없으면 그리지 않음 */ checked?: string; /** 종류 — 없으면 점 없이 지금 모양 */ kind?: DataEmptyKind; title: string; /** 이유 문단 — 없으면 그리지 않음 */ reason?: string; links: { label: string; href: string }[]; linksTitle?: string };

export function DataEmpty({ checked, kind, title, reason, links, linksTitle = "그동안 볼 수 있는 것" }: Props) {
  return (
    <section data-testid="data-empty" data-surface="light" className="rounded-[1.5rem] border border-line bg-card p-5 text-fg sm:p-7">
      {checked && <p className="inline-block rounded-pill bg-surface-2 px-3 py-1 text-small font-bold text-fg-2">{checked}</p>}
      <h2 className={`${checked ? "mt-3 " : ""}text-[1.25rem] leading-snug font-bold text-fg sm:text-[1.5rem]`}>
        {kind && <span aria-hidden data-testid="data-empty-dot" data-kind={kind} className={`mr-2 inline-block size-3 rounded-full align-middle ${DOT[kind]}`} />}
        {title}
      </h2>
      {reason && <p className="mt-2 text-body text-fg-2">{reason}</p>}
      {links.length > 0 && (
        <>
          <h3 className="mt-5 text-small font-bold text-fg">{linksTitle}</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {links.map((l) => (
              <li key={l.href + l.label}>
                <a href={l.href} data-track="empty_next" className="press tap-44 inline-flex items-center gap-1 rounded-pill border-2 border-line bg-card px-4 py-2 text-small font-bold text-fg hover:bg-surface-2">
                  {l.label}
                  <span aria-hidden>›</span>
                </a>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
