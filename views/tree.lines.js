// The conventional tree -- the one the site has always had at tree.html, brought into the canvas so
// it stands beside the fan rather than on a page of its own (James, 2026-12-22: "making sure the
// original tree form is present alongside fan view").
//
// The root sits on the left and each generation of parents runs to the right, in cards joined by
// square elbows, as Ancestry draws them. Generations open one at a time: the fan shows you the whole
// shape at once and this shows you a line at a time, which is the reason to keep both.
//
// What changed in the move. It no longer carries its own side panel, search box or lock -- the canvas
// already has all three, so a click on a card opens the canvas's person sheet. And d3 is fetched the
// first time this mode is opened: the canvas loads it for the map, but someone who comes straight to
// the tree has never needed it.
(function () {
  const W = 196, H = 44, GAPX = 232, GAPY = 50;
  const SIDE = { f: "#0f8a7a", m: "#e0359e" };            // the year scale's two ends: father, mother
  const REL = { adopted: "adoptive parents", guardian: "guardians",
                step: "step-parent", foster: "foster parents" };

  let art = null, root = null, open = new Set(), depth = 4;
  const choice = new Map();          // path -> which parent set is shown (index into psets)
  let svg = null, zoom = null, loading = null;
  // The scale at which the whole tree just fits. The zoom readout counts from there, so 100% means
  // "the whole tree", exactly as it does on the fan -- d3's own k is an absolute scale (the fit is
  // usually 0.95) and showing that would be a different number for the same picture.
  let fitK = 1, curK = 1;

  const P = () => GRAPH.people;
  // site.js declares Family with const, so it is a global BINDING and not a property of window:
  // `window.Family` is undefined while bare `Family` works. Guarding on window.Family silently took
  // the fallback branch every time -- no death years, no mother's-side colour, no living portraits.
  const FAM = () => (typeof Family === "undefined" ? null : Family);
  const esc = s => { const f = FAM(); return f ? f.esc(s) : String(s == null ? "" : s); };

  function parentsShown(pid, path) {
    const p = P()[pid] || {};
    if (!p.psets) return (p.parents || []).filter(q => P()[q]);
    return p.psets[(choice.get(path) || 0) % p.psets.length].p.filter(q => P()[q]);
  }

  function openTo(d) {
    open = new Set();
    const walk = (pid, path, n) => {
      if (n >= d) return;
      open.add(path);
      for (const q of parentsShown(pid, path)) walk(q, path + "/" + q, n + 1);
    };
    walk(root, root, 0);
  }

  function build(pid, path, d, side) {
    const par = parentsShown(pid, path);
    const ps = (P()[pid] || {}).psets, k = ps ? (choice.get(path) || 0) % ps.length : 0;
    const n = { pid, path, d, side, more: par.length > 0, children: null,
                sets: ps ? ps.length : 1, rel: ps ? ps[k].r : "birth" };
    if (open.has(path))
      n.children = par.map(q => build(q, path + "/" + q, d + 1,
        d === 0 ? ((FAM() && FAM().sex(q)) === "F" ? "m" : "f") : side));
    return n;
  }

  function face(pid) {
    const p = P()[pid] || {};
    const pr = typeof PROFILES !== "undefined" && PROFILES.people[pid];
    if (pr && pr.ph) {
      const src = window.HMthumb ? HMthumb(pid, pr.ph[0]) : pr.ph[0];
      return `<img class="av" src="${esc(src)}" alt="" style="${window.HMface ? HMface(pid) : ""}">`;
    }
    // no picture: initials for someone we may name, and the living get their own mark
    const named = p.name && p.name !== "Private";
    return `<div class="av none" data-face="${esc(pid)}">${
      named ? esc(Canvas.initials(p.name, p.surname)) : "&#9737;"}</div>`;
  }

  async function render(keepView) {
    const data = d3.hierarchy(build(root, root, 0, ""), n => n.children);
    d3.tree().nodeSize([GAPY, GAPX]).separation((a, b) => a.parent === b.parent ? 1 : 1.15)(data);
    const nodes = data.descendants(), links = data.links();

    d3.select(art).select(".tl-links").selectAll("path").data(links, l => l.target.data.path)
      .join("path").attr("class", "link")
      .attr("d", l => {                                   // square elbows, as Ancestry draws them
        const x0 = l.source.y + W + 17, mid = l.target.y - 7;
        return `M${x0},${l.source.x}H${mid}V${l.target.x}H${l.target.y}`;
      });

    const g = d3.select(art).select(".tl-nodes").selectAll("g.card").data(nodes, n => n.data.path)
      .join(enter => {
        const e = enter.append("g").attr("class", "card");
        e.append("foreignObject").attr("width", W).attr("height", H).attr("y", -H / 2);
        const t = e.append("g").attr("class", "tog").attr("transform", `translate(${W + 9},0)`);
        t.append("circle").attr("r", 7);
        t.append("text");
        return e;
      });

    g.attr("transform", n => `translate(${n.y},${n.x})`);
    g.select("foreignObject").html(n => {
      const p = P()[n.data.pid] || {};
      const years = FAM() ? FAM().years(n.data.pid) : (p.by || "");
      const tag = n.data.sets > 1 || n.data.rel !== "birth"
        ? `<div class="ps" data-path="${esc(n.data.path)}"${n.data.sets > 1 ? ' title="switch to the other parents"' : ""}>${
            n.data.rel === "birth" ? "birth parents" : esc(REL[n.data.rel] || n.data.rel)}${
            n.data.sets > 1 ? " &#x21C4;" : ""}</div>`
        : "";
      return `<div xmlns="http://www.w3.org/1999/xhtml" class="box${n.depth === 0 ? " root" : ""}"
                   data-pid="${esc(n.data.pid)}"
                   style="border-left-color:${SIDE[n.data.side] || "#9c7a2e"}">${face(n.data.pid)}
        <div style="min-width:0"><div class="nm">${esc(p.name)}</div>
        <div class="yr">${esc(years)}${tag}</div></div></div>`;
    });
    g.select(".tog").style("display", n => n.data.more ? null : "none")
      .select("text").text(n => n.children ? "\u25C2" : "\u25B8");

    // The living's portraits come out of the encrypted store, so they can only be put in once the
    // family password has been entered.
    if (FAM() && FAM().shown)
      for (const el of art.querySelectorAll(".av.none[data-face]")) {
        const url = await FAM().photo(el.dataset.face);
        if (url) { const img = document.createElement("img"); img.className = "av"; img.src = url; el.replaceWith(img); }
      }

    if (!keepView) fit(nodes);
  }

  function fit(nodes) {
    const box = art.getBoundingClientRect();
    if (!box.width || !box.height || !nodes.length) return;
    const x0 = d3.min(nodes, n => n.x) - H, x1 = d3.max(nodes, n => n.x) + H;
    const y1 = d3.max(nodes, n => n.y) + W + 30, pad = 24;
    const k = Math.min(box.width < 700 ? 0.6 : 0.95,
                       (box.height - pad * 2) / (x1 - x0), (box.width - pad * 2) / y1);
    fitK = k; curK = k;
    svg.call(zoom.transform, d3.zoomIdentity.translate(pad, box.height / 2 - ((x0 + x1) / 2) * k).scale(k));
  }

  function shut(path) { for (const p of [...open]) if (p === path || p.startsWith(path + "/")) open.delete(p); }

  function d3Ready() {
    if (window.d3) return Promise.resolve();
    if (!loading) loading = FAM() && FAM().script
      ? FAM().script("https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js")
      : new Promise((ok, no) => { const s = document.createElement("script");
          s.src = "https://cdnjs.cloudflare.com/ajax/libs/d3/7.9.0/d3.min.js";
          s.onload = ok; s.onerror = no; document.head.appendChild(s); });
    return loading;
  }

  window.HMTreeLines = {
    get depth() { return depth; },
    // What the zoom pills in the chrome read and drive, so the Tree has the same control as the fan
    // instead of a zoom you could only discover by trying the wheel.
    get zoom() { return fitK ? curK / fitK : 1; },
    zoomBy(f) { if (svg && zoom) svg.transition().duration(180).call(zoom.scaleBy, f); },
    fitNow() { if (svg && zoom) render(false); },
    // The old page kept the view when it opened a generation, which put the new column off the
    // right of the window where you could not see what you had just asked for. It refits instead.
    deeper(by) { depth = Math.max(1, depth + by); openTo(depth); render(false); },

    // Called by the tree view when this mode is painted. `host` is .tx-art, already emptied.
    async draw(host, pid) {
      art = host;
      const fresh = pid !== root;
      root = pid;
      host.innerHTML = `<p class="tl-wait">Drawing the tree&hellip;</p>`;
      try { await d3Ready(); }
      catch (e) { host.innerHTML = `<p class="tl-wait">The tree needs d3, which would not load.</p>`; return; }
      if (root !== pid) return;                      // someone changed root while d3 was coming
      host.innerHTML = `<svg class="lines" aria-label="Family tree">
        <g class="tl-zoom"><g class="tl-links"></g><g class="tl-nodes"></g></g></svg>`;
      svg = d3.select(host).select("svg.lines");
      const gz = svg.select(".tl-zoom");
      // The ceiling was 2, which is barely a zoom at all: eighteen ticks of the wheel hit the stop
      // and the cards were still small. The fan goes to 48x the fitted view; this now goes to 12x,
      // which is enough to read a card and not so much that the lines become a maze.
      zoom = d3.zoom().scaleExtent([0.1, 12])
        .on("zoom", e => {
          gz.attr("transform", e.transform);
          curK = e.transform.k;
          const out = document.getElementById("tx-zoom-val");
          if (out) out.textContent = Math.round((curK / (fitK || 1)) * 100) + "%";
        })
        // Dragging this used to drop a fifth of its frames: every move rewrote the transform on a
        // group holding some 350 elements and the browser rasterised them all again, on the
        // processor. Promoting the group to its own layer for the length of the gesture lets the
        // graphics card slide the finished raster instead, and the hint is dropped again at the end
        // -- left on, it costs memory and keeps the picture from being re-rasterised sharp.
        .on("start.layer", () => gz.classed("moving", true))
        .on("end.layer", () => gz.classed("moving", false));
      svg.call(zoom).on("dblclick.zoom", null);

      // The toggle and the parent-set switch must not also open the person: the canvas listens for
      // any [data-pid] above them, so these stop the click where it happens.
      host.addEventListener("click", e => {
        const ps = e.target.closest(".ps");
        if (ps && ps.dataset.path && (P()[pidOf(ps.dataset.path)] || {}).psets) {
          e.stopPropagation();
          const path = ps.dataset.path;
          shut(path); choice.set(path, (choice.get(path) || 0) + 1); open.add(path);
          return render(true);
        }
        const t = e.target.closest(".tog");
        if (t) {
          e.stopPropagation();
          const n = d3.select(t.parentNode).datum();
          open.has(n.data.path) ? shut(n.data.path) : open.add(n.data.path);
          return render(true);
        }
      }, true);

      if (fresh || !open.size) { choice.clear(); openTo(depth); }
      await render(false);
    }
  };

  const pidOf = path => path.slice(path.lastIndexOf("/") + 1);
})();
