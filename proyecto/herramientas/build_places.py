"""Convert gtadb.org GTA VI landmarks (CC BY 4.0) into the map's place list.

Usage: python3 -I build_places.py landmarks.json out.json
Record: [address, [x, y], photo, realAddress, [lat, lng], photo, tags, color, edited]
World coordinates are metres, y grows northwards.
"""
import json
import math
import sys

src, out = sys.argv[1], sys.argv[2]
data = json.load(open(src))

# category key -> tags (checked in this order; first match wins)
CATS = [
    ("pintura", {"#pay'n'spray", "#modshop", "#carwash"}),
    ("gasolinera", {"#gas"}),
    ("armeria", {"#guns"}),
    ("pisofranco", {"#safehouse", "#fence", "fence"}),
    ("ropa", {"#clothes", "#shoes"}),
    ("estetica", {"#hair", "#tattoos", "//pink.#tattoos"}),
    ("noche", {"#nightclub", "#stripclub"}),
    ("comida", {"#food", "#fastfood", "fastfood", "restaurant", "#bar", "#ice", "#drinks"}),
    ("tienda", {"#supermarket", "supermarket", "#liquor", "#electronics", "#pharmacy", "#jewels",
                "#vendor", "#bikeshop"}),
    ("transporte", {"#bus", "#train", "#metro", "#metromover", "#airport", "#marina", "#airbase",
                    "#blimp", "transportation"}),
    ("servicios", {"#police", "#hospital", "#jail", "government", "public"}),
    ("hotel", {"hotel"}),
    ("ocio", {"leisure", "events", "#gym", "#tennis", "#golf", "#racetrack", "#volleyball",
              "#ferriswheel", "recreation"}),
    ("interes", {"landmark", "#landmark", "#curiosity", "#sculpture", "natural",
                 "point-of-interest", "church"}),
    ("tienda", {"retail"}),
]

REGION_BY_PLACE = {
    "vice-city": ["Vice City", "Vice CIty", "Vice Beach", "Vice Veach", "Port Vice City", "Starfish Island",
                  "Stafish Island", "Peacock Bay", "La Perle", "Tequesta", "Tequesta Retreat", "Balsero",
                  "Little Cuba", "Crosstown", "Bayside", "Rockridge", "Vice-Dale County",
                  "Vice City International Airport", "Rialto Islands", "Dalton Island", "Fisher Island",
                  "Ferry Island", "Salton Vice City", "North Beaches", "Hamlet", "Catalan Bay"],
    "leonida-keys": ["Key Lento", "Gloriana Key", "Catalan Key", "Abismo Key", "Maroon Key", "Goose Key",
                     "Southwind", "Bobcat Key", "Key Largo", "Frampton Islands", "Little Hardin Island"],
    "grassrivers": ["Watson Bay", "Grassrivers", "Buckskin Swamp"],
    "port-gellhorn": ["Port Gellhorn", "Kelly County", "Gellhorn International Raceway", "Capri",
                      "Draper Island", "Wild Hog Point", "Port Gellhorn International Raceway", "Belpoint"],
    "ambrosia": ["Ambrosia", "Waning Sands", "Belville", "Leonard County", "Sundown", "Vinewood Beach"],
    "mount-kalaga": ["Lummox County", "Millport", "Grayson", "Moreau", "Emerald Springs",
                     "Mount Kalaga National Park", "Hyde Island"],
}
place_region = {p: r for r, ps in REGION_BY_PLACE.items() for p in ps}

rows = []
for lid, l in data.items():
    addr, pos, _p, real, _ll, _p2, tags, _c, edited = (l + [None] * 9)[:9]
    if not pos:
        continue
    tags = tags or []
    if any(t in ("//doesnt_exist", "//doesnt-exist?") or t.startswith("//duplicate") for t in tags):
        continue
    parts = [p.strip() for p in addr.split(",")]
    name = parts[0] if parts[0] not in ("?", "") else None
    locality = parts[-1] if len(parts) > 1 else ""
    zona = parts[-2] if len(parts) >= 3 else locality
    cat = None
    for key, ts in CATS:
        if ts & set(tags):
            cat = key
            break
    contactos = [t[1:] for t in tags if t.startswith("@")]
    if contactos:
        cat = cat or "contacto"
    if cat is None:
        if not name:
            continue
        cat = "otros"
    rec = {
        "id": lid,
        "n": name,
        "z": zona or None,
        "loc": locality or None,
        "r": place_region.get(locality) or place_region.get(zona),
        "c": cat,
        "x": round(pos[0], 1),
        "y": round(pos[1], 1),
    }
    if "enterable" in tags:
        rec["e"] = 1
    if real and real.strip() not in ("?", ""):
        rec["real"] = real.strip()
    flags = [f for f in ("unconfirmed", "demolished", "closed", "construction") if f in tags]
    if any(t.startswith("//may-not-exist") for t in tags):
        flags.append("may-not-exist")
    if flags:
        rec["f"] = flags
    if contactos:
        rec["contacto"] = contactos
    rows.append(rec)

# Fill missing regions with the nearest region centroid (from rows that have one).
cent = {}
for r in rows:
    if r["r"]:
        s = cent.setdefault(r["r"], [0.0, 0.0, 0])
        s[0] += r["x"]; s[1] += r["y"]; s[2] += 1
cent = {k: (v[0] / v[2], v[1] / v[2]) for k, v in cent.items()}
for r in rows:
    if not r["r"]:
        r["r"] = min(cent, key=lambda k: math.hypot(r["x"] - cent[k][0], r["y"] - cent[k][1]))
        r["rGuess"] = 1

rows.sort(key=lambda r: (r["c"], r["n"] or "~", r["id"]))
with open(out, "w") as f:
    f.write("[\n" + ",\n".join(json.dumps(r, ensure_ascii=False, separators=(",", ":")) for r in rows) + "\n]\n")

from collections import Counter
print(len(rows), Counter(r["c"] for r in rows).most_common())
print(Counter(r["r"] for r in rows).most_common(), "guessed", sum(1 for r in rows if r.get("rGuess")))
print("enterable", sum(1 for r in rows if r.get("e")), "named", sum(1 for r in rows if r["n"]))
print({k: (round(v[0]), round(v[1])) for k, v in cent.items()})
