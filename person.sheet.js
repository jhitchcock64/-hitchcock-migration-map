// The person sheet (James, 2026-12-22): the full person page, grown out of whatever was clicked.
//
// It assembles the same pieces person.html does, in the same order, from profile.js -- the hand-written
// life story, the research notes behind the family password, the timeline, places, service, moments in
// history and the attached records, with facts and family in the side column. What differs is the ending:
// its three buttons switch views inside the canvas instead of loading a page, so following someone onto
// the map keeps the map that is already running.
window.HMperson = async function (pid) {
  const E = Profile.esc;
  if (typeof GRAPH === "undefined") return "";
  await Family.ready;
  const g = GRAPH.people[pid];
  if (!g) return `<div class="ps-top"><h1>Not on the map</h1></div>
    <p class="ps-quiet">This person is in the family tree but has no page here yet.</p>`;
  if (g.name === "Private" && !Family.shown)
    return `<div class="ps-top"><h1>Private</h1></div><p class="ps-quiet">A living member of the family.
      Their details are shown only with the family password &mdash; the lock at the top right.</p>`;

  const pr = PROFILES.people[pid];
  if (!pr) return `<div class="ps-top"><h1>${E(g.name)}</h1></div><p class="ps-quiet">No profile.</p>`;

  const yrs = Profile.years(pr);
  const placeLine = [pr.b[1] && "born in " + pr.b[1], pr.d[1] && "died in " + pr.d[1]].filter(Boolean).join(" · ");
  const root = Viewer.mapId(), gen = Family.generations(root);
  // links inside the sheet open another person in the same sheet rather than leaving the canvas.
  // profile.js calls this as link(pid, name) and expects the whole anchor back.
  const link = (id, name) => `<a class="plink" href="#/person/${encodeURIComponent(id)}">${E(name)}</a>`;
  const o = { link, inLine: id => gen.has(id), chain: pid !== root ? Profile.descent(pid, root, gen) : null };
  const open = Family.shown ? Family.openBlob : null;
  const [bio, stories] = await Promise.all([Profile.loadBio(pid, open), Profile.loadStories(open)]);
  const photo = pr.ph ? pr.ph[0] : await Family.photo(pid);

  const sections = [Profile.quotes(pid), ...Profile.story(pid, pr, bio, Family.shown),
    Profile.anecdotes(pid, stories, Family.shown), Profile.notes(pr), Profile.timeline(pr),
    Profile.places(pid, pr), Profile.documents(pid), Profile.service(pid), Profile.events(pid),
    Profile.records(pr)].filter(Boolean);

  const rel = await relationLine(pid);
  const yr = Years.of(pr.b[0] && String(pr.b[0]).match(/\d{4}/) ? +String(pr.b[0]).match(/\d{4}/)[0] : 1800);

  return `
    <div class="ps-top" style="--yr:${yr}">
      ${photo ? `<span class="ps-portrait"><img src="${E(HMthumb(pid, photo))}" alt="Portrait of ${E(g.name)}" style="${HMface(pid)}"></span>`
              : `<div class="ps-portrait none" aria-hidden="true"><span>${
                   E((String(g.name || "").match(/\b[A-Z]/g) || ["?"]).slice(0, 2).join(""))}</span></div>`}
      <div class="ps-head">
        <h1>${E(g.name)}</h1>
        <p class="ps-life">${E([yrs[0] || yrs[1] ? `${yrs[0] || "?"}–${yrs[1]}` : "", placeLine].filter(Boolean).join(" · "))}</p>
        ${rel ? `<p class="ps-rel">${E(rel)}</p>` : ""}
        <p class="ps-acts">
          <button type="button" class="ps-btn solid" data-go="map" data-arg="life:${E(pid)}">${pr.t.length ? "Their life on the map" : "On the map"}</button>
          <button type="button" class="ps-btn" data-go="map" data-arg="target:${E(pid)}">Their ancestors</button>
          <button type="button" class="ps-btn" data-go="tree" data-arg="${E(pid)}">In the tree</button>
        </p>
      </div>
    </div>
    <div class="ps-cols">
      <article class="ps-main">${sections.join("")}</article>
      <aside class="ps-side">${Profile.factsHTML(Profile.facts(pid, pr, o))}${Profile.family(pid, pr, o)}</aside>
    </div>`;

  // The relationship to whoever the site is counting from, in the Ask engine's words. It is async and it
  // loads relatives.js on first use, which is why the sheet is assembled before it is shown.
  async function relationLine(id) {
    if (typeof Ask === "undefined" || !Ask.relationTo) return "";
    try {
      const r = await Ask.relationTo(id);
      return r ? r.charAt(0).toUpperCase() + r.slice(1) : "";
    } catch (e) { return ""; }
  }
};
