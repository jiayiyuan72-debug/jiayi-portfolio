/* 封面换装面板：小葵的衣柜。SVG 矩形拼像素，2-3 阶明暗，分层换装 */
(function () {
  var root = document.getElementById('dressup');
  if (!root) return;

  var C = {
    H: '#5C4033', h: '#7A5540', hl: '#96684A',
    S: '#F6C9A8', s: '#E8A87C',
    E: '#2A1E12', B: '#F0A0A0', M: '#A85B4B', W: '#FFFCF0',
    G: '#4C7A3F', Y: '#F5C04E'
  };

  var CATS = [
    { key: 'head', label: '头饰', items: [['none', '无'], ['headband', '白发箍'], ['cap', '黑帽子'], ['pin', '花花发饰']] },
    { key: 'top', label: '上衣', items: [['tee', '白T'], ['sweater', '条纹毛衣'], ['hoodie', '粉卫衣']] },
    { key: 'bottom', label: '下装', items: [['skirt', '灰A字裙'], ['pants', '阔腿裤'], ['shorts', '牛仔短裤'], ['overalls', '背带裤']] },
    { key: 'shoes', label: '鞋子', items: [['sneakers', '白球鞋'], ['coral', '珊瑚鞋'], ['boots', '黑靴子']] },
    { key: 'acc', label: '配饰', items: [['none', '无'], ['sunflower', '向日葵'], ['camera', '相机'], ['star', '星星棒']] }
  ];
  var DEFAULT = { head: 'headband', top: 'tee', bottom: 'skirt', shoes: 'sneakers', acc: 'none' };
  var KEY = 'xk-dressup-v1';

  var R = function (x, y, w, h, c) { return [x, y, w, h, c]; };

  /* 画布 24 x 32：头身比约 2.4，长发、发箍、白T 是她的辨识点 */
  function hairBack() {
    return [
      R(6, 1, 12, 2, C.H), R(5, 3, 14, 8, C.H),
      R(4, 6, 2, 12, C.H), R(18, 6, 2, 12, C.H),
      R(3, 14, 1, 4, C.H), R(20, 14, 1, 4, C.H),
      R(4, 18, 2, 2, C.H), R(5, 20, 1, 2, C.H), R(3, 19, 1, 2, C.H),
      R(18, 18, 2, 2, C.H), R(18, 20, 1, 2, C.H), R(20, 19, 1, 2, C.H),
      R(6, 3, 2, 8, C.h), R(16, 3, 2, 8, C.h),
      R(4, 8, 1, 6, C.h), R(19, 8, 1, 6, C.h),
      R(6, 5, 1, 6, '#4A3226'), R(17, 5, 1, 6, '#4A3226'),
      R(7, 2, 3, 1, C.hl), R(5, 5, 1, 3, C.hl), R(18, 6, 1, 3, C.hl),
      R(8, 4, 1, 5, C.hl), R(15, 4, 1, 5, C.hl), R(4, 10, 1, 3, C.hl)
    ];
  }
  function hairFront() {
    return [
      R(6, 2, 12, 2, C.H),
      R(6, 4, 3, 1, C.H), R(14, 4, 3, 1, C.H),
      R(6, 4, 1, 4, C.H), R(17, 4, 1, 4, C.H),
      R(8, 3, 3, 1, C.hl), R(15, 3, 2, 1, C.h)
    ];
  }
  function body() {
    return [
      R(7, 4, 10, 7, C.S), R(8, 11, 8, 1, C.S),
      R(6, 7, 1, 2, C.S), R(17, 7, 1, 2, C.S),
      R(16, 5, 1, 5, C.s), R(8, 11, 8, 1, C.s),
      R(9, 5, 2, 1, C.H), R(14, 5, 2, 1, C.H),
      /* 大眼睛：深色 + 双高光 + 外眼角睫毛 */
      R(9, 6, 2, 3, C.E), R(14, 6, 2, 3, C.E),
      R(8, 6, 1, 1, C.E), R(16, 6, 1, 1, C.E),
      R(9, 6, 1, 1, '#FFFFFF'), R(14, 6, 1, 1, '#FFFFFF'),
      R(10, 8, 1, 1, '#C98A6A'), R(15, 8, 1, 1, '#C98A6A'),
      R(8, 9, 2, 1, C.B), R(15, 9, 2, 1, C.B),
      R(12, 9, 1, 1, C.s), R(11, 10, 2, 1, C.M), R(10, 10, 1, 1, '#C78A7A'),
      R(11, 12, 2, 1, C.S),
      R(9, 13, 6, 6, C.S), R(6, 13, 3, 6, C.S), R(15, 13, 3, 6, C.S),
      R(8, 13, 1, 6, C.s), R(17, 13, 1, 6, C.s),
      R(6, 18, 3, 1, C.s), R(15, 18, 3, 1, C.s),
      R(9, 19, 2, 9, C.S), R(13, 19, 2, 9, C.S),
      R(9, 19, 1, 9, '#FBD9BC'), R(13, 19, 1, 9, '#FBD9BC'),
      R(10, 19, 1, 9, C.s), R(14, 19, 1, 9, C.s)
    ];
  }
  function top(id) {
    if (id === 'sweater') {
      var T = '#F5E6C8', t = '#D9A96A', tl = '#FFFCF0';
      return [
        R(9, 13, 6, 6, T), R(6, 13, 3, 6, T), R(15, 13, 3, 6, T),
        R(9, 13, 1, 6, tl), R(6, 13, 1, 6, tl),
        R(9, 15, 6, 1, t), R(6, 15, 3, 1, t), R(15, 15, 3, 1, t),
        R(9, 17, 6, 1, t), R(6, 17, 3, 1, t), R(15, 17, 3, 1, t),
        R(11, 13, 2, 1, t)
      ];
    }
    if (id === 'hoodie') {
      var P = '#F6B8C4', p = '#E08CA0', pl = '#FCD6DE';
      return [
        R(10, 12, 4, 1, P), R(9, 13, 6, 6, P), R(6, 13, 3, 6, P), R(15, 13, 3, 6, P),
        R(9, 13, 1, 6, pl), R(6, 13, 1, 6, pl),
        R(10, 16, 4, 2, p), R(11, 13, 1, 2, p), R(13, 13, 1, 2, p),
        R(9, 18, 6, 1, p), R(6, 18, 3, 1, p), R(15, 18, 3, 1, p)
      ];
    }
    var W = '#FFFCF0', w = '#E4D9C4', wl = '#FFFFFF';
    return [
      R(9, 13, 6, 5, W), R(6, 13, 3, 2, W), R(15, 13, 3, 2, W),
      R(9, 13, 1, 5, wl), R(11, 13, 2, 1, w), R(9, 17, 6, 1, w),
      R(6, 14, 3, 1, w), R(15, 14, 3, 1, w), R(14, 15, 1, 2, w),
      R(12, 14, 1, 1, C.Y), R(12, 15, 1, 1, C.G)
    ];
  }
  function bottom(id) {
    if (id === 'overalls') {
      var O = '#7FA8E0', o = '#5E86C4', ol = '#A9C9F0';
      return [
        R(9, 18, 6, 1, O), R(8, 19, 3, 8, O), R(13, 19, 3, 8, O),
        R(10, 14, 4, 4, O), R(10, 13, 1, 1, O), R(13, 13, 1, 1, O),
        R(10, 14, 1, 1, C.Y), R(13, 14, 1, 1, C.Y),
        R(8, 19, 1, 8, ol), R(10, 14, 1, 4, ol),
        R(8, 26, 3, 1, o), R(13, 26, 3, 1, o)
      ];
    }
    if (id === 'pants') {
      var P = '#C9B8E8', p = '#B09BD6', pl = '#E2D6F5';
      return [
        R(9, 18, 6, 1, P), R(8, 19, 3, 8, P), R(13, 19, 3, 8, P),
        R(8, 19, 1, 8, pl), R(13, 19, 1, 8, pl),
        R(8, 26, 3, 1, p), R(13, 26, 3, 1, p)
      ];
    }
    if (id === 'shorts') {
      var D = '#7FA8E0', d = '#5E86C4', dl = '#A9C9F0';
      return [
        R(9, 18, 6, 1, D), R(8, 19, 3, 3, D), R(13, 19, 3, 3, D),
        R(8, 19, 1, 3, dl), R(8, 21, 3, 1, d), R(13, 21, 3, 1, d)
      ];
    }
    var K = '#6B6B76', k = '#55555F', kl = '#8A8A96';
    return [
      R(9, 18, 6, 1, K), R(8, 19, 8, 4, K),
      R(9, 19, 1, 4, kl), R(8, 22, 8, 1, k)
    ];
  }
  function shoes(id) {
    if (id === 'boots') {
      var B = '#4A3A30', b = '#33271F', bl = '#6B5546';
      return [
        R(8, 25, 3, 5, B), R(13, 25, 3, 5, B),
        R(8, 25, 1, 5, bl), R(13, 25, 1, 5, bl),
        R(7, 30, 4, 1, b), R(13, 30, 4, 1, b)
      ];
    }
    var F = id === 'coral' ? '#EF8A7A' : '#FFFCF0';
    var f = id === 'coral' ? '#D96B5C' : '#D8CDBB';
    var fl = id === 'coral' ? '#F8B3A8' : '#FFFFFF';
    return [
      R(8, 28, 3, 2, F), R(13, 28, 3, 2, F),
      R(8, 28, 1, 2, fl), R(13, 28, 1, 2, fl),
      R(9, 28, 2, 1, f), R(14, 28, 2, 1, f),
      R(7, 30, 4, 1, f), R(13, 30, 4, 1, f)
    ];
  }
  function head(id) {
    if (id === 'cap') {
      var K = '#2B2B30', kl = '#45454E';
      return [R(6, 0, 12, 1, K), R(5, 1, 14, 3, K), R(6, 1, 12, 1, kl), R(19, 3, 4, 1, K), R(11, 0, 2, 1, kl)];
    }
    if (id === 'pin') {
      return [
        R(17, 0, 2, 1, C.Y), R(16, 1, 1, 1, C.Y), R(19, 1, 1, 1, C.Y),
        R(17, 2, 2, 1, C.Y), R(17, 1, 2, 1, '#B0722A')
      ];
    }
    if (id === 'headband') {
      return [
        R(6, 2, 12, 1, '#FFFFFF'), R(6, 3, 12, 1, '#EFE6D8'),
        R(5, 3, 1, 2, C.W), R(18, 3, 1, 2, C.W)
      ];
    }
    return [];
  }
  function acc(id) {
    if (id === 'sunflower') {
      return [
        R(15, 9, 3, 3, C.Y), R(16, 10, 1, 1, '#7A4A21'),
        R(16, 12, 1, 6, C.G), R(17, 14, 1, 1, C.G)
      ];
    }
    if (id === 'camera') {
      return [R(16, 16, 2, 1, '#4A4A55'), R(15, 17, 4, 3, '#4A4A55'), R(16, 18, 2, 1, '#FFFCF0')];
    }
    if (id === 'star') {
      return [R(16, 13, 1, 5, '#B08968'), R(16, 10, 1, 1, C.Y), R(15, 11, 3, 2, C.Y), R(16, 13, 1, 1, C.Y)];
    }
    return [];
  }

  function svg(st) {
    var rects = []
      .concat(hairBack(), body(), top(st.top), bottom(st.bottom), shoes(st.shoes), hairFront(), head(st.head), acc(st.acc));
    var inner = rects.map(function (r) {
      return '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="' + r[4] + '"/>';
    }).join('');
    return '<svg viewBox="0 0 24 32" shape-rendering="crispEdges" aria-hidden="true">' + inner + '</svg>';
  }

  var state = (function () {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (saved) return Object.assign({}, DEFAULT, saved);
    } catch (e) {}
    return Object.assign({}, DEFAULT);
  })();
  var activeCat = 'head';

  var doll = root.querySelector('.dressup__doll');
  var tabs = root.querySelector('.dressup__tabs');
  var opts = root.querySelector('.dressup__opts');

  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }

  function renderTabs() {
    tabs.innerHTML = CATS.map(function (c) {
      return '<button type="button" role="tab" data-cat="' + c.key + '" class="' + (c.key === activeCat ? 'on' : '') + '">' + c.label + '</button>';
    }).join('');
  }
  function renderOpts() {
    var cat = CATS.filter(function (c) { return c.key === activeCat; })[0];
    opts.innerHTML = cat.items.map(function (it) {
      return '<button type="button" data-item="' + it[0] + '" class="' + (state[activeCat] === it[0] ? 'on' : '') + '">' + it[1] + '</button>';
    }).join('');
  }
  function render() {
    doll.innerHTML = svg(state);
    renderTabs();
    renderOpts();
    var info = root.querySelector('.dressup__info');
    if (info) {
      info.innerHTML = '<b>DOLL INFO</b><br>' + CATS.map(function (c) {
        var it = c.items.filter(function (i) { return i[0] === state[c.key]; })[0];
        return c.label + '：' + (it ? it[1] : '无');
      }).join('<br>');
    }
  }

  tabs.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-cat]');
    if (!b) return;
    activeCat = b.getAttribute('data-cat');
    renderTabs();
    renderOpts();
  });
  opts.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-item]');
    if (!b) return;
    state[activeCat] = b.getAttribute('data-item');
    save();
    render();
  });
  root.querySelector('[data-act="random"]').addEventListener('click', function () {
    CATS.forEach(function (c) {
      state[c.key] = c.items[Math.floor(Math.random() * c.items.length)][0];
    });
    save();
    render();
  });
  root.querySelector('[data-act="reset"]').addEventListener('click', function () {
    state = Object.assign({}, DEFAULT);
    save();
    render();
  });

  render();
})();
