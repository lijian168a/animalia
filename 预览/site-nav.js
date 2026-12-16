/* 全站统一的「站内导航」入口：首页、图库共用。 */
(function () {
  "use strict";
  if (window.__animaliaSiteNav) return;
  window.__animaliaSiteNav = true;
  var links = [
    ["分类查询", "/"],
    ["图库", "/gallery/"],
  ];
  var css = document.createElement("style");
  css.textContent = [
    ".site-more{position:relative;display:inline-block;flex:0 0 auto;z-index:400;font-family:inherit;line-height:1.4}",
    ".site-more>summary{list-style:none;display:inline-flex;align-items:center;gap:4px;min-height:30px;padding:5px 10px;border:1px solid rgba(210,178,115,.42);border-radius:999px;background:rgba(10,23,16,.86);color:#efd9a8;font-size:11px;cursor:pointer;white-space:nowrap;user-select:none}",
    ".site-more>summary::-webkit-details-marker{display:none}",
    ".site-more>summary::after{content:\"▾\";font-size:9px;opacity:.8}",
    ".site-more[open]>summary{background:#d2b273;border-color:#d2b273;color:#17271b}",
    ".site-more-menu{position:absolute;right:0;top:calc(100% + 7px);min-width:168px;padding:6px;border:1px solid rgba(210,178,115,.36);border-radius:12px;background:#0a1a12;box-shadow:0 18px 44px rgba(0,0,0,.5);display:flex;flex-direction:column;gap:2px;z-index:600}",
    ".site-more-menu a{display:block;padding:8px 10px;border-radius:8px;color:#e9e2d1;text-decoration:none;font-size:12px;white-space:nowrap}",
    ".site-more-menu a:hover,.site-more-menu a:focus-visible{background:rgba(210,178,115,.16);color:#fff;outline:none}",
    "@media(max-width:760px){.top-nav a{display:none}.top-nav{gap:0}}",
    "@media(max-width:640px){.topbar .brand-text{display:none}.site-more>summary{padding:5px 8px;font-size:10.5px}.site-more-menu{right:-4px;min-width:154px}}"
  ].join("");
  document.head.appendChild(css);

  var details = document.createElement("details");
  details.className = "site-more";
  details.id = "siteNav";
  var summary = document.createElement("summary");
  summary.setAttribute("aria-label", "站内导航");
  summary.textContent = "站内导航";
  details.appendChild(summary);
  var menu = document.createElement("nav");
  menu.className = "site-more-menu";
  menu.setAttribute("aria-label", "站内导航");
  links.forEach(function (pair) {
    var a = document.createElement("a");
    a.href = pair[1];
    a.textContent = pair[0];
    menu.appendChild(a);
  });
  details.appendChild(menu);

  function mount() {
    if (document.getElementById("siteNav")) return;
    var selectors = [".top-actions", ".lobby-actions", ".top-nav", ".topbar", ".bar"];
    var host = null;
    for (var i = 0; i < selectors.length && !host; i++) host = document.querySelector(selectors[i]);
    if (!host) return;
    host.appendChild(details);
    document.addEventListener("click", function (e) {
      if (!details.open) return;
      if (!details.contains(e.target)) details.open = false;
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && details.open) {
        details.open = false;
        summary.focus();
      }
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
