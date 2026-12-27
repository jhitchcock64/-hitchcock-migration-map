// People -- their "Artifacts" wall, except ours is faces (James, 2026-12-22).
//
// Two modes, the way theirs has Gallery and Index: the wall of portraits, and the whole list of everyone
// on the map. Clicking a face grows that portrait into the person sheet, which is the one borrowed motion
// that matters -- the thing you clicked becomes the thing you are reading, instead of blinking out.
(window.HMV = window.HMV || {}).people = {
  label: "People",
  scrolls: true,
  mode: "faces",
  filter: null,
  q: "",
  // "the options it shows you default are filtered but you can search for anyone" (James,
  // 2026-12-23). The wall you land on is your OWN ancestors; searching reaches the whole map.
  mine: true,

  title() { return "People · Hitchcock Family History"; },
  modes() { return [["faces", "Faces"], ["index", "Index"]]; },
  setMode(m) { this.mode = m; this.draw(); },

  opts() {
    // the count used to be a pill here too; the page says it under the search box now
    // the one pill that belongs to both modes: whose people these are
    const who = [{ key: "mine", html: `${this.mine ? "&#10003; " : ""}my ancestors` }];
    if (this.mode !== "index") return who;
    // the "researched" pill went with the research notes it filtered on (2026-12-27): with the notes gone
    // there is nothing behind it, and a bio is not a filter -- all but four people on the map have one
    return who.concat([{ key: "served", html: `${this.filter === "served" ? "&#10003; " : ""}served` }]);
  },

  build(el) {
    this.el = el;
    // The search box. There was a search() on this view that nothing ever called, so the People page
    // had no way to search at all -- you scrolled 1,350 people or you did not find them (James,
    // 2026-12-23). It is the first thing on the page and it is wide, because that is the shape of
    // the thing it is: a box waiting to be typed in.
    el.innerHTML = `<div class="inner">
      <form class="pe-find" role="search" onsubmit="return false">
        <input type="search" class="pe-q" autocomplete="off" spellcheck="false"
               aria-label="Search the family" placeholder="Search the family by name\u2026">
      </form>
      <p class="pe-count"></p>
      <div class="pe-wrap"></div></div>`;
    this.wrap = el.querySelector(".pe-wrap");
    this.box = el.querySelector(".pe-q");
    // as you type, with a breath between keystrokes so a long list is not rebuilt on every letter
    let t = null;
    this.box.addEventListener("input", () => {
      clearTimeout(t);
      t = setTimeout(() => this.search(this.box.value), 110);
    });
    el.addEventListener("click", e => {
      const who = e.target.closest("[data-pid]");
      if (who) dispatchEvent(new CustomEvent("hm:person", { detail: { pid: who.dataset.pid, from: who.querySelector("img") || who } }));
    });
    // the filter pills live in the chrome, so their clicks arrive from there
    document.getElementById("opts").addEventListener("click", e => {
      if (Canvas.view !== "people") return;
      const o = e.target.closest("[data-o]");
      if (!o || o.dataset.o === "n") return;
      if (o.dataset.o === "mine") this.mine = !this.mine;
      else this.filter = this.filter === o.dataset.o ? null : o.dataset.o;
      this.draw();
    });
  },

  // The Story page's doors arrive here as an argument: "faces" for the portraits, "served" for the
  // soldiers. They are the old front page's doors, pointed at the views instead of at other files.
  show(el, arg) {
    if (arg === "faces") { this.mode = "faces"; this.filter = null; }
    else if (arg === "served") { this.mode = "index"; this.filter = "served"; }
    this.draw();
    // on a device with a keyboard the cursor is already in the box; on a phone this would throw the
    // on-screen keyboard up over the page before anyone asked for it
    if (this.box && matchMedia("(min-width: 760px)").matches) this.box.focus();
  },
  search(q) { this.q = (q || "").trim().toLowerCase(); this.draw(); },

  // Everyone the person you are viewing as descends from, themselves included. With nobody chosen
  // this is the root person, whose ancestors are 1,347 of the 1,350, so the page looks the same
  // as it always did; viewing as Albert Carl Hitchcock it is 443, which is the whole point.
  ancestry() {
    const root = (typeof Viewer !== "undefined" && Viewer.mapId && Viewer.mapId())
      || (typeof GRAPH !== "undefined" && GRAPH.james_id);
    if (this._ancOf === root && this._anc) return this._anc;
    const seen = new Set(), stack = [root];
    while (stack.length) {
      const id = stack.pop();
      if (!id || seen.has(id)) continue;
      seen.add(id);
      const g = GRAPH.people[id];
      if (g) (g.parents || []).forEach(x => stack.push(x));
    }
    this._ancOf = root; this._anc = seen;
    return seen;
  },

  // everyone on the map, named (the living are "Private" until the family password is entered)
  all() {
    if (typeof GRAPH === "undefined") return [];
    return Object.keys(GRAPH.people).map(pid => {
      const g = GRAPH.people[pid], p = (typeof PROFILES !== "undefined" && PROFILES.people[pid]) || {};
      return { pid, name: g.name, surname: g.surname, by: g.by, ph: p.ph && p.ph[0],
               served: typeof MILITARY !== "undefined" && !!MILITARY[pid],
               dy: p.d && p.d[0] ? String(p.d[0]).match(/\d{4}/) : null };
    });
  },

  rows() {
    let r = this.all();
    if (this.mode === "faces") r = r.filter(p => p.ph);
    if (this.filter === "served") r = r.filter(p => p.served);
    // Typing widens the search to the whole map on purpose: a name you type and cannot find reads
    // as a site that has lost someone, and the answer "they are not in your line" is only useful
    // if the page can still show you them. The count says when a match sits outside it.
    if (this.q) {
      r = r.filter(p => (p.name || "").toLowerCase().indexOf(this.q) >= 0);
      this.outside = this.mine ? r.filter(p => !this.ancestry().has(p.pid)).length : 0;
    } else {
      this.outside = 0;
      if (this.mine) { const anc = this.ancestry(); r = r.filter(p => anc.has(p.pid)); }
    }
    r.sort((a, b) => (a.by || 9999) - (b.by || 9999));
    return r;
  },

  years(p) {
    const b = p.by || "", d = p.dy ? p.dy[0] : "";
    return b || d ? `${b}${d ? "&ndash;" + d : ""}` : "";
  },

  draw() {
    const r = this.rows();
    const count = this.el.querySelector(".pe-count");
    const noun = this.mode === "faces" ? "portraits" : "people";
    if (count) count.textContent = this.q
      ? `${r.length} ${r.length === 1 ? "match" : "matches"} for \u201c${this.q}\u201d`
        + (this.outside ? ` \u2014 ${this.outside === r.length ? (r.length === 1 ? "not in your line"
            : "none in your line") : `${this.outside} outside your line`}` : "")
      : this.mine ? `${r.length} ${noun} among your ancestors` : `${r.length} ${noun}`;
    if (!r.length) {
      this.wrap.innerHTML = `<p class="pe-none">Nobody here by that name. The search looks at
        everyone on the map; the header's Find a person searches the whole tree.</p>`;
      Canvas.refreshChrome(); return;
    }
    this.wrap.innerHTML = this.mode === "faces"
      ? `<div class="pe-wall">${r.map(p => `
          <button type="button" class="pe-face" data-pid="${p.pid}" style="--yr:${Years.of(p.by || 1800)}">
            <span class="ring"><img src="${HMthumb(p.pid, p.ph)}" alt="" loading="lazy" style="${HMface(p.pid)}"></span>
            <span class="nm">${Canvas.esc(p.name)}</span>
            <span class="yr">${this.years(p)}</span>
          </button>`).join("")}</div>`
      : `<div class="pe-list">${r.map(p => `
          <button type="button" class="pe-row" data-pid="${p.pid}">
            <span class="dot" style="background:${Years.of(p.by || 1800)}"></span>
            <span class="nm">${Canvas.esc(p.name)}</span>
            <span class="yr">${this.years(p)}</span>
            <span class="mk">${p.served ? "&#9876;" : ""}${p.ph ? "&#9673;" : ""}</span>
          </button>`).join("")}</div>`;
    Canvas.refreshChrome();
  }
};
