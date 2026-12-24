// Home, as a view of the shell (app.js, 2026-12-22). This is the front page that was index.html's own markup
// and script until the shell; nothing about what it shows has changed, only where it lives.
//
// html() is the static part, and it is painted first: the empty #today, #dyk and #door-faces are the right
// shape before the data arrives, so the page below them does not move when it does (the layout-shift work of
// 2026-12-21). mount() fills them. Styles: views/home.css.
(() => {
  const V = (window.HMViews = window.HMViews || {});

  V.home = {
    title: "Hitchcock Family History",
    page: "index",

    // hooks.js holds the approved stories. index.html loads it itself so arriving at Home costs no extra
    // round trip; coming to Home from another view inside the shell loads it here, once.
    prepare: () => typeof HOOKS !== "undefined" ? Promise.resolve() : Family.script("hooks.js").catch(() => {}),

    html: () => `
  <section class="hero">
    <div class="frame"></div>
    <div>
      <div class="kick" id="kick">Five centuries of one family</div>
      <h1>&ldquo;The past is never dead. It&rsquo;s not even past.&rdquo;</h1>
      <p class="by">William Faulkner</p>
      <div class="orn"><b></b><i></i></div>
      <p class="lede">Mayflower passengers and Sea Venture castaways, Revolutionary soldiers, Kentucky pioneers, Gold Rush
        travellers and New York schoolteachers. Every one of them has a page, a journey on the map and a place in the tree.</p>
      <div class="acts"><a class="pill" href="people.html">Meet the family</a><a class="pill ghost" href="map.html">Open the map</a><a class="pill ghost" href="tree.html">See the tree</a></div>
    </div>
    <div class="today" id="today"></div>
  </section>

  <h2 class="sec">Where would you like to start?</h2>
  <div class="doors">
    <a class="door" href="people.html?photo=1"><div class="vis faces" id="door-faces"></div>
      <div class="tx"><h3>Who were they?</h3><p id="door-people"></p><span class="go">Meet the family &rarr;</span></div></a>
    <a class="door" href="map.html"><div class="vis" style="background-image:url(img/map-teaser.jpg)"><small>Map data &copy; OpenStreetMap contributors</small></div>
      <div class="tx"><h3>Where did they go?</h3><p id="door-map"></p><span class="go">Open the map &rarr;</span></div></a>
    <a class="door" href="people.html?served=1"><div class="vis" id="door-war"></div>
      <div class="tx"><h3>What did they live through?</h3><p id="door-war-t"></p><span class="go">The soldiers &rarr;</span></div></a>
  </div>

  <div class="band">
    <h2 class="sec">Did you know?<span class="more"><button type="button" id="more">All the stories</button></span></h2>
    <div class="dyk" id="dyk"></div>
    <div id="all-hooks" hidden></div>
  </div>

  <h2 class="sec">Through the centuries<span class="more"><a href="map.html?era=1600-1699">Play the family through time on the map</a></span></h2>
  <nav class="cents" aria-label="Centuries on the map">
    <a href="map.html?era=1500-1599"><b>1500s</b><span>Tudor England</span></a>
    <a href="map.html?era=1600-1699"><b>1600s</b><span>Jamestown, Plymouth, New Haven</span></a>
    <a href="map.html?era=1700-1799"><b>1700s</b><span>Virginia, the frontier, the Revolution</span></a>
    <a href="map.html?era=1800-1899"><b>1800s</b><span>Kentucky, the Gold Rush, the Civil War</span></a>
    <a href="map.html?era=1900-2026"><b>1900s</b><span>Brooklyn, Alabama, Evansville</span></a>
  </nav>

  <p class="foot">Everything here comes from the family tree and the research behind it. <a href="about.html">About this site</a>.</p>`,

    mount(root) {
      if (typeof HOOKS === "undefined") return;
      const E = Family.esc, P = GRAPH.people;
      const $ = s => root.querySelector(s), id = s => root.querySelector("#" + s);
      // the map's year colours (map.html colorForYear): rank among all route years, seven stops
      const STOPS = ["#0f8a7a", "#2050d6", "#8033d6", "#e0359e", "#f0453f", "#ff8c1a", "#e8c020"];
      const YRS = ROUTES.map(r => r.mean_year).filter(Boolean).sort((a, b) => a - b);
      const mix = (a, b, t) => { const p = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), A = p(a), B = p(b);
        return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
      function colour(y) {
        let lo = 0, hi = YRS.length; while (lo < hi) { const m = (lo + hi) >> 1; if (YRS[m] < y) lo = m + 1; else hi = m; }
        const t = Math.min(1, Math.max(0, lo / Math.max(1, YRS.length - 1))) * (STOPS.length - 1), i = Math.min(STOPS.length - 2, Math.floor(t));
        return mix(STOPS[i], STOPS[i + 1], t - i);
      }
      document.documentElement.style.setProperty("--yeargrad", `linear-gradient(90deg, ${STOPS.join(", ")})`);
      const link = i => `<a href="person.html#p=${encodeURIComponent(i)}">${E(P[i].name)}</a>`;
      const who = h => h.p.length > 3 ? h.p.map(link).join(", ") : h.p.map(link).join(" and ");
      const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      const hooks = HOOKS.filter(h => h.p.every(x => P[x] && P[x].name !== "Private"));

      // story of the day: the same one all day, a new one tomorrow ("another story" steps on)
      const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
      const pics = hooks.filter(h => h.f);
      let ti = day % pics.length;
      function today() {
        const h = pics[ti];
        id("today").innerHTML = `<a class="pic" href="person.html#p=${encodeURIComponent(h.p[0])}"><img src="${E(h.f)}" alt=""></a>
          <div class="cap"><div class="kick">${ti === day % pics.length ? "Today’s story" : "Another story"} &middot; ${h.y}</div><p>${E(h.t)}</p>
          <div class="who">${who(h)}</div>
          <div class="acts"><a class="pill" href="person.html#p=${encodeURIComponent(h.p[0])}">${h.p.length > 1 ? "Read more" : "Read the story"}</a>
          ${PERSON_LEGS[h.p[0]] ? `<a class="pill ghost" href="map.html?life=${encodeURIComponent(h.p[0])}">The journey on the map</a>` : ""}</div></div>
          <button class="another" type="button">Another story</button>`;
        $("#today .another").onclick = () => { ti = (ti + 1) % pics.length; HMswap(today); };
      }
      today();

      // did you know: four more, from different centuries where possible, a different set each visit
      const card = h => `<div class="card${h.f ? "" : " noim"}">${h.f ? `<a class="im" href="person.html#p=${encodeURIComponent(h.p[0])}"><img src="${E(h.f)}" alt="" loading="lazy"></a>` : ""}
        <div class="tx"><span class="yr" style="background:${colour(h.y)}">${h.y}</span><p>${E(h.t)}</p><div class="who">${who(h)}</div></div></div>`;
      const rest = shuffle(hooks.filter(h => h !== pics[ti])), picked = [], cents = new Set();
      for (const h of rest) if (picked.length < 4 && h.f && !cents.has(Math.floor(h.y / 100))) { picked.push(h); cents.add(Math.floor(h.y / 100)); }
      for (const h of rest) if (picked.length < 4 && h.f && !picked.includes(h)) picked.push(h);
      id("dyk").innerHTML = picked.sort((a, b) => a.y - b.y).map(card).join("");
      id("more").onclick = function () {
        const all = id("all-hooks");
        all.hidden = !all.hidden;
        if (!all.innerHTML) all.innerHTML = `<div class="dyk">${hooks.filter(h => !picked.includes(h)).sort((a, b) => a.y - b.y).map(card).join("")}</div>`;
        this.textContent = all.hidden ? "All the stories" : "Fewer stories";
      };

      // the doors: counts from the data, faces from the portraits
      const people = Object.values(P).filter(p => p.name !== "Private").length;
      const faces = shuffle(Object.entries(PROFILES.people).filter(([i, p]) => p.ph && P[i] && P[i].name !== "Private"));
      const moves = Object.values(PERSON_LEGS).reduce((a, l) => a + l.length, 0);
      const services = Object.values(MILITARY).flat().length;
      const battles = new Set(Object.values(MILITARY).flat().flatMap(e => e.stops.filter(s => s.b).map(s => s.b))).size;
      const arrivals = NOTABLE.events.filter(e => e.k === "arrival").length;
      const gens = Math.max(...Family.generations(GRAPH.james_id).values());
      id("kick").textContent = `Five centuries · ${people.toLocaleString()} people · ${gens} generations`;
      id("door-faces").innerHTML = faces.slice(0, 8).map(([i, p]) => `<img src="${E(p.ph[0])}" alt="" loading="lazy">`).join("");
      id("door-people").textContent = `${faces.length} portraits and ${people.toLocaleString()} people, with their stories, records and families.`;
      id("door-map").textContent = `${moves.toLocaleString()} moves along the roads, rivers, railroads and sea lanes of their day.`;
      id("door-war-t").textContent = `${services} military services from the Pequot War to Saint-Mihiel, ${battles} battles, and ${arrivals} arrivals in America.`;
      id("door-war").innerHTML = `<small>Monmouth, 1778: six of the family fought there</small>`;
      id("door-war").style.backgroundImage = "url(media/battle-monmouth.jpg)";

      // No Family.onChange here on purpose: the front page has never redrawn when the lock opens (the
      // counts and faces are whatever the data said when the page was drawn), and the shell does not
      // change that.
    }
  };
})();
