// 휴대폰(640 미만)의 여행 타이밍 · 예산 여행지 전환 (작업 0641) — 탭 바의 "여행" 한 칸 안에 두 화면이 있음
const PAGES = [
  { id: "flights", href: "/flights", label: "여행 타이밍" },
  { id: "budget", href: "/budget", label: "예산 여행지" },
] as const;

export function TripSwitch({ page }: { page: "flights" | "budget" }) {
  return (
    <nav aria-label="여행 보기" data-testid="trip-switch" className="mx-4 mt-3 grid grid-cols-2 gap-1 rounded-pill bg-surface-2 p-1 sm:hidden">
      {PAGES.map((p) => (
        <a
          key={p.id}
          href={p.href}
          aria-current={p.id === page ? "page" : undefined}
          className="press-fade flex min-h-11 items-center justify-center rounded-pill text-[0.875rem] font-semibold whitespace-nowrap text-fg-2 aria-[current=page]:bg-card aria-[current=page]:text-fg"
        >
          {p.label}
        </a>
      ))}
    </nav>
  );
}
