"""Build the collectible layers (fuentes-datos/col-*.json) for resolve.py.

Usage: python3 -I build_collectibles.py LANDMARKS_JSON SRC_DIR

Inputs in SRC_DIR:
  gta6gps-posiciones.json   names and map positions of collectibles (GTA6 GPS lists,
                            world metres, same axes as gtadb). Positions only: the
                            descriptions shown on the map are ours.
  notas-coleccionables.json Spanish notes written for this project, keyed by pin.
Items with a GTA6 GPS position get "posExacta" (precision "punto"); the rest are
placed from guides with a gtadb landmark ("pos", aprox) or a zone ("zona").
"""
import json
import math
import os
import re
import sys

lm_path, src = sys.argv[1:3]
landmarks = json.load(open(lm_path))
gps = json.load(open(os.path.join(src, "gta6gps-posiciones.json")))
notes = json.load(open(os.path.join(src, "notas-coleccionables.json")))

named = []
for lid, l in landmarks.items():
    if not l[1]:
        continue
    parts = [p.strip() for p in l[0].split(",")]
    if parts[0] in ("?", "") or parts[0].startswith("?"):
        continue
    label = parts[0] + (" (" + parts[1] + ")" if len(parts) > 1 and parts[1] not in ("?",) else "")
    named.append((l[1][0], l[1][1], label))


def nearest(x, y, limit=700):
    best, bd = None, limit
    for lx, ly, label in named:
        d = math.hypot(lx - x, ly - y)
        if d < bd:
            best, bd = label, d
    return best


def lmpos(lid):
    return [round(c, 1) for c in landmarks[lid][1]]


WORD = {
    "Flamingo": "Flamenco", "Meditation Spot": "Punto de meditación", "Magazine": "Revista",
    "Book": "Libro", "Meteorite": "Meteorito", "Ahol Street Art": "Arte de Ahol",
    "Yellow Loot Box": "Caja amarilla", "Style Unlock": "Estilo", "Collectible Card": "Carta coleccionable",
    "Missing Tourist": "Turista desaparecido", "Missing tourists clue": "Pista de los turistas",
    "Kenton Set": "Sitio de buceo de Kenton", "Underwater Discovery": "Descubrimiento submarino",
}


def spanish_title(title, x, y):
    for en, es in WORD.items():
        if title.startswith(en + " near "):
            return es + " cerca de " + title[len(en) + 6:]
        if title.startswith(en + ", "):
            near = nearest(x, y)
            return es + " · " + (near or title[len(en) + 2:])
    return None


SOURCES = {
    "flamenco": ["gta6gps-col", "gtadb-net-flam", "powerpyx-flam", "gamesgg-flam", "gta6bugs-flam"],
    "meditacion": ["gta6gps-col", "powerpyx-med", "gtasix-med"],
    "revista": ["gta6gps-col", "powerpyx-rev"],
    "intercambio": ["gta6gps-col", "powerpyx-libros"],
    "poster": ["gta6gps-col", "powerpyx-playlist"],
    "submarino": ["u7buy-sub", "tech4gamers-sub", "gta6bugs-sub", "gta6gps-col"],
    "tesoro": ["raiddex-kenton", "outputlag-kenton", "u7buy-sub", "gta6gps-col"],
    "salto": ["gta6gps-col", "powerpyx-saltos", "showgamer-saltos"],
    "carta": ["gta6gps-col", "tech4gamers-cartas", "gta6heists-cartas", "gamechecklists-cartas"],
    "meteorito": ["gta6gps-col", "icileonida"],
    "arte": ["gta6gps-col"],
    "botin": ["gta6gps-col"],
    "estilo": ["gta6gps-col", "powerpyx-col"],
    "animal": ["gta6gps-col"],
    "turista": ["gta6gps-col"],
    "peewees": ["gta6gps-col", "powerpyx-col"],
}

HOW = {
    "flamenco": "Flamenco de plástico con el pico blanco y negro (los de pico negro y amarillo son decoración). Dispárale: suelta un paquete de cocaína y cuenta como encontrado. Hay 125; para el 100 % bastan 100.",
    "meteorito": "Fragmento de meteorito: recógelo. Algunos brillan de noche (rojos o morados).",
    "arte": "Pieza de arte callejero de Ahol: escanéala con la cámara del teléfono (WAiNK) para la colección.",
    "botin": "Caja amarilla de botín: el contenido es aleatorio (una carta, dinero, droga o chatarra).",
    "estilo": "Desbloqueo de estilo: reloj de lujo, revista de peinado, barba, maquillaje o tatuaje. Escanea la revista o coge el objeto.",
    "carta": "Carta coleccionable: cógela. Cada variante de color cuenta aparte; los duplicados no suman. Las casas de empeño las compran.",
    "revista": "Revista, libro o cómic: escanéalo con el teléfono. Para el 100 % hacen falta 30 de las 34 lecturas (27 revistas/libros/cómics y 7 intercambios).",
    "turista": "Historia de los turistas desaparecidos (capítulo 2 en adelante).",
    "animal": "Animal único de la lista de caza de Bret: cázalo y entrégalo.",
    "peewees": "Valla publicitaria de Peewees: escanéala con WAiNK.",
}

CARD_SETS = {
    "Vice City Flamingos": "Julian Cruz|Mateo Caballero|Ulysses Whitlock|Sammy Wordsworth|Elias Delgado|Angel Cienfuegos|Harold Toye|Jude Flores|Bill Norton|Julian Hall|Thunder Lee|Charlie Spears",
    "Vice City Narcos": "Andre Stevenson|Antoine Bello|Beck R. Heffer|Branko Roncevic|Bryson Powers|Christoph Schulz|Dylan Mack Jr.|Kyle Lewicki|Leroy Rook|Nicky McVee|Otis Adams|Carl Kasey",
    "Vice City Manatees": "Ali Zeidan|Anthony Ross|Delord Nathan Alford|Dominic Brizzolato|Gouwan Marcus|Jacob Schneeman|John Morgan|Tusi Taufua|Junior Taufua|Maleek Rivers|Manniken Stills|Georgie Macklerath|Reggie Pierce",
    "Vice City Club De Futbol": "Anne Florence|Ayokunumi Kasimu|Badge|Ellie Burke|Emma Croydon|Gerry Northgate|Ian Harris|Leon Correo|Lupin de Juarez|Oskar Wolff|Renata Vasquez|Sue Prettyman",
    "Liberty City Swingers": "Blake Balls|Christian Delgado|Christian Freeman|Duke King|Garth Buxton|Lalo Velasco|Mario Rugama|Ricardo Zamudio|Seo-Jun Kim|Steven Kendricks|Ichiro Yamada|Juan Carlos Garcia",
    "Liberty City Penetrators": "Alexander Avain|Asher Rodriguez|Demario Richardson|Dimitri Petrov|Lamont Berry|Remy Herbert|Rion Yapa|D'Angelou Miles|Noah Marcus|Wenyen Deng",
    "Liberty City Wrath": "Alvin Orlowski|Anthony Poke II|Robbie Stine|Dartanyon Pearson|Thien Trinh|James Bowery",
    "Los Santos Corkers": "Aoi Watanabe|Victor Maravilla|Franklin Turner|Carlos Larios|Xavier Gomez|Jonah Clemmons|Anthony Herndon|Samuel Buono",
    "Los Santos Panic": "Marquise Bernard|Nikkander Orlov|Terrance Ericks|Santiago Lopez|Chibuike Bello|Oluwa Mohammed",
    "Los Santos Pounders": "Sione Apa|Maximus Goldbart|Laki Maivia|Lionel Taber|Bingo Johnson|Granian Beach|Christian Yee",
    "Backyard Wrestling": "J.D. Wild|Shovel|Blood Smith|Chico Bonez|Judas Sterling|Cherry O'Glade|L. Heavy|Danny McLean",
    "America's Next Top Hooker": "Kalvyn|Chastity|Kalisha|Drake|Dominant|Angel|Beverly",
    "Delights Dancers": "Vicki|Harley|Amber|Tracy|Nevaeh|Thelma|Nicole|Chip|Cleo|Cyrus|Daisy|Kandi|Lance|Lucky|Mario|Perla|Jason",
    "Jack of Hearts Dancers": "MonaLi$a|Christel|Jemila|Kadisha|Kelly|Vanessa|Zaria Luckett|Zaria RI RI Luckett|Brianna Blue|Jada Watts|Lexi Campbell|Malena|Pricilla Pace",
    "NINE1NINE Dancers": "Serena|Chrissie|Clarissa|Braelynn|Lavinia|Jesenia|Georgia|Amie|Julia|Lenora|Louise|Meghan",
    "The Legends of Ratface": "Illuminaughty|Captain Kreuks|The Ratster|Wokester|Silver Age Betrayal|Ratface",
    "Right Wing: America's Hero": "Flamer|Right Wing|Right Wing vs Left Wing|Great Uncle Sam and President Blunt|Immigrantasma",
    "Ed Comics Universe": "Side Effect|Dr. Placebo|Femi-Nemesis|General Surgeon|Funny Bones",
}
CARD_SET = {n: s for s, names in CARD_SETS.items() for n in names.split("|")}

CAT_TYPE = {
    "flamingos": "flamenco", "meditation-spots": "meditacion", "magazines": "revista", "books": "revista",
    "meteorites": "meteorito", "street-art": "arte", "murals": "arte", "loot-boxes": "botin",
    "style-unlocks": "estilo", "unique-animals": "animal", "missing-tourists": "turista",
    "peewees-billboards": "peewees", "collectible-cards": "carta",
}

out = {k: [] for k in SOURCES}


def add(tipo, item):
    item.setdefault("tipo", tipo)
    item.setdefault("fuentes", SOURCES[tipo])
    item.setdefault("fiabilidad", "una_fuente")
    out[tipo].append(item)


# 1. Everything GTA6 GPS places on its map.
for cat, tipo in CAT_TYPE.items():
    for e in gps[cat]:
        if e["x"] is None or e["title"].startswith("How to"):
            continue
        x, y, title = e["x"], e["y"], e["title"]
        it = {"id": tipo + "-" + e["pin"].replace("pin-", "").replace(cat + "-", "").replace("collectible-card-", "c"),
              "posExacta": [x, y], "como": HOW.get(tipo, "")}
        name = spanish_title(title, x, y)
        if tipo == "carta" and " — " in title:
            who, variant = title.split(" — ", 1)
            card_set = CARD_SET.get(who)
            name = "Carta: " + who + " (" + variant + ")"
            if card_set:
                it["sub"] = "Carta · " + card_set
        elif tipo == "carta" and name is None:
            card_set = CARD_SET.get(title)
            name = "Carta: " + title
            if card_set:
                it["sub"] = "Carta · " + card_set
        if name is None:
            name = {"Fresh meteorite": "Meteorito reciente", "Meteorite on the hilltop": "Meteorito de la colina",
                    "Red meteorite": "Meteoritos rojos", "Missing tourists: the mine": "Turistas desaparecidos: la mina",
                    "Grotti 1010 Cheetah": "Garaje del mural 1010 (Grotti Cheetah)"}.get(title)
        if name is None and tipo == "peewees":
            name = title.replace("Peewees Billboard", "Valla de Peewees")
        if name is None and tipo == "animal":
            name = title.replace("Unique ", "").replace("Gang Panther", "Pantera de banda")
            name = {"Coyote": "Coyote único", "Swamp Alligator": "Caimán de pantano único", "White Fox": "Zorro blanco único",
                    "Black Bear": "Oso negro único", "Panther": "Pantera única", "Buck": "Ciervo único",
                    "Crocodile": "Cocodrilo único", "Wild Boar": "Jabalí único",
                    "Golf Course Alligator": "Caimán del campo de golf"}.get(name, name)
        if name is None:
            name = title
        it["nombre"] = name
        near = nearest(x, y, 450)
        if near:
            it["cerca"] = near
        if e["pin"] in notes:
            it["nota"] = notes[e["pin"]]
        if tipo == "revista":
            it["sub"] = "Libro" if cat == "books" else "Revista o cómic"
        if tipo == "estilo" and "[Ultimate Edition]" in name:
            it["nombre"] = name.replace(" [Ultimate Edition]", "")
        add(tipo, it)

# 2. Meditation: names for the spots.
# (names are in the notes; nothing else to add)

# 3. Book swaps (no position on GTA6 GPS): placed from the street the guides give.
SWAPS = [
    (1, "The Wizard's Ruin: Loud Clap of the Night", {"zona": "Watson Bay"}, "Casa blanca con bandera y cartel en Beaumont Ave con Longship Dr."),
    (2, "Killer Prom", {"pos": [-2240, -5330]}, "Dolphin Dr, noreste de Key Lento: casa azul con una estantería en forma de tortuga."),
    (3, "Thighlander: A Tale of True Scotsmen", {"zona": "Southside"}, "Casa roja en SW 3rd Ave con SW 12th Ave."),
    (4, "Outback Gas Junkie", {"zona": "Waning Sands"}, "Mamey Cir, en las urbanizaciones del sur: casa crema con una estantería en forma de seta."),
    (5, "Humanity vs Space", {"pos": [-2190, 4560]}, "Reservoir St, orilla suroeste de Lake Leonida (Ambrosia): estantería en forma de barco entre dos árboles."),
    (6, "Goodnight, Dollface, Goodnight", {"zona": "Vespucci Island"}, "Neptune Cir con Rialto Cswy, centro de Vespucci Island: estantería en forma de faro junto a la villa."),
    (7, "Badlands Revenge: Ride Like Hell", {"posFrom": "pin-918672"}, "Casa de Halloween (Fortuna St con Viola St, Capri): estantería en forma de ataúd."),
]
flam_pos = {e["pin"]: [e["x"], e["y"]] for e in gps["flamingos"] if e["x"] is not None}
for n, book, where, note in SWAPS:
    it = {"id": "intercambio-" + str(n), "nombre": "Intercambio de libros " + str(n) + ": " + book,
          "nota": note, "como": "Caja de intercambio de libros (casita amarilla o con forma original en la acera). Coge o escanea el libro.",
          "fiabilidad": "confirmado"}
    if "posFrom" in where:
        it["pos"] = flam_pos[where["posFrom"]]
    else:
        it.update(where)
    add("intercambio", it)

# 4. Playlist posters.
POSTERS = [
    ("sniper-1", "The Sniper of La Perle 1", {"pos": [-857, 1383]}, "Aunt Zola's Soul Food (NW 11th St, sur de La Perle): en el corcho de la entrada, junto a la caja."),
    ("sniper-2", "The Sniper of La Perle 2", {"pos": [-980, 1485]}, "Tienda Drip Drops del centro comercial Jule (Del Rio Blvd, La Perle): en el mostrador."),
    ("sniper-3", "The Sniper of La Perle 3", {"lugar": "L172"}, "Jack of Hearts (Crosstown): segundo piso, cabina de grabación del este, sobre una caja."),
    ("sniper-4", "The Sniper of La Perle 4", {"lugar": "L2398"}, "Twa Ponya Tattoo (Del Rio Blvd, La Perle): en la mesa de la entrada."),
    ("vault-1", "The Vault Radio 1", {"lugar": "L556"}, "The Vault (NW 6th St, Downtown): en la pared del pasillo frente a la recepción lateral."),
    ("vault-2", "The Vault Radio 2", {"lugar": "L556"}, "The Vault: detrás de la cabina del DJ, en el pasillo de la izquierda."),
    ("vault-3", "The Vault Radio 3", {"lugar": "L556"}, "The Vault: pasada la recepción, arriba de la escalera, antes de entrar en la discoteca."),
]
for pid, name, where, note in POSTERS:
    it = {"id": "poster-" + pid, "nombre": name, "nota": note,
          "como": "Póster de la playlist: escanéalo y la lista se desbloquea en la radio (The Vault) o en On Demand (The Sniper of La Perle)."}
    if "lugar" in where:
        it["pos"] = lmpos(where["lugar"])
    else:
        it.update(where)
    if pid.startswith("vault"):
        it["conflicto"] = "PowerPyx cuenta un solo póster de The Vault (5 en total); GTA6 GPS marca tres."
    add("poster", it)

# 5. Underwater discoveries (33): approximate, from the guides' descriptions.
KL = {"S": [-2700, -7150], "SE": [-1900, -6950], "E": [-1300, -6100], "ESE": [-1500, -6500], "NE": [-1650, -5050],
      "W": [-3750, -6250], "SW": [-3500, -7050]}
SUB = [
    ("burg-1", "Instalación BURG 1", [-7950, -6300], "Al oeste de Mile Zero Air Station y al sur de Riquezas Keys, bajo una boya amarilla. Una caja fuerte guarda un meteorito (una guía da el código 80085)."),
    ("galeon", "Galeón hundido", [-4700, -7950], "Muy al sur de Abismo Key (no es de Kenton)."),
    ("jet-privado", "Jet privado hundido", [-3650, -7200], "Frente al suroeste de Key Lento."),
    ("coral", "Granja de coral", [-5600, -7250], "Arrecife en los cayos del sur."),
    ("etica", "Nuestra Señora de la Ética Laxa", [-3245, -7533], "Galeón de Kenton al sur del extremo oeste de Key Lento, hacia Abismo Key (5 reliquias)."),
    ("noche", "Nuestra Señora de la Noche", [-2606, -7169], "Galeón de Kenton al sur de Key Lento (7 reliquias)."),
    ("pesquero", "Pesquero hundido", KL["S"], "En el estrecho al sur de Key Lento."),
    ("lujuriosa", "Nuestra Señora Lujuriosa", [-1950, -7150], "Galeón de Kenton al sureste de Key Lento, junto a los islotes verdes (6 reliquias)."),
    ("cinco-torres", "Urca de Cinco Torres", [-1800, -6900], "Galeón de Kenton al sureste de Key Lento, al este de un islote en forma de gancho (6 reliquias)."),
    ("submarino", "Submarino hundido", None, "Al sureste de Key Lento."),
    ("santa-sierra", "Urca de Santa Sierra", [-1200, -5900], "Galeón de Kenton mar adentro al este de Key Lento (6 reliquias)."),
    ("burg-5", "Instalación BURG 5", [-1000, -6300], "En aguas profundas al este de Key Lento, bajo una plataforma amarilla. Sus portátiles inician el objetivo de los meteoritos."),
    ("jet-pasajeros", "Avión de pasajeros hundido", KL["ESE"], "Al este-sureste de Key Lento."),
    ("pecio-viejo", "Pecio antiguo", [-950, -5900], "Al este de Key Lento, pasados los islotes."),
    ("barca-pesca", "Barca de pesca sumergida", [-1100, -5650], "Al noroeste del pecio antiguo."),
    ("carguero", "Carguero hundido", KL["E"], "Aguas del este de Key Lento."),
    ("helicoptero", "Helicóptero hundido", KL["E"], "Al este de Key Lento."),
    ("velero-1", "Barco de vela hundido", [-1250, -4950], "Al sur de Corsair Key."),
    ("yate", "Yate hundido", KL["NE"], "Al noreste de Key Lento."),
    ("velero-2", "Velero hundido", [-1250, -4950], "Al sur de Corsair Key, cerca del barco de vela."),
    ("caza", "Avión de combate hundido", [-1750, -4300], "Al noreste de Key Lento, al sur de Peregrine Bay."),
    ("ocio", "Nuestra Señora del Ocio", [-1600, -5450], "Pecio de la misión Island Dreams (se registra solo): al este-noreste de Key Lento, pasado un islote cerca de la tienda de Kenton. 10 doblones de oro."),
    ("hotel", "Hotel submarino", KL["W"], "Al oeste de Key Lento."),
    ("tranvias", "Arrecife de tranvías", KL["W"], "Arrecife hecho con tranvías, al oeste de Key Lento."),
    ("burg-4", "Instalación BURG 4", [-6950, -5850], "Al norte de Mile Zero Air Station; meteorito en una mesa del interior."),
    ("cadaver-leonida", "Esqueleto de Leonida Bay", [-5800, -3950], "Al suroeste de Watson Bay."),
    ("cadaver-bobcat", "Esqueleto de Bobcat Key", [-6250, -2900], "Al noroeste de Watson Bay, al sur de la pista de Bobcat Key."),
    ("huesos", "Huesos acuáticos", [-7000, -2300], "Mar adentro al suroeste de Bobcat Key."),
    ("cadaver-capri", "Esqueleto de Capri Sound", [-7300, -750], "Al este del sur de Belpoint y al suroeste de Capri."),
    ("burg-3", "Instalación BURG 3", [-8100, 3300], "Condado de Kelly: al oeste de Wild Hog Point, en el fondo bajo una plataforma amarilla."),
    ("selfie", "Círculo del selfi", [-7950, 2400], "Figuras humanas en círculo en el fondo, al este de las Crude Islands (sur de Borrachero Sound)."),
    ("kraken", "Escultura del Kraken", [1300, -2000], "Vice-Dale: al sureste de Gloriana Key. Vigas en forma de tentáculos abrazan un barco roto; baja en vertical desde los muelles."),
    ("burg-2", "Instalación BURG 2", [1300, 6400], "Condado de Leonard: al este de Little Hardin Island, en el borde del mapa. Cerca hay un brazalete antiguo."),
]
sub_exact = {"submarino": [-1532, -7074]}
for sid, name, pos, note in SUB:
    it = {"id": "sub-" + sid, "nombre": name, "nota": note,
          "como": "Descubrimiento submarino: bucea hasta él para registrarlo (hace falta equipo de buceo, tras Island Dreams). Hay 33 y cuentan todos para el 100 %."}
    if sid in sub_exact:
        it["posExacta"] = sub_exact[sid]
    else:
        it["pos"] = pos
    if sid.startswith("burg"):
        it["sub"] = "Instalación BURG"
    add("submarino", it)
for e in gps["underwater-discoveries"]:
    if e["pin"] in ("pin-917805", "pin-918918"):
        add("submarino", {"id": "sub-" + e["pin"][4:], "posExacta": [e["x"], e["y"]],
                          "nombre": {"pin-917805": "Descubrimiento submarino (sin nombre)", "pin-918918": "Pecio con caja fuerte"}[e["pin"]],
                          "nota": notes.get(e["pin"], ""), "como": "Marcado en GTA6 GPS; no está claro a cuál de los 33 corresponde."})

# 6. Kenton's treasure sets.
KENTON = [
    ("ocio", "Nuestra Señora del Ocio", [-1600, -5450], "10 doblones de oro (no reliquias). Es el pecio de la misión Island Dreams.", None),
    ("noche", "Nuestra Señora de la Noche", None, "7 reliquias: candelabro antiguo, pipa del dragón, santo de marfil, guantelete de peltre, gema morada, estatua serpentina y un doblón en el cofre.", [-2606, -7169]),
    ("etica", "Nuestra Señora de la Ética Laxa", None, "5 reliquias: tabaquera antigua, cuchara ceremonial, cáliz de oro, colgante de oro y un doblón en el cofre. GTA6 GPS llama a este sitio «Nuestra Señora de la Misericordia».", [-3245, -7533]),
    ("cinco-torres", "Urca de Cinco Torres", [-1800, -6900], "6 reliquias: máscara ceremonial, plato ceremonial, guante de oro, copa con ojo de jade, doblón oxidado y collar sagrado.", None),
    ("lujuriosa", "Nuestra Señora Lujuriosa", [-1950, -7150], "6 reliquias: cuenco y cuchillo ceremoniales, llama de oro, estatuilla de oro, jarra de jade y doblón brillante.", None),
    ("santa-sierra", "Urca de Santa Sierra", [-1200, -5900], "6 reliquias: catalejo de latón, compás, reloj de bolsillo, campana de Santa Sierra, petaca de plata y doblón gastado.", None),
    ("belpoint", "Estrecho de Belpoint", [-7900, -1300], "Sin pecio, en aguas profundas. 5 reliquias: brazalete antiguo, lingote antiguo, plato de aves, pez de oro y grial del amante. Una guía lo sitúa junto a BURG 2.", None),
    ("bobcat", "Sitio de buceo de Bobcat", [-7050, -1650], "Sin pecio, al oeste de Bobcat Key. 6 reliquias: astrolabio, silbato de capitán, pirata de cerámica, reloj de sol de marfil, reloj de arena naval y hebilla pirata.", None),
]
for kid, name, pos, note, exact in KENTON:
    it = {"id": "kenton-" + kid, "nombre": name, "nota": note,
          "como": "Busca en el círculo morado con el detector de metales (L2/LT para apuntar, Triángulo/Y para cavar) y saca el cofre. Vende las reliquias a Kenton (Island Dreams, Key Lento). Para el 100 % bastan 5 de los 7 conjuntos de reliquias.",
          "fiabilidad": "confirmado" if kid in ("ocio", "noche", "etica", "santa-sierra") else "una_fuente"}
    if exact:
        it["posExacta"] = exact
    else:
        it["pos"] = pos
    add("tesoro", it)
for e in gps["kenton-sets"]:
    if e["pin"].startswith("pin-"):
        add("tesoro", {"id": "kenton-" + e["pin"][4:], "posExacta": [e["x"], e["y"]], "nombre": "Sitio de buceo de Kenton (sin nombre)",
                       "nota": "Marcado en GTA6 GPS sin nombre; puede ser uno de los conjuntos de la lista colocados aquí de forma aproximada.",
                       "como": "Busca con el detector de metales en el círculo morado."})

# 7. Stunt jumps: GTA6 GPS names; exact where it gives a position, else gtadb landmark or zone.
JUMPS = json.load(open(os.path.join(src, "saltos.json")))
seen = set()
for e in gps["stunt-jumps"]:
    title = e["title"]
    name = re.sub(r"^Stunt Jump (— |near )", "", title)
    key = name.lower()
    if key in seen:
        continue
    seen.add(key)
    j = JUMPS.get(name, {})
    it = {"id": "salto-" + re.sub(r"[^a-z0-9]+", "-", key).strip("-"), "nombre": "Salto: " + name,
          "como": "Salto acrobático: pasa por la rampa a buena velocidad y aterriza. Hay 130; el objetivo extra es opcional."}
    if j.get("nota"):
        it["nota"] = j["nota"]
    if j.get("extra"):
        it["recompensa"] = "Objetivo extra: " + j["extra"]
    if e["x"] is not None:
        it["posExacta"] = [e["x"], e["y"]]
    elif j.get("exacta"):
        it["posExacta"] = j["exacta"]
    elif j.get("lugar"):
        it["pos"] = lmpos(j["lugar"])
    elif j.get("pos"):
        it["pos"] = j["pos"]
    else:
        it["zona"] = j.get("zona") or e["region"]
    add("salto", it)

for tipo, items in out.items():
    fname = {"flamenco": "col-flamencos", "meditacion": "col-meditacion", "intercambio": "col-intercambio",
             "poster": "col-posters", "revista": "col-revistas", "submarino": "col-submarinos", "tesoro": "col-tesoros",
             "salto": "col-saltos", "carta": "col-cartas", "meteorito": "col-meteoritos", "arte": "col-arte",
             "botin": "col-botin", "estilo": "col-estilos", "animal": "col-animales", "turista": "col-turistas",
             "peewees": "col-peewees"}[tipo] + ".json"
    with open(os.path.join(src, fname), "w") as f:
        f.write("[\n" + ",\n".join(json.dumps(i, ensure_ascii=False, separators=(",", ":")) for i in items) + "\n]\n")
    print(fname, len(items))
