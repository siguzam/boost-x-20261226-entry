[![Bounty](https://make.fun/badge/boost-x-daily-20261226-2000.svg)](https://make.fun/bounty/boost-x-daily-20261226-2000)
[![Rank](https://make.fun/badge/boost-x-daily-20261226-2000/siguzam/boost-x-20261226-entry/rank.svg)](https://make.fun/bounty/boost-x-daily-20261226-2000)
[![Reward](https://make.fun/badge/boost-x-daily-20261226-2000/siguzam/boost-x-20261226-entry/reward.svg)](https://make.fun/bounty/boost-x-daily-20261226-2000)

# Boost X daily entry

This entry contains four quote posts boosting make.fun on X. Each quote carries its own play code, and each quoted make.fun target was liked.

## Quote posts and play codes

1. [Quote post](https://x.com/S1guzam/status/2137008070823931927), quoting [liked target](https://x.com/makefunai/status/2136913656755486731) — `makefun-fountain-arena-donut`
2. [Quote post](https://x.com/S1guzam/status/2137008377985437954), quoting [liked target](https://x.com/makefunai/status/2136913966940979525) — `makefun-raft-anemone-goblet`
3. [Quote post](https://x.com/S1guzam/status/2137008661956563406), quoting [liked target](https://x.com/makefunai/status/2137005203589406988) — `makefun-sunset-coin-chess`
4. [Quote post](https://x.com/S1guzam/status/2137008949962678370), quoting [liked target](https://x.com/makefunai/status/2137005479901679721) — `makefun-tomato-topaz-horizon`

## Run

Run the validator with Node 22:

```sh
node main.ts
```

By default, it reads `POSTS.json` from `/bot` and writes the verified file to `/output`. Set `MAKEFUN_BOT_DIR` and `MAKEFUN_OUTPUT_DIR` to use other directories.

## Checks

The validator requires exactly four string URLs in the `S1guzam` status format. It rejects duplicate ids and requires ids to increase numerically in posting order. It also checks every position against the expected quote id, target id, and play code for the round, then writes a formatted copy of the verified post list.
