// The canvas shell (James, 2026-12-22): one document, one surface, chrome that never moves.
//
// Read canvas.css's header first -- it states the four rules this file exists to keep. The short
// version: #chrome is painted once and only ever changes state; views are stacked in #canvas and
// hidden rather than destroyed, so the map keeps its WebGL context for the whole visit; and the
// person sheet and the picture lightbox are overlays grown out of whatever was clicked, not pages.
//
// A view registers itself on window.HMV:
//   HMV.people = {
//     label: "People",            the tab's text
//     scrolls: true,              the view scrolls (the map and the fan do not)
//     build(el)                   called once, the first time the view is opened
//     show(el, arg)               called every time it is opened; arg comes from the URL or the caller
//     hide(el)                    optional; called when another view takes over
//     modes()  -> [[key,label]]   optional segmented control, top centre
//     opts()   -> [{label,html,on}] optional filter pills, bottom right
//     title(arg) -> string        optional document title
//   }
// Views are loaded lazily from views/<name>.js with views/<name>.css beside them.

const Canvas = (() => {
  // Four things, and no more (James, 2026-12-23). The Timeline came out: it listed sixteen hundred
// dated moments, which is a quantity, not a story, and everything in it is better met on the map
// or on the person it belongs to. views/timeline.* went with it; git has them if they are wanted.
const TABS = ["story", "people", "tree", "map"];
  const el = {};
  let cur = null, built = Object.create(null), loading = Object.create(null);

  // site.js and viewer.js both declare their object with `const` at the top level of a classic
  // script. That creates a global BINDING but not a property of window, so `window.Viewer` and
  // `window.Family` are undefined while the bare names work. Every `window.X && ...` guard in this
  // file was therefore taking its fallback, silently and always: the "Viewing as" button opened
  // nothing, the portrait never redrew when the viewer changed, and the whole canvas counted from
  // the root person whoever you said you were (James, 2026-12-23). Third time this has bitten.
  const VW = () => (typeof Viewer === "undefined" ? null : Viewer);
  const FAM = () => (typeof Family === "undefined" ? null : Family);

  // ---- loading a view ----------------------------------------------------
  const once = (key, make) => loading[key] || (loading[key] = new Promise(done => {
    const n = make(); n.onload = n.onerror = () => done(); document.head.appendChild(n);
  }));
  const needCss = href => document.querySelector(`link[href="${href}"]`) ? Promise.resolve()
    : once("css:" + href, () => Object.assign(document.createElement("link"), { rel: "stylesheet", href }));
  const needJs = src => once("js:" + src, () => Object.assign(document.createElement("script"), { src }));

  async function load(name) {
    if (window.HMV && HMV[name]) { await needCss(`views/${name}.css`); return HMV[name]; }
    await Promise.all([needJs(`views/${name}.js`), needCss(`views/${name}.css`)]);
    return (window.HMV || {})[name] || pending(name);
  }

  // A view that has not been written yet still has a tab, so it gets a plain card rather than a dead
  // click and a console error. The tabs go in as the views land; this is what stands in meanwhile.
  const pending = name => ({
    label: LABELS[name] || name, scrolls: true,
    build(el) { el.innerHTML = `<div class="inner"><p class="hm-soon">${LABELS[name] || name} is not on the canvas yet.
      It is still its own page: <a href="${name === "map" ? "map.html" : name + ".html"}">open it</a>.</p></div>`; },
    show() {}
  });

  // ---- the chrome, painted once -----------------------------------------
  function paintChrome() {
    el.chrome = document.getElementById("chrome");
    el.tabs = document.getElementById("tabs");
    el.modes = document.getElementById("modes");
    el.opts = document.getElementById("opts");
    el.who = document.getElementById("whoami");

    el.tabs.innerHTML = TABS.map(n =>
      `<button type="button" role="tab" data-v="${n}" aria-selected="false">${LABELS[n]}</button>`).join("");
    el.tabs.addEventListener("click", e => {
      const b = e.target.closest("button[data-v]");
      if (b) go(b.dataset.v);
    });

    el.modes.addEventListener("click", e => {
      const b = e.target.closest("button[data-m]");
      if (!b || !cur || !cur.v.setMode) return;
      cur.v.setMode(b.dataset.m);
      drawModes();
    });

    // the portrait is the "Viewing as" person; clicking it opens the chooser
    // Opened on the next tick on purpose. Viewer closes itself on any document click outside its
    // own slot, and that listener runs later in the same click than this one does -- so opening it
    // here directly opened and shut the picker on one press.
    el.who.addEventListener("click", () => {
      if (VW()) setTimeout(() => VW().open(), 0);
    });
  }
  const LABELS = { story: "Story", people: "People", tree: "Tree", map: "Map" };

  function drawModes() {
    const ms = cur && cur.v.modes ? cur.v.modes() : null;
    el.modes.innerHTML = !ms ? "" : ms.map(([k, label]) =>
      `<button type="button" data-m="${k}" aria-selected="${cur.v.mode === k}">${label}</button>`).join("");
  }
  function drawOpts() {
    const os = cur && cur.v.opts ? cur.v.opts() : null;
    el.opts.innerHTML = !os ? "" : os.map(o => `<span class="opt" data-o="${o.key}">${o.html}</span>`).join("");
  }
  // a view asks for its own pills to be redrawn when its state changes
  function refreshChrome() { drawModes(); drawOpts(); }

  const firstName = (pid, full) =>
    (FAM() && FAM().firstName && FAM().firstName(pid)) || String(full || "").split(/\s+/)[0] || "";

  // the portrait and the name: whoever the site is counting from
  function drawWho() {
    const pid = VW() && VW().mapId ? VW().mapId() : (typeof GRAPH !== "undefined" && GRAPH.james_id);
    const g = (typeof GRAPH !== "undefined" && GRAPH.people[pid]) || {};
    const named = g.name && g.name !== "Private";
    // Someone who says "this is me" is almost always living, and the living are Private until the
    // family password is entered -- so the button went on reading "choose a person" after they had
    // chosen, which looks exactly like a button that does nothing (James, 2026-12-23). The viewer's
    // own words for itself say who it is without naming anybody: "a child of Albert Carl Hitchcock".
    const set = VW() && VW().isSet && VW().isSet();
    const said = set && VW().label ? VW().label() : "";
    el.who.title = (named ? `Viewing as ${g.name}`
                   : said ? `Viewing as ${said}` : "Choose who the site counts from") + " — tap to change";
    el.who.setAttribute("aria-label", el.who.title);
    const ph = typeof PROFILES !== "undefined" && PROFILES.people[pid] && PROFILES.people[pid].ph;
    // No portrait: initials for someone we may name, and a plain figure for the living, who we may not.
    const face = ph ? `<img src="${esc(window.HMthumb ? HMthumb(pid, ph[0]) : ph[0])}" alt="" style="${window.HMface ? HMface(pid) : ""}">`
      : named ? `<span class="ini">${esc(initials(g.name, g.surname))}</span>`
      : `<span class="ini fig" aria-hidden="true">&#9737;</span>`;
    // The words matter as much as the face: without them this is a disc, and the one thing it does --
    // decide who every relationship on the site is counted from -- is invisible (James, 2026-12-22).
    el.who.innerHTML = `<span class="face">${face}</span><span class="wt"><i>Viewing as</i>`
      + `<b>${named ? esc(firstName(pid, g.name)) : set ? "You" : "choose a person"}</b></span>`;
  }

  // Initials are the given name and the SURNAME. Taking the first two capitals instead looks the
  // same on most names and is wrong on any name carrying a nickname: a first name, a quoted
  // Hitchcock came out as MM rather than MH (James, 2026-12-22).
  function initials(name, surname) {
    const caps = String(name || "").replace(/["\u201C\u201D'\u2018\u2019]/g, "").match(/\b[A-Z]/g) || [];
    if (!caps.length) return "?";
    const sur = surname ? (String(surname).match(/[A-Z]/) || [])[0]
                        : (caps.length > 1 ? caps[caps.length - 1] : "");
    return caps[0] + (sur || "");          // Henry Hitchcock is HH; a one-word name is one letter
  }

  // ---- switching views ---------------------------------------------------
  let seq = 0;
  async function go(name, arg, opts = {}) {
    const mine = ++seq;
    const v = await load(name);
    if (!v) { console.error("no view", name); return; }
    if (mine !== seq) return;
    if (v.prepare) await v.prepare(arg);
    if (mine !== seq) return;

    let host = document.getElementById("v-" + name);
    if (!host) {
      host = document.createElement("div");
      host.id = "v-" + name;
      host.className = "view" + (v.scrolls ? " scrolls" : "");
      document.getElementById("canvas").appendChild(host);
    }
    if (!built[name]) { built[name] = true; v.build(host); }

    const swap = () => {
      if (cur && cur.name !== name) {
        // hidden, never destroyed -- this is what keeps the map's WebGL context and tiles for the visit
        cur.host.classList.remove("on");
        if (cur.v.hide) try { cur.v.hide(cur.host); } catch (e) { console.error(e); }
      }
      host.classList.add("on");
      cur = { name, v, host };
      el.tabs.querySelectorAll("button").forEach(b => b.setAttribute("aria-selected", String(b.dataset.v === name)));
      try { v.show(host, arg); } catch (e) { console.error(e); }
      refreshChrome();
      document.title = v.title ? v.title(arg) : v.label + " · Hitchcock Family History";
    };

    if (document.startViewTransition && !reduced() && cur && cur.name !== name) {
      // which way along the tab bar, so the content travels the way you did
      const oi = TABS.indexOf(cur.name), ni = TABS.indexOf(name);
      document.documentElement.dataset.nav = (oi >= 0 && ni >= 0 && ni < oi) ? "back" : "fwd";
      const t = document.startViewTransition(swap);
      for (const p of ["ready", "finished", "updateCallbackDone"]) if (t[p]) t[p].catch(() => {});
      await t.updateCallbackDone.catch(() => {});
    } else swap();

    if (mine !== seq) return;
    if (!opts.quiet) url(name, arg);
  }

  // ---- addresses ---------------------------------------------------------
  // Every view is reachable by a real URL and the back button works, but no
  // navigation ever happens: the shell owns the address bar.
  //
  // A person has two addresses. #/person/<id> always works. /p/<digits> is a real page
  // (write_share_pages.py) carrying their name, so a link copied from the address bar previews as them
  // (James, 2026-12-28); it is what the address bar shows for anyone who has such a page. The living have
  // none, and a copy opened from disk has no server to find it.
  const HOME = new URL("./", document.baseURI);
  function personUrl(pid) {
    const n = /^@I(\d+)@$/.exec(pid);
    const has = n && /^http/.test(location.protocol) && typeof PROFILES !== "undefined" && PROFILES.people[pid] && !(FAM() && FAM().isLiving(pid));
    return has ? HOME.pathname + "p/" + n[1] : HOME.pathname + "#/person/" + encodeURIComponent(pid);
  }
  function personHere() {                       // who the address names, in either form
    const n = location.pathname.indexOf(HOME.pathname + "p/") === 0 && /^(\d+)(?:\.html)?$/.exec(location.pathname.slice(HOME.pathname.length + 2));
    if (n && !location.hash) return "@I" + n[1] + "@";
    const m = /^#\/person\/(.+)$/.exec(location.hash || "");
    return m ? decodeURIComponent(m[1]) : null;
  }
  function url(name, arg) {
    const u = "#/" + name + (arg ? "/" + encodeURIComponent(arg) : "");
    if (location.hash !== u) history.pushState({ v: name, a: arg || null }, "", u);
  }
  function fromHash() {
    const p = personHere();
    if (p) return { name: "person", arg: p };
    const m = /^#\/([a-z]+)(?:\/(.*))?$/.exec(location.hash || "");
    if (!m) return null;
    return { name: TABS.includes(m[1]) || m[1] === "person" ? m[1] : null, arg: m[2] ? decodeURIComponent(m[2]) : null };
  }

  // ---- the person sheet --------------------------------------------------
  // Grown out of whatever was clicked: that element wears the shared name for
  // the length of the transition and gives it back afterwards.
  let sheetOpen = null;
  // Widened or not (James, 2026-12-27). Remembered, because someone who widens the panel to read one
  // life wants the next one the same way; the scrim stays, so a click outside still shuts it.
  const WIDEKEY = "hm-sheet-wide";
  let sheetWide = false;
  try { sheetWide = localStorage.getItem(WIDEKEY) === "1"; } catch (e) {}
  function setWide(on) {
    sheetWide = !!on;
    const sheet = document.getElementById("sheet");
    if (!sheet) return;
    sheet.classList.toggle("wide", sheetWide);
    const b = sheet.querySelector(".wide");
    if (b) {
      b.setAttribute("aria-pressed", sheetWide ? "true" : "false");
      const t = sheetWide ? "Back to the side panel" : "Widen to the full window";
      b.setAttribute("aria-label", t); b.title = t;
    }
    try { localStorage.setItem(WIDEKEY, sheetWide ? "1" : "0"); } catch (e) {}
  }
  let sheetPushed = false;      // did WE put this person in the history, or did the visitor arrive on them?
  let pseq = 0;
  async function person(pid, from) {
    if (!pid) return;
    const mine = ++pseq;
    // The sheet is assembled before it is shown, never after: the hand-written story, the notes behind
    // the password and the portrait all have to be in the markup that grows out of the thing you clicked,
    // or what the eye follows is an empty card that fills in afterwards.
    let html = "";
    try { html = window.HMperson ? await HMperson(pid) : ""; }
    catch (e) { console.error(e); html = '<p class="ps-quiet">That page would not open.</p>'; }
    if (mine !== pseq) return;
    // No shared-element morph here any more. The sheet is a panel down the right-hand side now and
    // it slides in, which is what the reference does (see the measurements beside #sheet in
    // canvas.css); growing it out of the thing you clicked fought that, because the two want the
    // panel to arrive from two different places at once. grow() still carries the lightbox, where
    // a thumbnail opening into the picture is the whole point.
    document.querySelector("#sheet .pad").innerHTML = html;
    document.querySelector("#sheet .card").scrollTop = 0;
    document.getElementById("sheet").classList.add("on");
    sheetOpen = pid;
    sheetPushed = personHere() !== pid;
    if (sheetPushed) history.pushState({ p: pid }, "", personUrl(pid));
    else history.replaceState(history.state, "", personUrl(pid));      // came in on the long form
    document.title = personTitle(pid);
  }
  function personTitle(pid) {
    const g = (typeof GRAPH !== "undefined" && GRAPH.people[pid]) || {};
    return (g.name && g.name !== "Private" ? g.name : "Private") + " · Hitchcock Family History";
  }
  function shutSheet(back = true) {
    if (!sheetOpen) return;
    sheetOpen = null;
    document.getElementById("sheet").classList.remove("on");
    if (!back || !personHere()) return;
    // Going back is right when we are the ones who pushed the person on. Someone who followed a
    // link straight to #/person/<id> has nothing of ours behind them, and history.back() would take
    // them off the site altogether -- so they get set down on the view the panel was over.
    if (sheetPushed) { sheetPushed = false; history.back(); }
    else history.replaceState(null, "", "#/" + (cur ? cur.name : "story"));
  }

  // ---- the first visit ---------------------------------------------------
  // The site counts everything from the root person until you say who you are, and the only thing
  // ever said so was a small bubble in the corner reading "choose a person", which nobody reads.
  // So a plain arrival at the front door is asked once, and never again on that device.
  //
  // The two questions are chained in the order reality imposes, not the order they look best in:
  // almost everyone who visits is living, and the living are published as "Private", so you CANNOT
  // find yourself until the family password is in. The password therefore comes first on the card
  // and the picker opens by itself the moment it is accepted -- but it is not a gate, because the
  // site is public and most of what is here is public too.
  // Set while the welcome card is running the chooser itself, so the unlock rule in start() does
  // not ALSO open the picker in the header -- two choosers for one question (James, 2026-12-23).
  let cardAsksWho = false;
  const WKEY = "hm-welcomed";
  const seal = () => { try { localStorage.setItem(WKEY, "1"); } catch (e) {} };

  function maybeWelcome() {
    try { if (localStorage.getItem(WKEY)) return; } catch (e) { return; }
    // Someone who followed a link to a person, to a life on the map or to a century came for that
    // thing. Asking them who they are first would be answering a question they did not ask, so they
    // are left alone -- and not sealed either, so the front door still asks them another day.
    const h = location.hash;
    if (h && h !== "#/" && h !== "#/story") return;
    if (VW() && VW().isSet && VW().isSet()) return seal();      // they have already told us
    welcome();
  }

  function welcome() {
    const fam = FAM(), locked = fam && fam.hasPrivate && !fam.shown;
    const el = document.createElement("div");
    el.id = "welcome";
    // One question and one way out. The first version offered the password AND a "Find yourself"
    // button beside it, which read as two competing choices when they are really one road: almost
    // everyone here is living, the living are published as "Private", so the password is how you
    // find yourself at all. It leads, and the picker follows from it (James, 2026-12-23).
    el.innerHTML = `<div class="wc-card" role="dialog" aria-modal="true" aria-labelledby="wc-h">
        <p class="wc-eyebrow">Welcome</p>
        <h2 id="wc-h">Who are you?</h2>
        <p class="wc-lede">Say who you are and the site counts from you: the tree roots at you, the
          map opens on your own ancestors, and every relationship is reckoned from where you stand.
          Say nothing and it all counts from the youngest of us.</p>
        <div class="wc-step">
          ${locked ? `<p class="wc-note">Living relatives are published as &ldquo;Private&rdquo;, so
            the family password comes first: it shows their names, portraits and the family stories
            on this device, and you will need it to find yourself among them.</p>
          <form class="wc-pw"><span class="wc-field">
            <input type="password" autocomplete="current-password"
              aria-label="Family password" placeholder="Family password">
            <button type="button" class="wc-eye" aria-pressed="false"
              aria-label="Show the password as text">reveal</button></span>
            <button type="submit">Show living family</button></form>`
          : `<p class="wc-note">Living family are already shown on this device.</p>
             <button type="button" class="wc-go">Choose yourself</button>`}
          <p class="wc-msg" role="status"></p></div>
        <div class="wc-acts"><button type="button" class="wc-skip">Just looking</button></div>
      </div>`;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("on"));
    const input = el.querySelector(".wc-pw input");
    if (input) setTimeout(() => { try { input.focus(); } catch (e) {} }, 420);

    let home = null, listening = false, gone = false;
    const restore = () => {
      const slot = document.getElementById("viewer-slot");
      if (home && slot) home.appendChild(slot);          // back to the header, still the same node
      home = null; cardAsksWho = false;
    };
    const shut = (then) => {
      if (gone) return;
      gone = true;
      restore();
      seal();
      el.classList.remove("on");
      setTimeout(() => { el.remove(); if (then) then(); }, 220);
      document.removeEventListener("keydown", esckey);
    };
    function esckey(e) { if (e.key === "Escape") shut(); }
    document.addEventListener("keydown", esckey);

    // "Show" on its own read as "show me what I am typing", which is what the eye is for; the
    // button says what it actually does (James, 2026-12-23).
    const eye = el.querySelector(".wc-eye");
    if (eye) eye.onclick = () => {
      const on = input.type === "password";
      input.type = on ? "text" : "password";
      eye.textContent = on ? "hide" : "reveal";
      eye.setAttribute("aria-pressed", String(on));
      try { input.focus(); } catch (e) {}
    };
    el.querySelector(".wc-skip").onclick = () => shut();
    const go = el.querySelector(".wc-go");
    if (go) go.onclick = () => chooser("Choose who you\u2019re viewing this site as.");
    el.addEventListener("click", e => { if (e.target === el) shut(); });
    const form = el.querySelector(".wc-pw");
    if (form) form.onsubmit = async e => {
      e.preventDefault();
      const msg = el.querySelector(".wc-msg");
      if (!input.value) return;
      msg.textContent = "Checking\u2026";
      let ok = false;
      try { ok = await fam.unlock(input.value); } catch (x) { ok = false; }
      if (!ok) { msg.textContent = "That isn\u2019t the family password."; return; }
      input.value = "";
      chooser("Living family are shown. Now choose who you\u2019re viewing this site as.");
    };

    // The second question belongs in the box the first one was in. Sending the card away and
    // popping a separate chooser out of the header reads as two unrelated events, and the second
    // one appears somewhere the eye is not (James, 2026-12-23).
    //
    // The picker is moved here, not rebuilt here: it is one object bound to one slot, and mounting
    // a second copy would leave the header's own button pointing at a node this card is about to
    // delete. So the existing slot is carried in, and carried back out when the card goes.
    function chooser(line) {
      cardAsksWho = true;
      // The opening explanation has done its work by now, and a list of people is tall: leaving it
      // in pushes "Just looking" off the bottom of the card.
      const lede = el.querySelector(".wc-lede");
      if (lede) lede.remove();
      const step = el.querySelector(".wc-step");
      step.innerHTML = `<p class="wc-note">${line}</p><div class="wc-picker"></div>`;
      const slot = document.getElementById("viewer-slot");
      if (!slot || !VW() || !VW().open) { setTimeout(() => shut(), 900); return; }
      home = slot.parentNode;
      el.querySelector(".wc-picker").appendChild(slot);
      VW().open();
      // choosing is the end of the card: put the picker back first, or it leaves with the card.
      // Viewer.onChange hands back a count, not a remover (unlike Family.onChange), so the
      // listener cannot be taken off again -- it disarms itself instead, or every later change of
      // viewer would try to shut a card that is long gone.
      if (!listening && VW().onChange) {
        listening = true;
        VW().onChange(() => { if (gone) return; restore(); shut(); });
      }
    }
  }

  // ---- the lightbox ------------------------------------------------------
  let shelf = [], at = 0;
  function light(items, i, from) {
    if (!items || !items.length) return;
    shelf = items; at = Math.max(0, Math.min(i | 0, items.length - 1));
    grow(from, () => { paintLight(); document.getElementById("light").classList.add("on"); });
  }
  function paintLight() {
    const it = shelf[at], L = document.getElementById("light");
    L.querySelector(".count").textContent =
      shelf.length > 1 ? String(at + 1).padStart(4, "0") + " / " + String(shelf.length).padStart(4, "0") : "";
    L.querySelector(".frame").innerHTML = `<img src="${esc(it.src)}" alt="${esc(it.title || "")}">`;
    L.querySelector(".cap .t").textContent = it.title || "";
    L.querySelector(".cap .s").innerHTML = it.credit || "";
    L.querySelector(".prev").hidden = L.querySelector(".next").hidden = shelf.length < 2;
  }
  const step = d => { if (shelf.length > 1) { at = (at + d + shelf.length) % shelf.length; paintLight(); } };
  function shutLight() { document.getElementById("light").classList.remove("on"); shelf = []; }

  // ---- growing one element into another ----------------------------------
  function grow(from, run) {
    if (!document.startViewTransition || reduced()) return run();
    if (from && from.style) from.style.viewTransitionName = "grow";
    const give = () => { if (from && from.style) from.style.viewTransitionName = ""; };
    let t;
    try { t = document.startViewTransition(run); } catch (e) { give(); return run(); }
    for (const p of ["ready", "finished", "updateCallbackDone"]) if (t[p]) t[p].catch(() => {});
    t.finished.then(give, give);
  }

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esc = s => String(s == null ? "" : s)
    .replace(/"([^"\n]*)"/g, "\u201C$1\u201D")   // see the note in site.js: the Fell "
    .replace(/[&<>"]/g, c =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

  // ---- startup -----------------------------------------------------------
  function start() {
    paintChrome();
    drawWho();
    if (typeof Family !== "undefined") Family.onChange(drawWho);
    // Changing who you are viewing as re-roots the page you are standing on, not just the bubble in
    // the corner. Only the map listened for this on its own, so saying "this is me" while the fan
    // was open redrew the label and left the chart rooted at the old person until you navigated
    // away and back (James, 2026-12-23). The map is left to its own handler: it re-targets in place
    // and keeps its tiles and WebGL context, which showing it again would throw away.
    if (VW() && VW().onChange) VW().onChange(() => {
      drawWho();
      if (!cur || cur.name === "map") return;
      // no argument on purpose: a view given an explicit person is showing that person because the
      // URL asked for them, and the answer to "I am someone else" is to show the someone else
      try { cur.v.show(cur.host, null); } catch (e) { console.error(e); }
      refreshChrome();
    });

    // Getting the password right is the moment to ask who you are: it is the one point at which
    // the person has shown they are family AND the living have become findable. It is wired here
    // rather than on the welcome card so it holds wherever the password was typed -- the card, or
    // the lock in the header on any later visit (James, 2026-12-23).
    let whoAsked = false;
    if (FAM() && FAM().onChange) FAM().onChange(() => {
      if (whoAsked || cardAsksWho || !FAM().shown) return;
      if (VW() && VW().isSet && VW().isSet()) return;     // they have already said who they are
      whoAsked = true;
      setTimeout(() => { if (VW() && VW().open) VW().open(); }, 300);
    });

    maybeWelcome();

    document.getElementById("light").addEventListener("click", e => {
      if (e.target.closest(".prev")) return step(-1);
      if (e.target.closest(".next")) return step(1);
      if (e.target.closest(".shut") || e.target.id === "light") return shutLight();
    });
    setWide(sheetWide);                        // the remembered choice, before the sheet is ever opened
    document.getElementById("sheet").addEventListener("click", e => {
      if (e.target.closest(".shut") || e.target.classList.contains("scrim")) return shutSheet();
      if (e.target.closest("button.wide")) return setWide(!sheetWide);   // button: widened, #sheet itself is .wide
      const b = e.target.closest("[data-go]");
      if (b) {                                   // "their life on the map" keeps the map already running
        e.preventDefault(); shutSheet(false);
        return go(b.dataset.go, b.dataset.arg || null);
      }
      const a = e.target.closest('a[href^="#/person/"]');
      if (a) { e.preventDefault(); person(decodeURIComponent(a.getAttribute("href").slice(9)), null); }
    });
    addEventListener("keydown", e => {
      if (e.key === "Escape") { if (shelf.length) shutLight(); else if (sheetOpen) shutSheet(); }
      else if (shelf.length && e.key === "ArrowLeft") step(-1);
      else if (shelf.length && e.key === "ArrowRight") step(1);
    });

    // the magnifier in the chrome; find.js also answers Ctrl/Cmd+K
    const fo = document.getElementById("find-open");
    if (fo) fo.addEventListener("click", () => window.Find && Find.open());

    // anything in a view can ask for a person or a picture without knowing about this file
    addEventListener("hm:person", e => person(e.detail.pid, e.detail.from));
    addEventListener("hm:light", e => light(e.detail.items, e.detail.i, e.detail.from));
    addEventListener("hm:view", e => go(e.detail.name, e.detail.arg));
    addEventListener("hm:chrome", refreshChrome);

    addEventListener("popstate", () => {
      const h = fromHash();
      if (h && h.name === "person") { if (sheetOpen !== h.arg) person(h.arg, null); return; }
      if (sheetOpen) shutSheet(false);
      if (shelf.length) shutLight();
      go(h && h.name ? h.name : "story", h && h.arg, { quiet: true });
    });

    const h = fromHash();
    const first = (h && h.name === "person" && h.arg)
      ? go("story", null, { quiet: true }).then(() => person(h.arg, null))
      : go(h && h.name ? h.name : "story", h && h.arg, { quiet: true });
    first.then(unboot, unboot);
  }

  // The opening screen goes once the first view has actually painted -- not on a timer, and not on load,
  // which fires long before a view is on screen. It is held for a moment first: something that flashes
  // past reads as a fault rather than as a pause, and the quote is worth a beat.
  const MIN_BOOT = 900;
  function unboot() {
    const el = document.getElementById("boot");
    if (!el) return;
    window.HM_BOOT_MS = Math.round(performance.now() - (window.HM_T0 || 0));   // what the wait really was
    const wait = Math.max(0, MIN_BOOT - (performance.now() - (window.HM_T0 || 0)));
    setTimeout(() => requestAnimationFrame(() => {
      el.classList.add("gone");
      el.addEventListener("transitionend", () => el.remove(), { once: true });
      setTimeout(() => el.remove(), 900);        // in case the transition never reports back
    }), wait);
  }

  return { go, person, light, shutSheet, shutLight, refreshChrome, drawWho, start,
           get view() { return cur && cur.name; }, esc, initials };
})();
