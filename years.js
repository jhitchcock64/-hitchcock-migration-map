// The year colour, shared (James, 2026-12-22). It was inline in map.html, which meant the map was the only
// thing that could use it. James wants it as the site's through line -- the map, the fan, the timeline and
// every date chip -- so it lives here and every view reads from it.
//
// The scale is rank-based on purpose: a year's colour is its position among all the route years, not its
// place in 1545-2026. About half the moves fall in 1750-1870 and a linear scale squeezed them into one hue.
// Settled 2026-09-24 after several rounds; don't change the stops without asking James.
const Years = (() => {
  const STOPS = ["#0f8a7a", "#2050d6", "#8033d6", "#e0359e", "#f0453f", "#ff8c1a", "#e8c020"];
  let sorted = null, lo = 1545, hi = 2026;

  function years() {
    if (sorted) return sorted;
    const ys = [];
    if (typeof ROUTES !== "undefined") for (const r of ROUTES) if (r.mean_year) ys.push(r.mean_year);
    ys.sort((a, b) => a - b);
    sorted = ys;
    if (ys.length) { lo = ys[0]; hi = ys[ys.length - 1]; }
    return sorted;
  }

  // where a year sits among the data, 0..1
  function rankT(y) {
    const ys = years();
    if (!ys.length) return (y - lo) / Math.max(1, hi - lo);
    let a = 0, b = ys.length;
    while (a < b) { const m = (a + b) >> 1; if (ys[m] < y) a = m + 1; else b = m; }
    return ys.length < 2 ? .5 : a / (ys.length - 1);
  }

  const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const CH = [0, 1, 2].map(j => STOPS.map(h => hex(h)[j]));

  // A uniform cubic B-spline through the stops -- the same curve d3.interpolateRgbBasis draws, written out
  // so the site no longer loads d3 just to colour a year (2026-12-22). It must stay exact: the map, the
  // person pages and the fan all read from here, and a different curve would shift colours between views.
  const seg = (t, v0, v1, v2, v3) => {
    const t2 = t * t, t3 = t2 * t;
    return ((1 - 3 * t + 3 * t2 - t3) * v0 + (4 - 6 * t2 + 3 * t3) * v1
          + (1 + 3 * t + 3 * t2 - 3 * t3) * v2 + t3 * v3) / 6;
  };
  function spline(v, t) {
    const n = v.length - 1;
    const i = t <= 0 ? (t = 0, 0) : t >= 1 ? (t = 1, n - 1) : Math.floor(t * n);
    const v1 = v[i], v2 = v[i + 1];
    const v0 = i > 0 ? v[i - 1] : 2 * v1 - v2;
    const v3 = i < n - 1 ? v[i + 2] : 2 * v2 - v1;
    return seg((t - i / n) * n, v0, v1, v2, v3);
  }
  function ramp(t) {
    t = Math.max(0, Math.min(1, t));
    return "rgb(" + CH.map(c => Math.max(0, Math.min(255, Math.round(spline(c, t))))).join(",") + ")";
  }

  const of = y => ramp(rankT(y));                 // the colour of a year
  const at = t => ramp(t);                        // the colour at a position on the bar
  const css = (dir = "to right") =>               // the whole scale as a gradient, by year left to right
    `linear-gradient(${dir},` + Array.from({ length: 24 },
      (_, i) => ramp(rankT(lo + (hi - lo) * i / 23)) + " " + (i / 23 * 100).toFixed(1) + "%").join(",") + ")";
  const range = () => (years(), [lo, hi]);

  return { of, at, css, range, rankT, STOPS };
})();
