// 안내판 공통 부품 (작업 0407 · 시안 4) — 없는 주소 "4 0 4" · 화면 오류 "오 류" · 어드민 없는 주소가 같이 씀
// 글자 배열을 받아 칸 하나에 한 글자씩 그림 · 장식이라 화면 읽기 도구에는 숨김(제목이 뜻을 전함) · 색은 토큰 · 훅 없음(서버에서 그려도 됨)
import type { CSSProperties } from "react";
import "./error-board.css";

type Props = { /** 칸마다 한 글자 — 예: ["4","0","4"] */ chars: readonly string[] };

export function ErrorBoard({ chars }: Props) {
  return (
    <div className="eb-board" aria-hidden="true" data-testid="error-board">
      {chars.map((c, i) => (
        <div key={i} className="eb-cell" data-testid="error-board-cell" style={{ "--delay": `${i * 80}ms` } as CSSProperties}>
          <span>{c}</span>
        </div>
      ))}
    </div>
  );
}
