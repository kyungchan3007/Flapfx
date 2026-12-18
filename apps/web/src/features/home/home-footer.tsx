// 바닥 띠 — 자료 출처 · 인트로 모델 출처(Kenney · CC0 · 3D 비행기 출처는 인트로 화면에 표시 — 홈은 3D 경로를 쓰지 않음 · 작업 0217 그래프 2D) · 소개 · 작업실 링크 (작업 0169 · 0185)
import { PageFooter } from "@hav/ui/layout/page-footer";
import { UpdatesLink } from "@/shared/footer/updates-link";

export function HomeFooter() {
  return (
    <PageFooter width="max-w-page">
      <p>
        자료: 수출입은행 외 ·{" "}
        <a href="/about" className="press-fade whitespace-nowrap">출처 전체 · 판단 기준</a>
        <UpdatesLink />
      </p>
    </PageFooter>
  );
}
