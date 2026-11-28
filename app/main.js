"use strict";
/* Atlas of Nations — hash router + interactive state. Deterministic:
   the same URL always renders the same page. */
const state = {
  compare: ["ID", "JP"],
  rankKey: "pop",
  rankDir: "desc",
  rankQuery: "",
  trendMetric: "pop",
  trendPicks: ["ID", "IN", "JP"]
};

function route() {
  const hash = window.location.hash || "#/";
  const app = document.getElementById("app");
  let nav = "overview";
  let html;
  if (hash === "#/" || hash === "#" || hash === "") {
    html = viewOverview();
  } else if (hash === "#/compare") {
    nav = "compare"; html = viewCompare(state);
  } else if (hash === "#/rankings") {
    nav = "rankings"; html = viewRankings(state);
  } else if (hash === "#/trends") {
    nav = "trends"; html = viewTrends(state);
  } else if (hash === "#/methods") {
    nav = "methods"; html = viewMethods();
  } else if (hash.indexOf("#/country/") === 0) {
    html = viewCountry(hash.slice("#/country/".length).toUpperCase());
  } else {
    html = '<div class="notice">That page does not exist. <a href="#/">Back to the overview</a>.</div>';
  }
  app.innerHTML = html;
  document.querySelectorAll("[data-nav]").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("data-nav") === nav);
  });
  window.scrollTo(0, 0);
}

function toggle(list, code, max) {
  const i = list.indexOf(code);
  if (i >= 0) list.splice(i, 1);
  else if (list.length < max) list.push(code);
  return list;
}

document.addEventListener("click", (ev) => {
  const t = ev.target;
  if (!t || !t.getAttribute) return;
  const cmp = t.getAttribute("data-compare");
  if (cmp) { toggle(state.compare, cmp, 3); route(); return; }
  if (t.getAttribute("data-compare-clear")) { state.compare = []; route(); return; }
  const sort = t.getAttribute("data-sort");
  if (sort) {
    if (state.rankKey === sort) state.rankDir = state.rankDir === "desc" ? "asc" : "desc";
    else { state.rankKey = sort; state.rankDir = "desc"; }
    route(); return;
  }
  const tm = t.getAttribute("data-trend-metric");
  if (tm) { state.trendMetric = tm; route(); return; }
  const tp = t.getAttribute("data-trend-pick");
  if (tp) { toggle(state.trendPicks, tp, 5); route(); return; }
});

document.addEventListener("input", (ev) => {
  const t = ev.target;
  if (t && t.getAttribute && t.getAttribute("data-rank-search")) {
    state.rankQuery = t.value;
    const pos = t.selectionStart;
    route();
    const again = document.getElementById("rank-search");
    if (again) { again.focus(); again.setSelectionRange(pos, pos); }
  }
});

window.addEventListener("hashchange", route);
route();
