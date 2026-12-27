// The site's header, written once for every page (James, 2026-11-29): the site's name, the sections and
// "Find a person". A page writes <header class="site-head" data-page="tree"> holding only its own slots (Viewing as,
// the lock), then loads this script straight after it, so the header is complete before anything else draws.
// Styles: site-head.css. "Find a person" searches everyone in the tree: the map's people (GRAPH; the living only once
// the family password has put them back) first, then relatives.js, loaded on the first keystroke; it opens person.html.
(() => {
  const SECTIONS = [["index.html", "Home"], ["people.html", "People"], ["map.html", "Map"], ["tree.html", "Tree"], ["about.html", "About"]];   // Ask became Home (2026-12-14)
  const head = document.querySelector("header.site-head");
  if (!head) return;
  const page = head.dataset.page || "";
  const esc = s => String(s == null ? "" : s)
    .replace(/"([^"\n]*)"/g, "\u201C$1\u201D")   // see the note in site.js: the Fell "
    .replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  const lead = document.createElement("div");
  lead.className = "sh-lead";
  lead.innerHTML = `<a class="brand" href="index.html">Hitchcock Family History</a>
    <nav class="site-nav" aria-label="Sections">${SECTIONS.map(([href, name]) =>
      `<a href="${href}"${href.startsWith(page + ".") ? ' class="on" aria-current="page"' : ""}>${name}</a>`).join("")}</nav>`;
  head.prepend(lead);

  const find = document.createElement("div");
  find.className = "sh-find";
  find.innerHTML = `<button class="sh-find-open" type="button" aria-label="Find a person">
      <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12.6 12.6 17 17" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></button>
    <input type="search" id="sh-find-q" placeholder="Find a person&hellip;" aria-label="Find a person" autocomplete="off" enterkeyhint="search"
      role="combobox" aria-expanded="false" aria-controls="sh-find-list" aria-autocomplete="list">
    <div class="sh-find-list" id="sh-find-list" role="listbox"></div>`;
  // The shell (app.js) paints this header once and then changes views underneath it, so which section is
  // current has to be settable afterwards rather than only at build time.
  window.HMsetPage = function (name) {
    head.dataset.page = name || "";
    lead.querySelectorAll(".site-nav a").forEach(a => {
      const on = a.getAttribute("href").startsWith(name + ".");
      a.classList.toggle("on", on);
      if (on) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
    });
  };

  const firstSlot = [...head.children].find(el => el !== lead);
  head.insertBefore(find, firstSlot || null);
  const input = find.querySelector("input"), list = find.querySelector(".sh-find-list");

  // names compared without accents, case or punctuation; every word typed must start a word of the name
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ");
  let people = null, hits = [], cur = -1;
  function index() {
    if (typeof GRAPH === "undefined") return [];
    const out = Object.entries(GRAPH.people).filter(([, p]) => p.name && p.name !== "Private")
      .map(([id, p]) => ({ id, name: p.name, by: p.by || "", place: p.bplace || "", words: norm(p.name).split(" ").filter(Boolean) }));
    // everyone else in the tree (relatives.js, loaded on the first keystroke): they have pages too; the living stay
    // nameless there unless the family password has been given on a page that fills them in
    if (typeof RELATIVES !== "undefined") RELATIVES.id.forEach((x, k) => {
      const id = "@" + x + "@", n = RELATIVES.n[k];
      if (!n || GRAPH.people[id]) return;
      const b = RELATIVES.b[k], d = RELATIVES.d[k];
      out.push({ id, name: n, by: b || "", off: b || d > 0 ? `${b || "?"}–${d > 0 ? d : ""}` : " ", words: norm(n).split(" ").filter(Boolean) });
    });
    return out;
  }
  let relLoading = null;
  function loadRelatives() {
    if (typeof RELATIVES !== "undefined") return Promise.resolve();
    if (!relLoading) relLoading = new Promise(ok => { const s = document.createElement("script"); s.src = "relatives.js"; s.onload = ok; s.onerror = ok; document.head.appendChild(s); })
      .then(() => { if (people) people.stale = true; if (input.value.trim()) draw(); });
    return relLoading;                 // the tree's own box waits on this too (window.HMfind, below)
  }
  function search(q) {
    const qs = norm(q).split(" ").filter(Boolean);
    if (!qs.length) return [];
    if (!people || people.stale) people = index();
    const out = [];
    for (const p of people) {
      if (!qs.every(w => p.words.some(x => x.startsWith(w)))) continue;
      const exact = qs.filter(w => p.words.includes(w)).length;
      out.push([-(exact * 10 + (p.words[0].startsWith(qs[0]) ? 5 : 0) + (p.off ? 0 : 3)), p]);   // people on the map first
    }
    return out.sort((a, b) => a[0] - b[0] || String(a[1].by).localeCompare(String(b[1].by))).slice(0, 12).map(x => x[1]);
  }
  function go(id) {
    close();
    input.value = "";
    if (page === "person") location.hash = "p=" + encodeURIComponent(id);
    else location.href = "person.html#p=" + encodeURIComponent(id);       // a page for everyone (step 2, 2026-11-29)
  }
  function draw() {
    hits = search(input.value); cur = hits.length ? 0 : -1;
    list.innerHTML = hits.length ? hits.map((p, i) => `<div class="sh-hit${i === cur ? " cur" : ""}" role="option" id="sh-hit-${i}" data-id="${esc(p.id)}">
        <b>${esc(p.name)}</b><span>${esc(p.off ? [p.off.trim(), "not on the map"].filter(Boolean).join(" · ")
          : [p.by ? "b. " + p.by : "", p.place].filter(Boolean).join(", "))}</span></div>`).join("")
      : input.value.trim() ? `<div class="sh-none">${typeof RELATIVES === "undefined" ? "Searching the whole tree&hellip;" : "No one in the tree by that name."}</div>` : "";
    const open = !!input.value.trim();
    list.classList.toggle("show", open); input.setAttribute("aria-expanded", open);
    if (cur >= 0) input.setAttribute("aria-activedescendant", "sh-hit-" + cur); else input.removeAttribute("aria-activedescendant");
  }
  function move(d) {
    if (!hits.length) return;
    cur = (cur + d + hits.length) % hits.length;
    list.querySelectorAll(".sh-hit").forEach((el, i) => el.classList.toggle("cur", i === cur));
    input.setAttribute("aria-activedescendant", "sh-hit-" + cur);
    list.querySelector(".sh-hit.cur").scrollIntoView({ block: "nearest" });
  }
  function close() { list.classList.remove("show"); input.setAttribute("aria-expanded", "false"); head.classList.remove("finding"); }
  input.addEventListener("input", () => { loadRelatives(); draw(); });
  input.addEventListener("focus", () => { if (people) people.stale = true; if (input.value.trim()) draw(); });
  input.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); move(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); move(-1); }
    else if (e.key === "Enter") { e.preventDefault(); if (cur >= 0) go(hits[cur].id); }
    else if (e.key === "Escape") { input.value = ""; close(); input.blur(); }
  });
  list.addEventListener("mousedown", e => { const h = e.target.closest(".sh-hit"); if (h) { e.preventDefault(); go(h.dataset.id); } });
  input.addEventListener("blur", () => setTimeout(close, 150));
  // phones: the box is a button until tapped
  find.querySelector(".sh-find-open").addEventListener("click", () => { head.classList.add("finding"); input.focus(); });
  // The list of people is built once and kept. Opening the family lock puts the living's real names
  // into GRAPH, so the list has to be built again -- without this, someone who had given the family
  // password still could not find the root person here until they reloaded (2026-12-22). The pages
  // that load site.js tell us through Family.onChange; the map has its own lock and calls this itself.
  window.HMsearchRefresh = () => { if (people) people.stale = true; if (input.value.trim()) draw(); };
  // The same search, for a page that has a box of its own (the tree's "Start the tree from someone else").
  // Shared rather than copied: the tree used to search only the people already drawn on the map, so a
  // sibling or a cousin simply was not there, while this box three inches above found them (James,
  // 2026-12-27). Returns the same hits draw() uses; `off` is set on anyone who is not on the map.
  window.HMfind = { search, load: loadRelatives, ready: () => typeof RELATIVES !== "undefined" };
  const hookLock = () => { if (typeof Family !== "undefined" && Family.onChange) Family.onChange(window.HMsearchRefresh); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded", hookLock); else hookLock();
})();

// ---- Making the site feel continuous (2026-12-21, James: "smooth and seamless like that
// video"). What survived testing is the one below; two others were tried and removed, and the
// notes on why are kept so nobody spends the evening on them again.

// HMswap(fn): change a piece of the page without it snapping. Where view transitions exist
// and the reader hasn't asked for less motion, the swap cross-fades. A transition that throws
// must never lose the update, so the fallback runs fn either way.
window.HMswap = function (fn) {
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return fn();
  let t;
  try { t = document.startViewTransition(fn); } catch (e) { return fn(); }
  // a transition that cannot run rejects these; the page is already correct, so say nothing
  for (const p of ["ready", "finished", "updateCallbackDone"]) if (t && t[p] && t[p].catch) t[p].catch(() => {});
  return t;
};


// Hover prefetch (speculation rules) was tried here too and taken out: on this site the
// navigation never reported deliveryType "navigational-prefetch", so it was doing nothing.
