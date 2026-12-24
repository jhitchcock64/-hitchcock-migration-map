"""
"The world when they were born" (piece 6 of the historical-images plan, James, 2026-12-12): for each ancestor born in
the United States from 1777 to 1925 with a full birth date, a newspaper front page from that week, from the Library of
Congress's Chronicling America (public domain). Same state if it has one that week, else that month, else any state
that week; the caption says which. Writes pipeline/media/newspapers.json (committed, so a rebuild needn't ask again);
build_media.py puts it into media.js as MEDIA.n. Re-run only to add people: known answers are kept.

    python -X utf8 pipeline/media/find_newspapers.py
"""
import datetime, json, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(HERE, 'newspapers.json')
UA = 'HitchcockFamilyHistoryNewspaperLookup/1.0 (https://hitchcockgenealogy.com/; one lookup per ancestor)'
STATES = ['Alabama', 'Alaska', 'Arizona', 'Arkansas', 'California', 'Colorado', 'Connecticut', 'Delaware', 'Florida',
          'Georgia', 'Hawaii', 'Idaho', 'Illinois', 'Indiana', 'Iowa', 'Kansas', 'Kentucky', 'Louisiana', 'Maine',
          'Maryland', 'Massachusetts', 'Michigan', 'Minnesota', 'Mississippi', 'Missouri', 'Montana', 'Nebraska',
          'Nevada', 'New Hampshire', 'New Jersey', 'New Mexico', 'New York', 'North Carolina', 'North Dakota', 'Ohio',
          'Oklahoma', 'Oregon', 'Pennsylvania', 'Rhode Island', 'South Carolina', 'South Dakota', 'Tennessee', 'Texas',
          'Utah', 'Vermont', 'Virginia', 'Washington', 'West Virginia', 'Wisconsin', 'Wyoming', 'District of Columbia']
MON = {m: i + 1 for i, m in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split())}


def state_of(place):
    parts = [p.strip() for p in (place or '').split(',')]
    if parts and parts[-1] in ('USA', 'United States'): parts = parts[:-1]
    if parts and parts[-1] == 'D.C.': return 'District of Columbia', parts
    return (parts[-1] if parts and parts[-1] in STATES else None), parts


def search(d1, d2, state):
    q = {'dates': f'{d1}/{d2}', 'fo': 'json', 'c': '100', 'at': 'results,pagination'}
    if state: q['fa'] = 'location_state:' + state.lower()
    url = 'https://www.loc.gov/collections/chronicling-america/?' + urllib.parse.urlencode(q)
    for wait in (30, 60, 120, 300, 600, 900):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=60) as r:
                j = json.load(r)
            return [x for x in j.get('results', []) if 'issue' in (x.get('type') or []) and x.get('image_url')]
        except Exception as e:  # noqa: BLE001
            print('  retry', e, file=sys.stderr); time.sleep(wait)
    raise SystemExit('loc.gov not answering')


def main():
    s = open(os.path.join(ROOT, 'profiles.js'), encoding='utf8').read()
    P = json.loads(s[s.index('{'):s.rindex('}') + 1])['people']
    have = json.load(open(OUT, encoding='utf8')) if os.path.exists(OUT) else {}
    todo = []
    for pid, p in P.items():
        b = p.get('b') or []
        m = re.match(r'^(\d{1,2}) (\w{3}) (\d{4})$', b[0] if b else '')
        if not m or pid in have: continue
        y = int(m[3]); st, parts = state_of(b[1] if len(b) > 1 else '')
        if 1777 <= y <= 1925 and st: todo.append((pid, datetime.date(y, MON[m[2]], int(m[1])), st, parts))
    print(len(todo), 'to look up')
    for n, (pid, day, st, parts) in enumerate(todo):
        a, z = day - datetime.timedelta(days=3), day + datetime.timedelta(days=3)
        hit, how = search(a, z, st), 'week'
        if not hit:
            time.sleep(5); hit, how = search(day - datetime.timedelta(days=15), day + datetime.timedelta(days=15), st), 'month'
        if not hit:
            time.sleep(5); hit, how = search(a, z, None), 'week-elsewhere'
            hit = [x for x in hit if (x.get('location_country') or [''])[0] == 'united states'
                   and (x.get('location_state') or [''])[0] != 'puerto rico']
        town = (parts[-2] if len(parts) > 1 else '').lower()
        if hit:
            hit.sort(key=lambda x: (town not in (x.get('location_city') or []) and town not in str(x.get('location_county')),
                                    abs((datetime.date.fromisoformat(x['date']) - day).days)))
            x = hit[0]
            img = x['image_url'][0].split('#')[0]
            have[pid] = {'d': day.isoformat(), 'how': how, 't': x['title'], 'u': x['url'], 'date': x['date'],
                         'st': (x.get('location_state') or [''])[0].title(), 'img': re.sub(r'/full/[^/]+/', '/full/!600,800/', img)}
        else:
            have[pid] = None
        print(n + 1, pid, day, st, how if hit else 'none', (hit[0]['title'][:60] if hit else ''))
        json.dump(have, open(OUT, 'w', encoding='utf8'), indent=0, ensure_ascii=False, sort_keys=True)
        time.sleep(8)


if __name__ == '__main__':
    main()
