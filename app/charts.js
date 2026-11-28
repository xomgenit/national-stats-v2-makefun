"use strict";
/* Atlas of Nations — hand-drawn SVG charts. No library, no network.
   Deterministic: same data always draws the same chart. */
const CHART_COLORS = ["#0b6e4f", "#b7791f", "#20509e", "#8c2f39", "#5b4a8a", "#14707a", "#a15c1f", "#3f6212", "#7a3b5e", "#334155"];

function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/* Horizontal bar chart. rows: [{label, value, display}]. Returns SVG string. */
function barChart(rows, opts) {
  const o = opts || {};
  const w = o.width || 720;
  const rowH = 34, padTop = 8, labelW = 150, valueW = 130;
  const h = padTop + rows.length * rowH + 8;
  const max = Math.max.apply(null, rows.map((r) => r.value).concat([1]));
  const plotW = w - labelW - valueW;
  let out = '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(o.title || "Bar chart") + '">';
  rows.forEach((r, i) => {
    const y = padTop + i * rowH;
    const bw = Math.max(2, Math.round((r.value / max) * plotW));
    const color = r.color || CHART_COLORS[i % CHART_COLORS.length];
    out += '<text x="' + (labelW - 8) + '" y="' + (y + 21) + '" text-anchor="end" font-size="14" fill="#14213d">' + esc(r.label) + "</text>";
    out += '<rect x="' + labelW + '" y="' + (y + 6) + '" width="' + bw + '" height="20" rx="4" fill="' + color + '"></rect>';
    out += '<text x="' + (labelW + bw + 8) + '" y="' + (y + 21) + '" font-size="14" font-weight="bold" fill="#14213d">' + esc(r.display) + "</text>";
  });
  out += "</svg>";
  return out;
}

/* Line chart. series: [{label, color, points: [[x, y], ...]}]. Returns SVG string. */
function lineChart(series, opts) {
  const o = opts || {};
  const w = o.width || 720, h = o.height || 320;
  const padL = 64, padR = 16, padT = 18, padB = 34;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  let minX = Infinity, maxX = -Infinity, maxY = 0;
  series.forEach((s) => s.points.forEach((p) => {
    if (p[0] < minX) minX = p[0];
    if (p[0] > maxX) maxX = p[0];
    if (p[1] > maxY) maxY = p[1];
  }));
  if (!isFinite(minX)) { minX = 0; maxX = 1; }
  maxY = maxY * 1.12 || 1;
  const X = (x) => padL + ((x - minX) / (maxX - minX || 1)) * plotW;
  const Y = (y) => padT + plotH - (y / maxY) * plotH;
  const fmtY = o.formatY || ((v) => String(Math.round(v)));
  let out = '<svg viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" role="img" aria-label="' + esc(o.title || "Line chart") + '">';
  for (let g = 0; g <= 4; g++) {
    const gv = (maxY / 4) * g, gy = Y(gv);
    out += '<line x1="' + padL + '" y1="' + gy + '" x2="' + (w - padR) + '" y2="' + gy + '" stroke="#e3ddcf" stroke-width="1"></line>';
    out += '<text x="' + (padL - 6) + '" y="' + (gy + 4) + '" text-anchor="end" font-size="11" fill="#5b6472">' + esc(fmtY(gv)) + "</text>";
  }
  out += '<line x1="' + padL + '" y1="' + (padT + plotH) + '" x2="' + (w - padR) + '" y2="' + (padT + plotH) + '" stroke="#14213d" stroke-width="1.5"></line>';
  const years = [];
  series.forEach((s) => s.points.forEach((p) => { if (years.indexOf(p[0]) < 0) years.push(p[0]); }));
  years.sort((a, b) => a - b);
  years.forEach((yr) => {
    out += '<text x="' + X(yr) + '" y="' + (h - 10) + '" text-anchor="middle" font-size="12" fill="#5b6472">' + yr + "</text>";
  });
  series.forEach((s, si) => {
    const color = s.color || CHART_COLORS[si % CHART_COLORS.length];
    const pts = s.points.map((p) => X(p[0]).toFixed(1) + "," + Y(p[1]).toFixed(1)).join(" ");
    out += '<polyline fill="none" stroke="' + color + '" stroke-width="3" points="' + pts + '"></polyline>';
    s.points.forEach((p) => {
      out += '<circle cx="' + X(p[0]).toFixed(1) + '" cy="' + Y(p[1]).toFixed(1) + '" r="4" fill="' + color + '"></circle>';
    });
    const last = s.points[s.points.length - 1];
    out += '<text x="' + (X(last[0]) - 4) + '" y="' + (Y(last[1]) - 9) + '" text-anchor="end" font-size="13" font-weight="bold" fill="' + color + '">' + esc(s.label) + "</text>";
  });
  out += "</svg>";
  return out;
}
