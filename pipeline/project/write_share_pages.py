"""
Share pages (James, 2026-12-28): one tiny page per person, so that a link to someone shows their name.

  python3 pipeline/project/write_share_pages.py [site folder]       (no password needed)

Messages, Facebook, email and the rest build a link's preview from the page's own HTML. They run no
JavaScript and never see what follows a "#", so every #/person/<id> link looked like the front page.
p/<digits>.html carries the person's name, years, places and portrait in its <head>, then sends the
visitor on to the person in the canvas. canvas.js puts /p/<digits> in the address bar while someone is open.

Only what is already public is used: data_ext.js and profiles_ext.js (the core plus the cousins), in which
the living are "Private". Nobody living gets a page. Pages for people no longer public are deleted.
Run at the end of run_extended.sh.
"""
import glob, html, json, os, re, sys

REPO = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SITE = 'https://hitchcockgenealogy.com/'
NAME = 'Hitchcock Family History'


def _const(path, name):
    src = open(path, encoding='utf-8').read()
    i = src.index('const ' + name + ' = ') + len('const ' + name + ' = ')
    return json.JSONDecoder().raw_decode(src[i:])[0]


def _year(s):
    m = re.search(r'\b(\d{3,4})(?:/\d\d?)?\s*$', s or '')
    if not m: return ''
    return ('about ' if re.match(r'(?i)(abt|about|bef|before|aft|after)', s) else '') + m.group(1)


def _event(word, e):
    date, place = (list(e or []) + ['', ''])[:2]
    if not date and not place: return ''
    on = ''
    if date: on = (' ' if re.match(r'(?i)(about|before|after|between|from)', date) else ' on ' if re.match(r'\d{1,2} ', date) else ' in ') + date
    return word + on + (' in ' + place if place else '')


def page(pid, g, pr, core, site):
    n = pid.strip('@I')
    b, d = _year((pr.get('b') or [''])[0]), _year((pr.get('d') or [''])[0])
    years = f'{b}–{d}' if b and d else f'born {b}' if b else f'died {d}' if d else ''
    title = g['name'] + (f' ({years})' if years else '')
    bits = [x for x in (_event('born', pr.get('b')), _event('died', pr.get('d'))) if x]
    desc = '; '.join(bits)
    desc = (desc[0].upper() + desc[1:] + '. ' if desc else '') + 'Their story, family and journeys.'
    e = lambda s: html.escape(s, quote=True)
    ph = (pr.get('ph') or [''])[0]
    img = ''
    if ph and os.path.exists(os.path.join(site, ph)):
        img = f'<meta property="og:image" content="{SITE}{e(ph)}">\n<meta property="og:image:alt" content="{e(g["name"])}">\n'
    # someone only in the cousins' data opens with that data, for this visit
    to = ('../' if core else '../?ext=1') + '#/person/' + pid.replace('@', '%40')
    return f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)} · {NAME}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="profile">
<meta property="og:site_name" content="{NAME}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}p/{n}">
{img}<meta name="twitter:card" content="summary">
<link rel="canonical" href="{SITE}p/{n}">
<script>location.replace("{to}");</script>
</head><body><p><a href="{to}">{e(title)}</a></p></body></html>
'''


def main(site=REPO):
    core = _const(os.path.join(site, 'data.js'), 'GRAPH')['people']
    people, prof = dict(core), dict(_const(os.path.join(site, 'profiles.js'), 'PROFILES')['people'])
    if os.path.exists(os.path.join(site, 'data_ext.js')):
        people = {**_const(os.path.join(site, 'data_ext.js'), 'GRAPH')['people'], **core}
        prof = {**_const(os.path.join(site, 'profiles_ext.js'), 'PROFILES')['people'], **prof}
    out, want, wrote = os.path.join(site, 'p'), set(), 0
    os.makedirs(out, exist_ok=True)
    for pid, g in people.items():
        # both tests: a name that is public, and a public profile (the living have neither)
        if g.get('name') in (None, '', 'Private') or pid not in prof or not re.fullmatch(r'@I\d+@', pid): continue
        path = os.path.join(out, pid.strip('@I') + '.html')
        want.add(path)
        text = page(pid, g, prof[pid], pid in core, site)
        if os.path.exists(path) and open(path, encoding='utf-8').read() == text: continue
        with open(path, 'w', encoding='utf-8', newline='\n') as fh: fh.write(text)
        wrote += 1
    gone = [f for f in glob.glob(os.path.join(out, '*.html')) if f not in want]
    for f in gone: os.remove(f)
    print(f'share pages: {len(want)} in p/ ({wrote} written, {len(gone)} removed)')


if __name__ == '__main__':
    main(os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else REPO)
