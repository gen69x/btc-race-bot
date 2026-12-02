// BTC race bot: dip-buy with take-profit / trailing-stop exits.
//
// Strategy: ride the trend. When cbBTC's close is at or below the lowest close of the previous
// 71 bars (a dip), buy the full position. While held, sell the whole position at +5% above the
// entry close (take profit) or -10% below it (trailing stop). Otherwise hold to the end of the
// window and let the replay flatten.
//
// Long only, no leverage, cash never below zero, one open position.

import { BPS, runBars, type BarsState, type BuyInput, type OrderInput } from './vendor/makefun-bars.ts';

const ENTER_LOOKBACK = 72;
const TAKE_BPS = 500;
const TRAIL_BPS = 1000;

const closes = new Map<string, (bigint | null)[]>();
let entryRef = 0n;

function rollingDip(symbol: string): bigint | null {
  const hist = closes.get(symbol) ?? [];
  const prev = hist.slice(0, hist.length - 1);
  if (prev.length < ENTER_LOOKBACK - 1) return null;
  let lo: bigint | null = null;
  for (const c of prev) {
    if (c === null) continue;
    if (lo === null || c < lo) lo = c;
  }
  return lo;
}

function buyNotional(state: BarsState): bigint {
  const byWeight = (BigInt(state.hello.caps.max_weight_bps) * state.equity) / BPS;
  const slice = state.cash < byWeight ? state.cash : byWeight;
  if (slice <= 0n) return 0n;
  if (slice < BigInt(state.hello.fees.min_notional_quote_units)) return 0n;
  return slice;
}

await runBars({
  onHello(state) {
    closes.clear();
    for (const { symbol } of state.hello.symbols) closes.set(symbol, []);
  },
  onBatch(state, batch) {
    const orders: OrderInput[] = [];
    for (const { symbol } of state.hello.symbols) {
      const c = state.close(symbol);
      const hist = closes.get(symbol) ?? [];
      hist.push(c);
      closes.set(symbol, hist);
    }
    for (const { symbol } of state.hello.symbols) {
      const closeNow = state.close(symbol);
      const pos = state.positions.get(symbol);
      if (pos !== undefined) {
        const stopPx = (entryRef * (10000n - BigInt(TRAIL_BPS))) / 10000n;
        const takePx = (entryRef * (10000n + BigInt(TAKE_BPS))) / 10000n;
        const stopNum = Number(stopPx);
        const takeNum = Number(takePx);
        if (closeNow !== null && Number(closeNow) <= stopNum) {
          orders.push({ side: 'sell', symbol, qty: pos.qty, max_slippage_bps: 10000 });
        } else if (closeNow !== null && Number(closeNow) >= takeNum) {
          orders.push({ side: 'sell', symbol, qty: pos.qty, max_slippage_bps: 10000 });
        }
        continue;
      }
      const lo = rollingDip(symbol);
      if (lo !== null && closeNow !== null && closeNow <= lo) {
        const notional = buyNotional(state);
        if (notional > 0n) {
          entryRef = closeNow;
          orders.push({ side: 'buy', symbol, notional_quote_units: notional, max_slippage_bps: 10000 });
        }
      }
    }
    return orders;
  },
});
