// 엽서 그림 (작업 0436 · 시안 C) — 장식 · 색은 sea.css 의 data-art 별 값 (엽서 그림 색만 토큰 밖)
export function SeaArt({ code }: { code: string }) {
  return (
    <svg className="sc-art" data-art={code} viewBox="0 0 200 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect className="sky" width="200" height="260" />
      <circle className="sun" cx="128" cy="78" r="34" />
      <rect className="sea" y="150" width="200" height="110" />
      <path className="wave" d="M0 172 H200 M0 192 H200 M0 212 H200" />
      <rect className="sand" y="232" width="200" height="28" />
      <path className="trunk" d="M52 236 C56 200 50 160 62 122" />
      <path className="leaf" d="M62 122 C40 110 22 116 12 130 M62 122 C78 104 98 104 112 114 M62 122 C52 98 58 84 70 76 M62 122 C84 122 96 134 100 148 M62 122 C44 128 34 142 32 156" />
    </svg>
  );
}
