"""Merge the 1024 px tile pyramid into 2048 px tiles (same zoom levels).

At zoom z a 2048 px tile (X, Y) covers the 1024 px tiles (2X..2X+1, 2Y..2Y+1).
Fewer files publish faster; Leaflet only needs tileSize = 2048.
"""
import json, os, sys
from PIL import Image

SRC, OUT = sys.argv[1], sys.argv[2]
idx = json.load(open(os.path.join(SRC, "index.json")))
ocean = tuple(int(idx["ocean"][i:i + 2], 16) for i in (1, 3, 5))
new = {}
for z, tiles in idx["tiles"].items():
    have = {(x, y) for x, y in tiles}
    parents = sorted({(x // 2, y // 2) for x, y in have})
    os.makedirs(os.path.join(OUT, z), exist_ok=True)
    kept = []
    for X, Y in parents:
        im = Image.new("RGB", (2048, 2048), ocean)
        for j in range(2):
            for i in range(2):
                c = (2 * X + i, 2 * Y + j)
                if c in have:
                    im.paste(Image.open(os.path.join(SRC, z, f"{c[0]}_{c[1]}.webp")).convert("RGB"), (i * 1024, j * 1024))
        im.save(os.path.join(OUT, z, f"{X}_{Y}.webp"), "WEBP", quality=78, method=6)
        kept.append([X, Y])
    new[z] = kept
    print("zoom", z, len(have), "->", len(kept))
idx["tileSize"] = 2048
idx["tiles"] = new
json.dump(idx, open(os.path.join(OUT, "index.json"), "w"), separators=(",", ":"))
