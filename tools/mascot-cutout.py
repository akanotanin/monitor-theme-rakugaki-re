#!/usr/bin/env python3
"""把角色原图的纯色底抠掉，输出 preview-src/mascot.png（封面用）。

用法:
    python tools/mascot-cutout.py <原图> [输出=preview-src/mascot.png]

做法：从四周多点 flood fill 掉与底色相近且连通的区域（不会误伤白衬衫等
被深色描边包住的内部区域），再把 alpha 收 1px + 轻微羽化，去掉奶油色边缘。
依赖：Pillow、numpy。
"""
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

src = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else "preview-src/mascot.png"

im = Image.open(src).convert("RGBA")
w, h = im.size
im = im.crop((5, 5, w - 5, h - 5))          # 去掉原图最外圈 1–2px 的暗边
w, h = im.size
fill = (255, 0, 255, 255)
seeds = [(20, 20), (w - 20, 20), (20, h - 20), (w - 20, h - 20),
         (w // 2, 8), (8, h // 2), (w - 8, h // 2), (w // 2, h - 8)]
for seed in seeds:
    ImageDraw.floodfill(im, seed, fill, thresh=30)

arr = np.array(im)
bg = (arr[:, :, 0] == 255) & (arr[:, :, 1] == 0) & (arr[:, :, 2] == 255)
alpha = np.where(bg, 0, 255).astype(np.uint8)
a = Image.fromarray(alpha).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.55))
arr[:, :, 3] = np.array(a)
arr[bg] = [255, 255, 255, 0]

res = Image.fromarray(arr, "RGBA")
res = res.crop(res.getbbox())
res.save(out)
print(f"{out}  {res.size[0]}x{res.size[1]}")
