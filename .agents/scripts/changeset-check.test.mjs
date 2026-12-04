// 작업 0474 (#611) — @hav/api 도 버전 관리 대상 · apps/api/src 가 바뀌고 @hav/api 줄이 없으면 경고(막지 않음)
import assert from "node:assert/strict";
import { rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import test from "node:test";
import { checkChangesets } from "./changeset-check.mjs";
import { ROOT } from "./lib.mjs";

const API = "apps/api/src/features/fx/routes.ts";
const WEB = "apps/web/src/features/home/home.tsx";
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
