"""Multi-part secrets as routes of ordered steps (data/rutas.json), from fuentes-datos/rutas.json.

Usage: python3 -I build_rutas.py LANDMARKS_JSON PROJECT_DIR

Run it after resolve.py: steps that point at an item ("ref") take that item's resolved position.
Where each step goes, in order of preference:
  ref    id of an item already in the atlas -> its position and precision
  pos    [x, y] game position from GTA6 GPS  -> "punto" ("aprox" with "aprox": true)
  lugar  gtadb landmark id                   -> "edificio"
  cerca  gtadb landmark the step is next to  -> "aprox"
  none   no fixed place; "zona" gives a hint in words
"sp" holds what gives the story away (the page hides it behind a button); "guia" is the
spoiler-free summary of the whole guide.
A step with "grupo" ("fijo": in that order, "libre": any order) holds sub-steps in "pasos".
Step ids (ruta/1, ruta/2.3) are what the page stores as done, so keep the order stable once published.
"""
import json
import os
import sys

lm_path, proj = sys.argv[1:3]
landmarks = json.load(open(lm_path))
src = json.load(open(os.path.join(proj, "fuentes-datos", "rutas.json")))
data_dir = os.path.join(proj, "data")
known_sources = json.load(open(os.path.join(data_dir, "fuentes.json")))
known_sources.update(src["fuentes"])

items = {}
for name in os.listdir(data_dir):
    if not name.endswith(".json"):
        continue
    d = json.load(open(os.path.join(data_dir, name)))
    if isinstance(d, list):
        for it in d:
            if isinstance(it, dict) and "id" in it and "tipo" in it:
                items[it["id"]] = it

errors, no_place = [], []
KEEP = ("t", "d", "cuando", "obtienes", "ojo", "sp", "parte", "zona", "etq", "opcional")


def place(step, where):
    out = {k: step[k] for k in KEEP if k in step}
    if "opciones" in step:
        out["opciones"] = [{"t": t, "d": d} for t, d in step["opciones"]]
    pos, prec = None, None
    if "ref" in step:
        it = items.get(step["ref"])
        if not it:
            errors.append(where + ": ref " + step["ref"] + " no existe")
        elif it.get("x") is None:
            errors.append(where + ": ref " + step["ref"] + " no tiene posición")
        else:
            pos, prec = [it["x"], it["y"]], it.get("prec")
            out["ref"] = step["ref"]
    elif "pos" in step:
        pos, prec = step["pos"], "aprox" if step.get("aprox") else "punto"
    elif "lugar" in step or "cerca" in step:
        lid = step.get("lugar") or step.get("cerca")
        lm = landmarks.get(lid)
        if not lm or not lm[1]:
            errors.append(where + ": edificio " + lid + " sin posición")
        else:
            pos, prec = lm[1], "edificio" if "lugar" in step else "aprox"
    if pos is not None:
        out["x"], out["y"], out["prec"] = round(pos[0], 1), round(pos[1], 1), prec
    return out


routes = []
for r in src["rutas"]:
    rid = r["id"]
    for key in [r["ancla"]] + r.get("incluye", []):
        if key not in items:
            errors.append(rid + ": " + key + " no existe")
    for k in r.get("fuentes", []):
        if k not in known_sources:
            errors.append(rid + ": fuente " + k + " desconocida")
    steps = []
    for i, s in enumerate(r["pasos"], 1):
        sid = "%s/%d" % (rid, i)
        st = place(s, sid)
        st["id"], st["n"] = sid, str(i)
        if "grupo" in s:
            st["grupo"] = s["grupo"]
            subs = []
            for j, sub in enumerate(s["pasos"], 1):
                ss = place(sub, "%s.%d" % (sid, j))
                ss["id"] = "%s.%d" % (sid, j)
                ss["n"] = str(j) if s["grupo"] == "fijo" else chr(64 + j)
                if "x" not in ss:
                    no_place.append((r["nombre"], st["t"] + ": " + ss["t"]))
                subs.append(ss)
            st["pasos"] = subs
        elif "x" not in st and (s.get("zona") or s.get("lugar") or s.get("cerca")):
            no_place.append((r["nombre"], st["t"]))
        steps.append(st)
    out = {k: r[k] for k in ("id", "ancla", "nombre", "resumen", "guia", "antes", "recompensa", "aviso", "fuentes") if k in r}
    out["incluye"] = r.get("incluye", [])
    out["pasos"] = steps
    routes.append(out)

if errors:
    print("\n".join(errors))
    sys.exit(1)
used = {k for r in routes for k in r.get("fuentes", [])}
with open(os.path.join(data_dir, "rutas.json"), "w") as f:
    json.dump({"fuentes": {k: v for k, v in src["fuentes"].items()}, "rutas": routes}, f, ensure_ascii=False, separators=(",", ":"))
total = sum(1 + len(s.get("pasos", [])) for r in routes for s in r["pasos"])
pinned = sum((1 if "x" in s else 0) + sum(1 for ss in s.get("pasos", []) if "x" in ss) for r in routes for s in r["pasos"])
print("rutas", len(routes), "| pasos y subpasos", total, "| con punto en el mapa", pinned, "| lugares por buscar", len(no_place),
      "| fuentes usadas", len(used))
