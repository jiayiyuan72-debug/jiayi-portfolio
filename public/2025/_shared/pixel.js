/* ============================================================
   地球 ONLINE · 像素皮肤运行时
   负责：游戏顶栏 HUD / 像素星点 / 扫描线
   ============================================================ */
(function () {
  'use strict';

  var LEVELS = [
    { key: 'main', k: 'A', name: '主旋律' },
    { key: 'travel', k: 'B', name: '旅行' },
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
    var s = document.createElement('div');
    s.className = 'px-scan';
    s.setAttribute('aria-hidden', 'true');
    document.body.appendChild(s);
  }

  function boot() {
    document.documentElement.classList.add('px');
    buildHud();
    if (document.body.getAttribute('data-page') !== 'cover') buildStars();
    buildScan();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
