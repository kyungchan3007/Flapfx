// 홈 첫 화면 제목 한 줄 (작업 0553) — 그리기만 · 문장은 homeTitle · 넓은 문장 · 짧은 문장 두 벌 중 640 미만은 짧은 쪽만 보임(display:none 이라 화면 읽기도 보이는 쪽만)
import type { HomeTitle as Title, TitlePiece } from "./home-title";
import "./home-title-line.css";

const pieces = (list: TitlePiece[]) => list.map((p, i) => (p.em ? <b key={i} className="text-sun">{p.text}</b> : <span key={i}>{p.text}</span>));

export function HomeTitle({ title }: { title: Title }) {
  return (
    <div className="ht-wrap">
      <h1 data-testid="home-title" className="ht">
        <span className="ht-w">{pieces(title.wide)}</span>
        <span className="ht-s">{pieces(title.short)}</span>
      </h1>
    </div>
  );
}
