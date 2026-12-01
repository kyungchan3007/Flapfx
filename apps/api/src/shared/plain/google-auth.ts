// 구글 서비스 계정 토큰 — Search Console(gsc-sync) · GA4(ga4-sync) 스크립트가 같이 씀 (Worker 묶음에 들어가지 않음)
//   의존 없음(node: 내장만): node --experimental-strip-types 로 바로 도는 스크립트가 가져옴
import { createSign } from "node:crypto";

const TOKEN_URL = "https://oauth2.googleapis.com/token"; // 키 파일의 주소를 믿지 않고 고정
/** 인자를 안 주면 이 scope (Search Console) · GA4 는 analytics.readonly 를 넘김 (작업 0324) */
const SCOPE = "https://www.googleapis.com/auth/webmasters.readonly";

type Account = { client_email: string; private_key: string };

const b64url = (s: string | Buffer) => Buffer.from(s).toString("base64url");

/** 서비스 계정 RS256 JWT */
export function serviceJwt(account: Account, nowSec: number, scope: string = SCOPE): string {
  const head = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claim = b64url(JSON.stringify({ iss: account.client_email, scope, aud: TOKEN_URL, iat: nowSec, exp: nowSec + 3600 }));
  const sign = createSign("RSA-SHA256");
  sign.update(`${head}.${claim}`);
  return `${head}.${claim}.${b64url(sign.sign(account.private_key))}`;
}

export async function accessToken(account: Account, fetcher: typeof fetch = fetch, nowSec = Math.floor(Date.now() / 1000), scope: string = SCOPE): Promise<string> {
  const res = await fetcher(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: serviceJwt(account, nowSec, scope) }),
  });
  if (!res.ok) throw new Error(`토큰 발급 실패: HTTP ${res.status}`);
  const body = (await res.json()) as { access_token?: string };
  if (!body.access_token) throw new Error("토큰 발급 실패: 응답에 토큰 없음");
  return body.access_token;
}
