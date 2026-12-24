// The map on the canvas (James, 2026-12-22).
//
// This does NOT reimplement the map. map.js is the same 114 KB that map.html has always run, lifted into a
// file unchanged, and this view gives it the markup it expects and then loads it once. That is deliberate:
// the map is the most complex and most-tested thing on the site, and a rewrite would have meant checking
// every mode, layer and tooltip again for no gain the eye could see.
//
// The point of putting it here is that it is built ONCE and then never torn down. Going to a person and
// back leaves the WebGL context, the tiles and the view exactly where they were, which is the difference
// between the map reappearing and the map being rebuilt.
(window.HMV = window.HMV || {}).map = {
  label: "Map",
  scrolls: false,

  // map.html titles itself "Hitchcock Family History", and "Family History of X" once someone is
  // chosen (setTarget does that). Keep its convention, so a shared link reads the same either way.
  title() { return /Family History/.test(document.title) ? document.title : "Hitchcock Family History"; },

  // Everything map.js needs, before any of its markup goes in. d3 stays for now: map.js uses it for more
  // than colour and that code is verified, so swapping it out is a separate job from moving the map.
  async prepare() {
    if (!this.markup) {
      const html = await fetch("map.html").then(r => r.text());
      const doc = new DOMParser().parseFromString(html, "text/html");
      // map.js also reaches for the page title and the map's own lock, which live in map.html's header.
      // The canvas has its own lock in the chrome, so those come across hidden: they are there so map.js
      // runs to the end (one missing element used to abort it before a single route was drawn), not to be
      // used. Family.onChange below is what actually tells the map the living are showing.
      const head = ["page-title", "lock"].map(id => {
        const n = doc.getElementById(id); return n ? n.outerHTML : "";
      }).join("");
      this.markup = '<div class="map-hidden" aria-hidden="true">' + head + "</div>"
                  + doc.getElementById("map-wrap").outerHTML;
    }
    await Promise.all([
      this.need("https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js", () => window.d3),
      this.need("vendor/maplibre-gl-4.7.1/maplibre-gl.js", () => window.maplibregl),
      this.need("media.js", () => typeof MEDIA !== "undefined")
    ]);
    if (!document.querySelector('link[href="map.css"]'))
      document.head.appendChild(Object.assign(document.createElement("link"),
        { rel: "stylesheet", href: "map.css" }));
  },

  need(src, have) {
    if (have()) return Promise.resolve();
    this._l = this._l || {};
    return this._l[src] || (this._l[src] = new Promise(done => {
      const s = document.createElement("script");
      s.src = src; s.onload = s.onerror = () => done();
      document.head.appendChild(s);
    }));
  },

  build(el) {
    el.innerHTML = this.markup;
    // map.js is top-level code that reaches straight for #map, so it can only be loaded now that the
    // markup is in the document. Once loaded it stays; build() never runs twice.
    this.ready = this.need("map.js", () => false).then(() => this.bridgeLock());
  },

  // The canvas unlocks the living once, in the header, but map.js keeps its own copy of that state and
  // only learns about it through its own form -- which is hidden here. This hands it the decrypted data
  // when the canvas's lock opens. Untested until the family password is actually entered.
  bridgeLock() {
    if (typeof Family === "undefined" || !Family.onChange) return;
    const tell = async () => {
      if (!Family.shown || typeof showFamily !== "function" || typeof PRIVATE === "undefined") return;
      try { const d = await Family.openBlob(PRIVATE); if (d) showFamily(d); }
      catch (e) { console.error("the map was not told the living are showing", e); }
    };
    Family.onChange(tell);
    tell();
  },

  // Keep the legend clear of the search box above it: see the note beside #legend in views/map.css.
  watchPanels(el) {
    const box = document.getElementById("search-box");
    if (!box || typeof ResizeObserver === "undefined") return;
    const host = el || document.getElementById("v-map");
    const set = () => {
      const b = box.getBoundingClientRect(), h = host.getBoundingClientRect();
      host.style.setProperty("--sb", Math.round(b.bottom - h.top) + "px");
    };
    new ResizeObserver(set).observe(box);
    addEventListener("resize", set);
    set();
  },

  async show(el, arg) {
    await this.ready;
    if (!this.watching) { this.watching = true; this.watchPanels(el); }
    // The canvas owns the address bar, so what map.html reads out of ?target= and ?life= arrives here
    // instead: "life:<id>" from a person sheet, "target:<id>", or a period like "1700-1799".
    if (arg) this.apply(arg);
    // the container was display:none a moment ago, so the map does not know its own size yet
    requestAnimationFrame(() => { try { map.resize(); } catch (e) {} });
  },

  apply(arg) {
    try {
      // Both of these were broken, and both failed quietly, which is why a person sheet's "Their
      // life on the map" and any target: link just opened the ordinary map (James, 2026-12-23).
      //   - the life journey is showLifeJourney(pid). There is no showLife, so the typeof guard was
      //     always false and the call fell through to setTarget -- drawing that person's WHOLE
      //     ancestry, which is exactly "the entire map with all movements".
      //   - setTarget takes an id. It was handed an object, so GRAPH.people[object] was undefined
      //     and it returned on its first line having done nothing.
      // The mode button has to be clicked for the life journey, not just the function called: the
      // redraw clears lifePerson whenever the panel is not in Life journey mode, so the journey
      // would be wiped a frame later.
      const m = /^(life|target):(.+)$/.exec(arg);
      if (m && typeof GRAPH !== "undefined" && GRAPH.people[m[2]]) {
        if (m[1] === "life" && typeof showLifeJourney === "function") {
          const btn = document.querySelector('.mode-btn[data-mode="life"]');
          if (btn) btn.click();
          showLifeJourney(m[2]);
          if (typeof openProfile === "function") openProfile(m[2]);
          return;
        }
        if (typeof setTarget === "function") return setTarget(m[2]);
      }
      const era = /^(\d{4})-(\d{4})$/.exec(arg);
      if (era) {
        // Two things were wrong here and the century buttons did nothing at all (James, 2026-12-23).
        // setEra takes ONE argument, a [from, to] pair, and this was handing it two numbers; and the
        // period is only kept while the panel is in Time period mode -- the mode handler clears ERA
        // on the next redraw otherwise. So put the panel in that mode first, fill the two year boxes
        // so the panel agrees with the map, and then set the period.
        const lo = +era[1], hi = +era[2];
        const btn = document.querySelector('.mode-btn[data-mode="era"]');
        if (btn) btn.click();
        const f = document.getElementById("year-from"), t = document.getElementById("year-to");
        if (f && t) { f.value = lo; t.value = hi; }
        if (typeof setEra === "function") setEra([lo, hi]);
      }
    } catch (e) { console.error("map arg", arg, e); }
  }
};
