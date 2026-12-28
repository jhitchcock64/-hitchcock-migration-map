// The tree: a fan of ancestors, and a pedigree chart of the same walk.
//
// James asked for the map's year gradient to carry onto the fan, and that is the organising idea here:
// a wedge is coloured by the year its person was born, on exactly the scale the routes, the centuries
// strip and the timeline use (years.js). So the fan reads as time as well as descent -- the teal middle
// of the outer rings is the seventeenth century, the gold near the centre is living memory.
//
// Both modes walk the same parent sets as tree.html does, including Ancestry's adopted / step / guardian
// links, with the same rule: the birth set is shown first and the others are a switch, because a general
// "birth only" rule would drop 58 people from the tree.
(function () {
  const TAU = Math.PI * 2;
  const REL = { adopted: "adoptive", guardian: "guardian", step: "step", foster: "foster" };

  let root = null, gens = 60, useBirth = true, host = null, hoverPid = null;

  const P = () => GRAPH.people;
  const person = pid => P()[pid] || null;

  // Which parents to walk through. psets are written birth-first, so index 0 is the birth set and the
  // switch moves to whatever Ancestry recorded instead.
  function parentsOf(pid) {
    const p = person(pid);
    if (!p) return [];
    const ps = p.psets;
    if (!ps || !ps.length) return (p.parents || []).filter(q => P()[q]);
    const k = useBirth ? 0 : Math.min(1, ps.length - 1);
    return (ps[k].p || []).filter(q => P()[q]);
  }
  function setLabel(pid) {
    const ps = (person(pid) || {}).psets;
    if (!ps || ps.length < 2) return "";
    const k = useBirth ? 0 : Math.min(1, ps.length - 1);
    return ps[k].r === "birth" ? "birth parents" : (REL[ps[k].r] || ps[k].r);
  }

  // The fan is a true fan to this depth; see deeper() for what lies beyond it. It is also what the
  // fitted view is sized to, so one line going back to 1100 does not shrink everybody else.
  const TRUE_FAN = 18;

  // The fan's slots: generation g holds 2^g places, father's line clockwise from the top.
  function pair(pid) {
    const par = parentsOf(pid);
    // father first where the data says which is which, so the two halves stay consistent
    const f = par.find(q => (Family.sex ? Family.sex(q) : "") === "M");
    const m = par.find(q => q !== f);
    return [f || par[0], m || (f ? null : par[1])];
  }
  function walk() {
    const slots = [];
    const put = (pid, g, i) => {
      if (!pid || g > Math.min(gens, TRUE_FAN)) return;
      (slots[g] = slots[g] || [])[i] = pid;
      if (g === Math.min(gens, TRUE_FAN)) return;
      const [f, m] = pair(pid);
      put(f, g + 1, i * 2);
      put(m, g + 1, i * 2 + 1);
    };
    put(root, 0, 0);
    return slots;
  }

  const yr = pid => { const p = person(pid); return p && p.by ? p.by : null; };

  // The year colours are built for thin lines on a map, where they have to carry across a continent.
  // Poured into four hundred solid wedges the same palette becomes a dartboard -- and because the scale
  // is rank-based and most of the family sits in 1750-1870, the hot middle of it swallowed the chart
  // (James, 2026-12-22). So the fan washes each colour into the paper: same hue, a fraction of the
  // strength, and paler the further back you go, which is also what gives the fan its depth.
  const PAPER = [246, 239, 221];
  function rgb(c) {
    const m = /^#?([0-9a-f]{6})$/i.exec(c);
    if (m) { const v = parseInt(m[1], 16); return [v >> 16, (v >> 8) & 255, v & 255]; }
    const n = /rgb\((\d+),\s*(\d+),\s*(\d+)\)/.exec(c);
    return n ? [+n[1], +n[2], +n[3]] : [200, 190, 165];
  }
  function wash(c, t) {                      // t = how much paper, 0 = full colour
    const [r, g, b] = rgb(c);
    const mix = (v, i) => Math.round(v + (PAPER[i] - v) * t);
    return `rgb(${mix(r, 0)},${mix(g, 1)},${mix(b, 2)})`;
  }
  // The year colour, for the pedigree card's edge. The fan no longer uses it -- there colour is the
  // grandparent quarter -- so this keeps the site's year scale alive in the other half of the view.
  // It took a generation argument it was never given, which made every card's stripe rgb(NaN,NaN,NaN)
  // and fall back to nothing; a card wants the colour fairly strong anyway, being four pixels of it.
  const fill = pid => {
    const y = yr(pid);
    if (!y) return "#d8ccae";                // no year: let it sit back, not read as a grey hole
    return wash(Years.of(y), 0.16);
  };

  function name(pid) {
    const p = person(pid);
    if (!p) return "";
    if (p.name === "Private") return "Private";
    return p.name || "";
  }

  // --- the fan ------------------------------------------------------------------------------------
  // Measured off the chart James asked us to match, pixel by pixel, rather than guessed from a frame
  // (2026-12-22). Reading the video's own pixels gave, in the frame's scale:
  //
  //     hub radius          115.0        = 2.10 ring widths
  //     the parents' ring   108.3 wide   = 1.98  -- it is DOUBLE, which no other ring is
  //     every ring after    54.8 wide    = 1.00  -- dead constant, no taper at all
  //     the arc             208.5 deg    measured at nine radii, all agreeing within 0.4 deg
  //
  // Fitting that to sixteen ring boundaries along seven rays put every one inside three pixels. The
  // first version of this file tapered the rings 58 -> 7.5 and used a 200 degree arc; both invented.
  const RING = 54.8;                         // one generation
  const R0 = 115;                            // the hub
  const GEN1 = 108.3;                        // the parents' ring, the one exception
  const SPAN = 208.5 * Math.PI / 180;
  const A0 = -Math.PI / 2 - SPAN / 2;        // the left-hand edge; the father's line runs from here

  const ringW = g => g === 1 ? GEN1 : RING;
  const ringAt = g => g === 1 ? R0 : R0 + GEN1 + (g - 2) * RING;

  // Colour is the quarter of the fan you stand in: one per grandparent, each exactly a quarter of the
  // span whether that line is full or nearly empty. Generation 1 is the exception -- a parent takes
  // their OWN father's quarter, which is why the reference's two innermost rings carry two colours
  // and not four. (Read either side of the quadrant line to check: at the parents' ring the colour
  // does not change and no divider is drawn; from the grandparents' ring out, both appear.)
  const QUAD = [[203, 180, 136], [174, 193, 158], [165, 186, 203], [203, 169, 161]];
  const CANVAS = [236, 226, 200];
  const quadOf = (g, i) => g <= 0 ? 0 : g === 1 ? (i === 0 ? 0 : 2) : Math.floor(i * 4 / Math.pow(2, g));

  // The tint fades as it goes back. The reference loses about 40% of its strength over eleven rings
  // (saturation 33 at the grandparents, 19 by fourteen generations), and that fade is most of why
  // the chart reads as having depth rather than as a flat dartboard.
  function qMix(g, i) {
    const c = QUAD[quadOf(g, i)], t = Math.min(0.46, Math.max(0, (g - 2) * 0.038));
    return c.map((v, k) => v + (CANVAS[k] - v) * t);
  }
  const qFill = (g, i) => "rgb(" + qMix(g, i).map(Math.round).join(",") + ")";
  function qInk(g, i) {
    const [r, gg, b] = qMix(g, i);
    return (r * 299 + gg * 587 + b * 114) / 1000 > 140 ? "#241d13" : "#fdf7e8";
  }

  // The colour a cell takes when the cursor is on it. This used to be a CSS filter --
  // saturate(1.8) brightness(.96) -- which looked right and cost a great deal: a filter on a path
  // this size makes the browser allocate an offscreen buffer and run a shader for it, so moving from
  // one person to the next stalled for 50 to 233 ms. The same arithmetic done once, at build time,
  // and handed to the cell as a plain colour costs nothing: the identical sweep then held 17 ms a
  // frame with no stall at all. (saturate() is a matrix about the luminance, which is what this is.)
  function qHot(g, i) {
    const c = qMix(g, i);
    const lum = (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000;
    return "rgb(" + c.map(v => Math.max(0, Math.min(255,
      Math.round((lum + (v - lum) * 1.8) * 0.96)))).join(",") + ")";
  }

  const pt = (r, a) => (r * Math.cos(a)).toFixed(2) + "," + (r * Math.sin(a)).toFixed(2);
  function wedge(r0, r1, a0, a1) {
    const big = a1 - a0 > Math.PI ? 1 : 0;
    return `M${pt(r1, a0)}A${r1},${r1} 0 ${big} 1 ${pt(r1, a1)}`
         + `L${pt(r0, a1)}A${r0},${r0} 0 ${big} 0 ${pt(r0, a0)}Z`;
  }
  // The label baseline. Always drawn in the direction of increasing angle, which is what the
  // reference does: on the left arm a name reads upward, on the right arm downward, and no cell ever
  // needs flipping.
  const baseline = (r, a0, a1) =>
    `M${pt(r, a0)}A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${pt(r, a1)}`;

  // A spoke: the baseline for a name that reads outward along the radius instead of around the arc.
  // Beyond about the fifth generation a cell is far narrower along its arc than it is deep -- at the
  // sixth it is some 22 units around and 54.8 deep -- so a name laid on the arc cannot fit and the
  // whole outer half of the fan goes unlabelled. Turned through a right angle it fits easily. This
  // is what fan charts have always done, and James asked for it (2026-12-23).
  // Text drawn on a path follows the path's direction, so on the left-hand side of the fan an
  // outward spoke would read upside down. There the spoke is drawn inward instead.
  const spoke = (r0, r1, a) => Math.cos(a) >= 0
    ? `M${pt(r0, a)}L${pt(r1, a)}` : `M${pt(r1, a)}L${pt(r0, a)}`;

  const SUFFIX = /^(jr|sr|i{1,3}|iv|v|vi{1,3}|ix|x)\.?$/i;
  const WIDTH = 0.56;                        // average glyph width of the display serif, measured
  const SNUG = 0.9;                          // and leave a little air at both ends of the cell
  const DWIDTH = 0.55;                       // digits run wider
  const MINSIZE = 10;                        // below this a name is not worth reading, so it is not drawn
  const BASE = 15;                           // the size a name wants to be, in screen pixels
  // Type grows with the chart but slower than the chart does, which is what the reference does too:
  // at its fitted view a name fills about half the ring's depth, and zoomed in only a third of it.
  const CAP = k => Math.min(3, Math.sqrt(k));

  // Death years are not in GRAPH -- it carries a birth year and nothing else -- so a full span has to
  // come from relatives.js, which covers the whole tree but is most of a megabyte. It is fetched in
  // the background the first time a date is actually drawn, and until it lands the label says what
  // GRAPH does know. A death year in GRAPH would be the proper fix; that needs a pipeline run.
  let ridx = null, relAsked = false;
  function deathOf(pid) {
    if (!ridx) {
      if (typeof RELATIVES === "undefined") return null;
      ridx = new Map();
      for (let i = 0; i < RELATIVES.id.length; i++) ridx.set("@" + RELATIVES.id[i] + "@", RELATIVES.d[i]);
    }
    return ridx.get(pid) || null;
  }
  function years(pid) {
    const b = (person(pid) || {}).by;
    if (!b) return "";
    const d = deathOf(pid);
    return d > 0 ? b + "\u2009\u2013\u2009" + d : "Born " + b;   // -1: dead, year not known
  }

  // What to call someone when the room runs out: the whole name, then an initial and the surname,
  // then the surname alone. The reference does the same -- "M. Robitaille", "J. Belleville",
  // "P. Beausoleil" -- and it is why every cell there still tells you which family you are looking
  // at. Falling back to a bare given name, which this did at first, throws that away.
  function nameForms(pid) {
    const n = name(pid);
    if (!n) return [];
    if (n === "Private") return ["Private"];
    const w = n.split(/\s+/).filter(Boolean);
    const sur = (w.filter(x => !SUFFIX.test(x)).pop()) || "";
    const first = w[0] || "";
    const out = [n];
    if (first && sur && first !== sur) out.push(first[0] + ". " + sur);
    if (sur && sur !== n) out.push(sur);
    return out;
  }

  // A label is laid ALONG its ring and carries the dates on a second line under the name, both as
  // the reference does. So the name's length is governed by the cell's width around the ring, and
  // whether the dates fit at all by how deep the ring is.
  function fitLabel(pid, g, alongPx, deepPx, cap) {
    const forms = nameForms(pid);
    if (!forms.length) return null;
    const want = Math.min(BASE * cap, deepPx * 0.52);
    const dates = years(pid);
    if (dates) {
      for (const f of forms) {
        const px = Math.min(want, alongPx * SNUG / (f.length * WIDTH));
        const dp = px * 0.63;
        if (px >= MINSIZE && dp >= MINSIZE * 0.8
            && px * 0.92 + dp * 0.7 <= deepPx * 0.86
            && dates.length * DWIDTH * dp <= alongPx * SNUG) return { t: f, px, d: dates, dp };
      }
    }
    for (const f of forms) {
      const px = Math.min(BASE * cap, deepPx * 0.68, alongPx * SNUG / (f.length * WIDTH));
      if (px >= MINSIZE) return { t: f, px, d: "", dp: 0 };
    }
    return null;
  }

  // The same fit with the two measurements swapped: across a spoke the cell's arc is what limits the
  // size of the type, and its depth is what limits how long the name may be. There is no room
  // beside a spoke for a second line -- but the depth is the length budget, and zoomed in that
  // budget is enormous, so the years can simply follow the name on the same line. They are offered
  // first and cost the name nothing: the type is still capped by the cell's arc, and if the pair
  // will not fit at a readable size the name alone is drawn, exactly as before. So nothing changes
  // in the fitted view, where there was never room for either (James, 2026-12-23).
  function fitRadial(pid, g, alongPx, deepPx, cap) {
    const forms = nameForms(pid);
    if (!forms.length) return null;
    const dates = years(pid);
    if (dates) {
      for (const f of forms) {
        const t = f + "\u2002" + dates;
        const px = Math.min(BASE * cap, alongPx * 0.78, deepPx * SNUG / (t.length * WIDTH));
        if (px >= MINSIZE) return { t, px, d: "", dp: 0, radial: true, dated: true };
      }
    }
    for (const f of forms) {
      const px = Math.min(BASE * cap, alongPx * 0.78, deepPx * SNUG / (f.length * WIDTH));
      // ask for the death years even when only the name fits: at the next notch of zoom it will
      if (px >= MINSIZE) return { t: f, px, d: "", dp: 0, radial: true, dated: !!dates };
    }
    return null;
  }

  // The hub: a square photograph with a white border and a soft shadow, tipped two or three degrees,
  // like a snapshot laid on the page. The reference does not crop it to a circle, and the tilt is
  // most of its charm. The white disc behind it runs into the paper below the arc, so it reads as a
  // dome rather than a ring.
  function hub() {
    const p = person(root) || {};
    const named = p.name && p.name !== "Private";
    const thumbs = typeof PHOTO_CROPS !== "undefined" ? (PHOTO_CROPS.thumbs || []) : [];
    const bad = new Set(typeof PHOTO_CROPS !== "undefined" ? (PHOTO_CROPS.bad || []) : []);
    const hasPic = thumbs.indexOf(root) >= 0 && !bad.has(root);
    const pw = R0 * 0.74, ph = R0 * 0.83;
    const pic = hasPic
      ? `<g transform="rotate(-2.6)">
           <rect class="hubshot" x="${(-pw / 2 - 4).toFixed(1)}" y="${(-ph / 2 - 4).toFixed(1)}"
                 width="${(pw + 8).toFixed(1)}" height="${(ph + 8).toFixed(1)}" rx="4"></rect>
           <clipPath id="hubclip"><rect x="${(-pw / 2).toFixed(1)}" y="${(-ph / 2).toFixed(1)}"
                 width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="2"></rect></clipPath>
           <image href="photos/thumbs/${Canvas.esc(root.replace(/@/g, ""))}.jpg"
                  x="${(-pw / 2).toFixed(1)}" y="${(-ph / 2).toFixed(1)}"
                  width="${pw.toFixed(1)}" height="${ph.toFixed(1)}"
                  clip-path="url(#hubclip)" preserveAspectRatio="xMidYMid slice"></image>
         </g>`
      : `<g transform="rotate(-2.6)">
           <rect class="hubshot blank" x="${(-pw / 2).toFixed(1)}" y="${(-ph / 2).toFixed(1)}"
                 width="${pw.toFixed(1)}" height="${ph.toFixed(1)}" rx="3"></rect>
           <text class="hubini" y="2">${Canvas.esc(
              named ? Canvas.initials(p.name, p.surname) : "\u2609")}</text>
         </g>`;
    const self = (typeof Viewer !== "undefined" && Viewer.mapId() === root) || root === GRAPH.james_id;
    return `<g class="hub" data-pid="${Canvas.esc(root)}">
      <circle class="hubdisc" r="${R0 - 3}"></circle>
      ${pic}
      <text class="hubname" y="${(R0 * 0.62).toFixed(1)}">${Canvas.esc(named ? p.name : "Private")}</text>
      ${self ? `<text class="hubsub" y="${(R0 * 0.82).toFixed(1)}">You</text>` : ""}</g>`;
  }

  // Every cell the fan drew, kept so the labels can be measured again at a new zoom without touching
  // a wedge. That split is what makes the gesture smooth: the shapes are drawn once, and from then on
  // only a transform moves them.
  let cells = [], reach = null;

  // Past the true fan (James, 2026-12-27: the Venables line runs to thirty generations, and it should
  // be there to zoom into). Halving every slice twelve more times would put the last of them at about
  // 800,000,000%. Out here it is a few single lines, so a parent whose partner is not known keeps the
  // whole width of the child's slice, and a slice is halved only where both parents are known.
  function deeper() {
    let ring = cells.filter(c => c.g === TRUE_FAN);
    for (let g = TRUE_FAN + 1; g <= gens && ring.length; g++) {
      const next = [], r0 = ringAt(g), w = ringW(g);
      for (const c of ring) {
        const par = pair(c.pid).filter(Boolean), step = (c.a1 - c.a0) / par.length;
        par.forEach((pid, n) => {
          const i = c.i * 2 + n, a0 = c.a0 + n * step;       // i keeps the grandparent's colour
          next.push({ pid, g, i, r0, w, a0, a1: a0 + step, rm: r0 + w / 2,
                      fill: qFill(g, i), hot: qHot(g, i), ink: qInk(g, i) });
          tips.set(pid, label(pid, g));
        });
      }
      cells.push(...next);
      ring = next;
    }
  }

  function fan() {
    const slots = walk();
    cells = [];
    let wedges = "";
    for (let g = 1; g <= Math.min(gens, TRUE_FAN); g++) {
      const n = Math.pow(2, g), step = SPAN / n;
      const r0 = ringAt(g), r1 = r0 + ringW(g);
      // Walking the slots that exist, not every index a full ring could hold: by eighteen generations
      // a ring has 262,144 places in it and about a dozen people. Holes are the ragged edge, and not
      // drawing them is the point of the chart.
      (slots[g] || []).forEach((pid, i) => {
        const a0 = A0 + i * step, a1 = a0 + step;
        // Cells butt together -- no gap. Only the hairline stroke divides them, which is what makes
        // the reference read as one wash with fine ruling instead of as bars laid on the paper.
        const html = `<path class="w g${g}" d="${wedge(r0, r1, a0, a1)}" fill="${qFill(g, i)}"`
                   + ` style="--hot:${qHot(g, i)}"`
                   + ` data-pid="${Canvas.esc(pid)}" aria-label="${Canvas.esc(label(pid, g))}"></path>`;
        wedges += html;
        // The three colours depend only on (g, i), so they are worked out here and not in the
        // paint loop: qMix allocates an array and maps over it, and doing that for 1,365 cells
        // sixty times a second was a measurable part of a frame.
        cells.push({ pid, g, i, r0, w: ringW(g), a0, a1, rm: (r0 + r1) / 2, html,
                     fill: qFill(g, i), hot: qHot(g, i), ink: qInk(g, i) });
        tips.set(pid, label(pid, g));
      });
    }
    deeper();
    // Size the box to the deepest ring anyone actually reaches, not to the number of generations
    // asked for. Albert's line runs out around thirteen; drawing his fan inside a box built for
    // eighteen left it small in the middle of a lot of paper.
    const last = cells.length ? cells[cells.length - 1].g : 1, deepest = Math.min(last, TRUE_FAN);
    const R = ringAt(deepest) + ringW(deepest);
    // The fan hangs above its root, so the box is not square: nearly all the room is overhead. The
    // arms reach 14.25 degrees below the horizontal, and the hub's name sits below that again.
    const pad = 26;
    const far = ringAt(last) + ringW(last) + pad;
    reach = { x: -far, y: -far, w: far * 2, h: far * 2 };
    const low = Math.max(R * Math.sin(SPAN / 2 - Math.PI / 2), R0 * 0.95);
    // What the drawing occupies, in its own units. The SVG fan read this back off the DOM with
    // getBBox once it was rendered; a canvas has no DOM to ask, and the arithmetic was here all
    // along, so refit() uses this directly.
    contentBox = { x: -R - pad, y: -R - pad, width: (R + pad) * 2, height: (R + pad) + low + pad };
    box = { x: contentBox.x, y: contentBox.y, w: contentBox.width, h: contentBox.height };
    hubPic(); // start the photograph loading; it paints itself in when it arrives
    return `<canvas class="fan" role="img"
                    aria-label="Fan chart of ${Canvas.esc(name(root))}'s ancestors"></canvas>`;
  }

  // Everything below draws the fan on a canvas instead of in SVG (James, 2026-12-23: "whatever will
  // make it look and behave more like the twitter video").
  //
  // The SVG fan put 1,365 live paths and up to 454 pieces of text in the document, and every zoom
  // or pan had to get the browser to rasterise them again. A whole machine had grown around that
  // cost -- move the picture with a CSS transform, bake it back afterwards, back off when the bake
  // was premature -- and it never did beat the problem, only postpone it: measured on the live site,
  // 24 wheel ticks still forced 5 to 15 full redraws. One canvas is one surface. A frame is a few
  // hundred arcs and whatever text is legible, drawn fresh, so there is nothing to bake, nothing to
  // transform, nothing to keep in step, and the names travel with the chart instead of being hidden
  // and put back. That last part is the visible difference from the video.
  let contentBox = null, picImg = null, FONT = "serif";
  // The last complete frame, kept as a bitmap, and the view it was drawn at. A pan does not change
  // the drawing at all -- only where it sits -- so while the chart is being dragged the finished
  // picture is simply blitted at an offset instead of being drawn again. That is the same trick the
  // SVG version got from the graphics card by moving a layer, except here we own the bitmap, so
  // stopping costs nothing and there is no rasterising to come back from. It is also why the names
  // stay with the chart through a drag, as they do in the reference.
  let snap = null, snapView = null;

  const cv = () => host && host.querySelector("canvas.fan");

  // Screen pixels per drawing unit at k = 1. The SVG version read this off getScreenCTM, which
  // forced a layout every time it was asked; here it is a division.
  function ppu() {
    const c = cv();
    return c && box && box.w ? c.clientWidth / box.w : 1;
  }

  // The hub photograph. Loaded once per root and drawn straight onto the canvas.
  function hubPic() {
    picImg = null;
    const thumbs = typeof PHOTO_CROPS !== "undefined" ? (PHOTO_CROPS.thumbs || []) : [];
    const bad = new Set(typeof PHOTO_CROPS !== "undefined" ? (PHOTO_CROPS.bad || []) : []);
    if (thumbs.indexOf(root) < 0 || bad.has(root)) return;
    const im = new Image();
    im.onload = () => { if (picImg === im) paintSoon(); };
    im.src = "photos/thumbs/" + root.replace(/@/g, "") + ".jpg";
    picImg = im;
  }

  // --- zoom and pan -------------------------------------------------------------------------------
  // k is the factor over the fitted view, so k = 1 is always "the whole fan", whatever the window
  // or the number of generations.
  let box = null, view = { k: 1, x: 0, y: 0 };
  // How far in you can go. 48 was nowhere near enough: the fan runs to 18 generations, and an
  // 18th-generation wedge is about a hundredth of a pixel of arc at the fitted view, so its name
  // could never be drawn at any zoom the chart allowed. A name needs roughly ten pixels of arc,
  // which at that depth means something over a thousand. Nothing here costs more at depth --
  // hair() caps strokes at 1.2 screen pixels and divides by the zoom, labels are measured in
  // screen pixels, and only the cells on screen are visited (James, 2026-12-23).
  // Past the eighteenth a slice is halved a few more times where both parents are known, hence the
  // rest (James, 2026-12-27).
  const KMAX = 50000;

  let gesturing = false, endTimer = 0, framePending = 0;

  // One paint per frame however fast the events arrive. A trackpad sends pointermove far faster
  // than the screen refreshes.
  function paintSoon() {
    if (framePending) return;
    framePending = requestAnimationFrame(() => { framePending = 0; paintCanvas(); });
  }

  // These two now only say whether a gesture is in progress, which the tooltip still wants to know
  // (no pill while the chart is moving under the cursor). There is nothing to set up and nothing to
  // put right afterwards: every frame is drawn from the view, so stopping changes nothing about
  // what is on screen.
  function gestureStart() { gesturing = true; }
  function gestureEnd() {
    clearTimeout(endTimer);
    endTimer = setTimeout(() => { gesturing = false; paintSoon(); }, 90);
  }

  // Keep some of the chart in the window. Without this a hard fling leaves an empty page and no way
  // back except the reset button, which is a trap rather than a feature.
  function clamp() {
    if (!box) return;
    const k = view.k, b = k > 3 && reach && reach.w > box.w ? reach : box;   // lines past the fitted view
    view.x = Math.max(box.x + box.w * 0.25 - (b.x + b.w) * k,
             Math.min(box.x + box.w * 0.75 - b.x * k, view.x));
    view.y = Math.max(box.y + box.h * 0.25 - (b.y + b.h) * k,
             Math.min(box.y + box.h * 0.75 - b.y * k, view.y));
  }

  // Zoom about a fixed point, given in the drawing's own coordinates: whatever is under the pointer
  // has to stay under the pointer, or zooming feels like the chart is running away.
  function zoomTo(k2, px, py) {
    k2 = Math.max(1, Math.min(KMAX, k2));
    if (k2 === view.k) return;
    view.x += (view.k - k2) * px;
    view.y += (view.k - k2) * py;
    view.k = k2;
    clamp(); paintSoon(); laterLabels();
  }

  // Zooming with the pointer on a thread, or a few pixels off it, holds on to the thread: at these
  // depths three pixels off at 300% is ten thousand off by the time the name can be read.
  function grip(ev) {
    const p = atPoint(ev), c = cellAt(ev);
    if (!c || !isThread(c, view.k * ppu())) return p;
    const am = (c.a0 + c.a1) / 2, r = Math.hypot(p.x, p.y);
    const q = { x: r * Math.cos(am), y: r * Math.sin(am) };
    view.x += (p.x - q.x) * view.k; view.y += (p.y - q.y) * view.k;
    return q;
  }

  function fit() {
    gesturing = false;
    clearTimeout(endTimer);
    view = { k: 1, x: 0, y: 0 };
    paintSoon();
  }

  // The box the fan is first drawn in assumes the outermost ring is full all the way round. It never
  // is -- eighteen generations back there are a dozen people where the ring has room for a quarter of
  // a million -- so the chart came out small in the middle of a lot of paper. Measuring what was
  // actually drawn and sizing the box to that fills the stage with the fan instead of with margin.
  // An <svg> clips to its own box. The stage used to hold the chart away from the chrome with 104px
  // of padding above and 108 below, which is invisible at the fitted size and very visible the moment
  // you zoom: the chart stopped short of the window on all four sides and left bars of bare paper.
  // So the element now fills the stage, and the inset is applied to the fitted DRAWING instead, by
  // choosing a viewBox that lands the content inside those margins. Zoomed in, the chart runs to the
  // edge of the window, which is what it should always have done.
  const INSET = { top: 104, bottom: 108, side: 20, widest: 1240 };

  function refit() {
    const c = cv(); if (!c) return;
    const b = contentBox;
    if (!b || !b.width || !b.height) return;
    const W = c.clientWidth, H = c.clientHeight;
    if (!W || !H) return;
    // the fan used to be capped at 1240px wide; keep that by widening the side inset, not by
    // shrinking the element, which would bring the bars back
    const side = Math.max(INSET.side, (W - INSET.widest) / 2);
    const availW = Math.max(40, W - side * 2);
    const availH = Math.max(40, H - INSET.top - INSET.bottom);
    const scale = Math.min(availW / b.width, availH / b.height);
    if (!(scale > 0)) return;
    const freeX = (availW / scale - b.width) / 2, freeY = (availH / scale - b.height) / 2;
    box = { x: b.x - side / scale - freeX, y: b.y - INSET.top / scale - freeY, w: W / scale, h: H / scale };
  }

  // Where an event is, in the drawing's own units. A screen point is
  //   px = (view.x + x * view.k - box.x) * s,    s = pixels per unit at k = 1
  // so this is that read backwards. No CTM, no matrix inverse, and -- the part that mattered -- no
  // forced layout, so it is safe to call on every pointermove.
  function atPoint(ev) {
    const c = cv(); if (!c || !box) return { x: 0, y: 0 };
    const r = c.getBoundingClientRect(), s = ppu();
    if (!s) return { x: 0, y: 0 };
    return { x: ((ev.clientX - r.left) / s + box.x - view.x) / view.k,
             y: ((ev.clientY - r.top) / s + box.y - view.y) / view.k };
  }

  // ...and the cell under a point, which is what hover and click now ask for. On the SVG fan the
  // browser answered this by hit-testing 1,365 paths; in polar coordinates it is arithmetic. The
  // ring comes from the radius, the slot from the angle, and `at` is built once per paint.
  let at = null;
  function cellAt(ev) {
    if (!at) return null;
    const p = atPoint(ev), r = Math.hypot(p.x, p.y);
    let a = Math.atan2(p.y, p.x);
    while (a < A0) a += Math.PI * 2;
    while (a > A0 + Math.PI * 2) a -= Math.PI * 2;
    if (a > A0 + SPAN) return null;                    // in the gap below the fan
    for (let g = 1; g <= gens; g++) {
      const r0 = ringAt(g), r1 = r0 + ringW(g);
      if (r < r0 || r >= r1) continue;
      if (g >= THREAD_FROM) {
        const ring = cells.filter(c => c.g === g), z = view.k * ppu();
        const hit = ring.find(c => a >= c.a0 && a < c.a1);
        if (hit) return hit;
        let near = null, best = 5;                       // a thread is caught from five pixels away
        for (const c of ring) {
          const d = Math.abs(a - (c.a0 + c.a1) / 2) * r * z;
          if (d < best && isThread(c, z)) { near = c; best = d; }
        }
        return near;
      }
      const i = Math.floor((a - A0) / (SPAN / Math.pow(2, g)));
      return at.get(g + ":" + i) || null;              // a hole in the ring is nobody
    }
    return null;
  }

  // After a zoom the names want measuring again for the new scale, and after a resize so does the
  // fit. Both just end the gesture: the next frame draws everything from the view as it then is.
  function laterLabels() { gestureEnd(); }

  // Names are set on an arc, following the ring, with the dates on a second arc inside them. Sizes
  // are worked out in screen pixels -- what the person can actually read -- and then divided by the
  // scale to get back into the drawing's units.
  // The divider between two cells is a hairline that does not scale, so out where a ring holds
  // thousands of places each cell is thinner than its own stroke and the fringe turns white -- the
  // chart appeared to end in frost. The line is therefore thinned to fit the cell it divides, by
  // generation (every cell in a ring is the same width), and set again whenever the zoom changes.
  // How wide the hairline between two cells should be at this scale, per generation. Out where a
  // ring holds thousands of places a cell is thinner than its own divider and the fringe turns
  // white -- the chart appeared to end in frost -- so the line is thinned to fit the cell.
  function hair(cell, z) {
    const stepPx = (cell.a1 - cell.a0) * cell.rm * z;
    return Math.max(0, Math.min(1.2, (stepPx - 1.1) * 0.85));
  }

  function onScreenBox() {
    const k = view.k;
    return { x0: (box.x - view.x) / k, y0: (box.y - view.y) / k,
             x1: (box.x + box.w - view.x) / k, y1: (box.y + box.h - view.y) / k };
  }

  // Text on an arc, a glyph at a time, because a canvas has no textPath. Drawn in screen pixels on
  // an untransformed context: scaling the context instead would mean font sizes of a fraction of a
  // unit, which rounds badly and reads as mush. Always in the direction of increasing angle, as the
  // SVG baseline was, so on the left arm a name reads upward and on the right downward and no cell
  // ever needs flipping.
  function arcText(ctx, text, cx, cy, rPx, aMid, px, ink) {
    if (rPx <= 0) return;
    ctx.save();
    ctx.font = px.toFixed(2) + "px " + FONT;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const total = ctx.measureText(text).width;
    let a = aMid - (total / rPx) / 2;
    for (const ch of text) {
      const w = ctx.measureText(ch).width;
      const am = a + (w / rPx) / 2;
      ctx.save();
      ctx.translate(cx + rPx * Math.cos(am), cy + rPx * Math.sin(am));
      ctx.rotate(am + Math.PI / 2);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
      a += w / rPx;
    }
    ctx.restore();
  }

  // A name reading outward along its spoke. On the left-hand side it is turned the other way, or it
  // would read upside down -- the same rule the SVG spoke used.
  function radText(ctx, text, cx, cy, rPx, a, px, ink) {
    ctx.save();
    ctx.font = px.toFixed(2) + "px " + FONT;
    ctx.fillStyle = ink;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.translate(cx + rPx * Math.cos(a), cy + rPx * Math.sin(a));
    ctx.rotate(Math.cos(a) >= 0 ? a : a + Math.PI);
    ctx.fillText(text, 0, 0);
    ctx.restore();
  }

  // The hub: a square photograph with a white border and a soft shadow, tipped two or three
  // degrees, like a snapshot laid on the page, on a white disc that runs into the paper below the
  // arc so it reads as a dome rather than a ring.
  function drawHub(ctx, cx, cy, z) {
    const p = person(root) || {};
    const named = p.name && p.name !== "Private";
    const panel = getComputedStyle(document.documentElement).getPropertyValue("--panel-bg").trim() || "#f4ecd6";
    ctx.save();
    ctx.translate(cx, cy);
    ctx.shadowColor = "rgba(40, 28, 10, .10)";
    ctx.shadowBlur = 10 * z; ctx.shadowOffsetY = 2 * z;
    ctx.fillStyle = panel;
    ctx.beginPath(); ctx.arc(0, 0, (R0 - 3) * z, 0, Math.PI * 2); ctx.fill();
    ctx.shadowColor = "transparent";

    const pw = R0 * 0.74 * z, ph = R0 * 0.83 * z;
    ctx.save();
    ctx.rotate(-2.6 * Math.PI / 180);
    ctx.shadowColor = "rgba(40, 28, 10, .28)";
    ctx.shadowBlur = 5 * z; ctx.shadowOffsetY = 2 * z;
    ctx.fillStyle = "#fffefa";
    ctx.fillRect(-pw / 2 - 4 * z, -ph / 2 - 4 * z, pw + 8 * z, ph + 8 * z);
    ctx.shadowColor = "transparent";
    if (picImg && picImg.complete && picImg.naturalWidth) {
      // cover, as preserveAspectRatio="xMidYMid slice" did
      const iw = picImg.naturalWidth, ih = picImg.naturalHeight;
      const sc = Math.max(pw / iw, ph / ih), sw = pw / sc, sh = ph / sc;
      ctx.save();
      ctx.beginPath(); ctx.rect(-pw / 2, -ph / 2, pw, ph); ctx.clip();
      ctx.drawImage(picImg, (iw - sw) / 2, (ih - sh) / 2, sw, sh, -pw / 2, -ph / 2, pw, ph);
      ctx.restore();
    } else {
      // no photograph: their initials on the blank card, as the SVG hub did
      ctx.fillStyle = "#efe6cf";
      ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
      ctx.fillStyle = "#8a7a58";
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.font = (34 * z).toFixed(2) + "px " + FONT;
      ctx.fillText(named ? Canvas.initials(p.name, p.surname) : "\u2609", 0, 0);
      ctx.textBaseline = "alphabetic";
    }
    ctx.restore();

    ctx.textAlign = "center";
    ctx.fillStyle = "#241d13";
    ctx.font = (25 * z).toFixed(2) + "px " + FONT;
    ctx.fillText(named ? p.name : "Private", 0, R0 * 0.62 * z);
    const self = (typeof Viewer !== "undefined" && Viewer.mapId() === root) || root === GRAPH.james_id;
    if (self) {
      ctx.font = (16 * z).toFixed(2) + "px " + FONT;
      ctx.fillStyle = "#5d4e35";
      ctx.fillText("You", 0, R0 * 0.82 * z);
    }
    ctx.restore();
  }

  // Which name a cell can carry at this scale, and how it is set. Whichever way round the cell is,
  // try that way first and fall back to the other: a wide inner cell reads around its arc, a narrow
  // outer one reads out along its spoke.
  function labelFor(cell, z, deepUnits) {
    const cap = CAP(view.k);
    const deepPx = (deepUnits == null ? cell.w : deepUnits) * z,
          alongPx = (cell.a1 - cell.a0) * cell.rm * z;
    const sideways = alongPx < deepPx * 0.92;
    let lab = sideways ? fitRadial(cell.pid, cell.g, alongPx, deepPx, cap)
                       : fitLabel(cell.pid, cell.g, alongPx, deepPx, cap);
    if (!lab) lab = sideways ? fitLabel(cell.pid, cell.g, alongPx, deepPx, cap)
                             : fitRadial(cell.pid, cell.g, alongPx, deepPx, cap);
    return lab;
  }

  // Which part of a cell's depth is on screen, as a radius range, or null if none of it is.
  // Zoomed well in, one cell is taller than the window -- an 18th-generation wedge at 1400% is
  // some fifteen pixels of arc and fifty thousand deep -- and its mid-radius, which is where the
  // name went, lands far outside the canvas. So the outer generations read as nameless however
  // far you zoomed, which is not what the zoom was for (James, 2026-12-23).
  function radiusBand(cell, cx, cy, z, w, h) {
    const am = (cell.a0 + cell.a1) / 2;
    let lo = cell.r0, hi = cell.r0 + cell.w;
    const axis = (d, c0, len) => {                       // keep c0 + r*z*d within [0, len]
      if (Math.abs(d) < 1e-9) return (c0 >= 0 && c0 <= len) ? null : false;
      const a = -c0 / (d * z), b = (len - c0) / (d * z);
      return [Math.min(a, b), Math.max(a, b)];
    };
    for (const [d, c0, len] of [[Math.cos(am), cx, w], [Math.sin(am), cy, h]]) {
      const r = axis(d, c0, len);
      if (r === false) return null;
      if (r) { lo = Math.max(lo, r[0]); hi = Math.min(hi, r[1]); }
    }
    return hi > lo ? [lo, hi] : null;
  }

  function drawLabel(ctx, cell, lab, cx, cy, z, rcAt) {
    const ink = cell.ink, am = (cell.a0 + cell.a1) / 2,
          rc = rcAt == null ? cell.r0 + cell.w / 2 : rcAt;
    if (lab.radial) {
      radText(ctx, lab.t, cx, cy, rc * z, am, lab.px, ink);
    } else if (lab.d) {
      const h = lab.px * 0.92 + lab.dp * 0.7;
      const rd = rc * z - h / 2, rn = rd + lab.dp * 0.7 + lab.px * 0.22;
      arcText(ctx, lab.t, cx, cy, rn, am, lab.px, ink);
      arcText(ctx, lab.d, cx, cy, rd, am, lab.dp, ink);
    } else {
      arcText(ctx, lab.t, cx, cy, rc * z - lab.px * 0.35, am, lab.px, ink);
    }
  }

  // One cell, filled and ruled, in screen pixels. The corners are worked out here rather than by
  // ctx.arc() on a scaled context, because the browser does that arithmetic in single precision: at
  // fourteen generations a cell is a hundredth of a degree wide, and from about 2000% its fill
  // vanished while its divider was still drawn, a little off from where the name sat (James,
  // 2026-12-27). An arc is stepped finely enough that it never strays 0.05px from the true curve.
  // Only the part near the window is handed over, since a cell zoomed well in runs to hundreds of
  // thousands of pixels. The cut edges fall PAD outside the window, so they are never seen.
  const PAD = 40;
  // Zoomed in a little, the far lines are still a small fraction of a pixel wide, and they faded out
  // just when someone was trying to follow them outward. So from there they are held to a thread,
  // until the zoom makes the slice itself wider than that. The fitted view is left as it was.
  const THREAD = 1.4, THREAD_FROM = 16;
  const isThread = (cell, z) => cell.g >= THREAD_FROM && view.k > 2 && (cell.a1 - cell.a0) * cell.rm * z < THREAD;
  function paintCell(ctx, cell, color, cx, cy, z, w, h) {
    if (isThread(cell, z)) {
      const am = (cell.a0 + cell.a1) / 2, band = radiusBand(cell, cx, cy, z, w, h);
      if (!band) return;
      ctx.beginPath();
      for (const r of band) ctx.lineTo(cx + r * z * Math.cos(am), cy + r * z * Math.sin(am));
      ctx.lineWidth = THREAD; ctx.strokeStyle = cell.hot; ctx.stroke();
      return;
    }
    const rIn = cell.r0 * z, rOut = (cell.r0 + cell.w) * z;
    let a0 = cell.a0, a1 = cell.a1;
    if (cx < -PAD || cx > w + PAD || cy < -PAD || cy > h + PAD) {     // hub off screen: keep to the
      let mid = Math.atan2(h / 2 - cy, w / 2 - cx), half = 0;         // angles the window covers
      for (const [x, y] of [[-PAD, -PAD], [w + PAD, -PAD], [w + PAD, h + PAD], [-PAD, h + PAD]]) {
        const d = Math.atan2(y - cy, x - cx) - mid;
        half = Math.max(half, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))));
      }
      mid += Math.PI * 2 * Math.round(((a0 + a1) / 2 - mid) / (Math.PI * 2));
      a0 = Math.max(a0, mid - half); a1 = Math.min(a1, mid + half);
      if (a1 <= a0) return;
    }
    let pts = [], far = false;
    const arc = (r, from, to) => {
      const n = Math.max(1, Math.ceil(Math.abs(to - from) / Math.sqrt(0.4 / r)));
      for (let j = 0; j <= n; j++) {
        const a = from + (to - from) * j / n, x = cx + r * Math.cos(a), y = cy + r * Math.sin(a);
        if (x < -PAD || x > w + PAD || y < -PAD || y > h + PAD) far = true;
        pts.push([x, y]);
      }
    };
    arc(rOut, a0, a1); arc(rIn, a1, a0);
    if (far) for (const [ax, lim, sign] of [[0, -PAD, 1], [0, w + PAD, -1], [1, -PAD, 1], [1, h + PAD, -1]]) {
      const kept = [];                                   // trim to one side of the window at a time
      for (let j = 0; j < pts.length; j++) {
        const p = pts[j], q = pts[(j + 1) % pts.length];
        const dp = (p[ax] - lim) * sign, dq = (q[ax] - lim) * sign;
        if (dp >= 0) kept.push(p);
        if ((dp >= 0) !== (dq >= 0)) {
          const u = dp / (dp - dq);
          kept.push([p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]);
        }
      }
      pts = kept;
      if (!pts.length) return;
    }
    ctx.beginPath();
    for (const p of pts) ctx.lineTo(p[0], p[1]);
    ctx.closePath();
    ctx.fillStyle = color; ctx.fill();
    const hw = hair(cell, z);
    if (hw > 0) { ctx.lineWidth = hw; ctx.lineJoin = "round"; ctx.strokeStyle = "rgba(255,253,245,.62)"; ctx.stroke(); }
  }

  // The cell under the cursor, painted on top of the finished picture rather than into it. That
  // keeps the kept bitmap free of the highlight, which is what lets a change of cell cost one blit
  // and one arc instead of a whole frame: on the SVG fan this was a CSS :hover and therefore free,
  // and a canvas that repainted 1,365 wedges to move a highlight was the one place this version
  // was still behind the one it replaces.
  function overlayHot(ctx, cx, cy, z) {
    if (!hoverPid || !at) return;
    for (const cell of at.values()) {
      if (cell.pid !== hoverPid) continue;
      const w = ctx.canvas.clientWidth, h = ctx.canvas.clientHeight;
      paintCell(ctx, cell, cell.hot, cx, cy, z, w, h);
      // the name belongs on top of its own cell again, in the part of the cell that is on screen
      const band = radiusBand(cell, cx, cy, z, w, h);
      const lab = band && labelFor(cell, z, Math.min(cell.w, band[1] - band[0]));
      if (lab) drawLabel(ctx, cell, lab, cx, cy, z, (band[0] + band[1]) / 2);
      return;
    }
  }

  // Moving the highlight: put the plain picture back and draw the one cell over it. Falls back to
  // a full frame if there is no usable bitmap (first paint, or the window just changed size).
  function hoverPaint() {
    const c = cv();
    if (!c || !snap || !snapView || !box || gesturing ||
        snapView.k !== view.k || snapView.x !== view.x || snapView.y !== view.y ||
        snap.width !== c.width || snap.height !== c.height) return paintSoon();
    const ctx = c.getContext("2d"), dpr = Math.min(3, window.devicePixelRatio || 1);
    const cw = c.clientWidth, s2 = cw / box.w, z = view.k * s2;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.drawImage(snap, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    overlayHot(ctx, (view.x - box.x) * s2, (view.y - box.y) * s2, z);
  }

  // One frame. Wedges, then names, then the hub, drawn from the view as it is right now -- which is
  // why there is no longer anything to bake or keep in step.
  function paintCanvas() {
    const c = cv(); if (!c || !box || !cells.length) return;
    const cw = c.clientWidth, ch = c.clientHeight;
    if (!cw || !ch) return;
    const dpr = Math.min(3, window.devicePixelRatio || 1);
    if (c.width !== Math.round(cw * dpr) || c.height !== Math.round(ch * dpr)) {
      c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr);
    }
    const ctx = c.getContext("2d");
    // Mid-gesture, slide and scale the last finished frame instead of drawing a new one. A pan is
    // that bitmap moved; a zoom is that bitmap scaled. Both are one blit, so a gesture costs the
    // same whether the fan holds twelve people or thirteen hundred -- which is the whole reason
    // the reference feels the way it does. It goes soft while you are moving and comes back sharp
    // 90ms after you stop, which is the trade the eye does not notice and the clock does.
    //   a point p of the drawing sits at   A  + p * view.k     * s   now
    //   and sat at                         A0 + p * snapView.k * s   when the bitmap was made
    // so the bitmap wants scaling by f = view.k / snapView.k about the right place.
    if (gesturing && snap && snapView && snap.width === c.width && snap.height === c.height) {
      const sp = cw / box.w, f = view.k / snapView.k;
      const ax = (view.x - box.x) * sp, ay = (view.y - box.y) * sp;
      const a0x = (snapView.x - box.x) * sp, a0y = (snapView.y - box.y) * sp;
      ctx.setTransform(f, 0, 0, f, (ax - f * a0x) * dpr, (ay - f * a0y) * dpr);
      ctx.clearRect(-1e6, -1e6, 2e6, 2e6);
      ctx.drawImage(snap, 0, 0);
      return;
    }
    if (!FONT || FONT === "serif") {
      const f = getComputedStyle(document.documentElement).getPropertyValue("--font-display").trim();
      if (f) FONT = f;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, cw, ch);

    const s = cw / box.w, k = view.k, z = k * s;
    const cx = (view.x - box.x) * s, cy = (view.y - box.y) * s;   // where the drawing's (0,0) lands
    const vis = onScreenBox();
    at = new Map();

    // --- the wedges -------------------------------------------------------------------------
    for (const cell of cells) {
      at.set(cell.g + ":" + cell.i, cell);
      const reach = Math.max((cell.a1 - cell.a0) * cell.rm, cell.w) / 2 + cell.w;
      const ax = cell.rm * Math.cos((cell.a0 + cell.a1) / 2), ay = cell.rm * Math.sin((cell.a0 + cell.a1) / 2);
      if (ax + reach < vis.x0 || ax - reach > vis.x1 || ay + reach < vis.y0 || ay - reach > vis.y1) continue;
      paintCell(ctx, cell, cell.fill, cx, cy, z, cw, ch);
    }

    // --- the names --------------------------------------------------------------------------
    // Not while the chart is moving. Measured against the SVG fan it was the names, not the
    // wedges, that made a canvas frame slow: a name is drawn a glyph at a time around its ring, so
    // 450 labels is some 5,000 fillText calls, and at that price a drag dropped half its frames --
    // worse than the version this replaced. Nobody reads a name mid-gesture; they come back the
    // moment it stops, which is 90ms later and looks like the chart sharpening.
    let wantYears = false;
    for (const cell of (gesturing ? [] : cells)) {
      const reach = Math.max((cell.a1 - cell.a0) * cell.rm, cell.w) / 2 + cell.w;
      const ax = cell.rm * Math.cos((cell.a0 + cell.a1) / 2), ay = cell.rm * Math.sin((cell.a0 + cell.a1) / 2);
      if (ax + reach < vis.x0 || ax - reach > vis.x1 || ay + reach < vis.y0 || ay - reach > vis.y1) continue;
      const band = radiusBand(cell, cx, cy, z, cw, ch);
      if (!band) continue;
      const deepUnits = Math.min(cell.w, band[1] - band[0]);
      const lab = labelFor(cell, z, deepUnits);
      if (!lab) continue;
      if (lab.d || lab.dated) wantYears = true;
      drawLabel(ctx, cell, lab, cx, cy, z, (band[0] + band[1]) / 2);
    }

    drawHub(ctx, cx, cy, z);

    const out = document.getElementById("tx-zoom-val");
    if (out) out.textContent = Math.round(view.k * 100) + "%";

    // Keep this frame for the next drag, but only a settled one: a frame drawn mid-zoom has no
    // names on it, and sliding that around would be a step backwards from what was on screen.
    if (!gesturing) {
      if (!snap) snap = document.createElement("canvas");
      if (snap.width !== c.width || snap.height !== c.height) { snap.width = c.width; snap.height = c.height; }
      const sc = snap.getContext("2d");
      sc.setTransform(1, 0, 0, 1, 0, 0);
      sc.clearRect(0, 0, snap.width, snap.height);
      sc.drawImage(c, 0, 0);
      snapView = { k: view.k, x: view.x, y: view.y };
    }
    overlayHot(ctx, cx, cy, z);

    // the dates only want relatives.js once one is actually on screen
    if (wantYears && !relAsked && typeof RELATIVES === "undefined" && typeof Family !== "undefined") {
      relAsked = true;
      Family.script("relatives.js").then(() => { ridx = null; paintSoon(); }, () => {});
    }
  }

  // The gestures. Pointer events throughout, so a trackpad, a mouse and two fingers are one path.
  function gestures(art) {
    const down = new Map();
    let last = null, pinch = 0, pinched = false, origin = null;
    const spread = m => { const v = [...m.values()]; return Math.hypot(v[0].x - v[1].x, v[0].y - v[1].y); };
    const centre = m => { const v = [...m.values()]; return { x: (v[0].x + v[1].x) / 2, y: (v[0].y + v[1].y) / 2 }; };

    art.addEventListener("wheel", e => {
      if (mode !== "fan" || !cv()) return;
      e.preventDefault();
      gestureStart();
      const p = grip(e);
      zoomTo(view.k * Math.exp(-e.deltaY * (e.deltaMode === 1 ? 0.04 : 0.0022)), p.x, p.y);
    }, { passive: false });

    art.addEventListener("pointerdown", e => {
      if (mode !== "fan" || !cv()) return;
      down.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (down.size === 1) { pinched = false; origin = { x: e.clientX, y: e.clientY };
                             last = { x: e.clientX, y: e.clientY }; }
      if (down.size === 2) pinch = spread(down);
      // NOTE: the pointer is NOT captured here. Capturing on pointerdown is what stopped clicking a
      // person from doing anything at all. A captured pointer retargets every later pointer event,
      // and the click the browser synthesises from them, to the element that holds the capture --
      // so pointerdown arrived on the wedge, as it should, and pointerup and click both arrived on
      // the empty container around the chart. The handler looked for the person under the click,
      // found the container, and did nothing. Measured on the real page: elementFromPoint still
      // returned the wedge at pointerup, the node was still in the document and its pointer-events
      // were still auto -- it was the capture, not the drawing, that moved the target.
      // Capture belongs to a drag, so it is taken on the first move instead.
      cv().classList.add("drag");
    });

    art.addEventListener("pointermove", e => {
      if (!down.has(e.pointerId) || !cv()) return;
      // A press is not yet a gesture. This used to run on pointerdown, which promoted the chart to
      // its own layer and switched off hover for every click, drag or not. The capture is taken
      // here too, so that a drag still follows the pointer off the edge of the chart.
      gestureStart();
      try { art.setPointerCapture(e.pointerId); } catch (err) { /* nothing to capture */ }
      down.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (down.size === 2) {
        const d = spread(down);
        if (pinch > 0 && d > 0) {
          const c = centre(down), p = grip({ clientX: c.x, clientY: c.y });
          zoomTo(view.k * (d / pinch), p.x, p.y);
        }
        pinch = d; pinched = true;
        return;
      }
      const u = ppu();
      view.x += (e.clientX - last.x) / u;
      view.y += (e.clientY - last.y) / u;
      last = { x: e.clientX, y: e.clientY };
      clamp(); paintSoon();
    });

    const up = e => {
      down.delete(e.pointerId);
      if (down.size < 2) pinch = 0;
      if (down.size === 1) last = [...down.values()][0];
      if (!down.size) { const c = cv(); if (c) c.classList.remove("drag"); gestureEnd(); }
    };
    art.addEventListener("pointerup", up);
    art.addEventListener("pointercancel", up);
    // A drag that happens to finish on a wedge is not a click on that person. But this was deciding
    // on the TOTAL PATH the pointer had travelled -- |dx|+|dy| summed over every move -- against a
    // threshold of 4 pixels. A hand never holds still, so an ordinary click accumulated well past
    // four pixels of jitter without the pointer going anywhere, and the click was thrown away:
    // measured, a press that wandered six pixels and came back opened nothing. Clicking a person on
    // the fan therefore worked or did not according to how steady the hand was, which is precisely
    // how it felt (James, 2026-12-23: "why in the world would it not open something?").
    // What matters is not how far the pointer wandered but how far it ENDED from where it started.
    art.addEventListener("click", e => {
      const far = origin && Math.hypot(e.clientX - origin.x, e.clientY - origin.y) > 10;
      if (pinched || far) { e.stopPropagation(); }
      pinched = false; origin = null;
    }, true);
    art.addEventListener("dblclick", e => {
      if (mode !== "fan" || !cv()) return;
      gestureStart();
      const p = grip(e);
      zoomTo(view.k >= KMAX * 0.9 ? 1 : view.k * 2, p.x, p.y);
    });
  }

  // Ancestry's wording: 1st, 2nd, 3rd, 4th great-grandparent.
  function ord(n) {
    const t = n % 100, u = n % 10;
    return n + (t >= 11 && t <= 13 ? "th" : u === 1 ? "st" : u === 2 ? "nd" : u === 3 ? "rd" : "th");
  }

  function label(pid, g) {
    const p = person(pid), y = yr(pid);
    const gen = g === 1 ? "parent" : g === 2 ? "grandparent" : `${ord(g - 2)} great-grandparent`;
    return `${name(pid)}${y ? ", b. " + y : ""} — ${gen}`;
  }

  // --- the pedigree -------------------------------------------------------------------------------
  // The pedigree keeps an empty cell wherever a line stops, because that is what holds a generation
  // in line down the column. That is cheap at eight generations (511 cells) and impossible at
  // eighteen (524,287), so this chart has a ceiling of its own and says where it stopped. The fan
  // has no such problem: it draws only the people who exist.
  const PMAX = 10;

  function chart() {
    const slots = walk();
    const deep = Math.min(gens, PMAX);
    let out = "";
    for (let g = 0; g <= deep; g++) {
      const col = (slots[g] || []);
      const n = Math.pow(2, g);
      let cells = "";
      for (let i = 0; i < n; i++) {
        const pid = col[i];
        cells += pid
          ? `<button type="button" class="pcard" data-pid="${Canvas.esc(pid)}" style="--yr:${fill(pid)}">
               <span class="nm">${Canvas.esc(name(pid))}</span>
               <span class="yr">${yr(pid) || ""}</span></button>`
          : `<span class="pcard none" aria-hidden="true"></span>`;
      }
      out += `<div class="pcol" style="--n:${n}">
                <div class="phead">${g === 0 ? Canvas.esc(rootLabel()) : g === 1 ? "Parents"
                      : g === 2 ? "Grandparents" : g + " back"}${
                      g === deep && gens > deep ? ` <span class="pmore">(the fan goes further)</span>` : ""}</div>
                <div class="pcells">${cells}</div></div>`;
    }
    return `<div class="chart">${out}</div>`;
  }

  function rootLabel() {
    const p = person(root);
    if (!p || p.name === "Private") return "You";
    return Family.firstName ? Family.firstName(root) : p.name;
  }

  // --- the view -----------------------------------------------------------------------------------
  // The conventional tree is what the tab opens on (James, 2026-12-23). The fan is the striking
  // thing, but it is the one people have to learn; this is the one they already know how to read.
  let mode = "lines";
  const tips = new Map();          // pid -> the words the hover pill shows

  HMV.tree = {
    label: "Tree",
    scrolls: false,
    title() { const n = name(root); return (n && n !== "Private" ? n + "'s tree" : "Tree") + " · Hitchcock Family History"; },

    // Three ways to read the same ancestry: the fan shows the whole shape at once, the tree opens a
    // line at a time the way the site has always done it, and the pedigree is the plain columns.
    modes() { return [["fan", "Fan"], ["lines", "Tree"], ["chart", "Pedigree"]]; },
    // The chrome marks the chosen mode by reading `v.mode`, so it has to be a property of the view
    // and not just the module's own `mode` -- without it all three read alike and none of the
    // three looked chosen, while People's Faces/Index pair has always filled the one you are on
    // (James, 2026-12-23). `mode` below is the state; this mirrors it for the chrome.
    mode,
    setMode(m) { mode = this.mode = m; paint(); Canvas.refreshChrome(); },   // the zoom readout belongs to the fan only

    opts() {
      if (mode === "lines") return [
        { key: "open", html: `<span class="tx-opt tx-zoom">
            <button type="button" data-gen="-1" aria-label="One fewer generation">&minus;</button>
            <button type="button" data-gen="0" title="Back to four generations">${
              (window.HMTreeLines ? HMTreeLines.depth : 4)} generations</button>
            <button type="button" data-gen="1" aria-label="One more generation">+</button></span>` },
        { key: "zoom", html: `<span class="tx-opt tx-zoom">
          <button type="button" data-z="out" aria-label="Zoom out">&minus;</button>
          <button type="button" data-z="fit" id="tx-zoom-val" title="Fit the whole tree">${
            Math.round((mode === "lines" && window.HMTreeLines ? HMTreeLines.zoom : view.k) * 100)}%</button>
          <button type="button" data-z="in" aria-label="Zoom in">+</button></span>` }
      ];
      const o = [
        { key: "gens", html: `<label class="tx-opt">Generations
            <select id="tx-gens">${[6, 8, 10, 12, 15, 18, 60].map(g =>
              `<option value="${g}"${g === gens ? " selected" : ""}>${g === 60 ? "All" : g}</option>`).join("")}</select></label>` },
        { key: "birth", html: `<button type="button" class="tx-opt tx-birth" aria-pressed="${useBirth}">
            ${useBirth ? "Birth parents" : "As recorded"} &#x21C4;</button>` }
      ];
      // The fan and the Tree both carry this; the Tree's copy is in its own list above. The Tree
      // always could be zoomed -- d3.zoom was on it from the start -- but with no readout and no
      // buttons the only way to find out was to try the wheel, and the comment that used to sit
      // here said it wasn't zoomable at all. The Pedigree still is not: it is a grid of columns
      // sized to the window.
      if (mode === "fan") o.push({ key: "zoom", html: `<span class="tx-opt tx-zoom">
          <button type="button" data-z="out" aria-label="Zoom out">&minus;</button>
          <button type="button" data-z="fit" id="tx-zoom-val" title="Fit the whole tree">${
            Math.round((mode === "lines" && window.HMTreeLines ? HMTreeLines.zoom : view.k) * 100)}%</button>
          <button type="button" data-z="in" aria-label="Zoom in">+</button></span>` });
      return o;
    },

    build(el) {
      host = el;
      el.innerHTML = `<div class="tx-stage"><div class="tx-art"></div></div>`;
      el.addEventListener("click", e => {
        // The fan is one canvas now, so there is no element under the cursor to ask: the cell is
        // worked out from where the click landed. Tree and Pedigree are still SVG and still carry
        // a data-pid per person.
        if (mode === "fan" && cv()) {
          // A drag that ends on a cell is not a click on that person; the capture-phase handler on
          // .tx-art below already stops those before they reach here.
          const cell = cellAt(e);
          if (cell) dispatchEvent(new CustomEvent("hm:person", { detail: { pid: cell.pid, from: cv() } }));
          return;
        }
        const w = e.target.closest("[data-pid]");
        if (w) return dispatchEvent(new CustomEvent("hm:person", { detail: { pid: w.dataset.pid, from: w } }));
      });
      gestures(el.querySelector(".tx-art"));
      el.addEventListener("pointermove", moveTip);
      el.addEventListener("pointerleave", hideTip);
      el.addEventListener("pointerdown", hideTip);
      // The window changing size changes how many pixels a ring is worth, so the names have to be
      // measured again -- otherwise a narrowed window keeps labels that no longer fit.
      addEventListener("resize", () => {
        if (Canvas.view !== "tree" || mode !== "fan") return;
        snap = null;                    // the bitmap is the old size; it would be stretched
        refit(); paintSoon();
      });
      // the chrome's option row is rebuilt by the shell, so listen where the clicks land
      document.getElementById("opts").addEventListener("click", e => {
        if (Canvas.view !== "tree") return;
        if (e.target.closest(".tx-birth")) { useBirth = !useBirth; Canvas.refreshChrome(); paint(); return; }
        const gen = e.target.closest("[data-gen]");
        if (gen && window.HMTreeLines) {
          const d = +gen.dataset.gen;
          if (d) HMTreeLines.deeper(d); else { HMTreeLines.deeper(4 - HMTreeLines.depth); }
          Canvas.refreshChrome();
          return;
        }
        const z = e.target.closest("[data-z]");
        if (z && mode === "lines" && window.HMTreeLines) {
          if (z.dataset.z === "fit") HMTreeLines.fitNow();
          else HMTreeLines.zoomBy(z.dataset.z === "in" ? 1.6 : 1 / 1.6);
          return;
        }
        if (z && box) {
          const c = { x: box.x + box.w / 2, y: box.y + box.h / 2 };
          if (z.dataset.z === "fit") fit();
          else zoomTo(view.k * (z.dataset.z === "in" ? 1.6 : 1 / 1.6), c.x, c.y);
        }
      });
      document.getElementById("opts").addEventListener("change", e => {
        if (Canvas.view !== "tree" || e.target.id !== "tx-gens") return;
        gens = +e.target.value; paint();
      });
    },

    show(el, arg) {
      const want = arg || (typeof Viewer !== "undefined" ? Viewer.mapId() : null) || GRAPH.james_id;
      if (want !== root) { root = want; paint(); }
      else if (!el.querySelector("canvas.fan, svg.lines, .chart")) paint();
    }
  };

  // The name under the cursor. It was the browser's own <title> tooltip until 2026-12-22, which is
  // the wrong thing twice over: it waits about a second before it appears, and it is drawn by the
  // operating system, so it belongs to no design at all. In the reference the name is there the
  // instant the cursor crosses a cell, in a small dark pill that rides just above it -- which is a
  // good part of why that fan feels alive and ours felt like a picture.
  let tipEl = null, tipPid = null;

  function moveTip(e) {
    if (mode !== "fan" || gesturing) return hideTip();
    const cell = cellAt(e);
    // The highlight under the cursor was a CSS :hover on the path. With one canvas it is a repaint
    // with that cell in its hot colour -- which is why hoverPid is tracked here and nowhere else.
    const was = hoverPid;
    hoverPid = cell ? cell.pid : null;
    if (hoverPid !== was) hoverPaint();
    if (!cell) return hideTip();
    const pid = cell.pid;
    if (!tipEl) {
      tipEl = document.createElement("div");
      tipEl.className = "tx-tip";
      host.appendChild(tipEl);
    }
    // Only the wedges put themselves in `tips`. The hub carries a data-pid too, so hovering the
    // person at the centre produced a pill with nothing in it -- a 20x8 near-black bar sitting on
    // the paper, which is exactly what it looked like (James, 2026-12-23). Nothing to say, no pill;
    // the hub prints that person's name underneath it anyway.
    const txt = tips.get(pid);
    if (!txt) return hideTip();
    if (pid !== tipPid) { tipPid = pid; tipEl.textContent = txt; }
    const b = host.getBoundingClientRect();
    const w2 = tipEl.offsetWidth / 2;
    const x = Math.min(b.width - w2 - 8, Math.max(w2 + 8, e.clientX - b.left));
    // translate(-50%,-100%) centres the pill on the cursor and lifts it clear: a percentage here is
    // of the pill itself, which a margin would not be (a margin percentage is of the container).
    tipEl.style.transform = `translate(${Math.round(x)}px, ${Math.round(e.clientY - b.top - 14)}px)`
                          + ` translate(-50%, -100%)`;
    tipEl.classList.add("on");
  }
  function hideTip() {
    if (hoverPid !== null) { hoverPid = null; if (mode === "fan") hoverPaint(); }
    if (tipEl) { tipEl.classList.remove("on"); tipPid = null; }
  }

  function paint() {
    if (!host || !root) return;
    hideTip();
    view = { k: 1, x: 0, y: 0 };
    gesturing = false; clearTimeout(endTimer);
    host.querySelector(".tx-stage").classList.toggle("full", mode !== "chart");
    const art = host.querySelector(".tx-art");
    if (mode === "lines") {
      // loaded the first time this mode is opened, and only then: it brings d3 with it
      art.innerHTML = "";
      const go = () => window.HMTreeLines && HMTreeLines.draw(art, root);
      if (window.HMTreeLines) go();
      else Family.script("views/tree.lines.js").then(go, () => {
        art.innerHTML = `<p class="tl-wait">The tree would not load.</p>`; });
      return;
    }
    art.innerHTML = mode === "fan" ? fan() : chart();
    if (mode === "fan") {
      // the canvas has no size until it is on the page, and refit() needs that size
      requestAnimationFrame(() => { refit(); paintSoon(); });
    }
  }
})();
