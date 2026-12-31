#!/usr/bin/env python3
import os
from PIL import Image, ImageDraw

RES_DIR = "/workspace/qingdan-android/android/res"
SIZES = {
    "mipmap-mdpi": 48,
    "mipmap-hdpi": 72,
    "mipmap-xhdpi": 96,
    "mipmap-xxhdpi": 144,
    "mipmap-xxxhdpi": 192,
}

def render_icon(size: int) -> Image.Image:
    s = size * 4
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # Outer bright blue rounded squircle (#2B7FFF)
    pad = int(s * 0.05)
    radius = int(s * 0.23)
    draw.rounded_rectangle(
        [pad, pad, s - pad, s - pad],
        radius=radius,
        fill=(43, 127, 255, 255),
    )

    # Crisp pure-white inner sheet
    ipad = int(s * 0.20)
    iradius = int(s * 0.14)
    draw.rounded_rectangle(
        [ipad, ipad, s - ipad, s - ipad],
        radius=iradius,
        fill=(255, 255, 255, 255),
    )

    # Minimalist geometric checkmark in bright blue (#2B7FFF)
    stroke = max(4, int(s * 0.082))
    p1 = (int(s * 0.34), int(s * 0.52))
    p2 = (int(s * 0.46), int(s * 0.64))
    p3 = (int(s * 0.68), int(s * 0.39))
    draw.line([p1, p2, p3], fill=(43, 127, 255, 255), width=stroke, joint="curve")
    r = stroke // 2
    for px, py in (p1, p2, p3):
        draw.ellipse([px - r, py - r, px + r, py + r], fill=(43, 127, 255, 255))

    return img.resize((size, size), Image.Resampling.LANCZOS)

for folder, px in SIZES.items():
    out_dir = os.path.join(RES_DIR, folder)
    os.makedirs(out_dir, exist_ok=True)
    out_path = os.path.join(out_dir, "ic_launcher.png")
    render_icon(px).save(out_path, "PNG", optimize=True)
    print(f"Generated {out_path} ({px}x{px})")
