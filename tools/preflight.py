# -*- coding: utf-8 -*-
"""发布前校验：版本、计数、搜索索引、重复学名、旧算法残留。"""
import json
import os
import re
import sys
import glob

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MERGED = os.path.join(ROOT, "data", "mammals", "merged")
DEPLOY = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(ROOT, "deploy")
ROOT_HTML = os.path.join(ROOT, "动物分类查询.html")
SHELL = os.path.join(ROOT, "预览", "framework-shell.js")

errors = []
warnings = []


def read(path):
    try:
        return open(path, encoding="utf-8").read()
    except Exception as e:
        errors.append("读不到 " + os.path.relpath(path, ROOT) + ": " + str(e))
        return ""


def norm(s):
    return re.sub(r"\s+", " ", str(s or "").replace("_", " ")).strip().lower()


def main():
    shell = read(SHELL)
    vm = re.search(r"var APP_VERSION\s*=\s*'([^']+)'", shell)
    bm = re.search(r"var BUILD\s*=\s*'([^']+)'", shell)
    if not vm or not bm:
        errors.append("framework-shell.js 找不到 APP_VERSION / BUILD")
        version, build = "", ""
    else:
        version, build = vm.group(1), bm.group(1)

    for label, path in [("预览 HTML", os.path.join(ROOT, "预览", "框架路由演示.html")),
                        ("根页面", ROOT_HTML), ("deploy 页面", os.path.join(DEPLOY, "index.html"))]:
        text = read(path)
        refs = set(re.findall(r"\?v=([0-9A-Za-z_.-]+)", text))
        if refs and refs != {build}:
            errors.append("%s 的 ?v= 不是 %s：%s" % (label, build, sorted(refs)))

    for label, path in [("根 sw.js", os.path.join(ROOT, "sw.js")),
                        ("deploy sw.js", os.path.join(DEPLOY, "sw.js"))]:
        text = read(path)
        if "已停用离线缓存" not in text:
            errors.append("%s 应为已停用的自毁清理脚本" % label)

    manifest_text = read(os.path.join(DEPLOY, "manifest.webmanifest"))
    if '"version": "%s"' % version not in manifest_text:
        errors.append("deploy manifest.webmanifest 版本不是 " + version)

    # 品牌资产：页头标记、横版 Logo、分享图、favicon 与 PWA 图标必须齐全。
    brand_files = [
        "assets/img/logo-mark.svg", "assets/img/logo-icon.svg",
        "assets/img/logo-horizontal-light.svg", "assets/img/logo-horizontal-dark.svg",
        "assets/img/og-animalia.png",
        "favicon-animalia.ico", "favicon-animalia-32.png", "favicon-animalia-16.png",
        "icon-animalia-192.png", "icon-animalia-512.png",
        "icon-animalia-192-maskable.png", "icon-animalia-512-maskable.png",
        "apple-touch-icon-animalia.png",
    ]
    for rel in brand_files:
        p = os.path.join(DEPLOY, rel)
        if not os.path.isfile(p) or os.path.getsize(p) == 0:
            errors.append("缺少品牌资产: " + rel)
    try:
        manifest_obj = json.loads(manifest_text)
        for icon in manifest_obj.get("icons", []):
            src = icon.get("src", "").lstrip("./")
            if src and not os.path.isfile(os.path.join(DEPLOY, src)):
                errors.append("manifest 图标不存在: " + src)
    except Exception as exc:
        errors.append("manifest.webmanifest 解析失败: %s" % exc)
    home_html = read(os.path.join(DEPLOY, "index.html"))
    if "favicon-animalia.ico" not in home_html:
        errors.append("首页 favicon 未指向 favicon-animalia.ico")
    if "og-animalia.png" not in home_html:
        errors.append("首页缺少 og-animalia.png 分享图")

    merged = json.load(open(os.path.join(MERGED, "manifest.json"), encoding="utf-8"))
    tot = {"orders": 0, "families": 0, "genera": 0, "species": 0, "subspecies": 0}
    ids, scinames = set(), set()
    for item in merged.get("orders", []):
        path = os.path.join(MERGED, item["id"] + ".json")
        shard = json.load(open(path, encoding="utf-8"))
        s = ss = g = 0
        for fam in shard.get("families", {}).values():
            g += len(fam.get("genera", {}))
            for gen in fam.get("genera", {}).values():
                for sp in gen.get("species", []):
                    s += 1
                    if sp.get("id"):
                        if sp["id"] in ids:
                            errors.append("重复 id: " + sp["id"])
                        ids.add(sp["id"])
                    sci = norm(sp.get("sci"))
                    if sci:
                        if sci in scinames:
                            errors.append("重复学名: " + sp.get("sci"))
                        scinames.add(sci)
                    for sub in sp.get("subspecies") or []:
                        ss += 1
                        if sub.get("id"):
                            if sub["id"] in ids:
                                errors.append("重复 id: " + sub["id"])
                            ids.add(sub["id"])
                        ssci = norm(sub.get("sci"))
                        if ssci:
                            if ssci in scinames:
                                errors.append("重复学名: " + sub.get("sci"))
                            scinames.add(ssci)
        if item.get("species") != s:
            errors.append("%s 种数 manifest=%s 实际=%s" % (item["id"], item.get("species"), s))
        if item.get("subspecies") != ss:
            errors.append("%s 亚种数 manifest=%s 实际=%s" % (item["id"], item.get("subspecies"), ss))
        if item.get("genera") != g:
            errors.append("%s 属数 manifest=%s 实际=%s" % (item["id"], item.get("genera"), g))
        tot["orders"] += 1
        tot["families"] += len(shard.get("families", {}))
        tot["genera"] += g
        tot["species"] += s
        tot["subspecies"] += ss
    if len(merged.get("orders", [])) != tot["orders"]:
        errors.append("总目数 manifest=%s 实际=%s" % (len(merged.get("orders", [])), tot["orders"]))
    for key in ("families", "genera", "species", "subspecies"):
        # merged manifest 目前只逐目存计数，不存顶层 families/genera
        if key in merged and merged.get(key) != tot[key]:
            errors.append("总计数 %s manifest=%s 实际=%s" % (key, merged.get(key), tot[key]))

    search_manifest = json.load(open(os.path.join(ROOT, "data", "search", "manifest.json"), encoding="utf-8"))
    for key in ("species", "subspecies", "genera", "families"):
        if search_manifest.get(key) != tot[key]:
            errors.append("搜索 %s 计数=%s 实际=%s" % (key, search_manifest.get(key), tot[key]))
    for f in ["search-index.js", "shards-manifest.json", "manifest.json"]:
        if not os.path.exists(os.path.join(DEPLOY, "data", "search", f)):
            errors.append("deploy 搜索文件缺失: " + f)

    dep_shell = read(os.path.join(DEPLOY, "framework-shell.js"))
    if "BITE_BFQ" in dep_shell or "咬力商" in dep_shell:
        errors.append("deploy 里仍有旧 BFQ/咬力商残留")
    for f in ["index.html", "framework-shell.js", "site-nav.js", "bite-data.js", "manifest.webmanifest",
              "data/mammals/merged/manifest.js"]:
        if not os.path.exists(os.path.join(DEPLOY, f)):
            errors.append("deploy 文件缺失: " + f)

    # 首页只认 __MAMMAL_MANIFEST；批量改 merged 数据时很容易误写成 __MAMMAL_ORDER_manifest。
    merged_manifest_js = read(os.path.join(DEPLOY, "data", "mammals", "merged", "manifest.js"))
    if "window.__MAMMAL_MANIFEST=" not in merged_manifest_js:
        errors.append("manifest.js 缺少 window.__MAMMAL_MANIFEST（首页会卡在加载）")
    if "window.__MAMMAL_ORDER_manifest=" in merged_manifest_js:
        errors.append("manifest.js 误用了 __MAMMAL_ORDER_manifest（应为 __MAMMAL_MANIFEST）")
    for item in merged.get("orders", []):
        shard_js = read(os.path.join(DEPLOY, "data", "mammals", "merged", item["id"] + ".js"))
        if not shard_js.startswith("window.__MAMMAL_ORDER_" + item["id"] + "="):
            errors.append("目分片全局名不对: " + item["id"] + ".js")

    # 图库：数据、缩略图、原图必须一一对应，避免上线后出现空图/坏图。
    for f in ["index.html", "gallery-data.js", "gallery.js", "gallery.css"]:
        if not os.path.exists(os.path.join(DEPLOY, "gallery", f)):
            errors.append("deploy 图库文件缺失: gallery/" + f)
    gallery_data_text = read(os.path.join(DEPLOY, "gallery", "gallery-data.js"))
    gallery_data = None
    gitems = []
    try:
        gstart, gend = gallery_data_text.index("{"), gallery_data_text.rindex("}")
        gallery_data = json.loads(gallery_data_text[gstart:gend + 1])
        gitems = gallery_data.get("items", [])
        if not gitems:
            errors.append("图库数据为空")
        gids = set()
        for it in gitems:
            gid = it.get("id", "")
            if not gid or gid in gids:
                errors.append("图库 id 缺失或重复: " + str(gid))
            gids.add(gid)
            for key in ("src", "thumb"):
                rel = it.get(key)
                if not rel or not os.path.exists(os.path.join(DEPLOY, rel)):
                    errors.append("图库文件缺失: %s (%s)" % (rel, gid))
    except Exception as e:
        errors.append("图库数据解析失败: " + str(e))

    # 部署包里的图片必须与当前根 assets/img 完全一致，已下线的图不能借旧 deploy 继续在线。
    root_img = os.path.join(ROOT, "assets", "img")
    dep_img = os.path.join(DEPLOY, "assets", "img")
    root_img_files = {os.path.basename(p) for p in glob.glob(os.path.join(root_img, "*")) if os.path.isfile(p)}
    dep_img_files = {os.path.basename(p) for p in glob.glob(os.path.join(dep_img, "*")) if os.path.isfile(p)}
    extra_img = sorted(dep_img_files - root_img_files)
    if extra_img:
        errors.append("deploy/assets/img 残留 %d 个根目录已删除文件: %s" % (len(extra_img), extra_img[:5]))
    missing_img = sorted(root_img_files - dep_img_files)
    if missing_img:
        errors.append("deploy/assets/img 缺少 %d 个根目录文件: %s" % (len(missing_img), missing_img[:5]))

    if not os.path.isfile(os.path.join(DEPLOY, "_headers")):
        errors.append("deploy 缺少 _headers")

    # 图库署名/许可/图注质量校验：本轮修掉的畸形许可、丢失图注、水印图不能回来。
    allowed_license = re.compile(
        r"^(CC BY(?:-SA|-NC|-NC-SA)?(?: \d+(?:\.\d+)?)?|CC0(?: 1\.0)?|Public Domain|"
        r"版权归原作者所有|许可未记录|用户提供|站内页面)$"
    )
    bad_license = []
    watermark_items = []
    rights_items = []
    missing_license = []
    for it in gitems:
        c = it.get("credit") or {}
        lic = c.get("license", "")
        if lic and not allowed_license.match(lic):
            bad_license.append((it.get("name"), lic))
        if re.search(r"CC BY.*\d{3,}", lic):
            bad_license.append((it.get("name"), lic))
        if "水印" in (c.get("note") or ""):
            watermark_items.append(it.get("name"))
        if lic == "版权归原作者所有":
            rights_items.append(it.get("name"))
        if lic == "许可未记录":
            missing_license.append(it.get("name"))
    if bad_license:
        errors.append("图库存在畸形许可: %s" % bad_license[:5])
    if watermark_items:
        errors.append("图库仍有水印图: %s" % watermark_items[:5])
    if missing_license:
        warnings.append("图库许可未记录 %d 张" % len(missing_license))
    if rights_items:
        warnings.append("图库版权归原作者所有 %d 张，需替换或确认授权" % len(rights_items))

    # 发布包内所有 10.9.x 脚本版本引用必须与当前 BUILD 一致。
    for html_path in glob.glob(os.path.join(DEPLOY, "**", "*.html"), recursive=True):
        text = read(html_path)
        for ref in set(re.findall(r"\?v=(10\.9\.[0-9A-Za-z_.-]+)", text)):
            if ref not in (build, version):
                errors.append("%s 的 ?v=%s 不是 %s/%s" % (os.path.relpath(html_path, DEPLOY), ref, build, version))

    print("版本: v%s / %s" % (version, build))
    print("数据: %s 种 / %s 亚种 / %s 属 / %s 科" % (tot["species"], tot["subspecies"], tot["genera"], tot["families"]))
    if warnings:
        for w in warnings:
            print("WARN:", w)
    if errors:
        print("FAIL:")
        for e in errors:
            print(" -", e)
        return 1
    print("PASS: 发布前校验通过")
    return 0


if __name__ == "__main__":
    sys.exit(main())
