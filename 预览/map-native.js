
(function(){
  var D = (typeof DIST_LEVEL0 !== 'undefined') ? DIST_LEVEL0 : {};
  var DS = (typeof DIST_SUBS !== 'undefined') ? DIST_SUBS : {};
  var PROV = (typeof DIST_PROV !== 'undefined') ? DIST_PROV : {};
  var NAME2ISO = {};
  try {
    Object.keys(COUNTRY_NAMES || {}).forEach(function(k){
      var zh = (COUNTRY_NAMES[k] || {}).zh;
      if (zh) NAME2ISO[zh] = k;
    });
  } catch(e){}
  var LAND = (typeof DIST_LAND !== 'undefined') ? DIST_LAND : {paths:[]};
  var CONT = (typeof DIST_CONT !== 'undefined') ? DIST_CONT : {continents:{}};
  var GEO = (typeof DIST_GEO !== 'undefined') ? DIST_GEO : {w:1000,h:493.6,y60:42,yn55:431,scale:188,xmin:-2.66,ymax:1.32};
  var CONT_CN = {AFRICA:'非洲',ASIA:'亚洲',EUROPE:'欧洲',NORTH_AMERICA:'北美洲',SOUTH_AMERICA:'南美洲',OCEANIA:'大洋洲',ANTARCTICA:'南极洲'};
  var CTRY_CN = {CN:'中国',JP:'日本',IN:'印度',RU:'俄罗斯',US:'美国',CA:'加拿大',MX:'墨西哥',BR:'巴西',AR:'阿根廷',CL:'智利',AU:'澳大利亚',NZ:'新西兰',ZA:'南非',KE:'肯尼亚',TZ:'坦桑尼亚',MG:'马达加斯加',ID:'印度尼西亚',MY:'马来西亚',TH:'泰国',NO:'挪威',SE:'瑞典',FI:'芬兰',IS:'冰岛',GL:'格陵兰',DK:'丹麦',DE:'德国',FR:'法国',GB:'英国',ES:'西班牙',IT:'意大利',PL:'波兰',NL:'荷兰',BE:'比利时',CH:'瑞士',AT:'奥地利',PT:'葡萄牙',GR:'希腊',TR:'土耳其',IR:'伊朗',SA:'沙特阿拉伯',EG:'埃及',ET:'埃塞俄比亚',NG:'尼日利亚',CD:'刚果（金）',ZM:'赞比亚',BW:'博茨瓦纳',NA:'纳米比亚',PE:'秘鲁',CO:'哥伦比亚',VE:'委内瑞拉',EC:'厄瓜多尔',BO:'玻利维亚',PY:'巴拉圭',UY:'乌拉圭',CR:'哥斯达黎加',PA:'巴拿马',GT:'危地马拉',PH:'菲律宾',VN:'越南',LA:'老挝',KH:'柬埔寨',MM:'缅甸',BD:'孟加拉国',NP:'尼泊尔',BT:'不丹',LK:'斯里兰卡',MN:'蒙古',KZ:'哈萨克斯坦',AQ:'南极洲',FK:'福克兰群岛',SJ:'斯瓦尔巴',UM:'美国本土外小岛',LU:'卢森堡'};
  try { Object.keys(COUNTRY_NAMES||{}).forEach(function(k){ if (!CTRY_CN[k]) CTRY_CN[k] = COUNTRY_NAMES[k].zh; }); } catch(e){}
  var modal = document.getElementById('distModal');
  if (!modal) return;
  var svg = document.getElementById('distSvg');
  var titleEl = document.getElementById('distTitle');
  var laEl = document.getElementById('distLa');
  var legendEl = document.getElementById('distLegend');
  var bodyEl = document.getElementById('distBody');
  var current = null;

  function toPx(lon, lat){
    var A1=1.340264,A2=-0.081106,A3=0.000893,A4=0.003796;
    var lam=lon*Math.PI/180, phi=Math.max(-89.9,Math.min(89.9,lat))*Math.PI/180;
    var t=Math.asin(Math.sqrt(3)/2*Math.sin(phi)), t2=t*t;
    var denom=3*(9*A4*Math.pow(t2,4)+7*A3*Math.pow(t2,3)+3*A2*t2+A1);
    var x=2*Math.sqrt(3)*lam*Math.cos(t)/denom;
    var y=t*(A1+A2*t2+A3*t2*t2+A4*Math.pow(t2,3));
    return [(x-GEO.xmin)*GEO.scale, (GEO.ymax-y)*GEO.scale];
  }

  function buildBase(){
    var html = '<rect x="0" y="0" width="'+GEO.w+'" height="'+GEO.h+'" fill="#DCE9F0"></rect>' +
      '<defs><clipPath id="distClipA"><rect x="0" y="0" width="'+GEO.w+'" height="'+GEO.y60.toFixed(1)+'"></rect></clipPath>' +
      '<clipPath id="distClipB"><rect x="0" y="'+GEO.yn55.toFixed(1)+'" width="'+GEO.w+'" height="'+(GEO.h-GEO.yn55).toFixed(1)+'"></rect></clipPath></defs>' +
      '<g fill="#EFEDE4" stroke="#D8D4C6" stroke-width="0.6">' + LAND.paths.map(function(d){return '<path d="'+d+'"/>';}).join('') + '</g>' +
      '<g id="distConts"></g><g id="distCountries"></g><g id="distCmpLayer"></g><g id="distDots"></g>';
    svg.innerHTML = html;
    var host = svg.querySelector('#distConts');
    Object.keys(CONT.continents || {}).forEach(function(k){
      var g = document.createElementNS('http://www.w3.org/2000/svg','g');
      g.setAttribute('class','dcont'); g.dataset.k = k;
      g.innerHTML = CONT.continents[k].map(function(d){return '<path d="'+d+'"/>';}).join('');
      host.appendChild(g);
    });
    var style = document.createElement('style');
    style.textContent = '.dcont{fill:#C9DCCB;opacity:.55}.dcont.on{fill:#5E9A6E;opacity:.82}' +
      '.dcountry{fill:#4E8A62;opacity:.9;stroke:#3E6B4F;stroke-width:.4}' +
      '.dcountry.approx{fill:#8FBF9A;opacity:.55;stroke:#3E6B4F;stroke-width:.8;stroke-dasharray:2.2 1.6}' +
      '.dcont.on.hist{fill:#9C8E7C}.dcont.on.marine{fill:#4C8BA8}.dcont.on.sparse{opacity:.45}' +
      '.ddot{fill:#3E6B4F;stroke:#fff;stroke-width:2}.ddot.hist{fill:#8A7B6A}' +
      '.dlabel{font-size:12px;fill:#2F4A3A;font-weight:600}';
    svg.appendChild(style);
  }

  function render(sp){
    current = sp;
    var _isSub = !!sp.parent;
    titleEl.textContent = sp.cn + (sp.ext ? '（已灭绝 · 历史记录）' : '');
    laEl.textContent = sp.la + (_isSub ? ' · 亚种' : (' · ' + (sp.fam || '') + (sp.marine ? ' · 海洋' : '')));
    var hasPoints = (sp.points || []).length > 0;
    var provItems = (sp.provItems && sp.provItems.length) ? sp.provItems
      : ((typeof DIST_PROV !== 'undefined' && DIST_PROV[sp.cn]) ? DIST_PROV[sp.cn] : null);
    var _polarMode = !!sp.polar;
    var _marineLayer = !!sp.marine || _polarMode;
    var _ctryFill = (sp.countryFill || []).slice();
    var _approxProv = [];
    if (!_ctryFill.length && sp.marine && !hasPoints && sp.countries) _ctryFill = Object.keys(sp.countries);
    var hasCountries = !hasPoints && !_polarMode && (_ctryFill.length > 0 || !!provItems);
    var clip = sp.polar === 'arctic' ? 'url(#distClipA)' : (sp.polar === 'antarctic' ? 'url(#distClipB)' : '');
    var ctryLayer = svg.querySelector('#distCountries');
    if (ctryLayer){
      ctryLayer.innerHTML = '';
      if (hasCountries){
        var CTRY = (typeof DIST_CTRY !== 'undefined') ? DIST_CTRY : {};
        var PMAP = (typeof DIST_PROVMAP !== 'undefined') ? DIST_PROVMAP : {countries:{}, provinces:{}};
        var PPATH = (typeof DIST_PROVPATHS !== 'undefined') ? DIST_PROVPATHS : {};
        var addPath = function(d, approx){
          if (!d) return;
          var pth = document.createElementNS('http://www.w3.org/2000/svg','path');
          pth.setAttribute('d', d);
          pth.setAttribute('class', 'dcountry' + (approx ? ' approx' : ''));
          if (clip) pth.setAttribute('clip-path', clip);
          ctryLayer.appendChild(pth);
        };
        if (provItems && provItems.length){
          var covered = {};
          provItems.forEach(function(it){
            if (it.indexOf('·') >= 0){
              var parts = it.split('·');
              var iso = (PMAP.countries || {})[parts[0]];
              if (iso) covered[iso] = 1;
              var en = (PMAP.provinces || {})[it];
              if (iso && en && PPATH[iso] && PPATH[iso][en]){ addPath(PPATH[iso][en]); return; }
              if (iso && CTRY[iso]){
                addPath(CTRY[iso], true);
                _approxProv.push(it);
              }
            } else {
              var iso2 = (PMAP.countries || {})[it];
              if (iso2) covered[iso2] = 1;
              if (iso2 && CTRY[iso2]) addPath(CTRY[iso2]);
            }
          });
          // 省州条目只覆盖部分国家时，其余国家记录仍按国家级补画，避免漏国
          _ctryFill.forEach(function(iso){
            if (!covered[iso] && CTRY[iso]) addPath(CTRY[iso]);
          });
        } else {
          _ctryFill.forEach(function(iso){ addPath(CTRY[iso]); });
        }
      }
    }
    Object.keys(CONT.continents || {}).forEach(function(k){
      var g = svg.querySelector('.dcont[data-k="'+k+'"]');
      if (!g) return;
      var on = !hasPoints && !hasCountries && !!(sp.continents || {})[k];
      g.classList.toggle('on', on);
      g.classList.toggle('hist', !!sp.ext);
      g.classList.toggle('marine', _marineLayer);
      g.classList.toggle('sparse', sp.status === 'sparse');
      if (on && clip) g.setAttribute('clip-path', clip); else g.removeAttribute('clip-path');
    });
    var dots = svg.querySelector('#distDots');
    dots.innerHTML = (sp.points || []).map(function(p){
      var xy = toPx(p[0], p[1]);
      return '<circle class="ddot'+(sp.ext?' hist':'')+'" cx="'+xy[0].toFixed(1)+'" cy="'+xy[1].toFixed(1)+'" r="6.5"></circle>' +
        '<text class="dlabel" x="'+(xy[0]+10).toFixed(1)+'" y="'+(xy[1]+4).toFixed(1)+'">'+p[2]+'</text>';
    }).join('');
    var cs = Object.keys(sp.continents || {});
    var _provMode = !!provItems || !!sp.provOnly;
    var status = sp.type === 'manual' ? '<span class="dist-tag">文献分布 <span class="ui-en">/ Literature</span></span>' : sp.status === 'ok' ? '<span class="dist-tag ok">记录充足 <span class="ui-en">/ Records</span></span>'
      : sp.status === 'sparse' ? '<span class="dist-tag warn">记录稀少 <span class="ui-en">/ Sparse</span></span>'
      : '<span class="dist-tag warn">暂无记录 <span class="ui-en">/ None</span></span>';
    var legend = _provMode ? '<span class="dist-tag">文献校核 <span class="ui-en">/ Literature</span></span>' : status;
    if (_isSub && !_provMode) legend += '<span class="dist-tag">亚种级记录 <span class="ui-en">/ Subspecies</span></span>';
    if (sp.ext) legend += '<span class="dist-tag hist">历史记录 <span class="ui-en">/ Historical</span></span>';
    if (hasPoints) legend += '<span class="dist-tag">点标记 <span class="ui-en">/ Points</span></span>';
    var _PM = (typeof PMAP !== 'undefined' && PMAP) ? PMAP : {countries:{}, provinces:{}};
    var _PP = (typeof PPATH !== 'undefined' && PPATH) ? PPATH : {};
    var _provShaded = false;
    var _provCtry = [];
    if (provItems && provItems.length){
      provItems.forEach(function(it){
        var iso = '';
        if (it.indexOf('·') >= 0){
          var parts = it.split('·');
          iso = (_PM.countries || {})[parts[0]];
          var en = (_PM.provinces || {})[it];
          if (iso && en && _PP[iso] && _PP[iso][en]) _provShaded = true;
        } else {
          iso = (_PM.countries || {})[it];
        }
        if (iso && _provCtry.indexOf(iso) < 0) _provCtry.push(iso);
      });
    }
    if (provItems && provItems.length && !_polarMode && _provShaded){
      legend += '<span class="dist-tag">省/州着色 <span class="ui-en">/ Provinces</span></span>';
      if (_approxProv.length) legend += '<span class="dist-tag warn">虚线=无省界轮廓 <span class="ui-en">/ Approx. country outline</span></span>';
    } else if (provItems && provItems.length && !_polarMode){
      legend += '<span class="dist-tag">省/州（按国家着色）<span class="ui-en"> / Provinces (country-level)</span></span>';
      if (_provCtry.length){
        legend += '<span class="dist-tag">国家级着色 <span class="ui-en">/ Country</span>：' +
          _provCtry.map(function(x){ return (window.__LANG === 'en') ? (((COUNTRY_NAMES[x]||{}).en) || CTRY_CN[x] || x) : (CTRY_CN[x] || x); }).join('、') + '</span>';
      }
    } else if (hasCountries){
      var CN_NAMES = {IN:'印度', LK:'斯里兰卡', AU:'澳大利亚', JP:'日本', MX:'墨西哥', RU:'俄罗斯', US:'美国', CA:'加拿大', GL:'格陵兰', DE:'德国', DK:'丹麦', SE:'瑞典', NO:'挪威', FI:'芬兰', IS:'冰岛'};
      var _iso2cn = {};
      try { Object.keys((PMAP && PMAP.countries) || {}).forEach(function(cn){ _iso2cn[(PMAP.countries)[cn]] = cn; }); } catch(e){}
      legend += '<span class="dist-tag">国家级着色 <span class="ui-en">/ Country</span>：' + _ctryFill.map(function(x){ return (window.__LANG === 'en') ? (((COUNTRY_NAMES[x]||{}).en) || CTRY_CN[x] || x) : (CTRY_CN[x] || CN_NAMES[x] || _iso2cn[x] || x); }).join('、') + '</span>';
    }
    if (_marineLayer && !hasCountries && !hasPoints) legend += '<span class="dist-tag">海洋/海冰 <span class="ui-en">/ Sea ice</span></span>';
    if (sp.polar === 'arctic') legend += '<span class="dist-tag">北极圈以北着色 <span class="ui-en">/ North of Arctic Circle</span></span>';
    if (sp.polar === 'antarctic') legend += '<span class="dist-tag">南极圈附近着色 <span class="ui-en">/ Antarctic region</span></span>';
    if (sp.cn === '华南虎') legend += '<span class="dist-tag hist">历史分布 <span class="ui-en">/ Historical range</span></span>';
    legendEl.innerHTML = legend;
    var conts = (provItems && provItems.length) ? '<span class="dist-tag">省/州范围（见地图）</span>'
      : hasCountries ? '<span class="dist-tag">国家范围（见地图）</span>'
      : hasPoints ? '<span class="dist-tag">局部记录（见地图点）</span>'
      : cs.length ? cs.map(function(k){ return '<span class="dist-tag">'+(CONT_CN[k]||k)+'</span>'; }).join('')
      : '<span class="dist-tag">无大区数据</span>';
    var ctryKeys = (_isSub ? Object.keys(sp.countries || {}) : (sp.countryFill || []).slice()).sort(function(a,b){ return ((sp.countries||{})[b]||0)-((sp.countries||{})[a]||0); });
    var shown = ctryKeys.slice(0,10);
    var ctryHtml = '';
    if (shown.length){
      ctryHtml = '<div class="row dist-ctry"><b>国家/地区 <span class="ui-en">Country</span>：</b>' +
        shown.map(function(k){ return '<span class="dist-tag">'+((window.__LANG === 'en') ? (((COUNTRY_NAMES[k]||{}).en) || CTRY_CN[k] || k) : (CTRY_CN[k] || k))+'</span>'; }).join('') +
        (ctryKeys.length > shown.length ? '<button type="button" class="dist-more" data-all="1">展开全部 '+ctryKeys.length+' 个</button>' : '') +
        '</div>';
    }
    var noteRow = '';
    if (typeof DIST_NOTES !== 'undefined' && DIST_NOTES[sp.cn]){
      noteRow = '<div class="row" style="color:#8A6B2F;background:#FBF7EC;border-radius:8px;padding:6px 10px">' +
        DIST_NOTES[sp.cn] + '</div>';
    }
    var parkRow = '';
    if (typeof DIST_PARKS !== 'undefined' && DIST_PARKS[sp.cn]){
      parkRow = '<div class="row"><b>代表性种群/保护区 <span class="ui-en">Parks</span>：</b>' +
        DIST_PARKS[sp.cn].map(function(x){ return '<span class="dist-tag">' + x + '</span>'; }).join('') + '</div>';
    }
    var provRow = '';
    if (provItems && provItems.length){
      provRow = '<div class="row"><b>省/州 <span class="ui-en">Province</span>（文献校核）：</b>' +
        provItems.map(function(p){ return '<span class="dist-tag">' + p + '</span>'; }).join('') + '</div>';
    }
    bodyEl.innerHTML = '<div class="row"><b>大区 <span class="ui-en">Region</span>：</b>' + conts + '</div>' + provRow + parkRow + noteRow + ctryHtml +
      (sp.provOnly ? '<div class="row">数据：文献校核（省/州分布），未统计 GBIF 记录数</div>'
                     : '<div class="row">GBIF 记录 <span class="ui-en">Records</span>：' + (sp.count||0).toLocaleString() + ' 条（仅统计 CC0 / CC BY 许可）</div>') +
      (!_isSub ? '<div class="row" style="color:#6F7C84;font-size:12px">' + (provItems && provItems.length ? '种级图优先按省/州着色；无省界轮廓的省/州用虚线国家轮廓近似。' : (hasCountries ? '种级图按国家着色；省/州级分布仅在已校核数据中提供。' : '种级图只汇总到大区；暂无国家数据。')) + '</div>' : '') +
      (_approxProv.length ? '<div class="dist-note">以下省/州暂无省界轮廓，地图用虚线国家轮廓近似，不代表该省全境：' + _approxProv.join('、') + '。</div>' : '') +
      '<div class="dist-note">' + (sp.note ? '说明：' + sp.note + '。' : '') + ((_isSub || sp.provOnly) ? '所属种：' + (sp.parent || '') + '。' : '') +
      (sp.provOnly ? (_provShaded ? '本图为省/州级文献校核分布。' : '本图列出文献校核的省/州，但该地区暂无省界轮廓，地图按国家着色。') : (_isSub ? (sp.auto ? '亚种级记录来自 GBIF 自动汇总（记录数≥100、主国家占比≥70%），未逐条文献校核。' : '亚种级记录已按文献分布范围校核（剔除动物园/引入记录）。') : '')) +
      (sp.provOnly ? '' : (sp.type === 'manual' ? '分布范围按文献记述，不代表连续分布。' : (hasCountries ? '国家为「记录存在」汇总，不代表连续分布；已按栖息地文字与海洋/极地规则基础清洗。' : '大区为「记录存在」汇总，不代表连续分布；已按栖息地文字与海洋/极地规则基础清洗。'))) +
      (sp.type === 'manual' ? '数据来源：文献记述校核。' : ((provItems && provItems.length) ? '数据来源：文献校核 + 省界数据。' : '数据来源：GBIF occurrence。')) +
      '底图不含国界。' +
      ((provItems && provItems.length) ? '省界数据覆盖中/印/俄/美/加/巴西/南非/印尼/澳/伊朗/沙特/也门/阿曼/肯尼亚/坦桑尼亚；其余国家按国家着色。' : '') + '</div>';
    bodyEl.querySelectorAll('.dist-more').forEach(function(b){
      b.onclick = function(){ b.remove(); };
    });
  }

  // ---------- 分布对比 ----------
  function nodeByName(cn){
    for (var i = 0; i < IDX.length; i++){ if (IDX[i].cn === cn) return IDX[i]; }
    return null;
  }
  var CMP = { cn: '', entry: null };
  var cmpNum = 0;
  function resolveEntry(name){
    if (DS[name]) return DS[name];
    if (D[name]) return D[name];
    if (typeof DIST_PROV !== 'undefined' && DIST_PROV[name]){
      var nd = nodeByName(name) || {};
      var par = nd.pid != null ? BYID[nd.pid] : null;
      return { cn: name, la: nd.la || '', parent: par ? par.cn : '', fam: '',
        ext: !!nd.ext, marine: false, provOnly: true, status: 'ok', count: null,
        continents: {}, countries: {}, points: [], countryFill: [], polar: '' };
    }
    return null;
  }
  function subEntriesOf(name){
    var out = [];
    Object.keys(DS).concat(Object.keys(DIST_PROV || {})).forEach(function(k){
      var e = DS[k];
      if (!e && typeof DIST_PROV !== 'undefined' && DIST_PROV[k]){ var _n = nodeByName(k); e = { parent: _n && BYID[_n.pid] ? BYID[_n.pid].cn : '' }; }
      if (!e) return;
      if (e.parent === name && out.indexOf(k) < 0) out.push(k);
    });
    return out;
  }
  function appendCmpShape(sp, layer){
    var hasPoints = (sp.points || []).length > 0;
    var prov = (typeof DIST_PROV !== 'undefined' && DIST_PROV[sp.cn]) ? DIST_PROV[sp.cn] : null;
    var hasCountries = !hasPoints && ((sp.countryFill || []).length > 0 || !!prov);
    var clip = sp.polar === 'arctic' ? 'url(#distClipA)' : (sp.polar === 'antarctic' ? 'url(#distClipB)' : '');
    var add = function(d, hist, marine){
      if (!d) return;
      var el = document.createElementNS('http://www.w3.org/2000/svg','path');
      el.setAttribute('d', d);
      el.setAttribute('class', 'dcompare' + (hist ? ' hist' : '') + (marine ? ' marine' : ''));
      if (clip) el.setAttribute('clip-path', clip);
      layer.appendChild(el);
    };
    var CTRY = (typeof DIST_CTRY !== 'undefined') ? DIST_CTRY : {};
    var PMAP = (typeof DIST_PROVMAP !== 'undefined') ? DIST_PROVMAP : {countries:{}, provinces:{}};
    var PPATH = (typeof DIST_PROVPATHS !== 'undefined') ? DIST_PROVPATHS : {};
    if (prov && prov.length){
      prov.forEach(function(it){
        if (it.indexOf('·') >= 0){
          var parts = it.split('·'), iso = (PMAP.countries || {})[parts[0]], en = (PMAP.provinces || {})[it];
          if (iso && en && PPATH[iso] && PPATH[iso][en]) return add(PPATH[iso][en], sp.ext, sp.marine);
          if (iso && CTRY[iso]) return add(CTRY[iso], sp.ext, sp.marine);
        } else {
          var iso2 = (PMAP.countries || {})[it];
          if (iso2 && CTRY[iso2]) add(CTRY[iso2], sp.ext, sp.marine);
        }
      });
    } else if (hasCountries){
      (sp.countryFill || []).forEach(function(iso){ add(CTRY[iso], sp.ext, sp.marine); });
    } else {
      Object.keys(sp.continents || {}).forEach(function(k){
        if (!(CONT.continents || {})[k]) return;
        (CONT.continents[k] || []).forEach(function(d){
          var el = document.createElementNS('http://www.w3.org/2000/svg','path');
          el.setAttribute('d', d);
          el.setAttribute('class', 'dcompare' + (sp.ext ? ' hist' : '') + (sp.marine ? ' marine' : ''));
          if (clip) el.setAttribute('clip-path', clip);
          layer.appendChild(el);
        });
      });
    }
    // 点
    var dotsLayer = svg.querySelector('#distDots');
    (sp.points || []).forEach(function(p){
      var xy = toPx(p[0], p[1]);
      var c = document.createElementNS('http://www.w3.org/2000/svg','circle');
      c.setAttribute('cx', xy[0].toFixed(1)); c.setAttribute('cy', xy[1].toFixed(1));
      c.setAttribute('r', '5.5'); c.setAttribute('class', 'dcompare dot');
      dotsLayer.appendChild(c);
    });
  }
  function paintCompare(name){
    var layer = svg.querySelector('#distCmpLayer');
    if (!layer) return;
    layer.innerHTML = '';
    var _dotLayer = svg.querySelector('#distDots');
    if (_dotLayer && _dotLayer.querySelectorAll){
      Array.prototype.slice.call(_dotLayer.querySelectorAll('.dot.dcompare')).forEach(function(x){ x.remove(); });
    }
    var entry = resolveEntry(name);
    if (!entry){ cmpMsg('没有找到该名称的分布数据 / Not found'); return; }
    CMP.cn = name; CMP.entry = entry;
    appendCmpShape(entry, layer);
    var legend = document.getElementById('distLegend');
    var tag = document.createElement('span');
    tag.className = 'dist-tag'; tag.id = 'distCmpTag';
    tag.style.borderColor = '#D08A3E'; tag.style.color = '#8A5A1F';
    tag.textContent = '对比 ' + name;
    var old = document.getElementById('distCmpTag'); if (old) old.remove();
    legend.appendChild(tag);
    var _p = document.getElementById('distCmpPanel');
    if (_p){ _p.classList.remove('on'); }
    var _b = document.getElementById('distCmpBtn'); if (_b) _b.style.display = '';
  }
  function clearCompare(){
    var layer = svg.querySelector('#distCmpLayer'); if (layer) layer.innerHTML = '';
    var t = document.getElementById('distCmpTag'); if (t) t.remove();
    var dots = svg.querySelector('#distDots');
    if (dots) [...dots.querySelectorAll('.dot.dcompare')].forEach(function(x){ x.remove(); });
    CMP.cn = ''; CMP.entry = null; cmpMsg('');
    var chips = document.getElementById('distCmpChips'); if (chips) chips.innerHTML = '';
  }
  function cmpMsg(t){ var el = document.getElementById('distCmpMsg'); if (el) el.textContent = t || ''; }
  function pickCompare(name){
    var nd = nodeByName(name);
    if (nd && nd.rk === 5){
      var subs = subEntriesOf(name);
      if (subs.length){
        var chips = document.getElementById('distCmpChips');
        chips.innerHTML = '<span style="font-size:11.5px;color:#6F7C84;width:100%">该种有亚种，请选择要对比的亚种 / Pick a subspecies：</span>' +
          subs.map(function(x){ return '<button type="button" data-sub="' + aEsc(x) + '">' + x + '</button>'; }).join('');
        chips.querySelectorAll('button[data-sub]').forEach(function(b){
          b.onclick = function(){ paintCompare(b.dataset.sub); chips.innerHTML = ''; cmpMsg(''); };
        });
        cmpMsg('已列出亚种，点选其一 / Pick one below');
        return;
      }
    }
    paintCompare(name);
  }
  function initCompare(){
    var btn = document.getElementById('distCmpBtn');
    var panel = document.getElementById('distCmpPanel');
    var input = document.getElementById('distCmpInput');
    var list = document.getElementById('distCmpList');
    if (!btn || !panel) return;
    var names = Object.keys(D).concat(Object.keys(DS));
    if (typeof DIST_PROV !== 'undefined') names = names.concat(Object.keys(DIST_PROV));
    names = names.filter(function(v, i, a){ return names.indexOf(v) === i; });
    list.innerHTML = names.slice(0, 400).map(function(n){ return '<option value="' + aEsc(n) + '">'; }).join('');
    function closePanel(){ panel.classList.remove('on'); btn.style.display = ''; }
    btn.onclick = function(){ panel.classList.add('on'); btn.style.display = 'none'; input.focus(); };
    var closeBtn = document.getElementById('distCmpClose');
    if (closeBtn) closeBtn.onclick = closePanel;
    document.getElementById('distCmpGo').onclick = function(){
      var v = (input.value || '').trim();
      if (!v){ cmpMsg('请输入名称 / Enter a name'); return; }
      if (resolveEntry(v)){ cmpMsg(''); pickCompare(v); return; }
      var cands = [], seen = {};
      if (typeof matches === 'function'){
        var m = matches(v), arr = [];
        (m.exact || []).forEach(function(x){ arr.push(x); });
        (m.scored || []).forEach(function(x){ if (x.score >= 20) arr.push(x.n); });
        var q = v.toLowerCase();
        arr.forEach(function(nd){
          if (!nd || seen[nd.cn]) return;
          var n = nodeByName(nd.cn);
          if (!n) return;
          if (n.rk !== 5 && n.rk !== 6) return;
          if (!resolveEntry(n.cn)) return;
          var ok = false;
          if ((n.cn || '').indexOf(v) >= 0) ok = true;
          if (!ok && (n.en || '').toLowerCase().indexOf(q) >= 0) ok = true;
          if (!ok && (n.la || '').toLowerCase().indexOf(q) >= 0) ok = true;
          var py = (typeof PY_INDEX !== 'undefined' && PY_INDEX[n.cn]) || '';
          if (!ok && py && String(py).toLowerCase().indexOf(q) >= 0) ok = true;
          if (ok){
            if (n.rk === 5){
              var subs = subEntriesOf(n.cn).filter(function(x){ return !!resolveEntry(x); });
              if (subs.length){ subs.forEach(function(x){ if (!seen[x]){ seen[x] = 1; cands.push(x); } }); return; }
            }
            if (!seen[n.cn]){ seen[n.cn] = 1; cands.push(n.cn); }
          }
        });
      }
      if (!cands.length){ clearCompare(); cmpMsg('没有找到该名称的分布数据 / No data found'); return; }
      if (cands.length === 1){ cmpMsg(''); pickCompare(cands[0]); return; }
      var chips = document.getElementById('distCmpChips');
      chips.innerHTML = '<span style="font-size:11.5px;color:#6F7C84;width:100%">匹配到多个，请选择 / Multiple matches：</span>' +
        cands.slice(0, 12).map(function(c){
          return '<button type="button" data-c="' + aEsc(c) + '">' + esc(c) + '</button>';
        }).join('');
      chips.querySelectorAll('button[data-c]').forEach(function(b){
        b.onclick = function(){ chips.innerHTML = ''; cmpMsg(''); pickCompare(b.dataset.c); };
      });
      cmpMsg('');
    };
    input.addEventListener('keydown', function(e){ if (e.key === 'Enter'){ e.preventDefault(); document.getElementById('distCmpGo').click(); } });
    document.getElementById('distCmpClear').onclick = function(){ clearCompare(); cmpMsg(''); closePanel(); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initCompare); else initCompare();

  function speciesAggregate(cn){
    var base = D[cn] || null;
    var nd = nodeByName ? nodeByName(cn) : null;
    if (!nd) return base;
    var kids = (nd.children || []).filter(function(c){ return c.rk === 6; });
    var hasKidMap = kids.some(function(k){ return !!DS[k.cn] || !!PROV[k.cn]; }) || !!PROV[cn];
    if (!base && !hasKidMap) return null;
    var merged = base ? JSON.parse(JSON.stringify(base)) : {
      cn: cn, la: nd.la || '', parent: '', fam: '', ext: !!nd.ext, marine: false,
      status: 'ok', count: 0, continents: {}, countries: {}, countryFill: [], points: [], polar: ''
    };
    if ((!kids.length && !PROV[cn]) || !hasKidMap) return merged;
    var countries = merged.countries || {};
    var fills = {};
    (merged.countryFill || []).forEach(function(cc){ fills[cc] = 1; });
    var count = merged.count || 0;
    kids.forEach(function(k){
      var s = DS[k.cn];
      if (!s) return;
      Object.keys(s.countries || {}).forEach(function(cc){ countries[cc] = (countries[cc] || 0) + s.countries[cc]; });
      (s.countryFill || []).forEach(function(cc){ fills[cc] = 1; });
      count += s.count || 0;
    });
    // 省/州记录保留精度：有省界轮廓的画省，国家名的才整国着色
    var provItems = [];
    var seenProv = {};
    function addProv(list){
      (list || []).forEach(function(entry){
        var it = String(entry);
        if (seenProv[it]) return;
        seenProv[it] = 1;
        provItems.push(it);
        var parts = it.split('·');
        var nm = parts[0].trim();
        var iso = NAME2ISO[nm] || (parts.length === 1 ? (function(){
          var ks = Object.keys(NAME2ISO);
          for (var z = 0; z < ks.length; z++){ if (ks[z] === nm || (COUNTRY_NAMES[NAME2ISO[ks[z]]] || {}).zh === nm) return NAME2ISO[ks[z]]; }
          return '';
        })() : '');
        if (!iso) return;
        countries[iso] = (countries[iso] || 0) + 1;
        // 只有「国家名」条目才整国着色；「国家·省」交给省界渲染
        if (parts.length === 1) fills[iso] = 1;
      });
    }
    if (PROV[cn]) addProv(PROV[cn]);
    kids.forEach(function(k){ if (PROV[k.cn]) addProv(PROV[k.cn]); });
    if (provItems.length) merged.provItems = provItems;
    merged.countries = countries;
    merged.countryFill = Object.keys(fills);
    merged.count = count;
    return merged;
  }
  function openDist(cn, speciesOnly){
    // 硬性规则：没有省州级数据不提供分布图
    if (typeof DIST_PROV === 'undefined' || !DIST_PROV[cn] || !DIST_PROV[cn].length) return;
    var sp = speciesOnly ? speciesAggregate(cn) : (DS[cn] || D[cn]);
    if (!sp && typeof DIST_PROV !== 'undefined' && DIST_PROV[cn]){
      var nd = nodeByName(cn) || {};
      var par = nd.pid != null ? BYID[nd.pid] : null;
      sp = {
        cn: cn, la: nd.la || '', parent: par ? par.cn : '', fam: '',
        ext: !!nd.ext, marine: false, provOnly: true, status: 'ok', count: null,
        continents: {}, countries: {}, points: [], countryFill: [], polar: '',
      };
    }
    if (!sp) return;
    if (!svg.querySelector('.dcont')) buildBase();
    clearCompare();
    render(sp);
    modal.classList.add('on');
    document.body.style.overflow = 'hidden';
    try {
      if (history.replaceState){
        var u = new URL(location.href);
        u.searchParams.set('sp', cn);
        history.replaceState(null, '', u.pathname + '?' + u.searchParams.toString());
      }
    } catch(e){}
  }
  function closeDist(){
    modal.classList.remove('on');
    document.body.style.overflow = '';
    try {
      if (history.replaceState){
        var u2 = new URL(location.href);
        u2.searchParams.delete('sp');
        history.replaceState(null, '', u2.pathname + (u2.search ? '?' + u2.searchParams.toString() : ''));
      }
    } catch(e){}
  }
  window.speciesMapAvailable = function(cn){
    if (D[cn] && D[cn].status !== 'none') return true;
    var nd = nodeByName ? nodeByName(cn) : null;
    if (!nd) return false;
    return (nd.children || []).some(function(c){ return c.rk === 6 && (!!DS[c.cn] || !!PROV[c.cn]); });
  };
  window.openDist = openDist;

  document.getElementById('distClose').onclick = closeDist;
  modal.addEventListener('click', function(e){ if (e.target === modal) closeDist(); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && modal.classList.contains('on')) closeDist(); });
  document.addEventListener('click', function(e){
    var b = e.target.closest ? e.target.closest('.dist-btn') : null;
    if (b) openDist(b.dataset.dist, b.dataset.distSpecies === '1');
  });
  var dsp = new URLSearchParams(location.search).get('sp');
  if (dsp && (DS[dsp] || D[dsp] || (typeof DIST_PROV !== 'undefined' && DIST_PROV[dsp]))) setTimeout(function(){ openDist(dsp); }, 300);
})();
