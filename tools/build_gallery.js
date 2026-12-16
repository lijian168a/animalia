/* 生成站内图库数据：分类查询（物种/亚种/犬猫品种）+ 动物擂台（卡图/头像/NPC/Boss/场景）+ 站点展示图。
 * 运行：node tools/build_gallery.js
 * 输出：gallery/gallery-data.js
 */
"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT = path.resolve(__dirname, "..");
const OUT = path.join(ROOT, "gallery", "gallery-data.js");
const ATTRIB_CANDIDATES = [
  path.join(ROOT, "assets", "source", "署名.txt"),
  path.join(process.env.USERPROFILE || "", "Desktop", "图片素材", "署名.txt")
];

const ORDER_CN = {
  Rodentia: "啮齿目", Chiroptera: "翼手目", Eulipotyphla: "真盲缺目", Primates: "灵长目",
  Artiodactyla: "偶蹄目", Carnivora: "食肉目", Diprotodontia: "双门齿目", Didelphimorphia: "负鼠目",
  Lagomorpha: "兔形目", Dasyuromorphia: "袋鼬目", Afrosoricida: "非洲鼩目", Peramelemorphia: "袋狸目",
  Cingulata: "有甲目", Scandentia: "树鼩目", Macroscelidea: "象鼩目", Perissodactyla: "奇蹄目",
  Pilosa: "披毛目", Pholidota: "鳞甲目", Paucituberculata: "鼩负鼠目", Hyracoidea: "蹄兔目",
  Monotremata: "单孔目", Sirenia: "海牛目", Proboscidea: "长鼻目", Microbiotheria: "微兽目",
  Notoryctemorphia: "袋鼹目", Dermoptera: "皮翼目", Tubulidentata: "管齿目"
};

function readJson(rel) {
  return JSON.parse(fs.readFileSync(path.join(ROOT, rel), "utf8"));
}

function evalWindow(rel, name) {
  const ctx = { window: {}, document: {} };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, rel), "utf8"), ctx);
  return ctx.window[name];
}

function cleanAuthor(value) {
  let s = String(value || "").trim();
  s = s.replace(/^\(c\)\s*/i, "");
  s = s.replace(/,\s*some rights reserved.*$/i, "");
  s = s.replace(/^no rights reserved.*$/i, "");
  s = s.replace(/^copyright\s*/i, "");
  s = s.replace(/[\s,;，；]+$/, "").trim();
  return s;
}

function normLicense(value) {
  let s = String(value || "").trim();
  if (!s) return "";
  if (/^用户提供$/i.test(s)) return s;
  if (/^(pd|public\s*domain)$/i.test(s)) return "Public Domain";
  if (/^cc0(?:\s*1\.0)?$/i.test(s)) return /1\.0/.test(s) ? "CC0 1.0" : "CC0";
  const m = s.match(/CC[-\s]?BY(?:[-\s]?(?:NC[-\s]?SA|NC|SA))?/i);
  if (!m) return "";
  let base = m[0].toUpperCase().replace(/^CC[-\s]?BY/i, "CC BY").replace(/[-\s]+/g, " ").trim();
  let rest = base.replace(/^CC BY\s*/, "");
  let lic = "CC BY" + (rest ? "-" + rest.replace(/\s+/g, "-") : "");
  const v = s.match(/\b(\d+(?:\.\d+)*)\b/);
  if (v && !/^\d{4}$/.test(v[1])) lic += " " + v[1];
  return lic;
}

function sourceLabel(url) {
  if (!url) return "素材署名";
  if (/inaturalist/i.test(url)) return "iNaturalist";
  if (/wikimedia|wikipedia/i.test(url)) return "Wikimedia Commons";
  if (/gbif/i.test(url)) return "GBIF";
  if (/si\.edu/i.test(url)) return "Smithsonian NMNH";
  if (/^\//.test(url)) return "站内页面";
  try { return new URL(url).hostname.replace(/^www\./, ""); } catch (e) { return "来源页面"; }
}

function loadAttrib() {
  const file = ATTRIB_CANDIDATES.find((p) => fs.existsSync(p));
  const map = new Map();
  if (!file) return { map, file: "" };
  for (const raw of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const parts = line.split(/[|｜\t]/).map((x) => x.trim());
    if (parts.length < 2 || !parts[0]) continue;
    const name = parts[0];
    let author = cleanAuthor(parts[1]);
    const urls = parts.filter((x) => /^https?:\/\//i.test(x));
    const url = urls[urls.length - 1] || "";
    const fields = parts.slice(2).filter((x) => x && !/^https?:\/\//i.test(x));
    const rightsRe = /版权归原作者所有|all\s+rights\s+reserved/i;
    function pureLicense(f) {
      const t = f.trim();
      if (/^版权归原作者所有/.test(t)) return "版权归原作者所有";
      if (/^(cc|cc0|pd|public\s*domain)/i.test(t)) return normLicense(t);
      return "";
    }
    let license = "";
    let used = -1;
    for (let i = 0; i < fields.length; i++) {
      const l = pureLicense(fields[i]);
      if (l) { license = l; used = i; break; }
    }
    const notes = [];
    if (license === "版权归原作者所有" && used >= 0) {
      const extra = fields[used].replace(/版权归原作者所有[，,。;；\s]*/i, "").replace(/^[（(]\s*|\s*[）)]$/g, "").trim();
      if (extra) notes.push(extra);
    }
    fields.forEach((f, i) => { if (i !== used) notes.push(f); });
    if (!license && rightsRe.test(author)) {
      license = "版权归原作者所有";
      const extra = author.replace(rightsRe, "").replace(/^[（(]\s*|\s*[）)]$/g, "").trim();
      if (extra) notes.unshift(extra);
      author = "未署名";
    }
    const note = notes.filter(Boolean).join(" · ");
    map.set(name, { author: author || "未署名", license: license || "许可未记录", url, note });
  }
  return { map, file };
}

const ATTRIB = loadAttrib();
const TAXA = evalWindow("data/chinese_taxa.js", "__CHINESE_TAXA") || { families: {} };
const FAMILY_CN = TAXA.families || {};

function fromAttrib(name) {
  const a = ATTRIB.map.get(String(name || "").trim());
  if (!a) return null;
  return { author: a.author, license: a.license, source: sourceLabel(a.url), url: a.url, note: a.note || "" };
}

function normCredit(raw) {
  if (!raw) return null;
  if (typeof raw === "string") {
    const parts = raw.split("·").map((x) => x.trim()).filter(Boolean);
    if (!parts.length) return null;
    return {
      author: cleanAuthor(parts[0]) || "未署名",
      license: normLicense(parts[1] || "") || "许可未记录",
      source: "Wikimedia Commons",
      url: "",
      note: parts.slice(2).join(" · ")
    };
  }
  const author = cleanAuthor(raw.author || "");
  const rawLic = String(raw.license || "").trim();
  const license = /^用户提供$/.test(rawLic) ? "许可未记录" : (normLicense(rawLic) || rawLic || "许可未记录");
    const source = String(raw.source || "").trim();
  const url = raw.source_url || raw.sourceUrl || raw.url || "";
  if (!author && !rawLic && !source) return null;
  return { author: author || "未署名", license, source: source || sourceLabel(url), url, note: raw.note || "" };
}

function clean(s) {
  return String(s || "").replace(/\s+/g, " ").trim();
}

function safeFile(s) {
  return String(s || "image")
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 90) || "image";
}

function extOf(src) {
  const m = /\.([a-z0-9]+)(?:\?|$)/i.exec(src || "");
  return m ? m[1].toLowerCase() : "webp";
}

function imageSize(rel) {
  try {
    var p = path.join(ROOT, rel);
    var fd = fs.openSync(p, "r");
    var buf = Buffer.alloc(32);
    fs.readSync(fd, buf, 0, 32, 0);
    fs.closeSync(fd);
    if (buf.slice(0, 4).toString() === "RIFF" && buf.slice(8, 12).toString() === "WEBP") {
      var t = buf.slice(12, 16).toString();
      if (t === "VP8X") {
        return { w: (buf[24] | (buf[25] << 8) | (buf[26] << 16)) + 1, h: (buf[27] | (buf[28] << 8) | (buf[29] << 16)) + 1 };
      }
      if (t === "VP8 ") {
        return { w: buf.readUInt16LE(26) & 0x3fff, h: buf.readUInt16LE(28) & 0x3fff };
      }
      if (t === "VP8L") {
        var v = buf.readUInt32LE(21);
        return { w: (v & 0x3fff) + 1, h: ((v >> 14) & 0x3fff) + 1 };
      }
    }
    if (buf.slice(0, 8).toString("hex") === "89504e470d0a1a0a") {
      return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
    }
  } catch (e) {}
  return null;
}

function stripQuery(p) {
  return String(p || "").split("?")[0];
}

function cardPath(p) {
  p = stripQuery(p);
  if (!p) return "";
  if (p.startsWith("../")) p = p.slice(3);
  if (p.startsWith("assets/")) return p;
  if (p.startsWith("npc/")) return "battle/" + p;
  if (p.startsWith("cards/")) return "battle/" + p;
  return p;
}

const items = [];
const bySrc = new Map();
const missing = [];
let creditCount = 0;

function add(item) {
  if (!item.src) return;
  if (!fs.existsSync(path.join(ROOT, item.src))) {
    missing.push(item.src);
    return;
  }
  if (bySrc.has(item.src)) {
    // 同一文件只收录一次；保留首个，并合并用途标签。
    const old = bySrc.get(item.src);
    if (item.tag && !old.tags.includes(item.tag)) old.tags.push(item.tag);
    if (item.cat && !old.cats.includes(item.cat)) old.cats.push(item.cat);
    return;
  }
  const ext = extOf(item.src);
  const fileBase = clean(item.file || item.name || "image").replace(/\.[a-z0-9]+$/i, "");
  item.file = safeFile(fileBase) + "." + ext;
  item.thumb = "gallery/thumbs/" + safeFile(item.id) + ".webp";
  item.tags = [item.tag].concat(item.tags || []);
  item.cats = [item.cat];
  var dim = imageSize(item.src);
  if (dim) { item.w = dim.w; item.h = dim.h; }
  item.name = clean(item.name);
  item.sci = clean(item.sci);
  item.en = clean(item.en);
  item.group = clean(item.group);
  item.credit = normCredit(item.credit) || (item.creditName ? fromAttrib(item.creditName) : null);
  item.extinct = !!item.extinct;
  if (item.credit) creditCount++;
  bySrc.set(item.src, item);
  items.push(item);
}

/* ---------- 分类查询：物种 + 亚种 ---------- */
const mergedDir = path.join(ROOT, "data", "mammals", "merged");
const mergedFiles = fs.readdirSync(mergedDir).filter((f) => f.endsWith(".json")).sort();
const speciesItems = [];
const subItems = [];

function addClassRecord(rec, parent, orderFallback) {
  const L = rec.legacy || {};
  const img = L.image;
  if (!img) return;
  const rank = rec.rank === "亚种" ? "亚种" : "种";
  const isSub = rank === "亚种";
  const order = rec.order || parent?.order || orderFallback || "";
  const family = rec.family || parent?.family || "";
  const name = clean(rec.cn || L.cn || rec.sci || "");
  const sci = clean(rec.sci || L.la || "");
  if (!name && !sci) return;
  const famCn = FAMILY_CN[family] && (FAMILY_CN[family].cn || FAMILY_CN[family]);
  const group = [ORDER_CN[order] || order, famCn || family].filter(Boolean).join(" · ");
  const existing = L.image_credit || rec.image_credit || null;
  const credit = normCredit(existing) || fromAttrib(name) || fromAttrib(L.cn) || fromAttrib(rec.sci) || null;
  const item = {
    id: (isSub ? "sub:" : "sp:") + (rec.id || name),
    src: img.replace(/^\.\.\//, ""),
    cat: isSub ? "subspecies" : "species",
    tag: rank,
    name,
    sci,
    en: clean(rec.en || L.en || ""),
    group,
    file: rank + "_" + (name || sci || "image") + (sci ? "_" + sci : ""),
    credit,
    extinct: !!(rec.extinct || L.ext || rec.ext),
    domestic: !!(rec.domestic || L.domestic)
  };
  (isSub ? subItems : speciesItems).push(item);
}

for (const file of mergedFiles) {
  const d = readJson(path.join("data", "mammals", "merged", file));
  const order = d.order || "";
  for (const fam of Object.values(d.families || {})) {
    for (const gen of Object.values(fam.genera || {})) {
      for (const sp of gen.species || []) {
        addClassRecord(sp, null, order);
        for (const sub of sp.subspecies || []) {
          addClassRecord(sub, sp, order);
        }
      }
    }
  }
}
speciesItems.forEach(add);
subItems.forEach(add);

/* ---------- 分类查询：犬猫品种 ---------- */
const breedGroups = evalWindow("breed-data.js", "BREEDS") || {};
const breedItems = [];
for (const [parent, list] of Object.entries(breedGroups)) {
  for (const b of list || []) {
    if (!b.img) continue;
    const isCat = parent === "felis_catus";
    const name = clean(b.cn || b.en || "");
    breedItems.push({
      id: "breed:" + (b.id || name),
      src: b.img.replace(/^\.\.\//, ""),
      cat: "breed",
      tag: isCat ? "猫种" : "犬种",
      name,
      sci: clean(b.en || ""),
      en: clean(b.en || ""),
      group: (b.parentName || (isCat ? "家猫" : "家犬")) + " · 品种",
      file: "品种_" + name,
      credit: fromAttrib(name),
      creditName: name
    });
  }
}
breedItems.forEach(add);

/* 动物擂台、项目介绍、古生物图片已下线（2026-12-15）；图库仅保留分类查询现代物种、亚种与犬猫品种。 */

const publicItems = items.filter((x) => ["species", "subspecies", "breed"].includes(x.cat) && !x.extinct);

const data = {
  generated: new Date().toISOString().slice(0, 10),
  scope: "分类查询现代物种、亚种与犬猫品种的站内展示用图；古生物与擂台图片已下架，不含原始工程素材、图标和临时图片。",
  attributionFile: ATTRIB.file ? path.basename(ATTRIB.file) : "",
  items: publicItems
};

const badLicenses = publicItems.filter((x) => x.credit && /CC BY[^0-9]*\d{3,}/.test(x.credit.license));
if (badLicenses.length) {
  console.error("gallery: 发现畸形许可:", badLicenses.slice(0, 5).map((x) => x.name + " => " + x.credit.license));
  process.exit(1);
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, "window.GALLERY_DATA = " + JSON.stringify(data) + ";\n", "utf8");

const counts = {};
for (const x of publicItems) counts[x.cat] = (counts[x.cat] || 0) + 1;
console.log("gallery items:", publicItems.length, counts);
console.log("credits:", creditCount, "missing:", publicItems.length - creditCount, "no-file:", missing.length);
if (missing.length) console.log("missing files:", missing.slice(0, 20));
console.log("attribution:", ATTRIB.file, "entries:", ATTRIB.map.size);
console.log("wrote:", path.relative(ROOT, OUT), (fs.statSync(OUT).size / 1024).toFixed(0) + " KB");
