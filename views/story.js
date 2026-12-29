// Story -- their "Summary" tab, our material (James, 2026-12-22).
// One story held large, the rest as cards, and the centuries along the bottom in the year colours.
// The story of the day is the same all day: it is seeded on the date, not on chance, so that coming
// back in the afternoon shows the same thing and "Another story" is the only way past it.
(window.HMV = window.HMV || {}).story = {
  label: "Story",
  scrolls: true,
  mode: "day",
  title: () => "Hitchcock Family History",  /* the front of the site carries the plain name */

  modes() { return [["day", "Story"], ["all", "All the stories"]]; },
  setMode(m) { this.mode = m; this.draw(); },

  opts() {
    if (this.mode !== "all" || typeof HOOKS === "undefined") return null;
    return [{ key: "n", html: `<b>${HOOKS.length}</b> stories` }];
  },

  build(el) {
    this.el = el;
    el.innerHTML = '<div class="inner"><div class="st-wrap"></div></div>';
    this.wrap = el.querySelector(".st-wrap");
    // the number of columns changes with the window, so the wall is re-trimmed when it does
    if (typeof ResizeObserver !== "undefined") new ResizeObserver(() => this.trimWall()).observe(el);
    // The "Story / All the stories" pill is the hero's own switch, but it floats over the whole view,
    // and down at the faces it sat squarely on top of somebody's portrait and name with no way to
    // read them (James, 2026-12-27). It now steps aside once the hero is scrolled past and comes
    // back on the way up, which is what the rest of the canvas chrome does.
    el.addEventListener("scroll", () => {
      document.body.classList.toggle("st-scrolled", el.scrollTop > 220);
    }, { passive: true });
    el.addEventListener("click", e => {
      const more = e.target.closest("[data-another]");
      if (more) { this.i = (this.i + 1) % this.list().length; return this.draw(); }
      const go = e.target.closest("[data-go]");
      if (go) return dispatchEvent(new CustomEvent("hm:view", {
        detail: { name: go.dataset.go, arg: go.dataset.goArg || null } }));
      const era = e.target.closest("[data-era]");
      if (era) return dispatchEvent(new CustomEvent("hm:view", { detail: { name: "map", arg: era.dataset.era } }));
      const pic = e.target.closest("[data-pic]");
      if (pic) return dispatchEvent(new CustomEvent("hm:light", {
        detail: { items: [JSON.parse(pic.dataset.pic)], i: 0, from: pic } }));
      const who = e.target.closest("[data-pid]");
      if (who) return dispatchEvent(new CustomEvent("hm:person", { detail: { pid: who.dataset.pid, from: who } }));
    });
  },

  show() { if (this.i == null) this.i = this.seed(); this.draw(); },

  list() { return typeof HOOKS === "undefined" ? [] : HOOKS; },
  seed() {                                     // the same story all day, and a different one tomorrow
    const L = this.list(); if (!L.length) return 0;
    const d = new Date(), n = d.getFullYear() * 1e4 + (d.getMonth() + 1) * 100 + d.getDate();
    return (n * 2654435761 % 4294967296) % L.length;
  },

  draw() {
    const L = this.list();
    if (!L.length) { this.wrap.innerHTML = '<p class="st-none">The stories have not loaded.</p>'; return; }
    this.wrap.innerHTML = this.mode === "all" ? this.allHTML(L) : this.dayHTML(L[this.i]);
    this.trimWall();
    Canvas.refreshChrome();
  },

  // The hero, carried over from the front page the site had before the canvas (James, 2026-12-23:
  // "what if we copied it on the canvas site and moved the story of the day thing right at the top
  // too"). Same plate, same Winthrop-fleet ground, same engraved double rule -- what changes is
  // that the three buttons and the story's own buttons move views inside the canvas instead of
  // loading other documents, and the story of the day lives in the right-hand column rather than
  // below the fold.
  hero(h) {
    // The living are published as "Private" and are not shown anywhere, so they are not counted here
    // either. The raw key count said 1,350 while About, using this filter, said 1,338 -- the twelve
    // between them being exactly the relatives the site withholds (James, 2026-12-27).
    const people = typeof GRAPH !== "undefined"
      ? Object.values(GRAPH.people).filter(p => p.name !== "Private").length : 0;
    let gens = 0;
    try { gens = Math.max(...Family.generations(GRAPH.james_id).values()); } catch (e) {}
    return `<section class="hero">
      <div class="frame"></div>
      <div class="hero-tx">
        <div class="kick">Nine centuries &middot; ${people.toLocaleString()}&nbsp;people${
          gens ? ` &middot; ${gens}&nbsp;generations` : ""}</div>
        <h1>&ldquo;The past is never dead. It&rsquo;s not even past.&rdquo;</h1>
        <p class="by">William Faulkner</p>
        <div class="orn"><b></b><i></i></div>
        <p class="lede">Mayflower passengers and Sea Venture castaways, Revolutionary soldiers,
          Kentucky pioneers, Gold&nbsp;Rush travellers and New&nbsp;York schoolteachers. Every one of them has
          a page, a journey on the map and a place in the tree.</p>
        <div class="acts">
          <button type="button" class="hb" data-go="people" data-go-arg="faces">Meet the family</button>
          <button type="button" class="hb ghost" data-go="map">Open the map</button>
          <button type="button" class="hb ghost" data-go="tree">See the tree</button>
        </div>
        <p class="st-about"><a href="about.html">About this site, its sources and its privacy &rarr;</a></p>
      </div>
      ${this.todayHTML(h)}
    </section>`;
  },

  // The story of the day, as the hero's right-hand column.
  todayHTML(h) {
    const pid = (h.p || []).find(x => {
      const g = typeof GRAPH !== "undefined" && GRAPH.people[x];
      return g && g.name && g.name !== "Private";
    });
    const pt = this.portraitOf(h);
    const src = h.f || (pt && pt.src);
    const legs = pid && typeof PERSON_LEGS !== "undefined" && PERSON_LEGS[pid];
    return `<div class="today">
      ${src ? `<span class="pic"${pid ? ` data-pid="${Canvas.esc(pid)}"` : ""}>
                 <img src="${Canvas.esc(src)}" alt=""></span>` : ""}
      <div class="cap">
        <div class="kick">${this.i === this.seed() ? "Today&rsquo;s story" : "Another story"} &middot; ${h.y}</div>
        <p>${Canvas.esc(h.t)}</p>
        <div class="who">${this.people(h)}</div>
        <div class="acts">
          ${pid ? `<button type="button" class="hb" data-pid="${Canvas.esc(pid)}">${
            (h.p || []).length > 1 ? "Read more" : "Read the story"}</button>` : ""}
          ${legs ? `<button type="button" class="hb ghost" data-go="map"
            data-go-arg="life:${Canvas.esc(pid)}">The journey on the map</button>` : ""}
        </div>
      </div>
      <button class="another" type="button" data-another>Another story</button>
    </div>`;
  },

  // The doors off the old front page, pointed at the views instead of at other documents.
  doors() {
    const thumbs = typeof PHOTO_CROPS !== "undefined" ? (PHOTO_CROPS.thumbs || []) : [];
    const bad = new Set(typeof PHOTO_CROPS !== "undefined" ? (PHOTO_CROPS.bad || []) : []);
    const faces = thumbs.filter(p2 => !bad.has(p2));
    const moves = typeof ROUTES !== "undefined" ? ROUTES.length : 0;
    const served = typeof MILITARY !== "undefined" ? Object.keys(MILITARY).length : 0;
    const strip = faces.slice(0, 6).map(pid =>
      `<img src="photos/thumbs/${Canvas.esc(pid.replace(/@/g, ""))}.jpg" alt="" loading="lazy">`).join("");
    return `<section class="st-doors">
      <button type="button" class="st-door" data-go="people" data-go-arg="faces">
        <span class="vis faces">${strip}</span>
        <span class="tx"><b>Who were they?</b>
          <span>${faces.length} portraits, and everyone on the map with their records and families.</span>
          <span class="go">Meet the family &rarr;</span></span></button>
      <button type="button" class="st-door" data-go="map">
        <span class="vis" style="background-image:url(img/map-teaser.jpg)"><small>Map data &copy; OpenStreetMap contributors</small></span>
        <span class="tx"><b>Where did they go?</b>
          <span>${moves.toLocaleString()} journeys along the roads, rivers, railroads and sea lanes of their day.</span>
          <span class="go">Open the map &rarr;</span></span></button>
      <button type="button" class="st-door" data-go="people" data-go-arg="served">
        <span class="vis war" style="background-image:url(media/battle-monmouth.jpg)"><small>Monmouth, 1778: six of the family fought there</small></span>
        <span class="tx"><b>What did they live through?</b>
          <span>${served} of them served, from the Pequot War of 1637 to the Argonne in 1918.</span>
          <span class="go">The soldiers &rarr;</span></span></button>
    </section>`;
  },

  dayHTML(h) {
    const [lo, hi] = Years.range();
    return `
      ${this.hero(h)}
      <h2 class="st-sec">Where would you like to start?</h2>
      ${this.doors()}
      ${this.faces()}
      <section class="st-eras">
        <p class="st-eyebrow">Five centuries of journeys</p>
        <div class="st-bar" style="background:${Years.css()}"></div>
        <div class="st-cents">${[1500,1600,1700,1800,1900,2000].map(c =>
          `<button type="button" data-era="${c}-${c+99}" style="--yr:${Years.of(c+50)}">
             <b>${String(c).slice(0,2)}00s</b><span>${this.countIn(c)} moves</span></button>`).join("")}</div>
        <p class="st-note">${lo}&ndash;${hi} on the map, coloured by year throughout the site.</p>
      </section>`;
  },

  allHTML(L) {
    const by = {};
    for (const h of L) { const c = Math.floor(h.y / 100) * 100; (by[c] = by[c] || []).push(h); }
    return Object.keys(by).sort().map(c => `
      <section class="st-group">
        <h2>${String(c).slice(0,2)}00s</h2>
        <div class="st-grid">${by[c].map(h => `
          <article class="st-card" style="--yr:${Years.of(h.y)}">
            ${this.pic(h, "small")}
            <p class="st-year">${h.y}</p>
            <p class="st-text">${Canvas.esc(h.t)}</p>
            <p class="st-who">${this.people(h)}</p>
          </article>`).join("")}</div>
      </section>`).join("");
  },

  // The faces. This site holds a hundred and twenty-three photographs of people who have been dead for
  // a century, and the front page had none of them on it (James, 2026-12-22). They are the one thing
  // here nobody else has. Seeded on the date like the story, so the page is the same all day.
  faces(n = 40) {
    if (typeof PHOTO_CROPS === "undefined" || typeof GRAPH === "undefined") return "";
    const bad = new Set(PHOTO_CROPS.bad || []);
    const all = (PHOTO_CROPS.thumbs || []).filter(pid => {
      const g = GRAPH.people[pid];
      // the four unusable sources stay off a wall whose whole purpose is to show faces
      return g && g.name && g.name !== "Private" && !bad.has(pid);
    });
    if (all.length < 4) return "";
    // A fixed shuffle off the day's seed: stable all day, different tomorrow. This used to walk the
    // list in steps of seven, which quietly limits how many it can ever reach to the list's length
    // divided by their common factor -- and with 119 portraits, 119 being 7 x 17, it returned
    // exactly 17 faces however many were asked for. That is where the odd number came from
    // (James, 2026-12-23). A seeded Fisher-Yates reaches all of them whatever the length is.
    const pick = all.slice();
    let r = (this.seed() + 1) >>> 0;
    const rnd = () => ((r = (r * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = pick.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [pick[i], pick[j]] = [pick[j], pick[i]];
    }
    pick.length = Math.min(n, pick.length);
    return `<section class="st-faces">
      <p class="st-eyebrow">Faces of the family</p>
      <div class="st-wall">${pick.map(pid => {
        const g = GRAPH.people[pid];
        return `<button type="button" class="st-face" data-pid="${Canvas.esc(pid)}"
                  style="--yr:${g.by ? Years.of(g.by) : "var(--line)"}">
          <span class="ring"><img src="photos/thumbs/${Canvas.esc(pid.replace(/@/g, ""))}.jpg"
                alt="" loading="lazy"></span>
          <span class="nm">${Canvas.esc((g.name || "").replace(/\s+/g, " "))}</span>
          <span class="yb">${g.by || ""}</span></button>`;
      }).join("")}</div>
      <p class="st-note">${all.length} of the family have a face here &mdash; painted, engraved or
        photographed &mdash; the earliest born in ${
        Math.min(...all.map(pid => (GRAPH.people[pid] || {}).by || 9999))}.</p>
    </section>`;
  },

  // The wall is a rectangle or it is nothing (James, 2026-12-23: a ragged last row looks like a
  // mistake, because it is one). The grid decides for itself how many columns fit the window, so the
  // number of faces has to follow it rather than be chosen in advance: ask the grid how many columns
  // it ended up with, keep whole rows of that many, and hide the remainder. More faces are rendered
  // than are ever shown, so there is always a full row to be had.
  // A rectangle of faces, with no short row at the bottom (James, 2026-12-23). This counts the
  // columns off where the faces actually landed rather than off the grid's track list: the names
  // under them wrap to different depths, so a row is not a fixed height and the track count alone
  // was leaving a ragged last row of five.
  trimWall() {
    const wall = this.el && this.el.querySelector(".st-wall");
    if (!wall) return;
    const kids = [...wall.children];
    if (!kids.length) return;
    kids.forEach(f => { f.hidden = false; });
    // how many sit on the first row: the run of faces sharing the topmost offsetTop
    const top = kids[0].offsetTop;
    let cols = 0;
    while (cols < kids.length && kids[cols].offsetTop === top) cols++;
    if (cols < 1) return;
    const rows = Math.max(2, Math.min(4, Math.round(18 / cols)));
    const keep = Math.min(kids.length - (kids.length % cols), cols * rows);
    kids.forEach((f, i) => { f.hidden = i >= keep; });
  },

  // A portrait stands in when the day's story carries no picture of its own, so the front of the site
  // is never a bare slab of text.
  portraitOf(h) {
    if (typeof PHOTO_CROPS === "undefined") return null;
    const bad = new Set(PHOTO_CROPS.bad || []);
    const has = new Set((PHOTO_CROPS.thumbs || []).filter(x => !bad.has(x)));
    for (const pid of (h.p || [])) {
      const g = typeof GRAPH !== "undefined" && GRAPH.people[pid];
      if (has.has(pid) && g && g.name !== "Private")
        return { src: "photos/thumbs/" + pid.replace(/@/g, "") + ".jpg", name: g.name };
    }
    return null;
  },

  pic(h, size) {
    if (!h.f) {
      const pt = size === "big" && this.portraitOf(h);
      if (pt) return `<figure class="st-pic ${size} por"><img src="${pt.src}" alt="" loading="lazy">`
                   + `<figcaption>${Canvas.esc(pt.name)}</figcaption></figure>`;
      return "";
    }
    const it = JSON.stringify({ src: h.f, title: h.t.split(/(?<=\.)\s/)[0], credit: "" });
    return `<figure class="st-pic ${size}" data-pic='${it.replace(/'/g, "&#39;")}'><img src="${h.f}" alt="" loading="lazy"></figure>`;
  },

  // The names under a story, for anyone the story does not already name. Most hooks open with their
  // subject -- "Blackleach Burritt, a Presbyterian minister, was imprisoned..." -- and printing the
  // name again underneath read as a stammer (James, 2026-12-27). Nothing is lost by leaving it out:
  // the card's own "Read the story" button carries the same person. A name the text never says is
  // still listed, because then it is the only way to know whose story this is.
  people(h) {
    if (typeof GRAPH === "undefined") return "";
    const text = String(h.t || "");
    // "John Brockett Sr." under a story that opens "John Brockett, a surveyor," is the same stammer,
    // so the suffix and any quoted nickname come off before the comparison.
    const said = name => {
      const bare = name.replace(/\s+(Sr|Jr|I{2,}|IV|V)\.?$/, "").trim();
      const noNick = bare.replace(/\s*[""][^""]*[""]\s*/g, " ").replace(/\s+/g, " ").trim();
      return [name, bare, noNick].some(v => v && text.includes(v));
    };
    return (h.p || []).map(pid => {
      const g = GRAPH.people[pid];
      if (!g || g.name === "Private" || said(g.name)) return "";
      return `<button type="button" class="st-name" data-pid="${pid}">${Canvas.esc(g.name)}</button>`;
    }).filter(Boolean).join(" &middot; ");
  },

  countIn(c) {
    if (typeof ROUTES === "undefined") return 0;
    return ROUTES.filter(r => r.mean_year >= c && r.mean_year < c + 100).length;
  }
};
