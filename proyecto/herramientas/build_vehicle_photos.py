"""Give vehicles a photo (data/fotos-vehiculos.json) and download the images into img/vehiculos/.

Usage: python3 -I build_vehicle_photos.py PROJECT_DIR [--no-download]

Images: GTA6 GPS standout vehicle shots (fuentes-datos/gta6gps-vehiculos.json: name, img, page),
kept in img/vehiculos/ with credit; img/vehiculos/CREDITOS.md lists where each one comes from.
"t" is "exacta" when the photo is the same variant, "modelo" when it is only the same model.
"""
import json
import os
import re
import subprocess
import sys
import unicodedata

proj = sys.argv[1]
download = "--no-download" not in sys.argv
imgs = json.load(open(os.path.join(proj, "fuentes-datos", "gta6gps-vehiculos.json")))
by_name = {}
for r in imgs:
    by_name.setdefault(r["name"].replace("’", "'"), r)


def nrm(s):
    return unicodedata.normalize("NFD", s).encode("ascii", "ignore").decode().lower()


STOP = {"y", "the", "de", "del", "la", "el", "con", "en", "a"}


def toks(s):
    s = nrm(s)
    s = re.sub(r"\([^)]*\)", "", s)
    s = re.sub(r"\s(de|del)\s.*$", "", s)
    s = re.sub(r"\s—\s.*$", "", s)
    return [t for t in re.sub(r"[«»'\".,()&/!?-]", " ", s).split() if t not in STOP]


BRANDS = set("""vapid bravado declasse pegassi grotti invetero pfister ubermacht albany dewbauchee benefactor karin annis dinka
obey imponte cheval canis maibatsu nagasaki western principe lampadati ocelot truffade progen overflod enus weeny willard
mammoth buckingham jobuilt brute hvy mtl coil mer can piccia dundreary classique sirius bf lcc del perro airgator lapwing
granforma walter tuff pussycat gallivanter ascot""".split())
SPANISH = set("""rosa verde negro negra dorado dorada naranja patrulla estampado leopardo vinilo anime llamas rojo roja llantas
doradas antigua camioneta moto avioneta superdeportivo lancha tanque caza gta""".split())

# Hand-checked choices where the name alone is ambiguous or differs.
OVERRIDE = {
    "veh-rsx-dolce-vita": ("Grotti Dolce Vita RSX", "exacta"),
    "veh-growler-vanessa": ("Vanessa's Growler", "exacta"),
    "veh-thrax-node": ("Truffade Andrew Node's Thrax", "exacta"),
    "veh-hermes-cuban": ("Albany Hermes", "modelo"),
    "veh-thrax-randy": ("Truffade Andrew Node's Thrax", "modelo"),
    "veh-cheetah-1010": ("Grotti '95 Cheetah", "modelo"),
    "veh-elegy-gtaplus": ("Annis '90 Elegy", "modelo"),
    "veh-caracara-smuggler": ("Vapid Smuggler Caracara", "exacta"),
}
SKIP = {"veh-elegy-anime", "veh-mallard-kyle", "veh-sultan-moses"}
RANDY = "https://gta6gps.com/map/game/randys-wish-list"
RANDY_SHOTS = {"veh-randy-windsor-drop": "windsor-drop-thumb.webp", "veh-randy-infernus": "96-infernus-thumb.webp",
               "veh-randy-jugular": "bloodless-jugular-thumb.webp"}
MODEL_ONLY = {"veh-randy-cypher"}
GENERIC = ("Desguace", "Tanque", "Superdeportivo", "Avioneta")

index = [(set(t for t in toks(r["name"]) if t not in BRANDS), r) for r in imgs]
photos = {}
for fname in ("vehiculos.json", "vehiculos-zona.json"):
    for it in json.load(open(os.path.join(proj, "data", fname))):
        iid = it["id"]
        if iid in SKIP:
            continue
        if iid in RANDY_SHOTS:
            photos[iid] = {"src": "https://assets.gta6gps.com/randy-shots/" + RANDY_SHOTS[iid], "p": RANDY, "t": "modelo"}
            continue
        if iid in OVERRIDE:
            name, kind = OVERRIDE[iid]
            r = by_name[name]
            photos[iid] = {"src": r["img"], "p": r["page"], "t": kind}
            continue
        want = [t for t in toks(it["nombre"]) if t not in BRANDS and t not in SPANISH]
        if not want:
            continue
        cands = sorted(((rt, r) for rt, r in index if all(t in rt for t in want)), key=lambda c: len(c[1]["name"]))
        if not cands:
            # No photo of this variant: use one of the same model (the shortest name is usually the plain car).
            if it["nombre"].startswith(GENERIC):
                continue
            words = [t for t in want if not t.isdigit()]
            for n in (2, 1):
                tail = words[-n:]
                if len(tail) < n:
                    continue
                same = sorted((r for r in imgs if [t for t in toks(r["name"]) if not t.isdigit()][-n:] == tail),
                              key=lambda r: len(r["name"]))
                if same:
                    photos[iid] = {"src": same[0]["img"], "p": same[0]["page"], "t": "modelo"}
                    break
            continue
        rt, r = cands[0]
        exact = set(want) == rt and len(cands) == 1 and iid not in MODEL_ONLY
        photos[iid] = {"src": r["img"], "p": r["page"], "t": "exacta" if exact else "modelo"}

folder = os.path.join(proj, "img", "vehiculos")
os.makedirs(folder, exist_ok=True)
credits = ["# Fotos de vehículos", "",
           "Capturas del juego publicadas por GTA6 GPS (https://gta6gps.com). Se reproducen con crédito y enlace a su",
           "página; los derechos de las imágenes son de sus autores y de Rockstar Games. Si alguien pide retirarlas, se quitan.",
           "", "| Archivo | Original | Página |", "|---|---|---|"]
done = set()
for iid, ph in sorted(photos.items()):
    base = ph["src"].rsplit("/", 1)[1]
    if "randy-shots" in ph["src"]:
        base = "randy-" + base
    local = os.path.join(folder, base)
    if download and not os.path.exists(local):
        subprocess.run(["curl", "-sfL", "-A", "Mozilla/5.0", "-o", local, ph["src"]], check=True)
    ph["u"] = "img/vehiculos/" + base
    if base not in done:
        credits.append("| %s | %s | %s |" % (base, ph["src"], ph["p"]))
        done.add(base)
for old in os.listdir(folder):  # images no vehicle uses any more
    if old.endswith(".webp") and old not in done:
        os.remove(os.path.join(folder, old))
with open(os.path.join(folder, "CREDITOS.md"), "w") as f:
    f.write("\n".join(credits) + "\n")
with open(os.path.join(proj, "data", "fotos-vehiculos.json"), "w") as f:
    json.dump(photos, f, ensure_ascii=False, separators=(",", ":"))
exact = sum(1 for p in photos.values() if p["t"] == "exacta")
print("photos", len(photos), "exacta", exact, "modelo", len(photos) - exact, "files", len(done))
