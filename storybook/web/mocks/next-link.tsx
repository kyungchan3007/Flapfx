// next/link 가짜 (작업 0455) — 스토리북에는 라우터가 없어 보통 링크로 그림
import type { AnchorHTMLAttributes } from "react";

export default function Link({ href, prefetch: _prefetch, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string; prefetch?: boolean }) {
  return <a href={href} {...rest} />;
}
