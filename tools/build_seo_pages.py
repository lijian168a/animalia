# -*- coding: utf-8 -*-
"""生成可被搜索引擎直接读取的静态分类页：目 / 科 / 种 + sitemap。"""
import html
import json
import os
import re
from datetime import date

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MERGED = os.path.join(ROOT, "data", "mammals", "merged")
OUT = os.path.join(ROOT, "seo")
BASE = "https://carnivora-zoo.pages.dev"
TODAY = date.today().isoformat()

ORDER_CN = {
    "Rodentia": "啮齿目", "Chiroptera": "翼手目", "Eulipotyphla": "真盲缺目",
    "Primates": "灵长目", "Artiodactyla": "偶蹄目", "Carnivora": "食肉目",
    "Diprotodontia": "双门齿目", "Didelphimorphia": "负鼠目", "Lagomorpha": "兔形目",
    "Dasyuromorphia": "袋鼬目", "Afrosoricida": "非洲鼩目", "Peramelemorphia": "袋狸目",
    "Cingulata": "有甲目", "Scandentia": "树鼩目", "Macroscelidea": "象鼩目",
    "Perissodactyla": "奇蹄目", "Pilosa": "披毛目", "Pholidota": "鳞甲目",
    "Paucituberculata": "鼩负鼠目", "Hyracoidea": "蹄兔目", "Monotremata": "单孔目",
    "Sirenia": "海牛目", "Proboscidea": "长鼻目", "Microbiotheria": "微兽目",
    "Notoryctemorphia": "袋鼹目", "Dermoptera": "皮翼目", "Tubulidentata": "管齿目",
}


def esc(value):
    return html.escape(str(value or ""), quote=True)


def slug(value):
    return re.sub(r"[^a-z0-9]+", "-", str(value or "").lower()).strip("-")


def load_json(path, fallback):
    try:
        return json.load(open(path, encoding="utf-8"))
    except Exception:
        return fallback


def family_cn(name, tables):
    for table in tables:
        if name in table:
            return table[name]
    return name


def image_url(path):
    if not path:
        return ""
    path = str(path).replace("\\", "/")
    if path.startswith("assets/"):
        return "/" + path
    if path.startswith("../assets/"):
        return "/" + path[3:]
    return ""


def page(title, description, canonical, body, jsonld=None):
    ld = ""
    if jsonld:
        ld = '<script type="application/ld+json">' + json.dumps(jsonld, ensure_ascii=False).replace("</", "<\\/") + "</script>"
    return f"""<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(description)}">
<meta name="robots" content="index,follow">
<link rel="canonical" href="{esc(canonical)}">
<meta property="og:type" content="article">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(description)}">
<meta property="og:url" content="{esc(canonical)}">
<style>
:root{{--bg:#f6f2e7;--paper:#fff;--ink:#1c3326;--muted:#6d806f;--line:#dbe5da;--green:#2f6b47;--gold:#b38b45}}
*{{box-sizing:border-box}}body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.7 "Microsoft YaHei","PingFang SC",system-ui,sans-serif}}
a{{color:var(--green);text-decoration:none}}a:hover{{text-decoration:underline}}
.wrap{{max-width:880px;margin:0 auto;padding:24px 18px 48px}}
.top{{display:flex;justify-content:space-between;gap:12px;align-items:baseline;padding-bottom:14px;border-bottom:1px solid var(--line);margin-bottom:22px}}
.brand{{font-weight:800;font-size:18px;color:var(--ink)}}.home{{font-size:12px;color:var(--muted)}}
.crumb{{font-size:12px;color:var(--muted);margin-bottom:10px}}.crumb a{{color:var(--muted)}}
h1{{font-size:28px;line-height:1.3;margin:6px 0 4px}}.sci{{font-family:Georgia,serif;font-style:italic;color:var(--muted);font-size:16px}}
.lead{{color:#43594a;margin:12px 0 18px;max-width:70ch}}
.card{{background:var(--paper);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin:16px 0}}
.card h2{{font-size:15px;margin:0 0 8px;color:var(--green);letter-spacing:.02em}}
.hero{{display:grid;grid-template-columns:220px 1fr;gap:18px;align-items:start}}
.hero img{{width:100%;aspect-ratio:4/3;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#e9eee7}}
.credit{{font-size:10.5px;color:var(--muted);margin-top:5px}}
dl{{display:grid;grid-template-columns:84px 1fr;gap:5px 12px;margin:0}}dt{{color:var(--muted);font-size:12px}}dd{{margin:0;font-size:13px}}
.chips{{display:flex;flex-wrap:wrap;gap:6px}}.chips span{{font-size:11.5px;background:#eef3ec;border:1px solid var(--line);border-radius:999px;padding:2px 8px;color:#52675a}}
.list{{display:grid;gap:7px;margin:0;padding:0;list-style:none}}.list a{{display:flex;gap:8px;justify-content:space-between;padding:8px 10px;border-radius:8px;background:#f8faf6;border:1px solid #edf2ea;color:var(--ink)}}.list a:hover{{background:#eef5ed;text-decoration:none}}.list em{{font-family:Georgia,serif;color:var(--muted);font-style:italic;font-weight:400}}
.note{{font-size:12px;color:var(--muted)}}.footer{{margin-top:28px;padding-top:14px;border-top:1px solid var(--line);font-size:11.5px;color:var(--muted)}}
@media(max-width:620px){{.hero{{grid-template-columns:1fr}}.hero img{{max-height:260px}}h1{{font-size:23px}}}}
</style>
<script type='module' src='https://static.cloudflareinsights.com/beacon.min.js' data-cf-beacon='{{"token": "79df1e9c325a42a7a9c3cb8779eb93b5"}}'></script>
</head>
<body><div class="wrap">
<div class="top"><a class="brand" href="/">动物分类查询 · Animalia</a><a class="home" href="/seo/">分类索引</a></div>
{body}
<div class="footer">数据来源：MDD v2.5 分类骨架、GBIF 分布记录、PanTHERIA 体型数据。非商业学习项目，欢迎指正。</div>
</div></body></html>
"""


def main():
    manifest = load_json(os.path.join(MERGED, "manifest.json"), {})
    cn1 = load_json(os.path.join(ROOT, "data", "chinese_taxa.json"), {}).get("families", {})
    cn2 = load_json(os.path.join(ROOT, "data", "chinese_taxa_bwz.json"), {}).get("families", {})
    tables = [cn1, cn2]
    country_names = load_json(os.path.join(ROOT, 'data', 'country_names.json'), {})

    os.makedirs(os.path.join(OUT, "order"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "family"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "species"), exist_ok=True)

    urls = []
    order_cards = []
    total_species = 0
    total_families = 0
    total_pages = 0

    for order_meta in manifest.get("orders", []):
        oid = order_meta["id"]
        shard = load_json(os.path.join(MERGED, oid + ".json"), {})
        oname = shard.get("order") or order_meta.get("order") or oid
        ocn = ORDER_CN.get(oname, oname)
        family_rows = []
        order_species = []
        for fkey, fam in (shard.get("families") or {}).items():
            fname = fam.get("family") or fkey
            fcn = family_cn(fname, tables)
            fslug = slug(fname) or slug(fkey)
            species_rows = []
            for gkey, gen in (fam.get("genera") or {}).items():
                gname = gen.get("genus") or gkey
                for sp in gen.get("species") or []:
                    total_species += 1
                    legacy = sp.get("legacy") or {}
                    cn = legacy.get("cn") or sp.get("cn") or ""
                    sci = sp.get("sci") or ""
                    sid = sp.get("id") or slug(sci)
                    if cn:
                        species_rows.append((sid, cn, sci))
                        order_species.append((sid, cn, sci))
            total_families += 1
            family_rows.append((fslug, fname, fcn, len(species_rows)))
            # family page
            items = "\n".join(
                f'<li><a href="/seo/species/{esc(sid)}"><span>{esc(cn)}</span><em>{esc(sci)}</em></a></li>'
                for sid, cn, sci in sorted(species_rows, key=lambda x: x[1])
            )
            body = f'''<div class="crumb"><a href="/seo/">分类索引</a> › <a href="/seo/order/{esc(oid)}">{esc(ocn)}</a> › <b>{esc(fcn)}</b></div>
<h1>{esc(fcn)} <span class="sci">{esc(fname)}</span></h1>
<p class="lead">{esc(ocn)} {esc(oname)} 下的一个科，站内收录 {len(species_rows)} 个有中文名的种。</p>
<div class="card"><h2>站内物种</h2><ul class="list">{items or '<li class="note">暂无有中文名的物种记录。</li>'}</ul></div>
<p class="note"><a href="/">打开交互版动物分类查询 →</a></p>'''
            canonical = f"{BASE}/seo/family/{fslug}"
            title = f"{fcn} {fname} — 动物分类查询"
            desc = f"{fcn}（{fname}）是{ocn}下的一个科，站内收录 {len(species_rows)} 个有中文名的物种，可查看分类、学名和详情入口。"
            open(os.path.join(OUT, "family", fslug + ".html"), "w", encoding="utf-8").write(
                page(title, desc, canonical, body, {
                    "@context": "https://schema.org", "@type": "Taxon",
                    "name": fcn, "alternateName": fname, "url": canonical,
                    "isPartOf": {"@type": "Taxon", "name": ocn, "alternateName": oname},
                })
            )
            urls.append(canonical)
            total_pages += 1

        # order page
        fam_items = "\n".join(
            f'<li><a href="/seo/family/{esc(fs)}"><span>{esc(fcn)}</span><em>{esc(fname)} · {n} 种</em></a></li>'
            for fs, fname, fcn, n in sorted(family_rows, key=lambda x: x[1])
        )
        body = f'''<div class="crumb"><a href="/seo/">分类索引</a> › <b>{esc(ocn)}</b></div>
<h1>{esc(ocn)} <span class="sci">{esc(oname)}</span></h1>
<p class="lead">站内收录 {len(family_rows)} 个科、{len(order_species)} 个有中文名的种。点击科名查看物种列表。</p>
<div class="card"><h2>科</h2><ul class="list">{fam_items}</ul></div>
<p class="note"><a href="/">打开交互版动物分类查询 →</a></p>'''
        canonical = f"{BASE}/seo/order/{oid}"
        open(os.path.join(OUT, "order", oid + ".html"), "w", encoding="utf-8").write(
            page(f"{ocn} {oname} — 动物分类查询",
                 f"{ocn}（{oname}）分类页：站内收录 {len(family_rows)} 个科、{len(order_species)} 个有中文名的种。",
                 canonical, body, {
                     "@context": "https://schema.org", "@type": "Taxon",
                     "name": ocn, "alternateName": oname, "url": canonical,
                 })
        )
        urls.append(canonical)
        total_pages += 1
        order_cards.append((oid, ocn, oname, len(family_rows), len(order_species)))

    # species pages: only species with Chinese names
    for order_meta in manifest.get("orders", []):
        oid = order_meta["id"]
        shard = load_json(os.path.join(MERGED, oid + ".json"), {})
        oname = shard.get("order") or order_meta.get("order") or oid
        ocn = ORDER_CN.get(oname, oname)
        for fkey, fam in (shard.get("families") or {}).items():
            fname = fam.get("family") or fkey
            fcn = family_cn(fname, tables)
            fslug = slug(fname) or slug(fkey)
            for gkey, gen in (fam.get("genera") or {}).items():
                gname = gen.get("genus") or gkey
                for sp in gen.get("species") or []:
                    legacy = sp.get("legacy") or {}
                    cn = legacy.get("cn") or sp.get("cn") or ""
                    if not cn:
                        continue
                    sci = sp.get("sci") or ""
                    sid = sp.get("id") or slug(sci)
                    intro = legacy.get("intro") or {}
                    facts = []
                    if sp.get("authority"):
                        facts.append(("命名", sp["authority"]))
                    if legacy.get("size"):
                        facts.append(("体型", " · ".join(x for x in [legacy["size"].get("len"), legacy["size"].get("wt")] if x)))
                    if legacy.get("maxw"):
                        facts.append(("记录最大", legacy["maxw"]))
                    if intro.get("hab"):
                        facts.append(("栖息地", intro["hab"]))
                    if intro.get("prey"):
                        facts.append(("食性", intro["prey"]))
                    if intro.get("life"):
                        facts.append(("习性", intro["life"]))
                    country = legacy.get("countries") or []
                    province = legacy.get("provinces") or []
                    fact_html = "".join(f"<dt>{esc(k)}</dt><dd>{esc(v)}</dd>" for k, v in facts)
                    chips = ""
                    if country or province:
                        dist_items = province or [((country_names.get(x) or {}).get('zh') or x) for x in country]
                        chips = '<div class="card"><h2>分布</h2><div class="chips">' + "".join(
                            f"<span>{esc(x)}</span>" for x in dist_items[:30]
                        ) + "</div></div>"
                    image = image_url(legacy.get("image"))
                    credit = legacy.get("image_credit") or {}
                    hero = ""
                    if image:
                        credit_text = ""
                        if credit.get("author") or credit.get("license"):
                            credit_text = f'<div class="credit">图：{esc(credit.get("author") or "未署名")} · {esc(credit.get("license") or "")}</div>'
                        hero = f'<div class="hero"><div><img src="{esc(image)}" alt="{esc(cn)}" loading="lazy">{credit_text}</div>'
                    else:
                        hero = '<div class="hero"><div></div>'
                    subs = sp.get("subspecies") or []
                    subs_html = ""
                    if subs:
                        subs_html = '<div class="card"><h2>亚种</h2><div class="chips">' + "".join(
                            f"<span>{esc((x.get('legacy') or {}).get('cn') or x.get('cn') or x.get('sci') or '')}</span>"
                            for x in subs[:30]
                        ) + "</div></div>"
                    body = f'''<div class="crumb"><a href="/seo/">分类索引</a> › <a href="/seo/order/{esc(oid)}">{esc(ocn)}</a> › <a href="/seo/family/{esc(fslug)}">{esc(fcn)}</a> › <b>{esc(cn)}</b></div>
{hero}<div><h1>{esc(cn)} <span class="sci">{esc(sci)}</span></h1>
<p class="lead">{esc(intro.get("hab") or f"{cn}（{sci}）是{ocn}{fcn}下的一个种。")}</p></div></div>
<div class="card"><h2>分类与资料</h2><dl><dt>学名</dt><dd>{esc(sci)}</dd><dt>目</dt><dd><a href="/seo/order/{esc(oid)}">{esc(ocn)}</a> · {esc(oname)}</dd><dt>科</dt><dd><a href="/seo/family/{esc(fslug)}">{esc(fcn)}</a> · {esc(fname)}</dd><dt>属</dt><dd>{esc(gname)}</dd>{fact_html}</dl></div>
{chips}{subs_html}
<p class="note"><a href="/">打开交互版动物分类查询 →</a></p>'''
                    canonical = f"{BASE}/seo/species/{sid}"
                    desc = (intro.get("hab") or f"{cn}（{sci}）是{ocn}{fcn}下的一个种。")[:150]
                    open(os.path.join(OUT, "species", sid + ".html"), "w", encoding="utf-8").write(
                        page(f"{cn}（{sci}）— 动物分类查询", desc, canonical, body, {
                            "@context": "https://schema.org", "@type": "Taxon",
                            "name": cn, "alternateName": sci, "scientificName": sci, "url": canonical,
                            "isPartOf": {"@type": "Taxon", "name": fcn, "alternateName": fname},
                        })
                    )
                    urls.append(canonical)
                    total_pages += 1

    # index
    cards = "\n".join(
        f'<li><a href="/seo/order/{esc(oid)}"><span>{esc(ocn)}</span><em>{esc(oname)} · {nf} 科 · {ns} 种</em></a></li>'
        for oid, ocn, oname, nf, ns in order_cards
    )
    body = f'''<h1>动物分类索引</h1>
<p class="lead">按目、科、种整理的静态分类页。每页包含学名、分类、资料和交互版入口；中文名只使用站内已收录的可靠名称。</p>
<div class="card"><h2>目</h2><ul class="list">{cards}</ul></div>
<p class="note">共 {len(order_cards)} 目 · {total_families} 科 · {total_species} 种 · {total_pages} 个静态页。</p>
<p class="note"><a href="/">打开交互版动物分类查询 →</a></p>'''
    open(os.path.join(OUT, "index.html"), "w", encoding="utf-8").write(
        page("动物分类索引 — 动物分类查询",
             "按目、科、种整理的哺乳动物静态分类索引，包含学名、中文名、分类与交互版入口。",
             f"{BASE}/seo/", body, {
                 "@context": "https://schema.org", "@type": "CollectionPage",
                 "name": "动物分类索引", "url": f"{BASE}/seo/",
             })
    )
    urls.append(f"{BASE}/seo/")
    if os.path.exists(os.path.join(ROOT, "case", "animalia.html")):
        urls.append(f"{BASE}/case/animalia")
    if os.path.exists(os.path.join(ROOT, "gallery", "index.html")):
        urls.append(f"{BASE}/gallery/")
    urls.insert(0, f"{BASE}/")

    # sitemap
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url in urls:
        xml.append(f"<url><loc>{html.escape(url)}</loc><lastmod>{TODAY}</lastmod></url>")
    xml.append("</urlset>")
    open(os.path.join(ROOT, "sitemap.xml"), "w", encoding="utf-8").write("\n".join(xml))
    open(os.path.join(ROOT, "sitemap.txt"), "w", encoding="utf-8").write("\n".join(urls) + "\n")
    print("pages", total_pages, "orders", len(order_cards), "families", total_families, "species", total_species)


if __name__ == "__main__":
    main()
