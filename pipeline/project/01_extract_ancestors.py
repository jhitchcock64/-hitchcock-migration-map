import os as _os
_ORIG_CWD = _os.getcwd()
PROJECT_DIR = _os.path.dirname(_os.path.abspath(__file__))
BUILD_DIR = _os.path.join(_os.path.dirname(PROJECT_DIR), "build2")
_os.chdir(PROJECT_DIR)  # scripts read/write their own folder regardless of where they're launched from
"""
Stage 1: Parse GEDCOM, identify James Albert Hitchcock (b. 1992),
extract every direct ancestor (and only direct ancestors), print verification output.
"""
import json
import re
from collections import deque

# A nickname in the tree is typed with straight quotes -- Mary Gene "Jean" Baskett.
# The site sets names in IM Fell English, which draws U+0022 as one slanted mark that
# leans the same way at both ends, so the pair reads as two closing quotes (James,
# 2026-12-21). Curl them here, at the two points a NAME is parsed, so every generated
# file downstream carries proper quotes. An unpaired quote is left alone.
def _curl_quotes(s):
    return re.sub(r'"([^"]*)"', '\u201c\\1\u201d', s or '')

def _has_given(n): return bool(n) and bool(re.sub(r"/[^/]*/", "", n).strip())
GEDCOM_PATH = _os.path.join(_ORIG_CWD, _os.environ["GEDCOM"]) if _os.environ.get("GEDCOM") else None
if not GEDCOM_PATH or not _os.path.exists(GEDCOM_PATH):
    raise SystemExit("Set GEDCOM=/path/to/export.ged before running (see CLAUDE.md / pipeline/RUNBOOK.md)")

# ---------------------------------------------------------------------------
# 1. Parse the GEDCOM into indi{} and fam{} dictionaries
# ---------------------------------------------------------------------------
nonbirth_rel = {}   # (family id, child id) -> 'adopted' | 'guardian' | 'step' | 'foster' ... (Ancestry's _FREL/_MREL)
cur_chil = None
indi = {}   # id -> dict(name, sex, birt_date, birt_plac, deat_date, deat_plac, famc[], fams[])
fam = {}    # id -> dict(husb, wife, chil[])

cur_id = None
cur_type = None
cur_tag_ctx = None  # tracks whether we're inside BIRT/DEAT block for level-2 DATE/PLAC

with open(GEDCOM_PATH, encoding="utf-8", errors="replace") as f:
    for line in f:
        line = line.rstrip("\n")
        parts = line.split(" ", 2)
        if len(parts) < 2:
            continue
        level = parts[0]

        if level == "0":
            if len(parts) >= 3 and parts[2] == "INDI":
                cur_type = "INDI"
                cur_id = parts[1]
                indi[cur_id] = {
                    "name": None, "sex": None,
                    "birt_date": None, "birt_plac": None,
                    "deat_date": None, "deat_plac": None,
                    "famc": [], "fams": [],
                }
            elif len(parts) >= 3 and parts[2] == "FAM":
                cur_type = "FAM"
                cur_id = parts[1]
                fam[cur_id] = {"husb": None, "wife": None, "chil": []}
            else:
                cur_type = None
                cur_id = None
            cur_tag_ctx = None

        elif cur_type == "INDI" and level == "1":
            tag = parts[1]
            val = parts[2] if len(parts) > 2 else ""
            cur_tag_ctx = tag
            d = indi[cur_id]
            if tag == "NAME":
                if not (_has_given(d["name"]) and not _has_given(val)):  # a blank duplicate NAME must not overwrite a real one (v15)
                    d["name"] = _curl_quotes(val)
            elif tag == "SEX":
                d["sex"] = val
            elif tag == "FAMC":
                d["famc"].append(val)
            elif tag == "FAMS":
                d["fams"].append(val)

        elif cur_type == "INDI" and level == "2":
            tag = parts[1]
            val = parts[2] if len(parts) > 2 else ""
            d = indi[cur_id]
            if tag == "DATE":
                if cur_tag_ctx == "BIRT" and d["birt_date"] is None:
                    d["birt_date"] = val
                elif cur_tag_ctx == "DEAT" and d["deat_date"] is None:
                    d["deat_date"] = val
            elif tag == "PLAC":
                if cur_tag_ctx == "BIRT" and d["birt_plac"] is None:
                    d["birt_plac"] = val
                elif cur_tag_ctx == "DEAT" and d["deat_plac"] is None:
                    d["deat_plac"] = val

        elif cur_type == "FAM" and level == "1":
            tag = parts[1]
            val = parts[2] if len(parts) > 2 else ""
            d = fam[cur_id]
            if tag == "HUSB":
                d["husb"] = val
            elif tag == "WIFE":
                d["wife"] = val
            elif tag == "CHIL":
                d["chil"].append(val)
                cur_chil = val

        # Ancestry marks a child's non-birth link on the CHIL line: 2 _FREL / _MREL
        # adopted, guardian, step, foster... (natural or none = birth).
        elif cur_type == "FAM" and level == "2" and parts[1] in ("_FREL", "_MREL"):
            rel = (parts[2] if len(parts) > 2 else "").strip().lower()
            if rel and rel not in ("natural", "birth", "biological"):
                nonbirth_rel.setdefault((cur_id, cur_chil), rel)

print(f"Parsed {len(indi):,} individuals and {len(fam):,} families from GEDCOM.")

# Every parent set is kept (the map counts them all as ancestors). How Ancestry
# marks a non-birth link (adopted, guardian, step, foster) is recorded per
# child as famc_rel {family: relation}; stage 7 turns it into GRAPH psets, and
# the tree shows the birth set first with the others one click away (James,
# 2026-09-27: one living relative's guardians, another's adoptive father...).
for (fid, cid), rel in nonbirth_rel.items():
    if cid in indi and fid in indi[cid]["famc"]:
        indi[cid].setdefault("famc_rel", {})[fid] = rel
print(f"Parent links Ancestry marks as not birth: {len(nonbirth_rel)}")

# ---------------------------------------------------------------------------
# 2. Identify James Albert Hitchcock (born 1992)
# ---------------------------------------------------------------------------
candidates = []
for pid, d in indi.items():
    name = d["name"] or ""
    if "James Albert" in name and "Hitchcock" in name:
        birth_year = None
        if d["birt_date"]:
            m = re.search(r"(1[5-9]\d{2}|20[0-2]\d)", d["birt_date"])
            if m:
                birth_year = int(m.group(1))
        candidates.append((pid, name, birth_year, d["birt_date"], d["birt_plac"]))

print(f"\nCandidates matching 'James Albert ... Hitchcock': {len(candidates)}")
for c in candidates:
    print(f"   {c}")

james_candidates_1992 = [c for c in candidates if c[2] == 1992]
if len(james_candidates_1992) != 1:
    raise SystemExit(f"Expected exactly 1 match born 1992, found {len(james_candidates_1992)}. Aborting.")

JAMES_ID = james_candidates_1992[0][0]
print(f"\n>>> Identified target individual: {indi[JAMES_ID]['name']}  "
      f"(ID {JAMES_ID}), born {indi[JAMES_ID]['birt_date']} in {indi[JAMES_ID]['birt_plac']}")

# ---------------------------------------------------------------------------
# 2b. Added by hand per explicit user request: the root person, James and
#     Jennie's daughter, who is not in the GEDCOM. She is living, so none of
#     her details are written here. This file is in a public repository and
#     GitHub Pages serves it over the web, so anything in it is published --
#     her name, nickname, birth date and birthplace sat here in the clear
#     until 2026-12-23. They now come from root_person.json beside this file,
#     which .gitignore keeps out of the repository.
#
#     Her identifier is deliberately neutral too. It is written verbatim into
#     data.js, relatives.js and data_ext.js, so an identifier built from her
#     name would publish the name however carefully the record itself is
#     redacted -- which is exactly what the old identifier, built from her
#     name, had been doing. Changing it renames the root in every generated
#     array; nothing reads it by spelling, only by equality with ROOT_ID.
#
#     Rooting here, rather than at James, is what unifies the two trees: the
#     BFS below is generic, so one different starting point pulls in James's
#     ~910 ancestors AND Jennie's ~236 as a single set.
ROOT_FILE = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), "root_person.json")
try:
    with open(ROOT_FILE, encoding="utf-8") as _fh:
        _root = json.load(_fh)
except FileNotFoundError:
    raise SystemExit(
        f"Missing {ROOT_FILE}. It holds the living root person's details, which are kept out of\n"
        f"this public repository. Create it as:\n"
        f'  {{"id": "@SYNTHETIC_ROOT@", "name": "Given \u201cNick\u201d Middle /Surname/",\n'
        f'   "sex": "F", "birt_date": "D MMM YYYY", "birt_plac": "Town, State, USA"}}')
for _k in ("id", "name", "sex", "birt_date", "birt_plac"):
    if not _root.get(_k):
        raise SystemExit(f"{ROOT_FILE} is missing \"{_k}\"")
ROOT_PERSON_ID = _root["id"]
# Family IDs shift on every GEDCOM export (individual IDs don't), so find
# James+Jennie's marriage record by its two spouses. Override with the
# JAMES_JENNIE_FAM_ID environment variable only if detection ever fails.
_JAMES, _JENNIE = "@I240014574891@", "@I242606531603@"
_jj = [fid for fid, f in fam.items() if _JAMES in (f["husb"], f["wife"]) and _JENNIE in (f["husb"], f["wife"])]
JAMES_JENNIE_FAM_ID = _os.environ.get("JAMES_JENNIE_FAM_ID") or (_jj[0] if len(_jj) == 1 else None)
if not JAMES_JENNIE_FAM_ID:
    raise SystemExit(f"Could not identify a unique James+Jennie family record (found {_jj}); set JAMES_JENNIE_FAM_ID")
print(f"James+Jennie family record: {JAMES_JENNIE_FAM_ID}")
# Once she is in the tree export herself (export 22, 2026-12-27), use that record and add nobody: adding her
# as well put her on the site twice, as her own sister. Matched on birth date and first given name among
# this couple's children; the names are not printed, since she is living.
_first = lambda n: (n or "").replace("/", " ").split()[:1]
_own = [c for c in fam[JAMES_JENNIE_FAM_ID]["chil"] if c in indi and c != ROOT_PERSON_ID
        and (indi[c]["birt_date"] or "").upper() == _root["birt_date"].upper()
        and _first(indi[c]["name"]) == _first(_root["name"])]
if len(_own) > 1:
    raise SystemExit(f"More than one child in {JAMES_JENNIE_FAM_ID} matches the root person: {_own}")
if _own:
    ROOT_PERSON_ID = _own[0]
    print(f"Root person found in the GEDCOM ({ROOT_PERSON_ID}); nobody added by hand")
else:
    indi[ROOT_PERSON_ID] = {
        "name": _root["name"], "sex": _root["sex"],
        "birt_date": _root["birt_date"], "birt_plac": _root["birt_plac"],
        "deat_date": None, "deat_plac": None,
        "famc": [JAMES_JENNIE_FAM_ID], "fams": [],
    }
    fam[JAMES_JENNIE_FAM_ID]["chil"].append(ROOT_PERSON_ID)
    print(f"Injected root person ({ROOT_PERSON_ID}), added by hand per user request")

ROOT_ID = ROOT_PERSON_ID  # everything downstream roots from her now, not James directly

# ---------------------------------------------------------------------------
# 3. Extract every direct ancestor (and only direct ancestors) of James
#    Direct ancestor = reachable via repeated FAMC -> {HUSB, WIFE} traversal.
#    James himself is EXCLUDED from the ancestor set/count.
# ---------------------------------------------------------------------------
visited = set()
generation_of = {}
parent_links = []  # (child_id, parent_id) edges actually used, for sanity/debug

def bfs_ancestors(root_id):
    """BFS up the tree from root_id. root_id itself is depth 0 but excluded
    from the returned ancestor set (only depth >= 1 counts as 'ancestor')."""
    visited.add(root_id)
    generation_of[root_id] = 0
    q = deque([root_id])
    while q:
        pid = q.popleft()
        depth = generation_of[pid]
        person = indi.get(pid)
        if not person:
            continue
        for famc_id in person["famc"]:
            f = fam.get(famc_id)
            if not f:
                continue
            for parent_id in (f["husb"], f["wife"]):
                if parent_id and parent_id in indi and parent_id not in visited:
                    visited.add(parent_id)
                    generation_of[parent_id] = depth + 1
                    parent_links.append((pid, parent_id))
                    q.append(parent_id)

bfs_ancestors(ROOT_ID)

direct_ancestors = [pid for pid in visited if pid != ROOT_ID]

# The extended run (HM_EXT=1, run_extended.sh): the same pipeline over the core plus every cousin
# (descendants of the root's 3rd great-grandparents) and the cousins' own ancestors; see extset.py.
# `core` records who was on the map anyway, so later stages can treat the newcomers differently.
core_ids = sorted(visited)
if _os.environ.get('HM_EXT'):
    import sys as _sys; _sys.path.insert(0, PROJECT_DIR)
    from extset import extended
    _new, _gen = extended(indi, fam, generation_of)
    direct_ancestors += _new
    generation_of.update(_gen)
    print(f'EXTENDED RUN: {len(_new):,} more people (cousins and their other lines)')

print(f"\n{'='*70}")
print(f"DIRECT ANCESTORS FOUND: {len(direct_ancestors):,}")
print(f"{'='*70}")

max_gen = max(generation_of[p] for p in direct_ancestors)
print(f"Generations deep (parents=1 ... furthest={max_gen}):")
from collections import Counter
gen_counts = Counter(generation_of[p] for p in direct_ancestors)
for g in sorted(gen_counts):
    print(f"   gen {g:2d}: {gen_counts[g]:3d} ancestors")

# ---------------------------------------------------------------------------
# 4. List first 25 ancestors (generation order, i.e. BFS order = parents first,
#    then grandparents, etc.) with birth years, for verification
# ---------------------------------------------------------------------------
def birth_year_of(pid):
    bd = indi[pid]["birt_date"]
    if not bd:
        return None
    m = re.search(r"(1[3-9]\d{2}|20[0-2]\d)", bd)
    return int(m.group(1)) if m else None

ordered = sorted(direct_ancestors, key=lambda pid: (generation_of[pid], pid))

print(f"\nFirst 25 direct ancestors (generation order, closest first):")
print(f"{'#':<4}{'Gen':<5}{'Name':<38}{'Birth Year':<12}{'ID'}")
for i, pid in enumerate(ordered[:25], 1):
    name = (indi[pid]["name"] or "?").replace("/", "")
    by = birth_year_of(pid)
    print(f"{i:<4}{generation_of[pid]:<5}{name:<38}{str(by) if by else '?':<12}{pid}")

# ---------------------------------------------------------------------------
# Save state for next stages
# ---------------------------------------------------------------------------
with open(_os.path.join(PROJECT_DIR, "indi.json"), "w", encoding="utf-8") as f:
    json.dump(indi, f, ensure_ascii=False)
with open(_os.path.join(PROJECT_DIR, "fam.json"), "w", encoding="utf-8") as f:
    json.dump(fam, f, ensure_ascii=False)
with open(_os.path.join(PROJECT_DIR, "ancestors.json"), "w", encoding="utf-8") as f:
    json.dump({
        "james_id": ROOT_ID,  # kept as "james_id" for downstream compatibility -- now holds the root person's ID
        "true_james_id": JAMES_ID,  # James himself, for anything that specifically needs him rather than the root
        "direct_ancestors": direct_ancestors,
        "core": core_ids,
        "extended": bool(_os.environ.get("HM_EXT")),
        "generation_of": generation_of,
    }, f, ensure_ascii=False)

print(f"\nSaved indi.json, fam.json, ancestors.json for next stage.")
