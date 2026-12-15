/* ========== 晚开的向日葵 · 共享交互 ========== */
(function () {
  'use strict';

  var KEY = {
    theme: 'xk_theme',
    nick: 'xk_nickname',
    sunAll: 'xk_sun_all'
  };

  function get(k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function getSession(k, d) {
    try { var v = sessionStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function setSession(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  /* ---------- 天色 ---------- */
  var THEMES = ['dusk', 'night', 'dawn'];
  var THEME_TXT = { dusk: '晚霞', night: '星夜', dawn: '黎明' };
  var THEME_ICON = { dusk: '☀', night: '☾', dawn: '◐' };

  function applyTheme(t, persist) {
    if (THEMES.indexOf(t) < 0) t = 'dusk';
    document.body.setAttribute('data-theme', t);
    if (persist) set(KEY.theme, t);
    var btn = document.querySelector('[data-theme-toggle]');
    if (btn) {
      btn.innerHTML = '<span class="ico">' + THEME_ICON[t] + '</span><span class="lbl">' + THEME_TXT[t] + '天色</span>';
      btn.setAttribute('aria-label', '切换天色，当前' + THEME_TXT[t]);
    }
    var themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) {
      themeColor.setAttribute('content', t === 'night' ? '#141026' : t === 'dawn' ? '#5f3653' : '#c95a3e');
    }
  }

  function cycleTheme() {
    var cur = document.body.getAttribute('data-theme') || 'dusk';
    var idx = THEMES.indexOf(cur);
    applyTheme(THEMES[(idx + 1) % THEMES.length], true);
  }

  /* ---------- 星空 ---------- */
  function buildStars() {
    var host = document.querySelector('.stars');
    if (!host || host.childElementCount) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < 90; i++) {
      var s = document.createElement('i');
      var size = (Math.random() * 1.8 + 1).toFixed(1);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 78).toFixed(2) + '%';
      s.style.animationDelay = (Math.random() * 3.4).toFixed(2) + 's';
      frag.appendChild(s);
    }
    host.appendChild(frag);
  }

  /* ---------- 提示 ---------- */
  var toastEl = null, toastTimer = null;
  function toast(msg, isErr) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'toast';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.toggle('err', !!isErr);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2600);
  }

  /* ---------- 昵称 ---------- */
  function getNick() { return get(KEY.nick, ''); }
  function setNick(v) {
    v = (v || '').trim().slice(0, 30);
    if (v) set(KEY.nick, v);
    renderNick();
    return v;
  }
  function renderNick() {
    var nick = getNick();
    document.querySelectorAll('[data-nick]').forEach(function (el) {
      el.textContent = nick ? nick : '还没有留下名字';
    });
    document.querySelectorAll('[data-nick-wrap]').forEach(function (el) {
      el.hidden = !nick;
    });
    document.querySelectorAll('[data-anon-wrap]').forEach(function (el) {
      el.hidden = !!nick;
    });
    document.querySelectorAll('input[data-nick-input]').forEach(function (el) {
      if (!el.value) el.value = nick;
    });
  }

  /* ---------- 揭幕 ---------- */
  function bindReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.14, rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 照片墙 ---------- */
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function renderWalls() {
    document.querySelectorAll('[data-wall]').forEach(function (wall) {
      var key = wall.getAttribute('data-wall');
      var src = (window.XK_PHOTOS && window.XK_PHOTOS[key]) || [];
      if (!src.length) {
        wall.innerHTML = '<div class="pwall-loading">照片正在路上…</div>';
        return;
      }
      src = src.slice();
      if (wall.getAttribute('data-shuffle') !== 'off') src = shuffle(src);

      var cols = window.innerWidth < 700 ? 2 : 3;
      wall.innerHTML = '';
      for (var c = 0; c < cols; c++) {
        var col = document.createElement('div');
        col.className = 'pcol' + (c % 2 ? ' rev' : '');
        var html = '';
        for (var i = c; i < src.length; i += cols) {
          html += '<img src="/2025/photos/' + key + '/' + src[i] + '" alt="" loading="lazy" decoding="async">';
        }
        if (!html) continue;
        col.innerHTML = html + html;
        col.style.animationDuration = (30 + c * 9) + 's';
        wall.appendChild(col);
      }
    });
  }

  /* ---------- 灯箱 ---------- */
  function bindLightbox() {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.innerHTML =
      '<button class="lb-btn lb-close" aria-label="关闭">✕</button>' +
      '<button class="lb-btn lb-prev" aria-label="上一张">‹</button>' +
      '<button class="lb-btn lb-next" aria-label="下一张">›</button>' +
      '<div><img alt=""><p class="cap"></p></div>';
    document.body.appendChild(box);

    var bigImg = box.querySelector('img');
    var cap = box.querySelector('.cap');
    var list = [];
    var idx = 0;

    function show(i) {
      if (!list.length) return;
      idx = (i + list.length) % list.length;
      var t = list[idx];
      bigImg.src = t.getAttribute('src');
      bigImg.alt = t.alt || '';
      var fig = t.closest('figure');
      var text = fig && fig.querySelector('figcaption') ? fig.querySelector('figcaption').textContent : (t.alt || '');
      cap.textContent = (text ? text + '  ·  ' : '') + (idx + 1) + '/' + list.length;
    }
    function open(nodes, i) {
      list = nodes;
      show(i);
      box.classList.add('open');
      document.body.style.overflow = 'hidden';
    }
    function close() {
      box.classList.remove('open');
      document.body.style.overflow = '';
    }
    function move(d) { if (list.length) show(idx + d); }

    document.addEventListener('click', function (e) {
      var img = e.target.closest ? e.target.closest('.pcol img, .shot-media img') : null;
      if (!img) return;
      var scope = img.closest('.pwall') || img.closest('.gallery') || document;
      var nodes = [], seen = {};
      Array.prototype.forEach.call(scope.querySelectorAll('img'), function (n) {
        var s = n.getAttribute('src');
        if (s && !seen[s]) { seen[s] = 1; nodes.push(n); }
      });
      var target = img.getAttribute('src');
      var i = 0;
      nodes.forEach(function (n, k) { if (n.getAttribute('src') === target) i = k; });
      open(nodes, i);
    });

    box.querySelector('.lb-close').addEventListener('click', close);
    box.querySelector('.lb-prev').addEventListener('click', function (e) { e.stopPropagation(); move(-1); });
    box.querySelector('.lb-next').addEventListener('click', function (e) { e.stopPropagation(); move(1); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (!box.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') move(-1);
      if (e.key === 'ArrowRight') move(1);
    });
  }

  /* ---------- 送向日葵 ---------- */
  function bindSun() {
    document.querySelectorAll('[data-sun]').forEach(function (btn) {
      var key = btn.getAttribute('data-sun') || 'all';
      var sent = get('xk_sun_' + key, '');
      var label = btn.querySelector('.txt');

      function paint() {
        var total = parseInt(get(KEY.sunAll, '0'), 10) || 0;
        if (label) {
          label.textContent = sent
            ? '已送达 · 你一共送出 ' + total + ' 朵向日葵'
            : '送一朵向日葵';
        }
        btn.classList.toggle('done', !!sent);
      }
      btn.addEventListener('click', function () {
        if (sent) { toast('这朵向日葵已经在路上了'); return; }
        sent = '1';
        set('xk_sun_' + key, '1');
        var total = (parseInt(get(KEY.sunAll, '0'), 10) || 0) + 1;
        set(KEY.sunAll, String(total));
        paint();

        var r = btn.getBoundingClientRect();
        for (var i = 0; i < 5; i++) {
          var p = document.createElement('span');
          p.className = 'burst';
          p.textContent = '🌻';
          p.style.position = 'fixed';
          p.style.left = (r.left + r.width / 2 - 8) + 'px';
          p.style.top = (r.top + 6) + 'px';
          p.style.setProperty('--dx', (Math.random() * 70 - 35) + 'px');
          p.style.animationDelay = (i * 0.06) + 's';
          document.body.appendChild(p);
          setTimeout(function (node) { return function () { node.remove(); }; }(p), 1400);
        }
        toast('谢谢你，收到了 🌻');
      });
      paint();
    });
  }

  /* ---------- 离开时的小弹窗 ---------- */
  function bindExitModal(opts) {
    if (!opts || !opts.enabled) return;
    if (getSession('xk_exit_shown', '')) return;

    var modal = document.createElement('div');
    modal.className = 'modal';
    modal.innerHTML =
      '<div class="modal-card">' +
        '<button class="modal-close" aria-label="关闭">✕</button>' +
        '<h3>先别走呀</h3>' +
        '<p>要不要给袁小葵留一句话？她会在后台一条一条看完。</p>' +
        '<div class="field"><label for="exit-nick">你的昵称</label>' +
          '<input id="exit-nick" data-nick-input maxlength="30" placeholder="怎么称呼你"></div>' +
        '<div class="field"><label for="exit-msg">想说的话</label>' +
          '<textarea id="exit-msg" rows="3" maxlength="200" placeholder="一句话就好"></textarea>' +
          '<div class="hint">不超过 200 字</div></div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn-primary" data-exit-send>送出</button>' +
          '<button class="btn btn-ghost" data-exit-close>下次再说</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    function open() {
      if (modal.classList.contains('open')) return;
      setSession('xk_exit_shown', '1');
      renderNick();
      modal.classList.add('open');
    }
    function close() {
      modal.classList.remove('open');
    }

    modal.querySelector('.modal-close').addEventListener('click', close);
    modal.querySelector('[data-exit-close]').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });

    modal.querySelector('[data-exit-send]').addEventListener('click', function () {
      var btn = this;
      var nick = modal.querySelector('#exit-nick').value.trim();
      var msg = modal.querySelector('#exit-msg').value.trim();
      if (!nick) { toast('先留个昵称吧', true); return; }
      if (!msg) { toast('写一句话再送出', true); return; }
      btn.disabled = true;
      btn.textContent = '送出中…';
      submitMessage(nick, msg).then(function () {
        setNick(nick);
        toast('收到了，谢谢你 🌻');
        close();
      }).catch(function (err) {
        toast(err.message || '送出失败，稍再试试', true);
        btn.disabled = false;
        btn.textContent = '送出';
      });
    });

    // 桌面端：鼠标移出窗口顶部
    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY <= 4) open();
    });

    // 手机端：滑到页面底部停留一会儿
    var atBottom = false;
    window.addEventListener('scroll', function () {
      var doc = document.documentElement;
      if (window.scrollY + window.innerHeight > doc.scrollHeight - 80) {
        if (!atBottom) {
          atBottom = true;
          setTimeout(function () { if (!getSession('xk_exit_shown', '')) open(); }, 1800);
        }
      } else {
        atBottom = false;
      }
    }, { passive: true });
  }

  /* ---------- 提交留言 ---------- */
  function submitMessage(nickname, message) {
    return fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: nickname, message: message })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (!res.ok) throw new Error(body.error || '提交失败');
        return body.data;
      });
    });
  }

  /* ---------- 向日葵绽放 ---------- */
  function buildSunflower(svg) {
    if (!svg || svg.getAttribute('data-built')) return;
    svg.setAttribute('data-built', '1');
    var NS = 'http://www.w3.org/2000/svg';
    var host = svg.querySelector('.sf-petals');
    var seeds = svg.querySelector('.sf-seeds');

    function petalPath(len, wid) {
      return 'M0 0 C ' + (-wid) + ' ' + (-len * 0.28) + ' ' + (-wid * 0.82) + ' ' + (-len * 0.86) + ' 0 ' + (-len) +
             ' C ' + (wid * 0.82) + ' ' + (-len * 0.86) + ' ' + wid + ' ' + (-len * 0.28) + ' 0 0 Z';
    }
    function ring(count, len, wid, offset, fill, delayBase, delayStep) {
      for (var i = 0; i < count; i++) {
        var g = document.createElementNS(NS, 'g');
        g.setAttribute('transform', 'translate(250 250) rotate(' + (offset + (360 / count) * i) + ')');
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', petalPath(len, wid));
        p.setAttribute('fill', fill);
        p.setAttribute('class', 'sf-petal');
        p.style.transformBox = 'fill-box';
        p.style.transformOrigin = '50% 100%';
        p.style.transform = 'scale(.03)';
        p.style.transition = 'transform 1.9s cubic-bezier(.18,.92,.32,1.06)';
        p.style.transitionDelay = (delayBase + i * delayStep) + 's';
        g.appendChild(p);
        host.appendChild(g);
      }
    }
    ring(19, 130, 21, 0, 'url(#petalOuter)', 0, 0.045);
    ring(15, 94, 18, 11, 'url(#petalInner)', 0.32, 0.038);

    for (var s = 0; s < 160; s++) {
      var t = s * 0.61, r = 58 * Math.sqrt(s / 160);
      var dot = document.createElementNS(NS, 'circle');
      dot.setAttribute('cx', (250 + Math.cos(t) * r).toFixed(1));
      dot.setAttribute('cy', (250 + Math.sin(t) * r).toFixed(1));
      dot.setAttribute('r', (1.1 + (1 - r / 60) * 1.4).toFixed(2));
      dot.setAttribute('fill', s % 7 === 0 ? '#8a5a2b' : '#1d0e05');
      dot.setAttribute('opacity', '.85');
      seeds.appendChild(dot);
    }

    setTimeout(function () {
      host.querySelectorAll('.sf-petal').forEach(function (p) { p.style.transform = 'scale(1)'; });
      svg.classList.add('sf-bloomed');
    }, 420);
  }

  /* ---------- 启动 ---------- */
  function boot() {
    applyTheme(get(KEY.theme, 'dusk'), false);
    buildStars();
    renderNick();
    bindReveal();
    bindLightbox();
    renderWalls();
    bindSun();
    document.querySelectorAll('[data-sunflower]').forEach(buildSunflower);

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', cycleTheme);
    });

    var page = document.body.getAttribute('data-page') || '';
    bindExitModal({ enabled: page !== 'wall' });
  }

  window.xk = {
    toast: toast,
    getNick: getNick,
    setNick: setNick,
    renderNick: renderNick,
    submitMessage: submitMessage,
    applyTheme: applyTheme,
    buildSunflower: buildSunflower
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
