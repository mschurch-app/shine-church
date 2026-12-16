(function () {
  'use strict';

  var DEFAULT_HERO = '/shine-church/original-spark.jpg';
  var params = new URLSearchParams(location.search);
  var isPreview = false;

  function $(id) { return document.getElementById(id); }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null && text !== '') n.textContent = String(text);
    return n;
  }

  function str(v) { return typeof v === 'string' ? v.trim() : ''; }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function safeUrl(v) {
    v = str(v);
    if (!v) return '';
    if (/^\/shine-church\/[a-zA-Z0-9._-]+$/.test(v) && v.indexOf('..') < 0) return v;
    try {
      var u = new URL(v);
      if (u.protocol === 'http:' || u.protocol === 'https:') return u.href;
    } catch (e) { /* invalid */ }
    return '';
  }

  function link(href, text, cls) {
    var a = el('a', cls, text);
    a.href = href;
    if (href.charAt(0) !== '/') {
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
    }
    return a;
  }

  function show(node, on) { node.hidden = !on; }

  function setText(id, text) {
    var n = $(id);
    text = str(text);
    n.textContent = text;
    show(n, !!text);
    return !!text;
  }

  // 台灣當天日期 YYYY-MM-DD
  function taiwanToday() {
    return new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);
  }

  var DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

  function num(i) { return (i < 9 ? '0' : '') + (i + 1); }

  function arr(v) { return Array.isArray(v) ? v : []; }

  function obj(v) { return v && typeof v === 'object' ? v : {}; }

  function renderHero(c) {
    var hero = obj(c.hero), church = obj(c.church);
    setText('hero-eyebrow', hero.eyebrow);
    var title = str(hero.title) || str(church.name);
    if (title) $('hero-title').textContent = title;
    setText('hero-subtitle', hero.subtitle);
    var img = safeUrl(hero.image) || DEFAULT_HERO;
    $('hero-image').src = img;
    var name = str(church.name);
    if (name) {
      document.title = name;
      $('brand-name').textContent = name;
      $('footer-name').textContent = name;
    }
    setText('footer-english', church.english);
  }

  function renderQuick(c) {
    var list = $('quick-list');
    clear(list);
    var items = arr(c.meetings).filter(function (m) {
      m = obj(m);
      return str(m.name) || str(m.time) || str(m.day);
    }).slice(0, 3);
    items.forEach(function (m) {
      var li = el('li', 'quick-item');
      li.appendChild(el('span', 'quick-name', str(m.name)));
      var when = [str(m.day), str(m.time)].filter(Boolean).join(' ');
      if (when) li.appendChild(el('span', 'quick-when', when));
      list.appendChild(li);
    });
    show($('quick'), items.length > 0);
  }

  function renderWelcome(c) {
    var church = obj(c.church);
    setText('welcome-tagline', church.tagline);
    var ent = $('welcome-entrance');
    clear(ent);
    var entrance = str(church.entrance), addr = str(church.address);
    if (entrance || addr) {
      ent.appendChild(el('strong', '', '怎麼到我們這裡：'));
      ent.appendChild(document.createTextNode([addr, entrance].filter(Boolean).join('，')));
    }
    show(ent, !!(entrance || addr));
    var mt = $('welcome-meeting');
    clear(mt);
    var first = arr(c.meetings).map(obj).filter(function (m) { return str(m.name); })[0];
    if (first) {
      mt.appendChild(el('strong', '', '從這裡開始：'));
      mt.appendChild(document.createTextNode([str(first.name), str(first.day), str(first.time)].filter(Boolean).join(' ')));
    }
    show(mt, !!first);
  }

  function renderNews(c) {
    var list = $('news-list');
    clear(list);
    var today = taiwanToday();
    var items = arr(c.news).map(obj).filter(function (n) {
      if (n.visible === false) return false;
      if (!str(n.title) && !str(n.text)) return false;
      var exp = str(n.expires);
      if (DATE_RE.test(exp) && exp < today) return false;
      return true;
    });
    items.forEach(function (n, i) {
      var card = el('article', 'card news-card');
      var img = safeUrl(n.image);
      if (img) {
        var im = el('img', 'card-img');
        im.src = img;
        im.alt = '';
        im.loading = 'lazy';
        card.appendChild(im);
      }
      var body = el('div', 'card-body');
      body.appendChild(el('p', 'card-no', num(i)));
      var meta = [str(n.category), DATE_RE.test(str(n.date)) ? str(n.date) : ''].filter(Boolean).join('・');
      if (meta) body.appendChild(el('p', 'card-meta', meta));
      if (str(n.title)) body.appendChild(el('h3', 'card-title', str(n.title)));
      if (str(n.text)) body.appendChild(el('p', 'card-text', str(n.text)));
      var url = safeUrl(n.url);
      if (url) body.appendChild(link(url, '了解更多', 'text-link'));
      card.appendChild(body);
      list.appendChild(card);
    });
    show($('news-empty'), items.length === 0);
  }

  function renderStory(c) {
    setText('story-text', obj(c.church).story);
    var declaration = $('vision-declaration');
    clear(declaration);
    arr(c.visions).map(obj).filter(function (v) { return str(v.title); }).forEach(function (v) { declaration.appendChild(el('span', '', str(v.title) + '。')); });
    var list = $('vision-list');
    clear(list);
    arr(c.visions).map(obj).filter(function (v) { return str(v.title) || str(v.text); }).forEach(function (v, i) {
      var li = el('li', 'vision');
      var image = safeUrl(v.image);
      if (image) { var visual = el('img', 'vision-image'); visual.src = image; visual.alt = str(v.title) + '異象概念視覺'; visual.loading = 'lazy'; visual.width = 1024; visual.height = 1024; }
      var b = el('div', 'vision-body');
      var symbols = {'探索世界': 'vision-explore.svg', '擴張神國': 'vision-kingdom.svg', '沒有極限': 'vision-limitless.svg'};
      if (symbols[str(v.title)]) { var symbol = el('img', 'vision-symbol'); symbol.src = '/shine-church/' + symbols[str(v.title)]; symbol.alt = ''; symbol.width = 112; symbol.height = 112; b.appendChild(symbol); }
      if (str(v.title)) b.appendChild(el('h3', 'vision-title', str(v.title)));
      if (str(v.text)) b.appendChild(el('p', '', str(v.text)));
      li.appendChild(b);
      if (image) li.appendChild(visual);
      list.appendChild(li);
    });
  }

  function renderMeetings(c) {
    var list = $('meeting-list');
    clear(list);
    var items = arr(c.meetings).map(obj).filter(function (m) { return str(m.name) || str(m.time) || str(m.day); });
    items.forEach(function (m, i) {
      var li = el('li', 'meeting');
      li.appendChild(el('span', 'meeting-no', num(i)));
      var main = el('div', 'meeting-main');
      if (str(m.name)) main.appendChild(el('h3', 'meeting-name', str(m.name)));
      if (str(m.detail)) main.appendChild(el('p', '', str(m.detail)));
      li.appendChild(main);
      var when = [str(m.day), str(m.time)].filter(Boolean).join(' ');
      if (when) li.appendChild(el('span', 'meeting-when', when));
      list.appendChild(li);
    });
    show($('meeting-empty'), items.length === 0);
  }

  function renderPastors(c) {
    var list = $('pastor-list');
    clear(list);
    arr(c.pastors).map(obj).filter(function (p) { return str(p.name) || str(p.role); }).forEach(function (p) {
      var card = el('article', 'card pastor-card');
      var img = safeUrl(p.image);
      if (img) {
        var im = el('img', 'card-img portrait');
        im.src = img;
        im.alt = str(p.name);
        im.loading = 'lazy';
        card.appendChild(im);
      }
      var body = el('div', 'card-body');
      if (str(p.name)) body.appendChild(el('h3', 'card-title', str(p.name)));
      if (str(p.role)) body.appendChild(el('p', 'card-meta', str(p.role)));
      card.appendChild(body);
      list.appendChild(card);
    });

    var s = obj(c.sermon);
    var has = str(s.title) || str(s.text) || safeUrl(s.url);
    show($('sermon'), !!has);
    setText('sermon-title', s.title);
    setText('sermon-text', s.text);
    var wrap = $('sermon-link-wrap');
    clear(wrap);
    var link1 = safeUrl(s.url);
    if (link1) wrap.appendChild(link(link1, '收看／收聽講道', 'btn btn-dark'));
    show(wrap, !!link1);
  }

  function renderSocial(c) {
    var s = obj(c.social);
    var defs = [
      ['instagram', 'Instagram'], ['youtube', 'YouTube'], ['facebook', 'Facebook'],
      ['bulletin', '本週週報'], ['giving', '線上奉獻']
    ];
    var list = $('social-list');
    clear(list);
    var n = 0;
    defs.forEach(function (d) {
      var u = safeUrl(s[d[0]]);
      if (!u) return;
      var li = el('li', 'social-item');
      li.appendChild(link(u, d[1], 'social-link'));
      list.appendChild(li);
      n++;
    });
    show($('social'), n > 0);
  }

  function addRow(dl, label, valueNode) {
    dl.appendChild(el('dt', '', label));
    var dd = el('dd');
    dd.appendChild(valueNode);
    dl.appendChild(dd);
  }

  function textNode(t) { return document.createTextNode(t); }

  function renderVisit(c) {
    var church = obj(c.church), g = obj(c.giving);
    var dl = $('contact-list');
    clear(dl);
    var addr = str(church.address);
    if (addr) {
      var wrap = el('span');
      wrap.appendChild(textNode(addr + ' '));
      wrap.appendChild(link('https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(addr), '在 Google 地圖開啟', 'text-link'));
      addRow(dl, '地址', wrap);
    }
    if (str(church.entrance)) addRow(dl, '入口說明', textNode(str(church.entrance)));
    var phone = str(church.phone);
    if (phone) {
      var tel = phone.replace(/[^\d+]/g, '');
      if (tel) {
        var a = el('a', 'text-link', phone);
        a.href = 'tel:' + tel;
        addRow(dl, '電話', a);
      } else {
        addRow(dl, '電話', textNode(phone));
      }
    }
    if (!dl.firstChild) dl.appendChild(el('dd', 'empty', '聯絡資訊尚未提供。'));

    var gl = $('giving-list');
    clear(gl);
    [['organization', '奉獻對象'], ['taxId', '統一編號'], ['bank', '銀行'], ['code', '銀行代碼'], ['account', '帳號']].forEach(function (d) {
      if (str(g[d[0]])) addRow(gl, d[1], textNode(str(g[d[0]])));
    });
    show($('giving-empty'), !gl.firstChild);
  }

  function renderAll(c) {
    c = obj(c);
    renderHero(c);
    renderQuick(c);
    renderWelcome(c);
    renderNews(c);
    renderStory(c);
    renderMeetings(c);
    renderPastors(c);
    renderSocial(c);
    renderVisit(c);
  }

  function setStatus(msg, retry) {
    var s = $('status');
    clear(s);
    if (!msg) return;
    s.appendChild(el('span', '', msg));
    if (retry) {
      var b = el('button', 'btn btn-dark small', '重試');
      b.type = 'button';
      b.addEventListener('click', retry);
      s.appendChild(b);
    }
  }

  function load() {
    setStatus('內容載入中…');
    var url = './content.json?v=vision-photo-1';
    fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) {
          var e = new Error(isPreview && r.status === 401 ? '請先登入後台再預覽草稿。' : (d && d.error) || '載入失敗');
          e.status = r.status;
          throw e;
        }
        return d;
      });
    }).then(function (d) {
      setStatus('');
      renderAll(d.content);
    }).catch(function (e) {
      setStatus('內容載入失敗：' + (e.message || '網路錯誤'), load);
    });
  }

  function initNav() {
    var btn = $('nav-toggle'), nav = $('site-nav');
    function close() { nav.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
    btn.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { close(); btn.focus(); }
    });
  }

  initNav();
  if (isPreview) show($('preview-banner'), true);
  load();
})();
