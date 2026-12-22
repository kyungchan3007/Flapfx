// 스테이징 사이트 Worker 진입점 (작업 0632) — wrangler.staging.jsonc 의 main
//   운영 진입점(./index)을 그대로 부르고 모든 응답에 검색 제외를 붙임 · robots.txt 는 전부 막음
//   Worker 를 거치지 않는 파일은 배포 때 _headers 에 덧붙인 같은 규칙이 맡음 (apps/api/scripts/staging.ts)
import site, { type Env, type ExecutionContextLike } from "./index";

const NOINDEX = "noindex, nofollow";
const ROBOTS = "User-agent: *\nDisallow: /\n";

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContextLike): Promise<Response> {
    const response =
      new URL(request.url).pathname === "/robots.txt"
        ? new Response(ROBOTS, { headers: { "content-type": "text/plain; charset=utf-8" } })
        : await site.fetch(request, env, ctx);
    // 넘기기 · 자산 응답은 머리글이 잠겨 있어 새 응답으로 옮김
    const staged = new Response(response.body, response);
    staged.headers.set("X-Robots-Tag", NOINDEX);
    return staged;
  },
};
