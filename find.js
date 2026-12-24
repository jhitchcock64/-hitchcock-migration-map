// "Find a person" on the canvas.
//
// The same index and the same ranking as the header's search on the other pages (header.js): everyone in
// GRAPH first, then everyone else in the tree from relatives.js, which is fetched on the first keystroke
// rather than at load -- it is another file's worth of names and most visits never type anything.
//
// What differs is the ending. On the old pages a result navigates to person.html; here it opens the
// person sheet over whatever view you were on, so looking someone up never costs you the map.
window.Find = (() => {
  const norm = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9 ]+/g, " ");

  let box = null, input = null, list = null, people = null, hits = [], cur = -1, relLoading = null;

  // Married surnames, by person id. A woman is usually looked for under the name she went by rather
  // than the one the tree records -- "Liz Locke" for an Elizabeth Hitchcock who married a Locke
  // (James, 2026-12-23) -- and this search knew nothing of either half of that: no nicknames, and
  // no married names. Built from relatives.js, so it fills in once that has landed.
  function marriedBy() {
    const m = new Map();
    if (typeof RELATIVES === "undefined") return m;
    const R = RELATIVES, sp = R.id.map(() => []);
    for (let i = 0; i < R.sp.length; i += 2) { sp[R.sp[i]].push(R.sp[i + 1]); sp[R.sp[i + 1]].push(R.sp[i]); }
    for (let k = 0; k < R.id.length; k++) {
      const n = R.n[k];
      if (!n || R.s[k] === "M" || !sp[k].length) continue;   // not for men: see viewer.js
      const own = new Set(norm(n).split(" ").filter(Boolean)), out = [];
      for (const j of sp[k]) {
        const w = norm(R.n[j] || "").split(" ").filter(Boolean);
        const sur = w[w.length - 1];
        if (w.length > 1 && !own.has(sur) && out.indexOf(sur) < 0) out.push(sur);
      }
      if (out.length) m.set("@" + R.id[k] + "@", out);
    }
    return m;
  }

  function index() {
    if (typeof GRAPH === "undefined") return [];
    const mb = marriedBy();
    const out = Object.entries(GRAPH.people)
      .filter(([, p]) => p.name && p.name !== "Private")
      .map(([id, p]) => ({ id, name: p.name, by: p.by || "", place: p.bplace || "",
                           words: norm(p.name).split(" ").filter(Boolean), mw: mb.get(id) || null }));
    if (typeof RELATIVES !== "undefined") RELATIVES.id.forEach((x, k) => {
      const id = "@" + x + "@", n = RELATIVES.n[k];
      if (!n || GRAPH.people[id]) return;
      const b = RELATIVES.b[k], d = RELATIVES.d[k];
      out.push({ id, name: n, by: b || "",
                 off: b || d > 0 ? `${b || "?"}\u2013${d > 0 ? d : ""}` : " ",
                 words: norm(n).split(" ").filter(Boolean), mw: mb.get(id) || null });
    });
    return out;
  }

  function loadRelatives() {
    if (relLoading || typeof RELATIVES !== "undefined") return;
    relLoading = new Promise(ok => {
      const s = document.createElement("script");
      s.src = "relatives.js"; s.onload = ok; s.onerror = ok; document.head.appendChild(s);
    }).then(() => { people = null; if (input && input.value.trim()) draw(); });
  }

  // The nicknames the "Viewing as" picker knows, so "Liz" finds an Elizabeth here too; if viewer.js
  // is not on the page, plain matching still works.
  const NICK = (typeof Viewer !== "undefined" && Viewer.nick) || {};
  // Does this person answer to w: their own name, a name they went by, or a married surname?
  const hit = (p, w) =>
    p.words.some(x => x.startsWith(w)) ||
    (NICK[w] && p.words.some(x => x === NICK[w])) ||
    (p.mw && p.mw.some(x => x.startsWith(w)));

  function search(q) {
    const qs = norm(q).split(" ").filter(Boolean);
    if (!qs.length) return [];
    if (!people) people = index();
    const out = [];
    for (const p of people) {
      if (!qs.every(w => hit(p, w))) continue;
      const exact = qs.filter(w => p.words.includes(w)).length;
      // people who are on the map first: they have a story, a journey and a portrait behind them
      out.push([-(exact * 10 + (p.words[0].startsWith(qs[0]) ? 5 : 0) + (p.off ? 0 : 3)), p]);
    }
    return out.sort((a, b) => a[0] - b[0] || String(a[1].by).localeCompare(String(b[1].by)))
              .slice(0, 12).map(x => x[1]);
  }

  function draw() {
    hits = search(input.value); cur = hits.length ? 0 : -1;
    const typed = !!input.value.trim();
    list.innerHTML = hits.length
      ? hits.map((p, i) => `<button type="button" class="fd-hit${i === cur ? " cur" : ""}" role="option"
             id="fd-hit-${i}" data-id="${Canvas.esc(p.id)}">
           <b>${Canvas.esc(p.name)}</b>
           <span>${Canvas.esc(p.off
             ? [p.off.trim(), "not on the map"].filter(Boolean).join(" \u00b7 ")
             : [p.by ? "b. " + p.by : "", p.place].filter(Boolean).join(", "))}</span></button>`).join("")
      : typed ? `<p class="fd-none">${typeof RELATIVES === "undefined"
                   ? "Searching the whole tree&hellip;" : "No one in the tree by that name."}</p>`
              : `<p class="fd-none">Anyone in the tree &mdash; about 16,000 people.</p>`;
    list.classList.toggle("show", true);
  }

  function move(d) {
    if (!hits.length) return;
    cur = (cur + d + hits.length) % hits.length;
    [...list.children].forEach((n, i) => n.classList.toggle("cur", i === cur));
    const n = list.children[cur];
    if (n && n.scrollIntoView) n.scrollIntoView({ block: "nearest" });
  }

  function open() {
    if (!box) make();
    box.classList.add("on");
    input.value = ""; draw();
    input.focus();
  }
  function close() { if (box) box.classList.remove("on"); }

  function pick(id) { close(); dispatchEvent(new CustomEvent("hm:person", { detail: { pid: id, from: null } })); }

  function make() {
    box = document.createElement("div");
    box.id = "find";
    box.innerHTML = `<div class="fd-scrim"></div>
      <div class="fd-card">
        <input type="search" autocomplete="off" spellcheck="false" placeholder="Find a person"
               aria-label="Find a person" role="combobox" aria-expanded="true" aria-controls="fd-list">
        <div class="fd-list" id="fd-list" role="listbox"></div>
      </div>`;
    document.body.appendChild(box);
    input = box.querySelector("input");
    list = box.querySelector(".fd-list");

    input.addEventListener("input", () => { loadRelatives(); draw(); });
    input.addEventListener("keydown", e => {
      if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
      else if (e.key === "Enter" && hits[cur]) { e.preventDefault(); pick(hits[cur].id); }
      else if (e.key === "Escape") { e.preventDefault(); close(); }
    });
    box.addEventListener("click", e => {
      if (e.target.classList.contains("fd-scrim")) return close();
      const h = e.target.closest(".fd-hit");
      if (h) pick(h.dataset.id);
    });
  }

  addEventListener("keydown", e => {
    if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) { e.preventDefault(); open(); }
  });

  // The living are "Private" in GRAPH until the family password fills their names in, so the index has
  // to be thrown away when that happens -- otherwise searching for your own daughter still finds nobody
  // after you have unlocked (James raised this about the old header search, and it is the same bug).
  if (typeof Family !== "undefined" && Family.onChange)
    Family.onChange(() => { people = null; if (input && input.value.trim()) draw(); });

  return { open, close };
})();
