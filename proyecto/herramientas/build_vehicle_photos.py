"""Give vehicles a photo (data/fotos-vehiculos.json) and download the images into img/vehiculos/.

Usage: python3 -I build_vehicle_photos.py PROJECT_DIR [--no-download]

Images: GTA6 GPS standout vehicle shots (fuentes-datos/gta6gps-vehiculos.json: name, img, page), plus a few
from Push Square (Wyman's wrecks, each in its place) and GTABase (catalog shots), listed in EXTRA. All are kept
in img/vehiculos/ with credit; img/vehiculos/CREDITOS.md lists where each one comes from. Images that are not
WebP are converted to WebP at most 640 px wide.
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
    "veh-mallard-kyle": ("Kyle's Mallard", "exacta"),
    "veh-moses-bandido": ("'77 BF Bandito (All-Terrain)", "modelo"),
    "veh-sultan-moses": ("Sultan (Street Racer)", "modelo"),
    "vz-ambrosia-1776-phantom": ("'81 Jobuilt Phantom Custom (Patriot)", "modelo"),
    "vz-ambrosia-allegiance-dorado": ("Bravado Dorado (Patriot)", "modelo"),
    "veh-thrax-boone": ("Truffade Andrew Node's Thrax", "modelo"),
    "veh-elegy-anime": ("Annis Drifter Elegy", "modelo"),
}
SKIP = set()

# Photos from other guides: id -> (image, page, kind, source).
PS = "https://www.pushsquare.com/guides/gta-6-wymans-classic-car-locations"
PSI = "https://images.pushsquare.com/"
GB = "https://www.gtabase.com/"
EXTRA = {
    "veh-wyman-t1": (PSI + "931eacc562afc/67-transgressor-location-1-1.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-t2": (PSI + "6b81014771c6c/67-transgressor-location-2-2.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-t3": (PSI + "670f4b19dcbf1/67-transgressor-67-location-3-1.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-r1": (PSI + "ad80056a935a5/70-riata-location-2-2.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-r2": (PSI + "04e7d391bc56e/70-riata-location-1-2.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-r3": (PSI + "1764dc79a4cb3/70-riata-location-3-2.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-m1": (PSI + "fb0c8012b10c5/64-mamba-gt-location-1-2.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-m2": (PSI + "b947eba536e25/64-mamba-gt-location-2-3.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-m3": (PSI + "e60a61b605d05/64-mamba-gt-location-3-3.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-m4": (PSI + "6ee0a880dfdc3/64-mamba-gt-location-4-2.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-k1": (PSI + "8fe9f25d9237c/reynolds-kit-car-location-1-5.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-k2": (PSI + "5d4e284c1d4b9/reynolds-kit-car-location-2-5.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-k3": (PSI + "ed008820d120d/reynolds-kit-car-location-3-4.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-k4": (PSI + "a4c88cfc7cbef/reynolds-kit-car-location-4-4.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-k5": (PSI + "5d3351624098c/reynolds-kit-car-location-5-5.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-deviant": (PSI + "71e3496832941/deviant-1.900x.jpg", PS, "exacta", "Push Square"),
    "veh-wyman-taller": (PSI + "cc07e6a76f0cd/gta-6-wymans-classic-car-locations-wip-5.900x.jpg", PS, "exacta", "Push Square"),
    "veh-hellfire-wrapped": (GB + "images/gta-6/vehicles/muscle/gauntlet-hellfire.jpg", GB + "gta-6/vehicles/gauntlet-hellfire", "modelo", "GTABase"),
    "veh-military-mile-zero": (GB + "images/gta-6/vehicles/planes/p-996-lazer.jpg", GB + "gta-6/vehicles/p-996-lazer", "modelo", "GTABase"),
    "vz-stockyard-dwnply-s-schutzen": (GB + "images/gta-6/vehicles/coupes/schutzen.jpg", GB + "gta-6/vehicles/schutzen", "modelo", "GTABase"),
}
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
        if iid in EXTRA:
            src, page, kind, who = EXTRA[iid]
            photos[iid] = {"src": src, "p": page, "t": kind, "f": who}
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
           "Capturas del juego publicadas por GTA6 GPS (https://gta6gps.com), Push Square (https://www.pushsquare.com)",
           "y GTABase (https://www.gtabase.com). Se reproducen con crédito y enlace a su página; los derechos de las",
           "imágenes son de sus autores y de Rockstar Games. Si alguien pide retirarlas, se quitan.",
           "", "| Archivo | Fuente | Original | Página |", "|---|---|---|---|"]
done = set()
for iid, ph in sorted(photos.items()):
    ph.setdefault("f", "GTA6 GPS")
    base = ph["src"].rsplit("/", 1)[1]
    if "randy-shots" in ph["src"]:
        base = "randy-" + base
    if ph["f"] != "GTA6 GPS":
        base = re.sub(r"[^a-z0-9]+", "", ph["f"].lower()) + "-" + re.sub(r"(\.900x|\.large)?\.(jpe?g|png)$", "", base) + ".webp"
    local = os.path.join(folder, base)
    if download and not os.path.exists(local):
        if base.endswith(".webp") and ph["src"].endswith(".webp"):
            subprocess.run(["curl", "-sfL", "-A", "Mozilla/5.0", "-o", local, ph["src"]], check=True)
        else:
            from PIL import Image
            tmp = local + ".tmp"
            subprocess.run(["curl", "-sfL", "-A", "Mozilla/5.0", "-o", tmp, ph["src"]], check=True)
            im = Image.open(tmp).convert("RGB")
            if im.width > 640:
                im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
            im.save(local, "WEBP", quality=80)
            os.remove(tmp)
    ph["u"] = "img/vehiculos/" + base
    if ph["f"] == "GTA6 GPS":
        del ph["f"]
    if base not in done:
        credits.append("| %s | %s | %s | %s |" % (base, ph.get("f", "GTA6 GPS"), ph["src"], ph["p"]))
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
