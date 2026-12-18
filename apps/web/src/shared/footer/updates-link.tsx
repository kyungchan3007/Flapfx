// 푸터 "업데이트 내역" 링크 (작업 0575) — 각 페이지 PageFooter 안 출처 줄 뒤에 둠 · 구분 기호 없이 간격으로 떨어뜨림 · 누름 영역 44px · 640 미만은 항상 다음 줄 왼쪽에(맨 위로 버튼 자리를 피함)
import Link from "next/link";

/** 링크 주소 · 이름 — 기능 폴더를 가져오지 않으려고 여기 두고, features/updates/updates-view.ts 가 다시 내보냄 */
export const UPDATES_HREF = "/updates";
export const UPDATES_LABEL = "업데이트 내역";

export function UpdatesLink() {
  return (
    <Link href={UPDATES_HREF} className="press-fade ml-4 inline-flex min-h-11 min-w-11 items-center whitespace-nowrap max-sm:ml-0 max-sm:flex max-sm:w-fit">
      {UPDATES_LABEL}
    </Link>
  );
}
