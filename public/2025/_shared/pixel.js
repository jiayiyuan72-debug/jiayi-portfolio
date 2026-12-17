/* ============================================================
   地球 ONLINE · 像素皮肤运行时
   负责：游戏顶栏 HUD / 像素星点 / 扫描线
   ============================================================ */
(function () {
  'use strict';

  var LEVELS = [
    { key: 'main', k: 'A', name: '主旋律' },
    { key: 'travel', k: 'B', name: '安全出口' },
    { key: 'friends', k: 'C', name: '力量源泉' },
    { key: 'wall', k: 'D', name: '留言墙' }
  ];

  function readSun() {
    try { return parseInt(localStorage.getItem('xk_sun_all'), 10) || 0; } catch (e) { return 0; }
  }

  function buildHud() {
    var page = document.body.getAttribute('data-page') || '';
    var hud = document.createElement('div');
    hud.className = 'px-hud';
    hud.setAttribute('role', 'navigation');
    hud.setAttribute('aria-label', '关卡导航');

    var brand = document.createElement('a');
    brand.className = 'px-hud__brand';
    brand.href = '/2025/';
    brand.innerHTML = '<b>🌻</b> 地球ONLINE';

    var levels = document.createElement('div');
    levels.className = 'px-hud__levels';
    LEVELS.forEach(function (lv) {
      var a = document.createElement('a');
      a.href = '/2025/' + (lv.key === 'main' ? 'main' : lv.key);
      a.innerHTML = '<span class="k">' + lv.k + '</span>' + lv.name;
      if (page === lv.key) a.className = 'is-active';
      levels.appendChild(a);
    });

    var stats = document.createElement('div');
    stats.className = 'px-hud__stats';
    var sun = readSun();
    stats.innerHTML =
      '<span class="px-lv">LV.999</span>' +
      '<span class="px-hp" aria-label="生命值"><i></i><i></i><i></i><i></i><i class="is-off"></i></span>' +
      '<span class="px-coin" title="送出的向日葵"><b>🌻</b>×' + sun + '</span>';

    hud.appendChild(brand);
    hud.appendChild(levels);
    hud.appendChild(stats);
    document.body.insertBefore(hud, document.body.firstChild);
  }

  function buildStars() {
    var host = document.createElement('div');
    host.className = 'px-stars';
    host.setAttribute('aria-hidden', 'true');
    var n = 26;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++) {
      var s = document.createElement('i');
      var size = [4, 6, 6, 8][i % 4];
      s.style.width = s.style.height = size + 'px';
      s.style.left = (Math.random() * 96).toFixed(2) + '%';
      s.style.top = (Math.random() * 92).toFixed(2) + '%';
      s.style.animationDelay = (-Math.random() * 3).toFixed(2) + 's';
      s.style.animationDuration = (2.2 + Math.random() * 2.6).toFixed(2) + 's';
      frag.appendChild(s);
    }
    host.appendChild(frag);
    document.body.appendChild(host);
  }

  function buildScan() {
    // 扫描线会压在小字上，看起来像乱码，这里不再注入
    return;
  }

  /* 背景小装饰：两只像素蝴蝶 */
  function buildDeco() {
    var fly = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Cg fill='%23F79B3E'%3E%3Crect x='1' y='2' width='2' height='2'/%3E%3Crect x='5' y='2' width='2' height='2'/%3E%3Crect x='2' y='1' width='1' height='1'/%3E%3Crect x='5' y='1' width='1' height='1'/%3E%3Crect x='0' y='4' width='2' height='1'/%3E%3Crect x='6' y='4' width='2' height='1'/%3E%3C/g%3E%3Crect x='3' y='2' width='2' height='4' fill='%233B2717'/%3E%3C/svg%3E\")";
    var DOG = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 14 11' shape-rendering='crispEdges'%3E%3Cg fill='%233B2717'%3E%3Crect x='3' y='4' width='8' height='4'/%3E%3Crect x='9' y='2' width='4' height='5'/%3E%3Crect x='1' y='3' width='3' height='2'/%3E%3Crect x='4' y='8' width='2' height='3'/%3E%3Crect x='8' y='8' width='2' height='3'/%3E%3Crect x='10' y='1' width='2' height='2'/%3E%3C/g%3E%3Cg fill='%23E8843C'%3E%3Crect x='4' y='5' width='6' height='2'/%3E%3Crect x='10' y='3' width='3' height='3'/%3E%3C/g%3E%3Crect x='11' y='6' width='2' height='1' fill='%23FFF6DC'/%3E%3Crect x='11' y='4' width='1' height='1' fill='%233B2717'/%3E%3Crect x='1' y='3' width='2' height='1' fill='%23F6C98B'/%3E%3C/svg%3E\")";
    var host = document.createElement('div');
    host.className = 'px-deco';
    host.setAttribute('aria-hidden', 'true');
    host.innerHTML =
      '<i class="px-fly px-f1"></i><i class="px-fly px-f2"></i>';
    document.body.appendChild(host);
    var flies = host.querySelectorAll('.px-fly');
    flies[0].style.backgroundImage = fly;
    flies[1].style.backgroundImage = fly;

    var page = document.body.getAttribute('data-page');
    if (page === 'travel') {
      var dog = document.createElement('i');
      dog.className = 'px-gutter px-dog';
      dog.style.backgroundImage = DOG;
      host.appendChild(dog);
    }

    /* 侧栏像素小图标：爱心 / 星星 / 音符 */
    var HEART = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 6' shape-rendering='crispEdges'%3E%3Cg fill='%23E8646F'%3E%3Crect x='1' y='0' width='2' height='1'/%3E%3Crect x='5' y='0' width='2' height='1'/%3E%3Crect x='0' y='1' width='8' height='2'/%3E%3Crect x='1' y='3' width='6' height='1'/%3E%3Crect x='2' y='4' width='4' height='1'/%3E%3Crect x='3' y='5' width='2' height='1'/%3E%3C/g%3E%3Crect x='1' y='1' width='1' height='1' fill='%23FF9AA5'/%3E%3C/svg%3E\")";
    var STAR = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Cg fill='%23F5C04E'%3E%3Crect x='3' y='0' width='2' height='2'/%3E%3Crect x='2' y='2' width='4' height='1'/%3E%3Crect x='0' y='3' width='8' height='2'/%3E%3Crect x='1' y='5' width='6' height='1'/%3E%3Crect x='2' y='6' width='4' height='1'/%3E%3Crect x='1' y='7' width='2' height='1'/%3E%3Crect x='5' y='7' width='2' height='1'/%3E%3C/g%3E%3C/svg%3E\")";
    var NOTE = "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 8 8' shape-rendering='crispEdges'%3E%3Cg fill='%237FA8E0'%3E%3Crect x='4' y='0' width='3' height='1'/%3E%3Crect x='5' y='1' width='2' height='1'/%3E%3Crect x='4' y='1' width='1' height='5'/%3E%3Crect x='2' y='5' width='3' height='2'/%3E%3Crect x='1' y='6' width='1' height='1'/%3E%3C/g%3E%3C/svg%3E\")";
    var sets = {
      cover: [STAR, HEART, NOTE, STAR],
      main: [STAR, NOTE, HEART, STAR],
      travel: [NOTE, STAR, HEART, NOTE],
      friends: [HEART, STAR, NOTE, HEART],
      wall: [HEART, NOTE, STAR, HEART]
    };
    var list = sets[page] || sets.main;
    ['i-l1', 'i-l2', 'i-r1', 'i-r2'].forEach(function (cls, i) {
      var el = document.createElement('i');
      el.className = 'px-icon ' + cls;
      el.style.backgroundImage = list[i];
      host.appendChild(el);
    });
  }

  function boot() {
    document.documentElement.classList.add('px');
    buildHud();
    if (document.body.getAttribute('data-page') !== 'cover') buildStars();
    buildScan();
    buildDeco();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
