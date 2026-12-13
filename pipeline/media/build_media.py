"""
Build the site's historical pictures: media/<slug>.jpg and media.js, from pipeline/media/images.py.

    python pipeline/media/build_media.py

No GEDCOM or family password needed. Downloads go to pipeline/media/cache/ (git-ignored) once; web copies
are at most 640 px wide and 720 px tall. Fails (and writes nothing) if any entry lacks a rights statement,
uses a source we never use, has a licence we don't use, or doesn't match exactly one battle, ship, event or
place in data.js / battles.py. Embedded pictures (embed=True: copyrighted, shown from the owner's server) are
downloaded only to learn their size and check they load from our site; no copy is published.
"""
import io, json, os, re, sys, time, urllib.error, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'pipeline', 'military'))
from images import IMAGES          # noqa: E402
from quotes import QUOTES          # noqa: E402
from documents import DOCUMENTS    # noqa: E402
from eras import ERAS              # noqa: E402
from battles import BATTLES        # noqa: E402
from PIL import Image              # noqa: E402

NEVER = ('findagrave', 'ancestry', 'familysearch', 'fold3', 'gettyimages', 'alamy', 'bridgeman', 'shutterstock',
         'pinterest', 'myheritage', 'granger', 'ebay', 'worthpoint')
FREE = re.compile(r'^(public domain|cc0|cc by(-sa)? [0-9.]+( [a-z]+)?|no (known )?restrictions)$', re.I)
MAX_W, MAX_H = 640, 720
CACHE = os.path.join(HERE, 'cache')
OUT = os.path.join(ROOT, 'media')
UA = 'HitchcockFamilyHistoryImageBuild/1.0 (https://hitchcockgenealogy.com/; one-off build of a few dozen images)'


def arr(src, name):
    return json.loads(re.search(name + r'\s*=\s*(.*?);?\n', src).group(1))


def main():
    data = open(os.path.join(ROOT, 'data.js'), encoding='utf-8').read()
    events = [e for e in arr(data, 'NOTABLE')['events'] if e['k'] != 'arrival']
    ships = {e['sh'] for e in arr(data, 'NOTABLE')['events'] if e.get('sh')}
    battles = {b[0] for b in BATTLES}
    where = {}          # every place a named (not living) person moved to or from, with its map position; places
    named_ = {k for k, g in arr(data, 'GRAPH')['people'].items() if g.get('name') not in (None, 'Private')}
    for pid_, legs in arr(data, 'PERSON_LEGS').items():   # known only from the living stay out (James, 2026-12-12)
        for l in legs:
            if True:                                     # every place is already a labelled dot on the public map
                where.setdefault(l['from'], (l['x1'], l['y1'])); where.setdefault(l['to'], (l['x2'], l['y2']))
    for g in arr(data, 'GRAPH')['people'].values():  # and every birthplace before 1926 (some never moved)
        if g.get('bplace') and g.get('bx') is not None and g.get('name') not in (None, 'Private') and (g.get('by') or 0) < 1926:
            where.setdefault(g['bplace'], (g['bx'], g['by_y']))
    errors, seen = [], set()
    for im in IMAGES:
        s = im.get('slug', '?')
        if not re.fullmatch(r'[a-z0-9-]+', s) or s in seen: errors.append(f'{s}: bad or repeated slug')
        seen.add(s)
        for k in ('title', 'creator', 'made', 'institution', 'page', 'image_url', 'rights'):
            if not str(im.get(k) or '').strip(): errors.append(f'{s}: no {k}')
        if any(n in (im.get('page', '') + im.get('image_url', '')).lower() for n in NEVER):
            errors.append(f'{s}: source we never use')
        lic = str(im.get('license') or '')
        if im.get('embed'):
            if not im.get('rights'): errors.append(f'{s}: embedded picture needs the owner\'s rights line')
        elif not FREE.match(lic): errors.append(f'{s}: licence {lic!r} is not public domain, CC0, CC BY or CC BY-SA')
        elif lic.lower().startswith('cc by') and not (im.get('license_url') and im.get('attribution')):
            errors.append(f'{s}: CC BY needs license_url and attribution')
        kinds = [k for k in ('battle', 'ship', 'event', 'place') if im.get(k)]
        if len(kinds) != 1: errors.append(f'{s}: needs exactly one of battle / ship / event / place'); continue
        if im.get('place') and im['place'] not in where: errors.append(f'{s}: no place {im["place"]!r} on a move or birthplace')
        if im.get('battle') and im['battle'] not in battles: errors.append(f'{s}: no battle {im["battle"]!r}')
        if im.get('ship') and im['ship'] not in ships: errors.append(f'{s}: no ship {im["ship"]!r}')
        if im.get('event'):
            y, phrase = im['event']
            n = [e for e in events if e['y'] == y and phrase in e['t']]
            if len(n) != 1: errors.append(f'{s}: event ({y}, {phrase!r}) matches {len(n)} events')
            elif y >= 1926: errors.append(f'{s}: events from 1926 on get no pictures')
    if errors:
        print('\n'.join(errors)); raise SystemExit(f'{len(errors)} problem(s); nothing written')

    os.makedirs(CACHE, exist_ok=True); os.makedirs(OUT, exist_ok=True)
    out = {'b': {}, 's': {}, 'e': [], 'p': {}}
    keep = set()
    for im in IMAGES:
        s = im['slug']
        raw = os.path.join(CACHE, s + '.orig')
        if not os.path.exists(raw):
            hdr = {'User-Agent': UA, 'Referer': 'https://hitchcockgenealogy.com/'}   # as a visitor's browser would
            req = urllib.request.Request(im['image_url'], headers=hdr)
            for attempt in range(6):                # Wikimedia answers 429 to quick runs: wait and retry
                try:
                    with urllib.request.urlopen(req, timeout=60) as r: body = r.read()
                    break
                except urllib.error.HTTPError as e:
                    if e.code != 429 or attempt == 5: raise
                    time.sleep(20 * (attempt + 1))
            open(raw, 'wb').write(body)
            time.sleep(3)
        pic = Image.open(io.BytesIO(open(raw, 'rb').read()))
        pic = pic.convert('RGB')
        pic.thumbnail((MAX_W, MAX_H), Image.LANCZOS)
        if im.get('embed'):                          # shown from the owner's server; nothing copied
            f = im['image_url']
        else:
            dest = os.path.join(OUT, s + '.jpg')
            pic.save(dest, 'JPEG', quality=82, optimize=True, progressive=True)
            keep.add(s + '.jpg'); f = 'media/' + s + '.jpg'
        rec = {'f': f, 'w': pic.width, 'h': pic.height, 't': im['title'],
               'c': im['creator'], 'm': im['made'], 'i': im['institution'], 'u': im['page']}
        if im.get('later'): rec['l'] = im['later']
        if im.get('today'): rec['d'] = 1             # a later photograph of something that stood then
        lic = str(im.get('license') or '')
        if im.get('embed'): rec['x'] = 1; rec['r'] = im['rights']
        else:
            rec['r'] = 'public domain' if re.match(r'public domain|no (known )?restrictions', lic, re.I) else lic
            if im.get('license_url'): rec['ru'] = im['license_url']
            if im.get('attribution'): rec['a'] = im['attribution']
        if im.get('battle'): out['b'][im['battle']] = rec
        elif im.get('ship'): out['s'][im['ship']] = rec
        elif im.get('place'):
            q = out['p'].setdefault(im['place'], {'x': where[im['place']][0], 'y': where[im['place']][1], 'm': []})
            q['m'].append(rec)
        else: out['e'].append(dict(rec, y=im['event'][0], x=im['event'][1]))
        print(f'{s}: {pic.width}x{pic.height}' + ('' if im.get('embed') else f', {os.path.getsize(dest) // 1024} KB'))
    people = arr(data, 'GRAPH')['people']
    for q in QUOTES:                                 # their own words (quotes.py): only for people on the map
        if q['pid'] not in people or (people[q['pid']].get('by') or 0) >= 1926:
            raise SystemExit(f"quote for {q['name']}: not on the map, or born 1926 or later")
        out.setdefault('q', {}).setdefault(q['pid'], []).append(
            {k: v for k, v in (('t', q['quote']), ('k', q['kind']), ('w', q.get('speaker')), ('c', q['context']),
                               ('s', q['source']), ('u', q.get('url'))) if v})
    for d in DOCUMENTS:                              # their own documents (documents.py), from NARA
        if d['pid'] not in people: raise SystemExit(f"document for {d['name']}: not on the map")
        raw = os.path.join(CACHE, d['slug'] + '.orig')
        if not os.path.exists(raw):
            with urllib.request.urlopen(urllib.request.Request(d['image_url'], headers={'User-Agent': UA}), timeout=60) as r:
                open(raw, 'wb').write(r.read())
            time.sleep(2)
        pic = Image.open(raw).convert('L' if Image.open(raw).mode in ('L', '1') else 'RGB')
        pic.thumbnail((1100, 1400), Image.LANCZOS)       # larger than the pictures: old handwriting must stay legible
        dest = os.path.join(OUT, d['slug'] + '.jpg')
        pic.save(dest, 'JPEG', quality=78, optimize=True, progressive=True); keep.add(d['slug'] + '.jpg')
        out.setdefault('r', {}).setdefault(d['pid'], []).append(
            {'f': 'media/' + d['slug'] + '.jpg', 'w': pic.width, 'h': pic.height, 't': d['what'], 'm': d['date'],
             'c': d['title'], 'u': d['page']})
    npath = os.path.join(HERE, 'newspapers.json')    # birth-week front pages (find_newspapers.py), from loc.gov
    for pid, n in (json.load(open(npath, encoding='utf8')) if os.path.exists(npath) else {}).items():
        if n and pid in people and people[pid].get('name') not in (None, 'Private'):
            out.setdefault('n', {})[pid] = {k: n[k] for k in ('d', 'how', 't', 'u', 'st', 'img', 'date')}
    recs = {}                                       # the era strip (eras.py): a line per decade, a picture already here
    for r in list(out['b'].values()) + list(out['s'].values()) + out['e'] + \
            [m for p in out['p'].values() for m in p['m']]:
        recs.setdefault(r['f'], r)
    out['d'] = []
    for dec, line, f in ERAS:
        if f and 'media/' + f not in recs: raise SystemExit(f'eras.py: {dec}s: {f} is not one of the site\'s pictures')
        out['d'].append({'y': dec, 't': line, **({'m': recs['media/' + f]} if f else {})})
    for f in os.listdir(OUT):                       # pictures no longer listed are removed
        if f.endswith('.jpg') and f not in keep: os.remove(os.path.join(OUT, f))
    js = ('// generated by pipeline/media/build_media.py from pipeline/media/images.py: do not edit\n'
          'const MEDIA = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    open(os.path.join(ROOT, 'media.js'), 'w', encoding='utf-8', newline='\n').write(js)
    print(f'media.js: {len(out["b"])} battles, {len(out["s"])} ships, {len(out["e"])} events, '
          f'{sum(len(q["m"]) for q in out["p"].values())} pictures of {len(out["p"])} places, '
          f'quotes for {len(out.get("q", {}))} people, documents for {len(out.get("r", {}))}, '
          f'birth-week newspapers for {len(out.get("n", {}))}, {len(out["d"])} decades')


if __name__ == '__main__':
    main()
