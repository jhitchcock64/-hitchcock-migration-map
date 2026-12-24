// The shell (stage 1 of the one-canvas plan, 2026-12-22; James approved the plan the same day).
//
// Why this exists: the site was six separate documents, and every click on the menu threw away the whole
// running page -- 1.9 MB of data.js, already parsed -- and built a new one from nothing. That is also why the
// browser's own cross-document cross-fade could not work here (see the note in site-head.css). One document
// that loads the data once and swaps what is inside it fixes both at the root.
//
// URLs do not change. The shell pushes the same addresses the site has always had (about.html, index.html),
// and each of those files is still on disk as an entry into the shell, so every link ever shared still opens
// the right thing -- it simply starts the shell at that view instead of being a page of its own.
//
// Stage 1 holds Home and About only. Map, Tree, People and Person are still documents of their own: a link to
// one of them is left alone and navigates for real, exactly as today. They move in later stages.
const App = (() => {
  // file name -> view. Anything not here is a real navigation.
  const ROUTES = { "index.html": "home", "about.html": "about" };
  const BASE = location.pathname.replace(/[^/]*$/, "");
  const el = document.getElementById("view");
  let current = null;              // { name, v }
  const loaded = Object.create(null);

  // ---- where does this link go? ------------------------------------------------------------------
  // null means "not ours": let the browser do it.
  function resolve(href) {
    let u;
    try { u = new URL(href, location.href); } catch (e) { return null; }
    if (u.origin !== location.origin) return null;
    if (!u.pathname.startsWith(BASE)) return null;
    const rest = u.pathname.slice(BASE.length);
    if (rest.indexOf("/") >= 0) return null;
    const file = rest === "" ? "index.html" : rest;
    const view = ROUTES[file];
    if (!view) return null;
    // index.html carries old map links (?target=, ?life= and the rest) on to the map; a query string on one
    // of these two is never ours, so hand it to the browser and let that forwarder run.
    if (u.search) return null;
    return { view, url: u.pathname + u.hash };
  }

  // ---- loading a view ------------------------------------------------------------------------------
  // Each view is views/<name>.js (which registers itself on HMViews) plus views/<name>.css. The stylesheet
  // is waited for, so a view never paints unstyled.
  function once(src, test, make) {
    if (test()) return Promise.resolve();
    if (!loaded[src]) loaded[src] = new Promise(done => {
      const n = make();
      n.onload = n.onerror = () => done();
      document.head.appendChild(n);
    });
    return loaded[src];
  }
  const needScript = src => once(src, () => false, () => Object.assign(document.createElement("script"), { src }));
  const needStyle = href => once(href, () => !!document.querySelector(`link[href="${href}"]`), () =>
    Object.assign(document.createElement("link"), { rel: "stylesheet", href }));

  async function view(name) {
    if (window.HMViews && HMViews[name]) { await needStyle("views/" + name + ".css"); return HMViews[name]; }
    await Promise.all([needScript("views/" + name + ".js"), needStyle("views/" + name + ".css")]);
    return HMViews[name];
  }

  // ---- painting a view -----------------------------------------------------------------------------
  // The view's own loading (hooks.js for Home, media.js for About) happens before the swap, so what
  // cross-fades in is the finished page rather than an empty frame that fills a moment later.
  function paint(v, name) {
    if (current && current.v.unmount) { try { current.v.unmount(el); } catch (e) { console.error(e); } }
    el.className = "v-" + name;
    el.innerHTML = v.html();
    document.title = v.title;
    if (window.HMsetPage) HMsetPage(v.page);
    current = { name, v };
    try { v.mount(el); } catch (e) { console.error(e); }
  }

  let seq = 0;
  async function show(name, scroll) {
    const mine = ++seq;
    const v = await view(name);
    if (!v) { location.reload(); return; }                 // the view would not load: fall back to a real load
    if (v.prepare) await v.prepare();
    if (mine !== seq) return;                              // a later click overtook this one
    // The guard is checked again inside the swap, not only here. A cross-fade's callback runs when the
    // browser is ready rather than at once, and starting a second transition cuts the first one short
    // without necessarily dropping its callback -- so two fast clicks could paint in the wrong order and
    // leave the address bar on one view and the page on the other (seen 2026-12-22, clicking Home and
    // About 30 ms apart). Only the newest navigation is allowed to paint.
    const t = window.HMswap ? HMswap(() => { if (mine === seq) paint(v, name); }) : paint(v, name);
    if (t && t.updateCallbackDone) await Promise.race([t.updateCallbackDone.catch(() => {}), new Promise(r => setTimeout(r, 400))]);
    if (mine !== seq) return;
    // Belt and braces. A cross-fade hands its callback back to the browser to run, and a browser that is
    // not drawing (a hidden tab) or that has just cut one transition short for another can leave it unrun
    // -- and then the address bar says one view while the page shows the other (seen once in a run of
    // clicks 120 ms apart, 2026-12-22). The view the URL names always wins; it just arrives without the
    // fade on that one occasion.
    if (!current || current.name !== name) paint(v, name);
    if (scroll) window.scrollTo(0, 0);
  }

  function go(href) {
    const r = resolve(href);
    if (!r) { location.href = href; return; }
    if (r.url !== location.pathname + location.hash) history.pushState({ app: 1 }, "", r.url);
    show(r.view, true);
  }

  // ---- the first paint -----------------------------------------------------------------------------
  // The entry document names its view and loads that view's script and stylesheet itself, so there is no
  // waterfall on arrival. This file sits ABOVE data.js in the entry documents on purpose: html() needs no
  // data, so the markup goes in while the page is still parsing, exactly as a plain page's would, and the
  // page does not jump when the 1.9 MB of data lands behind it (measured: putting it below data.js cost
  // 0.03 of layout shift on About, after the work of 2026-12-21 had got it to 0.0003).
  // mount() does need the data, so it waits for the document's scripts to have run.
  const first = document.body.dataset.view;
  if (el && first && window.HMViews && HMViews[first]) {
    const v = HMViews[first];
    el.className = "v-" + first;
    el.innerHTML = v.html();
    current = { name: first, v };
    const run = () => { try { v.mount(el); } catch (e) { console.error(e); } };
    const start = () => { if (v.prepare) v.prepare().then(run); else run(); };
    if (document.readyState === "loading") addEventListener("DOMContentLoaded", start); else start();
    history.replaceState({ app: 1 }, "", location.href);
  }

  // ---- clicks and the back button ------------------------------------------------------------------
  addEventListener("click", e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    if (!a || a.target || a.hasAttribute("download") || a.getAttribute("href").startsWith("#")) return;
    if (!resolve(a.getAttribute("href"))) return;          // map, tree, people, person, anywhere else
    e.preventDefault();
    go(a.getAttribute("href"));
  });
  addEventListener("popstate", () => {
    const r = resolve(location.href);
    if (!r) { location.reload(); return; }
    show(r.view, false);
  });

  return { go, resolve, get view() { return current && current.name; } };
})();
