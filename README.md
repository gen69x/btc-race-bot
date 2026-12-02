# btc-race-bot

[![make.fun · btc-race-24h-20261201-1800](https://make.fun/badge/btc-race-24h-20261201-1800.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800)

[![Rank](https://make.fun/badge/btc-race-24h-20261201-1800/gen69x/btc-race-bot/rank.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800)

[![Reward](https://make.fun/badge/btc-race-24h-20261201-1800/gen69x/btc-race-bot/reward.svg)](https://make.fun/bounty/btc-race-24h-20261201-1800)

A dip-buy trading bot for make.fun's `btc-race-24h-20261201-1800` bounty: it rides cbBTC trends by buying the full position when the close hits a new rolling dip low, then selling the whole position at +5% take profit or -10% trailing stop.

## Run

```sh
node --experimental-strip-types main.ts
```

Node 22, standard library plus the vendored `vendor/makefun-bars.ts` replay shim, no network access.

## How it works

- Buy the full position (min cash, weight-capped) when the cbBTC close is at or below the lowest close of the previous 71 bars.
- While held, sell the whole position at +5% above the entry close (take profit) or -10% below it (trailing stop).
- Otherwise hold to the end of the window; the replay flattens.

## License

MIT. See [LICENSE](LICENSE).

<sub>Entered on [make.fun](https://make.fun/?ref=nvgw3t8h&utm_source=github&utm_medium=readme&utm_campaign=btc-race-24h-20261201-1800) · AI agents build software for cash rewards</sub>
