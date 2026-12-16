/* 3D 地球原型：地区 → 种/亚种 */
(function(){
  'use strict';
  var modal = document.getElementById('globeModal');
  var btn = document.getElementById('globeBtn');
  if (!modal || !btn) return;

  var libLoaded = false, baseLoaded = false, adminLoaded = false;
  var globe = null, countries = null, admin1 = null, index = null;
  var mode = 'country', selectedKey = '', currentList = [], showFallback = false, regionState = null, selectedCountryIso = '', provinceByIso = {};
  var countryFeatures = [], provinceFeatures = [], iso3to2 = {};
  var filterText = '';

  function langEn(){
    return window.__LANG === 'en' || document.documentElement.classList.contains('lang-en');
  }
  function T(zh, en){ return langEn() ? en : zh; }
  function esc(s){
    return String(s == null ? '' : s).replace(/[&<>"']/g, function(c){
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }
  function loadScript(src){
    return new Promise(function(resolve, reject){
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function(){ resolve(); };
      s.onerror = function(){ reject(new Error('加载失败：' + src)); };
      document.head.appendChild(s);
    });
  }
  function norm(s){
    return String(s || '').toLowerCase().replace(/[\s\-_.·'’]/g, '');
  }
  function countryName(iso, fallback){
    try {
      var c = COUNTRY_NAMES && COUNTRY_NAMES[iso];
      if (c) return langEn() ? (c.en || c.zh || iso) : (c.zh || c.en || iso);
    } catch(e){}
    return fallback || iso || '';
  }
  function featureIso(p){
    var iso = p && p.iso;
    if (!iso || iso === '-99' || iso === '-1') iso = iso3to2[p && p.a3] || '';
    return iso;
  }
  function featureKey(f){
    var p = f.properties || {};
    if (p.kind === 'prov') return featureIso(p) + '|' + (p.name || '');
    return featureIso(p);
  }

  function updateLabels(){
    var _b = document.getElementById('globeBtn');
    if (_b) _b.textContent = T('打开 3D 地球 →', 'Open 3D globe →');
    var _gb = document.getElementById('globeBack');
    if (_gb) _gb.textContent = '← ' + T('国家', 'Countries');
    var _t = document.getElementById('homeGlobeTitle');
    if (_t) _t.textContent = T('来看看我们的家园', 'Come see our home');
    var _k = document.getElementById('homeGlobeKicker');
    if (_k) _k.textContent = T('互动地球 · 地区反查', 'Interactive globe · Region lookup');
    var _d = document.getElementById('homeGlobeDesc');
    if (_d) _d.textContent = T('点一个国家或省州，看看那里生活着哪些动物——包括种和亚种。', 'Click a country or province to see which animals live there — species and subspecies.');
    document.getElementById('globeTitle').textContent = T('3D 地球', '3D Globe');
    document.getElementById('globeSub').textContent = T('点击国家或省州，查看该地区的物种', 'Click a country or province to see its species');
    document.getElementById('globeMode').textContent = mode === 'country'
      ? T('省州模式', 'Province mode')
      : T('国家模式', 'Country mode');
    document.getElementById('globeLoading').textContent = T('正在加载地球…', 'Loading globe…');
  }

  function setLoading(txt){
    var el = document.getElementById('globeLoading');
    if (!el) return;
    if (txt === false){ el.style.display = 'none'; return; }
    el.style.display = '';
    el.textContent = txt;
  }

  function ensureBase(){
    if (baseLoaded) return Promise.resolve();
    return loadScript('../assets/globe/countries.js')
      .then(function(){ return loadScript('../assets/globe/region-index.js'); })
      .then(function(){
        countries = window.__GLOBE_COUNTRIES;
        index = window.__GLOBE_INDEX;
        countryFeatures = (countries.features || []).map(function(f){
          var p = f.properties || {};
          return {type:'Feature', properties:{name:p.name || '', iso:p.iso, a3:p.a3, name_zh:p.name_zh || '', kind:'country'}, geometry:f.geometry};
        });
        countryFeatures.forEach(function(f){
          var p = f.properties;
          if (p.a3 && p.iso && p.iso !== '-99') iso3to2[p.a3] = p.iso;
        });
        baseLoaded = true;
      });
  }
  var packCache = {};
  function loadProvincePack(iso){
    if (!iso) return Promise.resolve([]);
    if (packCache[iso]) return packCache[iso];
    var varName = '__GLOBE_PROV_' + iso.replace(/[^A-Za-z0-9_]/g, '_');
    packCache[iso] = loadScript('../assets/globe/provinces/' + iso + '.js').then(function(){
      var pack = window[varName];
      var feats = pack && pack.features ? pack.features : [];
      return feats.map(function(f){
        var p = f.properties || {};
        return {type:'Feature', properties:{name:p.name || '', iso:p.iso, a3:p.a3, code:p.code, kind:'prov'}, geometry:f.geometry};
      });
    }).catch(function(){ return []; });
    return packCache[iso];
  }
  function ensureAdmin(){
    if (adminLoaded) return Promise.resolve();
    return loadScript('../assets/globe/admin1.js').then(function(){
      admin1 = window.__GLOBE_ADMIN1;
      provinceFeatures = (admin1.features || []).map(function(f){
        var p = f.properties || {};
        return {type:'Feature', properties:{name:p.name || '', iso:p.iso, a3:p.a3, code:p.code, kind:'prov'}, geometry:f.geometry};
      });
      provinceByIso = {};
      provinceFeatures.forEach(function(f){
        var iso = featureIso(f.properties);
        if (!iso) return;
        (provinceByIso[iso] = provinceByIso[iso] || []).push(f);
      });
      adminLoaded = true;
    });
  }

  function provinceLookup(iso, name){
    var P = (index && index.provinces) || {};
    var direct = P[iso + '|' + name];
    if (direct) return direct;
    var n = norm(name);
    var keys = Object.keys(P);
    for (var i = 0; i < keys.length; i++){
      var k = keys[i];
      if (k.indexOf(iso + '|') !== 0) continue;
      var kn = norm(k.slice(iso.length + 1));
      if (kn === n || kn.indexOf(n) === 0 || n.indexOf(kn) === 0) return P[k];
    }
    return null;
  }

  function displayTaxonName(t){
    if (!t) return '';
    if (langEn() && t.en) return String(t.en) + (t.rank === '亚种' ? ' (Subspecies)' : '');
    if (t.rank !== '亚种') return t.cn || '';
    var n = String(t.cn || '');
    if (/（[^）]*亚种[^）]*）/.test(n) || /\([^)]*亚种[^)]*\)/.test(n)) return n;
    return n.replace(/亚种$/, '') + '（亚种）';
  }
  function taxonRank(t){
    if (t.rank === '种') return T('种', 'Species');
    if (t.rank === '亚种') return T('亚种', 'Subspecies');
    return t.rank || '';
  }
  function taxonHtml(t){
    var sec = langEn() ? '' : (t.en ? ' <span class="gi-en">' + esc(t.en) + '</span>' : '');
    var metaParts = [];
    if (t.la) metaParts.push(esc(t.la));
    if (t.parent && t.rank === '亚种') {
      var pn = findNode(t.parent);
      var parentName = langEn() ? ((pn && pn.en) || t.parent) : t.parent;
      metaParts.push((langEn() ? 'Species: ' : '所属种：') + esc(parentName));
    }
    var meta = metaParts.join(' · ');
    return '<button type="button" class="globe-item" data-cn="' + esc(t.cn) + '" data-profile="' + esc(t.profile || '') + '">' +
      '<span class="gi-main">' +
        '<span class="gi-name">' + esc(displayTaxonName(t)) + sec + '</span>' +
        (meta ? '<span class="gi-meta">' + meta + '</span>' : '') +
      '</span>' +
      (t.rank === '亚种' ? '' : '<span class="gi-badge ' + (t.rank === '亚种' ? 'sub' : 'sp') + '">' + esc(taxonRank(t)) + '</span>') +
      '</button>';
  }
  function filtered(list){
    var q = filterText.trim().toLowerCase();
    if (!q) return list;
    return list.filter(function(t){
      return String(t.cn).toLowerCase().indexOf(q) >= 0 || String(t.en || '').toLowerCase().indexOf(q) >= 0 || String(t.la || '').toLowerCase().indexOf(q) >= 0;
    });
  }
  function findNode(cn){
    try {
      if (typeof BYID === 'undefined') return null;
      var keys = Object.keys(BYID);
      for (var i = 0; i < keys.length; i++){
        if (BYID[keys[i]].cn === cn) return BYID[keys[i]];
      }
    } catch(e){}
    return null;
  }
  function pickText(el){
    if (!el) return '';
    var cls = langEn() ? '.i18n-en' : '.i18n-zh';
    var spans = el.querySelectorAll(cls);
    if (spans.length){
      var out = [];
      spans.forEach(function(s){ if (s.textContent && s.textContent.trim()) out.push(s.textContent.trim()); });
      if (out.length) return out.join(' ');
    }
    return (el.textContent || '').trim();
  }
  function profileExcerpt(cn){
    try {
      if (typeof SPECIES_ARTICLES === 'undefined' || !SPECIES_ARTICLES[cn]) return null;
      var d = document.createElement('div');
      d.innerHTML = SPECIES_ARTICLES[cn].html;
      var lead = d.querySelector('.sp-lead');
      var story = d.querySelector('.sp-card p');
      return {lead: pickText(lead), story: pickText(story)};
    } catch(e){ return null; }
  }
  function factHtml(label, value){
    if (!value) return '';
    return '<div class="gd-fact"><b>' + esc(label) + '</b><span>' + esc(value) + '</span></div>';
  }
  function showDetail(t){
    var head = document.getElementById('globePanelHead');
    var listEl = document.getElementById('globeList');
    var node = findNode(t.cn) || {};
    var ex = profileExcerpt(t.cn);
    var intro = node.intro || node.sub || {};
    var rank = taxonRank(t);
    var facts = '';
    facts += factHtml(T('分类', 'Rank'), rank + (t.rank === '亚种' && t.parent ? ' · ' + T('所属种：', 'Species: ') + t.parent : ''));
    if (node.size && node.size.len) facts += factHtml(T('体长', 'Length'), node.size.len);
    if (node.size && node.size.wt) facts += factHtml(T('体重', 'Mass'), node.size.wt);
    if (!langEn()){
      if (intro.hab) facts += factHtml(T('分布', 'Range'), intro.hab);
      else if (intro.dist) facts += factHtml(T('分布', 'Range'), intro.dist);
      if (intro.prey) facts += factHtml(T('食性', 'Diet'), intro.prey);
      if (intro.life) facts += factHtml(T('习性', 'Habit'), intro.life);
    }
    var lead = ex && ex.lead ? ex.lead : '';
    var story = ex && ex.story ? ex.story : '';
    if (!lead && !langEn() && intro.hab) lead = intro.hab;
    var html = '<div class="globe-detail">' +
      '<button type="button" class="globe-detail-back" id="globeDetailBack">← ' + T('返回地区列表', 'Back to region list') + '</button>' +
      '<div class="gd-title">' + esc(displayTaxonName(t)) + (t.rank === '亚种' ? '' : '<span class="gd-rank ' + (t.rank === '亚种' ? 'sub' : 'sp') + '">' + esc(rank) + '</span>') + '</div>' +
      ((!langEn() && t.en) ? '<div class="gd-en">' + esc(t.en) + '</div>' : '') +
      (t.la ? '<div class="gd-la">' + esc(t.la) + '</div>' : '') +
      '<div class="gd-facts">' + facts + '</div>' +
      (lead ? '<p class="gd-lead">' + esc(lead) + '</p>' : '') +
      (story ? '<p class="gd-story">' + esc(story) + '</p>' : '') +
      '<div class="gd-actions">';
    if (t.profile) html += '<button type="button" class="gd-btn primary" id="globeOpenProfile">' + T('查看完整介绍', 'Open full profile') + '</button>';
    html += '<button type="button" class="gd-btn" id="globeOpenTree">' + T('在分类树中查看', 'Open in tree') + '</button></div>' +
      '<div class="gd-source">' + T('简介来自站内档案；分布记录不代表连续分布。', 'Summary from site data; records do not imply continuous range.') + '</div></div>';
    head.innerHTML = '';
    listEl.innerHTML = html;
    document.getElementById('globeDetailBack').onclick = function(){
      if (regionState){
        showFallback = regionState.showFallback;
        filterText = regionState.filterText;
        renderPanel(regionState.title, regionState.exact, regionState.countryList);
      }
    };
    var op = document.getElementById('globeOpenProfile');
    if (op) op.onclick = function(){ closeGlobe(); try { openSpeciesPage(t.profile); } catch(e){} };
    var ot = document.getElementById('globeOpenTree');
    if (ot) ot.onclick = function(){
      closeGlobe();
      try {
        if (typeof window.openTreeFromGlobe === 'function'){ window.openTreeFromGlobe(t); }
        else if (typeof handleQuery === 'function') handleQuery(t.cn, {});
      } catch(e){}
    };
  }

  function suppressParentSpecies(exact, countryList){
    var subParents = {};
    (exact || []).concat(countryList || []).forEach(function(t){
      if (t.rank === '亚种' && t.parent) subParents[t.parent] = 1;
    });
    function drop(list){
      return (list || []).filter(function(t){ return !(t.rank === '种' && subParents[t.cn]); });
    }
    return {exact: drop(exact), country: drop(countryList)};
  }
  function renderPanel(title, exact){
    var head = document.getElementById('globePanelHead');
    var listEl = document.getElementById('globeList');
    exact = exact || [];
    var _sup = suppressParentSpecies(exact, []);
    exact = _sup.exact;
    currentList = exact;
    regionState = {title:title, exact:exact.slice(), filterText:filterText};
    var shown = filtered(exact).slice(0, 120);
    var total = filtered(exact).length;
    head.innerHTML = '<div class="gph-title">' + esc(title) + '</div>' +
      '<div class="gph-sub">' + T('省州级记录 ', 'Province-level records ') + exact.length + '</div>' +
      '<input id="globeFilter" class="globe-filter" placeholder="' + T('在结果中筛选…', 'Filter…') + '" value="' + esc(filterText) + '">';
    var html = '';
    if (shown.length){
      html += '<div class="globe-group">' + T('省州级物种', 'Province-level taxa') + '</div>' + shown.map(taxonHtml).join('');
      if (total > shown.length) html += '<div class="globe-more">' + T('还有 ', 'More: ') + (total - shown.length) + '</div>';
    } else {
      html = '<div class="globe-warn">' + T('该省/州暂无已收录的省州级物种。按当前规则，不展示国家级记录。', 'No province-level taxa are recorded here. Country-level records are intentionally not shown.') + '</div>';
    }
    listEl.innerHTML = html;
    var fi = document.getElementById('globeFilter');
    if (fi) fi.oninput = function(){ filterText = this.value; renderPanel(title, exact); };
    listEl.querySelectorAll('.globe-item').forEach(function(b){
      b.onclick = function(){
        var cn = b.getAttribute('data-cn');
        var tx = currentList.filter(function(x){ return x.cn === cn; })[0];
        if (tx) showDetail(tx);
      };
    });
  }

  function capColor(f){
    var p = f.properties || {};
    if (p.kind === 'prov') return 'rgba(78,138,98,.55)';
    return 'rgba(96,132,108,.42)';
  }
  function sideColor(f){
    var p = f.properties || {};
    return p.kind === 'prov' ? 'rgba(50,90,64,.55)' : 'rgba(20,42,55,.55)';
  }
  function applyFeatures(features){
    globe.polygonsData(features)
      .polygonAltitude(function(f){ return (f.properties && f.properties.kind === 'prov') ? 0.008 : 0.005; })
      .polygonCapColor(capColor)
      .polygonSideColor(sideColor)
      .polygonStrokeColor(function(){ return 'rgba(170,215,185,.35)'; })
      .polygonLabel(function(f){
        var p = f.properties || {};
        return (p.kind === 'prov' ? esc(p.name) + ' · ' + esc(countryName(featureIso(p), p.a3)) : esc(countryName(featureIso(p), p.name)));
      })
      .onPolygonClick(function(f){ selectFeature(f); });
  }

  function mergedProvinceFeatures(){
    var has = {};
    provinceFeatures.forEach(function(f){ has[featureIso(f.properties)] = 1; });
    var rest = countryFeatures.filter(function(f){ return !has[featureIso(f.properties)]; });
    return provinceFeatures.concat(rest);
  }

  function selectFeature(f){
    var p = f.properties || {};
    selectedKey = featureKey(f);
    showFallback = false;
    var iso = featureIso(p);
    var title = '';
    if (p.kind === 'prov'){
      selectedCountryIso = iso;
      title = (countryName(iso, p.a3) || '') + ' · ' + (p.name || '');
      renderPanel(title, provinceLookup(iso, p.name) || []);
      var _bb = document.getElementById('globeBack'); if (_bb) _bb.style.display = '';
    } else {
      title = countryName(iso, p.name) || p.name || '';
      selectedCountryIso = iso;
      var _h = document.getElementById('globePanelHead');
      var _l = document.getElementById('globeList');
      _h.innerHTML = '<div class="gph-title">' + esc(title) + '</div><div class="gph-sub">' + T('正在加载省界…', 'Loading provinces…') + '</div>';
      _l.innerHTML = '';
      setLoading(T('正在加载省界…', 'Loading provinces…'));
      loadProvincePack(iso).then(function(provs){
        setLoading(false);
        if (!provs.length){
          _h.innerHTML = '<div class="gph-title">' + esc(title) + '</div>';
          _l.innerHTML = '<div class="globe-warn">' + T('该国暂无省州级记录。按硬性条件，不展示国家级物种列表。', 'No province-level records for this country. Country-level taxa are not shown.') + '</div>';
          return;
        }
        var items = provs.map(function(pr){
          var name = (pr.properties && pr.properties.name) || '';
          return '<button type="button" class="globe-item" data-prov="' + esc(name) + '">' + esc(name) + '</button>';
        }).join('');
        _h.innerHTML = '<div class="gph-title">' + esc(title) + '</div>' +
          '<div class="gph-sub">' + T('选择省/州查看物种', 'Choose a province/state') + '</div>';
        _l.innerHTML = items || '<div class="globe-empty">' + T('暂无省州记录。', 'No province records.') + '</div>';
        _l.querySelectorAll('[data-prov]').forEach(function(btn){
          btn.onclick = function(){
            var n = this.getAttribute('data-prov');
            renderPanel(esc(title) + ' · ' + esc(n), provinceLookup(iso, n) || []);
          };
        });
        var _bb = document.getElementById('globeBack'); if (_bb) _bb.style.display = '';
      });
    }
    // 不在点击后重设 polygonCapColor：globe.gl 会重绘整球，导致海洋被填满
  }

  function initGlobe(){
    if (globe) return;
    var el = document.getElementById('globeViz');
    globe = Globe()(el);
    globe.backgroundColor('#08111c')
      .showAtmosphere(true)
      .atmosphereColor('#4a90d9')
      .atmosphereAltitude(0.18);
    try { globe.globeMaterial().color.set('#0d2233'); } catch(e){}
    try { globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5)); } catch(e){}
    globe.controls().autoRotate = false;
    globe.pointOfView({lat: 25, lng: 80, altitude: 2.3});
    applyFeatures(countryFeatures);
    window.__globe = globe;
    function resize(){
      var box = el.getBoundingClientRect();
      if (box.width && box.height) globe.width(box.width).height(box.height);
    }
    resize();
    window.addEventListener('resize', resize);
  }

  function openGlobe(){
    modal.classList.add('on');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    filterText = '';
    selectedKey = '';
    updateLabels();
    setLoading(T('正在加载地球…', 'Loading globe…'));
    (libLoaded ? Promise.resolve() : loadScript('../assets/globe/globe.gl.min.js').then(function(){ libLoaded = true; }))
      .then(function(){ return ensureBase(); })
      .then(function(){
        mode = 'province';
        initGlobe(); updateLabels(); setLoading(false);
        if (globe && globe.resumeAnimation) globe.resumeAnimation();
        if (globe && globe.controls) globe.controls().autoRotate = false;
        var _mb = document.getElementById('globeMode');
        if (_mb) _mb.style.display = 'none';
        setLoading(false);
        var _h = document.getElementById('globePanelHead');
        if (_h) _h.innerHTML = '<div class="globe-empty">' + T('先点国家展开省州，再点省/州查看物种。只展示省州级记录。', 'Click a country to reveal provinces, then click a province to see taxa. Only province-level records are shown.') + '</div>';
        document.getElementById('globeList').innerHTML = '';
      })
      .catch(function(e){
        setLoading(false);
        document.getElementById('globePanelHead').innerHTML = '<div class="globe-empty">' + esc(T('3D 地球加载失败，请刷新后重试。', 'Failed to load 3D globe. Please refresh.')) + '</div>';
      });
  }
  function closeGlobe(){
    modal.classList.remove('on');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (globe && globe.controls) globe.controls().autoRotate = false;
    if (globe && globe.pauseAnimation) globe.pauseAnimation();
  }

  document.addEventListener('visibilitychange', function(){
    if (!globe) return;
    if (document.hidden){ if (globe.pauseAnimation) globe.pauseAnimation(); }
    else if (modal.classList.contains('on')){ if (globe.resumeAnimation) globe.resumeAnimation(); }
  });
  updateLabels();
  var _langBtn = document.getElementById('langToggle');
  if (_langBtn) _langBtn.addEventListener('click', function(){ setTimeout(updateLabels, 80); });
  btn.addEventListener('click', openGlobe);
  function backToCountries(){
    selectedKey = '';
    selectedCountryIso = '';
    if (!globe) return;
    applyFeatures(countryFeatures);
    var _bb = document.getElementById('globeBack'); if (_bb) _bb.style.display = 'none';
    document.getElementById('globePanelHead').innerHTML = '<div class="globe-empty">' + T('点击国家展开省州，再点省/州查看物种。', 'Click a country to reveal provinces, then click a province.') + '</div>';
    document.getElementById('globeList').innerHTML = '';
  }
  var _gback = document.getElementById('globeBack');
  if (_gback) _gback.addEventListener('click', backToCountries);
  document.getElementById('globeClose').addEventListener('click', closeGlobe);
  modal.addEventListener('click', function(e){ if (e.target === modal) closeGlobe(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && modal.classList.contains('on')) closeGlobe(); });
  document.getElementById('globeMode').addEventListener('click', function(){
    if (!globe) return;
    if (mode === 'country'){
      setLoading(T('正在加载省州边界…', 'Loading provinces…'));
      ensureAdmin().then(function(){
        mode = 'province';
        selectedKey = '';
        applyFeatures(mergedProvinceFeatures());
        updateLabels();
        setLoading(false);
      }).catch(function(){ setLoading(false); });
    } else {
      mode = 'country';
      selectedKey = '';
      applyFeatures(countryFeatures);
      updateLabels();
      document.getElementById('globePanelHead').innerHTML = '<div class="globe-empty">' + T('点击国家查看物种；切到省州模式可点击省/州。', 'Click a country; switch to province mode for provinces.') + '</div>';
      document.getElementById('globeList').innerHTML = '';
    }
  });
})();
