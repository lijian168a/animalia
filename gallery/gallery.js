(function () {
  "use strict";

  var DATA = window.GALLERY_DATA || { items: [] };
  var ITEMS = DATA.items || [];
  var PAGE_SIZE = 24;
  var CATS = [
    { key: "all", label: "全部" },
    { key: "species", label: "物种" },
    { key: "subspecies", label: "亚种" },
    { key: "breed", label: "犬猫品种" }
  ];
  var CAT_LABEL = {};
  CATS.forEach(function (c) { CAT_LABEL[c.key] = c.label; });
  var MORE_CATS = [];
  MORE_CATS.forEach(function (c) { CAT_LABEL[c.key] = c.label; });
  var MORE_KEYS = MORE_CATS.map(function (c) { return c.key; });

  var $ = function (id) { return document.getElementById(id); };
  var qInput = $("q");
  var signedInput = $("signedOnly");
  var chipsWrap = $("catChips");
  var morePanel = $("morePanel");
  var moreBtn = null;
  var grid = $("grid");
  var emptyBox = $("empty");
  var pager = $("pager");
  var resultMeta = $("resultMeta");
  var toastEl = $("toast");
  var lightbox = $("lightbox");
  var lbImg = $("lbImg");
  var lbTitle = $("lbTitle");
  var lbKicker = $("lbKicker");
  var lbSub = $("lbSub");
  var lbCredit = $("lbCredit");
  var lbPrev = $("lbPrev");
  var lbNext = $("lbNext");
  var lbCopy = $("lbCopy");
  var lbDownload = $("lbDownload");
  var toastTimer = null;
  var searchTimer = null;

  var state = { q: "", cat: "all", signed: false, page: 1 };
  var view = [];
  var pageCount = 1;
  var lastFocus = null;
  var lbIndex = -1;
  var lbOpen = false;

  var byId = {};
  ITEMS.forEach(function (it) {
    it.cats = it.cats && it.cats.length ? it.cats : [it.cat];
    it.tags = it.tags && it.tags.length ? it.tags : [it.tag];
    it._s = [
      it.name, it.sci, it.en, it.group, it.tag, (it.tags || []).join(" "),
      (it.cats || []).map(function (c) { return CAT_LABEL[c] || c; }).join(" "),
      it.file, it.id,
      it.credit ? [it.credit.author, it.credit.license, it.credit.source, it.credit.note].join(" ") : "",
      it.extinct ? "已灭绝 灭绝" : "",
      it.ai ? "AI 复原 AI生成 复原示意图 仅供参考" : ""
    ].join(" ").toLowerCase();
    byId[it.id] = it;
  });

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function imgUrl(item) { return "/" + item.src; }
  function thumbUrl(item) { return "/" + (item.thumb || item.src); }
  function absUrl(item) { return new URL("/" + item.src, location.origin).href; }
  function safeUrl(u) {
    u = String(u || "").trim();
    if (/^https?:\/\//i.test(u)) return u;
    if (/^\//.test(u)) return u;
    return "";
  }
  function toast(text) {
    if (!toastEl) return;
    toastEl.textContent = text;
    toastEl.classList.add("show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("show"); }, 2400);
  }

  function catCount(key) {
    if (key === "all") return ITEMS.length;
    return ITEMS.filter(function (it) { return it.cats.indexOf(key) >= 0; }).length;
  }

  /* ---- stats ---- */
  (function fillStats() {
    var total = ITEMS.length;
    var classCount = ITEMS.filter(function (it) {
      return it.cats.some(function (c) { return c === "species" || c === "subspecies" || c === "breed"; });
    }).length;
    var arenaCount = ITEMS.filter(function (it) {
      return it.cats.some(function (c) { return c === "card" || c === "portrait" || c === "npc" || c === "scene"; });
    }).length;
    var creditCount = ITEMS.filter(function (it) { return !!it.credit; }).length;
    ["statTotal", "statClass", "statArena", "statCredit", "statMissing"].forEach(function (id) {
      var el = $(id);
      if (el) el.textContent = "—";
    });
    if ($("statTotal")) $("statTotal").textContent = fmt(total);
    if ($("statClass")) $("statClass").textContent = fmt(classCount);
    if ($("statArena")) $("statArena").textContent = fmt(arenaCount);
    if ($("statCredit")) $("statCredit").textContent = fmt(creditCount);
    if ($("statMissing")) $("statMissing").textContent = fmt(total - creditCount);
    var gm = $("genMeta");
    if (gm) gm.textContent = "数据更新：" + (DATA.generated || "—") + " · 共 " + fmt(total) + " 张";
  })();

  /* ---- category chips ---- */
  CATS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.setAttribute("data-cat", c.key);
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = esc(c.label) + "<b>" + fmt(catCount(c.key)) + "</b>";
    b.addEventListener("click", function () {
      state.cat = c.key;
      state.page = 1;
      openMore(false);
      syncChips();
      render();
      syncURL();
    });
    chipsWrap.appendChild(b);
  });
  moreBtn = document.createElement("button");
  moreBtn.type = "button";
  moreBtn.className = "chip chip-more";
  moreBtn.setAttribute("data-cat", "more");
  moreBtn.setAttribute("aria-pressed", "false");
  moreBtn.setAttribute("aria-expanded", "false");
  moreBtn.setAttribute("aria-controls", "morePanel");
  moreBtn.innerHTML = "更多<b>" + fmt(MORE_CATS.reduce(function (n, c) { return n + catCount(c.key); }, 0)) + "</b>";
  moreBtn.addEventListener("click", function () {
    openMore(morePanel.hidden);
  });
  chipsWrap.appendChild(moreBtn);
  MORE_CATS.forEach(function (c) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "chip";
    b.setAttribute("data-cat", c.key);
    b.setAttribute("aria-pressed", "false");
    b.innerHTML = esc(c.label) + "<b>" + fmt(catCount(c.key)) + "</b>";
    b.addEventListener("click", function () {
      state.cat = c.key;
      state.page = 1;
      openMore(false);
      syncChips();
      render();
      syncURL();
    });
    morePanel.appendChild(b);
  });
  function openMore(open) {
    if (!morePanel || !moreBtn) return;
    morePanel.hidden = !open;
    moreBtn.setAttribute("aria-expanded", open ? "true" : "false");
  }
  function syncChips() {
    Array.prototype.forEach.call(chipsWrap.children, function (b) {
      var key = b.getAttribute("data-cat");
      var on = key === state.cat || (key === "more" && MORE_KEYS.indexOf(state.cat) >= 0);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    Array.prototype.forEach.call(morePanel.children, function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-cat") === state.cat ? "true" : "false");
    });
  }

  /* ---- filtering / rendering ---- */
  function parseURL() {
    var p = new URLSearchParams(location.search);
    state.q = p.get("q") || "";
    var c = p.get("cat") || "all";
    state.cat = CATS.some(function (x) { return x.key === c; }) || MORE_KEYS.indexOf(c) >= 0 ? c : "all";
    state.signed = p.get("signed") === "1";
    state.page = Math.max(1, Number(p.get("page")) || 1);
    qInput.value = state.q;
    signedInput.checked = state.signed;
    openMore(MORE_KEYS.indexOf(state.cat) >= 0);
    syncChips();
  }
  function syncURL() {
    var p = new URLSearchParams();
    if (state.q) p.set("q", state.q);
    if (state.cat !== "all") p.set("cat", state.cat);
    if (state.signed) p.set("signed", "1");
    if (state.page > 1) p.set("page", String(state.page));
    var qs = p.toString();
    try {
      history.replaceState(null, "", qs ? location.pathname + "?" + qs : location.pathname);
    } catch (e) {}
  }
  function matches(it, tokens) {
    if (state.cat !== "all" && it.cats.indexOf(state.cat) < 0) return false;
    if (state.signed && !it.credit) return false;
    for (var i = 0; i < tokens.length; i++) {
      if (it._s.indexOf(tokens[i]) < 0) return false;
    }
    return true;
  }
  function computeView() {
    var tokens = state.q.toLowerCase().split(/\s+/).filter(Boolean);
    view = ITEMS.filter(function (it) { return matches(it, tokens); });
    pageCount = Math.max(1, Math.ceil(view.length / PAGE_SIZE));
    if (state.page > pageCount) state.page = pageCount;
    if (state.page < 1) state.page = 1;
  }
  function creditLine(it) {
    if (!it.credit) return '<p class="tile-credit missing">站内暂无署名记录</p>';
    var c = it.credit;
    var out = esc(c.author) + " · " + esc(c.license);
    var u = safeUrl(c.url);
    var srcLabel = c.source && c.source !== c.author ? c.source : "";
    if (u) out += ' · <a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(srcLabel || "来源") + "</a>";
    else if (srcLabel) out += " · " + esc(srcLabel);
    return '<p class="tile-credit">' + out + "</p>";
  }
  function tileHTML(it) {
    var badges = '<span class="badge tag">' + esc(it.tag || CAT_LABEL[it.cats[0]] || "图片") + "</span>";
    if (it.extinct) badges += '<span class="badge ext">已灭绝</span>';
    if (it.ai) badges += '<span class="badge ai">AI 复原</span>';
    if (!it.credit) badges += '<span class="badge warn">署名待补</span>';
    else if (it.credit.license === "许可未记录") badges += '<span class="badge warn">许可待补</span>';
    var sub = "";
    if (it.sci) sub += "<span>" + esc(it.sci) + "</span>";
    if (it.group) sub += (sub ? " · " : "") + '<span class="grp">' + esc(it.group) + "</span>";
    var alt = [it.name, it.tag].filter(Boolean).join(" · ");
    var dims = it.w && it.h ? ' width="' + it.w + '" height="' + it.h + '"' : "";
    return '<article class="tile" data-id="' + esc(it.id) + '">' +
      '<button class="thumb" type="button" data-act="view" data-id="' + esc(it.id) + '" aria-label="查看大图：' + esc(alt) + '">' +
        '<img src="' + esc(thumbUrl(it)) + '" alt="' + esc(alt) + '"' + dims + ' loading="lazy" decoding="async">' +
        '<span class="zoom-hint">查看大图</span>' +
      "</button>" +
      '<div class="tile-body">' +
        '<div class="badges">' + badges + "</div>" +
        "<h3>" + esc(it.name) + "</h3>" +
        (sub ? '<p class="tile-sub">' + sub + "</p>" : "") +
        creditLine(it) +
        '<div class="acts">' +
          '<button class="act copy" type="button" data-act="copy" data-id="' + esc(it.id) + '" aria-label="复制图片：' + esc(it.name) + '">复制</button>' +
          '<button class="act" type="button" data-act="download" data-id="' + esc(it.id) + '" aria-label="下载图片：' + esc(it.name) + '">下载</button>' +
        "</div>" +
      "</div>" +
    "</article>";
  }
  function render() {
    computeView();
    var start = (state.page - 1) * PAGE_SIZE;
    var slice = view.slice(start, start + PAGE_SIZE);
    grid.innerHTML = slice.map(tileHTML).join("");
    emptyBox.classList.toggle("is-on", view.length === 0);
    grid.hidden = view.length === 0;
    var meta = "显示 <b>" + fmt(view.length) + "</b> 张 · 第 <b>" + state.page + "</b> / " + pageCount + " 页";
    if (state.q) meta += " · 搜索「" + esc(state.q) + "」";
    meta += " · 共 " + fmt(ITEMS.length) + " 张";
    resultMeta.innerHTML = meta;
    renderPager();
    syncChips();
  }
  function pageNumbers(current, total) {
    if (total <= 7) {
      var all = [];
      for (var i = 1; i <= total; i++) all.push(i);
      return all;
    }
    var set = {};
    [1, 2, current - 1, current, current + 1, total - 1, total].forEach(function (n) {
      if (n >= 1 && n <= total) set[n] = true;
    });
    var nums = Object.keys(set).map(Number).sort(function (a, b) { return a - b; });
    var out = [];
    var prev = 0;
    nums.forEach(function (n) {
      if (prev && n - prev > 1) out.push("…");
      out.push(n);
      prev = n;
    });
    return out;
  }
  function renderPager() {
    pager.innerHTML = "";
    if (view.length === 0) return;
    function mk(label, page, opts) {
      opts = opts || {};
      var b = document.createElement("button");
      b.type = "button";
      b.textContent = label;
      if (opts.aria) b.setAttribute("aria-label", opts.aria);
      if (opts.disabled) b.disabled = true;
      if (opts.current) b.setAttribute("aria-current", "page");
      if (page != null) {
        b.addEventListener("click", function () {
          goPage(page);
        });
      }
      pager.appendChild(b);
    }
    mk("← 上一页", Math.max(1, state.page - 1), { disabled: state.page <= 1, aria: "上一页" });
    pageNumbers(state.page, pageCount).forEach(function (p) {
      if (p === "…") {
        var s = document.createElement("span");
        s.className = "ellipsis";
        s.textContent = "…";
        pager.appendChild(s);
      } else {
        mk(String(p), p, { current: p === state.page, aria: "第 " + p + " 页" });
      }
    });
    mk("下一页 →", Math.min(pageCount, state.page + 1), { disabled: state.page >= pageCount, aria: "下一页" });
    var info = document.createElement("div");
    info.className = "pinfo";
    info.textContent = "每页 " + PAGE_SIZE + " 张 · 打开页面不会自动下载任何图片 · 键盘 ← → 或 A / D 翻页";
    pager.appendChild(info);
  }
  function goPage(page) {
    var next = Math.min(pageCount, Math.max(1, page));
    if (next === state.page) return false;
    state.page = next;
    render();
    syncURL();
    scrollToResults();
    return true;
  }
  function scrollToResults() {
    var el = document.querySelector(".resultbar");
    if (!el) return;
    var top = el.getBoundingClientRect().top + window.scrollY - 72;
    try { window.scrollTo({ top: top, behavior: "smooth" }); } catch (e) { window.scrollTo(0, top); }
  }

  /* ---- search / filters ---- */
  qInput.addEventListener("input", function () {
    if (searchTimer) clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.q = qInput.value.trim();
      state.page = 1;
      render();
      syncURL();
    }, 170);
  });
  signedInput.addEventListener("change", function () {
    state.signed = signedInput.checked;
    state.page = 1;
    render();
    syncURL();
  });
  $("resetBtn").addEventListener("click", function () {
    state.q = "";
    state.cat = "all";
    state.signed = false;
    openMore(false);
    state.page = 1;
    qInput.value = "";
    signedInput.checked = false;
    syncChips();
    render();
    syncURL();
    qInput.focus();
  });

  /* ---- image actions ---- */
  function fetchBlob(it) {
    return fetch(imgUrl(it), { cache: "force-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.blob();
    });
  }
  function pngBlob(blob, src) {
    if (blob.type === "image/png") return Promise.resolve(blob);
    return new Promise(function (resolve, reject) {
      function viaImage() {
        var img = new Image();
        img.onload = function () {
          try {
            var c = document.createElement("canvas");
            c.width = img.naturalWidth; c.height = img.naturalHeight;
            c.getContext("2d").drawImage(img, 0, 0);
            c.toBlob(function (b) { b ? resolve(b) : reject(new Error("toBlob failed")); }, "image/png");
          } catch (e) { reject(e); }
        };
        img.onerror = function () { reject(new Error("image load failed")); };
        img.src = src;
      }
      if (window.createImageBitmap) {
        createImageBitmap(blob).then(function (bmp) {
          try {
            var c = document.createElement("canvas");
            c.width = bmp.width; c.height = bmp.height;
            c.getContext("2d").drawImage(bmp, 0, 0);
            c.toBlob(function (b) { b ? resolve(b) : viaImage(); }, "image/png");
          } catch (e) { viaImage(); }
        }).catch(viaImage);
      } else viaImage();
    });
  }
  function copyTextFallback(text) {
    try {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.top = "-1000px"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand("copy");
      ta.remove();
      return ok;
    } catch (e) { return false; }
  }
  function copyItem(it, btn) {
    if (!it) return;
    if (btn) btn.disabled = true;
    var done = function () { if (btn) btn.disabled = false; };
    var url = absUrl(it);
    var tryLink = function () {
      var ok = false;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(url).then(function () { toast("已复制图片链接（当前浏览器未能写入图片剪贴板）"); }, function () {
          if (copyTextFallback(url)) toast("已复制图片链接（当前浏览器未能写入图片剪贴板）");
          else toast("复制失败，请使用「下载」保存图片");
        });
      }
      ok = copyTextFallback(url);
      toast(ok ? "已复制图片链接（当前浏览器未能写入图片剪贴板）" : "复制失败，请使用「下载」保存图片");
      return Promise.resolve();
    };
    if (!(navigator.clipboard && navigator.clipboard.write && window.ClipboardItem)) {
      tryLink().then(done, done);
      return;
    }
    fetchBlob(it).then(function (blob) {
      return pngBlob(blob, url);
    }).then(function (png) {
      return navigator.clipboard.write([new ClipboardItem({ "image/png": png })]);
    }).then(function () {
      toast("已复制图片，可直接粘贴");
    }).catch(function () {
      return tryLink();
    }).then(done, done);
  }
  function downloadItem(it) {
    if (!it) return;
    var src = imgUrl(it);
    var finish = function (href, revoke) {
      var a = document.createElement("a");
      a.href = href;
      a.download = it.file;
      a.rel = "noopener";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (revoke) setTimeout(function () { URL.revokeObjectURL(href); }, 6000);
      toast("已开始下载：" + it.file);
    };
    fetch(src, { cache: "force-cache" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.blob();
    }).then(function (blob) {
      finish(URL.createObjectURL(blob), true);
    }).catch(function () {
      finish(src, false);
    });
  }
  grid.addEventListener("click", function (e) {
    var el = e.target.closest ? e.target.closest("[data-act]") : null;
    if (!el) return;
    var it = byId[el.getAttribute("data-id")];
    if (!it) return;
    var act = el.getAttribute("data-act");
    if (act === "view") openLB(it);
    else if (act === "copy") copyItem(it, el);
    else if (act === "download") downloadItem(it);
  });

  /* ---- lightbox ---- */
  var topEl = document.querySelector(".top");
  var wrapEl = document.querySelector(".wrap");
  var footEl = document.querySelector(".foot");
  var skipEl = document.querySelector(".skip");
  function setInert(on) {
    [topEl, wrapEl, footEl, skipEl].forEach(function (el) { if (el) el.inert = on; });
  }
  function renderLB() {
    var it = view[lbIndex];
    if (!it) return;
    lbImg.src = imgUrl(it);
    lbImg.alt = [it.name, it.tag].filter(Boolean).join(" · ");
    if (it.w && it.h) {
      lbImg.setAttribute("width", it.w);
      lbImg.setAttribute("height", it.h);
    } else {
      lbImg.removeAttribute("width");
      lbImg.removeAttribute("height");
    }
    lbKicker.textContent = (it.tag || "图片") + (it.extinct ? " · 已灭绝" : "");
    lbTitle.textContent = it.name;
    var sub = [];
    if (it.sci) sub.push(esc(it.sci));
    if (it.group) sub.push('<span class="grp">' + esc(it.group) + "</span>");
    lbSub.innerHTML = sub.join(" · ");
    if (!it.credit) {
      lbCredit.className = "lb-credit missing";
      lbCredit.innerHTML = "<b>图片署名</b>站内暂无署名记录；复制或转载前请自行确认授权。";
    } else {
      var c = it.credit;
      var u = safeUrl(c.url);
      var html = "<b>图片署名</b>" + esc(c.author) + " · " + esc(c.license);
      var srcLabel = c.source && c.source !== c.author ? c.source : "";
      if (u) html += ' · <a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(srcLabel || "来源") + "</a>";
      else if (srcLabel) html += " · " + esc(srcLabel);
      if (c.note) html += "<br>" + esc(c.note);
      lbCredit.className = "lb-credit";
      lbCredit.innerHTML = html;
    }
    lbPrev.disabled = lbIndex <= 0;
    lbNext.disabled = lbIndex >= view.length - 1;
    lbCopy.setAttribute("aria-label", "复制当前图片：" + it.name);
    lbDownload.setAttribute("aria-label", "下载当前图片：" + it.name);
  }
  function openLB(it) {
    var i = view.findIndex(function (x) { return x.id === it.id; });
    if (i < 0) return;
    lbIndex = i;
    lastFocus = document.activeElement;
    lbOpen = true;
    renderLB();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lb-open");
    setInert(true);
    $("lbClose").focus();
  }
  function closeLB() {
    if (!lbOpen) return;
    lbOpen = false;
    lightbox.classList.remove("is-open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lb-open");
    setInert(false);
    if (lastFocus && lastFocus.focus) {
      try { lastFocus.focus(); } catch (e) {}
    }
  }
  function stepLB(delta) {
    if (!lbOpen) return;
    var n = lbIndex + delta;
    if (n < 0 || n >= view.length) return;
    lbIndex = n;
    renderLB();
  }
  $("lbClose").addEventListener("click", closeLB);
  lightbox.addEventListener("click", function (e) { if (e.target === lightbox) closeLB(); });
  lbPrev.addEventListener("click", function () { stepLB(-1); });
  lbNext.addEventListener("click", function () { stepLB(1); });
  lbCopy.addEventListener("click", function () {
    var it = view[lbIndex];
    if (it) copyItem(it, lbCopy);
  });
  lbDownload.addEventListener("click", function () {
    var it = view[lbIndex];
    if (it) downloadItem(it);
  });
  document.addEventListener("keydown", function (e) {
    if (!lbOpen) return;
    if (e.key === "Escape") { e.preventDefault(); closeLB(); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); stepLB(-1); }
    else if (e.key === "ArrowRight") { e.preventDefault(); stepLB(1); }
  });
  document.addEventListener("keydown", function (e) {
    if (lbOpen || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.isComposing) return;
    var t = e.target;
    if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.tagName === "SELECT" || t.isContentEditable)) return;
    var dir = 0;
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") dir = -1;
    else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") dir = 1;
    if (!dir) return;
    if (goPage(state.page + dir)) e.preventDefault();
  });

  /* ---- boot ---- */
  parseURL();
  render();
  window.addEventListener("popstate", function () {
    if (lbOpen) closeLB();
    parseURL();
    render();
  });
})();
