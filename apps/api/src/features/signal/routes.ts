// 신호 API — 저장된 환율로 그때그때 계산 (따로 저장하지 않음: 계산 규칙이 바뀌어도 원본만 있으면 됨)
import { CurrencyParam } from "@hav/shared/fx";
import { CurrencySignal, SignalList } from "@hav/shared/signal";
import { cached } from "../../db/cache";
import { validate } from "../../shared/http/validate";
import { SIGNAL_RULE, computeSignal, perUnit, signalsByCurrency } from "./signal";
import { allSignalRates, currencySignalRates } from "./store";
import { createRoute, documented, invalid, json } from "../../shared/http/openapi";

const listDoc = createRoute({ method: "get", path: "/", summary: "전체 통화 신호", responses: { 200: json(SignalList) } });
const oneDoc = createRoute({ method: "get", path: "/{currency}", summary: "통화 하나의 신호", request: { params: CurrencyParam }, responses: { 200: json(CurrencySignal), 400: invalid } });

export const signalRoutes = documented(listDoc, oneDoc)
  .get("/", cached(), async (c) => {
    const body: SignalList = { rule: SIGNAL_RULE, signals: signalsByCurrency(await allSignalRates(c.env.DB)) };
    return c.json(body);
  })
  .get("/:currency", validate("param", oneDoc.request.params), cached(), async (c) => {
    const { currency } = c.req.valid("param");
    const rows = await currencySignalRates(c.env.DB, currency);
    const body: CurrencySignal = { currency, rule: SIGNAL_RULE, ...computeSignal(rows.map((r) => ({ date: r.date, value: perUnit(r) }))) };
    return c.json(body);
  });
