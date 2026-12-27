// One person's profile, as HTML pieces: shared by the map's profile panel (map.html) and the person page
// (person.html), so the two always say the same thing (redesign step 2, James, 2026-11-29). Moved here from map.html.
// Needs data.js (GRAPH, MILITARY, NOTABLE, ROUTES) and profiles.js (PROFILES); bios_index.js for the research bios.
// The page passes what differs between pages: how to link a person, how someone is related, whose line of descent.
const Profile = (() => {
  const esc = s => String(s == null ? "" : s)
    .replace(/"([^"\n]*)"/g, "\u201C$1\u201D")   // see the note in site.js: the Fell "
    .replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const MIL = () => (typeof MILITARY !== "undefined" ? MILITARY : {});
  const NB = () => (typeof NOTABLE !== "undefined" ? NOTABLE : { sex: {}, events: [] });
  const sexOf = pid => NB().sex[pid];

  // ---- dates
  const MONTHS = { Jan: "January", Feb: "February", Mar: "March", Apr: "April", Jun: "June", Jul: "July", Aug: "August",
                   Sep: "September", Sept: "September", Oct: "October", Nov: "November", Dec: "December" };
  const longDate = d => (d || "").replace(/\b(Jan|Feb|Mar|Apr|Jun|Jul|Aug|Sept?|Oct|Nov|Dec)\b\.?/g, m => MONTHS[m.replace(".", "")] || m);
  function when(d) {        // "on 1 May 1761", "about 1783", "in 1790", "in June 1848"
    d = longDate(d); if (!d) return "";
    if (/^(about|before|after|between)\b/i.test(d)) return d;
    return /^\d{1,2} /.test(d) ? "on " + d : "in " + d;
  }
  const years = pr => [pr.b[0] && pr.b[0].match(/\d{4}/), pr.d[0] && pr.d[0].match(/\d{4}/)].map(m => m ? m[0] : "");

  // ---- colour = year: the map's own function where there is one, else the same rank-based palette (needs d3)
  let ownColor = null;
  function yearColor(y) {
    if (typeof colorForYear === "function") return colorForYear(y);
    if (typeof Years !== "undefined") return Years.of(y);   // the shared scale (years.js), no d3 needed
    if (!ownColor) {
      const ys = ROUTES.map(d => d.mean_year).sort((a, b) => a - b), scale = d3.interpolateRgbBasis(['#0f8a7a', '#2050d6', '#8033d6', '#e0359e', '#f0453f', '#ff8c1a', '#e8c020']);
      const cache = new Map();
      ownColor = y => { const k = Math.round(y); if (!cache.has(k)) cache.set(k, scale(d3.bisectLeft(ys, k) / (ys.length - 1))); return cache.get(k); };
    }
    return ownColor(y);
  }

  // ---- the research bios (pipeline/project/write_bios_js.py): encrypted, one shard file per group of people,
  // loaded only once unlocked; open(blob) decrypts with the key this device unlocked with
  const shards = {};
  async function loadBio(pid, open) {
    if (!open || typeof BIOS_INDEX === "undefined" || !(pid in BIOS_INDEX)) return null;
    const k = BIOS_INDEX[pid];
    if (!shards[k]) shards[k] = new Promise(ok => {      // bios/NN.js: about 1/64 of them, encrypted
      const s = document.createElement("script"); s.src = "bios/" + String(k).padStart(2, "0") + ".js";
      s.onload = () => Promise.resolve(open((window.BIOS_SHARD || {})[k] || null)).then(d => ok(d || {})).catch(() => ok({}));
      s.onerror = () => ok({}); document.head.appendChild(s);
    });
    return (await shards[k])[pid] || null;
  }
  const hasBio = pid => typeof BIOS_INDEX !== "undefined" && pid in BIOS_INDEX;
  function bioHTML(b) {
    const S = b.s || [];
    const mark = n => { const s = S[n - 1]; if (!s) return ""; return /^https:\/\//.test(s[1])
      ? `<a href="${esc(s[1])}" target="_blank" rel="noopener" title="${esc(s[0])}">${n}</a>` : `<span title="${esc(s[0])}">${n}</span>`; };
    // a run of markers [2] [3] [4] becomes one superscript "2, 3, 4", each number its own link
    const para = t => `<p>${esc(t).replace(/(?:\s*\[\d+\])+/g, m => `<sup>${m.match(/\d+/g).map(n => mark(+n)).filter(Boolean).join(", ")}</sup>`)}</p>`;
    // a summary in bold, then the paragraphs; "## Heading" entries are short headings (bios.py)
    return (b.l ? para(b.l).replace("<p>", '<p class="lead">') : "") +
      b.p.map(t => t.startsWith("## ") ? `<h4>${esc(t.slice(3))}</h4>` : para(t)).join("") + (S.length ? `<details><summary>Sources (${S.length})</summary><ol>` + S.map(([t, u]) =>
      `<li>${/^https:\/\//.test(u) ? `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(t)}</a>` : esc(t)}</li>`).join("") + `</ol></details>` : "") +
      `<div class="pf-auto">From the family's research${b.w ? ", " + new Date(b.w + "T12:00").toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) : ""}. Shown with the family password.</div>`;
  }

  // ---- the summary for anyone without a written story, from the facts
  // `brief` leaves out everything the timeline beside it already says. Measured 2026-12-27, after James
  // asked why a profile reads so repetitively: of the 994 people whose birth this sentence narrated, all
  // 994 had it as a timeline row as well; so did all 912 deaths and all 326 lists of residences. With the
  // header line carrying the years and both places on top of that, Robert Baskett's birth was printed
  // three times on one screen. What the timeline cannot say is who someone's people were, so brief keeps
  // the parents, the marriage and the children and drops the rest. Without a timeline (227 people) the
  // summary is the only account there is, and it is written in full.
  function autoSummary(pid, pr, brief) {
    const g = GRAPH.people[pid] || {}, nick = (g.name || "").match(/"([^"]+)"/);
    const first = nick ? nick[1] : (g.name || "").replace(/^(Dr|Rev|Capt|Col)\.? /, "").split(" ")[0];   // "Jean", not Mary (James)
    const sex = sexOf(pid), He = sex === "F" ? "She" : sex === "M" ? "He" : first;
    const out = [];
    const par = (g.parents || []).map(id => (GRAPH.people[id] || {}).name).filter(n => n && n !== "Private");
    const kin = par.length ? `the ${sex === "F" ? "daughter" : sex === "M" ? "son" : "child"} of ${par.join(" and ")}` : "";
    if (brief) { if (kin) out.push(`${first} was ${kin}.`); }
    else if (pr.b[0] || pr.b[1]) out.push(`${first} was born ${[when(pr.b[0]), pr.b[1] ? "in " + pr.b[1] : ""].filter(Boolean).join(" ")}` +
      (kin ? `, ${kin}.` : "."));
    let kids = 0;
    for (const f of pr.f) {
      kids += f.k.length;
      if (f.sp && !f.sp.lv) out.push(`${He} married ${f.sp.n}${f.m && f.m[0] ? " " + when(f.m[0]) : ""}${f.m && f.m[1] ? " in " + f.m[1] : ""}.`);
    }
    if (kids) out.push(`The tree records ${kids} ${kids === 1 ? "child" : "children"}.`);
    const lived = [];
    for (const r of pr.t) if (r[2] === "lived" && r[3] && !lived.some(x => x[0] === r[3])) lived.push([r[3], r[1]]);
    if (lived.length > 1 && !brief) {
      const L = lived.slice(0, 5).map(([pl, y]) => `${pl} (${y})`);
      out.push(`The records place ${sex === "F" ? "her" : sex === "M" ? "him" : first} in ${L.length > 1 ? L.slice(0, -1).join(", ") + " and " + L[L.length - 1] : L[0]}${lived.length > 5 ? ", among other places" : ""}.`);
    }
    if (!brief) for (const e of (MIL()[pid] || [])) out.push(`${He} served in the ${e.war.replace(/, \d.*$/, "")}${e.unit ? " (" + e.unit.split(";")[0] + ")" : ""}.`);
    if (!brief && (pr.d[0] || pr.d[1])) out.push(`${He} died ${[when(pr.d[0]), pr.d[1] ? "in " + pr.d[1] : ""].filter(Boolean).join(" ")}` +
      (pr.bu ? ` and was buried at ${pr.bu}.` : "."));
    return out.join(" ");
  }

  // ---- the pieces. o.link(pid, name) -> HTML link to a person; o.inLine(pid) -> on the line being viewed;
  // o.chain -> [pid, ..., the person the relationships count from] or null
  function facts(pid, pr, o) {
    const F = [];
    if (pr.b[0] || pr.b[1]) F.push(["Born", [longDate(pr.b[0]), pr.b[1]].filter(Boolean).join("<br>")]);
    for (const f of pr.f) if (f.sp && !f.sp.lv) F.push(["Married", [f.m && longDate(f.m[0]), f.sp.i ? o.link(f.sp.i, f.sp.n) : esc(f.sp.n), f.m && f.m[1]].filter(Boolean).join(", ")]);
    if (pr.d[0] || pr.d[1]) F.push(["Died", [longDate(pr.d[0]), pr.d[1]].filter(Boolean).join("<br>")]);
    if (pr.bu) F.push(["Buried", esc(pr.bu)]);
    for (const e of (MIL()[pid] || [])) F.push(["Served", esc(e.war) + (e.unit ? "<br>" + esc(e.unit) : "")]);
    return F;
  }
  const factsHTML = F => F.length ? `<dl>${F.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>` : "";
  // the story: the hand-written one, else the research bio, else a summary from the facts; then the bio after a
  // hand-written story, and while locked a note that there is one. Returns a list of sections.
  function story(pid, pr, bio, unlocked) {
    const H = [];
    const bioSec = title => `<div class="pf-sec pf-bio"><div class="pf-eyebrow">${title}</div>${bioHTML(bio)}</div>`;
    if (bio && !pr.st) H.push(bioSec("Life story"));
    else if (pr.st) H.push(`<div class="pf-sec pf-story"><div class="pf-eyebrow">Life story</div><div class="pf-title">${esc(pr.st.title)}</div>` +
      pr.st.text.map(x => `<p>${esc(x)}</p>`).join("") + (pr.st.note ? `<div class="pf-note">${esc(pr.st.note)}</div>` : "") + `</div>`);
    else {
      // Beside a timeline the summary says only what the timeline cannot (see autoSummary). That can come
      // to nothing -- no parents, no spouse, no children on record -- and then there is no section at all,
      // rather than a heading over an empty line.
      const sum = autoSummary(pid, pr, !!(pr.t && pr.t.length));
      if (sum) H.push(`<div class="pf-sec pf-story"><div class="pf-eyebrow">In brief</div><p>${esc(sum)}</p><div class="pf-auto">Written from the tree's facts.</div></div>`);
    }
    if (bio && pr.st) H.push(bioSec("From the family's research"));
    if (!bio && !unlocked && hasBio(pid))
      H.push(`<div class="pf-note">A fuller life story from the family's research is shown with the family password (the lock at the top right).</div>`);
    return H;
  }
  // family stories (pipeline/profiles/anecdotes.py): attributed anecdotes, each with its source. Encrypted in
  // private_stories.js (James, 2026-11-29: shown only with the family password); its STORIES_INDEX says who has any.
  let storyFile = null, storyText = null;
  function loadStories(open) {
    if (!storyFile) storyFile = new Promise(ok => {
      const s = document.createElement("script"); s.src = "private_stories.js"; s.onload = ok; s.onerror = ok; document.head.appendChild(s);
    });
    if (!open) return storyFile.then(() => ({}));
    if (!storyText) storyText = storyFile.then(() => typeof PRIVATE_STORIES === "undefined" ? null : open(PRIVATE_STORIES)).then(d => d || {}).catch(() => ({}));
    return storyText;
  }
  const hasStories = pid => typeof STORIES_INDEX !== "undefined" && STORIES_INDEX.includes(pid);
  function anecdotes(pid, stories, unlocked) {
    const an = (stories || {})[pid];
    if (!an || !an.length) return !unlocked && hasStories(pid) ?
      `<div class="pf-note">Family stories about ${esc(((GRAPH.people[pid] || {}).name || "").split(" ")[0] || "them")} are shown with the family password (the lock at the top right).</div>` : "";
    return `<div class="pf-sec pf-anec"><div class="pf-eyebrow">Family stories</div>` +
      an.map(a => `<p>${esc(a.text)}<span class="pf-src">${/^https:\/\//.test(a.url || "") ?
        `<a href="${esc(a.url)}" target="_blank" rel="noopener">${esc(a.source)}</a>` : esc(a.source)}</span></p>`).join("") + `</div>`;
  }
  // (research notes were shown here until 2026-12-27, when James dropped them from the site entirely:
  // they are the tree's working thoughts, and the research bios carry what is actually evidenced)
  const KIND = { born: "Born", lived: "Lived in", married: "Married", died: "Died", buried: "Buried", military: "Military record" };
  const timeline = pr => !pr.t.length ? "" : `<div class="pf-sec"><div class="pf-eyebrow">Timeline</div><ul class="pf-tl">` + pr.t.map(r => {
    const [y, d, k, pl, note, url] = r, label = KIND[k] || k;
    const full = d && d !== String(y) ? longDate(d) : "";
    return `<li><span class="y">${esc(y ? (/^about/.test(d || "") ? "c. " : "") + y : "")}</span><span class="dot" style="background:${y ? yearColor(y) : "#bbb"}"></span>` +
      `<span>${k === "lived" ? esc(pl) + (full ? `<span class="where">${esc(full)}</span>` : "")
        : `<b>${esc(label)}</b>${pl || full ? `<span class="where">${esc([full, pl].filter(Boolean).join(" · "))}</span>` : ""}`}` +
      (note ? `<span class="where">${esc(note)}</span>` : "") + (url ? `<a href="${esc(url)}" target="_blank" rel="noopener">record</a>` : "") + `</span></li>`;
  }).join("") + `</ul></div>`;
  // the battles he was at, pictured where media.js has one (the same pictures the map's battle popups use)
  function battlePics(e) {
    const M = MEDIA_(); if (!M || !M.b) return "";
    const seen = new Set(), out = [];
    for (const s of e.stops) {
      if (!s.b || seen.has(s.b) || !M.b[s.b]) continue;
      seen.add(s.b); out.push(figure(M.b[s.b], esc(s.b) + (s.bd ? `, ${esc(s.bd)}` : "") + "."));
      if (out.length === 2) break;
    }
    return out.length ? `<div class="pf-places">${out.join("")}</div>` : "";
  }
  const service = pid => (MIL()[pid] || []).map(e => `<div class="pf-sec"><div class="pf-eyebrow">Military service</div><b>${esc(e.war)}</b> &middot; ${esc(e.unit)}` +
    `<p style="margin:4px 0">${esc(e.summary)}</p>` + (e.stops.length ? `<span class="sub">${e.stops.map(s => (s.b ? "⚔ " : "") + esc(s.l)).join(" → ")}</span>` : "") +
    `<span class="sub">${e.sources.map(esc).join("; ")}</span>` + battlePics(e) + `</div>`).join("");
  // the picture that belongs to one notable event: the ship for an arrival, else the event's own
  function mediaForEvent(e) {
    const M = MEDIA_(); if (!M) return null;
    if (e.k === "arrival") return (e.sh && M.s && M.s[e.sh]) || null;
    return (M.e && M.e.find(x => x.y === e.y && e.t.includes(x.x))) || null;
  }
  function events(pid) {
    const evs = NB().events.filter(e => e.p.includes(pid));
    if (!evs.length) return "";
    const pics = [];
    return `<div class="pf-sec"><div class="pf-eyebrow">Moments in history</div>` + evs.map(e => {
      const m = mediaForEvent(e);
      if (m && !pics.includes(m)) pics.push(m);
      return `<p style="margin:0 0 6px"><b>${esc(e.d)}</b> &middot; ${esc(e.t)}<span class="sub">${esc(e.l)}${e.sh ? " &middot; ship: " + esc(e.sh) : ""}</span></p>`;
    }).join("") + (pics.length ? `<div class="pf-places">${pics.slice(0, 2).map(m => figure(m)).join("")}</div>` : "") + `</div>`;
  }
  function family(pid, pr, o) {
    const g = GRAPH.people[pid] || {}, F = [];
    const parents = (g.parents || []).filter(id => GRAPH.people[id]);
    if (parents.length) F.push(`<div class="pf-eyebrow">Parents</div>` + parents.map(id => `<div>${o.link(id, GRAPH.people[id].name)}</div>`).join(""));
    const kidRow = c => c.lv && !c.n ? `<li>Private</li>` :
      `<li>${c.i ? o.link(c.i, c.n) : `<span class="pf-nm" data-y="${esc(c.y || "")}">${esc(c.n)}</span>`}${c.r ? ` <span class="rel">(${esc(c.r === "step" ? "stepchild" : c.r)})</span>` : ""}` +
      `${c.i && o.inLine(c.i) ? '<span class="pf-tag">line</span>' : ""}` +
      `<span class="sub">${[c.y, c.bp && "b. " + c.bp, c.dp && "d. " + c.dp].filter(Boolean).map(esc).join(" · ")}</span></li>`;
    for (const f of pr.f) {
      const sp = f.sp ? (f.sp.lv ? "Private" : f.sp.i ? o.link(f.sp.i, f.sp.n) : esc(f.sp.n)) : "unknown";
      F.push(`<div class="pf-fam">${f.sp ? "Children with " + sp : "Children"}${f.sp && f.sp.y && !f.sp.lv ? ` (${esc(f.sp.y)})` : ""}</div>` +
        (f.k.length ? `<ul class="pf-kids">` + f.k.map(kidRow).join("") + `</ul>` : `<span class="sub">no children recorded</span>`));
    }
    if (pr.sb && pr.sb.length) F.push(`<div class="pf-eyebrow" style="margin-top:10px">Siblings</div><ul class="pf-kids">` + pr.sb.map(kidRow).join("") + `</ul>`);
    if (o.chain) F.push(`<div class="pf-eyebrow" style="margin-top:10px">Line of descent</div><div class="pf-descent">` +
      o.chain.map(id => o.link(id, GRAPH.people[id].name)).join('<span class="arr">→</span>') + `</div>`);
    return F.length ? `<div class="pf-sec">${F.join("")}</div>` : "";
  }
  // ---- historical pictures (media.js, from pipeline/media/build_media.py; James, 2026-12-12)
  const MEDIA_ = () => (typeof MEDIA !== "undefined" ? MEDIA : null);
  // one picture with its credit: title, maker, when, the holder's page, the licence (linked for CC)
  function figure(m, caption) {
    if (!m) return "";
    const when = m.l ? `Artist's impression, ${esc(m.l)}` : m.d ? `photographed ${esc(m.m)}` : esc(m.m);
    const lic = m.x ? `${esc(m.r)}; shown from their site` : m.ru ? `<a href="${esc(m.ru)}" target="_blank" rel="noopener">${esc(m.r)}</a>` : esc(m.r);
    const by = m.a && m.a !== m.c ? ` Photo: ${esc(m.a)}.` : "";
    return `<figure class="pop-fig"><img src="${esc(m.f)}" width="${m.w}" height="${m.h}" alt="${esc(m.t)}" loading="lazy"` +
      (m.x ? ` referrerpolicy="no-referrer-when-downgrade" onerror="this.parentNode.classList.add('nofig')"` : "") + `>` +
      `<figcaption>${caption ? `<b>${caption}</b> ` : ""}${esc(m.t)}. ${esc(m.c)}, ${when}.${by} ` +
      `<a href="${esc(m.u)}" target="_blank" rel="noopener">${esc(m.i)}</a>, ${lic}.</figcaption></figure>`;
  }
  const placeMedia = label => { const M = MEDIA_(); return M && M.p && M.p[label] ? M.p[label].m : []; };
  // their own words (media.js MEDIA.q, from pipeline/media/quotes.py): set large, with the source under it
  function quotes(pid) {
    const M = MEDIA_(), qs = (M && M.q && M.q[pid]) || [];
    return qs.map(q => `<figure class="pf-quote"><blockquote>“${esc(q.t)}”</blockquote><figcaption>` +
      `${q.k === "about" && q.w ? esc(q.w) + ", " : ""}${esc(q.c)}. <span class="src">${q.u ? `<a href="${esc(q.u)}" target="_blank" rel="noopener">${esc(q.s)}</a>` : esc(q.s)}</span>` +
      `</figcaption></figure>`).join("");
  }
  // their own documents (MEDIA.r, from pipeline/media/documents.py): pages of NARA's files, full size on a click
  function documents(pid) {
    const M = MEDIA_(), ds = (M && M.r && M.r[pid]) || [];
    if (!ds.length) return "";
    return `<div class="pf-sec"><div class="pf-eyebrow">Their own documents</div><div class="pf-docs">` + ds.map(d =>
      `<figure class="pop-fig pf-doc"><a href="${esc(d.f)}" target="_blank" rel="noopener"><img src="${esc(d.f)}" width="${d.w}" height="${d.h}" alt="${esc(d.t)}" loading="lazy"></a>` +
      `<figcaption><b>${esc(d.t.charAt(0).toUpperCase() + d.t.slice(1))}</b>${/\b1[5-9]\d\d\b/.test(d.t) ? "" : ` (${esc(d.m)})`}. <a href="${esc(d.u)}" target="_blank" rel="noopener">National Archives</a>, ${esc(d.c)}. Public domain.</figcaption></figure>`
    ).join("") + `</div></div>`;
  }
  // "the world when they were born" (MEDIA.n, from pipeline/media/find_newspapers.py): a front page from that week
  function newspaper(pid) {
    const M = MEDIA_(), n = M && M.n && M.n[pid];
    if (!n) return "";
    const g = (typeof GRAPH !== "undefined" && GRAPH.people[pid]) || {}, first = (g.name || "").split(" ")[0] || "they";
    const d = new Date(n.date + "T12:00:00"), day = d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const when = n.how === "month" ? `the month ${esc(first)} was born` : `the week ${esc(first)} was born`;
    const note = n.how === "week-elsewhere" ? ` No newspaper from their state survives for that week in the Library of Congress's collection; this one is from ${esc(n.st)}.` : "";
    return `<div class="pf-sec"><div class="pf-eyebrow">The world when they were born</div>` +
      `<figure class="pop-fig pf-news"><a href="${esc(n.u)}" target="_blank" rel="noopener" title="Open the whole page at the Library of Congress"><img src="${esc(n.img)}" alt="Front page of ${esc(n.t)}" loading="lazy" onerror="this.closest('figure').classList.add('nofig')"></a>` +
      `<figcaption>From ${when}: the front page of <b>${esc(n.t.replace(/,\s*[A-Z][a-z]+ \d+, \d{4}$/, ""))}</b>, ${day}.${note} ` +
      `<a href="${esc(n.u)}" target="_blank" rel="noopener">Library of Congress, Chronicling America</a>, public domain.</figcaption></figure></div>`;
  }
  // every place someone lived, in order, with their years there; a picture where media.js has one at that spot
  // (by name, else within ~8 km, the way map dots group places: Evansville finds Vanderburgh County's view)
  // the year a picture was made (its "later" year for artwork made after the fact, else its date text)
  const mediaYear = m => { const g = String(m && (m.l || m.m) || "").match(/1[5-9]\d\d|20\d\d/); return g ? +g[0] : 0; };
  // of several pictures of one place, the one nearest the years this person was there: inside their own
  // years counts as a tie, so a man who left in 1856 gets the 1850s view, not the 1910 postcard
  function nearestInYears(ms, lo, hi) {
    if (!ms || !ms.length) return null;
    if (!lo) return ms[0];
    const span = hi || lo;
    let best = ms[0], bs = Infinity;
    for (const m of ms) {
      const y = mediaYear(m);
      const d = !y ? 400 : y < lo ? lo - y : y > span ? y - span : 0;
      if (d < bs) { bs = d; best = m; }
    }
    return best;
  }
  function pictureAt(label, xy, lo, hi, used) {
    const free = ms => (used ? (ms || []).filter(m => !used.has(m.f)) : ms || []);
    const own = free(placeMedia(label)); if (own.length) return nearestInYears(own, lo, hi);
    const M = MEDIA_(); if (!M || !M.p || !xy) return null;
    let best = null, bd = 0.08;
    for (const q of Object.values(M.p)) {
      const d = Math.max(Math.abs(q.x - xy[0]), Math.abs(q.y - xy[1]));
      if (d >= bd) continue;
      const m = nearestInYears(free(q.m), lo, hi);          // never the same picture twice on one page
      if (m) { bd = d; best = m; }
    }
    return best;
  }
  function places(pid, pr) {
    const legs = (typeof PERSON_LEGS !== "undefined" && PERSON_LEGS[pid]) || [], P = new Map();
    const add = (pl, y, xy) => { if (!pl || /^[A-Za-z ]+$/.test(pl)) return;          // skip bare states and countries
      const e = P.get(pl) || { ys: [], xy: null }; if (+y) e.ys.push(+y); if (xy && !e.xy) e.xy = xy; P.set(pl, e); };
    const g = (typeof GRAPH !== "undefined" && GRAPH.people[pid]) || {};
    if (g.bplace) add(g.bplace, g.by, g.bx != null ? [g.bx, g.by_y] : null);
    legs.forEach(l => { add(l.from, l.year, [l.x1, l.y1]); add(l.to, l.year, [l.x2, l.y2]); });
    ((pr && pr.t) || []).forEach(r => {                  // the timeline: [year, date, kind, place, ...]; "1820–1860" spans
      if (!r[3] || r[2] === "buried") return;
      if (!P.has(r[3]) && (r[3].length > 40 || /\bvia\b|\bthe\b|\band\b/i.test(r[3]))) return;   // a voyage note, not a place
      add(r[3], r[0]); const span = String(r[1] || "").match(/^(\d{4})\D+(\d{4})$/); if (span) add(r[3], span[2]); });
    if (!P.size) return "";
    const used = new Set();
    const rows = [...P.entries()].map(([pl, e]) => {
      const lo = e.ys.length ? Math.min(...e.ys) : 0, hi = e.ys.length ? Math.max(...e.ys) : 0;
      return { pl, lo, hi, span: lo ? (lo === hi ? `${lo}` : `${lo}–${hi}`) : "" };
    }).sort((a, b) => (a.lo || 9999) - (b.lo || 9999));
    rows.forEach(r => { r.m = pictureAt(r.pl, (P.get(r.pl) || {}).xy, r.lo, r.hi, used); if (r.m) used.add(r.m.f); });
    const pics = rows.filter(r => r.m), rest = rows.filter(r => !r.m);
    return `<div class="pf-sec"><div class="pf-eyebrow">Places they knew</div>` +
      (pics.length ? `<div class="pf-places">${pics.map(r => figure(r.m, esc(r.pl) + (r.span ? ` (${r.span})` : "") + ".")).join("")}</div>` : "") +
      (rest.length ? `<p class="pf-placelist">${pics.length ? "Also: " : ""}${rest.map(r => esc(r.pl) + (r.span ? ` <span class="sub-in">${r.span}</span>` : "")).join(" · ")}</p>` : "") +
      `</div>`;
  }

  const records = pr => pr.r.length ? `<div class="pf-sec"><details><summary>${pr.r.length} record${pr.r.length === 1 ? "" : "s"} attached in the tree</summary><ul class="pf-recs">` +
    pr.r.map(i => `<li>${esc(PROFILES.sources[i])}</li>`).join("") + `</ul></details></div>` : "";

  // pid -> ... -> root, through root's ancestors (gen: Map of generations above root)
  function descent(pid, root, gen) {
    if (gen.get(pid) == null) return null;
    if (!descent.kids) {
      descent.kids = new Map();
      for (const [id, q] of Object.entries(GRAPH.people)) for (const par of q.parents || [])
        (descent.kids.get(par) || descent.kids.set(par, []).get(par)).push(id);
    }
    const chain = [pid]; let cur = pid;
    while (cur !== root) {
      const g = gen.get(cur), next = (descent.kids.get(cur) || []).find(c => gen.get(c) === g - 1);
      if (!next) return null;
      chain.push(cur = next);
    }
    return chain;
  }
  descent.reset = () => { descent.kids = null; };

  return { esc, longDate, when, years, yearColor, loadBio, hasBio, bioHTML, autoSummary, facts, factsHTML, story, loadStories, anecdotes,
           timeline, service, events, family, records, descent, sexOf, figure, placeMedia, places, quotes, documents, newspaper };
})();
