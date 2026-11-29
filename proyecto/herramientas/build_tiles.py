"""Re-tile the Yanis v18 community map (gtadb.org, CC BY 4.0) for Leaflet.

Input: gtadb native level-5 tiles, 256 px, named "5,{y},{x}.jpg", 1 px = 1 m,
global pixel (0,0) = world (-16384, +16384), y grows southwards.
Output: 1024 px WebP tiles for Leaflet zooms 0..5 at OUT/{z}/{x}_{y}.webp plus
OUT/index.json listing the tiles that exist (all-ocean tiles are skipped and
drawn by the page background instead).

The legend column east of world x = LEGEND_X (it holds trailer screenshots)
is painted over with the ocean colour.
"""
import json
import os
import sys

from PIL import Image

SRC = sys.argv[1]
OUT = sys.argv[2]
OCEAN = (44, 103, 164)
LEGEND_X = 3900            # world metres; everything east of this is legend
NATIVE = 256
TILE = 1024
MAXZ = 5
QUALITY = 78

legend_px = LEGEND_X + 16384   # global px at level 5


def native(x, y):
    p = os.path.join(SRC, f"5,{y},{x}.jpg")
    if os.path.exists(p):
        return Image.open(p).convert("RGB")
    return None


def is_ocean(im):
    small = im.resize((64, 64), Image.BILINEAR)
    px = small.getdata()
    off = 0
    for r, g, b in px:
        if abs(r - OCEAN[0]) > 8 or abs(g - OCEAN[1]) > 8 or abs(b - OCEAN[2]) > 8:
            off += 1
    return off <= 4


names = os.listdir(SRC)
xs = [int(n.split(",")[2].split(".")[0]) for n in names]
ys = [int(n.split(",")[1]) for n in names]
nx0, nx1, ny0, ny1 = min(xs), max(xs), min(ys), max(ys)
X0, X1 = nx0 // 4, nx1 // 4
Y0, Y1 = ny0 // 4, ny1 // 4
print("native range", nx0, nx1, ny0, ny1, "-> z5 tiles", X0, X1, Y0, Y1)

index = {}
level = {}   # (X, Y) -> Image for the current zoom (kept to build the parent)
os.makedirs(OUT, exist_ok=True)

for Y in range(Y0, Y1 + 1):
    for X in range(X0, X1 + 1):
        if X * TILE >= legend_px:
            continue
        im = Image.new("RGB", (TILE, TILE), OCEAN)
        any_src = False
        for j in range(4):
            for i in range(4):
                t = native(4 * X + i, 4 * Y + j)
                if t is not None:
                    im.paste(t, (i * NATIVE, j * NATIVE))
                    any_src = True
        if not any_src:
            continue
        cut = legend_px - X * TILE
        if cut < TILE:
            im.paste(OCEAN, (max(cut, 0), 0, TILE, TILE))
        level[(X, Y)] = im

for z in range(MAXZ, -1, -1):
    kept = []
    os.makedirs(os.path.join(OUT, str(z)), exist_ok=True)
    for (X, Y), im in level.items():
        if is_ocean(im):
            continue
        im.save(os.path.join(OUT, str(z), f"{X}_{Y}.webp"), "WEBP", quality=QUALITY, method=6)
        kept.append([X, Y])
    index[z] = sorted(kept)
    print("zoom", z, "tiles kept", len(kept), "of", len(level))
    if z == 0:
        break
    parent = {}
    for (X, Y), im in level.items():
        P = (X // 2, Y // 2)
        if P not in parent:
            parent[P] = Image.new("RGB", (TILE * 2, TILE * 2), OCEAN)
        parent[P].paste(im, ((X % 2) * TILE, (Y % 2) * TILE))
    level = {P: im.resize((TILE, TILE), Image.LANCZOS) for P, im in parent.items()}

with open(os.path.join(OUT, "index.json"), "w") as f:
    json.dump({"tileSize": TILE, "maxNativeZoom": MAXZ, "ocean": "#%02x%02x%02x" % OCEAN,
               "tiles": index}, f, separators=(",", ":"))
print("done")
