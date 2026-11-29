"""Link each unique weapon to its base model's stats (data/armas-stats.json).

Usage: python3 -I build_weapon_stats.py PROJECT_DIR

fuentes-datos/armas-estadisticas.json holds the in-game shop ratings (0-10: damage, accuracy, handling,
range) and specs of 51 base models (playday.one) and the ratings that Space4Games measured for some
unique weapons ("variantes"). A unique weapon gets its own ratings when known, else its base model's.
Melee weapons and models with no published ratings get none.
"""
import json
import os
import sys

proj = sys.argv[1]
src = json.load(open(os.path.join(proj, "fuentes-datos", "armas-estadisticas.json")))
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
    ("Morgan", "Hawk & Little Morgan"),
]
# K17 machine pistols (MCD) versus the plain K17 pistol.
MACHINE_PISTOL = "Pistola ametralladora"
# Guesses worth saying aloud in the card.
NOTES = {
    "1992": "Las guías escriben 1992; en el juego el modelo es el Duke 1922.",
    "DQ-9": "Se toma como variante del Schlamm DW-9 (las guías escriben DQ-9).",
}

weapons = json.load(open(os.path.join(proj, "data", "armas.json")))
out_weapons = {}
for it in weapons:
    name = it["nombre"]
    model, note = None, None
    for key, m in KEYS:
        if key in name:
            model = m
            note = NOTES.get(key)
            break
    if model is None and "K17" in name:
        model = "Klose K17 MCD" if it.get("base") == MACHINE_PISTOL else "Klose K17"
    entry = {}
    if model:
        entry["m"] = model
    if it["id"] in src["variantes"]:
        entry["v"] = src["variantes"][it["id"]]
    if note:
        entry["n"] = note
    if entry:
        out_weapons[it["id"]] = entry

# Class averages, for the reference tick on each bar.
classes = {}
for m in models.values():
    classes.setdefault(m["cls"], []).append([m["d"], m["a"], m["h"], m["r"]])
averages = {c: [round(sum(v[i] for v in vals) / len(vals), 1) for i in range(4)] for c, vals in classes.items()}

with open(os.path.join(proj, "data", "armas-stats.json"), "w") as f:
    json.dump({"modelos": models, "armas": out_weapons, "medias": averages,
               "fuentes": src["fuentes"]}, f, ensure_ascii=False, separators=(",", ":"))
missing = [it["nombre"] for it in weapons if it["id"] not in out_weapons]
print("weapons with stats", len(out_weapons), "of", len(weapons), "- without:", missing)
