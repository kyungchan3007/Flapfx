-- 작업 0526: 예비 출처(Frankfurter)로 들어간 베트남 동 · 필리핀 페소 · 대만 달러 이틀치(2026-04-06 · 09-15)를 지움
-- 이 세 통화는 한국은행 ECOS 로 받음 · 한 번 채우기(POST /fx/backfill)가 다시 채움
delete from `fx_rates` where `source` = 'frankfurter' and `currency` in ('VND', 'PHP', 'TWD');
