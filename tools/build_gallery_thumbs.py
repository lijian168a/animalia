# -*- coding: utf-8 -*-
"""为图库生成缩略图；完整原图保留在原路径，点击大图/复制/下载仍使用原图。"""
import json
import os
import sys

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
os.chdir(ROOT)

with open("gallery/gallery-data.js", encoding="utf-8") as f:
    raw = f.read()
data = json.loads(raw[raw.index("{"):raw.rindex("}") + 1])

out_dir = os.path.join("gallery", "thumbs")
os.makedirs(out_dir, exist_ok=True)
keep = set()
done = 0
failed = []
for it in data.get("items", []):
    dst = it.get("thumb")
    src = it.get("src")
    if not dst or not src:
        continue
    keep.add(os.path.basename(dst))
    if os.path.exists(dst) and os.path.getmtime(dst) >= os.path.getmtime(src):
        done += 1
        continue
    try:
        im = Image.open(src).convert("RGB")
        im.thumbnail((420, 340), Image.LANCZOS)
        im.save(dst, "WEBP", quality=72, method=6)
        done += 1
    except Exception as e:
        failed.append(f"{src}: {e}")

# 清理不再被引用的缩略图
removed = 0
for fn in os.listdir(out_dir):
    if fn.endswith(".webp") and fn not in keep:
        try:
            os.remove(os.path.join(out_dir, fn))
            removed += 1
        except OSError:
            pass

print(f"gallery thumbs: {done} ready, {removed} removed, {len(failed)} failed")
if failed:
    print("\n".join(failed[:10]))
    sys.exit(1)
