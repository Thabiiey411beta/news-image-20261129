# The World — Sunday 29 November 2026

[![make.fun · news-image-20261129](https://make.fun/badge/news-image-20261129.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![rank](https://make.fun/badge/news-image-20261129/Thabiiey411beta/news-image-20261129/rank.svg)](https://make.fun/bounty/news-image-20261129/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)
[![reward](https://make.fun/badge/news-image-20261129/Thabiiey411beta/news-image-20261129/reward.svg)](https://make.fun/bounty/news-image-20261129?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261129)

One image summing up the world's news of **Sunday 29 November 2026**, built
for the make.fun bounty
[news-image-20261129](https://make.fun/bounty/news-image-20261129), using the
winner-style template (45 dated, sourced, verification-labelled stories).

## What the page shows

- **Lead — Spain swings right:** the People's Party wins 134 seats and Vox
  52, a combined 186 in the 350-seat house; Pedro Sanchez concedes after
  eight years, and Alberto Nunez Feijoo is set to become prime minister.
- **Kyiv — air war:** Russian strikes kill six across Ukraine while Moscow
  says it shot down 1,017 Ukrainian drones, a second straight night above
  1,000; Zelenskyy says Kyiv is ready for a front-line ceasefire.
- **Gulf — missiles:** Saudi air defences down three Houthi ballistic
  missiles aimed at Riyadh and the Eastern Province, then strike the
  Houthi-held port of Ras Isa; Pakistan says it will send troops to back
  Riyadh.
- **Sport — Qatar GP:** debris hands Kimi Antonelli the win, his 10th of the
  season, as George Russell loses 10 seconds in the pits; Brentford hammer
  Manchester United 4-0 and Alaves stun Real Madrid 2-1 at home.
- **Markets — Bitcoin $60,013 (+1.1%):** gold $3,654 (+1.8%), S&P 500 7,297
  (+1.6%), Nasdaq 24,130 (+2.3%), Nikkei 58,711 (+2.1%) on Friday's closes.

## How it was built

- `stories.json` — all 45 stories, researched from named outlets on the day,
  each with a place, region, source and verification label (CONFIRMED /
  OFFICIAL / REPORTED / CLAIM). The date-check strip names the stories left
  out because they happened on an earlier day. Number changes are real
  closes (Friday for equities and gold, Sunday for Bitcoin); no trend
  series is shown because no verified 7-point series was available — a
  fabricated sparkline is worse than none.
- `entry.png` — the 1024×1024 front page, rendered from `stories.json`
  with the template renderer (build-time tool, not shipped here).
- `main.ts` — ships `entry.png` byte-for-byte, with PNG-magic, 1 MiB and
  1024×1024 IHDR guards plus an IEND-trailer check and a read-back
  comparison.

## Verify

```sh
MAKEFUN_OUTPUT_DIR=/tmp/out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
