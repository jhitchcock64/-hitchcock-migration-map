"""
Smoke test for the person page (person.html): kinds of people (ancestor, bio, family stories, no portrait, military,
off the map, unknown), privacy while locked (every living person on the map and 60 off it show only "Private"),
links from People, "Find a person" reaching someone off the map, the phone layout, and load time on a slow connection.

Needs the site served (python -m http.server 8765 in the repo), or give the live site's address.
Usage:  python tools/check_person.py [base_url] [shots_dir]      (default http://localhost:8765/)
Exit code 0 = all checks passed.
"""
import json, sys, re, time, os
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
base = sys.argv[1] if len(sys.argv) > 1 else 'http://localhost:8765/'
shots = sys.argv[2] if len(sys.argv) > 2 else None
def const(name, file):
    s = open(os.path.join(ROOT, file), encoding='utf-8').read(); i = s.index('const ' + name + ' = ') + len('const ' + name + ' = ')
    return json.JSONDecoder().raw_decode(s[i:])[0]
G = const('GRAPH', 'data.js')['people']
R = const('RELATIVES', 'relatives.js')
MIL = const('MILITARY', 'data.js')
living_map = [k for k, v in G.items() if v['name'] == 'Private']
living_off = ['@' + R['id'][k] + '@' for k in range(len(R['id'])) if not R['n'][k] and '@' + R['id'][k] + '@' not in G]
fails = []
def check(cond, what):
    print(('ok   ' if cond else 'FAIL ') + what)
    if not cond: fails.append(what)
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1366, 'height': 900})
    errs = []; pg.on('pageerror', lambda e: errs.append(str(e)))
    def open_(pid):
        pg.goto(base + 'person.html#p=' + pid); pg.wait_for_selector('#page h1', timeout=30000); pg.wait_for_timeout(1500)
        return pg.inner_text('#page')
    t = open_('@I240014481745@')
    check('Albert Carl Hitchcock' in t and 'Timeline' in t and 'Children with Doris Lillian Sherwood' in t, 'ancestor page: Albert Carl Hitchcock')
    rel = pg.eval_on_selector('#rel', 'e => e.textContent')
    check(rel == 'Great-grandfather', 'relationship line: ' + rel)
    check(pg.query_selector('aside a[href*="I240014574114"]') is not None, 'off-map daughter Barbara Ann linked')
    if shots: pg.screenshot(path=os.path.join(shots, 'person-desktop.png'))
    t = open_('@I240014571865@')
    check('fuller life story from the family' in t, 'bio person, locked: password note (John Sherwood)')
    t = open_('@I240014574981@')
    check('Family stories about' in t and 'Dearest Dad' not in t and 'Bayh' not in t, 'family stories, locked: hidden, with a note')
    t = open_('@I242215784874@')
    check('No photo yet' in t and 'Moments in history' in t, 'Worthington: no portrait, moments in history')
    mil = next(iter(MIL))
    t = open_(mil)
    check('Military service' in t, 'military service section: ' + G[mil]['name'])
    t = open_('@I240014573869@')
    check('Mary Raymond Hitchcock' in t and 'George Charles Akerstrom' in t, 'off-map page: Mary Raymond Hitchcock')
    t = open_('@I999999999@')
    check('Not found' in t, 'unknown id: Not found')
    # privacy: every living person on the map, and 60 off it, show only "Private" while locked
    bad = []
    for pid in living_map + living_off[:60]:
        t = open_(pid)
        if t.split('\n')[0].strip() != 'Private' or re.search(r'\b(19|20)\d\d\b', t): bad.append(pid)
    check(not bad, f'privacy: {len(living_map)} living on the map + {min(60, len(living_off))} off it show only "Private" ({bad[:3]})')
    pg.goto(base + 'people.html'); pg.wait_for_timeout(2000)
    check('person.html#p=' in pg.eval_on_selector('#list a.row', 'a => a.href'), 'People rows open person.html')
    pg.goto(base + 'about.html'); pg.wait_for_timeout(1500)
    pg.fill('#sh-find-q', 'akerstrom'); pg.wait_for_timeout(2500)
    hits = pg.inner_text('#sh-find-list')
    check('George Charles Akerstrom' in hits and 'not on the map' in hits, 'Find a person finds someone off the map')
    pg.click('.sh-hit'); pg.wait_for_selector('#page h1'); pg.wait_for_timeout(1000)
    check('Akerstrom' in pg.inner_text('#page h1'), 'choosing the result opens their page')
    check(not errs, f'no page errors ({errs[:2]})')
    pg.close()
    ph = b.new_page(viewport={'width': 375, 'height': 812}, is_mobile=True)
    ph.goto(base + 'person.html#p=@I240014481745@'); ph.wait_for_selector('#page h1'); ph.wait_for_timeout(2000)
    w = ph.evaluate('document.documentElement.scrollWidth')
    check(w <= 375, f'phone: no sideways scroll (page width {w})')
    if shots: ph.screenshot(path=os.path.join(shots, 'person-phone.png'))
    ph.close()
    # a fresh visit on a slow connection: about a good 4G phone, 4 Mb/s down, 150 ms latency (python's http.server
    # doesn't compress, so locally this is far slower than the live site, which does)
    ctx = b.new_context(viewport={'width': 375, 'height': 812})
    sp = ctx.new_page(); cdp = ctx.new_cdp_session(sp)
    cdp.send('Network.enable'); cdp.send('Network.emulateNetworkConditions', {'offline': False, 'latency': 150, 'downloadThroughput': 4e6 / 8, 'uploadThroughput': 1e6 / 8})
    t0 = time.time(); sp.goto(base + 'person.html#p=@I240014481745@')
    sp.wait_for_function('document.querySelector("#page h1") && document.querySelector("aside")', timeout=120000)
    print(f'info slow connection: page readable after {time.time() - t0:.1f} s')
    ctx.close(); b.close()
print('\nFAILED: ' + '; '.join(fails) if fails else '\nALL PASSED')
sys.exit(1 if fails else 0)
