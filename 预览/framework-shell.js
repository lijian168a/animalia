/* 哺乳动物框架演示：manifest → 目分片（懒加载）→ 搜索索引（按需） */
(function(){
  'use strict';
  var M = window.__MAMMAL_MANIFEST;
  if (!M) { document.body.insertAdjacentHTML('beforeend', '<p style="padding:20px">manifest 未加载</p>'); return; }
  var ORDER_CN = {Rodentia:'啮齿目',Chiroptera:'翼手目',Eulipotyphla:'真盲缺目',Primates:'灵长目',Artiodactyla:'偶蹄目',Carnivora:'食肉目',Diprotodontia:'双门齿目',Didelphimorphia:'负鼠目',Lagomorpha:'兔形目',Dasyuromorphia:'袋鼬目',Afrosoricida:'非洲鼩目',Peramelemorphia:'袋狸目',Cingulata:'有甲目',Scandentia:'树鼩目',Macroscelidea:'象鼩目',Perissodactyla:'奇蹄目',Pilosa:'披毛目',Pholidota:'鳞甲目',Paucituberculata:'鼩负鼠目',Hyracoidea:'蹄兔目',Monotremata:'单孔目',Sirenia:'海牛目',Proboscidea:'长鼻目',Microbiotheria:'微兽目',Notoryctemorphia:'袋鼹目',Dermoptera:'皮翼目',Tubulidentata:'管齿目'};
  var ORDER_ID = {};
  M.orders.forEach(function(o){ ORDER_ID[o.order] = o.id; });
  var cache = {}, current = null, fullIndex = null, shardCache = {}, cnInit = null, currentMeta = {};
  var COUNTRY_CN = window.__COUNTRY_NAMES || {};
  var TAXA_CN = window.__CHINESE_TAXA || {families:{},genera:{}};
  var SUBFAMILY_CN = {
    Glironiinae:'雅负鼠亚科',
    Trichosurinae:'帚尾袋貂亚科',
    Tomopeatinae:'锥蝠亚科',
    Molossinae:'犬吻蝠亚科',
    Eidolinae:'黄毛果蝠亚科',
    Taphozoinae:'墓蝠亚科',
    Emballonurinae:'鞘尾蝠亚科',
    Odobeninae:'海象亚科',
    Hippopotaminae:'河马亚科',
    Antilocaprinae:'叉角羚亚科',
    Babyrousinae:'鹿豚亚科',
    Cricetomyinae:'非洲巨鼠亚科',
    Capromyinae:'硬毛鼠亚科',
    Heteropsomyinae:'穴鼠亚科',
    Euryzygomatomyinae:'宽弓棘鼠亚科',
    Dinomyinae:'花背豚鼠亚科',
    Chinchillinae:'毛丝鼠亚科',
    Petromyscinae:'岩攀鼠亚科',
    Leimacomyinae:'溜攀鼠亚科',
    Lophiomyinae:'冠鼠亚科',
    Deomyinae:'刚果攀鼠亚科',
    Perognathinae:'小囊鼠亚科',
    Heteromyinae:'异鼠亚科',
    Dipodomyinae:'更格卢鼠亚科',
    Hydrochoerinae:'水豚亚科',
    Anomalurinae:'鳞尾松鼠亚科',
    Echymiperinae:'刺袋狸亚科',
    Peroryctinae:'新几内亚袋狸亚科',
    Peramelinae:'袋狸亚科',
    Pseudocheirinae:'假掌袋貂亚科',
    Hemibelideinae:'粗尾袋貂亚科',
    Phalangerinae:'袋貂亚科',
    Ailuropinae:'袋猫亚科',
    Dactylopsilinae:'纹袋貂亚科',
    Didelphinae:'负鼠亚科',
    Caluromyinae:'绵负鼠亚科',
    Sminthopsinae:'狭足袋鼩亚科',
    Dasyurinae:'袋鼬亚科',
    Stenodermatinae:'红果蝠亚科',
    Desmodontinae:'吸血蝠亚科',
    Carolliinae:'短尾叶口蝠亚科',
    Nyctimeninae:'管鼻果蝠亚科',
    Macroglossusinae:'小长舌果蝠亚科',
    Harpyionycterinae:'多尖齿果蝠亚科',
    Epomophorinae:'颈囊果蝠亚科',
    Cynopterinae:'犬蝠亚科',
    Camelinae:'骆驼亚科',
    Tenrecinae:'马岛猬亚科',
    Oryzorictinae:'鼹猬亚科',
    Geogalinae:'大耳马岛猬亚科',
    Chrysochlorinae:'金毛鼹亚科',
    Amblysominae:'金鼹亚科',
    Spalacinae:'鼹形鼠亚科',
    Dasypodinae:'犰狳亚科',
    Nesomyinae:'马岛鼠亚科',
    Leithiinae:'林睡鼠亚科',
    Graphiurinae:'非洲睡鼠亚科',
    Glirinae:'普通睡鼠亚科',
    Glossophaginae:'长舌叶口蝠亚科',
    Ailurinae:'小熊猫亚科',
    Erethizontinae:'美洲豪猪亚科',
    Sciurillinae:'南美松鼠亚科',
    Ratufinae:'巨松鼠亚科',
    Castorinae:'河狸亚科',
    Callicebinae:'悬猴亚科',
    Perodicticinae:'树熊猴亚科',
    Lorisinae:'懒猴亚科',
    Ictonychinae:'非洲艾虎亚科',
    Okapiinae:'霍加狓亚科',
    Giraffinae:'长颈鹿亚科',
    Suinae:'猪亚科',
    Euchoreutinae:'长耳跳鼠亚科',
    Cardiocraniinae:'心颅跳鼠亚科',
    Dipodinae:'三趾跳鼠亚科',
    Allactaginae:'五趾跳鼠亚科',
    Caviinae:'豚鼠亚科',
    Equinae:'马亚科',
    Rhinocerotinae:'犀亚科',
    Gerbillinae:'沙鼠亚科',
    Antilopinae:'羚亚科',
    Delphininae:'海豚亚科',
    Globicephalinae:'领航鲸亚科',
    Soricinae:'鼩鼱亚科',
    Neotominae:'林鼠亚科',
    Sigmodontinae:'棉鼠亚科',
    Tylomyinae:'美洲攀缘鼠亚科',
    Phyllostominae:'矛吻蝠亚科',
    Erinaceinae:'猬亚科',
    Galericinae:'毛猬亚科',
    Crocidurinae:'麝鼩亚科',
    Talpinae:'鼹亚科',
    Uropsilinae:'鼩鼹亚科',
    Kerivoulinae:'彩蝠亚科',
    Myotinae:'鼠耳蝠亚科',
    Murininae:'管鼻蝠亚科',
    Capreolinae:'狍亚科',
    Cervinae:'鹿亚科',
    Bovinae:'牛亚科',

    Felinae:'猫亚科',Pantherinae:'豹亚科',Machairodontinae:'剑齿虎亚科',
    Caninae:'犬亚科',Ailuropodinae:'大熊猫亚科',Tremarctinae:'眼镜熊亚科',Ursinae:'熊亚科',
    Lutrinae:'水獭亚科',Mustelinae:'鼬亚科',Guloninae:'貂亚科',Helictidinae:'鼬獾亚科',
    Melinae:'獾亚科',Mellivorinae:'蜜獾亚科',Taxidiinae:'美洲獾亚科',Mephitinae:'臭鼬亚科',
    Procyoninae:'浣熊亚科',Potosinae:'蜜熊亚科',
    Hyaeninae:'鬣狗亚科',Protelinae:'土狼亚科',
    Viverrinae:'灵猫亚科',Paradoxurinae:'棕榈狸亚科',Hemigalinae:'长尾狸亚科',Genettinae:'獛亚科',Prionodontinae:'林狸亚科',
    Herpestinae:'獴亚科',Mungotinae:'侏獴亚科',
    Euplerinae:'马岛獴亚科',Galidiinae:'马岛灵猫亚科',
    Otariinae:'海狮亚科',Arctocephalinae:'海狗亚科',Phocinae:'海豹亚科',Monachinae:'僧海豹亚科',
    Cercopithecinae:'猴亚科',Colobinae:'疣猴亚科',Homininae:'人亚科',Ponginae:'猩猩亚科',
    Callitrichinae:'狨亚科',Cebinae:'卷尾猴亚科',Atelinae:'蛛猴亚科',Alouattinae:'吼猴亚科',Pitheciinae:'僧面猴亚科',
    Elephantinae:'象亚科',Macropodinae:'袋鼠亚科',Lagostrophinae:'纹袋鼠亚科',Potoroinae:'鼠袋鼠亚科',
    Dugonginae:'儒艮亚科',Trichechinae:'海牛亚科',
    Sciurinae:'松鼠亚科',Xerinae:'非洲地松鼠亚科',Murinae:'鼠亚科',Cricetinae:'仓鼠亚科',Arvicolinae:'田鼠亚科',
    Vespertilioninae:'蝙蝠亚科',Pteropodinae:'狐蝠亚科',Rhinolophinae:'菊头蝠亚科',Hipposiderinae:'蹄蝠亚科'
  };
  function subfamilyCn(sf){ return SUBFAMILY_CN[sf]||sf; }
  function familyCn(f){ return (TAXA_CN.families&&TAXA_CN.families[f])||f; }
  function genusCn(g){ return (TAXA_CN.genera&&TAXA_CN.genera[g])||g; }
  function suborderLabel(sub,shard){
    if(!sub) return '';
    var cn='';
    try{Object.keys(shard.families).some(function(f){var x=shard.families[f];if(x.suborder===sub&&x.suborder_cn){cn=x.suborder_cn;return true;}return false;});}catch(e){}
    return isEn()?sub:(cn||sub);
  }
  function nameWithSci(cn,sci,rank){
    cn=String(cn||''); sci=String(sci||''); rank=String(rank||'');
    if(cn && sci) return cn+'（'+sci+(rank?'，'+rank:'')+'）';
    if(sci) return sci+(rank?'（'+rank+'）':'');
    return cn;
  }
  var rankFilter = '';
  var onlyMissing = false;
  try{ var _rk=new URLSearchParams(location.search).get('rank')||''; if(['','目','亚目','科','属','种','亚种','品种'].indexOf(_rk)>=0) rankFilter=_rk; }catch(e){}
  var APP_VERSION = '10.9.705';
  var BUILD = '2026-12-16-14';
  function withV(src){ return src + (src.indexOf('?')<0?'?':'&') + 'v=' + BUILD; }
  function $(id){ return document.getElementById(id); }
  function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];}); }
  function fmt(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,','); }
  function orderCn(e){ return ORDER_CN[e] || e; }
  function isEn(){ return document.documentElement.classList.contains('lang-en'); }
  function setLoad(t){
    var el=$('loadState'); if(el) el.textContent = t||'';
    var mask=$('switchMask'); if(!mask) return;
    var failed=!!t && t.indexOf('失败')>=0;
    var on=!!t && !failed;
    mask.classList.toggle('on',on);
    if(on){ var st=$('switchText'); if(st) st.textContent=isEn()?'Loading… please wait.':'加载中…，请耐心等待。'; }
  }
  function loadScript(src){
    return new Promise(function(resolve,reject){
      var s=document.createElement('script'); s.src=src; s.async=true;
      s.onload=function(){resolve();}; s.onerror=function(){reject(new Error(src));};
      document.head.appendChild(s);
    });
  }
  function loadOrder(id){
    if(cache[id]) return Promise.resolve(cache[id]);
    setLoad('加载 ' + orderCn((M.orders.filter(function(o){return o.id===id;})[0]||{}).order||id) + ' 分片…');
    return loadScript(withV('../data/mammals/merged/' + id + '.js')).then(function(){
      cache[id] = window['__MAMMAL_ORDER_' + id];
      setLoad('');
      return cache[id];
    }).catch(function(){ setLoad('加载失败'); return null; });
  }
  function renderOrders(active){
    $('orders').innerHTML = M.orders.map(function(o){
      var cn=orderCn(o.order);
      var primary=isEn()?o.order:((cn&&cn!==o.order)?cn:o.order);
      return '<div class="order'+(active===o.id?' on':'')+'" data-id="'+o.id+'"><span><b>'+esc(primary)+'</b></span><em>'+fmt(o.species)+(isEn()?' species':' 种')+'</em></div>';
    }).join('');
    $('orders').querySelectorAll('.order').forEach(function(el){
      el.onclick=function(){
        var id=el.dataset.id, h='#/order/'+id;
        if(location.hash===h){
          if(cache[id]) renderOrder(id,cache[id]);
          else loadOrder(id).then(function(sh){ if(sh) renderOrder(id,sh); });
        } else {
          location.hash=h;
        }
      };
    });
  }
  function updateFooter(){
    var st=document.getElementById('footerStats');
    if(st&&typeof M!=='undefined'&&M&&M.orders){
      var fam=0,sp=0; M.orders.forEach(function(o){fam+=o.families||0;sp+=o.species||0;});
      st.textContent=isEn()?(M.orders.length+' orders · '+fam+' families · '+sp.toLocaleString()+' species · 100 breeds'):(M.orders.length+' 目 · '+fam+' 科 · '+sp.toLocaleString()+' 种 · 100 品种');
    }
    var v=document.getElementById('footerVer'); if(v) v.textContent='v'+APP_VERSION+' · build '+BUILD;
  }
  function quickShow(){
    var qp=document.getElementById('quickPanel'); if(qp) qp.style.display='block';
    var st=document.getElementById('quickStats');
    if(st&&typeof M!=='undefined'&&M&&M.orders){
      var fam=0,sp=0; M.orders.forEach(function(o){fam+=o.families||0;sp+=o.species||0;});
      st.textContent=M.orders.length+' 目 · '+fam+' 科 · '+sp.toLocaleString()+' 种';
    }
  }
  function quickHide(){ var qp=document.getElementById('quickPanel'); if(qp) qp.style.display='none'; }
  function randomLook(){
    var btn=document.getElementById('randomBtn'); if(btn){btn.disabled=true;btn.textContent='抽取中…';}
    function reset(){if(btn){btn.disabled=false;btn.textContent='🎲 随便看一只';}}
    var orders=(M&&M.orders)||[];
    var total=orders.reduce(function(a,o){return a+(o.species||0);},0);
    if(!total){reset();return;}
    var r=Math.random()*total, pick=orders[orders.length-1];
    for(var i=0;i<orders.length;i++){r-=orders[i].species||0;if(r<=0){pick=orders[i];break;}}
    loadOrder(pick.id).then(function(shard){
      if(!shard){reset();return;}
      var all=[];
      Object.keys(shard.families).forEach(function(f){
        var fam=shard.families[f];
        Object.keys(fam.genera).forEach(function(g){
          (fam.genera[g].species||[]).forEach(function(s){all.push({s:s,family:f,genus:g});});
        });
      });
      if(!all.length){reset();return;}
      var named=all.filter(function(x){return x.s.cn||x.s.c;});
      var pool=named.length?named:all;
      var item=pool[Math.floor(Math.random()*pool.length)];
      renderOrder(pick.id,shard);
      try{history.replaceState(null,'','#/order/'+pick.id);}catch(e){}
      showDetail(item.s,{order:shard.order,family:item.family,genus:item.genus});
      reset();
    }).catch(function(){reset();});
  }
  function renderHome(){
    renderOrders('');
    $('crumb').innerHTML='';
    $('list').innerHTML='';
    var mm=document.querySelector('.main'); if(mm) mm.classList.remove('blank');
    document.body.classList.add('main-collapsed');
    current=null;
    quickShow();
    syncOrdersToggle();
  }
  function orderBiteRows(o){
    var rows=[];
    Object.keys(o.families).forEach(function(f){
      var fam=o.families[f];
      Object.keys(fam.genera).forEach(function(g){
        (fam.genera[g].species||[]).forEach(function(s){
          var L=s.legacy||{}; var cn=L.cn||s.cn||'';
          if(!cn||!window.BITE_N||!window.BITE_N[cn]) return;
          rows.push({cn:cn,en:(L.en||s.en||''),sci:(s.sci||''),s:s,family:f,genus:g,abs:Number(window.BITE_N[cn])||0,min:Number((window.BITE_N_MIN||{})[cn])||0,max:Number((window.BITE_N_MAX||{})[cn])||0});
        });
      });
    });
    return rows;
  }
  function orderBiteHtml(o,id){
    var rows=orderBiteRows(o); if(!rows.length) return '';
    rows.sort(function(a,b){return b.abs-a.abs;});
    var h='<div class="bite-order"><div class="bite-head"><b>'+(isEn()?'Estimated canine bite force':'犬齿咬合力估算')+'</b><span>'+esc(isEn()?o.order:orderCn(o.order))+' · '+rows.length+(isEn()?' species':' 种')+'</span></div><div class="bite-rows">';
    rows.slice(0,6).forEach(function(r){
      var v=(r.min&&r.max&&r.min!==r.max)?(r.min.toLocaleString('en-US')+'–'+r.max.toLocaleString('en-US')+' N'):('≈ '+r.abs.toLocaleString('en-US')+' N');
      var _label=isEn()?(r.en||r.sci||r.cn):r.cn;
      h+='<div class="bite-row" data-cn="'+esc(r.cn)+'"><span>'+esc(_label)+' <em>估算</em></span><b>'+esc(v)+'</b></div>';
    });
    if(rows.length>6) h+='<button type="button" class="bite-more" data-n="'+rows.length+'">'+(isEn()?'View all ('+rows.length+')':'查看全部（'+rows.length+'）')+'</button>';
    return h+'</div><div style="font-size:10.5px;color:#586b5f;margin-top:4px">'+(isEn()?'Model estimates, for comparison only':'模型估算，仅供横向比较')+'</div></div>';
  }
  function openBiteModal(o){
    var rows=orderBiteRows(o); rows.sort(function(a,b){return b.abs-a.abs;});
    var h='<h3 class="bite-modal-title">'+(isEn()?'Estimated canine bite force':'犬齿咬合力估算')+'</h3><div class="bite-modal-sub">'+esc(isEn()?o.order:orderCn(o.order))+' · '+rows.length+(isEn()?' species':' 种')+' · '+(isEn()?'model estimate, not measured':'模型估算，不是实测')+'</div><div class="bite-modal-list">';
    rows.forEach(function(r){
      var v=(r.min&&r.max&&r.min!==r.max)?(r.min.toLocaleString('en-US')+'–'+r.max.toLocaleString('en-US')+' N'):('≈ '+r.abs.toLocaleString('en-US')+' N');
      var _label=isEn()?(r.en||r.sci||r.cn):r.cn;
      h+='<button type="button" class="bite-modal-row" data-cn="'+esc(r.cn)+'"><span>'+esc(_label)+'</span><b>'+esc(v)+'</b></button>';
    });
    h+='</div>';
    document.getElementById('biteBody').innerHTML=h;
    document.getElementById('biteModal').classList.add('on');
    document.querySelectorAll('#biteBody .bite-modal-row').forEach(function(el){
      var cn=el.getAttribute('data-cn');
      var hit=rows.find(function(x){return x.cn===cn;});
      if(hit) el.onclick=function(){document.getElementById('biteModal').classList.remove('on');showDetail(hit.s,{order:o.order,family:hit.family,genus:hit.genus});};
    });
  }
  var BREED_BY_ID={};
  var BREED_BY_NAME={};
  (function(){
    var all=window.BREEDS||{};
    Object.keys(all).forEach(function(pid){(all[pid]||[]).forEach(function(b){b.parent=pid;BREED_BY_ID[b.id]=b;BREED_BY_NAME[b.cn]=b;});});
  })();
  function breedSection(sid){
    var arr=(window.BREEDS||{})[sid]; if(!arr||!arr.length) return '';
    var h='<div class="dc-sec"><h3>品种（'+arr.length+'）</h3><div class="breed-grid">';
    arr.forEach(function(b){
      h+='<button type="button" class="breed-chip" data-breed="'+esc(b.id)+'">'+(b.img?'<img src="../'+esc(b.img)+'" loading="lazy" alt="">':'')+'<span>'+esc(b.cn)+'</span></button>';
    });
    return h+'</div><div class="breed-note">品种为人工选育群体，不属于分类阶元。</div></div>';
  }
  function breedFacts(b){
    var x=b.bre||{}; var rows=[['原产地',x.origin],['体型',x.size],['体重',x.weight],['寿命',x.life],['毛色',x.coat],['性格',x.temper],['用途',x.use],['健康',x.health]];
    return '<div class="breed-facts">'+rows.filter(function(r){return r[1];}).map(function(r){return '<div><b>'+esc(r[0])+'</b>'+esc(r[1])+'</div>';}).join('')+'</div>';
  }
  function openBreed(id){
    var b=BREED_BY_ID[id]; if(!b) return;
    var rv=b.r100&&b.r100.length?('<div class="dc-sec" style="margin-top:10px"><h3>六维评分（全动物 0–100）</h3>'+radarSvg(b.r100,100)+'</div>'):'';
    var parentName=b.parent==='felis_catus'?'家猫':'家犬';
    document.getElementById('breedBody').innerHTML='<div class="breed-top">'+(b.img?'<img src="../'+esc(b.img)+'" alt="">':'')+'<div><h2>'+esc(b.cn)+'</h2><div class="en">'+esc(b.en||'')+'</div><div class="alias">'+esc((b.alias||[]).join(' / '))+'</div></div></div>'+breedFacts(b)+'<div class="breed-note">品种为人工选育群体，不属于分类阶元；图片与数据来自旧站。</div><div style="margin-top:8px"><button type="button" class="breed-parent" id="breedParent">查看所属：'+esc(parentName)+'</button></div>'+rv;
    document.getElementById('breedModal').classList.add('on');
    document.getElementById('breedParent').onclick=function(){document.getElementById('breedModal').classList.remove('on');openSpeciesById(b.parent);};
  }
  function openSpeciesById(id){
    loadOrder('carnivora').then(function(shard){
      Object.keys(shard.families).forEach(function(f){
        var fam=shard.families[f];
        Object.keys(fam.genera).forEach(function(g){
          (fam.genera[g].species||[]).forEach(function(s){
            if(s.id===id) showDetail(s,{order:shard.order,family:f,genus:g});
            (s.subspecies||[]).forEach(function(ss){
              if(ss.id===id) showDetail(ss,{order:shard.order,family:f,genus:g,parent:s});
            });
          });
        });
      });
    });
  }
  function biteHtml(cn){
    var n=window.BITE_N&&window.BITE_N[cn]; if(!n) return '';
    var lo=(window.BITE_N_MIN||{})[cn], hi=(window.BITE_N_MAX||{})[cn];
    var v=(lo&&hi&&lo!==hi)?('约 '+Number(lo).toLocaleString('en-US')+'–'+Number(hi).toLocaleString('en-US')+' N'):('约 '+Number(n).toLocaleString('en-US')+' N');
    var h='<div class="dc-sec"><h3>犬齿咬合力（估算）</h3><div class="bite-detail"><div class="bite-line"><span>模型估算</span><b>'+v+'</b></div>';
    h+='<details><summary>数据怎么估算的</summary>按 Wroe et al. (2005) 犬齿咬合力数据的异速回归估算：log10 F = 1.79188 + 0.56414 × log10 体重(kg)（Wilson et al. 2016 补充材料）。体重取该种典型范围，区间为估算范围；这是模型估算，不是实测咬合力。</details></div></div>';
    return h;
  }
  function renderOrder(id, shard){
    current=id;
    quickHide();
    showMain();
    var mm=document.querySelector('.main'); if(mm) mm.classList.remove('blank');
    renderOrders(id);
    var o = shard || cache[id];
    var orderName = o.order;
    var _ocn=orderCn(orderName); var _oprim=isEn()?orderName:(_ocn&&_ocn!==orderName?_ocn:orderName);
    $('crumb').innerHTML='<b>'+esc(_oprim)+'</b> · '+Object.keys(o.families).length+(isEn()?' families':' 科');
    var keys=Object.keys(o.families).sort();
    var groups={};
    keys.forEach(function(f){var sub=o.families[f].suborder||'';(groups[sub]||(groups[sub]=[])).push(f);});
    var html='';
    Object.keys(groups).sort().forEach(function(sub){
      if(sub) html+='<div class="suborder-head">'+esc(suborderLabel(sub,o))+'</div>';
      groups[sub].forEach(function(f){
        var fam=o.families[f]; var n=0;
        Object.keys(fam.genera).forEach(function(g){ n += fam.genera[g].species.length; });
        var fc=familyCn(f);
        html+='<div class="fam" data-f="'+esc(f)+'"><b>'+esc(isEn()?f:(fc&&fc!==f?fc:f))+'</b><span>'+Object.keys(fam.genera).length+(isEn()?' genera · ':' 属 · ')+n+(isEn()?' species':' 种')+'</span></div>';
      });
    });
    $('list').innerHTML=orderBiteHtml(o,id)+html;
    $('list').querySelectorAll('.fam').forEach(function(el){
      el.onclick=function(){ renderFamily(o, el.dataset.f); };
    });
    var brows=orderBiteRows(o);
    $('list').querySelectorAll('.bite-row').forEach(function(el){
      var hit=brows.find(function(x){return x.cn===el.getAttribute('data-cn');});
      if(hit) el.onclick=function(){showDetail(hit.s,{order:o.order,family:hit.family,genus:hit.genus});};
    });
    $('list').querySelectorAll('.bite-more').forEach(function(btn){
      btn.onclick=function(){openBiteModal(o);};
    });
    syncOrdersToggle();
  }
  function spHtml(s, meta){
    var L=s.legacy||{}; var cn=L.cn||s.cn||''; var en=L.en||s.en||'';
    var img=L.image?'<img class="thumb" src="../'+esc(L.image)+'" loading="lazy" alt="">':'';
    var badges='';
    if(s.extinct||L.ext) badges+=' <span class="badge ext">EX 灭绝</span>';
    if(s.legacy_only) badges+=' <span class="badge">旧分类/化石</span>';
    var facts='';
    if(L.size&&L.size.len) facts+='<span>体长 '+esc(L.size.len)+'</span>';
    if(L.size&&L.size.wt) facts+='<span>体重 '+esc(L.size.wt)+'</span>';
    if(L.countries&&L.countries.length) facts+='<span>国家 '+L.countries.length+'</span>';
    if(L.provinces&&L.provinces.length) facts+='<span>省州 '+L.provinces.length+'</span>';
    var intro=L.intro||{}; var desc='';
    if(intro.hab) desc+='<div><b>栖息地</b> '+esc(intro.hab)+'</div>';
    if(intro.prey) desc+='<div><b>食性</b> '+esc(intro.prey)+'</div>';
    var subs=(s.subspecies||[]).map(function(x){var sl=x.legacy||{};return '<span>'+esc(sl.cn||x.sci)+'</span>';}).join('');
    var _title=isEn()?(en||s.sci):cn; var _sci=isEn()&&_title===s.sci?'':'<span class="sci">'+esc(s.sci)+'</span>'; var _en=(!isEn()&&en)?'<span class="en">'+esc(en)+'</span>':'';
    return '<div class="sp clickable '+(L.cn?'legacy':'')+'" data-id="'+esc(s.id)+'"><div class="sp-row">'+img+'<div style="flex:1;min-width:0"><div class="sp-top">'+( _title?'<span class="cn">'+esc(_title)+'</span>':'')+_sci+_en+badges+'</div>'+(facts?'<div class="facts">'+facts+'</div>':'')+(desc?'<div class="desc">'+desc+'</div>':'')+(subs?'<div class="subs">'+subs+'</div>':'')+'</div></div></div>';
  }
  function spTreeHtml(s){
    var L=s.legacy||{}; var cn=L.cn||s.cn||s.sci; var en=L.en||s.en||'';
    var title=isEn()?(en||s.sci):cn;
    var badges='';
    if(s.extinct||L.ext) badges+='<span class="badge ext">EX</span>';
    var _intro=L.intro||{};
    var _hasContent=!!(L.image||L.size||L.maxw||(L.countries&&L.countries.length)||(L.provinces&&L.provinces.length)||L.dist||_intro.hab||_intro.prey||_intro.life);
    var _status=L.image?'有图':(_hasContent?'有资料':'仅名录');
    badges+='<span class="sp-status'+(_hasContent?'':' hollow')+'">'+esc(_status)+'</span>';
    var subs=s.subspecies||[];
    var has=subs.length>0;
    var html='<div class="sp sp-tree'+(L.cn?' legacy':'')+'" data-id="'+esc(s.id)+'">'+
      '<div class="sp-tree-head"><span class="sp-arrow">'+(has?'▸':'·')+'</span>'+
      '<span class="sp-tree-name">'+esc(title)+'</span>'+
      (isEn()&&title===s.sci?'':'<span class="sp-tree-sci">'+esc(s.sci)+'</span>')+badges+
      '<span class="sp-tree-count">'+(has?(subs.length+(isEn()?' subspecies':' 亚种')):'')+'</span>'+
      '<button type="button" class="sp-detail">'+(isEn()?'Details':'详情')+'</button></div>';
    if(has){
      html+='<div class="sp-tree-body" style="display:none">'+subs.map(function(x){
        var sl=x.legacy||{}; return '<button type="button" class="sp-subitem" data-sub-id="'+esc(x.id)+'">'+esc(isEn()?(x.en||x.sci):(sl.cn||x.cn||x.sci))+'<span>'+esc(x.sci)+'</span></button>';
      }).join('')+'</div>';
    }
    return html+'</div>';
  }
  function bindTreeSpecies(){
    $('list').querySelectorAll('.sp-tree').forEach(function(node){
      var meta=currentMeta[node.getAttribute('data-id')]; if(!meta) return;
      var s=meta.s; var body=node.querySelector('.sp-tree-body'); var head=node.querySelector('.sp-tree-head'); var detail=node.querySelector('.sp-detail');
      function openDetails(){ showDetail(s,meta); }
      head.onclick=function(e){
        if(e.target.closest('.sp-detail')) return;
        if(!body){ openDetails(); return; }
        var open=body.style.display==='none';
        body.style.display=open?'block':'none';
        var ar=node.querySelector('.sp-arrow'); if(ar) ar.textContent=open?'▾':'▸';
      };
      detail.onclick=function(e){ e.stopPropagation(); openDetails(); };
      node.querySelectorAll('.sp-subitem').forEach(function(b){
        b.onclick=function(e){
          e.stopPropagation();
          var sid=b.getAttribute('data-sub-id');
          var sub=(s.subspecies||[]).filter(function(x){return x.id===sid;})[0];
          if(sub) showDetail(sub,{order:meta.order,family:meta.family,genus:meta.genus,parent:s});
        };
      });
    });
  }
  function renderFamily(o, f){
    showMain();
    current=ORDER_ID[o.order]||current;
    var fam=o.families[f]; currentMeta={};
    var groups={};
    Object.keys(fam.genera).sort().forEach(function(g){
      fam.genera[g].species.forEach(function(s){
        var sf=s.subfamily||'';
        if(!groups[sf]) groups[sf]={genera:{}};
        if(!groups[sf].genera[g]) groups[sf].genera[g]=[];
        groups[sf].genera[g].push(s);
      });
    });
    var html='';
    Object.keys(groups).sort(function(a,b){ if(!a) return 1; if(!b) return -1; return a.localeCompare(b); }).forEach(function(sf){
      var count=0; Object.keys(groups[sf].genera).forEach(function(g){ count+=groups[sf].genera[g].length; });
      var label=sf?(isEn()?sf:subfamilyCn(sf)):'亚科未定';
      html+='<button type="button" class="subfam-head" data-sf="'+esc(sf)+'" aria-expanded="false">'+esc(label)+(sf&&!isEn()?' <span class="sci">'+esc(sf)+'</span>':'')+'<span class="sf-count">'+count+(isEn()?' species':' 种')+'</span></button><div class="subfam-body" data-sf="'+esc(sf)+'" style="display:none">';
      Object.keys(groups[sf].genera).sort().forEach(function(g){
        var _gc=genusCn(g), glist=groups[sf].genera[g];
        html+='<button type="button" class="genus-head" data-g="'+esc(g)+'" aria-expanded="false">'+esc(isEn()?g:(_gc&&_gc!==g?_gc:g))+'<span class="gf-count">'+glist.length+(isEn()?' species':' 种')+'</span></button><div class="genus-body" data-g="'+esc(g)+'" style="display:none">';
        glist.forEach(function(s){
          currentMeta[s.id]={order:o.order,family:f,genus:g,s:s};
          html+=spTreeHtml(s);
        });
        html+='</div>';
      });
      html+='</div>';
    });
    var _famObj=o.families[f]||{};
    var _sub=_famObj.suborder?(' › '+esc(suborderLabel(_famObj.suborder,o))):'';
    var _ocn2=orderCn(o.order); var _fcn=familyCn(f); $('crumb').innerHTML=(isEn()?('<b>'+esc(o.order)+'</b>'+_sub+' › '+esc(f)):('<b>'+esc(_ocn2||o.order)+'</b>'+_sub+' › '+esc(_fcn||f)));
    $('list').innerHTML=html;
    $('list').querySelectorAll('.subfam-head').forEach(function(el){
      el.onclick=function(){
        var body=el.nextElementSibling;
        if(!body) return;
        var open=body.style.display==='none';
        body.style.display=open?'block':'none';
        el.classList.toggle('open',open);
        el.setAttribute('aria-expanded',open?'true':'false');
      };
    });
    $('list').querySelectorAll('.genus-head').forEach(function(el){
      el.onclick=function(){
        var body=el.nextElementSibling;
        if(!body) return;
        var open=body.style.display==='none';
        body.style.display=open?'block':'none';
        el.classList.toggle('open',open);
        el.setAttribute('aria-expanded',open?'true':'false');
      };
    });
    bindTreeSpecies();
    syncOrdersToggle();
  }
  function openSuborder(e){
    showMain();
    var oid=ORDER_ID[e.o];
    loadOrder(oid).then(function(shard){
      renderOrders(oid);
      var keys=Object.keys(shard.families).filter(function(f){return shard.families[f].suborder===e.s;}).sort();
      var _scn=orderCn(shard.order); $('crumb').innerHTML=(isEn()?('<b>'+esc(shard.order)+'</b>'):('<b>'+esc(_scn||shard.order)+'</b>'))+' › <b>'+esc(suborderLabel(e.s,shard))+'</b>';
      $('list').innerHTML=keys.map(function(f){
        var fam=shard.families[f];var n=0;Object.keys(fam.genera).forEach(function(g){n+=fam.genera[g].species.length;});
        var _fc=familyCn(f); return '<div class="fam" data-f="'+esc(f)+'"><b>'+esc(isEn()?f:(_fc&&_fc!==f?_fc:f))+'</b><span>'+Object.keys(fam.genera).length+(isEn()?' genera · ':' 属 · ')+n+(isEn()?' species':' 种')+'</span></div>';
      }).join('');
      $('list').querySelectorAll('.fam').forEach(function(el){el.onclick=function(){renderFamily(shard,el.dataset.f);};});
      var mm=document.querySelector('.main');if(mm)mm.classList.remove('blank');
    });
  }
  function openOrder(e){
    var oid=ORDER_ID[e.o];
    loadOrder(oid).then(function(shard){ renderOrder(oid, shard); });
  }
  function openFamily(e){
    var oid=ORDER_ID[e.o];
    loadOrder(oid).then(function(shard){
      if(!shard.families[e.f]) return;
      renderOrders(oid);
      renderFamily(shard, e.f);
    });
  }
  function openSubfamily(e){
    var oid=ORDER_ID[e.o];
    if(!oid) return;
    loadOrder(oid).then(function(shard){
      renderOrders(oid);
      renderFamily(shard,e.f);
      var head=null;
      document.querySelectorAll('#list .subfam-head').forEach(function(x){ if(x.getAttribute('data-sf')===(e.sf||'')) head=x; });
      if(head){
        var body=head.nextElementSibling;
        if(body && body.style.display==='none') head.click();
        if(e.g && body){
          document.querySelectorAll('#list .genus-head').forEach(function(gh){
            if(gh.getAttribute('data-g')===e.g && gh.parentNode===body && gh.nextElementSibling && gh.nextElementSibling.style.display==='none') gh.click();
          });
        }
        head.scrollIntoView({block:'center',behavior:'smooth'});
      }
    });
  }
  function openGenus(e){
    showMain();
    loadOrder(ORDER_ID[e.o]).then(function(shard){
      var fam=shard.families[e.f];
      if(!fam) return;
      var gen=fam.genera[e.g];
      if(!gen) return;
      currentMeta={};
      $('crumb').innerHTML='<b>'+esc(orderCn(shard.order))+'</b> <span style="color:#7b8f82;font-size:11px">'+esc(shard.order)+'</span> › '+esc(familyCn(e.f))+' › <b>'+esc(genusCn(e.g))+'</b>';
      var html='<div style="padding:10px 15px;color:#586b5f;font-size:12px">'+esc(genusCn(e.g))+' · '+esc(e.g)+' · '+gen.species.length+' 种</div>';
      gen.species.forEach(function(s){ currentMeta[s.id]={order:shard.order,family:e.f,genus:e.g,s:s}; html+=spTreeHtml(s); });
      $('list').innerHTML=html;
      bindTreeSpecies();
    });
  }
  var FAQ_PRESETS=['老虎吃什么','最大的猫科','最大的猫科','一共多少种','大熊猫吃肉吗','东北虎分布','海豹几种','老虎和狮子谁大'];
  var FAQ_LOADING=null;
  function loadFaq(){
    if(window.FAQ_DATA) return Promise.resolve(window.FAQ_DATA);
    if(FAQ_LOADING) return FAQ_LOADING;
    FAQ_LOADING=new Promise(function(resolve,reject){
      var s=document.createElement('script');s.src='faq-data.js';s.onload=function(){resolve(window.FAQ_DATA);};s.onerror=function(){reject(new Error('faq-data 加载失败'));};document.head.appendChild(s);
    });
    return FAQ_LOADING;
  }
  function faqFindTaxon(q,D){
    var best=null;
    Object.keys(D.taxa).forEach(function(k){if(q.indexOf(k)>=0 && (!best||k.length>best.length)) best=k;});
    if(best) return {cn:best,rec:D.taxa[best]};
    var found=null;
    Object.keys(D.taxa).some(function(k){var r=D.taxa[k];var names=[r.en].concat(r.alias||[]);if(names.some(function(n){return n&&q.toLowerCase().indexOf(String(n).toLowerCase())>=0;})){found={cn:k,rec:r};return true;}return false;});
    return found;
  }
  function faqFindBreed(q){
    var found=null;
    Object.keys(BREED_BY_ID).some(function(id){var b=BREED_BY_ID[id];if(q.indexOf(b.cn)>=0||(b.alias||[]).some(function(a){return a&&q.indexOf(a)>=0;})){found=b;return true;}return false;});
    return found;
  }
  function faqAnswer(q){
    var D=window.FAQ_DATA;
    q=(q||'').trim(); if(!q) return null;
    if(!D) return {head:'数据还在加载',lines:['请稍后再试。']};
    var C=D.counts;
    var fam=Object.keys(D.familyCounts).filter(function(f){return f&&q.indexOf(f)>=0;}).sort(function(a,b){return b.length-a.length;})[0];
    if(/最大.*(猫科|猫)/.test(q)||/猫科.*最大/.test(q)){
      return {head:'猫科体型上限（站内记录）',lines:D.topCats.map(function(x){return '<div class="faq-line"><b>'+esc(x.cn)+'</b>约 '+x.wt+' kg</div>';}),note:'按现存物种体重上限排序；灭绝类群不计入。'};
    }
    if(/老虎.*狮子.*(谁大|哪个大|更大)|狮子.*老虎.*(谁大|哪个大|更大)/.test(q)){
      var t=D.taxa['虎'],l=D.taxa['狮'];
      if(t&&l) return {head:'虎 vs 狮：体型对比',lines:['<div class="faq-line"><b>虎</b>'+esc((t.size||{}).wt||'')+'</div>','<div class="faq-line"><b>狮</b>'+esc((l.size||{}).wt||'')+'</div>','<div class="faq-line">多数虎亚种在体重上更大，但个体差异很大。</div>'],note:'按站内体型数据；不做打斗胜负判断。'};
    }
    if(fam&&/几种|多少|数量|多少种/.test(q)){
      return {head:fam+' 在站内有 '+D.familyCounts[fam]+' 个物种记录',lines:['<div class="faq-line">这是站内收录数，不是全球总数。</div>'],note:'可继续搜具体物种。'};
    }
    if(/多少种|一共|总数|现存多少/.test(q)&&!/吃什么|分布/.test(q)){
      return {head:'哺乳纲站内规模',lines:['<div class="faq-line"><b>目</b>'+C.orders+'</div>','<div class="faq-line"><b>科</b>'+C.families+'</div>','<div class="faq-line"><b>种</b>'+C.species.toLocaleString()+'</div>','<div class="faq-line"><b>亚种</b>'+C.subspecies.toLocaleString()+'</div>','<div class="faq-line"><b>品种</b>'+C.breeds+'</div>'],note:'站内收录规模，不是全球全部哺乳动物。'};
    }
    var tax=faqFindTaxon(q,D);
    if(tax){
      var r=tax.rec, lines=[];
      if(/吃什么|食性|吃啥|食物/.test(q)) lines.push('<div class="faq-line"><b>食性</b>'+esc(r.prey||'站内未收录详细食性')+'</div>');
      if(/分布|哪里|住在|产地|栖息地/.test(q)){if(r.provinces&&r.provinces.length)lines.push('<div class="faq-line"><b>省/州</b>'+esc(r.provinces.slice(0,10).join('、'))+(r.provinces.length>10?' 等':'')+'</div>');if(r.hab)lines.push('<div class="faq-line"><b>栖息地</b>'+esc(r.hab)+'</div>');}
      if(/什么科|哪个科|属于/.test(q)) lines.push('<div class="faq-line"><b>科</b>'+esc(r.fam)+'</div>');
      if(/多大|多重|体重|体长|体型/.test(q)) lines.push('<div class="faq-line"><b>体型</b>'+esc((r.size||{}).len||'—')+' · '+esc((r.size||{}).wt||'—')+'</div>');
      if(/性格|脾气|习性/.test(q)) lines.push('<div class="faq-line"><b>习性</b>'+esc(r.habit||'站内未收录')+'</div>');
      if(!lines.length) lines.push('<div class="faq-line"><b>科</b>'+esc(r.fam)+'</div>');
      return {head:tax.cn+(r.rank==='亚种'?'（亚种）':'')+' · '+esc(r.la||''),lines:lines,note:'回答来自站内离线数据，不编造未收录内容。'};
    }
    var b=faqFindBreed(q);
    if(b){
      var x=b.bre||{}, bl=[];
      if(/性格|脾气/.test(q)&&x.temper) bl.push('<div class="faq-line"><b>性格</b>'+esc(x.temper)+'</div>');
      if(/吃|食性/.test(q)) bl.push('<div class="faq-line"><b>食性</b>属于家养品种，具体喂养请参考所属物种与兽医建议。</div>');
      if(/多大|多重|体重|体型/.test(q)) bl.push('<div class="faq-line"><b>体型</b>'+esc(x.size||'—')+' · '+esc(x.weight||'—')+'</div>');
      if(/寿命|活多久/.test(q)) bl.push('<div class="faq-line"><b>寿命</b>'+esc(x.life||'—')+'</div>');
      if(!bl.length) bl.push('<div class="faq-line"><b>原产地</b>'+esc(x.origin||'—')+'</div><div class="faq-line"><b>性格</b>'+esc(x.temper||'—')+'</div>');
      return {head:b.cn+'（品种）',lines:bl,note:'品种为人工选育群体，不属于分类阶元。'};
    }
    return {head:'站内暂时答不了',lines:['<div class="faq-line">可以试试：老虎吃什么、最大的猫科、最大的猫科、东北虎分布。</div>'],ai:true};
  }
  function faqRender(q){
    var host=document.getElementById('faqAnswer'); if(!host)return;
    host.innerHTML='<div class="faq-empty">查数据中…</div>';
    loadFaq().then(function(D){
      var a=faqAnswer(q); if(!a){host.innerHTML='<div class="faq-empty">输入一个问题。</div>';return;}
      var h='<div class="faq-ans-head">'+a.head+'</div>'+a.lines.join('')+(a.note?'<div class="faq-note">'+esc(a.note)+'</div>':'');
      if(a.ai) h+='<button type="button" class="faq-ai" id="faqAi">让 AI 试着回答</button>';
      host.innerHTML=h;
      var ai=document.getElementById('faqAi');
      if(ai) ai.onclick=function(){document.getElementById('faqModal').classList.remove('on');aiOpen(null);document.getElementById('aiQ').value=q;};
    }).catch(function(e){host.innerHTML='<div class="faq-empty">离线问答数据加载失败：'+esc(e.message||e)+'</div>';});
  }
  function openFaq(){
    document.getElementById('faqModal').classList.add('on');
    var ps=document.getElementById('faqPresets');
    if(ps&&!ps.innerHTML) ps.innerHTML=FAQ_PRESETS.map(function(x){return '<button type="button" data-fq="'+esc(x)+'">'+esc(x)+'</button>';}).join('');
    if(ps) ps.querySelectorAll('[data-fq]').forEach(function(b){b.onclick=function(){document.getElementById('faqInput').value=b.getAttribute('data-fq');faqRender(b.getAttribute('data-fq'));};});
    loadFaq().catch(function(){});
  }
  var AI_KEY='dsh_ai_cfg_v1';
  var AI_CTX=null;
  var AI_ABORT=null;
  function aiCfg(){
    var raw={}; try{raw=JSON.parse(localStorage.getItem(AI_KEY)||'{}')||{};}catch(e){}
    return {base:(raw.base||'https://api.deepseek.com/v1').replace(/\/+$/,''),key:(raw.key||'').trim(),model:raw.model||'deepseek-chat'};
  }
  function aiFill(){
    var c=aiCfg();
    document.getElementById('aiBase').value=c.base;
    document.getElementById('aiKey').value=c.key;
    document.getElementById('aiModel').value=c.model;
  }
  function aiOpen(ctx){
    AI_CTX=ctx||null;
    document.getElementById('aiModal').classList.add('on');
    aiFill();
    var ctxEl=document.getElementById('aiCtx');
    ctxEl.textContent=ctx&&ctx.name?('当前：'+ctx.name+(ctx.la?'（'+ctx.la+'）':'')+(ctx.fam?' · '+ctx.fam:'')):'通用问答';
    var presets=ctx&&ctx.name?['它和同属其他种的区别','它的生态位','它的分布']:['老虎和狮子有什么区别','现存最大的猫科动物','最大的猫科动物'];
    document.getElementById('aiPresets').innerHTML=presets.map(function(p){return '<button type="button" data-p="'+esc(p)+'">'+esc(p)+'</button>';}).join('');
    document.querySelectorAll('#aiPresets [data-p]').forEach(function(b){b.onclick=function(){document.getElementById('aiQ').value=b.getAttribute('data-p');document.getElementById('aiQ').focus();};});
    var q=document.getElementById('aiQ'); if(!q.value) q.value='';
  }
  function aiSetBusy(on){
    document.getElementById('aiSend').style.display=on?'none':'inline-block';
    document.getElementById('aiStop').style.display=on?'inline-block':'none';
  }
  function aiSend(){
    var cfg=aiCfg();
    if(!cfg.key){document.getElementById('aiAns').innerHTML='<span class="ai-err">先填 API Key（只保存在本机）。</span>';document.querySelector('.ai-cfg').open=true;document.getElementById('aiKey').focus();return;}
    var q=(document.getElementById('aiQ').value||'').trim();
    if(!q){document.getElementById('aiAns').innerHTML='<span class="ai-err">先写一个问题。</span>';return;}
    var sys='你是动物分类与生态科普助手。只基于公开知识回答，不编造具体数据；不确定就说明。用中文简洁回答，区分事实与推测。';
    if(AI_CTX&&AI_CTX.name) sys+=' 当前讨论：'+AI_CTX.name+(AI_CTX.la?'（'+AI_CTX.la+'）':'')+(AI_CTX.fam?'，科：'+AI_CTX.fam:'')+(AI_CTX.order?'，目：'+AI_CTX.order:'')+'。';
    var ans=document.getElementById('aiAns'); ans.textContent='思考中…'; aiSetBusy(true);
    try{if(AI_ABORT)AI_ABORT.abort();}catch(e){}
    AI_ABORT=new AbortController();
    fetch(cfg.base+'/chat/completions',{method:'POST',signal:AI_ABORT.signal,headers:{'Content-Type':'application/json','Authorization':'Bearer '+cfg.key},body:JSON.stringify({model:cfg.model,temperature:0.3,messages:[{role:'system',content:sys},{role:'user',content:q}]})})
    .then(function(r){if(!r.ok)return r.text().then(function(x){throw new Error('HTTP '+r.status+' '+x.slice(0,200));});return r.json();})
    .then(function(data){var text=(data.choices&&data.choices[0]&&data.choices[0].message&&data.choices[0].message.content)||'';ans.textContent=text||'（无返回内容）';})
    .catch(function(e){if(e&&e.name==='AbortError'){ans.textContent='已停止。';return;}ans.innerHTML='<span class="ai-err">请求失败：'+esc(String(e.message||e))+'</span><br><span style="font-size:11.5px;color:#8a8a99">若浏览器拦截跨域，可换支持 CORS 的接口地址。</span>';})
    .finally(function(){aiSetBusy(false);});
  }
  function utilToast(msg){
    var el=document.getElementById('shareToast'); if(!el) return;
    el.textContent=msg; el.classList.add('on'); clearTimeout(el._t); el._t=setTimeout(function(){el.classList.remove('on');},2200);
  }
  function fallbackCopy(text){
    try{var ta=document.createElement('textarea');ta.value=text;ta.style.position='fixed';ta.style.left='-9999px';document.body.appendChild(ta);ta.select();var ok=document.execCommand('copy');ta.remove();return ok;}catch(e){return false;}
  }
  function sharePage(){
    var data={title:'哺乳动物框架 · Animalia',text:'哺乳动物分类、分布、雷达与对比',url:location.href};
    try{
      if(navigator.share){ navigator.share(data).catch(function(){}); return; }
    }catch(e){}
    var text=data.title+'\n'+data.text+'\n'+data.url;
    if(navigator.clipboard&&navigator.clipboard.writeText){ navigator.clipboard.writeText(text).then(function(){utilToast('链接已复制');}).catch(function(){ if(fallbackCopy(text)) utilToast('链接已复制'); else prompt('复制链接',location.href); }); }
    else if(fallbackCopy(text)) utilToast('链接已复制');
    else prompt('复制链接',location.href);
  }
  var INSTALL_PROMPT=null;
  window.addEventListener('beforeinstallprompt',function(e){
    e.preventDefault(); INSTALL_PROMPT=e; var b=document.getElementById('installNative'); if(b) b.style.display='inline-block'; var h=document.getElementById('installHint'); if(h) h.style.display='none';
  });
  function utilOpen(id){document.getElementById(id).classList.add('on');}
  function utilClose(id){document.getElementById(id).classList.remove('on');}
  function openInstall(){
    utilOpen('installModal');
    var installed=false; try{installed=window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;}catch(e){}
    document.getElementById('installDone').style.display=installed?'block':'none';
    document.getElementById('installHint').style.display=(!INSTALL_PROMPT&&!installed)?'block':'none';
    document.getElementById('installNative').style.display=INSTALL_PROMPT?'inline-block':'none';
    var off=document.getElementById('installOffline');
    if(off) off.textContent='本站为纯静态站点：无后台服务，离线缓存已停用。';
  }
  var FB_TYPE='内容错误';
  function fbEnv(){
    var d=new Date(), p=function(n){return String(n).padStart(2,'0');};
    return '版本：v2026-11-28-40\n页面：'+location.href+'\n设备：'+navigator.userAgent+'\n时间：'+d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+' '+p(d.getHours())+':'+p(d.getMinutes());
  }
  function openFeedback(){
    utilOpen('feedbackModal');
    document.getElementById('fbEnv').textContent='自动附带：版本、当前页面、设备、时间';
  }
  function fbBuild(){
    return '【'+FB_TYPE+'】\n'+((document.getElementById('fbText').value||'').trim()||'（未填写具体说明）')+'\n\n'+fbEnv();
  }
  var QUIZ={list:[],idx:0,score:0,tier:'easy',answered:false};
  var QUIZ_LOADING=null;
  function loadQuizData(){
    if(window.QUIZ_BANK) return Promise.resolve(window.QUIZ_BANK);
    if(QUIZ_LOADING) return QUIZ_LOADING;
    QUIZ_LOADING=new Promise(function(resolve,reject){
      var s=document.createElement('script');s.src='quiz-data.js';s.onload=function(){resolve(window.QUIZ_BANK);};s.onerror=function(){reject(new Error('题库加载失败'));};document.head.appendChild(s);
    });
    return QUIZ_LOADING;
  }
  function quizStart(tier){
    if(!window.QUIZ_BANK){document.getElementById('quizBody').innerHTML='<div class="quiz-sub">题库加载中…</div>';loadQuizData().then(function(){quizStart(tier);}).catch(function(e){document.getElementById('quizBody').innerHTML='<div class="quiz-sub">'+esc(e.message||e)+'</div>';});return;}
    QUIZ.tier=tier; QUIZ.idx=0; QUIZ.score=0; QUIZ.answered=false;
    var bank=(window.QUIZ_BANK&&window.QUIZ_BANK.tiers)||{};
    var src=(bank[tier]||[]).slice();
    for(var i=src.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1));var x=src[i];src[i]=src[j];src[j]=x;}
    QUIZ.list=src.slice(0,10); quizRender();
  }
  function quizOpen(){
    document.getElementById('quizModal').classList.add('on');
    document.getElementById('quizBody').innerHTML='<div class="quiz-title">动物小测验</div><div class="quiz-sub">题库加载中…（约 2 MB）</div>';
    loadQuizData().then(function(){quizHome();}).catch(function(e){document.getElementById('quizBody').innerHTML='<div class="quiz-title">题库加载失败</div><div class="quiz-sub">'+esc(e.message||e)+'</div>';});
  }
  function quizHome(){
    if(!window.QUIZ_BANK){document.getElementById('quizBody').innerHTML='<div class="quiz-title">题库未加载</div><div class="quiz-sub">请关闭后重新打开测验。</div>';return;}
    document.getElementById('quizBody').innerHTML='<div class="quiz-title">动物小测验</div><div class="quiz-sub">10 题 · 每题四选一 · 选难度开始</div><div class="quiz-tier"><button data-tier="easy">简单</button><button data-tier="medium">中等</button><button data-tier="hard">困难</button></div>';
    document.querySelectorAll('#quizBody [data-tier]').forEach(function(b){b.onclick=function(){quizStart(b.getAttribute('data-tier'));};});
  }
  function quizRender(){
    if(QUIZ.idx>=QUIZ.list.length){ quizResult(); return; }
    var q=QUIZ.list[QUIZ.idx]; QUIZ.answered=false;
    var opts=(q.opts||[]).map(function(o,i){return '<button type="button" class="quiz-opt" data-i="'+i+'">'+esc(o.zh||o.en||'')+'</button>';}).join('');
    var qimg=q.img?('<img class="quiz-img" src="'+(q.img.indexOf('assets/')===0?'../'+q.img:q.img)+'" alt="">'):'';
    document.getElementById('quizBody').innerHTML='<div class="quiz-progress">第 '+(QUIZ.idx+1)+' / '+QUIZ.list.length+' 题 · 得分 '+QUIZ.score+'</div>'+qimg+'<div class="quiz-q">'+esc(q.q_zh||q.q_en||'')+'</div><div class="quiz-opts">'+opts+'</div><div id="quizFb"></div><div id="quizNextWrap"></div>';
    document.querySelectorAll('#quizBody .quiz-opt').forEach(function(b){b.onclick=function(){
      if(QUIZ.answered) return; QUIZ.answered=true;
      var i=Number(b.getAttribute('data-i')), ok=i===Number(q.ans);
      document.querySelectorAll('#quizBody .quiz-opt').forEach(function(x){var xi=Number(x.getAttribute('data-i'));if(xi===Number(q.ans))x.classList.add('correct');else if(xi===i)x.classList.add('wrong');});
      if(ok) QUIZ.score++;
      document.getElementById('quizFb').innerHTML='<div class="quiz-fb">'+(ok?'<b>答对了</b>':'<b>答错了</b>')+' · '+esc(q.exp_zh||q.exp_en||'')+'</div>';
      document.getElementById('quizNextWrap').innerHTML='<button type="button" class="quiz-next" id="quizNext">'+(QUIZ.idx===QUIZ.list.length-1?'看结果':'下一题')+'</button>';
      document.getElementById('quizNext').onclick=function(){QUIZ.idx++;quizRender();};
    };});
  }
  function quizResult(){
    var pct=QUIZ.list.length?Math.round(QUIZ.score/QUIZ.list.length*100):0;
    document.getElementById('quizBody').innerHTML='<div class="quiz-result"><div class="quiz-title">测验完成</div><div class="quiz-score">'+QUIZ.score+' / '+QUIZ.list.length+'</div><p>正确率 '+pct+'% · '+QUIZ.tier+' 难度</p><div class="quiz-tier" style="justify-content:center"><button id="quizAgain">再来一局</button><button id="quizHome">换难度</button></div></div>';
    document.getElementById('quizAgain').onclick=function(){quizStart(QUIZ.tier);};
    document.getElementById('quizHome').onclick=quizHome;
  }
  var CMP=[];
  var CMP_COLORS=['#2f6b47','#b07a24','#4f7c8a','#8a5a7a','#5a7a4f'];
  var CMP_SCALE=100;
  var CMP_HINT='';
  function radarValues(name,isSub){
    try{
      if(isSub){
        var si=window.RADAR_SUB&&window.RADAR_SUB[name];
        if(si&&si.v100) return {vals:si.v100,scale:100};
        if(si&&si.v10) return {vals:si.v10.map(function(v){return Number(v)*10;}),scale:100};
        return null;
      }
      var a=window.RADAR_SP_ABS&&window.RADAR_SP_ABS[name];
      if(a&&a.v) return {vals:a.v,scale:100};
      var b=window.RADAR_SP&&window.RADAR_SP[name];
      if(b&&b.v) return {vals:b.v.map(function(v){return Number(v)*10;}),scale:100};
    }catch(e){}
    return null;
  }
  function cmpBreedByName(name){return BREED_BY_NAME[name]||null;}
  function cmpValuesOf(item){
    if(item.isBreed){
      var b=(BREED_BY_ID||{})[item.breedId]; if(!b) return null;
      if(b.r100&&b.r100.length) return {vals:b.r100,scale:100};
      if(b.r10&&b.r10.length) return {vals:b.r10.map(function(v){return Number(v)*10;}),scale:100};
      return null;
    }
    return radarValues(item.name,item.isSub,CMP_SCALE);
  }
  function addCompare(name,isSub,isBreed){
    if(isBreed){if(!cmpBreedByName(name))return;}else if(!radarValues(name,isSub,100)) return;
    if(CMP.some(function(x){return x.name===name;})) return;
    if(CMP.length>=5){CMP_HINT='最多对比 5 个';updateCmpBar();return;}
    var item={name:name,isSub:isSub};
    if(isBreed){item.isBreed=true;item.breedId=cmpBreedByName(name).id;}
    CMP.push(item);
    CMP_HINT='';
    updateCmpBar();
  }
  function updateCmpBar(){
    var bar=document.getElementById('cmpBar'); if(!bar)return;
    document.getElementById('cmpCount').textContent='已选 '+CMP.length+' 个';
    bar.classList.toggle('on',CMP.length>0);
    var b=document.getElementById('cmpAddBtn');
    if(b){var on=CMP.some(function(x){return x.name===b.getAttribute('data-name');});b.textContent=on?'已加入对比':'＋ 加入对比';b.classList.toggle('done',on);}
  }
  function cmpAllNames(){
    var set={};
    ['RADAR_SP','RADAR_SP_ABS','RADAR_SUB'].forEach(function(k){
      var o=window[k]||{};
      Object.keys(o).forEach(function(n){if(radarValues(n,k==='RADAR_SUB',100))set[n]=1;});
    });
    Object.keys(BREED_BY_NAME).forEach(function(n){var b=BREED_BY_NAME[n];if((b.r100&&b.r100.length)||(b.r10&&b.r10.length))set[n]=1;});
    return Object.keys(set).sort();
  }
  function cmpSvg(items){
    var labels=window.RADAR_LABELS||['适应力','智慧','食性广度','种群数量','社会性','人类伴生度'];
    var W=560,H=390,cx=250,cy=190,R=130,n=6;
    function pt(i,r){var a=(-90+60*i)*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];}
    var g='';
    [0.25,0.5,0.75,1].forEach(function(k){var ring=[];for(var i=0;i<n;i++){var p=pt(i,R*k);ring.push(p[0].toFixed(1)+','+p[1].toFixed(1));}g+='<polygon points="'+ring.join(' ')+'" fill="none" stroke="#E3E7E4" stroke-width="1"/>';});
    for(var i=0;i<n;i++){var p=pt(i,R);g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" stroke="#E3E7E4" stroke-width="1"/>';}
    items.forEach(function(it,idx){var rv=cmpValuesOf(it);if(!rv)return;var pts=[];for(var i=0;i<n;i++){var v=Math.max(0,Math.min(CMP_SCALE,Number(rv.vals[i])||0))/CMP_SCALE;var p=pt(i,R*v);pts.push(p[0].toFixed(1)+','+p[1].toFixed(1));}g+='<polygon points="'+pts.join(' ')+'" fill="'+CMP_COLORS[idx%5]+'22" stroke="'+CMP_COLORS[idx%5]+'" stroke-width="2"/>';for(var i=0;i<n;i++){var v=Math.max(0,Math.min(CMP_SCALE,Number(rv.vals[i])||0))/CMP_SCALE;var p=pt(i,R*v);g+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="2.5" fill="'+CMP_COLORS[idx%5]+'"/>';}});
    for(var i=0;i<n;i++){var p=pt(i,R+26);g+='<text x="'+p[0].toFixed(1)+'" y="'+p[1].toFixed(1)+'" text-anchor="middle" font-size="12" fill="#4A5A64">'+esc(labels[i])+'</text>';}
    return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;max-width:560px;height:auto;display:block;margin:0 auto">'+g+'</svg>';
  }
  function renderCmp(){
    var body=document.getElementById('cmpBody'); if(!body)return;
    var labels=window.RADAR_LABELS||['适应力','智慧','食性广度','种群数量','社会性','人类伴生度'];
    var presets=[{t:'老虎 vs 狮子',p:['孟加拉虎','非洲狮']},{t:'猫科三强',p:['东北虎','亚洲狮','美洲豹']},{t:'金毛 vs 拉布拉多',p:['金毛寻回犬','拉布拉多寻回犬']},{t:'犬 vs 猫',p:['金毛寻回犬','波斯猫']}];
    var html='<div class="cmp-title">多体对比</div><div class="cmp-sub">最多 5 个 · 支持中文名 · 全动物 0–100 绝对分，可跨物种比较</div>';
    html+='<div class="cm-presets"><span>试试现成对比</span>'+presets.map(function(x,i){return '<button type="button" data-p="'+i+'">'+esc(x.t)+'</button>';}).join('')+'</div>';
    html+='<div class="cm-bar"><input id="cmpNameInput" class="cm-input" list="cmpNames" placeholder="输入名称，如 孟加拉虎 / 非洲狮"><datalist id="cmpNames"></datalist><button type="button" id="cmpAddName">添加</button><button type="button" id="cmpClearAll">清空</button></div>';
    html+='<div class="cm-chips">'+(CMP.length?CMP.map(function(it,i){return '<span class="cm-chip" style="border-color:'+CMP_COLORS[i%5]+'">'+esc(it.name)+(it.isSub?'（亚种）':(it.isBreed?'（品种）':''))+'<i data-i="'+i+'">×</i></span>';}).join(''):'<span class="cm-empty-chip">尚未添加动物</span>')+'</div>';
    if(CMP_HINT) html+='<div class="cm-hint">'+esc(CMP_HINT)+'</div>';
    if(!CMP.length){ html+='<div class="cm-empty">在上面输入名称后点「添加」，最多 5 个。</div>'; }
    else{
      html+='<div class="cm-body">'+cmpSvg(CMP)+'<div class="cm-tablewrap"><table class="cmp-table"><thead><tr><th>维度</th>'+CMP.map(function(it,i){return '<th style="color:'+CMP_COLORS[i%5]+'">'+esc(it.name)+'</th>';}).join('')+'</tr></thead><tbody>';
      labels.forEach(function(lab,ax){
        var vals=CMP.map(function(it){var rv=cmpValuesOf(it);return rv?rv.vals[ax]:null;});
        var nums=vals.filter(function(v){return v!==null;});
        var mx=nums.length?Math.max.apply(null,nums):null, mn=nums.length?Math.min.apply(null,nums):null;
        html+='<tr><th>'+esc(lab)+'</th>'+vals.map(function(v){var cls='';if(v!==null&&mx!==null&&mx!==mn){if(v===mx)cls=' class="cm-hi"';else if(v===mn)cls=' class="cm-lo"';}return '<td'+cls+'>'+(v===null?'—':esc(v))+'</td>';}).join('')+'</tr>';
      });
      html+='<tr><th>移除</th>'+CMP.map(function(it,i){return '<td><button type="button" class="cm-rm" data-i="'+i+'">移除</button></td>';}).join('')+'</tr>';
      html+='</tbody></table></div></div>';
    }
    body.innerHTML=html;
    var dl=document.getElementById('cmpNames'); if(dl) dl.innerHTML=cmpAllNames().slice(0,900).map(function(n){return '<option value="'+esc(n)+'">';}).join('');
    body.querySelectorAll('.cm-presets [data-p]').forEach(function(b){b.onclick=function(){var ps=presets[Number(b.getAttribute('data-p'))].p;CMP=[];ps.forEach(function(n){if(radarValues(n,false,100))CMP.push({name:n,isSub:false});else if(radarValues(n,true,100))CMP.push({name:n,isSub:true});else{var bb=cmpBreedByName(n);if(bb)CMP.push({name:n,isBreed:true,breedId:bb.id});}});CMP_HINT='';renderCmp();updateCmpBar();};});
    var addName=function(){var inp=document.getElementById('cmpNameInput');var n=(inp.value||'').trim();if(!n)return;var bb=cmpBreedByName(n);if(bb){addCompare(n,false,true);renderCmp();return;}var isSub=!!(window.RADAR_SUB&&window.RADAR_SUB[n]);if(!radarValues(n,isSub,100)){CMP_HINT='没有找到「'+n+'」的评分数据';renderCmp();return;}addCompare(n,isSub);renderCmp();};
    var ab=document.getElementById('cmpAddName'); if(ab) ab.onclick=addName;
    var inp=document.getElementById('cmpNameInput'); if(inp) inp.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();addName();}});
    var ca=document.getElementById('cmpClearAll'); if(ca) ca.onclick=function(){CMP=[];CMP_HINT='';renderCmp();updateCmpBar();};
    body.querySelectorAll('.cm-chip i').forEach(function(x){x.onclick=function(){CMP.splice(Number(x.getAttribute('data-i')),1);renderCmp();updateCmpBar();};});
    body.querySelectorAll('.cm-rm').forEach(function(b){b.onclick=function(){CMP.splice(Number(b.getAttribute('data-i')),1);renderCmp();updateCmpBar();};});
  }
  function radarSvg(vals,scale){
    if (!vals || vals.length<6) return '';
    var labels=(window.RADAR_LABELS||['适应力','智慧','食性广度','种群数量','社会性','人类伴生度']);
    var W=360,H=310,cx=180,cy=145,R=100,n=6;
    function pt(i,r){var a=(-90+60*i)*Math.PI/180;return [cx+r*Math.cos(a),cy+r*Math.sin(a)];}
    var g='';
    [0.25,0.5,0.75,1].forEach(function(k){var ring=[];for(var i=0;i<n;i++){var p=pt(i,R*k);ring.push(p[0].toFixed(1)+','+p[1].toFixed(1));}g+='<polygon points="'+ring.join(' ')+'" fill="none" stroke="#E3E7E4" stroke-width="1"/>';});
    for(var i=0;i<n;i++){var p=pt(i,R);g+='<line x1="'+cx+'" y1="'+cy+'" x2="'+p[0].toFixed(1)+'" y2="'+p[1].toFixed(1)+'" stroke="#E3E7E4" stroke-width="1"/>';}
    var pts=[];
    for(var i=0;i<n;i++){var v=Math.max(0,Math.min(1,(Number(vals[i])||0)/(scale===10?10:100)));var p=pt(i,R*v);pts.push(p[0].toFixed(1)+','+p[1].toFixed(1));}
    g+='<polygon points="'+pts.join(' ')+'" fill="rgba(63,122,86,.25)" stroke="#3F7A56" stroke-width="2"/>';
    for(var i=0;i<n;i++){var v=Math.max(0,Math.min(1,(Number(vals[i])||0)/(scale===10?10:100)));var p=pt(i,R*v);g+='<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="3" fill="#3F7A56"/>';var lp=pt(i,R+24);g+='<text x="'+lp[0].toFixed(1)+'" y="'+lp[1].toFixed(1)+'" text-anchor="middle" font-size="11" fill="#4A5A64">'+esc(labels[i])+'</text>';var vp=pt(i,R*v+12);g+='<text x="'+vp[0].toFixed(1)+'" y="'+vp[1].toFixed(1)+'" text-anchor="middle" font-size="10" fill="#6F7C84">'+esc(vals[i])+'</text>';}
    return '<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;max-width:360px;height:auto;display:block;margin:0 auto" role="img" aria-label="六维评分">'+g+'</svg>';
  }
  (function(){
    var LB=document.getElementById('lightbox'); if(!LB) return;
    var LB_IMG=document.getElementById('lbImg');
    var clamp=function(v,a,b){return Math.min(b,Math.max(a,v));};
    var z=1,tx=0,ty=0,raf=0,dirty=false,pointers=new Map(),pinchStart=0,pinchZ=1,pinchMid=null,moved=0,lastTap=0;
    function halfW(){return (LB_IMG.clientWidth*z)/2;} function halfH(){return (LB_IMG.clientHeight*z)/2;}
    function clampPan(){var mx=Math.max(0,halfW()-40),my=Math.max(0,halfH()-40);tx=clamp(tx,-mx,mx);ty=clamp(ty,-my,my);}
    function render(){if(raf)return;raf=requestAnimationFrame(function(){raf=0;if(!dirty)return;dirty=false;LB_IMG.style.transform='translate3d('+tx+'px,'+ty+'px,0) scale('+z+')';});}
    function mark(){dirty=true;render();}
    function reset(){z=1;tx=0;ty=0;mark();}
    function open(img){LB_IMG.removeAttribute('style');LB_IMG.src=img.src;LB_IMG.alt=img.alt||'';z=1;tx=0;ty=0;LB.classList.add('on');LB.setAttribute('aria-hidden','false');document.body.classList.add('lb-open');}
    function close(){LB.classList.remove('on','dragging');LB.setAttribute('aria-hidden','true');document.body.classList.remove('lb-open');pointers.clear();}
    function zoomAt(cx,cy,factor){var r=LB_IMG.getBoundingClientRect();var ox=r.left+r.width/2,oy=r.top+r.height/2;var nz=clamp(z*factor,1,8);if(nz===z)return;var k=nz/z;tx+=(1-k)*(cx-ox);ty+=(1-k)*(cy-oy);z=nz;if(z===1){tx=0;ty=0;}clampPan();mark();}
    document.addEventListener('click',function(e){var img=e.target.closest?e.target.closest('.dc-img,.breed-top img'):null;if(img){e.preventDefault();open(img);return;}if(e.target===LB)close();});
    LB.addEventListener('wheel',function(e){if(!LB.classList.contains('on'))return;e.preventDefault();zoomAt(e.clientX,e.clientY,Math.exp(-e.deltaY*0.0018));},{passive:false});
    LB.addEventListener('pointerdown',function(e){if(!LB.classList.contains('on'))return;if(e.target===LB){close();return;}e.preventDefault();pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});LB_IMG.setPointerCapture&&LB_IMG.setPointerCapture(e.pointerId);moved=0;if(pointers.size===2){var p=Array.from(pointers.values());var a=p[0],b=p[1];pinchStart=Math.hypot(a.x-b.x,a.y-b.y)||1;pinchZ=z;pinchMid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};}if(z>1)LB.classList.add('dragging');},{passive:false});
    LB.addEventListener('pointermove',function(e){var p=pointers.get(e.pointerId);if(!p)return;e.preventDefault();var dx=e.clientX-p.x,dy=e.clientY-p.y;p.x=e.clientX;p.y=e.clientY;moved+=Math.abs(dx)+Math.abs(dy);if(pointers.size===2){var arr=Array.from(pointers.values());var a=arr[0],b=arr[1];var d=Math.hypot(a.x-b.x,a.y-b.y)||1;var mid={x:(a.x+b.x)/2,y:(a.y+b.y)/2};var nz=clamp(pinchZ*(d/pinchStart),1,8);zoomAt(mid.x,mid.y,nz/z);tx+=mid.x-pinchMid.x;ty+=mid.y-pinchMid.y;pinchMid=mid;clampPan();mark();return;}if(z>1){tx+=dx;ty+=dy;clampPan();mark();}},{passive:false});
    function up(e){if(!pointers.has(e.pointerId))return;pointers.delete(e.pointerId);if(pointers.size<2)pinchStart=0;if(pointers.size===0)LB.classList.remove('dragging');if(moved<12){var now=Date.now();if(now-lastTap<340){if(z>1)reset();else zoomAt(e.clientX,e.clientY,2.5);lastTap=0;}else lastTap=now;}}
    LB.addEventListener('pointerup',up);LB.addEventListener('pointercancel',up);LB.addEventListener('pointerleave',function(e){if(e.pointerType!=='touch')up(e);});
    LB_IMG.addEventListener('dblclick',function(e){e.preventDefault();if(z>1)reset();else zoomAt(e.clientX,e.clientY,2.5);});
    document.addEventListener('keydown',function(e){if(!LB.classList.contains('on'))return;if(e.key==='Escape')close();if(e.key==='+'||e.key==='=')zoomAt(innerWidth/2,innerHeight/2,1.25);if(e.key==='-')zoomAt(innerWidth/2,innerHeight/2,0.8);if(e.key==='0')reset();});
  })();
  function showDetail(s, meta){
    var L=s.legacy||{}; meta=meta||{};
    var isSub=(s.rank==='亚种'||!!s.parent);
    var hasCn=!!(L.cn||s.cn);
    var cn=hasCn?(L.cn||s.cn):s.sci;
    var enName=(L.en||s.en||'');
    var displayCn=cn;
    if(isSub && cn){
      if(/（[^）]*亚种[^）]*）/.test(cn) || /\([^)]*亚种[^)]*\)/.test(cn)) displayCn=cn;
      else displayCn=cn.replace(/亚种$/, '')+'（亚种）';
    }
    var title=isEn()?(enName||s.sci)+((isSub&&enName)?' (Subspecies)':''):displayCn;
    var rankLabel=isSub?'亚种':'种';
    var sf=s.subfamily||(meta.parent&&meta.parent.subfamily)||'';
    var img=L.image?'<img class="dc-img" src="../'+esc(L.image)+'" alt="">':'';
    var imgCredit='';
    if(L.image_credit&&(L.image_credit.author||L.image_credit.license)){
      var _ic=L.image_credit;
      imgCredit='<div class="dc-credit">图：'+esc(_ic.author||'未署名')+' · '+esc(_ic.license||'')+(_ic.source_url?' · <a href="'+esc(_ic.source_url)+'" target="_blank" rel="noopener">'+esc(_ic.source||'来源')+'</a>':'')+'</div>';
    }
    var h='<div class="dc-head">'+img+'<div><div class="dc-title">'+esc(title)+'</div>'+(isEn()&&title===s.sci?'':'<div class="dc-sci">'+esc(s.sci)+'</div>')+(hasCn?'':'<div class="dc-no-cn">暂无中文名，暂以学名显示；本站不自动翻译或音译名称。</div>')+
      ((!isEn()&&enName)?'<div class="dc-en">'+esc(enName)+'</div>':'')+imgCredit+
      '<div style="margin-top:6px"><span class="dc-badge">'+esc(isEn()?(meta.order||''):orderCn(meta.order||''))+'</span><span class="dc-badge">'+esc(isEn()?(meta.family||''):familyCn(meta.family||''))+'</span>'+(sf?'<button type="button" class="dc-badge dc-badge-link" id="goSubfamily">'+esc(isEn()?sf:subfamilyCn(sf))+'</button>':'')+'<span class="dc-badge">'+esc(isEn()?(meta.genus||''):genusCn(meta.genus||''))+'</span>'+(isSub?'<span class="dc-badge">亚种</span>':'')+'</div></div></div>';
    var intro=L.intro||{}; var facts='';
    if(L.size&&(L.size.len||L.size.wt)) facts+='<div class="dc-line"><b>体型</b> '+esc(L.size.len||'')+' · '+esc(L.size.wt||'')+'</div>';
    if(L.maxw) facts+='<div class="dc-line"><b>记录最大</b> '+esc(L.maxw)+'</div>';
    if(L.ext) facts+='<div class="dc-line"><b>状态</b> 已灭绝</div>';
    if(intro.hab) facts+='<div class="dc-line"><b>栖息地</b> '+esc(intro.hab)+'</div>';
    if(intro.prey) facts+='<div class="dc-line"><b>食性</b> '+esc(intro.prey)+'</div>';
    if(intro.life) facts+='<div class="dc-line"><b>习性</b> '+esc(intro.life)+'</div>';
    var dist='';
    if(L.countries&&L.countries.length) dist+='<div class="dc-line"><b>国家记录</b> '+L.countries.length+' 个</div><div class="dc-chips">'+L.countries.slice(0,30).map(function(x){return '<span>'+esc((COUNTRY_CN[x]||{}).zh||x)+'</span>';}).join('')+'</div>';
    if(L.provinces&&L.provinces.length) dist+='<div class="dc-line" style="margin-top:8px"><b>省州记录</b> '+L.provinces.length+' 个</div><div class="dc-chips">'+L.provinces.slice(0,30).map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div>';
    if(L.dist) dist+='<div class="dc-line" style="margin-top:8px"><b>分布描述</b> '+esc(L.dist)+'</div>';
    var subsHtml=isSub?'':(s.subspecies||[]).map(function(x){var sl=x.legacy||{};return '<span class="dc-sub" data-sub-id="'+esc(x.id)+'">'+esc(sl.cn||x.sci)+'</span>';}).join('');
    var parentHtml=isSub&&meta.parent?'<div class="dc-sec"><h3>所属种</h3><div class="dc-line"><a href="javascript:void(0)" class="dc-link" id="goParent">'+esc((meta.parent.legacy||{}).cn||meta.parent.cn||meta.parent.sci)+' · '+esc(meta.parent.sci)+' →</a></div></div>':'';
    var alias=(L.alias||[]).filter(function(x){return String(x).toLowerCase()!==String(cn).toLowerCase();}).slice(0,8);
    var mapBtn=(L.provinces&&L.provinces.length)?'<div class="dc-sec"><button type="button" class="dc-link" id="openMapBtn">查看省州分布图 →</button></div>':'';
    var taxNote=s.id==='legacy_sub_canis_lupus_familiaris'?'<div class="dc-sec"><h3>分类说明</h3><div class="dc-line">本站按生物学种概念（BSC）将家犬归为狼的家养亚种 Canis lupus familiaris；MDD v2.5 将其单列为 Canis familiaris。</div></div>':'';
    var _dIntro=L.intro||{};
    var _dContent=!!(L.image||L.size||L.maxw||(L.countries&&L.countries.length)||(L.provinces&&L.provinces.length)||L.dist||_dIntro.hab||_dIntro.prey||_dIntro.life);
    var contentNote=!_dContent?'<div class="dc-sec"><div class="dc-line" style="color:#8a6b2f">当前仅有分类名录，暂无介绍、图片或分布资料。</div></div>':'';
    var profile=L.profile?'<a class="dc-link" href="../动物分类查询.html#/species/'+esc(L.profile)+'" target="_blank">打开完整介绍页 →</a>':'';
    var rv=radarValues(cn,isSub);
    var actionsHtml='<div class="dc-sec dc-actions">';
    if(rv) actionsHtml+='<button type="button" class="cmp-add" id="cmpAddBtn" data-name="'+esc(cn)+'">＋ 加入对比</button>';
    actionsHtml+='<button type="button" class="cmp-add ai-species-btn" id="aiSpeciesBtn">🤖 AI 解读</button></div>';
    $('detailBody').innerHTML=h+(facts?'<div class="dc-sec"><h3>资料</h3>'+facts+'</div>':'')+actionsHtml+biteHtml(cn)+breedSection(s.id)+
      (dist?'<div class="dc-sec"><h3>分布</h3>'+dist+'</div>':'')+
      (alias.length?'<div class="dc-sec"><h3>别名</h3><div class="dc-chips">'+alias.map(function(x){return '<span>'+esc(x)+'</span>';}).join('')+'</div></div>':'')+
      parentHtml+mapBtn+taxNote+contentNote+
      (subsHtml?'<div class="dc-sec"><h3>亚种</h3><div class="dc-chips">'+subsHtml+'</div></div>':'')+
      (!L.cn?'<div class="dc-sec" style="color:#8a6b2f;font-size:12px">该分类单元暂无现有资料卡。</div>':'')+
      (profile?'<div class="dc-sec">'+profile+'</div>':'');
    var gsf=$('goSubfamily'); if(gsf) gsf.onclick=function(){ $('detailModal').classList.remove('on'); openSubfamily({o:meta.order,f:meta.family,sf:sf,g:meta.genus}); };
    $('detailBody').querySelectorAll('.dc-sub[data-sub-id]').forEach(function(el){
      el.onclick=function(){
        var sid=el.getAttribute('data-sub-id');
        var arr=(s.subspecies||[]).filter(function(x){return x.id===sid;});
        if(arr.length) showDetail(arr[0], {order:meta.order,family:meta.family,genus:meta.genus,parent:s});
      };
    });
    var gp=$('goParent');
    if(gp) gp.onclick=function(){ showDetail(meta.parent, {order:meta.order,family:meta.family,genus:meta.genus}); };
    var mb=$('openMapBtn');
    if(mb) mb.onclick=function(){ if(window.openDist) window.openDist(L.cn||s.cn||cn); else openLegacy('../动物分类查询.html?sp='+encodeURIComponent(L.cn||s.cn||cn)+'&embed=1'); };
    var rnb=$('radarNoteBtn');
    if(rnb) rnb.onclick=function(){ var box=$('radarNoteBox'); if(!box)return; var on=box.style.display!=='none'; box.style.display=on?'none':'block'; this.textContent=on?'评分说明 ▾':'收起说明 ▴'; };
    var cab=$('cmpAddBtn');
    if(cab) cab.onclick=function(){ addCompare(cab.getAttribute('data-name'),isSub); };
    $('detailBody').querySelectorAll('[data-breed]').forEach(function(el){el.onclick=function(){openBreed(el.getAttribute('data-breed'));};});
    var aib=$('aiSpeciesBtn');
    if(aib) aib.onclick=function(){ aiOpen({name:cn,la:(L.la||s.la||''),fam:meta.family||'',order:meta.order||''}); };
    updateCmpBar();
    $('detailModal').classList.add('on');
  }
  function openLegacy(url){
    document.getElementById('legacyFrame').src=url;
    document.getElementById('legacyModal').classList.add('on');
  }
  function closeLegacy(){
    document.getElementById('legacyModal').classList.remove('on');
    document.getElementById('legacyFrame').src='about:blank';
  }
  function bindListClick(){
    $('list').addEventListener('click', function(e){
      var el=e.target.closest && e.target.closest('.sp.clickable');
      if(!el) return;
      var meta=currentMeta[el.getAttribute('data-id')];
      if(meta) showDetail(meta.s, meta);
    });
  }
  function route(){
    var m=location.hash.match(/^#\/order\/([^/]+)/);
    if(m && ORDER_ID && M.orders.some(function(o){return o.id===m[1];})){
      loadOrder(m[1]).then(function(shard){ if(shard) renderOrder(m[1], shard); });
    } else {
      renderHome();
    }
  }
  var TRAD_CN = {'長':'长','頸':'颈','貓':'猫','獅':'狮','鯨':'鲸','馬':'马','鳥':'鸟','龜':'龟','龍':'龙','豬':'猪','驢':'驴','駱':'骆','駝':'驼','樹':'树','懶':'懒','無':'无','獺':'獭','蝟':'猬','鼴':'鼹','騾':'骡','鯊':'鲨'};
  var SEARCH_SYNONYMS = {'老虎':['虎'],'狮子':['狮'],'鲸鱼':['鲸'],'猴子':['猴'],'老鼠':['鼠'],'犀牛':['犀'],'野猪':['猪'],'野兔':['兔']};
  function normalizeQuery(s){
    s=String(s||'').normalize('NFKC').toLowerCase();
    s=s.replace(/[長頸貓獅鯨馬鳥龜龍豬驢駱駝樹懶無獺蝟鼴騾鯊]/g,function(ch){return TRAD_CN[ch]||ch;});
    s=s.replace(/[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/g,function(ch){
      return {'ā':'a','á':'a','ǎ':'a','à':'a','ē':'e','é':'e','ě':'e','è':'e','ī':'i','í':'i','ǐ':'i','ì':'i','ō':'o','ó':'o','ǒ':'o','ò':'o','ū':'u','ú':'u','ǔ':'u','ù':'u','ǖ':'v','ǘ':'v','ǚ':'v','ǜ':'v','ü':'v'}[ch]||ch;
    });
    s=s.replace(/[1-5]/g,'').replace(/\s+/g,'');
    return s;
  }
  function scoreEntry(e,q){
    var fields=[e.c||'',e.p||'',e.n||'',e.s||'',e.e||''].concat(e.a||[]), best=-1;
    for(var i=0;i<fields.length;i++){
      var f=String(fields[i]).toLowerCase().replace(/\s+/g,''); if(!f) continue;
      if(f===q) best=Math.max(best,100); else if(f.indexOf(q)===0) best=Math.max(best,85); else if(f.indexOf(q)>=0) best=Math.max(best,60);
    }
    if(best>=0 && e.r==='种') best+=2;
    return best;
  }
  function loadFullIndex(){
    if(fullIndex) return Promise.resolve(fullIndex);
    return loadScript(withV('../data/search/search-index.js')).then(function(){ fullIndex=window.__SEARCH_INDEX; return fullIndex; });
  }
  function loadCnInit(){
    if(cnInit) return Promise.resolve(cnInit);
    return loadScript(withV('../data/search/cn-initials.js')).then(function(){ cnInit=window.__CN_INITIALS; return cnInit; });
  }
  function loadShard(key){
    if(shardCache[key]) return Promise.resolve(shardCache[key]);
    return loadScript(withV('../data/search/shards/' + key + '.js')).then(function(){
      var s=window['__SEARCH_SHARD_' + key]; shardCache[key]=s; return s;
    });
  }
  function collectOne(entries,q){
    var arr=[];
    for(var i=0;i<entries.length;i++){
      var e=entries[i];
      var sc=scoreEntry(e,q); if(sc>=0) arr.push({e:e,sc:sc});
    }
    arr.sort(function(a,b){return b.sc-a.sc;});
    return arr;
  }
  function collect(entries,q){
    var arr=collectOne(entries,q);
    if(arr.length) return arr;
    var alts=SEARCH_SYNONYMS[q]||[];
    for(var v=0;v<alts.length;v++){
      arr=collectOne(entries,alts[v]);
      if(arr.length) return arr;
    }
    return [];
  }
  function hl(text,q){
    text=String(text==null?'':text); if(!q) return esc(text);
    var i=text.toLowerCase().indexOf(q); if(i<0) return esc(text);
    return esc(text.slice(0,i))+'<mark>'+esc(text.slice(i,i+q.length))+'</mark>'+esc(text.slice(i+q.length));
  }
  function edit1(a,b){
    if(Math.abs(a.length-b.length)>1) return false;
    var i=0,j=0,diff=0;
    while(i<a.length&&j<b.length){
      if(a[i]===b[j]){i++;j++;continue;}
      diff++; if(diff>1) return false;
      if(a.length>b.length){i++;}
      else if(b.length>a.length){j++;}
      else {i++;j++;}
    }
    if(i<a.length||j<b.length) diff++;
    return diff<=1;
  }
  function fuzzyEntries(entries,q){
    var ascii=/^[a-z0-9]+$/.test(q);
    if((!ascii && q.length<2) || (ascii && q.length<3)) return [];
    var arr=[];
    for(var i=0;i<entries.length;i++){
      var e=entries[i];
      var fields=ascii?[e.s||'',e.e||''].concat(e.a||[]):[e.c||''].concat(e.a||[]);
      for(var k=0;k<fields.length;k++){
        var f=String(fields[k]).toLowerCase().replace(/\s+/g,'');
        if(f && edit1(f,q)){ arr.push({e:e,sc:40}); break; }
      }
      if(arr.length>=40) break;
    }
    return arr;
  }
  function openEntry(e){
    var id=e.i, oid=ORDER_ID[e.o];
    if(!oid) return;
    if(e.r==='品种'){ openBreed(String(e.i).replace('breed_','')); return; }
    if(e.r==='目'){ openOrder(e); return; }
    if(e.r==='亚目'){ openSuborder(e); return; }
    if(e.r==='科'){ openFamily(e); return; }
    if(e.r==='属'){ openGenus(e); return; }
    loadOrder(oid).then(function(shard){
      var found=null, foundSub=null, meta=null;
      Object.keys(shard.families).forEach(function(f){
        var fam=shard.families[f];
        Object.keys(fam.genera).forEach(function(g){
          fam.genera[g].species.forEach(function(s){
            if(s.id===id){ found=s; meta={order:shard.order,family:f,genus:g}; }
            (s.subspecies||[]).forEach(function(ss){
              if(ss.id===id){ found=s; foundSub=ss; meta={order:shard.order,family:f,genus:g}; }
            });
          });
        });
      });
      if(!found) return;
      renderOrders(oid);
      renderFamily(shard, meta.family);
      var target=document.querySelector('.sp[data-id="'+String(found.id).replace(/"/g,'')+'"]');
      if(target){ target.classList.add('locate'); target.scrollIntoView({block:'center',behavior:'smooth'}); setTimeout(function(){target.classList.remove('locate');},2400); }
      if(foundSub) showDetail(foundSub, {order:meta.order, family:meta.family, genus:meta.genus, parent:found});
      else showDetail(found, meta);
    });
  }
  function findEntryForTaxon(t){
    if(!t) return null;
    var wanted=[t.la,t.en,t.cn].filter(function(x){return !!x;}).map(function(x){return String(x).toLowerCase().replace(/\s+/g,'');});
    function fields(e){ return [e.c,e.s,e.e].concat(e.a||[]).filter(function(x){return !!x;}).map(function(x){return String(x).toLowerCase().replace(/\s+/g,'');}); }
    var entries=(fullIndex&&fullIndex.entries)||[];
    var exact=null, loose=null;
    entries.forEach(function(e){
      var fs=fields(e);
      for(var i=0;i<wanted.length;i++){
        if(fs.indexOf(wanted[i])>=0){ exact=exact||e; return; }
        for(var j=0;j<fs.length;j++){
          if(fs[j].indexOf(wanted[i])===0 || wanted[i].indexOf(fs[j])===0){ loose=loose||e; return; }
        }
      }
    });
    return exact||loose;
  }
  window.openTreeFromGlobe=function(t){
    var go=function(){
      var e=findEntryForTaxon(t);
      if(e){ openEntry(e); return; }
      var q=t.cn||t.en||t.la||'';
      if(q){ var inp=document.getElementById('q'); if(inp){ inp.value=q; } doSearch(q); }
    };
    if(fullIndex) go(); else loadFullIndex().then(go).catch(function(){});
  };
  function fieldNorm(x){ return String(x==null?'':x).toLowerCase().replace(/\s+/g,''); }
  function isExact(e,q){
    var fields=[e.c||'',e.s||'',e.e||'',e.p||'',e.n||''].concat(e.a||[]);
    for(var i=0;i<fields.length;i++) if(fieldNorm(fields[i])===q) return true;
    return false;
  }
  function renderResults(arr,q,fuzzy){
    quickHide();
    showMain();
    var mm=document.querySelector('.main'); if(mm) mm.classList.remove('blank');
    $('crumb').innerHTML=(isEn()?'Search results · <b>':'搜索结果 · <b>')+fmt(arr.length)+'</b>'+(fuzzy?' <span style="color:#b07a24;font-size:11px">'+(isEn()?'fuzzy match':'近似匹配')+'</span>':'');
    $('list').innerHTML=arr.slice(0,200).map(function(x){
      var e=x.e, cn=e.c||'', en=e.e||'', sci=e.s||'';
      var title=isEn()?(en||sci||cn):cn;
      var sciShow=(isEn()&&title===sci)?'':'<span class="sci">'+hl(sci,q)+'</span>';
      var enShow=(!isEn()&&en)?'<span class="en">'+hl(en,q)+'</span>':'';
      var ali=(e.a||[]).filter(function(x){return String(x).toLowerCase()!==String(cn).toLowerCase()&&String(x).toLowerCase()!==String(sci).toLowerCase()&&(!isEn()||!/[\u4e00-\u9fff]/.test(String(x)));}).slice(0,3);
      return '<div class="sp clickable" data-search="'+esc(e.i)+'"><div class="sp-top">'+(title?'<span class="cn">'+hl(title,q)+'</span>':'')+sciShow+enShow+'<span class="badge">'+esc(e.r)+'</span></div>'+(ali.length?'<div class="desc">别名：'+ali.map(function(a){return hl(a,q);}).join(' / ')+'</div>':'')+'<div class="desc">'+esc(isEn()?(e.o||''):orderCn(e.o))+' › '+esc(isEn()?(e.f||''):familyCn(e.f))+'</div></div>';
    }).join('') || '<div class="empty">'+(isEn()?'No matches<br><span style="font-size:12px">Try: Tiger, Panda, Lion, Snow Leopard, Panthera</span>':'没有匹配<br><span style="font-size:12px">试试：老虎、熊猫、山狮、雪豹、Panthera</span>')+'</div>';
    $('list').querySelectorAll('[data-search]').forEach(function(el){
      el.onclick=function(){
        var id=el.getAttribute('data-search');
        var rec=arr.filter(function(x){return x.e.i===id;})[0];
        if(rec) openEntry(rec.e);
      };
    });
  }
  function setRankActive(){
    document.querySelectorAll('#rankFilter button').forEach(function(b){ b.classList.toggle('on',(b.getAttribute('data-rank')||'')===rankFilter); });
  }
  function updateRankCounts(all){
    var counts={'':all.length,'目':0,'亚目':0,'科':0,'属':0,'种':0,'亚种':0,'品种':0};
    all.forEach(function(x){ if(counts[x.e.r]!=null) counts[x.e.r]++; });
    document.querySelectorAll('#rankFilter button').forEach(function(b){
      var r=b.getAttribute('data-rank')||'', label=b.getAttribute('data-label')||b.textContent.replace(/\s+\d+$/,'');
      b.textContent=label+(r===''||counts[r]!=null?' '+counts[r]:'');
    });
  }
  function resetRankCounts(){
    document.querySelectorAll('#rankFilter button').forEach(function(b){ b.textContent=b.getAttribute('data-label')||b.textContent; });
  }
  function syncRankUrl(){
    try{
      var u=new URL(location.href);
      if(rankFilter) u.searchParams.set('rank',rankFilter); else u.searchParams.delete('rank');
      history.replaceState(null,'',u.toString());
    }catch(e){}
  }
  function runSearch(entries,q,fuzzy){
    var all=fuzzy?entries:collect(entries,q);
    if(onlyMissing) all=all.filter(function(x){return !((x.e.c||'').trim());});
    updateRankCounts(all);
    var arr=all;
    if(rankFilter) arr=all.filter(function(x){return x.e.r===rankFilter;});
    renderResults(arr,q,fuzzy);
    return arr.length;
  }
  function fullSearch(q){
    setLoad('正在加载搜索索引…');
    return loadFullIndex().then(function(idx){
      setLoad('');
      var entries=(idx&&idx.entries)||[];
      var arr=collect(entries,q);
      if(!arr.length){
        var fz=fuzzyEntries(entries,q);
        if(fz.length){ runSearch(fz,q,true); return; }
      }
      runSearch(entries,q,false);
    }).catch(function(){ showSearchError(); });
  }
  function showSearchError(){
    setLoad('');
    document.getElementById('crumb').textContent='搜索加载失败';
    document.getElementById('list').innerHTML='<div class="empty">搜索索引没加载成功。<br><button id="retrySearch" style="margin-top:10px;border:1px solid #c9d9cc;background:#fff;border-radius:7px;padding:6px 12px;cursor:pointer">重试</button></div>';
    var b=document.getElementById('retrySearch');
    if(b) b.onclick=function(){ fullSearch(normalizeQuery(document.getElementById('q').value)); };
  }
  function doSearch(q){
    var _m=document.getElementById('detailModal'); if(_m) _m.classList.remove('on');
    q=normalizeQuery(q);
    if(!q){ resetRankCounts(); route(); return; }
    var first=q.charAt(0), key='';
    if('a'<=first && first<='z' || '0'<=first && first<='9'){
      // 拉丁字段需要任意子串，直接走完整索引，避免漏结果
      return fullSearch(q);
    }
    if(/\u4e00/.test(first) || first.charCodeAt(0)>=0x4e00 && first.charCodeAt(0)<=0x9fff){
      setLoad('加载汉字索引…');
      loadCnInit().then(function(map){
        key=(map&&map[first])||'';
        if(!key) return fullSearch(q);
        setLoad('正在加载搜索分片 ' + key + '…');
        return loadShard(key).then(function(sh){ var n=runSearch((sh&&sh.entries)||[],q,false); setLoad(''); if(!n) return fullSearch(q); });
      }).catch(function(){ return fullSearch(q); });
      return;
    }
    fullSearch(q);
  }
  document.getElementById('compareBtn').onclick=function(){ renderCmp(); document.getElementById('cmpModal').classList.add('on'); };
  document.getElementById('cmpOpen').onclick=function(){ renderCmp(); document.getElementById('cmpModal').classList.add('on'); };
  document.getElementById('cmpClear').onclick=function(){ CMP=[]; updateCmpBar(); };
  document.getElementById('cmpClose').onclick=function(){ document.getElementById('cmpModal').classList.remove('on'); };
  document.getElementById('cmpModal').addEventListener('click',function(e){ if(e.target===this) this.classList.remove('on'); });
  document.getElementById('biteClose').onclick=function(){ document.getElementById('biteModal').classList.remove('on'); };
  document.getElementById('biteModal').addEventListener('click',function(e){ if(e.target===this) this.classList.remove('on'); });
  $('detailClose').onclick=function(){ $('detailModal').classList.remove('on'); };
  $('legacyClose').onclick=closeLegacy;
  $('legacyModal').addEventListener('click',function(e){ if(e.target===this) closeLegacy(); });
  $('openGlobeBtn').onclick=function(){ var gb=document.getElementById('globeBtn'); if(gb) gb.click(); };
  document.getElementById('footerFeedback').onclick=function(){ openFeedback(); };
  document.getElementById('totop').onclick=function(){ window.scrollTo({top:0,behavior:'smooth'}); };
  document.getElementById('tobottom').onclick=function(){ var f=document.getElementById('siteFooter'); if(f) f.scrollIntoView({behavior:'smooth',block:'end'}); };
  function updateScrollButtons(){
    var max=document.documentElement.scrollHeight-window.innerHeight;
    var top=document.getElementById('totop'), bottom=document.getElementById('tobottom');
    if(top) top.classList.toggle('show',window.scrollY>300);
    if(bottom) bottom.classList.toggle('show',max-window.scrollY>260);
  }
  window.addEventListener('scroll',updateScrollButtons,{passive:true});
  window.addEventListener('resize',updateScrollButtons);
  updateScrollButtons();
  function anyOverlayOpen(){
    return !!document.querySelector('.detail-modal.on,.dist-modal.on,.globe-modal.on,.quiz-modal.on,.ai-modal.on,.cmp-modal.on,.install-modal.on,.feedback-modal.on,.lb.on');
  }
  function syncOrdersToggle(){
    var b=document.getElementById('ordersToggle'); if(!b) return;
    var collapsed=document.body.classList.contains('main-collapsed');
    b.style.top=''; b.style.right='';
    if(anyOverlayOpen() || !current || collapsed){ b.style.display='none'; return; }
    b.style.display='block';
    b.innerHTML='‹ 收起';
    b.title='收起右侧面板';
    b.setAttribute('aria-label','收起右侧面板');
  }
  function showMain(){ document.body.classList.remove('main-collapsed'); }
  document.getElementById('ordersToggle').onclick=function(){
    document.body.classList.add('main-collapsed');
    syncOrdersToggle();
  };
  window.addEventListener('resize',function(){ syncOrdersToggle(); });
  document.getElementById('randomBtn').onclick=randomLook;
  document.querySelectorAll('#quickPanel [data-q]').forEach(function(b){b.onclick=function(){var q=document.getElementById('q');q.value=b.getAttribute('data-q');q.dispatchEvent(new Event('input',{bubbles:true}));};});
  document.getElementById('shareBtn').onclick=sharePage;
  document.getElementById('installBtn').onclick=openInstall;
  document.getElementById('feedbackBtn').onclick=openFeedback;
  document.getElementById('installClose').onclick=function(){utilClose('installModal');};
  document.getElementById('installModal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on');});
  document.getElementById('installNative').onclick=function(){
    if(!INSTALL_PROMPT) return;
    INSTALL_PROMPT.prompt(); INSTALL_PROMPT.userChoice.then(function(r){ if(r&&r.outcome==='accepted'){utilToast('已开始安装');} INSTALL_PROMPT=null; openInstall(); }).catch(function(){});
  };
  document.getElementById('feedbackClose').onclick=function(){utilClose('feedbackModal');};
  document.getElementById('feedbackModal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on');});
  document.querySelectorAll('#fbTypes button').forEach(function(b){b.onclick=function(){FB_TYPE=b.getAttribute('data-t');document.querySelectorAll('#fbTypes button').forEach(function(x){x.classList.remove('on');});b.classList.add('on');};});
  document.getElementById('fbCopy').onclick=function(){
    var text=fbBuild();
    var done=function(ok){document.getElementById('fbMsg').textContent=ok?'已复制':'复制失败';};
    if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function(){done(true);}).catch(function(){done(fallbackCopy(text));});
    else done(fallbackCopy(text));
  };
  document.getElementById('fbMail').onclick=function(){
    var subject='动物分类框架反馈：'+FB_TYPE;
    location.href='mailto:a220188971200@qq.com?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(fbBuild());
  };
  document.getElementById('breedClose').onclick=function(){document.getElementById('breedModal').classList.remove('on');};
  document.getElementById('breedModal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on');});
  ['detailModal','distModal','globeModal','quizModal','aiModal','cmpModal','installModal','feedbackModal','breedModal','faqModal','lightbox'].forEach(function(id){
    var el=document.getElementById(id);
    if(el) new MutationObserver(function(){syncOrdersToggle();}).observe(el,{attributes:true,attributeFilter:['class']});
  });
  document.getElementById('faqBtn').onclick=openFaq;
  document.getElementById('faqClose').onclick=function(){document.getElementById('faqModal').classList.remove('on');};
  document.getElementById('faqModal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on');});
  document.getElementById('faqAsk').onclick=function(){faqRender(document.getElementById('faqInput').value);};
  document.getElementById('faqInput').addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();faqRender(this.value);}});
  document.getElementById('aiBtn').onclick=function(){aiOpen(null);};
  document.getElementById('aiClose').onclick=function(){document.getElementById('aiModal').classList.remove('on');};
  document.getElementById('aiModal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on');});
  document.getElementById('aiSave').onclick=function(){
    var cfg={base:(document.getElementById('aiBase').value||'').trim()||'https://api.deepseek.com/v1',key:(document.getElementById('aiKey').value||'').trim(),model:(document.getElementById('aiModel').value||'').trim()||'deepseek-chat'};
    try{localStorage.setItem(AI_KEY,JSON.stringify(cfg));}catch(e){}
    document.getElementById('aiAns').textContent='设置已保存到本机。';
  };
  document.getElementById('aiSend').onclick=aiSend;
  document.getElementById('aiStop').onclick=function(){try{if(AI_ABORT)AI_ABORT.abort();}catch(e){}};
  document.getElementById('aiClear').onclick=function(){document.getElementById('aiQ').value='';document.getElementById('aiAns').textContent='';};
  document.getElementById('quizBtn').onclick=quizOpen;
  document.getElementById('quizClose').onclick=function(){document.getElementById('quizModal').classList.remove('on');};
  document.getElementById('quizModal').addEventListener('click',function(e){if(e.target===this)this.classList.remove('on');});
  $('detailModal').addEventListener('click',function(e){ if(e.target===this) this.classList.remove('on'); });
  document.addEventListener('keydown',function(e){ if(e.key==='Escape'){ $('detailModal').classList.remove('on'); closeLegacy(); document.getElementById('quizModal').classList.remove('on'); document.getElementById('aiModal').classList.remove('on'); document.getElementById('installModal').classList.remove('on'); document.getElementById('feedbackModal').classList.remove('on'); document.getElementById('breedModal').classList.remove('on'); document.getElementById('faqModal').classList.remove('on'); document.getElementById('lightbox').classList.remove('on'); } });
  var searchTimer=null, composing=false;
  $('q').addEventListener('compositionstart',function(){ composing=true; });
  $('q').addEventListener('compositionend',function(){ composing=false; clearTimeout(searchTimer); searchTimer=setTimeout(function(){ if(!composing) doSearch($('q').value); },120); });
  $('q').addEventListener('input',function(){ if(composing) return; clearTimeout(searchTimer); searchTimer=setTimeout(function(){ if(!composing) doSearch($('q').value); },220); });
  $('q').addEventListener('keydown',function(e){
    if(e.key==='Enter'){ clearTimeout(searchTimer); doSearch(this.value); }
    if(e.key==='Escape'){ this.value=''; doSearch(''); this.blur(); }
  });
  document.getElementById('onlyMissing').addEventListener('change',function(){
    onlyMissing=this.checked;
    var q=document.getElementById('q').value;
    if(q) doSearch(q); else resetRankCounts();
  });
  document.getElementById('rankFilter').addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('button[data-rank]');
    if(!b) return;
    rankFilter=b.getAttribute('data-rank')||'';
    setRankActive(); syncRankUrl();
    var q=document.getElementById('q').value;
    if(q) doSearch(q); else resetRankCounts();
  });
  document.getElementById('hints').addEventListener('click',function(e){
    var b=e.target.closest && e.target.closest('button[data-q]');
    if(!b) return;
    var q=document.getElementById('q'); q.value=b.getAttribute('data-q'); q.dispatchEvent(new Event('input',{bubbles:true}));
  });
  document.addEventListener('contextmenu',function(e){
    var t=e.target;
    if(t && t.closest && t.closest('input,textarea,select,[contenteditable="true"]')) return;
    e.preventDefault();
  });
  document.addEventListener('keydown',function(e){
    if(e.key==='/' && document.activeElement!==document.getElementById('q')){ e.preventDefault(); document.getElementById('q').focus(); }
  });
  window.addEventListener('hashchange',route);
  renderOrders('');
  setRankActive();
  syncOrdersToggle();
  updateFooter();
  route();
  // 纯静态站点：不再注册 Service Worker；清理旧版缓存与注册。
  if('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations){
    navigator.serviceWorker.getRegistrations().then(function(rs){rs.forEach(function(r){try{r.unregister();}catch(e){}});}).catch(function(){});
  }
  if(window.caches && caches.keys){
    caches.keys().then(function(ks){ks.forEach(function(k){try{caches.delete(k);}catch(e){}});}).catch(function(){});
  }
  bindListClick();
})();
