"""Render every portrait as the site crops it, so the crops can be checked by eye.

The round thumbnails are the one thing on the site that cannot be verified by a test: whether a circle
lands on a face or on a collar is a judgement. This writes two sheets to look at --

    python -I tools/contact_sheet.py            both sheets, then serve them yourself
    python -I tools/contact_sheet.py --sync     rewrite photo_crops.js from photo_crops.json first

  contact_sheet.html   every portrait cropped exactly as the faces wall crops it, crops applied
  contact_full.html    the same pictures uncropped, to see what the circle had to work with

Edit photo_crops.json, run with --sync, reload the sheet, look again. Both sheets are build output and
are git-ignored; photo_crops.json is the record and is committed.
"""
import io, json, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def load():
    s = io.open(os.path.join(ROOT, "profiles.js"), encoding="utf-8").read()
    people = json.loads(s[s.index("{"):s.rindex("}") + 1])["people"]
    ph = {p: v["ph"] for p, v in people.items() if v.get("ph")}
    g = io.open(os.path.join(ROOT, "data.js"), encoding="utf-8").read()
    i = g.index("const GRAPH"); line = g[i:g.index("\n", i)]
    names = {k: v.get("name", "") for k, v in
             json.loads(line[line.index("{"):].rstrip().rstrip(";"))["people"].items()}
    return ph, names

def sync(crops):
    """Write the browser's copy. This used to leave out "thumbs", which is what tells the page to serve
    the face-centred cut instead of the original, so running --sync quietly undid the re-crop. It now
    writes everything the site reads, and nothing it does not: the reasons a source is unusable stay in
    photo_crops.json for us, while the page gets only the list of people to leave out."""
    out = {
        "default": crops["default"],
        "crops": crops["crops"],
        "thumbs": sorted(crops.get("thumbs", [])),
        # pictures that are not usable portraits -- a sketch of someone else, halftone noise, a blur.
        # Shown nowhere the site is choosing faces for its own sake, such as the front page wall.
        "bad": sorted(crops.get("bad_sources", {})),
    }
    io.open(os.path.join(ROOT, "photo_crops.js"), "w", encoding="utf-8").write(
        "// Generated from photo_crops.json by tools/contact_sheet.py --sync. Do not edit here.\n"
        "// Where to sit each round portrait, which have face-centred cuts, and which are unusable.\n"
        "const PHOTO_CROPS = " + json.dumps(out, sort_keys=True, separators=(",", ":")) + ";\n")

HEAD = """<!DOCTYPE html><meta charset="utf-8"><title>%s</title>
<style>
 body{margin:0;background:#ece2c8;font:12px Georgia,serif;color:#241d13}
 .grid{display:grid;grid-template-columns:repeat(%d,1fr);gap:9px;padding:10px}
 figure{margin:0;text-align:center}
 %s
 figcaption{font-size:9.5px;line-height:1.15;margin-top:3px;height:23px;overflow:hidden}
 b{color:#7d2b22} .bad b{color:#fff;background:#7d2b22;padding:0 3px;border-radius:2px}
</style>
<div class="grid">"""

def main():
    crops = json.load(io.open(os.path.join(ROOT, "photo_crops.json"), encoding="utf-8"))
    if "--sync" in sys.argv: sync(crops); print("photo_crops.js rewritten")
    ph, names = load()
    bad, dflt, per = crops.get("bad_sources", {}), crops["default"], crops["crops"]
    rows = [(n, pid, m[0], names.get(pid, pid))
            for n, (pid, m) in enumerate(sorted(ph.items(), key=lambda kv: names.get(kv[0], "zz")), 1)]

    cells = []
    for n, pid, src, nm in rows:
        c = per.get(pid, dflt)
        st = f"object-position:50% {c['y']}%;"
        if c.get("z", 1) > 1:   # scaled about where the face lands, not about the pan value
            st += (f"transform:scale({c['z']});"
                   f"transform-origin:{c.get('ox', 50)}% {c.get('oy', 42)}%;")
        cells.append(f'<figure class="{"bad" if pid in bad else ""}"><span class="c">'
                     f'<img src="{src}" style="{st}"></span>'
                     f'<figcaption><b>{n}</b> {nm}</figcaption></figure>')
    io.open(os.path.join(ROOT, "contact_sheet.html"), "w", encoding="utf-8").write(
        HEAD % ("Portrait crops", 8,
                ".c{display:block;width:100%;aspect-ratio:1;border-radius:50%;overflow:hidden;"
                "background:#f8f2e2;box-shadow:0 0 0 2px #f6efdd,0 0 0 3px #9c7a2e}"
                ".c img{width:100%;height:100%;object-fit:cover;display:block}")
        + "\n".join(cells) + "</div>")

    io.open(os.path.join(ROOT, "contact_full.html"), "w", encoding="utf-8").write(
        HEAD % ("Portraits, uncropped", 9,
                "img{width:100%;aspect-ratio:4/5;object-fit:fill;display:block;border:1px solid #9c7a2e}")
        + "\n".join(f'<figure class="{"bad" if pid in bad else ""}"><img src="{src}">'
                    f'<figcaption><b>{n}</b> {nm}</figcaption></figure>' for n, pid, src, nm in rows)
        + "</div>")
    print(f"{len(rows)} portraits · {len(per)} hand-placed · {len(bad)} unusable sources")
    print("contact_sheet.html and contact_full.html written; serve the repo and look at them")

main()
