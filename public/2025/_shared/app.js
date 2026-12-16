/* ============================================================
   2025 · 暮色档案 / 共享交互
   ============================================================ */
(function () {
  'use strict';

  var KEY = { theme: 'xk_theme', nick: 'xk_nickname', sunAll: 'xk_sun_all', owners: 'xk_message_owners_v1' };
  var REDUCE = false;
  try { REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  function get(k, d) {
    try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function getSession(k, d) {
    try { var v = sessionStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; }
  }
  function setSession(k, v) { try { sessionStorage.setItem(k, v); } catch (e) {} }

  function ownerMap() {
    try { return JSON.parse(get(KEY.owners, '{}')) || {}; } catch (e) { return {}; }
  }
  function messageOwner(id) { return id ? (ownerMap()[id] || '') : ''; }
  function saveMessageOwner(id, token) {
    if (!id || !token) return;
    var owners = ownerMap();
    owners[id] = token;
    set(KEY.owners, JSON.stringify(owners));
  }
  function removeMessageOwner(id) {
    var owners = ownerMap();
    delete owners[id];
    set(KEY.owners, JSON.stringify(owners));
  }

  /* ---------- 天色 ---------- */
  var THEMES = ['dusk', 'night', 'dawn'];
  var THEME_TXT = { dusk: '晚霞', night: '星夜', dawn: '黎明' };
  var THEME_GLYPH = { dusk: '◐', night: '☾', dawn: '◑' };
  var THEME_META = { dusk: '#C2714E', night: '#0F0C1A', dawn: '#D6A283' };

  function applyTheme(t, persist) {
    if (THEMES.indexOf(t) < 0) t = 'dusk';
    document.body.setAttribute('data-theme', t);
    if (persist) set(KEY.theme, t);
    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.innerHTML = '<span class="ico">' + THEME_GLYPH[t] + '</span><span>' + THEME_TXT[t] + '</span>';
      btn.setAttribute('aria-label', '切换天色，当前为' + THEME_TXT[t] + '，点击切换');
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', THEME_META[t]);
  }

  function cycleTheme() {
    var cur = document.body.getAttribute('data-theme') || 'dusk';
    applyTheme(THEMES[(THEMES.indexOf(cur) + 1) % THEMES.length], true);
  }

  /* ---------- 星 ---------- */
  function buildStars() {
    var host = document.querySelector('.stars');
    if (!host || host.childElementCount) return;
    var frag = document.createDocumentFragment(), i, s, size;
    for (i = 0; i < 64; i++) {
      s = document.createElement('i');
      size = (Math.random() * 1.5 + .7).toFixed(1);
      s.style.width = size + 'px';
      s.style.height = size + 'px';
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 72).toFixed(2) + '%';
      s.style.animationDelay = (Math.random() * 4.2).toFixed(2) + 's';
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
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.classList.toggle('err', !!isErr);
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('show'); }, 2800);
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
      el.textContent = nick || '还没有留下名字';
    });
    document.querySelectorAll('[data-nick-wrap]').forEach(function (el) { el.hidden = !nick; });
    document.querySelectorAll('[data-anon-wrap]').forEach(function (el) { el.hidden = !!nick; });
    document.querySelectorAll('input[data-nick-input]').forEach(function (el) {
      if (!el.value) el.value = nick;
    });
  }

  /* ---------- 揭幕 ---------- */
  function bindRise() {
    var items = document.querySelectorAll('.rise');
    if (!items.length) return;
    if (REDUCE || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: .12, rootMargin: '0px 0px -4% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- 照片墙 ---------- */
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1)), t = a[i];
      a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  var shotIO = null;
  function observeShots(root) {
    var shots = root.querySelectorAll('.pshot');
    if (REDUCE || !('IntersectionObserver' in window)) {
      shots.forEach(function (s) { s.classList.add('in'); });
      return;
    }
    if (!shotIO) {
      shotIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('in'); shotIO.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -2% 0px', threshold: .05 });
    }
    shots.forEach(function (s) { shotIO.observe(s); });
  }

  /* 缩略图走 thumbs/，原图只在灯箱里取；带尺寸占位，避免瀑布重排 */
  function renderPhotos(host, dir, names) {
    if (!host) return;
    if (!names || !names.length) {
      host.innerHTML = '<div class="pwall-loading">照片正在路上…</div>';
      return;
    }
    var thumbDir = dir.replace('/photos/', '/photos/thumbs/');
    var relDir = dir.replace(/^\/2025\/photos\//, '');
    var meta = window.XK_META || {};
    host.innerHTML = names.map(function (name, i) {
      var dim = meta[relDir + name] || [1000, 750];
      return '<figure class="pshot" style="--g:' + (-(i * 1.7) % 13).toFixed(2) + 's">' +
        '<img src="' + thumbDir + name + '" data-full="' + dir + name + '"' +
        ' width="' + dim[0] + '" height="' + dim[1] + '"' +
        ' alt="照片" role="button" tabindex="0" ' +
        'aria-label="放大查看第 ' + (i + 1) + ' 张照片" loading="lazy" decoding="async">' +
        '</figure>';
    }).join('');
    observeShots(host);
  }

  function renderWalls() {
    document.querySelectorAll('[data-wall]').forEach(function (wall) {
      var key = wall.getAttribute('data-wall');
      var src = (window.XK_PHOTOS && window.XK_PHOTOS[key]) || [];
      src = src.slice();
      if (wall.getAttribute('data-shuffle') !== 'off') src = shuffle(src);
      renderPhotos(wall, '/2025/photos/' + key + '/', src);
    });
  }

  function placePhotos(place) {
    var names = [];
    for (var i = 1; i <= place.count; i++) names.push((i < 10 ? '0' + i : i) + '.jpg');
    return names;
  }

  /* ---------- 灯箱 ---------- */
  function bindLightbox() {
    var box = document.createElement('div');
    box.className = 'lightbox';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', '照片大图');
    box.innerHTML =
      '<button class="lb-btn lb-close" type="button" aria-label="关闭">✕</button>' +
      '<button class="lb-btn lb-prev" type="button" aria-label="上一张">‹</button>' +
      '<button class="lb-btn lb-next" type="button" aria-label="下一张">›</button>' +
      '<div class="lb-stage"><img alt=""><p class="cap"></p></div>';
    document.body.appendChild(box);

    var bigImg = box.querySelector('img');
    var cap = box.querySelector('.cap');
    var lastFocus = null;
    var list = [];
    var idx = 0;
    var loaded = {};

    function show(i) {
      if (!list.length) return;
      idx = (i + list.length) % list.length;
      var src = list[idx];
      bigImg.src = src;
      bigImg.alt = '照片第 ' + (idx + 1) + ' 张';
      cap.textContent = '第 ' + (idx + 1) + ' / ' + list.length + ' 张';
    }
    function open(nodes, i) {
      lastFocus = document.activeElement;
      list = nodes;
      show(i);
      if (!loaded[list[idx]]) loaded[list[idx]] = 1;
      box.classList.add('open');
      document.body.style.overflow = 'hidden';
      box.querySelector('.lb-close').focus();
    }
    function close() {
      box.classList.remove('open');
      document.body.style.overflow = '';
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function move(d) { if (list.length) show(idx + d); }

    function collect(img) {
      var scope = img.closest('.pwall') || document;
      var nodes = [], seen = {};
      Array.prototype.forEach.call(scope.querySelectorAll('img'), function (n) {
        var s = n.getAttribute('data-full') || n.getAttribute('src');
        if (s && !seen[s]) { seen[s] = 1; nodes.push(s); }
      });
      return nodes;
    }

    function fromImg(img) {
      var nodes = collect(img);
      var target = img.getAttribute('data-full') || img.getAttribute('src');
      var i = 0;
      nodes.forEach(function (s, k) { if (s === target) i = k; });
      open(nodes, i);
    }

    document.addEventListener('click', function (e) {
      var img = e.target.closest ? e.target.closest('.pshot img') : null;
      if (img) fromImg(img);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      var img = e.target.closest ? e.target.closest('.pshot img') : null;
      if (!img) return;
      e.preventDefault();
      fromImg(img);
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

  /* ---------- 送一朵向日葵 ---------- */
  function bindSun() {
    document.querySelectorAll('[data-sun]').forEach(function (btn) {
      var key = btn.getAttribute('data-sun') || 'all';
      var sent = get('xk_sun_' + key, '');
      var label = btn.querySelector('.txt');

      function paint() {
        var total = parseInt(get(KEY.sunAll, '0'), 10) || 0;
        if (label) {
          label.textContent = sent
            ? '已送达 · 你一共送出 ' + total + ' 朵'
            : '送一朵向日葵';
        }
        btn.classList.toggle('done', !!sent);
      }
      btn.addEventListener('click', function () {
        if (sent) { toast('这朵向日葵已经在路上了'); return; }
        sent = '1';
        set('xk_sun_' + key, '1');
        set(KEY.sunAll, String((parseInt(get(KEY.sunAll, '0'), 10) || 0) + 1));
        paint();

        var r = btn.getBoundingClientRect();
        for (var i = 0; i < 5; i++) {
          var p = document.createElement('span');
          p.className = 'burst';
          p.textContent = '🌻';
          p.style.left = (r.left + r.width / 2 - 8) + 'px';
          p.style.top = (r.top + 6) + 'px';
          p.style.setProperty('--dx', (Math.random() * 74 - 37) + 'px');
          p.style.animationDelay = (i * .07) + 's';
          document.body.appendChild(p);
          setTimeout(function (node) { return function () { node.remove(); }; }(p), 1500);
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
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.innerHTML =
      '<div class="modal-card">' +
        '<button class="modal-close" type="button" aria-label="关闭">✕</button>' +
        '<h3>先别走呀</h3>' +
        '<p>要不要给袁小葵留一句话？她会在后台一条一条看完。</p>' +
        '<div class="field"><label for="exit-nick">你的昵称</label>' +
          '<input id="exit-nick" data-nick-input maxlength="30" autocomplete="nickname" placeholder="怎么称呼你"></div>' +
        '<div class="field"><label for="exit-msg">想说的话</label>' +
          '<textarea id="exit-msg" rows="3" maxlength="200" placeholder="一句话就好"></textarea>' +
          '<div class="hint">不超过 200 字</div></div>' +
        '<div class="modal-actions">' +
          '<button class="btn btn-primary" type="button" data-exit-send>送出</button>' +
          '<button class="btn" type="button" data-exit-close>下次再说</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(modal);

    var closeBtn = modal.querySelector('.modal-close');

    function open() {
      if (modal.classList.contains('open')) return;
      setSession('xk_exit_shown', '1');
      renderNick();
      modal.classList.add('open');
      closeBtn.focus();
    }
    function close() { modal.classList.remove('open'); }

    closeBtn.addEventListener('click', close);
    modal.querySelector('[data-exit-close]').addEventListener('click', close);
    modal.addEventListener('click', function (e) { if (e.target === modal) close(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });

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

    document.addEventListener('mouseout', function (e) {
      if (!e.relatedTarget && e.clientY <= 4) open();
    });
    var atBottom = false;
    window.addEventListener('scroll', function () {
      var doc = document.documentElement;
      if (window.scrollY + window.innerHeight > doc.scrollHeight - 80) {
        if (!atBottom) {
          atBottom = true;
          setTimeout(function () { if (!getSession('xk_exit_shown', '')) open(); }, 2200);
        }
      } else { atBottom = false; }
    }, { passive: true });
  }

  /* ---------- 提交留言 ---------- */
  function submitMessage(nickname, message) {
    var ownerToken = '';
    if (window.crypto && window.crypto.randomUUID) {
      ownerToken = window.crypto.randomUUID();
    } else {
      while (ownerToken.length < 32) ownerToken += Math.random().toString(16).slice(2);
      ownerToken = ownerToken.slice(0, 32);
    }
    return fetch('/api/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nickname: nickname, message: message, owner_token: ownerToken })
    }).then(function (res) {
      return res.json().then(function (body) {
        if (!res.ok) throw new Error(body.error || '提交失败');
        if (body.data && body.data.id) saveMessageOwner(body.data.id, ownerToken);
        return body.data;
      });
    });
  }

  /* ---------- 向日葵 ---------- */
  var NS = 'http://www.w3.org/2000/svg';

  function petalPath(len, wid) {
    var w = wid, l = len;
    return 'M0 0' +
      ' C ' + (-w) + ' ' + (-l * .16) + ', ' + (-w * 1.04) + ' ' + (-l * .58) + ', ' + (-w * .66) + ' ' + (-l * .85) +
      ' C ' + (-w * .44) + ' ' + (-l * .965) + ', ' + (-w * .18) + ' ' + (-l) + ', 0 ' + (-l * .996) +
      ' C ' + (w * .18) + ' ' + (-l) + ', ' + (w * .44) + ' ' + (-l * .965) + ', ' + (w * .66) + ' ' + (-l * .85) +
      ' C ' + (w * 1.04) + ' ' + (-l * .58) + ', ' + w + ' ' + (-l * .16) + ', 0 0 Z';
  }

  /* 稳定伪随机：同一朵花每次刷新形状一致 */
  function jitter(i, salt) {
    var x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return x - Math.floor(x);
  }

  function buildSunflower(svg) {
    if (!svg || svg.getAttribute('data-built')) return;
    svg.setAttribute('data-built', '1');

    var cx = parseFloat(svg.getAttribute('data-cx') || '260');
    var cy = parseFloat(svg.getAttribute('data-cy') || '238');
    var petals = svg.querySelector('.sf-petals');
    var seeds = svg.querySelector('.sf-seeds');
    var rim = svg.querySelector('.sf-rim');
    if (!petals) return;

    var rings = [
      { n: 18, len: 152, w: 23, rot: 0, fill: '#F8C078', delay: 0, step: .03 },
      { n: 13, len: 118, w: 20, rot: 8.6, fill: '#FBD49A', delay: .13, step: .034 },
      { n: 9, len: 86, w: 17, rot: 20.4, fill: '#FDE7BE', delay: .26, step: .04 }
    ];

    var back = svg.querySelector('.sf-back');
    if (back) {
      for (var b = 0; b < 14; b++) {
        var jb = jitter(b, 11);
        var gb = document.createElementNS(NS, 'g');
        gb.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') rotate(' +
          (12 + 360 / 14 * b + (jb - .5) * 7).toFixed(2) + ')');
        var pb = document.createElementNS(NS, 'path');
        pb.setAttribute('d', petalPath(164 * (.94 + jb * .12), 27));
        pb.setAttribute('fill', '#F2AE6C');
        gb.appendChild(pb);
        back.appendChild(gb);
      }
    }

    var all = [];
    rings.forEach(function (ring, ri) {
      for (var i = 0; i < ring.n; i++) {
        var j = jitter(i, ri + 1);
        var len = ring.len * (.9 + j * .18);
        var wide = ring.w * (.88 + jitter(i, ri + 7) * .24);
        var rot = ring.rot + (360 / ring.n) * i + (j - .5) * 4.2;

        var g = document.createElementNS(NS, 'g');
        g.setAttribute('transform', 'translate(' + cx + ' ' + cy + ') rotate(' + rot.toFixed(2) + ')');
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', petalPath(len, wide));
        p.setAttribute('fill', ring.fill);
        p.setAttribute('stroke', 'rgba(190,128,66,.5)');
        p.setAttribute('stroke-width', '1.6');
        p.setAttribute('class', 'sf-petal');
        p.style.transformBox = 'fill-box';
        p.style.transformOrigin = '50% 100%';
        p.style.transform = 'scale(.05)';
        p.style.opacity = '0';
        p.style.transition = 'transform 1.45s cubic-bezier(.18,.92,.32,1.03), opacity .45s ease';
        p.style.transitionDelay = (ring.delay + i * ring.step).toFixed(3) + 's';
        g.appendChild(p);
        petals.appendChild(g);
        all.push(p);
      }
    });

    if (seeds) {
      for (var s = 0; s < 186; s++) {
        var t = s * 2.39996, r = 60 * Math.sqrt(s / 186);
        var dot = document.createElementNS(NS, 'circle');
        dot.setAttribute('cx', (cx + Math.cos(t) * r).toFixed(1));
        dot.setAttribute('cy', (cy + Math.sin(t) * r).toFixed(1));
        dot.setAttribute('r', (.9 + (1 - r / 62) * 1.45).toFixed(2));
        dot.setAttribute('fill', s % 11 === 0 ? '#C89A6E' : (s % 4 === 0 ? '#B4815A' : '#A3744A'));
        dot.setAttribute('opacity', '.9');
        seeds.appendChild(dot);
      }
    }

    if (rim) {
      for (var k = 0; k < 46; k++) {
        var a = (360 / 46) * k + .8;
        var rad = a * Math.PI / 180;
        var l = document.createElementNS(NS, 'line');
        l.setAttribute('x1', (cx + Math.cos(rad) * 72).toFixed(1));
        l.setAttribute('y1', (cy + Math.sin(rad) * 72).toFixed(1));
        l.setAttribute('x2', (cx + Math.cos(rad) * 80).toFixed(1));
        l.setAttribute('y2', (cy + Math.sin(rad) * 80).toFixed(1));
        l.setAttribute('stroke', 'rgba(200,150,100,.55)');
        l.setAttribute('stroke-width', '1.5');
        l.setAttribute('stroke-linecap', 'round');
        rim.appendChild(l);
      }
    }

    function bloom() {
      all.forEach(function (p) {
        p.style.transform = 'scale(1)';
        p.style.opacity = '1';
      });
      svg.classList.add('sf-bloomed');
    }

    if (REDUCE) {
      all.forEach(function (p) { p.style.transition = 'none'; });
      bloom();
      return;
    }

    if ('IntersectionObserver' in window && svg.getAttribute('data-lazy') === '1') {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            setTimeout(bloom, 180);
            io.unobserve(svg);
          }
        });
      }, { threshold: .35 });
      io.observe(svg);
    } else {
      requestAnimationFrame(function () { setTimeout(bloom, 240); });
    }
  }

  /* ---------- 朋友：给剪影画上脸 ---------- */
  function paintFriendFaces() {
    document.querySelectorAll('.friend').forEach(function (g) {
      if (g.getAttribute('data-face')) return;
      g.setAttribute('data-face', '1');
      var NSVG = 'http://www.w3.org/2000/svg';
      var eyes = document.createElementNS(NSVG, 'g');
      eyes.setAttribute('fill', '#2E2A28');
      eyes.setAttribute('stroke', 'none');
      [-4.4, 4.4].forEach(function (dx) {
        var c = document.createElementNS(NSVG, 'circle');
        c.setAttribute('cx', dx);
        c.setAttribute('cy', -22);
        c.setAttribute('r', 2);
        eyes.appendChild(c);
      });
      var smile = document.createElementNS(NSVG, 'path');
      smile.setAttribute('d', 'M-3.6 -17.4 q3.6 3.2 7.2 0');
      smile.setAttribute('fill', 'none');
      smile.setAttribute('stroke', '#2E2A28');
      smile.setAttribute('stroke-width', '1.8');
      smile.setAttribute('stroke-linecap', 'round');
      g.appendChild(eyes);
      g.appendChild(smile);
    });
  }

  /* ---------- 能量汇聚 ---------- */
  function bindEnergy() {
    document.querySelectorAll('[data-energy]').forEach(function (svg) {
      var layer = svg.querySelector('.flow-layer');
      var sources = svg.querySelectorAll('[data-src]');
      if (!layer || !sources.length) return;

      var cx = parseFloat(svg.getAttribute('data-cx') || '430');
      var cy = parseFloat(svg.getAttribute('data-cy') || '330');
      var nodes = Array.prototype.map.call(sources, function (n) {
        return { x: parseFloat(n.getAttribute('cx')), y: parseFloat(n.getAttribute('cy')) };
      });

      var parts = [];
      var count = 42;
      for (var i = 0; i < count; i++) {
        var src = nodes[i % nodes.length];
        var c = document.createElementNS(NS, 'circle');
        c.setAttribute('r', (1.6 + Math.random() * 2.8).toFixed(1));
        c.setAttribute('fill', i % 4 === 0 ? '#F5B93F' : (i % 4 === 1 ? '#EF6F4E' : '#8FBF7B'));
        c.setAttribute('filter', 'url(#sfSpark)');
        layer.appendChild(c);
        var mx = (src.x + cx) / 2, my = (src.y + cy) / 2;
        var dx = cx - src.x, dy = cy - src.y;
        parts.push({
          el: c,
          x0: src.x, y0: src.y,
          x1: mx - dy * .22, y1: my + dx * .22,
          dur: 2600 + Math.random() * 2400,
          phase: Math.random(),
          trail: Math.random() * .3
        });
      }

      var running = false, start = 0, raf = 0;

      function frame(now) {
        if (!start) start = now;
        var elapsed = now - start;
        parts.forEach(function (p) {
          var t = ((elapsed / p.dur) + p.phase) % 1;
          var e = t * t * (3 - 2 * t);
          var u = 1 - e;
          var x = u * u * p.x0 + 2 * u * e * p.x1 + e * e * cx;
          var y = u * u * p.y0 + 2 * u * e * p.y1 + e * e * cy;
          p.el.setAttribute('cx', x.toFixed(1));
          p.el.setAttribute('cy', y.toFixed(1));
          p.el.setAttribute('opacity', (Math.sin(Math.PI * Math.pow(t, .85)) * .92).toFixed(2));
          var s = .35 + e * .9;
          p.el.setAttribute('r', (2.2 * s).toFixed(2));
        });
        raf = requestAnimationFrame(frame);
      }

      function statics() {
        parts.forEach(function (p) {
          var e = .5, u = .5;
          p.el.setAttribute('cx', (u * u * p.x0 + 2 * u * e * p.x1 + e * e * cx).toFixed(1));
          p.el.setAttribute('cy', (u * u * p.y0 + 2 * u * e * p.y1 + e * e * cy).toFixed(1));
          p.el.setAttribute('opacity', '.55');
        });
      }

      if (REDUCE) { statics(); return; }

      function startFlow() { if (!running) { running = true; raf = requestAnimationFrame(frame); } }
      function stopFlow() { running = false; cancelAnimationFrame(raf); }

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (entries) {
          entries.forEach(function (e) { e.isIntersecting ? startFlow() : stopFlow(); });
        }, { threshold: .1 }).observe(svg);
      } else { startFlow(); }

      document.addEventListener('visibilitychange', function () {
        document.hidden ? stopFlow() : startFlow();
      });
    });
  }

  /* ---------- 皇冠落定 ---------- */
  function bindCrown() {
    var crown = document.querySelector('[data-crown]');
    if (!crown) return;
    function put() { crown.classList.add('is-on'); }
    var r = crown.getBoundingClientRect();
    if (REDUCE || !('IntersectionObserver' in window) || (r.top < window.innerHeight && r.bottom > 0)) { put(); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { setTimeout(put, 900); io.unobserve(crown); }
      });
    }, { threshold: .3 });
    io.observe(crown);
  }

  /* ---------- 撕纸字：把标题拆成一张张剪下来的纸片 ---------- */
  function tornJitter(i, salt) {
    var x = Math.sin(i * 12.9898 + salt * 78.233) * 43758.5453;
    return (x - Math.floor(x)) * 2 - 1;
  }

  function splitTorn() {
    document.querySelectorAll('.cover-title .ct-l2, .sec-title, .scene-title').forEach(function (el) {
      if (el.getAttribute('data-split')) return;
      el.setAttribute('data-split', '1');
      var wrap = document.createElement('span');
      wrap.className = 'torn';
      var n = 0;
      Array.prototype.forEach.call(el.childNodes, function (node) {
        if (node.nodeType === 3) {
          var txt = node.nodeValue;
          for (var i = 0; i < txt.length; i++) {
            var ch = txt.charAt(i);
            if (!ch.trim()) continue;
            var c = document.createElement('span');
            c.className = 'torn-char';
            c.setAttribute('data-c', ch);
            c.textContent = ch;
            c.style.setProperty('--r', (tornJitter(n, 3) * 4.2).toFixed(2) + 'deg');
            c.style.setProperty('--t', (tornJitter(n, 7) * 3.4).toFixed(2) + 'px');
            wrap.appendChild(c);
            n++;
          }
        } else if (node.nodeType === 1) {
          wrap.appendChild(node.cloneNode(true));
        }
      });
      el.textContent = '';
      el.appendChild(wrap);
    });
  }

  /* ---------- 启动 ---------- */
  function boot() {
    var saved = get(KEY.theme, 'dusk');
    var html = document.documentElement;
    if (html.getAttribute('data-theme-lock')) saved = html.getAttribute('data-theme-lock');
    applyTheme(saved, false);
    buildStars();
    renderNick();
    splitTorn();
    bindRise();
    bindLightbox();
    renderWalls();
    bindSun();
    bindEnergy();
    bindCrown();
    paintFriendFaces();
    document.querySelectorAll('[data-sunflower]').forEach(buildSunflower);

    document.querySelectorAll('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', cycleTheme);
    });

    var page = document.body.getAttribute('data-page') || '';
    bindExitModal({ enabled: page !== 'wall' });

    if (document.body.getAttribute('data-page') === 'cover' && !REDUCE) {
      document.body.classList.add('is-ready');
    }
  }

  window.xk = {
    toast: toast,
    getNick: getNick,
    setNick: setNick,
    renderNick: renderNick,
    submitMessage: submitMessage,
    messageOwner: messageOwner,
    removeMessageOwner: removeMessageOwner,
    applyTheme: applyTheme,
    buildSunflower: buildSunflower,
    renderPhotos: renderPhotos,
    placePhotos: placePhotos
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else { boot(); }
})();
