// 07:00 보안 리포트 글 만들기 (작업 0423) — security-audit.yml 이 부름
//   Dependabot 열린 경고 + npm audit 숫자 → 회차 댓글 본문 · 텔레그램 요약 · 새 경고 번호
//   외부에서 받은 글(패키지 이름 등)은 데이터일 뿐 · 표를 깨지 않게 치환만 한다
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";

const OWNER = "@kyungchan3007";
const LEVELS = [
  ["critical", "심각"],
  ["high", "높음"],
  ["medium", "보통"],
  ["low", "낮음"],
];
const cell = (s) => String(s ?? "").replace(/[|\r\n]+/g, " ").trim();

/** 한국 시간(UTC+9) 'YYYY-MM-DD HH:mm' */
export function kstStamp(now) {
  return new Date(now.getTime() + 9 * 3600_000).toISOString().slice(0, 16).replace("T", " ");
}

function levelOf(alert) {
  const s = alert?.security_advisory?.severity;
  return LEVELS.some(([k]) => k === s) ? s : "low";
}

// ───────── 지금 버전 (작업 0426) ─────────
//   versions: { 이름: [{ path: "node_modules/…/이름", version }, …] } 같은 이름 설치본 전부 (옛 모양 { 이름: "버전" } 도 받음)
//   경고 범위(vulnerable_version_range)에 드는 설치본만 표시 · 하나도 없으면 "닫힘 대기" · 범위를 못 읽으면 지어내지 않고 설치본을 모두 보여 줌
const parseVersion = (v) => {
  const m = /^(\d+)\.(\d+)\.(\d+)$/.exec(String(v ?? "").trim());
  return m ? [Number(m[1]), Number(m[2]), Number(m[3])] : null;
};
const compareVersion = (a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; // 숫자로 비교 (9.9.9 < 10.0.0)

/** ">= a, < b" · "<= b" 같은 쉼표 조건만 해석 — 그 밖(^ · || · 글)은 null(해석 실패) */
function parseRange(range) {
  if (typeof range !== "string" || range.trim() === "") return null;
  const conds = [];
  for (const part of range.split(",")) {
    const m = /^\s*(>=|<=|>|<|=)\s*(\d+\.\d+\.\d+)\s*$/.exec(part);
    if (!m) return null;
    conds.push([m[1], parseVersion(m[2])]);
  }
  return conds;
}
function inRange(version, conds) {
  const v = parseVersion(version);
  if (!v) return true; // 설치본 버전을 숫자로 못 읽으면 범위 안으로 보고 보여 줌(지어내서 닫지 않음)
  return conds.every(([op, b]) => {
    const c = compareVersion(v, b);
    return op === ">=" ? c >= 0 : op === "<=" ? c <= 0 : op === ">" ? c > 0 : op === "<" ? c < 0 : c === 0;
  });
}
const installList = (entry) => (typeof entry === "string" ? [{ path: "", version: entry }] : Array.isArray(entry) ? entry.filter((i) => i?.version) : []);
/** 짧은 경로: node_modules 글자 없이 · 부모 패키지 이름만 */
function shortPath(path) {
  if (!path) return "";
  const idx = path.lastIndexOf("node_modules/");
  const parent = path.slice(0, idx).replace(/node_modules\//g, "").replace(/\/+$/, "");
  return parent ? `${parent} 아래` : "최상위";
}
/** 한 경고의 "지금 → 고침" 칸 — { text, closed } */
function nowCell(alert, versions) {
  const name = alert?.dependency?.package?.name ?? "";
  const fixed = alert?.security_vulnerability?.first_patched_version?.identifier;
  const all = installList(versions[name]);
  const conds = parseRange(alert?.security_vulnerability?.vulnerable_version_range);
  if (all.length === 0) return { text: `알 수 없음${fixed ? ` → ${cell(fixed)}` : ""}`, closed: false };
  const shown = conds ? all.filter((i) => inRange(i.version, conds)) : all;
  if (shown.length === 0) return { text: "고침 · 경고 닫힘 대기", closed: true };
  const label = (i) => (shown.length > 1 && i.path ? `${cell(i.version)} (${cell(shortPath(i.path))})` : cell(i.version));
  return { text: `${shown.map(label).join(", ")}${fixed ? ` → ${cell(fixed)}` : ""}`, closed: false };
}

function previousNumbers(previousComments) {
  const seen = new Set();
  for (const c of previousComments ?? []) for (const m of String(c).matchAll(/\/dependabot\/(\d+)/g)) seen.add(Number(m[1]));
  return seen;
}

export function buildReport({ alerts, alertsError, audit, previousComments = [], now, versions = {} }) {
  const stamp = kstStamp(now);
  const auditTotal = audit?.metadata?.vulnerabilities?.total;
  const auditText = Number.isInteger(auditTotal) ? `npm audit ${auditTotal}` : "npm audit 읽기 실패";
  const failed = alerts == null;
  const list = failed ? [] : alerts;
  const seen = previousNumbers(previousComments);
  const newAlertNumbers = list.map((a) => a.number).filter((n) => !seen.has(n));

  if (failed) {
    const head = `⚠️ ${stamp} · 경고 읽기 실패(HTTP ${alertsError ?? "알 수 없음"}) · ${auditText}`;
    return {
      body: `${head}\n\nDependabot 경고 목록을 읽지 못해 경고 수를 알 수 없습니다. ${OWNER}`,
      summary: head,
      newAlertNumbers: [],
    };
  }

  if (list.length === 0 && auditTotal === 0) {
    const head = `✅ ${stamp} · 이상 없음 (Dependabot 경고 0 · npm audit 0)`;
    return { body: head, summary: head, newAlertNumbers: [] };
  }

  const cells = new Map(list.map((a) => [a, nowCell(a, versions)]));
  const open = list.filter((a) => !cells.get(a).closed);
  const closedCount = list.length - open.length;
  const counts = LEVELS.map(([k, label]) => [label, open.filter((a) => levelOf(a) === k).length]).filter(([, n]) => n > 0);
  const parts = counts.map(([label, n]) => `${label} ${n}`);
  if (closedCount > 0) parts.push(`닫힘 대기 ${closedCount}`);
  if (list.length === 0) parts.push(auditText);
  const allClosed = list.length > 0 && open.length === 0 && auditTotal === 0; // 모든 경고가 닫힘 대기이고 npm audit 도 0
  const head = `${allClosed ? "✅" : "⚠️"} ${stamp} · ${parts.join(" · ")}`;

  const rows = [];
  for (const [k] of LEVELS) {
    for (const a of list.filter((x) => levelOf(x) === k)) {
      const name = a?.dependency?.package?.name ?? "";
      const change = cells.get(a).text;
      rows.push(`| ${cell(name)} | ${change} | ${cell(a?.dependency?.scope ?? "")} | ${newAlertNumbers.includes(a.number) ? "새 경고" : "아니오"} | [#${a.number}](${cell(a.html_url)}) |`);
    }
  }
  const table = rows.length ? ["", "| 패키지 | 지금 → 고침 | 범위 | 새 경고 | 경고 |", "| --- | --- | --- | --- | --- |", ...rows] : [];
  const auditLine = list.length > 0 && auditTotal !== 0 ? ["", auditText] : [];
  return { body: [head, ...auditLine, ...table, "", OWNER].join("\n"), summary: head, newAlertNumbers };
}

const readJson = (p) => {
  try {
    return existsSync(p) ? JSON.parse(readFileSync(p, "utf8")) : null;
  } catch {
    return null;
  }
};

/** CLI: <dir> 안의 alerts.json · alerts-status · audit.json · comments.json · package-lock.json 을 읽어 body.md · summary.txt · new.txt 를 씀 */
if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const [dir, lockPath = "package-lock.json"] = process.argv.slice(2);
  const alertsRaw = readJson(`${dir}/alerts.json`);
  const status = existsSync(`${dir}/alerts-status`) ? readFileSync(`${dir}/alerts-status`, "utf8").trim() : "";
  const ok = status === "200" && Array.isArray(alertsRaw);
  const comments = readJson(`${dir}/comments.json`);
  const lock = readJson(lockPath);
  const versions = {}; // 같은 이름 설치본 전부 (중첩 node_modules 경로 포함)
  for (const [k, v] of Object.entries(lock?.packages ?? {})) {
    const m = k.match(/node_modules\/((?:@[^/]+\/)?[^/]+)$/);
    if (m && v?.version) (versions[m[1]] ??= []).push({ path: k, version: v.version });
  }
  const r = buildReport({
    alerts: ok ? alertsRaw : null,
    alertsError: ok ? null : status && /^\d+$/.test(status) ? Number(status) : null,
    audit: readJson(`${dir}/audit.json`),
    previousComments: Array.isArray(comments) ? comments : [],
    now: new Date(),
    versions,
  });
  writeFileSync(`${dir}/body.md`, r.body);
  writeFileSync(`${dir}/summary.txt`, r.summary);
  console.log(r.summary);
}
