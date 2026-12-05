// 작업 0474 (#611) — @hav/api 도 버전 관리 대상 · apps/api/src 가 바뀌고 @hav/api 줄이 없으면 경고(막지 않음)
import assert from "node:assert/strict";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { checkChangesets } from "./changeset-check.mjs";
import { ROOT } from "./lib.mjs";

const API = "apps/api/src/features/fx/routes.ts";
const WEB = "apps/web/src/features/home/home.tsx";
// 어드민 브랜치에는 apps/web 이 없음 — 웹 파일을 읽는 검사만 건너뜀 (작업 0485)
const NO_WEB = existsSync(join(ROOT, "apps/web")) ? false : "apps/web 없음 (어드민 브랜치)";
/** 있는 파일만 세므로 잠깐 만들어 둠 */
const withSet = (names, run) => {
  const file = `.changeset/zz-test-0474-${process.pid}.md`;
  const body = `---\n${names.map((n) => `"${n}": minor`).join("\n")}\n---\n\n설명\n`;
  writeFileSync(join(ROOT, file), body);
  try {
    return run((files) => checkChangesets([...files, file], () => body).warn);
  } finally {
    rmSync(join(ROOT, file), { force: true });
  }
};

test("API 코드가 바뀌고 변경 기록이 없으면 @hav/api 를 알림 · 테스트 파일만이면 조용", () => {
  const warn = checkChangesets([API]).warn;
  assert.equal(warn.length, 1);
  assert.match(warn[0], /@hav\/api/);
  assert.deepEqual(checkChangesets(["apps/api/src/openapi.test.ts", "apps/api/data/geo-answers/x.json"]).warn, []);
});

test("@hav/api 줄이 있으면 허용 · 조용", () => {
  withSet(["@hav/api"], (check) => assert.deepEqual(check([API]), []));
  withSet(["@hav/api", "@hav/web"], (check) => assert.deepEqual(check([API, WEB]), []));
});

test("변경 기록에 @hav/web 만 있으면 API 줄이 없다고 알림", () => {
  withSet(["@hav/web"], (check) => {
    const warn = check([API]);
    assert.equal(warn.length, 1);
    assert.match(warn[0], /@hav\/api/);
  });
});

test("어드민은 여전히 버전 관리 대상이 아님", () => {
  withSet(["@hav/admin"], (check) => assert.match(check([]).join(" "), /@hav\/admin/));
});

// 작업 0475 (#612) — @hav/ui 도 버전 관리 대상
const UI = "packages/ui/src/components/button.tsx";
const aboutUi = (warn) => warn.filter((w) => w.includes("@hav/ui"));

test("ui 부품이 바뀌고 @hav/ui 줄이 없으면 경고", () => {
  assert.equal(aboutUi(checkChangesets([UI]).warn).length, 1);
  withSet(["@hav/web"], (check) => {
    const warn = check([UI]);
    assert.equal(warn.length, 1, warn.join("\n"));
    assert.match(warn[0], /@hav\/ui/);
  });
});

test("@hav/ui 줄이 있으면 허용 · 조용", () => {
  withSet(["@hav/ui"], (check) => assert.deepEqual(check([UI]), []));
  withSet(["@hav/ui", "@hav/web"], (check) => assert.deepEqual(check([UI]), []));
});

test("ui 테스트 파일 · ui 밖 코드만 바뀌면 @hav/ui 를 말하지 않음", () => {
  assert.deepEqual(checkChangesets(["packages/ui/src/components/button.test.tsx"]).warn, []);
  assert.deepEqual(aboutUi(checkChangesets([WEB, "packages/shared/src/client/api.ts"]).warn), []);
});

const json = (path) => JSON.parse(readFileSync(join(ROOT, path), "utf8"));

test("@hav/ui 는 1.0.0 부터 · 버전 관리에서 빼지 않음", () => {
  assert.ok(Number(json("packages/ui/package.json").version.split(".")[0]) >= 1);
  assert.ok(!json(".changeset/config.json").ignore.includes("@hav/ui"));
});

test("웹 · 어드민의 @hav/ui 선언이 지금 ui 버전을 받음 (작업 공간 연결 유지)", { skip: NO_WEB }, () => {
  const major = json("packages/ui/package.json").version.split(".")[0];
  for (const app of ["web", "admin"]) {
    const range = json(`apps/${app}/package.json`).dependencies["@hav/ui"];
    assert.ok(range === "*" || new RegExp(`^\\^${major}\\.`).test(range), `apps/${app}: ${range}`);
  }
});
