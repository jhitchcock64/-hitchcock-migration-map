# Family History, Visualized (the Hitchcock migration map)

Interactive map of every documented migration, military service and notable
event among the direct ancestors of the root person, the young daughter of
James Albert Hitchcock (repo owner) and his wife. Both she and her mother are
living, so their details are not written anywhere in this repository, which is public and
served over the web: they live in `pipeline/project/root_person.json`, which
.gitignore keeps out, and stage 1 reads them from there and adds her by hand
until she is in the GEDCOM. Rooting at her unifies both family trees: 1,280 people
and 897 routes spanning 1545–2026, from England, Ireland, Scotland, Germany,
Switzerland and Sweden through colonial New England and Virginia to the
South and Midwest.

- Live: https://hitchcockgenealogy.com/ (since 2026-10-02; Cloudflare registrar and DNS, records "DNS only"; the `CNAME` file names the
  domain to GitHub Pages; the old https://jhitchcock64.github.io/-hitchcock-migration-map/ address forwards to it)
- Hosting: GitHub Pages, serving the root of `main` (`index.html`, `map.html`, `data.js`,
  `basemap/`, `vendor/`). Pushing to `main` deploys, usually within a minute or two.
- Source of truth for the family data: James's Ancestry tree, exported as a
  GEDCOM. The GEDCOM is NOT in the repo and must never be committed (it
  contains living people; `.gitignore` blocks `*.ged` and `*.zip`).

## Working with James

- He's a serious genealogy researcher: primary sources, careful reasoning,
  candid when something is wrong. Match that. Say plainly what you verified
  and what you didn't.
- Keep replies concise. Skip preamble and filler.
- James is not a developer by trade. Give exact commands to paste, one step at
  a time, and check which machine he is on before writing one. Install missing
  tools only with his OK.
- **Two machines, Mac primary since 2026-12-27.** He bought a MacBook and moved
  his main work to it; the Dell XPS 13 (`DESKTOP-013HLJA`, Windows 11) is still
  there and still has the only copy of some things (see below). Both hold
  `hitchcock-map` and `genealogy-research` at `~`.
  - macOS: `python3` is the real Python; `python` may not exist at all. `bash`
    is on the PATH. PowerShell is `pwsh` (Homebrew formula `powershell`) and the
    three `tools/*.ps1` scripts run under it unchanged -- they settle the
    differences themselves (`$onWindows`, `$HomeDir`, `$Py`), so edit them in
    one place, never fork them.
  - Windows: the reverse -- `python` is the real 3.12 and `python3` is only the
    Microsoft Store placeholder; the `.sh` runners need Git Bash (comes with
    Git for Windows), and PowerShell is `powershell` (5.1).
  - Only the XPS has: the research `cache/` (1.7 GB of fetched records) if it
    was not copied, and whatever was never pushed. `genealogy-research` has no
    git remote at all, so it lives only on the disks it has been copied to --
    there is no "pull it again" for that repo.
- Performance work belongs on the XPS while the baselines do: Intel i5-10210U
  with integrated Intel UHD graphics, three displays, 150% scaling. Profile
  there, plugged in (on battery Windows throttles the GPU and every number
  drops; `tools/profile_gestures.py` prints the idle frame interval so a
  throttled run is obvious). Numbers from the Mac are not comparable with any
  figure recorded in this file.
- Verify before claiming something works: run the checks, look at
  screenshots. He has been burned by "done" that wasn't.
- Genealogical facts get corrected in his tree, not in code. The exceptions
  are the documented hand corrections in `pipeline/project/02_extract_events.py`.
- Ask before pushing to `main`, since that deploys the live site. Use his
  normal git credentials. Never write tokens or credentials into any file.
- **Only the main chat session publishes.** Research and side sessions never
  write to or push this repo, however finished their work looks: they commit
  to `genealogy-research` and report to the main session, which builds,
  checks, pushes and verifies. Several sessions pushing at once was how
  work went missing and commits picked up other sessions' files
  (James, 2026-12-21).
- `tools/publish.ps1` is the one command that puts content on the site:
  it works out what needs building, builds it, runs the checks, commits only
  generated content, pushes, and then looks at the live site. `-DryRun`
  shows what it would do. It refuses code changes and anything that looks
  like a secret; code is Claude's job, by name, as below. Run it with
  `pwsh tools/publish.ps1` on the Mac, `powershell -ExecutionPolicy Bypass
  -File tools\publish.ps1` on the XPS.
  (Git has no global identity on either machine; commits so far pass
  `-c user.name="James H." -c user.email=...` from his earlier commits.)

## Repo layout

```
index.html                 the front page (since 2026-12-14; the Ask page before): story of the day, doors, "Did you know?"
                           (hooks.js), the centuries; ask.js is kept as the engine behind person pages' relationship line
                           (forwards old map links, ?target= ?life= #p= etc., to map.html). Since 2026-12-22 it is also an
                           entry into the shell (app.js) and its content lives in views/home.*
app.js, app.css            the shell: one document that loads the data once and swaps views inside it (see "The shell")
views/home.*, views/about.*  the two views the shell holds so far: markup, script and CSS for each
map.html                   the map page: inline CSS and JS; MapLibre GL + data.js (was index.html until 2026-09-29)
relatives.js               everyone in the GEDCOM (~16k): names, years, family links; the living encrypted (stage 12)
tree.html                  interactive pedigree (d3), rooted at anyone (#root=<id>), generations opened one at a time;
                           birth parents by default, with a switch where GRAPH has psets (below). Its "Start the tree
                           from someone else" box shares the header's search (window.HMfind) since 2026-12-27: it used
                           to look only at people already on the chart, so a sibling or cousin was missing from it
                           while the header found them. Anyone off the chart is listed, marked "their page", and opens
                           person.html, since the chart is drawn from GRAPH and cannot be rooted outside it.
people.html                searchable directory of everyone, filters (side, photo, story, served, in history; the
                           "researched" one went with the research notes in 2026-12-27)
person.html                one person's page (#p=<id>), for anyone in the GEDCOM: the story, facts, family (step 2)
profile.js                 the profile pieces (summary, bio, facts, timeline, service, family), shared by person.html and
                           the map's profile panel
about.html                 what the site is, numbers, stories, how to use it, sources, privacy (an entry into the shell
                           since 2026-12-22; its content lives in views/about.*)
site.js, site.css          shared by tree/people/about: the family-password lock (same remembered key as the
                           map), the living's details and portraits, helpers; each page loads data.js + profiles.js
viewer.js                  the site-wide "Viewing as" button in every page's header (see "Viewing as")
header.js, site-head.css     the header on every page, map included: name, sections, "Find a person"; the fonts, colours
                           and type scale (see "One look")
profiles.js                the profiles (generated by write_data_js.py); private_photos.js: living portraits, encrypted
photos/                    portraits of the dead (<id>.jpg; photos.json lists them); photos_private/ is git-ignored
data_ext.js, profiles_ext.js   the same arrays over the core plus cousins (generated; loaded only for a cousin viewer)
data.js                    the nine data arrays (generated; ~1.9 MB) -- see "Data formats"
vendor/maplibre-gl-4.7.1/  MapLibre GL JS, self-hosted (BSD-3; LICENSE.txt alongside)
vendor/source-serif-4/     Source Serif 4 (woff2, latin and latin-ext, from Google Fonts; SIL OFL, LICENSE.md alongside)
basemap/                   county_lines.js and fallback.js (generated by pipeline/basemap/)
(legacy.html)              the pre-rebuild page; removed from the site 2026-09-27 (its inline data named living family); recover it with git show b84343f:legacy.html
pipeline/project/          GEDCOM -> data stages 1-4, geocoder, write_data_js, diff tool, runner
pipeline/build2/           stages 5-7: anchors, family tags, final arrays
pipeline/basemap/          build_basemap.py (public map data -> basemap/); cache/ is git-ignored
pipeline/corridors/        the historical travel network for "likely routes" (network.py, modern.py -> network.json,
                           modern_network.json.gz)
pipeline/military/         itineraries.py: each ancestor's military service, hand-authored from pension
                           files, service records and family histories (stage 9 routes it)
pipeline/notable/          events.py: notable events (James's "Our American History" and research); stage 10
                           adds every ocean arrival
pipeline/RUNBOOK.md        how to update the map from a new GEDCOM (read this for data work)
tools/check_page.py        headless smoke test (key people, errors, counts, routes drawn)
tools/profile_gestures.py  frame-time profile under real wheel/drag gestures (any page)
tools/profile_page.py      internals profile of the pre-MapLibre renderer (legacy.html only)
tools/check_ext.py         smoke test of the extended data: the site viewed as a cousin (see "Cousins' maps")
tools/check_person.py      smoke test of person.html: kinds of people, privacy while locked, links, search, phone
tools/check_ask.py         (retired with the Ask page, 2026-12-14) ran every question in tools/ask_questions.txt through the Ask page and sorts the answers
                           (answered / which-one / not found / not understood); HM_PASSPHRASE set = asks as James
tools/compare_views.py     pixel comparison of two versions at identical views
tools/parity_check.py      drives the same searches/modes/clicks on two versions and compares
                           (--content-only when the two use different renderers)
REBUILD_BRIEF.md           the 2026-09 performance rebuild brief (done)
```

External services the page uses at run time:
- d3 7.9.0 from cdnjs (graph/colour helpers).
- OpenFreeMap "Liberty" style and vector tiles
  (`https://tiles.openfreemap.org/styles/liberty`; free, no key, OSM data;
  the attribution control must stay).
- Terrain for the hillshade: AWS Open Data Terrarium tiles.
If the OpenFreeMap style errors or hasn't loaded within 12 s
(`STYLE_TIMEOUT_MS`), the page switches to a built-in map from
`basemap/fallback.js` (land, lakes, borders, rivers; no map text) and shows
a small note. Routes, places, search and all modes work the same either way.

## Data pipeline (summary; details in pipeline/RUNBOOK.md)

```
GEDCOM="/path/to/export.ged" bash pipeline/project/run_pipeline.sh   # rebuild arrays (Git Bash)
python pipeline/project/diff_shipped.py data.js                      # compare with the live data
python pipeline/project/write_data_js.py data.js                     # write the arrays into data.js
python tools/check_page.py map.html                                  # smoke test
```

Pure Python 3 standard library. It runs from any folder, detects the
per-export James+Jennie family ID automatically, and pins `PYTHONHASHSEED=0`
(and `PYTHONUTF8=1`, for Windows) for reproducible output. Verified
2026-09-24 on James's Windows laptop with the 2026-09-23 export: output is
byte-identical to the live data on all six arrays.

Stages:
1. `01_extract_ancestors.py` parses the GEDCOM, injects the synthetic root person,
   and walks her ancestors → `indi.json`, `fam.json`, `ancestors.json`.
2. `02_extract_events.py` pulls birth/residence/death events and applies
   hand corrections → `events.json`.
3. `geocoder.py` (imported, not run) turns raw place strings into
   `(label, lat, lon, tier)`.
4. `03_build_legs.py` builds each person's stops and legs → `legs.json`.
5. `04_build_routes.py` builds route geometry, including ocean paths →
   `migration_routes.geojson`.
6. `build2/build_anchors.py` and `build_family_tags.py` link routes to people
   and mark families traveling together.
7. `build2/rebuild_all_data.py` produces the six arrays the page uses:
   `routes_prepared.json` → ROUTES, `clusters_prepared.json` → CLUSTERS,
   `places_prepared.json` → PLACES, `search_index.json` → SEARCH_INDEX,
   `person_graph.json` → GRAPH, `person_legs.json` → PERSON_LEGS.
8. `build2/build_corridor_routes.py` routes overland moves over the
   historical network → `corridors_prepared.json` → CORRIDORS (see "Likely
   routes"). Its log lists every routed move and the corridors it took.
9. `build2/build_military.py` routes each ancestor's military service
   (`pipeline/military/itineraries.py`) over the same network ->
   `military_prepared.json` -> MILITARY (see "Military service").
10b. `build2/build_profiles.py` (stage 11) writes a profile for everyone in
   GRAPH -> `profiles_prepared.json` -> `profiles.js` (see "Profiles").
10. `build2/build_notable.py` writes the notable events
   (`pipeline/notable/events.py`) plus an arrival for every ocean crossing
   into the Americas in PERSON_LEGS -> `notable_prepared.json` -> NOTABLE.
12. `build2/build_relatives.py` indexes everyone in the GEDCOM for the Ask page -> `relatives_prepared.json`
   -> `relatives.js` (names, birth/death years, parents, couples; no places or notes; James, 2026-09-29).
   Living: `privacy.living_relatives` (off the map: no death record and born from 1926, or undated and not
   shown older by a parent's, child's or spouse's dates; anyone undated with no dated relatives counts as living).
11. `write_data_js.py` writes them into `data.js` (it replaced `graft.py`
   when the data moved out of `index.html`), keeping VB byte for byte.

Ocean crossings are computed in the pipeline and shipped as finished
coordinate paths, so any renderer can draw them as-is.

The two basemap files have their own build, independent of the GEDCOM:
`python pipeline/basemap/build_basemap.py` (about 25 s). It reads public-
domain data from `pipeline/basemap/cache/` (git-ignored; the script's
docstring lists the download URLs): US Census county boundaries 1:500k and
Natural Earth 1:10m countries, lakes, rivers and first-level divisions.
County lines are modern Census boundaries, not historical ones. (OpenFreeMap's
tiles only carry counties from about map zoom 10, so we ship our own.)

Marriages: stage 2 adds each family's MARR place to both spouses; stage 3
uses it as a stop only at town or county precision ("New England" or
"Virginia" would draw false detours). Until 2026-09-25 stage 3 silently
dropped every marriage (the type wasn't in its list); fixing it added moves
for 262 people, e.g. Samuel Hitchcock, East Haven -> Springfield 1714.

Military records (added 2026-09-25): stage 2 also reads `_MILT` events.
Stage 3 keeps one as a stop only if its place resolves to a town or county
(most say just "Virginia, USA") and it's at least 60 km from the stops on
either side (an enlistment or pension at home adds no journey), and never
collapses it as a side trip. The move to it is flagged (`military` on
ROUTES: the people; `mil` on PERSON_LEGS) and its tooltip says "from a
military record": these records include pensions and registrations, not
only service.

Military service (added 2026-09-27, researched with James from pension
files, compiled service records, WikiTree, published genealogies and Don W.
Hoover's family compilation): 30 services for 29 men, Pequot War 1637 to
Saint-Mihiel 1918; 24 have routes, 6 are notes (no places recorded). Every
stop carries its basis: `record` (documented for him), `unit` (his
regiment's movements), `family` (family account or secondary history),
`conjecture` (a guess; only Charles Clay's Jamestown). Legs are marches on
period roads unless the stop says water, sea or rail (for marches, roads the
migrations retire in 1840-80 stay open to 1920, legs from 25 km are routed
and the detour guard is 3x); `by='arc'` with `way` points draws a smooth
curve through a documented march (Sullivan's expedition, the 1781 Yorktown
march, the III Corps to Gettysburg, Shelby's 1813 campaign, Hood's
Tennessee campaign); anything else unroutable is a gentle arc, never a
ruled line (James: route where honest, otherwise arcs); `gap` leaves a jump
undrawn (W. G. Gregory between Donelson and his 1865 parole). This is a
separate layer from the migrations and never feeds ROUTES or PERSON_LEGS.
For a man with an itinerary, stage 3 leaves his _MILT records out of his
migrations, and any residence inside one of his services in both years and
place (within 60 km of a stop), so a campaign isn't drawn twice (2026-09-27,
James: Worthington's captivity, Muse's Cartagena and Fort Necessity,
Jared Hitchcock's West Point, Mehrle's France). Other men's _MILT stops
still work as described above. Research notes and
open questions: James's review page, https://claude.ai/artifact/AttZme4rHWZjipWbgBy8Jf
(built from the scratchpad; not in the repo). Corrections go in
itineraries.py, not in data.js.

Profiles (2026-09-27, James's design; the mockup is mockups/profile_worthington.html,
untracked): a panel over the map (`#profile`, `openProfile(pid)`) for anyone in
GRAPH: vitals, relationship to the target, buttons for their life journey and
family history on the map, a life story (hand-written in
`pipeline/profiles/stories.py`, else a summary the page writes from the facts,
`autoSummary`), research notes (the tree's notes on the person), a timeline
(residences merged by place, the tree's own events with their record links,
military records), service, notable events, parents, spouses and children
(only people on the map are links; James: other children listed, not
clickable), the line of descent to the target, and the attached record
titles. Data: `profiles.js` (`const PROFILES`, ~1.1 MB), written by
write_data_js.py and loaded only when a profile first opens. Ways in: the i
button on search results, choosing someone in Life journey, clicking a
military line or stop, names in battle and event popups, links inside
profiles, and `#p=<id>` in the URL.

Portraits (2026-09-27): one per person, web-sized JPEGs (max 480 px) in
`photos/<id>.jpg`, listed in `pipeline/profiles/photos.json` (pid -> file,
source, original filename); build_profiles.py adds them (`ph`) and never for
the living. Sources: James's Google Photos album via Takeout (labels are his
people tags, relationships from his perspective, e.g. "Great-Grandfather X"
= 3 generations above him; the generation settles namesakes), and for
Jennie's side the Ancestry profile photo (`_PRIM Y` in the Ancestry GEDCOM)
matched by file size or pixel size to the file Family Tree Maker downloaded
for the same person. Converted with Windows' own imaging (HEIC included).
The originals stay outside the repo. Nicknames: summaries use a quoted
nickname ("Jean", not Mary; James). Living people's portraits: web JPEGs in
`photos_private/<id>.jpg` (git-ignored; keep them, they are the only copy
besides the originals), encrypted by write_data_js.py with the family
password into `private_photos.js`, which the page loads and decrypts only
after unlocking (`privatePhoto`). write_data_js.py refuses a file there for
anyone not living (those go in photos/).

Parent sets (2026-09-27): Ancestry marks some child links adopted, guardian,
step or foster (_FREL/_MREL on the CHIL line). Stage 1 keeps every parent set
(the map counts them all as ancestors) and records the relation (`famc_rel`);
stage 7 writes GRAPH `psets` [{p, r}], birth first, for anyone with more than
one set or a non-birth one. The tree shows the first set and a "birth parents
&#x21C4;" switch (James: Navada Shifflett, John Grove, John Lilly, Robert Jesse Baskett,
and two living relatives). A general "birth only"
rule would drop 58 people, so there isn't one.

Portraits come from James's Google Photos labels and from each person's
Ancestry profile picture (matched to Family Tree Maker's downloaded file by
size): tools used are scratchpad scripts; only portraits of the person are
kept (no gravestones, arms, maps, houses or record pages; James).

The site (2026-09-27): every page has the same nav (Ask, Map, Tree, People, About; Ask added 2026-09-29).
The map moved to map.html on 2026-09-29; index.html forwards any old map link (map parameters or #p=) there. Other pages link into
it with `index.html#p=<id>` (profile), `?target=<id>` (family history of) and
`?life=<id>` (life journey). Profiles live only on the map page.

Living people (2026-09-27, James's design): everyone born within 100
years with no death record (or, with no birth year, within four
generations of the root), 12 people at present including the root, is
published as "Private": no name, surname or birth year in GRAPH, left out of
SEARCH_INDEX, "Private" in ROUTES' name lists. Their moves still draw.
Their details are in PRIVATE, encrypted with the family password
(`pipeline/project/privacy.py`: PBKDF2-SHA256 600k -> AES-256-CTR + HMAC;
pure-Python AES checked against FIPS-197). The header's lock button takes
the password, decrypts in the browser (WebCrypto), puts them back and
remembers the derived key on that device. write_data_js.py needs
HM_PASSPHRASE in the environment and fails if a living name would leak;
diff_shipped.py redacts its side the same way. Never write the password
into any file. Names from before this change remain in git history and in
legacy.html.

## Coordinates

The data is in projected units: `x = lon + 35` (wrapped to [-180,180)),
`y = 65 - lat` (plain equirectangular, centered on the Atlantic; the default
view spans `VB = {x0:-70, y0:0, w:123, h:58}`). The page converts to lon/lat
with `toLL(x, y)` when it builds GeoJSON; MapLibre draws in Web Mercator.

## Rendering (map.html: MapLibre GL, since 2026-09-25)

The map is a MapLibre GL JS map (`map`, in `#map`) on the OpenFreeMap
Liberty style, with a hillshade layer added. Our data is GeoJSON sources and
layers inserted below Liberty's labels, from the bottom: `hillshade`,
`county-lines` (from 5x), `routes-plain`, `route-arrows` (SDF triangle
icons rotated to the Mercator bearing), `clusters`, `cluster-arrows`,
`routes-dim` (everything else while a thread is focused), `thread-glow`,
`thread`, `thread-arrows`, `thread-dots`, `stationary`,
`mil-lines`, `mil-guess`, `mil-arrows`, `mil-stops`, `places`,
`target-ring`, `target-label`.

History: the original page (Canvas 2D + SVG, now `legacy.html`) dropped
42-91% of frames on James's laptop; a hand-written WebGL rebuild got that to
0-1% and went live 2026-09-24; James then chose the Liberty look, and the
MapLibre page replaced it. Measured 2026-09-25 with
`tools/profile_gestures.py` (plugged in): MapLibre page 0-4% dropped
(zoom in 3-4%, pans 0%); legacy.html 16-31%.

The old page's function names were kept so the UI code (search, modes,
focus panel, tooltips, picker, legend) runs unchanged: `redrawAll`,
`renderNow`, `setTarget`, `applyZoomAt`, `zoomToFitSegs`, `zoomToPoint`,
`resetView`, `dataToScreen`, and a `currentTransform` shim whose `k` is the
old zoom factor. `k = 2^(zoom - Z1)`, where Z1 is the map zoom of the default
view; the readout shows k. Max zoom is map zoom 13 (street level, ~1,177x).
`updateLabels` / `scheduleLabelUpdate` are no-ops (MapLibre places labels).

- `applyAggregation()` runs on zoom and switches routes/cluster bands at
  `AGGREGATE_ZOOM_THRESHOLD` (4.5x); zoom expressions in filters are avoided.
- Hover and click hit-test with `queryRenderedFeatures` in small pixel boxes
  (7-9 px) instead of the old `distToSeg`.
- County lines load from `basemap/county_lines.js` when the browser is idle
  after startup (or at 4x if that comes first).
- Liberty itself logs "Expected value to be of type number, but found null"
  at map zoom >= ~7.7. It comes from the stock style (verified on a plain
  Liberty page) and is harmless.

Routes are drawn with:
- Color: `colorForYear(mean_year)`, a rank-based 7-stop palette (see below).
- Width: `lwFor(count)`, by number of ancestors on the route.
- `family_group` (spouses, or parent and child, with the same move within 3
  years, found by build_family_tags.py) is only a tooltip note, "relatives with
  the same move in the same years". It was drawn as a twin stroke labelled
  "confirmed family traveling together" until 2026-09-25; James dropped it:
  it's inferred from dates and sees only direct ancestors. The legend now
  shows just the colour scale and, in likely routes, the band.
- `oscillation` (repeated back-and-forth between nearby towns): an arrowhead
  at each end and a "↔" tooltip. (It was also dashed until 2026-09-25;
  James dropped the dashes.)
- Arrowheads at the destination.
- Below zoom 4.5 (`AGGREGATE_ZOOM_THRESHOLD`), routes that belong to a
  cluster with at least 2 visible members are hidden and the cluster band is
  drawn instead.

Likely routes (added 2026-09-25, James's idea; the default view; the
"Likely routes" layer checkbox, see "Layers" below):
- Moves follow the way people travelled in their year: period roads,
  rivers, canals and coastal sea lanes; railroads (from the year each line
  opened to 1955); US and Canadian highways from 1920; Interstates from
  1960; and (since 2026-09-25) ocean crossings: overland to a real port
  (connections never end at a '~' waypoint at sea), then sea lanes: the
  northern Atlantic route, the trade-wind route via Madeira (cheapest under
  sail): by Barbados and Jamaica for the Caribbean, north of the Antilles and
  the Old Bahama Channel past Havana for the Gulf; the direct crossing to
  the Bahamas and the Gulf (steamships, from 1840); the Gulf of St.
  Lawrence (turning in off Cape Race); the Pacific coast (Pacific Mail),
  the Panama Railroad (1855) and the Aspinwall steamers by Jamaica; the
  Channel, North Sea and Irish Sea. Open sea costs half a coastal packet.
  Europe: the Rhine and Seine, roads from Bern and Basel to Paris and Le
  Havre, and railways (Natural Earth, dated by country in modern.py). Air
  travel is deliberately not modelled (James).
- Hand-authored part: `pipeline/corridors/network.py` (nodes are real
  towns, fords, gaps; roads are smooth curves through them; rivers are
  Natural Earth centerlines; each corridor has years in use, rivers an
  `upstream_from` year for steamboats; `CLOSED` shuts places in some years,
  e.g. British-occupied New York City 1776-83; `FORCED` pins moves whose
  route the family's research knows or the period's usual route is clear,
  with a note shown in the tooltip (now: Abigail Leonard, Maine to Henderson
  KY 1810, overland the way Franklin County "Ohio fever" families went, then
  down the Ohio); before steamboats (`upstream_from`) rivers can be taken
  upstream at a keelboat's cost, 1.3 (e.g. Joseph McDowell up the Ohio,
  1781; James, 2026-09-27); the coast road through Maine (Hallowell to
  Boston) was added then too; corridors marked `private` are used
  only by forced moves and military legs that name them). Railroads and highways:
  `pipeline/corridors/modern.py` (Atack's historical railroad GIS; Natural
  Earth roads, which it nodes itself, since NE doesn't split roads at
  junctions), read with `shapefile.py` (stdlib shapefile/dbf reader and
  inverse Albers). `build_network.py` writes both committed outputs,
  `network.json` and `modern_network.json.gz` (~2 MB); it needs
  `pipeline/basemap/cache/` and is rerun only after editing those files.
- The router (`build_corridor_routes.py`, stage 8, ~10 s) is an A* search
  over (node, by land / water / rail) with per-mode, per-era costs,
  boarding costs for boats and trains, and guards (detour limit, share on
  the network). Towns on the hand-made network link to the nearest station
  and highway. It skips moves under 30 km; moves of 30-80 km (since 2026-10-05, James) go by road or
  highway only, at most 1.6x direct (+10 km), else stay direct lines; a route of nothing but connector
  links doesn't count. An ocean crossing from a place known only as a country ("England") goes straight
  to a port (REGION_PORT_KM), never along a road through the middle of it. Sea lanes are drawn as smooth
  curves in Mercator, branches leaving tangentially, straight only where a curve would cross land
  (build_network.py, 2026-10-05). Places known only as a state or
  country ("Virginia", "Germany") are routed from where the map puts them
  (connecting up to 400 km) and flagged `a: 1`; the tooltip says it's
  approximate. If the cheapest path breaks the detour guard by going round
  by sea, it retries over land. A*'s estimate (MIN_COST_PER_KM) must stay
  at or below the cheapest real cost per km, or it misses the best path
  (this bit once, when sea costs were halved).
- Output: the network stretches used are merged into runs shared by the
  same routes (so one band each) and simplified; ~370 KB in data.js.
- Drawing: each route keeps its own short links to and from the network
  (in the `routes` layers) and its arrowhead; each run is one band
  (`bundles`, over a pale `bundle-casings`): as wide as a cluster band for
  that many ancestors, split lengthwise into one stripe per route in its
  colour, oldest first (`bundleFeatures`). Hovering a band names it (road,
  river, railroad company as built, highway number) and lists its routes;
  clicking opens the route picker. Focused threads use the routed path
  for their moves (`segVia`, keyed by coordinates + year). Routed moves
  leave the cluster bands in this view. The map's attribution credits
  Atack and Natural Earth.
- These are inferences, not evidence, and the page says so. James reviews
  the routed list in `pipeline/logs/build_corridor_routes.log`.
- 2026-09-25: the old single-waypoint corridors in `rebuild_all_data.py`
  (all VA/NC/MD/TN -> KY moves bent through one Cumberland Gap point,
  PA <-> VA through Staunton) were retired; the direct view draws those as
  plain arcs now. The maritime waypoints (Panama voyage) and NY <-> MI via
  Toledo remain.

Layers (since 2026-09-27; James's design): the legend has four checkboxes,
each remembered per browser: Likely routes, Known movements only (the old
"Direct lines"), Military service, Notable events. All but Known movements
only are on by default (James, 2026-09-27). Likely and Known
are the same moves drawn two ways: both on draws the likely routes with the
known lines faint and dashed underneath (`routes-ghost`); both off draws no
moves. URL: `?lines=likely|direct`, `?known=1`, `?military=1`, `?notable=1`.
The page is titled "Family History, Visualized" (not "Migration Lines to X");
Family journey's search box reads "Show family history of...".

Legend (James, 2026-09-27): each layer's checkbox has its key directly
under it, shown only while it's checked (CSS `.layer-toggle[aria-pressed=false]
+ .sub`); the year colour bar is always at the bottom, "colour = year, on
every layer". Swatches are inline SVG filled with `#yeargrad` (the palette as
a gradient; rects, not lines: a gradient can't paint a zero-height line box).

Colour = year everywhere: routes, military legs and stops (the year of the
stop), battles and notable events all use `colorForYear`. Military service
stays distinct by being dotted (round caps, `line-dasharray [0, 1.7]`; James
chose dots over a barred line, a double line and chevrons, 2026-09-27, from a
side-by-side render); basis: documented larger dots, his regiment's smaller,
family account faded, a guess dashed. Battles (`battles` layer): crossed swords (SDF `swordsDist`), one per
battle, from stops tagged in `pipeline/military/battles.py` (stage 9 adds
`b`, `bd` to MILITARY stops and fails if an entry matches no stop); hover
lists who was there, click pins it in a MapLibre popup (`battleHTML`), each
man with relationship, unit and basis. 48 battles; six ancestors at Monmouth.

Notable events: SDF icons in the year's colour with a white halo (so they
don't read as place dots): filled star = event, hollow star = family story,
anchor = arrival in America. An event with `on=(pid, year, fraction)` in
events.py (Thomas "the Seagull" Green's birth aboard the Speedwell, 1635)
is pinned partway along that person's route as drawn (`r`, `f` in NOTABLE;
`pointAlongLL` on the likely or direct path), shown for the target's ancestors;
Life journey always shows the chosen person's. The tooltip gives the date,
place, text, ship, the people with their relationship to the current target
(computed from GRAPH, sex from NOTABLE.sex: "<root>'s 12th
great-grandfather"; James's document counts from James, one generation less)
and the source. Hand-written arrivals replace the automatic one for the same
people within two years. The events are still drawn as movements too.

Military service on the page: on by default; the legend's "Military
service" checkbox (remembered per browser; `?military=1|0` overrides) shows
the service of every ancestor of the current target. Life journey always
shows the chosen person's own service (`lifePerson`) and fits the view to
it. Olive-green lines, darker and wider for "documented for him", brown for
family accounts, dashed for a guess; hover a line or stop for the place,
date, basis, unit and source. Clicks on it do nothing else.

Relevance: `setTarget(person)` computes `TARGET_ANCESTOR_SET`. A route is
drawn if any of its `anchor_ids` is in that set. A route bundles everyone in
the root's tree who made that move, so `routeView(i)` (cached per target)
gives the route as the target sees it: only the target's ancestors' names,
count, years and mean year, from their PERSON_LEGS; colour, width, stripes,
cluster totals, tooltips and the route picker all use it (since 2026-09-25;
before, choosing one living relative still listed Joseph Stoneham on New York ->
Cincinnati). `recomputeClusterVisibility()`
runs once per target change.

Modes (`#search-modes` buttons, `searchMode`):
- **Family journey** (default): choose a target person; shows the routes of
  that person's ancestors converging on them. The default target is the root person.
- **Life journey**: one person's own legs from `PERSON_LEGS`.
- **Path between**: the genealogical path between two people (`findPath` /
  `assemblePath`), with status text in `#path-status`.
- **Time period**: from/to year inputs, a play button that steps a window
  2 years every 200 ms across the data's year range, and an optional person
  (`#era-person-*`, which sets the target). Since 2026-09-27 it's a filter on
  everything drawn (`ERA`, `setEra`, `inEra`, `routeInEra`): moves whose
  target-side years overlap the period, military stops and legs dated in it,
  notable events in it; the layer checkboxes still apply. (Before, it drew
  every leg in range as a focused thread of direct arcs.) Leaving the mode
  clears it.
- The military and notable layers follow the mode: Life journey shows only
  the chosen person's service and events; Surname only that surname's
  (`SURNAME_SET`), and the view fits them too (James, 2026-09-27).
- **Surname**: filter routes by surname.

Interaction:
- Hover: `handleHover` → hit-test clusters and routes
  (`queryRenderedFeatures`) → tooltips. No hover mid-gesture.
- Click: `handleClick` → a route picker if several overlap, otherwise focus
  the route's generational thread to the target (`focusThread`,
  `renderFocusedChain`), with `#focus-panel` and a dropdown; everything else
  dims.
- Zoom buttons `#zoomIn/#zoomOut/#zoomReset`, level shown in `#zoomLevel`;
  wheel, pinch and drag are MapLibre's own.

Color scale (settled 2026-09-24 after several rounds; don't change without
asking James):
- Stops, oldest → newest: `#0f8a7a #2050d6 #8033d6 #e0359e #f0453f #ff8c1a #e8c020`
  (teal → blue → violet → magenta → red → orange → gold).
- Rank/percentile mapping (`rankT`): a year's color reflects its position
  among all route years, not its place in 1545–2026. About half the routes
  fall in 1750–1870; a linear scale squeezed them into one hue.
- The legend gradient (`#cbGradientCanvas`) is painted from the same
  function, running by year left to right. Its labels are round century
  ticks (1600, 1700, ...) placed by year; the header's year range is derived
  from the data. (James chose ticks 2026-09-25; the old min/median/max labels
  looked arbitrary.)
- Rejected, for the record: RdYlBu (its pale-yellow midpoint vanished on
  the tan basemap) and viridis. The blue/teal end is fine on Liberty's
  blue water (James, 2026-09-25).

Data formats (all coordinates in projected units):
- ROUTES[i]: `id, curve, count, mean_year, min_year, max_year, from, to,
  people[], anchor, anchor_ids[], family_group`, optionally `cluster` and
  `oscillation`. `curve` is either
  `{mode:"bow", x1,y1,cx,cy,x2,y2}` (quadratic arc) or
  `{mode:"path", coords:[[x,y],...]}` (ocean crossings and other waypointed
  routes).
- CLUSTERS[i]: `id, curve, count, mean_year, min_year, max_year, from, to,
  members[]` (indices into ROUTES).
- PLACES[i]: `label, x, y, touches, tier` (1–3; drives label priority).
- SEARCH_INDEX[i]: `id, name, birt, has_moves, has_place`.
- GRAPH: `{james_id (actually the root person's id), sibling_ids, people:{id:
  {name, surname, by (birth year), bplace, bx, by_y, fx, fy, fplace?, parents[]}}}`.
- PERSON_LEGS: `{id: [{from, to, year, x1,y1,x2,y2, cx,cy, ocean?, waypts?}]}`.
- CORRIDORS: `{edges: [{name, mode, c: [[x, y], ...]}], routes: {route
  index: {e: [±(edge index + 1)], h: [[x, y]...], t: [[x, y]...]}}, legs:
  {"x1,y1,x2,y2,year" (coordinates ×100, rounded): same}}`. `e` lists the
  edges in travel order (negative = walked b → a); `h`/`t` are the links
  from the documented place to the network and back.
- MILITARY: `{pid: [{war, unit, summary, sources: [...], stops: [{l, x, y,
  d (date text), c (basis), n?}], legs: [{i (index of the stop it ends at),
  c, p: [[x, y], ...], via? (corridors taken)}]}]}`.
- NOTABLE: `{sex: {pid: 'M'|'F'} (every ancestor), events: [{p: [pids], d:
  date text, y: year, t: text, l: place, x, y2 (projected), k:
  'event'|'arrival'|'story', s: source, sh?: ship, r?: route index, f?:
  fraction along it}]}`.
- MILITARY stops may carry `b` (battle name) and `bd` (its date).
- VB (the default view box) is also static in `data.js`. BASEMAP and
  REF_CITIES were dropped with the MapLibre page; `legacy.html` keeps its
  inline copies.
- `basemap/county_lines.js` (COUNTY_LINES: `{quant, lines}`) and
  `basemap/fallback.js` (FALLBACK_MAP: `{quant, land, lakes, borders,
  rivers}`): each shape a flat `[lon0, lat0, dlon, dlat, ...]` in units of
  `quant` degrees.

Scale: 1,014 routes, 65 clusters, 522 places, 1,282 people, 648 of them with
movement (1,518 legs). That's small; if the map feels slow, look at how it's
drawn, not how much it draws.

## Hard-won rules

1. The data arrays in `data.js` are generated. Regenerate with the pipeline
   and `write_data_js.py`. Never hand-edit or string-splice them. (On
   2026-09-23 a splice silently lost to stale duplicate keys and shipped
   broken data.) `basemap/` is generated too: rebuild it, don't edit it.
2. Before shipping data changes, run `diff_shipped.py` against the live
   `data.js`. Everyone who matched before must still match, and every
   difference needs an explanation.
3. Check in a real browser before pushing: `tools/check_page.py`, then look
   at the screenshot. Checking data alone isn't enough. For rendering
   changes also run `tools/parity_check.py --content-only` against the live
   page or the previous commit, and profile on James's laptop with
   `tools/profile_gestures.py` (compare with the previous commit).
4. GEDCOM individual IDs (`@I...@`) are stable across exports. Family IDs
   (`@F...@`) change every export.
5. A GEDCOM person can have several NAME records. A blank one mustn't
   overwrite a real name (this once hid Daniel Baskett from search). Fixed in
   stages 1 and 2.
6. Don't assume. Read the file, run the code, check the output.
7. Performance numbers from one run are noise-prone on his laptop
   (sporadic 33 ms frames at 1× regardless of code). Compare versions with
   alternating repeated runs before concluding anything.

Geocoder guard (2026-09-27): a bare-name fallback never lands on the other
side of the Atlantic from the country the place names, and "New England" no
longer reads as the country England. It had put Southampton, Hampshire,
England on Long Island (Thomas Green's 1635 voyage), Bremen, Germany in
Kentucky and Westbury-on-Trym, Gloucester, England in Gloucester Co., VA
(the last gave Margaret Barker a false crossing; she now has no move).

## Known issues and state (2026-09-25)

- Geocoder recovery pins (`RAW_GROUND_TRUTH` in geocoder.py) reproduced the
  lost pre-recovery map, mistakes included. On 2026-09-25 the 85 pins that
  were coarser than the rules (a county dropped, "Harris, Georgia" shown as
  "Georgia", Seeland villages shown as Bern) were removed, and the rules now
  fold wards, militia districts and survey townships into their town or
  county (SUB_TOWN_RE). 74 people's journeys sharpened, mostly the
  Georgia/Alabama and Bern families. The remaining pins agree with or refine
  the rules.
- Mary Godbey, Henry Baskett and Sarah Trigg have only one place each in
  the tree, so they show as birthplace dots with no journey. That's missing
  data, not a bug. Adding residences in the tree would fix it.
- The background map depends on OpenFreeMap (a free community service). If
  it goes away for good, the fallback keeps the map usable; swapping
  `STYLE_URL` for another MapLibre style is the real fix.
- `legacy.html`, the pre-rebuild page, was removed from the site 2026-09-27 (its inline data named living family); recover it with `git show b84343f:legacy.html`.

## Recent research that shaped the current data (context only)

In September 2026 James established, from Cumberland and Goochland County
records, that Thomas Baskett (b. ~1739, d. 1773 Cumberland) was the son of
Daniel Baskett and Mary Godbey. The long-assumed "Thomas Baskett Sr.
(b. 1716)" was removed from the tree; `tools/check_page.py` checks that he
stays gone. The Godbey line runs back to Thomas Godbey Sr., who sailed on the
Sea Venture: Plymouth → Bermuda (wrecked 1609) → Jamestown (1610).

## Front page (index.html; 2026-12-14, concept A "stories first" of the site rethink, James)

Plan: https://claude.ai/artifact/QBxakKKUiwhwbTWPTDceLt (mockups in mockups/rethink/, untracked). James dropped the Ask
page, its box and its menu item; the menu is Home, People, Map, Tree, About. ask.js stays: person.html uses
Ask.relationTo and Ask.person (check_ext.py checks the relationship line there). The front page: a story of the day
(same all day, "Another story" steps on), three doors (people.html?photo=1, the map, people.html?served=1; People ticks
a filter named in the link), four "Did you know?" cards from different centuries plus "All the stories", and the
centuries strip (map.html?era=1700-1799 opens Time period on those years). The stories are hooks.js, from
pipeline/media/hooks.py via `python pipeline/media/build_hooks.py` (only approved=True; fails on a family story, the
living, anyone born from 1926 (or undated after 1850), a source not matched exactly once, quoted words not in the
source, a missing picture; `--review DIR` writes a page of the hooks awaiting approval beside their sources for James;
sources: notable events, military summaries, battles, quotes.py). 87 hooks, all approved 2026-12-14 (33, then 54). Every picture belongs to the person,
event or battle it is shown with. img/map-teaser.jpg is a still of the map (OSM credit on the card). Next steps of the
rethink: person page top (moments, small life map), People collections and faces, the map's first view with "Try this"
story buttons, About links, phone bottom bar.

## The shell (app.js; stage 1, 2026-12-22; James approved the plan the same day)

Plan: https://claude.ai/artifact/6UQ13e4DHcftS6DBS7J8DX. The site was six separate documents, so every click on
the menu threw away the whole running page -- 1.9 MB of data.js, already parsed -- and built a new one from
nothing. That is also why the browser's own cross-document cross-fade could not work here (the reason is recorded
in site-head.css). The shell is one document that loads the data once and swaps what is inside it.

- URLs do not change. The shell pushes the addresses the site has always had (index.html, about.html), and each
  of those files is still on disk as an entry into the shell, so every link ever shared still opens the right
  thing. An entry document names its view (`<body data-view="home">`), links that view's script and stylesheet
  itself (no waterfall on arrival), and holds `<main id="view">`.
- **Stage 1 holds Home and About only.** Map, Tree, People and Person are still documents of their own:
  `App.resolve()` returns null for them and the click is left alone, so those links navigate for real exactly as
  before. They move in later stages (people/person, tree, map, then the transitions and the fan view).
- A view is `HMViews.<name>` = `{ title, page, prepare?, html(), mount(el), unmount?() }` in `views/<name>.js`,
  with `views/<name>.css` scoped to `.v-<name>` (the view's own `<main>`), so two views can both call a thing a
  `.card` without reaching into each other. `prepare()` loads what the view needs (hooks.js for Home) **before**
  the swap, so what cross-fades in is the finished page, not an empty frame.
- `app.js` sits ABOVE data.js in the entry documents on purpose: `html()` needs no data, so the markup goes in
  while the page is still parsing and the page does not jump when the data lands behind it. `mount()` waits for
  DOMContentLoaded. (Putting app.js below data.js cost 0.03 of layout shift on About; above it, 0.0002.)
- Measured 2026-12-22, cold loads at 1024 px with `Cache-Control: no-store`: About 0.0002, Home 0.0057 layout
  shift (unchanged from before the shell). A view swap is 10-28 ms of work plus the 220 ms cross-fade.
- Two guards, both from things that actually went wrong: only the newest navigation may paint (two clicks 30 ms
  apart could otherwise paint in the wrong order), and after the swap the shell checks that the view matches the
  URL and paints without the animation if the browser dropped the transition's callback.
- Small changes the shell needed elsewhere: `Family.onChange` hands back a remover (a view mounts many times in
  one visit); `Family.script` loads each file once (going to About and away and back before media.js landed
  appended a second tag); `window.HMperiodFigures(root)` so period figures can be filled per view; and
  `window.HMsetPage(name)` in header.js so the current section can be set after the header is painted.

## Ask engine (ask.js; 2026-09-29, James's idea, modelled on america.gov; its page was removed 2026-12-14)

A big serif greeting, one question box with rotating examples, a random wall of 16 portraits. No AI
model (James chose "A": answers only from the data; a Claude-backed version would need a server holding
an API key, e.g. a Cloudflare Worker, and was left for later). ask.js matches each question against
patterns (relationship, born/died/where, served in a war, which ancestors served / were born in X /
came on a ship, parents/spouse/children, earliest ancestor, how many ancestors, who is X) and answers
from GRAPH, PROFILES, MILITARY, NOTABLE and RELATIVES (loaded on first use). Names match by words,
prefixes and common nicknames; namesakes get a "which one?" choice. "Who are you" is remembered per
browser (`hm-ask-me`: {k, g, s?}): yourself (living people only after the family password), or a
descendant of someone (g generations down; a chosen parent counts with their spouse). Answers say when
they count through one line only. Relationship terms: Ancestry style (2nd great-grandfather, 1st cousin
twice removed, grandnephew, half-); no blood link: spouse of a relative, a spouse's relative, or the
shortest chain through marriages. Without an identity, "my ancestors" questions count from the root person.

Ask engine, second pass (2026-09-29, James: "a LOT of questions"): tools/ask_questions.txt holds ~365
questions (all answered or "which one?" as of that date); run tools/check_ask.py after any change and read
the answers, not just the counts. Order of handlers in answer(): help/about, relationships, your own lines
(grandparents, father's father, paternal/maternal line, "for how many generations has my family been in X"),
superlatives and eras, names and surnames, casual noun phrases ("irish ancestors"), group questions
(groupQuestion: met/knew someone, wars, battles, born/died/lived/came from/alive, ships, immigrants, topics),
then one named person in any word order (personIntent). Regions (REGIONS) are county/town lists per state
and say which counties they count; countries carry their regions (COUNTRY: "Siselen, Bern" is Switzerland).
Topic searches (TOPICS) look through notes, stories, the tree's events, service and notable events, show the
matching passage, and say they're mentions, not proof; source titles count only where the title is evidence
(Magna Carta/Plantagenet genealogies, Quaker meeting records, probate files, obituaries). James's context
lines in notes ("X was President ... Y was Governor", "Born in reign of ...") are ignored. "May have met
George Washington": military stops at places and years he commanded in person, or records naming the
general or service under him. Lessons: a mention isn't an event (John Speer Jr.'s record names the Pigeon
Roost massacre; he wasn't killed), and a word inside a name isn't a topic (King Philip's War, Prince George's Co.).

## Viewing as (viewer.js; 2026-10-02, James's design)

One "who are you" for the whole site, set only from the "Viewing as" button in each page's header (next to
the lock) and remembered per browser (`hm-viewer`; it replaced the Ask page's own `hm-ask-me` and the People
page's "Viewing from" box). Looking someone up on a page never changes it (James). The picker searches
everyone in relatives.js: "This is me" (living people once the family password is entered) or "my parent /
grandparent / great-grandparent" (a parent counts with their spouse). Stored: {k, g, s?, n, lv?, m, o}; `m` is
the person on the map the pages start from (the viewer, or their nearest ancestor in GRAPH), `o` the
generations between. Map: default target `Viewer.mapId()`; tree: default root; People: relationships counted
from them ("your 3rd great-grandfather", offset by `o`); Ask: "my ancestors" and "how am I related". A link
that names someone (?target=, #root=, #from=) wins for that visit. Until someone chooses, everything counts
from the root person. Limit: someone off the map (Tommy Baskett) starts the map and tree from one nearest ancestor
(Walker Baskett), so the other spouse's lines there aren't included until "see my map" is built.

Benjamin Askew (b. 1747; 2026-10-02): Revolutionary service (a note: an Aug 1783 pay voucher, cited by the
NCGenWeb Jones County article, not seen; "under Gen. Anthony Wayne" is family account) and two family stories
from his great-grandson's 1926 account (the picket swimming the river; the captured camp and its Jamaica rum).

Arrowheads are capped at 17 px (2026-10-02): 21 people between Birmingham and Jefferson Co. drew 32 px heads.

Site name (2026-10-02, James): "Hitchcock Family History" in every page's header (top left, links to the Ask page), the tab
titles, the About footer and the contact form's sender name. It replaced "Family History, Visualized". The map's tab title is
"Family History of X" when someone is chosen; its hidden h1 (#page-title) is kept for setTarget() and screen readers.

Phones (2026-10-02, James): on screens up to 700 px the map's search/modes panel and its legend start closed behind two
buttons ("Search & views", "Legend & layers"; `body.m-search-open` / `m-legend-open`), one open at a time, closed by a tap on the
map; the mouse hints are hidden and the map credits keep clear of the Legend button. Desktop is unchanged.

Gazetteer fallback (2026-10-02): geocoder.py falls back, after its hand tables and their name-only fallbacks, to gazetteer.json.gz
(build_gazetteer.py: US Census places and county centres, Natural Earth places abroad; committed, so rebuilds match on any
machine). A town must be in the state the place names and within 90 km of the county it names; a name that is both a county and
a far-off town reads as the county ("Gordon, Georgia"). Stage 3 drops residences dated after the death. Live since 2026-10-02:
55 ancestors' journeys changed (census wards to their towns, fewer false back-and-forth moves, Provincetown before Plymouth).

## Cousins' maps: the extended data (2026-10-02, James)

Any descendant of the root person's 3rd great-grandparents (545 people in export 17) can view the site as themselves: their
own ancestors on the map, the tree rooted at them, relationships counted from them. That needs their other lines too,
so the extended set (`pipeline/project/extset.py`) is those descendants plus all their ancestors: 928 people beyond the
core, 2,212 in all.

- Two passes, one runner: `GEDCOM=... HM_PASSPHRASE=... bash pipeline/project/run_extended.sh`. Pass 1 (`HM_EXT=1`) runs
  the whole pipeline over core + extended and writes `data_ext.js` and `profiles_ext.js`; pass 2 is the ordinary core run
  (`data.js`, `profiles.js`, `relatives.js`, `private_photos.js`), last, so the output on disk is the core's.
  `write_data_js.py` refuses to write a file from the wrong pass. The core `data.js` is unaffected by any of this.
- Pages: an inline loader in every page picks `data_ext.js` instead of `data.js` when the saved "Viewing as" choice has
  `ext: 1` (`window.HM_EXT`); profiles likewise. Ordinary visitors never download the extended files. `viewer.js` sets
  `ext` when the person the pages start from is in `RELATIVES.x` (the extended ids), and reloads the page when that
  changes. "A child of X and Y" starts from any child of that couple in the data (the same ancestors).
- Privacy: living cousins (no death record; born from 1926 or undated) are "Private" like the immediate family, AND
  stage 3 draws no moves of theirs at all (James). 413 at present. The writer's leak check is strict for the core's
  living; for cousins a name counts as leaked unless every appearance is a dead namesake's.
- Living people named in the tree's own notes or event titles are replaced with "a living relative" in what is
  published, core included (a note on George Pardee Jr. named three living cousins). Only people with a birth date
  from 1926; a sentence that carries a pre-1900 year is left alone (a namesake in an old quotation).
- `tools/check_ext.py` is the smoke test: views the site as a cousin, checks the map, tree, People and Ask, and back.
- Not researched for cousins' other lines: military itineraries, battles, notable events (direct ancestors only).

## One look (step 1 of the redesign, 2026-11-29; James chose "the person at the centre")

The plan (five steps, each live on its own): one look; a page for every person (person.html); a family-centred tree over
everyone in relatives.js; the map's first view; a new front page and phones. Plan page:
https://claude.ai/artifact/Rihv5nd8HWGicH15qMNhee

- One header for every page, written by header.js into `<header class="site-head" data-page="...">` (the page keeps only
  its Viewing as and lock slots; the map keeps its hidden #page-title and its own lock). Sections in James's order:
  People, Map, Tree, Ask, About (since 2026-12-14: Home, People, Map, Tree, About); the name links to the front page. "Find a person" searches GRAPH (the
  living only once unlocked) and opens the map profile (map.html#p=) until person.html exists.
- site-head.css (every page, the map too): Source Serif 4 as --font-display, the type scale (--t-xs 12 px to --t-2xl),
  the header, the lock and Viewing as buttons. site.css: the rest, for the pages other than the map (its global
  `a { color: inherit }` would change the map's links, so the map doesn't load it).
- Nothing under 12 px on Ask, People, About and the header. Still smaller, on purpose until their steps: the tree's
  cards (step 3) and the map's own panels and legend (step 4).
- Phones (up to 820 px): name, search, Viewing as and lock (as icons) on one row, the sections on a second. Up to
  1120 px Viewing as and the lock are icons too, and the search box shrinks before the name or sections do.
- The tree is on a light background now (#f2ead7); its layout is unchanged until step 3.

## Person pages (step 2a of the redesign, 2026-11-29)

- person.html#p=<id>: a page for anyone in the GEDCOM. People on the map get the full page from profile.js (the same
  pieces as the map's panel: the hand-written story, the research bio once unlocked or a note while locked, the
  summary from the facts, family stories, notes, timeline, service, moments in history, records; facts and family in
  the side box). Anyone else gets a short page from relatives.js via ask.js (`Ask.person`): names, years, parents,
  spouses, children. The living show only "Private" while locked (tools/check_person.py checks all of them on the map
  and 60 off it).
- The relationship line comes from the Ask engine (`Ask.relationTo`: cousins, in-laws, "removed"), counted from the
  "Viewing as" person, else plain ("Great-grandfather") as People says it.
- Every profile link now opens person.html: People, the tree's panel ("Open their page"), Ask's answers (everyone,
  not only people on the map), About's and the Ask page's portraits, and "Find a person" in the header, which searches
  the whole tree (relatives.js loads on the first keystroke; people on the map first). The map's panel stays, with a
  "Full page" button; links inside the map still open the panel. Step 2b: the map's short card, the small life map,
  old map.html#p= links forwarded.
- Off-map children and siblings in the side box are linked by matching name and years against relatives.js.
- The 10 pilot research bios went live the same day (commit 47cc482). One family story was removed: a Senate staff
  card filed under Mary Gene "Jean" Baskett belongs to her living daughter (James); the writer's leak check caught it.
- Family stories are shown only with the family password (James, 2026-11-29; they were public for about an hour, and
  remain in git history from commit 47cc482). write_data_js.py takes `an` out of the public profiles and encrypts
  them into private_stories.js (STORIES_INDEX in the clear says who has any; PRIVATE_STORIES encrypted); it fails if
  any story text reaches a public file. Pages load and decrypt it only once unlocked (Profile.loadStories); while
  locked a profile with stories shows a one-line note.
- The living got no research notes even behind the password (James, 2026-11-29: the long notes on his own page
  "should not be there"), and since 2026-12-27 nobody does: research notes are not published at all. They are the
  tree's own NOTE lines -- working thoughts, open questions, suppositions -- and 189 of them on 148 people went out
  verbatim until then, including one headed "PRIVATE RESEARCH NOTE". The deciding measurement: 147 of those 148
  people have a research bio written from the records, and the median note already had about half its wording in
  that bio; what the bios left out was the reasoning, which the no-notes-in-bios rule had excluded on purpose.
  Nothing is lost -- the notes stay in James's Ancestry tree and the genealogy-research dossiers and ledger.
  build_profiles.py no longer gathers `nt`; write_data_js.py also drops any found in an older
  profiles_prepared.json, which is what let the change ship without rerunning the GEDCOM stages. Gone with it:
  Profile.notes() and the People page's "researched" pill, which filtered on exactly those 148. ask.js still reads
  `p.nt` for its retired topic search and now finds none. Anne Loughead (@I242818659727@) is the one person whose
  note was her only research text; James decided against a bio for her (2026-12-27). Briefly, the same day, the notes were encrypted into
  private_notes.js instead -- that approach is in git history only.

## Historical pictures (step 1 of the image plan, 2026-12-12; James approved the plan)

- `pipeline/media/images.py` lists each picture: the battle, ship or event (year, phrase from its NOTABLE text) it belongs
  to, title, maker, date made, `later` (the year, for artwork made after the event; the page says "Artist's
  impression, <year>"), institution, item page and rights. `python pipeline/media/build_media.py` checks every entry
  against battles.py and NOTABLE (nothing from 1926 on; never Ancestry, Find a Grave, FamilySearch or Fold3), downloads
  into `pipeline/media/cache/` (git-ignored), writes `media/<slug>.jpg` (at most 640x720) and `media.js` (MEDIA).
  No GEDCOM or password needed. Wikimedia: request its standard thumbnail widths (1280px-) with the site's user agent.
- Public domain / CC0 only until the map-layer step. Rights were checked in each file's Commons record or the Met's API
  (loc.gov blocks automated reads with a Cloudflare check). No maps here: old maps wait for the map layer (last step).
- map.html shows the picture only in pinned (clicked) battle and notable-event popups, with a credit link; arrivals use
  the ship's picture (`sh`). `fitPopup` pans the map so a tall popup stays on screen.
- Since 2026-12-12 (James): CC BY / CC BY-SA allowed (credited, licence linked); copyrighted pictures only embedded
  from the owner's server (`embed=True`), never copied. Place pictures (`place=` a PERSON_LEGS name) show when a town's
  dot, or the events at it, is clicked, and on person pages ("Places they knew", profile.js `places`). 207 pictures:
  44 battles, 3 ships, 19 events, 141 of 126 places. Map clicks check battles, events, places, then service lines.
- loc.gov passes its Cloudflare check in James's Chrome: search there (item ?fo=json gives rights and files; the
  image server tile.loc.gov answers plain requests).
- Person pages (2026-12-12): "Places they knew" lists every place in their timeline, oldest first, pictured where
  media.js has a picture (by name, else the nearest within 0.08 projected units), the rest under "Also:" (James: the
  first version showed only pictured places and looked arbitrary). A place picture may be used for any place that is a
  dot on the public map. "Their own words": pipeline/media/quotes.py (14 people, public sources only, checked word for
  word; family letters stay behind the password). "Their own documents": pipeline/media/documents.py (NARA pages, 27
  men). Birth-week newspaper: pipeline/media/find_newspapers.py asks loc.gov's Chronicling America for a front page
  from the week of a full birth date in a US state, 1777-1925 (their state that week, else within 15 days, else
  another state that week, which the page says) -> newspapers.json (121 of 160 found); slow (8 s apart) because
  loc.gov answers 525 under load. Shown from tile.loc.gov's IIIF server, not copied.
- Era strip (2026-12-13): in Time period mode a card over the map gives the decade in the middle of the period, a
  line of general history and a picture already on the site (pipeline/media/eras.py -> MEDIA.d; build_media.py fails
  if a picture isn't one of the site's), and "In the family": the target's ancestors' moves that decade and up to
  two of their notable events. On phones it is one line under the Search button, tapped open.
- Paper and period pictures (2026-12-13, step 9 of the image plan): site.css gives the pages other than the map a
  warmer paper with a faint grain and puts pictures in a double-ruled frame. About and People open with a period
  picture beside the heading (`<figure class="period" data-f="media/...">`, filled by site.js from media.js, so the
  credit comes from images.py); People hides it under 900 px. Person pages show neither a decade line nor the birth-week
  newspaper (both tried and dropped, James 2026-12-13: history on a person page has to be about them or where they
  lived). The newspapers stay in media.js (MEDIA.n) and profile.js keeps newspaper(), unused. The map's own panels wait for step 4 of the redesign.
