"""Draw the app icons (original design: a pink map pin over a navy sea with one wave)."""
import os, sys
from PIL import Image, ImageDraw

out = sys.argv[1]
os.makedirs(out, exist_ok=True)
NAVY, PINK, TEAL, WHITE = (19, 34, 53), (217, 61, 114), (44, 103, 164), (255, 255, 255)


def draw(size, pad):
    s = 4  # supersample
    W = size * s
    im = Image.new("RGB", (W, W), NAVY)
    d = ImageDraw.Draw(im)
    inner = W * (1 - 2 * pad)
    o = W * pad
    # sea with one soft wave (sine edge)
    import math
    top = o + inner * 0.76
    pts = [(x, top + math.sin(x / W * math.pi * 4) * inner * 0.025) for x in range(0, W + 1, max(1, W // 200))]
    d.polygon(pts + [(W, W), (0, W)], fill=TEAL)
    # pin: circle head + triangle tail
    cx, cy, r = o + inner * 0.5, o + inner * 0.40, inner * 0.24
    d.polygon([(cx - r * 0.78, cy + r * 0.62), (cx + r * 0.78, cy + r * 0.62), (cx, cy + r * 2.05)], fill=PINK)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=PINK)
    d.ellipse([cx - r * 0.42, cy - r * 0.42, cx + r * 0.42, cy + r * 0.42], fill=WHITE)
    return im.resize((size, size), Image.LANCZOS)


draw(512, 0.06).save(os.path.join(out, "icon-512.png"))
draw(192, 0.06).save(os.path.join(out, "icon-192.png"))
draw(512, 0.16).save(os.path.join(out, "icon-maskable-512.png"))
draw(180, 0.08).save(os.path.join(out, "apple-touch-icon.png"))
draw(32, 0.02).save(os.path.join(out, "favicon-32.png"))
print("icons ok")
