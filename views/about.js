// About, as a view of the shell (app.js, 2026-12-22). What the page says and does is unchanged from
// about.html; only where it lives has moved. Styles: views/about.css.
//
// html() draws the eight stats and fourteen faces empty but at their final size, and the period figure keeps
// its reserved caption height, so the page below them never moves when the data lands (2026-12-21).
(() => {
  const V = (window.HMViews = window.HMViews || {});
  // The contact form posts to Web3Forms (web3forms.com), which forwards the message by email; the address is held
  // by that service and never appears on this page. CONTACT_KEY is the form's public access key (not a password:
  // it can only deliver messages to that inbox). Until it is set, the form stays hidden.
  const CONTACT_KEY = "1b7e4bbc-448b-4897-83e1-a8b966753fc3";
  let off = null;                                   // the Family listener this view put on, so it comes off again

  V.about = {
    title: "About | Hitchcock Family History",
    page: "about",

    html: () => `
  <section class="hero">
    <div class="eyebrow">Who we are and how we got here</div>
    <h1>A brief history of the Hitchcocks, and all the families behind the name</h1>
    <figure class="period" data-f="media/place-new-haven-connecticut.jpg" data-cap="New Haven, where Matthias Hitchcock signed the colony's Fundamental Agreement in 1639."><img src="media/place-new-haven-connecticut.jpg" width="640" height="250" alt=""><figcaption></figcaption></figure>
    <p>&ldquo;People will not look forward to posterity who never look backward to their ancestors,&rdquo; warned Edmund Burke in 1790,
      offering many an amateur genealogist an undue sense of self-satisfaction 235-plus years later. On this humble website, you&rsquo;ll find
      one family&rsquo;s own retrospective glance: some nine centuries of direct ancestors (the medieval ones by received pedigree), traced from the United Kingdom, Ireland, Germany,
      Switzerland, the Netherlands, and Sweden through colonial New England and Virginia all the way to the South and Midwest. Each ancestor&rsquo;s moves along those journeys have been documented, alongside the wars they served in and notable moments of history they
      lived through.</p>
    <div class="faces" id="faces"><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span><span class="ph"></span></div>
  </section>
  <div class="stats" id="stats"><div class="stat"><b>&nbsp;</b><span>people</span></div><div class="stat"><b>&nbsp;</b><span>generations</span></div><div class="stat"><b>&nbsp;</b><span>years of moves</span></div><div class="stat"><b>&nbsp;</b><span>documented moves</span></div><div class="stat"><b>&nbsp;</b><span>arrivals in America</span></div><div class="stat"><b>&nbsp;</b><span>military services</span></div><div class="stat"><b>&nbsp;</b><span>battles</span></div><div class="stat"><b>&nbsp;</b><span>portraits</span></div></div>

  <h2>How to use the site</h2>
  <div class="cards">
    <a class="card" href="index.html"><h3>Home</h3><p>A story from the family every day, and short stories from every century: each one
      leads to the person&rsquo;s page and their journey. Say who you are with <b>Viewing as</b> at the top right, and every page
      tells you how you&rsquo;re related.</p></a>
    <a class="card" href="map.html"><h3>The map</h3><p>Every move the records show, coloured by year. Choose anyone to see the journeys of their ancestors
      converge on them; turn on military service (dotted lines, crossed swords for battles) and notable events (stars and anchors).
      Time period and Surname filter everything.</p></a>
    <a class="card" href="tree.html"><h3>The tree</h3><p>A pedigree you can start from anyone: open generations one at a time, drag and zoom,
      and click a person for their profile or their journey on the map.</p></a>
    <a class="card" href="people.html"><h3>People</h3><p>Everyone on the site in one list, searchable by name or place, with photos,
      life stories, military service and notable events marked.</p></a>
    <div class="card"><h3>Profiles</h3><p>Each person&rsquo;s life in brief: a portrait where one survives, dates and places, a timeline,
      service and moments in history, parents, spouses and children, and the line of descent.</p></div>
  </div>

  <h2>What&rsquo;s documented, and what&rsquo;s inferred</h2>
  <div class="prose">
    <p>The people, dates and places come from the family tree kept on Ancestry, built from censuses, vital, church, land, probate,
      military and pension records, newspapers and family papers. The routes between places are not in the records:
      the &ldquo;likely routes&rdquo; follow the roads, rivers, canals, sea lanes, railroads and highways of each move&rsquo;s year, and
      they are inferences. Military itineraries mark each stop as documented for that man, his regiment&rsquo;s movements, a family
      account, or a guess.</p>
    <ul>
      <li>Railroads: Jeremy Atack, <i>Historical Geographic Information Systems (GIS) database of U.S. Railroads</i>; roads, rivers and borders: Natural Earth; counties: U.S. Census Bureau.</li>
      <li>Background map: OpenFreeMap and OpenStreetMap contributors; terrain: Mapzen / AWS Open Data.</li>
      <li>Military service: pension files and compiled service records (National Archives), state rosters, and family histories.</li>
    </ul>
    <p>Living family members are private: their names, dates and photos are published only in encrypted form, and appear
      once the family password is entered (the lock at the top right).</p>
  </div>

  <h2>With thanks to those who came before us</h2>
  <div class="prose">
    <p>None of this history began at a computer. Long before any Census record could be googled lazily via web browser, innumerable
      grandparents, great-aunts, and others passionate about their own roots did the work old-school: writing to county clerks and
      cold-calling distant cousins, waiting weeks for an answer; copying entries out of courthouse ledgers and church registers;
      cranking through reels and reels of microfilm; prowling cemeteries with crayons and tracing paper; scrawling best guesses at photo
      IDs on the backs of CDVs; and writing down what they&rsquo;d found for themselves and their posterity.</p>
    <p>It is their extraordinary work at the foundation of everything you can enjoy here. Nearly every line on the map rests on something
      discovered and documented by those before us, often with no way of knowing who&rsquo;d ever read it. This site is offered in gratitude
      to them and to everyone who remains committed to that labor of love.</p>
  </div>
  <section id="contact" hidden>
    <h2>Get in touch</h2>
    <div class="prose"><p>A correction, a photograph, a branch that connects to yours, or just hello:</p></div>
    <form id="contact-form" class="contact">
      <label>Your name<input name="name" required maxlength="100" autocomplete="name"></label>
      <label>Your email, for a reply<input name="email" type="email" required maxlength="200" autocomplete="email"></label>
      <label class="wide">Message<textarea name="message" required rows="6" maxlength="5000"></textarea></label>
      <input type="checkbox" name="botcheck" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
      <div class="wide"><button class="btn solid" type="submit">Send</button> <span id="contact-msg" role="status"></span></div>
    </form>
  </section>
  <footer>Hitchcock Family History</footer>`,

    mount(root) {
      HMperiodFigures(root);

      const sec = root.querySelector("#contact"), form = root.querySelector("#contact-form"), msg = root.querySelector("#contact-msg");
      if (CONTACT_KEY) {
        sec.hidden = false;
        form.addEventListener("submit", async e => {
          e.preventDefault();
          const f = new FormData(form), btn = form.querySelector("button");
          if (f.get("botcheck")) return;                       // a hidden box only a bot would tick
          btn.disabled = true; msg.textContent = "Sending\u2026";
          try {
            const r = await fetch("https://api.web3forms.com/submit", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
              body: JSON.stringify({ access_key: CONTACT_KEY, subject: "Family history site: message from " + f.get("name"), from_name: "Hitchcock Family History",
                                     name: f.get("name"), email: f.get("email"), message: f.get("message") }) });
            const j = await r.json();
            if (!j.success) throw new Error(j.message || "not sent");
            form.reset(); msg.textContent = "Thank you. Your message has been sent.";
          } catch (err) { msg.textContent = "Sorry, that didn\u2019t send. Please try again in a little while."; }
          btn.disabled = false;
        });
      }

      function draw() {
        if (!root.classList.contains("v-about")) return;   // the shell has moved on to another view
        const P = GRAPH.people, E = Family.esc;
        const people = Object.values(P).filter(p => p.name !== "Private").length;
        const gens = Math.max(...Family.generations(GRAPH.james_id).values());
        const years = ROUTES.map(r => r.min_year).filter(Boolean);
        const moves = Object.values(PERSON_LEGS).reduce((a, l) => a + l.length, 0);
        const services = Object.values(MILITARY).flat().length;
        const battles = new Set(Object.values(MILITARY).flat().flatMap(e => e.stops.filter(s => s.b).map(s => s.b))).size;
        const portraits = Object.values(PROFILES.people).filter(p => p.ph).length;
        const arrivals = NOTABLE.events.filter(e => e.k === "arrival").length;
        root.querySelector("#stats").innerHTML = [
          [people.toLocaleString(), "people"], [gens, "generations"], [`${Math.min(...years)}&ndash;2026`, "years of moves"],
          [moves.toLocaleString(), "documented moves"], [arrivals, "arrivals in America"], [services, "military services"],
          [battles, "battles"], [portraits, "portraits"]].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join("");
        // a different selection on every visit: 14 random portraits (shown oldest first)
        const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
        const faces = shuffle(Object.entries(PROFILES.people).filter(([id, p]) => p.ph && P[id] && P[id].name !== "Private")).slice(0, 14)
          .sort((a, b) => (+Family.yearOf(a[1].b[0]) || 3000) - (+Family.yearOf(b[1].b[0]) || 3000));
        root.querySelector("#faces").innerHTML = faces
          .map(([id, p]) => `<a href="person.html#p=${encodeURIComponent(id)}" title="${E(P[id].name)}"><img src="${E(p.ph[0])}" alt="${E(P[id].name)}" loading="lazy"></a>`).join("");
      }

      if (off) off();
      off = Family.onChange(draw);                 // the living family appearing changes the counts and the faces
      Family.ready.then(draw);
    },

    unmount() { if (off) { off(); off = null; } }
  };
})();
