// lint 규칙 시험 (작업 0626) — 경로 코드가 입력 검사 없이 주소 값을 읽으면 오류 (캐시 이름에 빠져 다른 응답이 섞임)
import { ESLint, Linter } from "eslint";
import tseslint from "typescript-eslint";
import { beforeAll, describe, expect, it } from "vitest";

const CWD = new URL("../../../", import.meta.url).pathname;

/** 실제 설정이 그 파일에 적용하는 no-restricted-syntax 만 꺼내 돌림 */
async function rulesFor(file: string) {
  const config = await new ESLint({ cwd: CWD }).calculateConfigForFile(`${CWD}${file}`);
  const rule = config?.rules?.["no-restricted-syntax"] ?? "off";
  return (code: string) =>
    new Linter().verify(code, [{ files: ["**/*.ts"], languageOptions: { parser: tseslint.parser }, rules: { "no-restricted-syntax": rule } }], { filename: file }).map((m) => m.message);
}

describe("입력 검사 없이 주소 값 읽기 금지 (작업 0626)", () => {
  let route: (code: string) => string[];
  beforeAll(async () => {
    route = await rulesFor("src/features/fx/routes.ts");
  }, 30_000);

  it.each(['c.req.query("days")', "c.req.query()", 'c.req.queries("days")', "new URL(c.req.url)", "c.req.raw", 'req.query("days")', 'c.req["query"]("days")', "const { query } = c.req"])("%s 는 오류", (code) => {
    const found = route(code);
    expect(found).toHaveLength(1);
    expect(found[0]).toContain("validate");
  });

  it.each(['c.req.valid("query")', 'c.req.header("authorization")', "c.req.method", "res.url", 'url.searchParams.set("a", "b")'])("%s 는 통과", (code) => {
    expect(route(code)).toEqual([]);
  });

  it("캐시 코드(src/db)는 대상이 아님", async () => {
    expect((await rulesFor("src/db/cache.ts"))("c.req.url")).toEqual([]);
  }, 30_000);
});
