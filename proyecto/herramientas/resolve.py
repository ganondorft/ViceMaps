"""Give every game item (hideout, safe, weapon, mission, Ultimate item) a map position.

Usage: python3 -I resolve.py LANDMARKS_JSON SRC_DIR OUT_DIR
Order of preference for each item:
  1. "junto": id of an item already placed (e.g. the hideout a safe is in) -> next to it
  2. "lugar": a gtadb landmark id  -> exact building ("edificio")
  0. "posExacta": [x, y] from a community map with game positions -> "punto"
  3. "pos":   [x, y] written by hand -> "aprox"
  4. "zona":  district name          -> median of gtadb landmarks whose address
                                       contains that name ("zona"), or a manual
                                       anchor from anclas.json ("aprox")
Items that share an anchor are spread on a small ring so they don't overlap.
Hideouts are resolved first so that safes and weapons can sit next to them.
"""
import json
import math
import os
import sys
from collections import defaultdict

lm_path, src, out = sys.argv[1:4]
landmarks = json.load(open(lm_path))
anchors = json.load(open(os.path.join(src, "anclas.json")))
# Exact game positions matched by hand to items placed only roughly (GTA6 GPS lists); a gtadb building wins.
exact_path = os.path.join(src, "posiciones-exactas.json")
EXACT = {k: v["pos"] for k, v in json.load(open(exact_path)).items()} if os.path.exists(exact_path) else {}

by_zone = defaultdict(list)
for lid, l in landmarks.items():
    if not l[1]:
        continue
    for part in [p.strip() for p in l[0].split(",")[1:]]:
        if part and part != "?":
            by_zone[part.lower()].append(l[1])


def zone_anchor(name):
    key = name.lower()
    pts = by_zone.get(key)
    if not pts:
        pts = [p for k, v in by_zone.items() if key in k for p in v]
    if len(pts) >= 2:
        xs = sorted(p[0] for p in pts)
        ys = sorted(p[1] for p in pts)
        return [xs[len(xs) // 2], ys[len(ys) // 2]], "zona"
    if name in anchors:
        return anchors[name], "aprox"
    if pts:
        return pts[0], "zona"
    return None, None


placed = {}          # id -> (x, y, prec) across files
missing = set()
ORDER = ("escondites.json", "cajas.json", "armas.json", "vehiculos.json", "vehiculos-zona.json", "misiones.json", "ultimate.json", "secretos.json",
         "col-flamencos.json", "col-meditacion.json", "col-intercambio.json", "col-posters.json", "col-revistas.json",
         "col-submarinos.json", "col-tesoros.json", "col-saltos.json", "col-cartas.json", "col-meteoritos.json",
         "col-arte.json", "col-botin.json", "col-estilos.json", "col-animales.json", "col-turistas.json", "col-peewees.json")
for fname in ORDER:
    path = os.path.join(src, fname)
    if not os.path.exists(path):
        continue
    items = json.load(open(path))
    for it in items:
        if it["id"] in EXACT and not (it.get("lugar") in landmarks and landmarks[it["lugar"]][1]):
            it["posExacta"] = EXACT[it["id"]]
            it.pop("junto", None)
    shared = defaultdict(list)
    beside = defaultdict(list)
    deferred = [it for it in items if it.get("junto")]
    for it in items:
        pos, prec = None, None
        if it.get("junto"):
            continue
        if it.get("posExacta"):
            pos, prec = it["posExacta"], "punto"
        elif it.get("lugar") and it["lugar"] in landmarks and landmarks[it["lugar"]][1]:
            pos, prec = landmarks[it["lugar"]][1], "edificio"
        elif it.get("pos"):
            pos, prec = it["pos"], "aprox"
        elif it.get("sinAncla"):
            pos = None
        elif it.get("zonaAncla") or it.get("zona"):
            pos, prec = zone_anchor(it.get("zonaAncla") or it["zona"])
            if pos is not None and it.get("zonaAncla"):
                prec = "aprox"
        if pos is None:
            missing.add((fname, it.get("zona") or it.get("lugar") or it["id"]))
            it["prec"] = None
            continue
        it["x"], it["y"] = round(pos[0], 1), round(pos[1], 1)
        it["prec"] = prec
        if prec != "edificio":
            shared[(it["x"], it["y"])].append(it)
    for (x, y), group in shared.items():
        if len(group) < 2:
            continue
        r = (14 + 4 * len(group)) if group[0]["prec"] == "punto" else (40 + 16 * len(group))
        for i, it in enumerate(group):
            a = 2 * math.pi * i / len(group)
            it["x"] = round(x + r * math.cos(a), 1)
            it["y"] = round(y + r * math.sin(a), 1)
    for it in items:
        if it.get("x") is not None:
            placed[it["id"]] = (it["x"], it["y"], it["prec"])
    for it in deferred:
        if it["junto"] in placed:
            beside[it["junto"]].append(it)
        else:
            missing.add((fname, it["id"] + " (junto " + it["junto"] + ")"))
            it["prec"] = None
    for target, group in beside.items():
        tx, ty, tprec = placed[target]
        r = 28 + 6 * len(group)
        for i, it in enumerate(group):
            a = math.pi / 4 + 2 * math.pi * i / max(len(group), 1)
            it["x"] = round(tx + r * math.cos(a), 1)
            it["y"] = round(ty + r * math.sin(a), 1)
            it["prec"] = tprec
    for it in items:
        if it.get("x") is not None:
            placed[it["id"]] = (it["x"], it["y"], it["prec"])
    with open(os.path.join(out, fname), "w") as f:
        f.write("[\n" + ",\n".join(json.dumps(i, ensure_ascii=False, separators=(",", ":")) for i in items) + "\n]\n")
    precs = defaultdict(int)
    for it in items:
        precs[it.get("prec")] += 1
    print(fname, len(items), dict(precs))

missing = {m for m in missing if not (m[0].startswith("misiones") and m[1].startswith(("m", "o-", "s-")))}
if missing:
    print("SIN POSICION:", sorted(missing))
