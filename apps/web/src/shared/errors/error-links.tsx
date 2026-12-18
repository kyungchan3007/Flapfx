// 오류 화면의 메뉴 링크 다섯 (작업 0407) — 없는 주소 · 화면 오류가 같이 씀 (모양은 다른 페이지의 밑줄 링크 + ›)
import Link from "next/link";
import { ERROR_LINKS } from "./error-copy";

export function ErrorLinks() {
  return (
    <div className="mt-8 flex flex-wrap gap-x-7 gap-y-3">
      {ERROR_LINKS.map((l) => (
        <Link key={l.href} href={l.href} className="press-fade border-b-2 border-cheap pb-0.5 text-body font-semibold text-cheap hover:text-fg">
          {l.label} ›
        </Link>
      ))}
    </div>
  );
}
