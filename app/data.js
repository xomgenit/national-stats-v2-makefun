"use strict";
/* Atlas of Nations — published figures only.
   Primary source: World Bank, World Development Indicators (WDI), 2023 values
   unless a year is stated. Life expectancy: WDI 2023 (India 2022, the latest
   published at build time). Population trend points: WDI total population,
   2014 / 2019 / 2023. GDP per capita trend points: WDI, current US$. */
const COUNTRIES = [
  { code: "ID", name: "Indonesia", region: "Asia-Pacific", capital: "Jakarta",
    pop: 277534122, gdp: 1371000000000, gdppc: 4940, life: 71.7, area: 1904569,
    popTrend: [[2014, 252164800], [2019, 266911900], [2023, 277534122]],
    gdppcTrend: [[2014, 3531], [2019, 4136], [2023, 4940]] },
  { code: "JP", name: "Japan", region: "Asia-Pacific", capital: "Tokyo",
    pop: 123294513, gdp: 4213000000000, gdppc: 33806, life: 84.0, area: 377975,
    popTrend: [[2014, 127276000], [2019, 126167000], [2023, 123294513]],
    gdppcTrend: [[2014, 38564], [2019, 40463], [2023, 33806]] },
  { code: "US", name: "United States", region: "Americas", capital: "Washington, D.C.",
    pop: 334914895, gdp: 27361000000000, gdppc: 81695, life: 78.5, area: 9833517,
    popTrend: [[2014, 318386329], [2019, 328239523], [2023, 334914895]],
    gdppcTrend: [[2014, 55084], [2019, 65280], [2023, 81695]] },
  { code: "CN", name: "China", region: "Asia-Pacific", capital: "Beijing",
    pop: 1411750000, gdp: 17795000000000, gdppc: 12597, life: 78.2, area: 9596961,
    popTrend: [[2014, 1367360000], [2019, 1407745000], [2023, 1411750000]],
    gdppcTrend: [[2014, 7683], [2019, 10276], [2023, 12597]] },
  { code: "IN", name: "India", region: "Asia-Pacific", capital: "New Delhi",
    pop: 1438069596, gdp: 3568000000000, gdppc: 2485, life: 67.7, area: 3287263,
    popTrend: [[2014, 1303100000], [2019, 1383112000], [2023, 1438069596]],
    gdppcTrend: [[2014, 1560], [2019, 2036], [2023, 2485]] },
  { code: "DE", name: "Germany", region: "Europe", capital: "Berlin",
    pop: 84482267, gdp: 4526000000000, gdppc: 52824, life: 81.1, area: 357588,
    popTrend: [[2014, 81217670], [2019, 83019213], [2023, 84482267]],
    gdppcTrend: [[2014, 48018], [2019, 46902], [2023, 52824]] },
  { code: "BR", name: "Brazil", region: "Americas", capital: "Brasilia",
    pop: 216422446, gdp: 2173000000000, gdppc: 10044, life: 75.8, area: 8515767,
    popTrend: [[2014, 202768562], [2019, 211049527], [2023, 216422446]],
    gdppcTrend: [[2014, 12071], [2019, 9022], [2023, 10044]] },
  { code: "NG", name: "Nigeria", region: "Africa", capital: "Abuja",
    pop: 223804632, gdp: 362800000000, gdppc: 1621, life: 54.6, area: 923768,
    popTrend: [[2014, 178516904], [2019, 200963603], [2023, 223804632]],
    gdppcTrend: [[2014, 3178], [2019, 2230], [2023, 1621]] },
  { code: "FR", name: "France", region: "Europe", capital: "Paris",
    pop: 68170000, gdp: 3031000000000, gdppc: 44691, life: 83.1, area: 643801,
    popTrend: [[2014, 66276000], [2019, 67391582], [2023, 68170000]],
    gdppcTrend: [[2014, 43445], [2019, 40457], [2023, 44691]] },
  { code: "AU", name: "Australia", region: "Asia-Pacific", capital: "Canberra",
    pop: 26658124, gdp: 1723000000000, gdppc: 64548, life: 83.2, area: 7692024,
    popTrend: [[2014, 23475000], [2019, 25365000], [2023, 26658124]],
    gdppcTrend: [[2014, 61913], [2019, 55607], [2023, 64548]] }
];

const INDICATORS = {
  pop:    { label: "Population", unit: "people", year: "2023", format: fmtPeople, short: fmtShortPeople },
  gdp:    { label: "GDP (current US$)", unit: "US$", year: "2023", format: fmtMoneyBig, short: fmtMoneyBig },
  gdppc:  { label: "GDP per capita", unit: "US$ / person", year: "2023", format: fmtMoney, short: fmtMoney },
  life:   { label: "Life expectancy at birth", unit: "years", year: "2023*", format: fmtYears, short: fmtYears },
  area:   { label: "Land area", unit: "km²", year: "2023", format: fmtArea, short: fmtArea }
};

function fmtPeople(n) { return n.toLocaleString("en-US"); }
function fmtShortPeople(n) {
  if (n >= 1e9) return (n / 1e9).toFixed(2) + "B";
  if (n >= 1e6) return (n / 1e6).toFixed(1) + "M";
  return fmtPeople(n);
}
function fmtMoneyBig(n) {
  if (n >= 1e12) return "$" + (n / 1e12).toFixed(2) + " trillion";
  if (n >= 1e9) return "$" + (n / 1e9).toFixed(1) + " billion";
  return "$" + n.toLocaleString("en-US");
}
function fmtMoney(n) { return "$" + n.toLocaleString("en-US"); }
function fmtYears(n) { return n.toFixed(1) + " yrs"; }
function fmtArea(n) { return n.toLocaleString("en-US") + " km²"; }

function byCode(code) { return COUNTRIES.find((c) => c.code === code) || null; }
function sortedBy(key, dir) {
  const d = dir === "asc" ? 1 : -1;
  return COUNTRIES.slice().sort((a, b) => (a[key] - b[key]) * d);
}
function density(c) { return c.pop / c.area; }
const SOURCE_NOTE = "Source: World Bank, World Development Indicators (2023 values; life expectancy 2023, India 2022 — the latest published). Land area: World Bank land area (sq. km), 2023. Figures rounded for display; exact published values shown in tables.";
