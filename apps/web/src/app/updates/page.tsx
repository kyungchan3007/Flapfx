import type { Metadata } from "next";
import { UpdatesPage } from "@/features/updates/updates-page";
import { JsonLd } from "@/shared/seo/json-ld";
import { breadcrumbLd, pageMeta } from "@/shared/seo/seo";

export const metadata: Metadata = pageMeta({ path: "/updates", title: "업데이트 내역 · Flapfx", description: "Flapfx 화면에서 바뀐 것을 날짜순으로 적었습니다" });

export default function Page() {
  return (
    <>
      <JsonLd data={breadcrumbLd([{ name: "업데이트 내역", path: "/updates" }])} />
      <UpdatesPage />
    </>
  );
}
