/* 轻量中英界面切换：只翻译界面文案，物种中文名保持原样 */
(function () {
  var DICT = {
    '动物分类查询': 'Animal Taxonomy · Animalia',
    '动物分类查询 · Animalia': 'Animal Taxonomy · Animalia',
    '数据': 'Data',
    '评分与 AI': 'Scores & AI',
    '图片': 'Images',
    '说明': 'Notes',
    'MDD v2.5 分类骨架；GBIF 分布记录；PanTHERIA 体型数据；Natural Earth 底图；学名与分类逐条校对。': 'MDD v2.5 taxonomy backbone; GBIF occurrence records; PanTHERIA body-size data; Natural Earth base map; scientific names checked individually.',
    '六维评分、咬合力为模型估算；AI 回答仅供参考，不构成科学结论，也不做斗兽/胜负判断。': 'Six-axis scores and bite force are model estimates. AI answers are for reference only and are not scientific conclusions. We do not judge animal fighting.',
    '版权归原作者所有，仅作非商业学习展示；如权利人要求可删除。': 'Copyright belongs to the original authors; used for non-commercial study only. Rights holders may request removal.',
    '作者提倡保护动物；本站为个人非商业学习项目，数据可能有错漏，欢迎指正，请勿伤害野生动物。': 'The author advocates animal conservation. This is a personal non-commercial study project; data may contain errors, corrections are welcome. Please never harm wildlife.',
    '反馈指正': 'Feedback',
    '返回顶部 ↑': 'Back to top ↑',
    '返回顶部': 'Back to top',
    '直达页脚': 'Jump to footer',
    '哺乳动物框架 · 路由 / 懒加载演示': 'Mammal Framework · Routing / Lazy Load Demo',
    '首屏只加载 manifest；点目才加载对应分片；搜索时才加载搜索索引': 'Home loads manifest only; click an order to load its shard; search loads the search index.',
    '‹ 收起': '‹ Collapse',
    '打开 3D 地球 →': 'Open 3D globe →',
    '🌍 3D 地球': '🌍 3D Globe',
    '🎯 测验': '🎯 Quiz',
    '🥊 擂台': '🥊 Arena',
    '⚖ 对比': '⚖ Compare',
    '❓ 问答': '❓ Q&A',
    '🔗 分享': '🔗 Share',
    '📲 安装': '📲 Install',
    '✉️ 反馈': '✉️ Feedback',
    '🎲 随便看一只': '🎲 Random',
    '试试：': 'Try:',
    '筛选：': 'Filter:',
    '全部': 'All',
    '目': 'Orders',
    '亚目': 'Suborders',
    '科': 'Families',
    '属': 'Genera',
    '种': 'Species',
    '亚种': 'Subspecies',
    '品种': 'Breeds',
    '只看缺中文名': 'Missing Chinese names only',
    '不知道怎么开始？': 'Not sure where to start?',
    '目 Orders': 'Orders',
    '选择一个目': 'Select an order',
    '已选 0 个': '0 selected',
    '开始对比': 'Compare',
    '清空': 'Clear',
    '清除': 'Clear',
    '分布图': 'Distribution map',
    '手机横屏查看更清楚': 'Rotate your phone for a clearer view',
    '离线问答': 'Offline Q&A',
    '不用 Key · 直接用站内数据回答 · 复杂推理再交给 AI': 'No API key · answers from local data · use AI for deeper reasoning',
    '问一下': 'Ask',
    '点上面的例子，或者输入一个问题。': 'Pick an example above, or type a question.',
    'AI 答疑': 'AI Q&A',
    '需自备 Key': 'Bring your own key',
    '回答仅供参考；站内资料仍以分类数据为准': 'For reference only; taxonomy data takes precedence.',
    '接口设置（Key 只保存在本机）': 'API settings (key stays on this device)',
    '接口地址': 'Endpoint',
    '模型': 'Model',
    '保存到本机': 'Save locally',
    '发送': 'Send',
    '停止': 'Stop',
    '安装到设备': 'Install app',
    '安装后可以像普通 App 一样打开。当前预览版是否可一键安装，取决于浏览器和部署环境。': 'Once installed it opens like a normal app. One-click install depends on the browser and deployment.',
    '当前浏览器没有提供一键安装。可手动添加到桌面：': 'One-click install is unavailable. Add it manually:',
    '电脑 Chrome/Edge：地址栏右侧安装图标，或菜单 → 安装。': 'Desktop Chrome/Edge: use the install icon in the address bar, or Menu → Install.',
    '手机 Safari：分享 → 添加到主屏幕。': 'iPhone Safari: Share → Add to Home Screen.',
    '手机 Chrome：菜单 → 添加到主屏幕。': 'Android Chrome: Menu → Add to Home Screen.',
    '立即安装': 'Install now',
    '已安装': 'Installed',
    '反馈': 'Feedback',
    '问题类型': 'Problem type',
    '内容错误': 'Content error',
    '功能建议': 'Feature request',
    '图片问题': 'Image issue',
    '其他': 'Other',
    '具体说明': 'Details',
    '复制反馈': 'Copy feedback',
    '发邮件': 'Send email',
    '滚轮缩放 · 拖动移动 · 双击复位 · Esc 关闭': 'Scroll to zoom · drag to move · double-click to reset · Esc to close',
    '资料': 'Facts',
    '体型': 'Size',
    '记录最大': 'Max recorded',
    '保护等级': 'Conservation',
    '栖息地': 'Habitat',
    '食性': 'Diet',
    '习性': 'Habits',
    '国家记录': 'Countries',
    '省州记录': 'Provinces / states',
    '查看省州分布图 →': 'Open province map →',
    '打开完整介绍页 →': 'Open full profile →',
    '适应力': 'Adaptability',
    '智慧': 'Intelligence',
    '食性广度': 'Diet breadth',
    '种群数量': 'Population',
    '社会性': 'Sociality',
    '人类伴生度': 'Human association',
    '老虎和狮子有什么区别': 'How do tigers and lions differ?',
    '现存最大的猫科动物': 'What is the largest living cat?',
    '哪些哺乳动物濒危': 'Which mammals are threatened?',
    '老虎吃什么': 'What do tigers eat?',
    '最大的猫科': 'Largest cat',
    '哪些动物濒危': 'Which animals are threatened?',
    '一共多少种': 'How many species are there?',
    '大熊猫吃肉吗': 'Do giant pandas eat meat?',
    '东北虎分布': 'Amur tiger distribution',
    '海豹几种': 'How many seals?',
    '老虎和狮子谁大': 'Tiger vs lion: which is bigger?',
    '通用问答': 'General Q&A',
    '文献校核 / Literature': 'Literature',
    '文献校核': 'Literature',
    '大区': 'Region',
    '省/州': 'Provinces',
    '国家/地区': 'Countries',
    'GBIF 记录': 'GBIF records',
    '省/州范围（见地图）': 'Province/state scope (see map)',
    '（文献校核）': '(literature)',
    '（仅统计 CC0 / CC BY 许可）': '(CC0 / CC BY only)',
    '省/州着色': 'Provinces',
    '➕ 对比': '➕ Compare',
    '大区 Region': 'Region',
    '省/州 Province（文献校核）：': 'Provinces (literature): ',
    '国家/地区 Country：': 'Countries: ',
    'GBIF 记录 Records：': 'GBIF records: ',
    '省/州着色 / Provinces': 'Provinces',
    '省/州着色 / Provinces (country-level)': 'Provinces (country-level)',
    '➕ 对比 / Compare': '➕ Compare',
    '3D 地球': '3D Globe',
    '大区 Region：省/州范围（见地图）': 'Region: province/state scope (see map)',
    '国家为「记录存在」汇总，不代表连续分布；已按栖息地文字与海洋/极地规则基础清洗。数据来源：文献校核 + 省界数据。底图不含国界。省界数据覆盖中/印/俄/美/加/巴西/南非/印尼/澳/伊朗/沙特/也门/阿曼/肯尼亚/坦桑尼亚；其余国家按国家着色。': 'Country records indicate occurrence, not continuous range. The base map does not show national borders. Province-level data covers selected countries; other countries are shaded at country level.',
    '种级图优先按省/州着色；无省界轮廓的省/州用虚线国家轮廓近似。': 'The species map prefers province/state shading; areas without province outlines use a dashed country outline.',
    '手机横屏查看更清楚': 'Rotate your phone for a clearer view',
    '分布': 'Distribution',
    '别名': 'Aliases',
    '所属种': 'Parent species',
    '六维评分（全动物 0–100）': 'Six-axis scores (absolute 0–100)',
    '评分说明 ▾': 'Score notes ▾',
    '收起说明 ▴': 'Hide notes ▴',
    '咬合力': 'Bite force',
    '咬合力对比': 'Bite force comparison',
    '绝对': 'Absolute',
    '估算': 'est.',
    '模型估算，仅供横向比较': 'Model estimates for comparison only.',
    '绝对咬合力': 'Absolute bite force',
    '咬力商 BFQ': 'Bite quotient (BFQ)',
    '数据怎么估算的': 'How is this estimated?',
    '＋ 加入对比': '＋ Add to compare',
    '已加入对比': 'Added',
    '🤖 AI 解读': '🤖 AI explain',
    '多体对比': 'Compare',
    '最多 5 个 · 支持中文名 · 全动物 0–100 绝对分，可跨物种比较': 'Up to 5 · absolute 0–100 scores, comparable across species',
    '试试现成对比': 'Try a preset',
    '添加': 'Add',
    '输入名称，如 孟加拉虎 / 非洲狮': 'Type a name, e.g. Bengal Tiger / African Lion',
    '尚未添加动物': 'No animals added',
    '在上面输入名称后点「添加」，最多 5 个。': 'Type a name above and click Add (max 5).',
    '维度': 'Dimension',
    '移除': 'Remove',
    '老虎 vs 狮子': 'Tiger vs Lion',
    '猫科三强': 'Big cats',
    '金毛 vs 拉布拉多': 'Golden vs Lab',
    '犬 vs 猫': 'Dog vs Cat',
    '动物小测验': 'Animal Quiz',
    '10 题 · 每题四选一 · 选难度开始': '10 questions · multiple choice · pick a difficulty',
    '简单': 'Easy',
    '中等': 'Medium',
    '困难': 'Hard',
    '下一题': 'Next',
    '看结果': 'See result',
    '测验完成': 'Quiz complete',
    '再来一局': 'Play again',
    '换难度': 'Change difficulty',
    '题库加载中…（约 2 MB）': 'Loading question bank… (~2 MB)',
    '题库未加载': 'Question bank not loaded',
    '请关闭后重新打开测验。': 'Close and reopen the quiz.',
    '分享': 'Share',
    '安装': 'Install',
    '收起': 'Collapse'
  };

  var RLABEL = { '全部': 'All', '目': 'Orders', '亚目': 'Suborders', '科': 'Families', '属': 'Genera', '种': 'Species', '亚种': 'Subspecies', '品种': 'Breeds' };
  var PATTERNS = [
    [/^(\d+) 目 · (\d+) 科 · ([\d,]+) 种$/, '$1 orders · $2 families · $3 species'],
    [/^(全部|目|亚目|科|属|种|亚种|品种) (\d+)$/, function (all, label, n) { return RLABEL[label] + ' ' + n; }],
    [/^搜索结果 · (\d+)$/, 'Search results · $1'],
    [/^别名：(.+)$/, 'Aliases: $1'],
    [/^体型 (.+)$/, 'Size $1'],
    [/^记录最大 约 (.+)$/, 'Max recorded ~$1'],
    [/^记录最大 (.+)$/, 'Max recorded $1'],
    [/^保护等级 (.+)$/, 'Conservation $1'],
    [/^栖息地 (.+)$/, 'Habitat $1'],
    [/^食性 (.+)$/, 'Diet $1'],
    [/^习性 (.+)$/, 'Habits $1'],
    [/^国家记录 (\d+) 个$/, 'Countries: $1'],
    [/^省州记录 (\d+) 个$/, 'Provinces / states: $1'],
    [/^平均约 (.+)$/, 'Average ~$1'],
    [/^省\/州 Province（文献校核）：(.+)$/, 'Provinces (literature): $1'],
    [/^省\/州 Province（GBIF）：(.+)$/, 'Provinces (GBIF): $1'],
    [/^国家\/地区 Country：(.+)$/, 'Countries: $1'],
    [/^GBIF 记录 Records：(\d+) 条.*$/, 'GBIF records: $1 (CC0 / CC BY only)'],
    [/^：(.+) 条$/, ': $1 records'],
    [/^大区\s*：$/, 'Region:'],
    [/^省\/州\s*（文献校核）：$/, 'Provinces (literature):'],
    [/^国家\/地区\s*：$/, 'Countries:'],
    [/^GBIF 记录\s*：$/, 'GBIF records:'],
    [/^省\/州 Province \((.+)\)：(.+)$/, 'Provinces ($1): $2'],
    [/^(.+) · 猫科$/, '$1 · Felidae'],
    [/^(.+) · 犬科$/, '$1 · Canidae'],
    [/^(.+) · 熊科$/, '$1 · Ursidae'],
    [/^(.+) · 灵长目$/, '$1 · Primates'],
    [/^(.+) · 食肉目$/, '$1 · Carnivora'],
    [/^已选 (\d+) 个$/, '$1 selected'],
    [/^(\d[\d,]*)\s*种$/, '$1 species'],
    [/^(\d[\d,]*)\s*科$/, '$1 families'],
    [/^(\d[\d,]*)\s*属$/, '$1 genera'],
    [/^(\d[\d,]*)\s*属\s*·\s*(\d[\d,]*)\s*种$/, '$1 genera · $2 species'],
    [/^(\d[\d,]*)\s*科\s*·\s*(\d[\d,]*)\s*属\s*·\s*(\d[\d,]*)\s*种$/, '$1 families · $2 genera · $3 species'],
    [/^(.*?)\s*·\s*(\d+)\s*科$/, '$1 · $2 families'],
    [/^品种（(\d+)）$/, 'Breeds ($1)'],
    [/^六维评分（全动物 (.+)）$/, 'Six-axis scores (absolute $1)'],
    [/^第 (\d+) \/ (\d+) 题 · 得分 (\d+)$/, 'Question $1 / $2 · Score $3'],
    [/^(\d+) \/ (\d+)$/, '$1 / $2'],
    [/^正确率 (\d+)% · (.+) 难度$/, 'Accuracy $1% · $2 difficulty'],
    [/^当前：(.+)$/, 'Context: $1'],
    [/^已选 (\d+) 个$/, '$1 selected']
  ];

  var ATTRS = {
    '搜索：老虎 / 熊猫 / 山狮 / Panthera / xuebao': 'Search: Tiger / Panda / Lion / Panthera / xuebao',
    '想问什么？例如：它和同属其他种的区别': 'Ask a question, e.g. how does it differ from other species?',
    '例如：老虎吃什么 / 最大的猫科 / 老虎和狮子谁大': 'e.g. What do tigers eat? / Which mammals are threatened? / Largest cat?',
    '输入名称，如 孟加拉虎 / 非洲狮': 'Type a name, e.g. Bengal Tiger / African Lion',
    '输入名称，如 孟加拉虎': 'Type a name, e.g. Bengal Tiger',
    '例如：东北虎的体长数据好像不对': 'e.g. The Amur tiger body length looks wrong',
    '具体说明 Details': 'Details'
  };

  var LANG = 'zh';
  try {
    var u = new URLSearchParams(location.search);
    LANG = u.get('lang') === 'en' ? 'en' : (localStorage.getItem('dsh_lang') === 'en' ? 'en' : 'zh');
    if (u.get('lang') === 'en') localStorage.setItem('dsh_lang', 'en');
    if (u.get('lang') === 'zh') localStorage.setItem('dsh_lang', 'zh');
  } catch (e) {}

  function enText(value) {
    if (!value || !/[\u4e00-\u9fff]/.test(value)) return value;
    var m = /^(\s*)([\s\S]*?)(\s*)$/.exec(value);
    if (!m) return value;
    var core = m[2];
    if (!core) return value;
    if (DICT[core]) return m[1] + DICT[core] + m[3];
    for (var i = 0; i < PATTERNS.length; i++) {
      var mm = PATTERNS[i][0].exec(core);
      if (mm) {
        var replacement = PATTERNS[i][1];
        var matches = core.match(PATTERNS[i][0]);
        var out = typeof replacement === 'function' ? replacement.apply(null, matches) : core.replace(PATTERNS[i][0], replacement);
        return m[1] + out + m[3];
      }
    }
    return value;
  }

  function translateElement(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var node;
    while ((node = walker.nextNode())) {
      if (node.parentNode && /^(SCRIPT|STYLE|OPTION)$/.test(node.parentNode.nodeName)) continue;
      var nv = enText(node.nodeValue);
      if (nv !== node.nodeValue) node.nodeValue = nv;
    }
    if (root.querySelectorAll) {
      var tagged = root.querySelectorAll('[data-en]');
      for (var t = 0; t < tagged.length; t++){
        tagged[t].textContent = tagged[t].getAttribute('data-en');
        var eq = tagged[t].getAttribute('data-en-q');
        if (eq) tagged[t].setAttribute('data-q', eq);
      }
    }
    var els = root.querySelectorAll ? root.querySelectorAll('[placeholder],[title],[aria-label]') : [];
    for (var i = 0; i < els.length; i++) {
      ['placeholder', 'title', 'aria-label'].forEach(function (a) {
        var v = els[i].getAttribute(a);
        if (!v) return;
        var nv = ATTRS[v] || enText(v);
        if (nv !== v) els[i].setAttribute(a, nv);
      });
    }
  }

  function setLang(next) {
    try { localStorage.setItem('dsh_lang', next); } catch (e) {}
    var mask = document.getElementById('switchMask');
    if (mask) {
      mask.classList.add('on');
      var txt = document.getElementById('switchText');
      if (txt) txt.textContent = next === 'en' ? 'Switching to English…' : '正在切换到中文…';
    }
    setTimeout(function () {
      try {
        var url = new URL(location.href);
        if (next === 'en') url.searchParams.set('lang', 'en');
        else url.searchParams.delete('lang');
        location.href = url.toString();
      } catch (e) { location.reload(); }
    }, 260);
  }

  function init() {
    var btn = document.getElementById('langBtn');
    if (btn) {
      btn.textContent = LANG === 'en' ? 'EN → 中文' : '中文 → EN';
      btn.title = LANG === 'en' ? '切换到中文' : 'Switch to English';
      btn.onclick = function () { setLang(LANG === 'en' ? 'zh' : 'en'); };
    }
    if (LANG !== 'en') return;
    window.__LANG = 'en';
    document.title = 'Animal Taxonomy · Animalia';
    document.documentElement.lang = 'en';
    document.documentElement.classList.add('lang-en');
    translateElement(document.body);
    var observer = new MutationObserver(function (muts) {
      for (var i = 0; i < muts.length; i++) {
        var m = muts[i];
        if (m.type === 'characterData') {
          var nv = enText(m.target.nodeValue);
          if (nv !== m.target.nodeValue) m.target.nodeValue = nv;
        } else {
          for (var j = 0; j < m.addedNodes.length; j++) {
            var added = m.addedNodes[j];
            if (added.nodeType === 1) translateElement(added);
            else if (added.nodeType === 3) {
              var x = enText(added.nodeValue);
              if (x !== added.nodeValue) added.nodeValue = x;
            }
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  if (document.body) init();
  else document.addEventListener('DOMContentLoaded', init);
})();
