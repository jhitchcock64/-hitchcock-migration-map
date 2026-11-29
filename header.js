// The site's header, written once for every page (James, 2026-11-29): the site's name, the sections and
// "Find a person". A page writes <header class="site-head" data-page="tree"> holding only its own slots (Viewing as,
// the lock), then loads this script straight after it, so the header is complete before anything else draws.
// Styles: site.css (.site-head). "Find a person" searches everyone on the map (GRAPH; the living only once the family
// password has put them back) and opens their profile on the map.
(() => {
  const SECTIONS = [["people.html", "People"], ["map.html", "Map"], ["tree.html", "Tree"], ["index.html", "Ask"], ["about.html", "About"]];
  const head = document.querySelector("header.site-head");
  if (!head) return;
  const page = head.dataset.page || "";
  const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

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
  const firstSlot = [...head.children].find(el => el !== lead);
  head.insertBefore(find, firstSlot || null);
  const input = find.querySelector("input"), list = find.querySelector(".sh-find-list");

  // names compared without accents, case or punctuation; every word typed must start a word of the name
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ");
  let people = null, hits = [], cur = -1;
  function index() {
    if (typeof GRAPH === "undefined") return [];
    return Object.entries(GRAPH.people).filter(([, p]) => p.name && p.name !== "Private")
      .map(([id, p]) => ({ id, name: p.name, by: p.by || "", place: p.bplace || "", words: norm(p.name).split(" ").filter(Boolean) }));
  }
  function search(q) {
    const qs = norm(q).split(" ").filter(Boolean);
    if (!qs.length) return [];
    if (!people || people.stale) people = index();
    const out = [];
    for (const p of people) {
      if (!qs.every(w => p.words.some(x => x.startsWith(w)))) continue;
      const exact = qs.filter(w => p.words.includes(w)).length;
      out.push([-(exact * 10 + (p.words[0].startsWith(qs[0]) ? 5 : 0)), p]);
    }
    return out.sort((a, b) => a[0] - b[0] || String(a[1].by).localeCompare(String(b[1].by))).slice(0, 12).map(x => x[1]);
  }
  function go(id) {
    close();
    input.value = "";
    if (page === "map") location.hash = "p=" + encodeURIComponent(id);   // the map opens the profile on hashchange
    else location.href = "map.html#p=" + encodeURIComponent(id);
  }
  function draw() {
    hits = search(input.value); cur = hits.length ? 0 : -1;
    list.innerHTML = hits.length ? hits.map((p, i) => `<div class="sh-hit${i === cur ? " cur" : ""}" role="option" id="sh-hit-${i}" data-id="${esc(p.id)}">
        <b>${esc(p.name)}</b><span>${esc([p.by ? "b. " + p.by : "", p.place].filter(Boolean).join(", "))}</span></div>`).join("")
      : input.value.trim() ? `<div class="sh-none">No one on the map by that name.</div>` : "";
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
  input.addEventListener("input", draw);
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
})();
