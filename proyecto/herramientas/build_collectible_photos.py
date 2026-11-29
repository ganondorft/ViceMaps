"""Photos for collectibles (data/fotos-coleccionables.json) downloaded into img/coleccionables/.

Usage: python3 -I build_collectible_photos.py PROJECT_DIR [--no-download]

Two kinds:
  "exacta"  a screenshot of that very spot (PowerPyx guides, GTA6 Heists cards), matched by hand-checked
            order and description; stunt jumps from fuentes-datos/powerpyx-saltos.json.
  "ejemplo" one example picture per collectible type, shown on the items that have no photo of their own
            and labelled as an example in the card.
Images are converted to WebP, at most 640 px wide. img/coleccionables/CREDITOS.md lists every source.
"""
import json
import os
import re
import subprocess
import sys

proj = sys.argv[1]
download = "--no-download" not in sys.argv

PPX = "https://www.powerpyx.com/wp-content/uploads/"
PP_FLAM = "https://www.powerpyx.com/gta-6-all-cocaine-flamingo-locations/"
PP_MED = "https://www.powerpyx.com/gta-6-all-meditation-spot-locations/"
PP_SWAP = "https://www.powerpyx.com/gta-6-all-book-swap-locations/"
PP_PLAY = "https://www.powerpyx.com/gta-6-all-unique-playlist-collectible-locations/"
PP_JUMP = "https://www.powerpyx.com/gta-6-all-stunt-jump-locations/"
H6 = "https://www.gta6heists.com/assets/money/"
H6_CARDS = "https://www.gta6heists.com/money/collectible-cards"
ICI = "https://icileonida.com/wp-content/uploads/2026/11/finir-gta-6-100-"

# id -> (image, page, source); a screenshot of that very spot.
EXACT = {
    # Cocaine flamingos, PowerPyx 1-7 (Mariana County) and Vice City 1; the files are numbered in capture order.
    "flamenco-917968": (PPX + "gta-6-cocaine-flamingo-6-3.jpg", PP_FLAM, "PowerPyx"),
    "flamenco-917971": (PPX + "gta-6-cocaine-flamingo-8-3.jpg", PP_FLAM, "PowerPyx"),
    "flamenco-917972": (PPX + "gta-6-cocaine-flamingo-7-3.jpg", PP_FLAM, "PowerPyx"),
    "flamenco-917973": (PPX + "gta-6-cocaine-flamingo-1-3.jpg", PP_FLAM, "PowerPyx"),
    "flamenco-917974": (PPX + "gta-6-cocaine-flamingo-2-3.jpg", PP_FLAM, "PowerPyx"),
    "flamenco-917975": (PPX + "gta-6-cocaine-flamingo-3-3.jpg", PP_FLAM, "PowerPyx"),
    "flamenco-917976": (PPX + "gta-6-cocaine-flamingo-5-3.jpg", PP_FLAM, "PowerPyx"),
    "flamenco-917977": (PPX + "gta-6-cocaine-flamingo-4-3.jpg", PP_FLAM, "PowerPyx"),
    # Meditation spots 2-10 (PowerPyx); spot 1 (Jason's house) has only the alternate spot's pictures.
    "meditacion-917959": (PPX + "gta-6-meditation-spot-1-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917960": (PPX + "gta-6-meditation-spot-2-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917961": (PPX + "gta-6-meditation-spot-3-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917962": (PPX + "gta-6-meditation-spot-4-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917964": (PPX + "gta-6-meditation-spot-5-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917965": (PPX + "gta-6-meditation-spot-6-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917963": (PPX + "gta-6-meditation-spot-7-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917966": (PPX + "gta-6-meditation-spot-8-3.jpg", PP_MED, "PowerPyx"),
    "meditacion-917967": (PPX + "gta-6-meditation-spot-9-3.jpg", PP_MED, "PowerPyx"),
    # Book swaps; PowerPyx numbers them differently and has no pictures of its #5 (Waning Sands).
    "intercambio-1": (PPX + "gta-6-book-swaps-guide-1-3.jpg", PP_SWAP, "PowerPyx"),
    "intercambio-2": (PPX + "gta-6-book-swaps-guide-2-3.jpg", PP_SWAP, "PowerPyx"),
    "intercambio-3": (PPX + "gta-6-book-swaps-guide-3-3.jpg", PP_SWAP, "PowerPyx"),
    "intercambio-6": (PPX + "gta-6-book-swaps-guide-4-3.jpg", PP_SWAP, "PowerPyx"),
    "intercambio-5": (PPX + "gta-6-book-swaps-guide-6-3.jpg", PP_SWAP, "PowerPyx"),
    "intercambio-7": (PPX + "gta-6-book-swaps-guide-7-3.jpg", PP_SWAP, "PowerPyx"),
    # Playlist posters (the last of the four pictures of each).
    "poster-sniper-1": (PPX + "gta6-card-unique-playlist-location-4.jpg", PP_PLAY, "PowerPyx"),
    "poster-sniper-4": (PPX + "gta6-card-unique-playlist-location-8.jpg", PP_PLAY, "PowerPyx"),
    "poster-sniper-2": (PPX + "gta6-card-unique-playlist-location-12.jpg", PP_PLAY, "PowerPyx"),
    "poster-sniper-3": (PPX + "gta6-card-unique-playlist-location-16.jpg", PP_PLAY, "PowerPyx"),
    "poster-vault-1": (PPX + "gta6-card-unique-playlist-location-20.jpg", PP_PLAY, "PowerPyx"),
}
# Collectible cards: name and variant match one card each.
CARDS = {
    ("Thelma", "Standard"): "collectible-cards/gta-6-thelma-delights-dancers-card-1-of-18-badger-rd-tower.webp",
    ("Lexi Campbell", "Gold"): "collectible-cards/gta-6-lexi-campbell-gold-jack-of-hearts-collectible-card-location-gellhorn-drive-in-safe.webp",
    ("Vanessa", "Gold"): "collectible-cards/gta-6-vanessa-gold-jack-of-hearts-collectible-card-location-uncle-jacks-liquor-safe.webp",
    ("Jesenia", "Bronze"): "collectible-cards/gta-6-jesenia-bronze-nine1nine-collectible-card-location-balsero-tank-ac-2c.webp",
    ("Crystal", "Standard"): "collectible-cards/gta-6-crystal-delights-collectible-card-location-downtown-east-royale-st.webp",
    ("Louise", "Gold"): "collectible-cards/gta-6-nine1nine-dancers-louise-gold-premium-edition-card.webp",
    ("Santiago Lopez", None): "collectible-cards/gta-6-santiago-lopez-los-santos-panic-collectible-card-key-lento.webp",
}
# Collectible type -> example picture for its items with no photo of their own.
EXAMPLE = {
    "flamenco": (PPX + "gta-6-cocaine-flamingo-1-3.jpg", PP_FLAM, "PowerPyx"),
    "meditacion": (ICI + "lieux-de-meditation-1024x576.jpg", "https://icileonida.com/wiki/magazines-and-meditations-gta-6/", "Ici Leonida"),
    "intercambio": (PPX + "gta-6-book-swaps-guide-1-4.jpg", PP_SWAP, "PowerPyx"),
    "poster": (PPX + "gta6-card-unique-playlist-location-20.jpg", PP_PLAY, "PowerPyx"),
    "revista": (ICI + "magazines-livres-bd-1024x576.jpg", "https://icileonida.com/wiki/magazines-and-meditations-gta-6/", "Ici Leonida"),
    "carta": (H6 + "collectible-cards/gta-6-collectible-cards-gold-leroy-rook-card-hero.webp", H6_CARDS, "GTA6 Heists"),
    "meteorito": (ICI + "fragments-meteorites-plage-1024x576.jpg", "https://icileonida.com/wiki/styles-and-meteorites-gta-6/", "Ici Leonida"),
    "estilo": (ICI + "styles-decouverts-magazines-1024x576.jpg", "https://icileonida.com/wiki/styles-and-meteorites-gta-6/", "Ici Leonida"),
    "arte": (ICI + "street-art-ahol-800x500.jpg", "https://icileonida.com/wiki/styles-and-meteorites-gta-6/", "Ici Leonida"),
    "submarino": ("https://gta.tech4gamers.com/images/gta-6/screens/ps5-scuba-diving-wreck.webp",
                  "https://gta.tech4gamers.com/gta-6/collectibles/underwater-discoveries/", "Tech4Gamers"),
    "tesoro": (H6 + "scuba-diving-treasure/gta-6-scuba-diving-metal-detector-gold-doubloons-found.webp",
               "https://www.gta6heists.com/money/scuba-diving-treasure", "GTA6 Heists"),
    "turista": ("https://www.gtabase.com/images/gta-6/missions/side-missions/gellhorns-missing-tourists.jpg",
                "https://www.gtabase.com/gta-6/strangers/gellhorns-missing-tourists", "GTABase"),
    "animal": (H6 + "hunting/gta-6-hunting-jason-with-rifle-in-the-swamp.webp", "https://www.gta6heists.com/money/hunting", "GTA6 Heists"),
}
FILES = {"flamenco": "col-flamencos", "meditacion": "col-meditacion", "intercambio": "col-intercambio",
         "poster": "col-posters", "revista": "col-revistas", "submarino": "col-submarinos", "tesoro": "col-tesoros",
         "salto": "col-saltos", "carta": "col-cartas", "meteorito": "col-meteoritos", "arte": "col-arte",
         "botin": "col-botin", "estilo": "col-estilos", "animal": "col-animales", "turista": "col-turistas",
         "peewees": "col-peewees"}

for iid, j in json.load(open(os.path.join(proj, "fuentes-datos", "powerpyx-saltos.json"))).items():
    EXACT[iid] = (j["img"], PP_JUMP, "PowerPyx")

folder = os.path.join(proj, "img", "coleccionables")
os.makedirs(folder, exist_ok=True)
credits = ["# Fotos de coleccionables", "",
           "Capturas del juego publicadas por PowerPyx, GTA6 Heists, Ici Leonida, Tech4Gamers y GTABase. Se reproducen",
           "con crédito y enlace a su página; los derechos son de sus autores y de Rockstar Games. Si alguien pide",
           "retirarlas, se quitan. Las marcadas «ejemplo» se muestran en todos los elementos de su tipo sin foto propia.",
           "", "| Archivo | Fuente | Original | Página |", "|---|---|---|---|"]
stored = {}


def local_file(src, who):
    """Download (once) and convert to WebP; returns the published path."""
    if src in stored:
        return stored[src]
    name = re.sub(r"\.(jpe?g|png|webp)$", "", src.rsplit("/", 1)[1])
    base = re.sub(r"[^a-z0-9]+", "", who.lower()) + "-" + name + ".webp"
    path = os.path.join(folder, base)
    if download and not os.path.exists(path):
        from PIL import Image
        tmp = path + ".tmp"
        subprocess.run(["curl", "-sfL", "-A", "Mozilla/5.0", "-o", tmp, src], check=True)
        im = Image.open(tmp).convert("RGB")
        if im.width > 640:
            im = im.resize((640, round(im.height * 640 / im.width)), Image.LANCZOS)
        im.save(path, "WEBP", quality=78)
        os.remove(tmp)
    stored[src] = "img/coleccionables/" + base
    return stored[src]


photos, used = {}, {}
for tipo, fname in FILES.items():
    for it in json.load(open(os.path.join(proj, "data", fname + ".json"))):
        iid, pick, kind = it["id"], None, "exacta"
        if iid in EXACT:
            pick = EXACT[iid]
        elif tipo == "carta":
            m = re.match(r"Carta: (.+?)(?: \((.+)\))?$", it["nombre"])
            if m and (m.group(1), m.group(2)) in CARDS:
                pick = (H6 + CARDS[(m.group(1), m.group(2))], H6_CARDS, "GTA6 Heists")
        if pick is None and tipo in EXAMPLE:
            pick, kind = EXAMPLE[tipo], "ejemplo"
        if pick is None:
            continue
        src, page, who = pick
        photos[iid] = {"u": local_file(src, who), "p": page, "t": kind, "f": who}
        used[src] = (who, page)

for src, (who, page) in sorted(used.items()):
    credits.append("| %s | %s | %s | %s |" % (stored[src].rsplit("/", 1)[1], who, src, page))
for old in os.listdir(folder):
    if old.endswith(".webp") and "img/coleccionables/" + old not in stored.values():
        os.remove(os.path.join(folder, old))
with open(os.path.join(folder, "CREDITOS.md"), "w") as f:
    f.write("\n".join(credits) + "\n")
with open(os.path.join(proj, "data", "fotos-coleccionables.json"), "w") as f:
    json.dump(photos, f, ensure_ascii=False, separators=(",", ":"))
exact = sum(1 for p in photos.values() if p["t"] == "exacta")
print("photos", len(photos), "| own spot", exact, "| example", len(photos) - exact, "| files", len(stored))
