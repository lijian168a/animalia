# -*- coding: utf-8 -*-
"""把新框架提升为根目录应用，并生成 deploy/ 部署目录。"""
import os
import re
import re
import shutil

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PREVIEW = os.path.join(ROOT, "预览")
STAGE = os.path.join(ROOT, "_promote_stage")
DEPLOY_NEW = os.path.join(ROOT, "_deploy_new")

MODULES = [
    "framework-shell.js", "i18n.js", "map-data.js", "map-native.js",
    "radar-data.js", "bite-data.js", "breed-data.js", "globe-native-v4.js",
    "faq-data.js", "quiz-data.js",
    "site-nav.js",
]

# 预览目录里的相对路径 -> 根目录相对路径
def fix_paths(text, marker):
    text = text.replace("../data/", "data/")
    text = text.replace("../assets/", "assets/")
    text = text.replace("../动物分类查询.html", "动物分类查询.html")
    text = text.replace("../../data/", "data/")
    text = text.replace("../../assets/", "assets/")
    # 图片/题目图片是拼接路径，不能只替换 ../assets/
    text = text.replace("'../'+esc(", "'+esc(")
    text = text.replace("(q.img.indexOf('assets/')===0?'../'+q.img:q.img)", "q.img")
    text = text.replace('src="../' + "'" + '+esc(', 'src="' + "'" + '+esc(')
    if marker == "index":
        text = text.replace("动物分类查询.html", "index.html")
    return text


def prepare_modules():
    os.makedirs(STAGE, exist_ok=True)
    for name in MODULES:
        src = os.path.join(PREVIEW, name)
        if not os.path.exists(src):
            continue
        t = open(src, encoding="utf-8").read()
        t = fix_paths(t, "root")
        # 旧版介绍页在根目录不存在，移除会指向自身的入口
        t = re.sub(r"var profile=L\.profile\?.*?;", "var profile='';", t)
        t = t.replace(
            "openLegacy('../动物分类查询.html?sp='+encodeURIComponent(L.cn||s.cn||cn)+'&embed=1')",
            "/* legacy fallback removed */"
        )
        open(os.path.join(STAGE, name), "w", encoding="utf-8").write(t)


def read_version():
    shell = open(os.path.join(PREVIEW, "framework-shell.js"), encoding="utf-8").read()
    app = re.search(r"var APP_VERSION = '([^']+)'", shell)
    build = re.search(r"var BUILD = '([^']+)'", shell)
    return (app.group(1) if app else "0.0.0", build.group(1) if build else "0")


APP_VERSION, BUILD = read_version()


def prepare_html(stage_dir, start_name):
    source = os.path.join(PREVIEW, "框架路由演示.html")
    t = open(source, encoding="utf-8").read()
    # 版本号唯一来源：shell 的 BUILD，强制覆盖所有 ?v=
    t = re.sub(r"\?v=[^\"'<> ]+", "?v=" + BUILD, t)
    # 源文件也同步，避免下次构建又带回旧版本号
    open(source, "w", encoding="utf-8").write(t)
    t = fix_paths(t, "index" if start_name == "index.html" else "root")
    # 语言脚本由模块处理；入口文件名按目标调整
    if start_name == "index.html":
        t = t.replace("动物分类查询.html", "index.html")
    open(os.path.join(stage_dir, start_name), "w", encoding="utf-8").write(t)


def prepare_manifest(stage_dir, start):
    t = open(os.path.join(PREVIEW, "manifest.webmanifest"), encoding="utf-8").read()
    t = t.replace("./框架路由演示.html", "./" + start)
    t = re.sub(r'"version"\s*:\s*"[^"]*"', '"version": "' + APP_VERSION + '"', t)
    open(os.path.join(stage_dir, "manifest.webmanifest"), "w", encoding="utf-8").write(t)


def prepare_sw(stage_dir, start):
    t = open(os.path.join(PREVIEW, "sw.js"), encoding="utf-8").read()
    t = t.replace("./框架路由演示.html", "./" + start)
    t = t.replace("../data/", "./data/")
    t = re.sub(r"const CACHE = '[^']*';", "const CACHE = 'animalia-carnivora-" + BUILD + "';", t)
    open(os.path.join(stage_dir, "sw.js"), "w", encoding="utf-8").write(t)


def copy_data(dst):
    for rel in ["data/mammals/merged", "data/search"]:
        s = os.path.join(ROOT, rel)
        d = os.path.join(dst, rel)
        if os.path.exists(d):
            shutil.rmtree(d)
        shutil.copytree(s, d)
    for rel in ["data/country_names.js", "data/chinese_taxa.js"]:
        s = os.path.join(ROOT, rel)
        d = os.path.join(dst, rel)
        os.makedirs(os.path.dirname(d), exist_ok=True)
        shutil.copy2(s, d)


def copy_icons(dst):
    for name in ["icon-192.png", "icon-512.png", "icon-192-maskable.png", "icon-maskable-512.png",
                 "icon-animalia-192.png", "icon-animalia-512.png", "icon-animalia-192-maskable.png",
                 "icon-animalia-512-maskable.png", "favicon-32.png", "favicon-16.png", "favicon.ico",
                 "favicon-animalia.ico", "favicon-animalia-32.png", "favicon-animalia-16.png",
                 "apple-touch-icon.png", "apple-touch-icon-animalia.png"]:
        s = os.path.join(ROOT, name)
        if os.path.exists(s):
            target = os.path.join(dst, name)
            if os.path.abspath(s) != os.path.abspath(target):
                shutil.copy2(s, target)


def main():
    # 1) 根目录模块
    prepare_modules()

    # 2) 根目录入口和配套文件
    for name in ["manifest.webmanifest", "sw.js", "i18n.js"]:
        pass
    prepare_html(ROOT, "动物分类查询.html")
    prepare_manifest(ROOT, "动物分类查询.html")
    prepare_sw(ROOT, "动物分类查询.html")
    copy_icons(ROOT)
    for name in MODULES:
        s = os.path.join(STAGE, name)
        if os.path.exists(s):
            shutil.copy2(s, os.path.join(ROOT, name))

    # 3) deploy 目录：复用旧部署的图片/地球资源，替换入口和数据
    if os.path.exists(DEPLOY_NEW):
        shutil.rmtree(DEPLOY_NEW)
    os.makedirs(DEPLOY_NEW)
    old_assets = os.path.join(ROOT, "deploy", "assets")
    if os.path.exists(old_assets):
        shutil.copytree(old_assets, os.path.join(DEPLOY_NEW, "assets"))
    # 新下载的图片必须并入部署包；旧逻辑会漏掉新增 assets/img 文件
    src_img = os.path.join(ROOT, "assets", "img")
    dst_img = os.path.join(DEPLOY_NEW, "assets", "img")
    if os.path.isdir(src_img):
        # 以根 assets/img 为准重建，避免已下线的图片继续留在部署包并被直链访问。
        if os.path.isdir(dst_img):
            shutil.rmtree(dst_img)
        shutil.copytree(src_img, dst_img)
    src_audio = os.path.join(ROOT, "assets", "audio")
    if os.path.isdir(src_audio):
        shutil.copytree(src_audio, os.path.join(DEPLOY_NEW, "assets", "audio"), dirs_exist_ok=True)
    # 3D 地球脚本与地区数据必须随部署包发布，否则会被 Pages 回退成 HTML
    src_globe = os.path.join(ROOT, "assets", "globe")
    dst_globe = os.path.join(DEPLOY_NEW, "assets", "globe")
    if os.path.isdir(src_globe):
        os.makedirs(dst_globe, exist_ok=True)
        for name in ["globe.gl.min.js", "countries.js", "region-index.js", "admin1.js"]:
            src = os.path.join(src_globe, name)
            if os.path.isfile(src):
                shutil.copy2(src, os.path.join(dst_globe, name))
        src_prov = os.path.join(src_globe, "provinces")
        if os.path.isdir(src_prov):
            shutil.copytree(src_prov, os.path.join(dst_globe, "provinces"), dirs_exist_ok=True)
    # 移除旧应用脚本/旧入口
    for f in ["app-1.js", "app-2.js", "app-4.js", "images.json"]:
        p = os.path.join(DEPLOY_NEW, "assets", f)
        if os.path.exists(p):
            os.remove(p)
    for name in MODULES:
        s = os.path.join(STAGE, name)
        if os.path.exists(s):
            shutil.copy2(s, os.path.join(DEPLOY_NEW, name))
    prepare_html(DEPLOY_NEW, "index.html")
    prepare_manifest(DEPLOY_NEW, "index.html")
    prepare_sw(DEPLOY_NEW, "index.html")
    copy_icons(DEPLOY_NEW)
    copy_data(DEPLOY_NEW)
    # 静态 SEO 页 + sitemap
    src_seo = os.path.join(ROOT, "seo")
    if os.path.isdir(src_seo):
        shutil.copytree(src_seo, os.path.join(DEPLOY_NEW, "seo"), dirs_exist_ok=True)
    # 项目介绍 / 擂台已下线归档（2026-12-15），不再复制进部署包；
    # 旧地址由 _redirects 指向 /archive/arena，源码仅保留在仓库与本地归档。
    src_archive = os.path.join(ROOT, "archive")
    if os.path.isdir(src_archive):
        shutil.copytree(src_archive, os.path.join(DEPLOY_NEW, "archive"), dirs_exist_ok=True)
    src_gallery = os.path.join(ROOT, "gallery")
    if os.path.isdir(src_gallery):
        shutil.copytree(src_gallery, os.path.join(DEPLOY_NEW, "gallery"), dirs_exist_ok=True)
    src_story = os.path.join(ROOT, "story")
    if os.path.isdir(src_story):
        shutil.copytree(src_story, os.path.join(DEPLOY_NEW, "story"), dirs_exist_ok=True)
    # Cloudflare Pages edge redirects (old story mode)
    src_redirects = os.path.join(ROOT, "_redirects")
    if os.path.isfile(src_redirects):
        shutil.copy2(src_redirects, os.path.join(DEPLOY_NEW, "_redirects"))
    src_headers = os.path.join(ROOT, "_headers")
    if os.path.isfile(src_headers):
        shutil.copy2(src_headers, os.path.join(DEPLOY_NEW, "_headers"))
    for _sitemap in ("sitemap.xml", "sitemap.txt"):
        src_sitemap = os.path.join(ROOT, _sitemap)
        if os.path.isfile(src_sitemap):
            shutil.copy2(src_sitemap, os.path.join(DEPLOY_NEW, _sitemap))
    # Google/Bing 站点验证文件
    for name in os.listdir(ROOT):
        if re.match(r'^(google|BingSiteAuth)[0-9A-Za-z_-]+\.html$', name):
            shutil.copy2(os.path.join(ROOT, name), os.path.join(DEPLOY_NEW, name))
    # IndexNow key 文件（32 位十六进制 .txt）
    for name in os.listdir(ROOT):
        if re.match(r'^[0-9a-f]{32}\.txt$', name):
            shutil.copy2(os.path.join(ROOT, name), os.path.join(DEPLOY_NEW, name))
    # 静态入口/说明
    open(os.path.join(DEPLOY_NEW, "robots.txt"), "w", encoding="utf-8").write(
        "User-agent: *\nAllow: /\nSitemap: https://carnivora-zoo.pages.dev/sitemap.xml\n"
    )
    print("root app + deploy_new ready")


if __name__ == "__main__":
    main()
