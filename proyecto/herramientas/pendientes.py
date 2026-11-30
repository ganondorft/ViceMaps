"""Write PENDIENTES.md: what the atlas still lacks, with counts taken from the data and where to look.

Usage: python3 -I pendientes.py PROJECT_DIR "FECHA" ["nota de la revisión"]

Run it after every review so the counts stay true; the hints at the end of each section are kept in this file.
"""
import json
import os
import sys
from collections import Counter

proj, fecha = sys.argv[1], sys.argv[2]
nota = sys.argv[3] if len(sys.argv) > 3 else ""
D = os.path.join(proj, "data")


def load(name):
    return json.load(open(os.path.join(D, name)))


photos = {}
for f in ("fotos-vehiculos.json", "fotos-armas.json", "fotos-coleccionables.json"):
    photos.update(load(f))
stats = load("armas-stats.json")
counters = {c["id"]: c for c in load("coleccionables.json")}

FILES = [
    ("misiones.json", "Misiones"), ("armas.json", "Armas únicas"), ("cajas.json", "Cajas fuertes y puertas"),
    ("escondites.json", "Escondites de bandas"), ("secretos.json", "Secretos y easter eggs"),
    ("vehiculos.json", "Vehículos especiales"), ("vehiculos-zona.json", "Vehículos destacados por zona"),
    ("ultimate.json", "Ultimate y bonus de reserva"), ("col-saltos.json", "Saltos acrobáticos"),
    ("col-submarinos.json", "Descubrimientos submarinos"), ("col-tesoros.json", "Tesoros de Kenton"),
    ("col-intercambio.json", "Intercambios de libros"), ("col-posters.json", "Pósters de playlist"),
]
COLS = [  # data file, counter id, label
    ("col-flamencos.json", "col-flamencos", "Cocaine Flamingos"), ("col-cartas.json", "col-cartas", "Cartas coleccionables"),
    ("col-revistas.json", "col-revistas", "Revistas, libros y cómics"), ("col-estilos.json", "col-estilos", "Estilos"),
    ("col-saltos.json", "col-saltos", "Saltos acrobáticos"), ("col-meditacion.json", "col-meditacion", "Meditación (sesiones)"),
    ("col-submarinos.json", "col-submarinos", "Descubrimientos submarinos"), ("col-animales.json", "col-bret", "Animales únicos de Bret"),
]
lines = ["# Pendientes del Atlas de Leonida", "",
         "Registro de lo que falta por completar o comprobar, para revisarlo en búsquedas posteriores.",
         "Las cifras salen de los datos (`herramientas/pendientes.py`); las pistas de búsqueda están en ese script.", "",
         "**Última revisión:** " + fecha + (" — " + nota if nota else ""), ""]

# 1. Positions
lines += ["## 1. Posiciones", "", "| Capa | Total | Sin posición | Aproximadas o por zona | Exactas |", "|---|---|---|---|---|"]
no_pos = {}
for fname, label in FILES:
    items = load(fname)
    c = Counter(it.get("prec") for it in items)
    exact = c.get("edificio", 0) + c.get("punto", 0)
    lines.append("| %s | %d | %d | %d | %d |" % (label, len(items), c.get(None, 0), c.get("aprox", 0) + c.get("zona", 0), exact))
    no_pos[label] = [it["nombre"] for it in items if it.get("prec") is None]
lines += [""]
# Items that have no place by their nature (own weapons, edition extras): not worth searching for.
NATURE = {"Duval Signature ES9 (Girardi ES9 de Jason)", "Klose K17 personalizada de Lucia", "Revólveres Hawk & Little Morgan"}
nature = [n for n in no_pos.get("Armas únicas", []) if n in NATURE] + no_pos.pop("Ultimate y bonus de reserva", [])
no_pos["Armas únicas"] = [n for n in no_pos.get("Armas únicas", []) if n not in NATURE]
if nature:
    lines.append("- Sin sitio por su naturaleza (armas propias y extras de edición; no hace falta buscarlos): " + "; ".join(nature) + ".")
for label, names in no_pos.items():
    if names and len(names) <= 12:
        lines.append("- Sin posición en %s: %s." % (label, "; ".join(names)))
    elif names:
        lines.append("- Sin posición en %s: %d (sobre todo de los capítulos 3 a 5, en Vice City)." % (label, len(names)))
lines += ["", "**Dónde buscar:** listas de GTA6 GPS (https://gta6gps.com/map/game/: main-missions, optional-missions,",
          "side-missions, safes, gang-operations, easter-eggs, weapon-variants) y sus páginas `/map/places/<nombre>`, que dan",
          "«Map position X, Y». Las posiciones nuevas se añaden a `fuentes-datos/posiciones-exactas.json`. Para los saltos,",
          "GTA6 GPS solo publica coordenadas de unos pocos: probar más adelante.", ""]

# 2. Collectibles still incomplete
lines += ["## 2. Coleccionables incompletos", "", "| Coleccionable | En el mapa | Total del juego |", "|---|---|---|"]
for fname, cid, label in COLS:
    n = len(load(fname))
    total = counters.get(cid, {}).get("total", "?")
    extra = {"col-revistas": " (incluye libros sueltos; 34 lecturas en total)", "col-submarinos": " (incluye 2 puntos sin nombre)",
             "col-meditacion": " (10 sitios; 8 valen por dos sesiones)"}.get(cid, "")
    lines.append("| %s | %d%s | %s |" % (label, n, extra, total))
lines += ["| Arte callejero de Ahol | %d | 112 |" % len(load("col-arte.json"))]
for cid, label in (("col-puentes", "Vuelos bajo puentes"), ("col-cuchillo", "Vuelos entre edificios"), ("col-base", "Saltos BASE")):
    lines.append("| %s | 0 (GTA6 GPS los describe sin posición) | %s |" % (label, counters.get(cid, {}).get("total", "?")))
lines += ["| Esculturas WAiNK | 0 (descritas, sin posición) | 23 |", "| Murales 1010 | 0 (descritos, sin posición) | 5 |", "",
          "**Dónde buscar:** volver a descargar las listas de GTA6 GPS (crecen con el tiempo) y comparar con",
          "`fuentes-datos/gta6gps-posiciones.json`; gtadb.net (flamencos), Tech4Gamers/GTA6 Heists/Game-Checklists (cartas),",
          "PowerPyx (base de datos de coleccionables). Rehacer con `build_collectibles.py` y `resolve.py`.", ""]

# 3. Photos
lines += ["## 3. Fotos", ""]
no_photo, example = Counter(), Counter()
for fname, label in [("armas.json", "Armas"), ("vehiculos.json", "Vehículos especiales"), ("vehiculos-zona.json", "Vehículos destacados"),
                     ("col-botin.json", "Cajas amarillas"), ("col-peewees.json", "Vallas de Peewees"), ("col-saltos.json", "Saltos"),
                     ("col-flamencos.json", "Flamencos"), ("col-cartas.json", "Cartas"), ("col-meteoritos.json", "Meteoritos"),
                     ("col-revistas.json", "Revistas"), ("col-estilos.json", "Estilos"), ("col-arte.json", "Arte callejero"),
                     ("col-submarinos.json", "Submarinos"), ("col-tesoros.json", "Tesoros de Kenton"), ("col-animales.json", "Animales"),
                     ("col-turistas.json", "Turistas"), ("col-meditacion.json", "Meditación"), ("col-intercambio.json", "Intercambios"),
                     ("col-posters.json", "Pósters")]:
    for it in load(fname):
        ph = photos.get(it["id"])
        if not ph:
            no_photo[label] += 1
        elif ph.get("t") in ("ejemplo", "modelo"):
            example[label] += 1
lines.append("- **Sin foto:** " + "; ".join("%s %d" % kv for kv in no_photo.items()) + ".")
lines.append("- **Con foto de ejemplo o del mismo modelo (mejorables):** " + "; ".join("%s %d" % kv for kv in example.items()) + ".")
lines += ["", "**Dónde buscar:** PowerPyx (capturas por sitio), GTA6 Heists, GTABase (`/gta-6/weapons/`, `/weapons/gta-6/`),",
          "catálogo de GTA6 GPS (`/vehicles`). Rehacer con `build_vehicle_photos.py`, `build_weapon_stats.py` y",
          "`build_collectible_photos.py`.", ""]

# 4. Codes and doubtful data
cajas = load("cajas.json")
lines += ["## 4. Códigos y datos dudosos", ""]
lines.append("- **Cajas o puertas sin código fijo:** " + "; ".join(it["nombre"] for it in cajas if not it.get("codigo")) + ".")
for fname, label in [("cajas.json", "Cajas"), ("armas.json", "Armas"), ("vehiculos.json", "Vehículos"),
                     ("secretos.json", "Secretos"), ("escondites.json", "Escondites")]:
    items = load(fname)
    conf = [it["nombre"] for it in items if it.get("fiabilidad") == "conflicto"]
    one = sum(1 for it in items if it.get("fiabilidad") == "una_fuente")
    lines.append("- **%s:** %d con guías en conflicto%s; %d con una sola fuente." % (
        label, len(conf), (" (" + "; ".join(conf[:10]) + ("…" if len(conf) > 10 else "") + ")") if conf else "", one))
lines += ["", "**Dónde buscar:** comparar con GTA6 GPS (lista `safes`, que da códigos), RaidDex y Space4Games; si dos fuentes",
          "nuevas coinciden, cambiar la fiabilidad a «confirmado».", ""]

# 5. Weapon stats
no_stats = [it["nombre"] for it in load("armas.json") if "v" not in stats["armas"].get(it["id"], {})]
lines += ["## 5. Estadísticas de armas", "",
          "- Sin estadísticas: " + ("; ".join(no_stats) if no_stats else "ninguna") + " (armas cuerpo a cuerpo: el juego no muestra estas barras).",
          ""]

# 6. Multi-part secrets: steps that a guide places but that have no point on the map yet.
rutas = load("rutas.json")["rutas"] if os.path.exists(os.path.join(D, "rutas.json")) else []
lines += ["## 6. Rutas de secretos de varias partes", "",
          "%d rutas con sus pasos en orden (`fuentes-datos/rutas.json`, `herramientas/build_rutas.py`)." % len(rutas), ""]
for r in rutas:
    vague, rough = [], []
    for s in r["pasos"]:
        subs_listed = any((x.get("x") is None and x.get("zona")) or x.get("prec") in ("aprox", "zona") for x in s.get("pasos", []))
        for x in ([] if subs_listed else [s]) + s.get("pasos", []):
            label = (s["t"] + ": " + x["t"]) if x is not s else x["t"]
            if x.get("x") is None and x.get("zona"):
                vague.append(label + " (" + x["zona"] + ")")
            elif x.get("prec") in ("aprox", "zona"):
                rough.append(label)
    if vague or rough:
        bits = []
        if vague:
            bits.append("sin punto: " + "; ".join(vague))
        if rough:
            bits.append("aproximados: " + "; ".join(rough))
        lines.append("- **%s** — %s." % (r["nombre"], " · ".join(bits)))
lines += ["", "**Dónde buscar:** páginas `/map/places/` de GTA6 GPS (crecen con el tiempo; el portal ya tiene sus 12 subestaciones),",
          "las guías dedicadas de GTAScoop (`/guides/gta-6-...`) y vídeos de las guías para situar pintadas, cuerpos y efigies.",
          "Las posiciones nuevas se escriben en el paso (`pos`) y se rehace con `build_rutas.py`.", "",
          "## 7. Otros", "",
          "- Vespucci Island: ancla aproximada (x 520, y 1330), deducida de una carta.",
          "- Interiores: planos esquemáticos propios, no del juego.",
          "- Misiones sin lugar: se agrupan por zona del capítulo; faltan sus puntos de inicio.",
          "- La versión de claude.ai dejó de actualizarse en la versión de los coleccionables; solo se publica GitHub.", ""]

with open(os.path.join(proj, "PENDIENTES.md"), "w") as f:
    f.write("\n".join(lines) + "\n")
print("PENDIENTES.md", len(lines), "lines")
