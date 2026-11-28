"use strict";
/* Atlas of Nations — views. Each view returns an HTML string; main.js mounts it. */

function sourceNote() { return '<p class="source">' + esc(SOURCE_NOTE) + "</p>"; }

function viewOverview() {
  const totalPop = COUNTRIES.reduce((s, c) => s + c.pop, 0);
  const totalGdp = COUNTRIES.reduce((s, c) => s + c.gdp, 0);
  const longest = sortedBy("life")[0];
  const richest = sortedBy("gdppc")[0];
  const popRows = sortedBy("pop").map((c) => ({ label: c.name, value: c.pop, display: fmtShortPeople(c.pop) }));
  const lifeRows = sortedBy("life").map((c) => ({ label: c.name, value: c.life, display: fmtYears(c.life) }));
  const cards = COUNTRIES.map((c) =>
    '<a class="card country-card" href="#/country/' + c.code + '">' +
    '<div class="cc-name">' + esc(c.name) + '</div>' +
    '<div class="cc-region">' + esc(c.region) + " · Capital: " + esc(c.capital) + "</div>" +
    '<div class="stat-line"><span>Population</span><b>' + fmtShortPeople(c.pop) + "</b></div>" +
    '<div class="stat-line"><span>GDP per capita</span><b>' + fmtMoney(c.gdppc) + "</b></div>" +
    '<div class="stat-line"><span>Life expectancy</span><b>' + fmtYears(c.life) + "</b></div>" +
    "</a>").join("");
  return (
    '<section class="hero"><h1>Ten nations, one clear view</h1>' +
    '<p class="lede">Real published statistics for ten countries — population, economy and how long people live — set side by side so the differences are impossible to miss.</p></section>' +
    '<div class="giant-row">' +
    '<div class="giant"><div class="num">' + fmtShortPeople(totalPop) + '</div><div class="lbl">People in these 10 countries</div></div>' +
    '<div class="giant"><div class="num">' + fmtMoneyBig(totalGdp).replace("$", "$") + '</div><div class="lbl">Combined GDP, 2023</div></div>' +
    '<div class="giant"><div class="num">' + fmtYears(longest.life) + '</div><div class="lbl">Longest life expectancy — ' + esc(longest.name) + "</div></div>" +
    '<div class="giant"><div class="num">' + fmtMoney(richest.gdppc) + '</div><div class="lbl">Highest GDP per person — ' + esc(richest.name) + "</div></div>" +
    "</div>" +
    '<div class="grid grid-2">' +
    '<section class="card"><p class="kicker">Who lives where</p><h2>Population, 2023</h2><div class="chart-wrap">' + barChart(popRows, { title: "Population by country" }) + "</div>" + sourceNote() + "</section>" +
    '<section class="card"><p class="kicker">How long people live</p><h2>Life expectancy at birth</h2><div class="chart-wrap">' + barChart(lifeRows, { title: "Life expectancy by country" }) + "</div>" + sourceNote() + "</section>" +
    "</div>" +
    '<section style="margin-top:22px"><h2 style="font-size:26px;margin:0 0 12px">Country profiles</h2><div class="grid grid-3">' + cards + "</div></section>" +
    '<div class="card" style="margin-top:22px"><h2>Start exploring</h2><p>Put any two or three countries head to head in the <a href="#/compare">Compare tool</a>, sort every figure in <a href="#/rankings">Rankings</a>, or watch a decade of change in <a href="#/trends">Trends</a>.</p></div>'
  );
}

function viewCompare(state) {
  const picks = state.compare;
  const chips = COUNTRIES.map((c) =>
    '<button type="button" class="chip' + (picks.indexOf(c.code) >= 0 ? " on" : "") + '" data-compare="' + c.code + '">' + esc(c.name) + "</button>").join("");
  const chosen = picks.map(byCode).filter(Boolean);
  let body = "";
  if (chosen.length === 0) {
    body = '<div class="notice">Pick at least one country above to start comparing. Pick two or three to see them head to head.</div>';
  } else {
    const rows = Object.keys(INDICATORS).map((key) => {
      const ind = INDICATORS[key];
      const cells = chosen.map((c) => "<td class=\"num\">" + esc(ind.format(c[key])) + "</td>").join("");
      return "<tr><td>" + esc(ind.label) + " <small>(" + ind.year + ")</small></td>" + cells + "</tr>";
    }).join("");
    const densRow = "<tr><td>Population density <small>(people per km², derived)</small></td>" +
      chosen.map((c) => '<td class="num">' + density(c).toFixed(1) + "</td>").join("") + "</tr>";
    const chartRows = chosen.map((c, i) => ({ label: c.name, value: c.gdppc, display: fmtMoney(c.gdppc), color: CHART_COLORS[i % CHART_COLORS.length] }));
    body =
      '<section class="card"><h2>' + chosen.map((c) => esc(c.name)).join(" vs ") + "</h2>" +
      '<div style="overflow-x:auto"><table class="data"><thead><tr><th>Indicator</th>' +
      chosen.map((c) => "<th>" + esc(c.name) + "</th>").join("") + "</tr></thead><tbody>" + rows + densRow + "</tbody></table></div>" +
      "<h3>GDP per capita</h3><div class=\"chart-wrap\">" + barChart(chartRows, { title: "GDP per capita comparison" }) + "</div>" +
      sourceNote() + "</section>";
  }
  return '<h1 style="font-size:clamp(30px,5vw,44px);margin:4px 0">Compare countries</h1>' +
    '<p class="lede" style="color:var(--muted)">Choose up to three countries. Every figure below updates instantly — no reloading, no network.</p>' +
    '<div class="controls"><span class="kicker" style="margin:0">Countries</span><div class="chips">' + chips + "</div>" +
    (picks.length ? '<button type="button" class="btn" data-compare-clear="1">Clear</button>' : "") + "</div>" + body;
}

function viewRankings(state) {
  const key = state.rankKey, dir = state.rankDir, q = (state.rankQuery || "").toLowerCase();
  const list = sortedBy(key, dir).filter((c) => !q || c.name.toLowerCase().indexOf(q) >= 0 || c.region.toLowerCase().indexOf(q) >= 0);
  const head = Object.keys(INDICATORS).map((k) => {
    const arrow = key === k ? (dir === "desc" ? " ▼" : " ▲") : "";
    return '<th><button type="button" data-sort="' + k + '">' + esc(INDICATORS[k].label) + arrow + "</button></th>";
  }).join("");
  const rows = list.map((c, i) =>
    "<tr><td><span class=\"rank-badge\">" + (i + 1) + '</span> <a href="#/country/' + c.code + '">' + esc(c.name) + "</a></td>" +
    Object.keys(INDICATORS).map((k) => '<td class="num">' + esc(INDICATORS[k].format(c[k])) + "</td>").join("") + "</tr>").join("");
  const empty = list.length === 0 ? '<div class="notice" style="margin-top:12px">No country matches “' + esc(state.rankQuery) + '”. Clear the search to see all ten.</div>' : "";
  return '<h1 style="font-size:clamp(30px,5vw,44px);margin:4px 0">Rankings</h1>' +
    '<p style="color:var(--muted)">All ten countries, every headline figure. Click a column heading to sort by it; click again to reverse.</p>' +
    '<div class="controls"><label for="rank-search">Search</label><input id="rank-search" type="search" value="' + esc(state.rankQuery || "") + '" placeholder="Country or region…" data-rank-search="1">' +
    '<span class="source" style="margin:0">Showing ' + list.length + " of " + COUNTRIES.length + " countries</span></div>" +
    '<section class="card"><div style="overflow-x:auto"><table class="data"><thead><tr><th>Country</th>' + head + "</tr></thead><tbody>" + rows + "</tbody></table></div>" + empty + sourceNote() + "</section>";
}

function viewCountry(code) {
  const c = byCode(code);
  if (!c) return '<div class="notice">That country is not in this atlas. <a href="#/">Back to the overview</a>.</div>';
  const rankOf = (k) => sortedBy(k).findIndex((x) => x.code === c.code) + 1;
  const popSeries = [{ label: c.name, color: CHART_COLORS[0], points: c.popTrend }];
  const gdpSeries = [{ label: c.name, color: CHART_COLORS[2], points: c.gdppcTrend }];
  const facts = [
    ["Capital", c.capital],
    ["Region", c.region],
    ["Population (2023)", fmtPeople(c.pop) + " — rank " + rankOf("pop") + " of 10"],
    ["GDP, current US$ (2023)", fmtMoneyBig(c.gdp) + " — rank " + rankOf("gdp") + " of 10"],
    ["GDP per capita (2023)", fmtMoney(c.gdppc) + " — rank " + rankOf("gdppc") + " of 10"],
    ["Life expectancy at birth", fmtYears(c.life) + " — rank " + rankOf("life") + " of 10"],
    ["Land area", fmtArea(c.area)],
    ["Population density (derived)", density(c).toFixed(1) + " people per km²"]
  ].map((f) => '<div class="stat-line"><span>' + esc(f[0]) + "</span><b>" + esc(f[1]) + "</b></div>").join("");
  return '<p class="kicker">Country profile</p>' +
    '<div class="profile-head"><h1>' + esc(c.name) + '</h1><span style="color:var(--muted)">' + esc(c.region) + " · Capital: " + esc(c.capital) + "</span></div>" +
    '<div class="big-stats">' +
    '<div class="big-stat"><div class="num">' + fmtShortPeople(c.pop) + '</div><div class="lbl">People (2023)</div></div>' +
    '<div class="big-stat"><div class="num">' + fmtMoney(c.gdppc) + '</div><div class="lbl">GDP per person (2023)</div></div>' +
    '<div class="big-stat"><div class="num">' + fmtYears(c.life) + '</div><div class="lbl">Life expectancy at birth</div></div>' +
    "</div>" +
    '<div class="grid grid-2">' +
    '<section class="card"><h2>The figures</h2>' + facts + sourceNote() + "</section>" +
    '<section class="card"><h2>A decade of change</h2><h3>Population, 2014–2023</h3><div class="chart-wrap">' +
    lineChart(popSeries, { title: "Population trend for " + c.name, formatY: fmtShortPeople }) + "</div>" +
    "<h3>GDP per capita, 2014–2023</h3><div class=\"chart-wrap\">" +
    lineChart(gdpSeries, { title: "GDP per capita trend for " + c.name, formatY: (v) => "$" + Math.round(v / 1000) + "k" }) + "</div>" + sourceNote() + "</section>" +
    "</div>" +
    '<div class="controls"><a class="btn" href="#/compare">Compare ' + esc(c.name) + ' with others</a><a class="btn" href="#/rankings">See all rankings</a><a class="btn" href="#/">All countries</a></div>';
}

function viewTrends(state) {
  const metric = state.trendMetric;
  const picks = state.trendPicks;
  const metricBtns = [["pop", "Population"], ["gdppc", "GDP per capita"]].map((m) =>
    '<button type="button" class="chip' + (metric === m[0] ? " on" : "") + '" data-trend-metric="' + m[0] + '">' + m[1] + "</button>").join("");
  const chips = COUNTRIES.map((c) =>
    '<button type="button" class="chip' + (picks.indexOf(c.code) >= 0 ? " on" : "") + '" data-trend-pick="' + c.code + '">' + esc(c.name) + "</button>").join("");
  const chosen = picks.map(byCode).filter(Boolean);
  let chart = '<div class="notice">Pick at least one country to draw its trend line.</div>';
  if (chosen.length) {
    const series = chosen.map((c, i) => ({
      label: c.name, color: CHART_COLORS[i % CHART_COLORS.length],
      points: metric === "pop" ? c.popTrend : c.gdppcTrend
    }));
    const fmtY = metric === "pop" ? fmtShortPeople : ((v) => "$" + Math.round(v / 1000) + "k");
    chart = '<div class="chart-wrap">' + lineChart(series, { title: "Trend chart", formatY: fmtY, width: 760, height: 340 }) + "</div>";
  }
  const changeRows = chosen.map((c) => {
    const pts = metric === "pop" ? c.popTrend : c.gdppcTrend;
    const first = pts[0][1], last = pts[pts.length - 1][1];
    const pct = ((last - first) / first) * 100;
    const fmt = metric === "pop" ? fmtShortPeople : fmtMoney;
    return "<tr><td>" + esc(c.name) + '</td><td class="num">' + fmt(first) + '</td><td class="num">' + fmt(last) + '</td><td class="num">' + (pct >= 0 ? "+" : "") + pct.toFixed(1) + "%</td></tr>";
  }).join("");
  const table = chosen.length ? '<section class="card"><h2>Change, 2014 → 2023</h2><div style="overflow-x:auto"><table class="data"><thead><tr><th>Country</th><th>2014</th><th>2023</th><th>Change</th></tr></thead><tbody>' + changeRows + "</tbody></table></div>" + sourceNote() + "</section>" : "";
  return '<h1 style="font-size:clamp(30px,5vw,44px);margin:4px 0">Trends: a decade of change</h1>' +
    '<p style="color:var(--muted)">Published figures for 2014, 2019 and 2023. Add countries to overlay their lines; the table below turns the same figures into a plain percentage change.</p>' +
    '<div class="controls"><span class="kicker" style="margin:0">Measure</span><div class="chips">' + metricBtns + "</div></div>" +
    '<div class="controls"><span class="kicker" style="margin:0">Countries</span><div class="chips">' + chips + "</div></div>" +
    '<section class="card"><h2>' + (metric === "pop" ? "Population" : "GDP per capita") + ", 2014–2023</h2>" + chart + sourceNote() + "</section>" + table;
}

function viewMethods() {
  return '<h1 style="font-size:clamp(30px,5vw,44px);margin:4px 0">Sources &amp; methods</h1>' +
    '<section class="card"><h2>Where every number comes from</h2>' +
    "<p><strong>Primary source:</strong> World Bank, <em>World Development Indicators</em> (WDI). Population, GDP (current US$), GDP per capita (current US$) and land area are the published 2023 values. Life expectancy at birth is the published 2023 value, except India, where the latest published value at build time was 2022.</p>" +
    "<p><strong>Trend points</strong> (2014, 2019, 2023) are the same WDI series for those years: total population and GDP per capita in current US$.</p>" +
    "<p><strong>Derived figures</strong> are labelled as derived wherever they appear: population density is population divided by land area, and percentage change is (2023 − 2014) ÷ 2014. No other arithmetic is performed, and no figure on this site is estimated, forecast or invented.</p>" +
    "<p><strong>Rounding:</strong> headline numbers are rounded for display (for example 277.5M); tables and country profiles show the exact published values.</p>" +
    "<p><strong>How this site works:</strong> it is plain static files. Every chart is drawn in your browser from the figures stored in the site's own files — there is no network request, no tracking and nothing to sign up for.</p>" +
    sourceNote() + "</section>" +
    '<div class="controls"><a class="btn" href="#/">Back to overview</a><a class="btn" href="#/rankings">Rankings</a></div>';
}
