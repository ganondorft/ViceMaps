"""Stats, type and photo for each unique weapon (data/armas-stats.json, data/fotos-armas.json, img/armas/).

Usage: python3 -I build_weapon_stats.py PROJECT_DIR [--no-download]

Inputs in fuentes-datos/:
  armas-estadisticas.json  in-game shop ratings (0-10: damage, accuracy, handling, range) and specs of 51 base
                           models (playday.one), and ratings Space4Games read off in-game screenshots ("variantes").
  gtabase-armas.json       per weapon: GTABase page, picture and ratings.
A weapon's own ratings come from Space4Games, else GTABase, else its base model's. The base model also gives
the class (for the type filter), magazine, fire mode, calibre and brand.
"""
import json
import os
import subprocess
import sys

proj = sys.argv[1]
download = "--no-download" not in sys.argv
src = json.load(open(os.path.join(proj, "fuentes-datos", "armas-estadisticas.json")))
gtabase = json.load(open(os.path.join(proj, "fuentes-datos", "gtabase-armas.json")))
models = src["modelos"]

# Model by the name the weapon carries; longer keys first so "VF5C" wins over "VF5" and "K17 MCD" over "K17".
KEYS = [
    ("K17 MCD", "Klose K17 MCD"), ("VF5C", "Vom Feuer VF5C"), ("VF-G1", "Vom Feuer VF-G1"), ("VF5", "Vom Feuer VF5"),
    ("H&L .38", "Hawk & Little .38"), ("Hobo", "Shrewsbury Hobo"), ("Akulus", "Scorpio Akulus"),
    ("ES18", "Girardi ES18"), ("ES9", "Girardi ES9"), ("Kalinga", "Fairview Kalinga .50"), ("556", "Duke 556"),
    ("Mustang .357", "Duke Mustang .357"), ("W-22", "Wortham W-22"), ("Moreland 850", "Fortune & Son Moreland 850"),
    ("Nipper .38", "Scorpio Nipper .38"), ("SM-69", "Shrewsbury SM-69"), ("WCR", "Wortham WCR1"),
    ("KZ-59", "Kozlov KZ-59"), ("LMG 6", "Goodwin LMG 6"), ("Vatra", "BZI Vatra"), ("KVGA-12", "Kozlov KVGA-12"),
    ("Gorse 425", "Fortune & Son Gorse 425"), ("Type 9", "Zhang Wu Type 9"), ("Laird 350", "Fortune & Son Laird 350"),
    ("1922", "Duke 1922"), ("1992", "Duke 1922"), ("W-10", "Wortham W-10"), ("Drifter", "Shrewsbury Drifter"),
    ("Comshot 12", "Goodwin Comshot 12"), ("FF-SR", "Fairview FF-SR"), ("DW-9", "Schlamm DW-9"),
    ("DQ-9", "Schlamm DW-9"), ("Heathen", "Hillinger Heathen"), ("Shortstraw", "Mason & Keen Shortstraw"),
    ("Vero", "Girardi Verro"), ("M306 TMR", "Hillinger M306 TMR"), ("DSG", "Deever Tech DSG"),
    ("Super400", "Girardi Super400"), ("FRA", "ADB FRA"), ("Mediator", "Hawk & Little Mediator"),
    ("Longshot", "Mason & Keen Longshot"), ("AZ1200", "Girardi AZ1200"), ("Hind", "Kozlov Hind"),
    ("Morgan", "Hawk & Little Morgan"), ("W-14", "Wortham W-14"), ("FF-50", "Fairview FF-50"),
]
MACHINE_PISTOL = "Pistola ametralladora"
NOTES = {
    "1992": "Las guías escriben 1992; en el juego el modelo es el Duke 1922.",
}
# Class for weapons whose model has no published ratings.
CLASS_BY_BASE = {"Pistola táctica": "Pistolas", "Fusil de francotirador": "Fusiles tácticos y de francotirador"}
MELEE = ("Bate", "Cuchillo")

weapons = json.load(open(os.path.join(proj, "data", "armas.json")))
out_weapons, photos = {}, {}
folder = os.path.join(proj, "img", "armas")
os.makedirs(folder, exist_ok=True)
credits = ["# Fotos de armas", "",
           "Imágenes del juego publicadas por GTABase (https://www.gtabase.com/gta-6/weapons/). Se reproducen con",
           "crédito y enlace a su página; los derechos son de GTABase y de Rockstar Games. Si alguien pide retirarlas, se quitan.",
           "", "| Archivo | Original | Página |", "|---|---|---|"]
for it in weapons:
    name, iid = it["nombre"], it["id"]
    model, note = None, None
    for key, m in KEYS:
        if key in name:
            model, note = m, NOTES.get(key)
            break
    if model is None and "K17" in name:
        model = "Klose K17 MCD" if it.get("base") == MACHINE_PISTOL else "Klose K17"
    entry = {}
    if model:
        entry["m"] = model
        entry["c"] = models[model]["cls"]
    elif (it.get("base") or "").startswith(MELEE):
        entry["c"] = "Cuerpo a cuerpo"
    else:
        entry["c"] = CLASS_BY_BASE.get(it.get("base"), "Otras")
    gb = gtabase.get(iid, {})
    if iid in src["variantes"]:
        entry["v"], entry["vs"] = src["variantes"][iid], "s4g"
        if gb.get("stats") and gb["stats"] != entry["v"]:
            entry["alt"] = gb["stats"]   # GTABase gives other figures
    elif gb.get("stats"):
        entry["v"], entry["vs"] = gb["stats"], "gtabase"
    if note:
        entry["n"] = note
    out_weapons[iid] = entry
    if gb.get("img"):
        base = gb["slug"] + ".webp"
        local = os.path.join(folder, base)
        if download and not os.path.exists(local):
            from PIL import Image
            tmp = local + ".tmp"
            subprocess.run(["curl", "-sfL", "-A", "Mozilla/5.0", "-o", tmp, gb["img"]], check=True)
            im = Image.open(tmp).convert("RGB")
            if im.width > 640:
                im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
            im.save(local, "WEBP", quality=82)
            os.remove(tmp)
        page = gb.get("page") or "https://www.gtabase.com/gta-6/weapons/" + gb["slug"]
        photos[iid] = {"u": "img/armas/" + base, "p": page, "t": "exacta", "f": "GTABase", "src": gb["img"]}
        credits.append("| %s | %s | %s |" % (base, gb["img"], page))

# Class averages from the base models, for the reference tick on each bar.
classes = {}
for m in models.values():
    classes.setdefault(m["cls"], []).append([m["d"], m["a"], m["h"], m["r"]])
averages = {c: [round(sum(v[i] for v in vals) / len(vals), 1) for i in range(4)] for c, vals in classes.items()}

with open(os.path.join(proj, "data", "armas-stats.json"), "w") as f:
    json.dump({"modelos": models, "armas": out_weapons, "medias": averages,
               "fuentes": dict(src["fuentes"], gtabase="gtabase-armas")}, f, ensure_ascii=False, separators=(",", ":"))
with open(os.path.join(proj, "data", "fotos-armas.json"), "w") as f:
    json.dump(photos, f, ensure_ascii=False, separators=(",", ":"))
with open(os.path.join(folder, "CREDITOS.md"), "w") as f:
    f.write("\n".join(credits) + "\n")
own = sum(1 for e in out_weapons.values() if "v" in e)
base_only = sum(1 for e in out_weapons.values() if "v" not in e and "m" in e)
counts = {}
for e in out_weapons.values():
    counts[e["c"]] = counts.get(e["c"], 0) + 1
print("own ratings", own, "| base model only", base_only, "| photos", len(photos), "| classes", counts)
