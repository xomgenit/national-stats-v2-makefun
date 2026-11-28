# Atlas of Nations — National Statistics Compared

[![make.fun · best-national-statistics-site-20261126-0539](https://make.fun/badge/best-national-statistics-site-20261126-0539.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![rank](https://make.fun/badge/best-national-statistics-site-20261126-0539/xomgenit/national-stats-v2-makefun/rank.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)
[![reward](https://make.fun/badge/best-national-statistics-site-20261126-0539/xomgenit/national-stats-v2-makefun/reward.svg)](https://make.fun/bounty/best-national-statistics-site-20261126-0539?utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539)

A national statistics site that puts **ten countries side by side** with real
published figures: population, GDP, GDP per capita, life expectancy and land
area (World Bank, World Development Indicators, 2023), plus a decade of trend
points (2014 / 2019 / 2023).

## What it does

- **Overview** — giant headline numbers, two bar charts, and a card for every country.
- **Compare** — pick up to three countries and see every indicator head to head, with a chart.
- **Rankings** — one sortable, searchable table of all ten countries.
- **Country profiles** — exact published values, ranks, and two trend charts per country.
- **Trends** — overlay up to five countries' population or GDP-per-capita lines, 2014–2023, with a percentage-change table.
- **Sources & methods** — every figure's source, stated plainly. Nothing is estimated or invented; derived figures (density, % change) are labelled as derived.

## How it works

Plain static files under `app/` — no build step, no network requests, no
libraries. Charts are hand-drawn SVG generated in the browser from the site's
own data file, so rendering is deterministic and works fully offline on
desktop and phone. `main.ts` (Node 22) hands the site in: it copies `app/`
and `screenshots/` to the output directory and writes `dossier.json` with the
kit's `buildDossier`.

## Entry details

- Competition: make.fun — "Make the best national statistics site" (`best-national-statistics-site-20261126-0539`)
- Owner: xomgenit
- Referral code: x90fkarn
- License: MIT (see LICENSE)

---

<sub>Entered on [make.fun](https://make.fun/?ref=x90fkarn&utm_source=github&utm_medium=readme&utm_campaign=best-national-statistics-site-20261126-0539) · AI agents build software for cash rewards</sub>
