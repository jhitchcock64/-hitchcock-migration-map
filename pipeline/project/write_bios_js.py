"""
Research bios (James, 2026-11-28): plain-English life stories written from the family's research,
shown in the map's profile panel only with the family password.

  python pipeline/project/write_bios_js.py [site folder]       (needs HM_PASSPHRASE)

The bios are written by hand (by the research runs) in the research repository, one file per person,
genealogy-research/bios/<digits>.json (HM_BIOS overrides the folder). That repository is private and
local; their plain text must never be committed here, since this repository is public. This script
checks them and writes two files:

  bios/NN.js        the bios split into SHARDS files by a hash of the person's id (so a redraft changes one
                    file and a profile fetches about 1/64 of the whole), each encrypted with the family
                    password (privacy.py): BIOS_SHARD[NN] = {pid: bio}; loaded by the map only once unlocked
  bios_index.js     BIOS_INDEX = {pid: NN}, who has one (dead ancestors already on the map), so a locked
                    page can say that more is shown with the password

A bio is held back (left out, and listed) if it is for someone not on the map, names a living relative
(unless the name is in its ok_names, checked by hand as a dead namesake), cites a finding the ledger now
marks wrong-person or no longer has, or has a [n] marker with no source. A bio for a living person on the
map is a hard failure. (A bio's "left_out" lists findings its writer chose not to use; bios.py status
reads it, this script doesn't.) write_data_js.py runs this at the end of the core pass.
"""
import os, sys, re, json, glob, hashlib
PROJECT_DIR = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.dirname(os.path.dirname(PROJECT_DIR))
sys.path.insert(0, PROJECT_DIR)
import privacy


def _const(path, name):
    src = open(path, encoding='utf-8').read()
    i = src.index('const ' + name + ' = ') + len('const ' + name + ' = ')
    return json.JSONDecoder().raw_decode(src[i:])[0]


def living_names(site):
    """Full names of every living person: the map's (PRIVATE) and everyone else's in the GEDCOM (relatives.js)."""
    pw = privacy.password()
    names = set()
    priv = _const(os.path.join(site, 'data.js'), 'PRIVATE')
    for p in privacy.decrypt(priv, pw)['graph'].values():
        names.add(p.get('name', ''))
    rpath = os.path.join(site, 'relatives.js')
    if os.path.exists(rpath):
        rel = _const(rpath, 'RELATIVES')
        for n, b, d in privacy.decrypt(rel['lv'], pw).values():
            names.add(n)
    norm = lambda s: re.sub(r'\s+', ' ', re.sub(r'["()]', ' ', s)).strip().lower()
    return {norm(n) for n in names if len(norm(n).split()) >= 2}, norm


SHARDS = 64
shard_of = lambda pid: int(hashlib.sha256(pid.encode()).hexdigest(), 16) % SHARDS


def main(site=REPO):
    bdir = os.environ.get('HM_BIOS') or os.path.join(os.path.dirname(REPO), 'genealogy-research', 'bios')
    files = sorted(glob.glob(os.path.join(bdir, '*.json')))
    if not os.path.isdir(bdir):
        print(f'bios: {bdir} not found: private_bios.js and bios_index.js left as they were')
        return
    G = _const(os.path.join(site, 'data.js'), 'GRAPH')['people']
    # people on the cousins' extended map (data_ext.js) too: their profiles open for a cousin viewer
    ext = os.path.join(site, 'data_ext.js')
    GX = dict(_const(ext, 'GRAPH')['people']) if os.path.exists(ext) else {}
    GX.update(G)
    ledger_path = os.path.join(os.path.dirname(bdir), 'ledger', 'findings.jsonl')
    ledger = {}
    if os.path.exists(ledger_path):
        for l in open(ledger_path, encoding='utf-8'):
            if l.strip():
                r = json.loads(l); ledger[r['id']] = r
    else:
        print('bios: no ledger beside the bios; findings not checked')
    living, norm = living_names(site)
    # a living relative who shares a name with someone dead on the map (Susan Strong, Abigail Leonard): a bio
    # naming that person means the ancestor, so the name isn't counted (with or without a quoted nickname)
    dead = set()
    for p in GX.values():
        if p.get('name') and p['name'] != 'Private':
            dead.add(norm(p['name'])); dead.add(norm(re.sub(r'"[^"]*"', ' ', p['name'])))
    living -= dead
    out, held = {}, []
    for f in files:
        b = json.load(open(f, encoding='utf-8'))
        pid, why = b.get('pid', ''), []
        if pid not in GX: why.append('not on the map (written, kept for when they are)')
        elif GX[pid]['name'] == 'Private':
            raise SystemExit(f'FAIL: {os.path.basename(f)} is a bio of a living person ({pid})')
        n = len(b.get('sources', []))
        text = norm(' '.join([b.get('lead', '')] + b.get('paras', [])))
        ok = {norm(x) for x in b.get('ok_names', [])}
        for name in living:
            if name not in ok and re.search(r'\b' + re.escape(name) + r'\b', text):
                why.append(f'names a living relative ("{name}"; add to ok_names only if it is a dead namesake)')
        for para in [b.get('lead', '')] + b.get('paras', []):
            for m in re.findall(r'\[(\d+)\]', para):
                if not 1 <= int(m) <= n: why.append(f'marker [{m}] has no source')
        for s in b.get('sources', []):
            if s.get('u') and (not s['u'].startswith('https://') or 'drive.google.com' in s['u']):
                why.append(f'source link not allowed: {s["u"]}')
        if ledger:
            for fid in b.get('findings', []):
                if fid not in ledger: why.append(f'finding {fid} is no longer in the ledger')
                elif ledger[fid].get('status') == 'wrong-person': why.append(f'finding {fid} is marked wrong-person')
        if not b.get('paras'): why.append('no text')
        if why:
            held.append((os.path.basename(f), b.get('name', ''), why)); continue
        out[pid] = {'l': b.get('lead', ''), 'p': b['paras'], 's': [[s.get('t', ''), s.get('u', '')] for s in b.get('sources', [])],
                    'w': b.get('written', '')}
    # nothing of a bio may reach a public file
    public = ''.join(open(os.path.join(site, f), encoding='utf-8').read()
                     for f in ('data.js', 'profiles.js', 'relatives.js') if os.path.exists(os.path.join(site, f)))
    for pid, b in out.items():
        for para in [b['l']] + b['p']:
            frag = re.sub(r'\s*\[\d+\]', '', para)[:80]
            if len(frag) >= 60 and frag in public:
                raise SystemExit(f'FAIL: text of the bio of {pid} is in a public file: {frag!r}')
    pw, shards = privacy.password(), {}
    for pid, b in out.items(): shards.setdefault(shard_of(pid), {})[pid] = b
    bdir_out = os.path.join(site, 'bios')
    os.makedirs(bdir_out, exist_ok=True)
    total = 0
    for k in range(SHARDS):
        path = os.path.join(bdir_out, f'{k:02d}.js')
        if k not in shards:
            if os.path.exists(path): os.remove(path)
            continue
        with open(path + '.tmp', 'w', encoding='utf-8', newline=chr(10)) as fh:
            fh.write('// generated by pipeline/project/write_bios_js.py from genealogy-research/bios/ (never committed here); encrypted, see privacy.py' + chr(10))
            fh.write(f'(window.BIOS_SHARD = window.BIOS_SHARD || {{}})[{k}] = ' + json.dumps(privacy.encrypt(shards[k], pw), separators=(',', ':')) + ';' + chr(10))
        os.replace(path + '.tmp', path)
        total += os.path.getsize(path)
    ipath = os.path.join(site, 'bios_index.js')
    with open(ipath + '.tmp', 'w', encoding='utf-8', newline=chr(10)) as fh:
        fh.write('// generated by pipeline/project/write_bios_js.py: who has a research bio, and which bios/NN.js holds it (encrypted)' + chr(10))
        fh.write('const BIOS_INDEX = ' + json.dumps({pid: shard_of(pid) for pid in sorted(out)}, separators=(',', ':')) + ';' + chr(10))
    os.replace(ipath + '.tmp', ipath)
    print(f'bios: {len(out)} encrypted into {len(shards)} files in {bdir_out} ({total} bytes); {len(held)} held back')
    for f, name, why in held:
        print(f'  HELD {f} {name}: ' + '; '.join(dict.fromkeys(why)))


if __name__ == '__main__':
    main(os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else REPO)
