/* 封面换装面板：小葵的衣柜。纯 SVG 矩形拼像素，无需外部素材 */
(function () {
  var root = document.getElementById('dressup');
  if (!root) return;

  var C = {
    H: '#5C4033', h: '#7A5540', S: '#F6C9A8', s: '#E8A87C',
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

  function hairBack() {
    return [
      R(5, 0, 8, 1, C.H), R(4, 1, 10, 1, C.H),
      R(3, 2, 1, 9, C.H), R(14, 2, 1, 9, C.H),
      R(2, 6, 1, 7, C.H), R(15, 6, 1, 7, C.H),
      R(2, 11, 2, 3, C.H), R(14, 11, 2, 3, C.H),
      R(3, 3, 1, 4, C.h), R(14, 3, 1, 4, C.h)
    ];
  }
  function hairFront() {
    return [
      R(4, 2, 10, 1, C.H), R(4, 3, 2, 1, C.H), R(12, 3, 2, 1, C.H),
      R(4, 4, 1, 2, C.H), R(13, 4, 1, 2, C.H)
    ];
  }
  function body() {
    return [
      R(5, 3, 8, 6, C.S), R(4, 5, 1, 2, C.S), R(13, 5, 1, 2, C.S),
      R(6, 5, 1, 2, C.E), R(11, 5, 1, 2, C.E),
      R(6, 5, 1, 1, '#FFFFFF'), R(11, 5, 1, 1, '#FFFFFF'),
      R(5, 7, 1, 1, C.B), R(12, 7, 1, 1, C.B), R(8, 7, 2, 1, C.M),
      R(8, 9, 2, 1, C.S),
      R(6, 10, 6, 5, C.S), R(4, 10, 2, 5, C.S), R(12, 10, 2, 5, C.S),
      R(6, 16, 2, 6, C.S), R(10, 16, 2, 6, C.S)
    ];
  }
  function bottom(id) {
    if (id === 'overalls') {
      var O = '#7FA8E0', o = '#5E86C4';
      return [
        R(6, 14, 6, 1, O), R(5, 15, 3, 6, O), R(10, 15, 3, 6, O),
        R(7, 11, 4, 3, O), R(7, 10, 1, 1, O), R(10, 10, 1, 1, O),
        R(7, 11, 1, 1, '#F5C04E'), R(10, 11, 1, 1, '#F5C04E'),
        R(5, 20, 3, 1, o), R(10, 20, 3, 1, o)
      ];
    }
    if (id === 'pants') {
      var P = '#C9B8E8', p = '#B09BD6';
      return [R(6, 14, 6, 1, P), R(5, 15, 3, 6, P), R(10, 15, 3, 6, P), R(5, 20, 3, 1, p), R(10, 20, 3, 1, p)];
    }
    if (id === 'shorts') {
      var D = '#7FA8E0', d = '#5E86C4';
      return [R(6, 14, 6, 1, D), R(5, 15, 3, 3, D), R(10, 15, 3, 3, D), R(5, 17, 3, 1, d), R(10, 17, 3, 1, d)];
    }
    var K = '#6B6B76', k = '#55555F';
    return [R(6, 14, 6, 1, K), R(5, 15, 8, 3, K), R(5, 17, 8, 1, k)];
  }
  function top(id) {
    if (id === 'sweater') {
      var T = '#F5E6C8', t = '#D9A96A';
      return [
        R(6, 10, 6, 5, T), R(4, 10, 2, 5, T), R(12, 10, 2, 5, T),
        R(6, 11, 6, 1, t), R(4, 11, 2, 1, t), R(12, 11, 2, 1, t),
        R(6, 13, 6, 1, t), R(4, 13, 2, 1, t), R(12, 13, 2, 1, t)
      ];
    }
    if (id === 'hoodie') {
      var P = '#F6B8C4', p = '#E08CA0';
      return [
        R(7, 9, 4, 1, P), R(6, 10, 6, 5, P), R(4, 10, 2, 5, P), R(12, 10, 2, 5, P),
        R(7, 13, 4, 1, p), R(8, 10, 1, 2, p), R(10, 10, 1, 2, p)
      ];
    }
    var W = '#FFFCF0', w = '#E4D9C4';
    return [R(6, 10, 6, 4, W), R(4, 10, 2, 2, W), R(12, 10, 2, 2, W), R(6, 13, 6, 1, w)];
  }
  function shoes(id) {
    if (id === 'boots') {
      var B = '#4A3A30', b = '#33271F';
      return [R(5, 20, 3, 3, B), R(10, 20, 3, 3, B), R(5, 23, 4, 1, b), R(9, 23, 4, 1, b)];
    }
    var F = id === 'coral' ? '#EF8A7A' : '#FFFCF0';
    var f = id === 'coral' ? '#D96B5C' : '#D8CDBB';
    return [R(5, 22, 3, 1, F), R(10, 22, 3, 1, F), R(5, 23, 4, 1, f), R(9, 23, 4, 1, f)];
  }
  function head(id) {
    if (id === 'cap') {
      var K = '#2B2B30';
      return [R(4, 0, 10, 1, K), R(3, 1, 12, 2, K), R(15, 2, 3, 1, K)];
    }
    if (id === 'pin') {
      return [
        R(13, 0, 2, 1, C.Y), R(12, 1, 1, 1, C.Y), R(15, 1, 1, 1, C.Y),
        R(13, 2, 2, 1, C.Y), R(13, 1, 2, 1, '#B0722A')
      ];
    }
    if (id === 'headband') {
      return [R(4, 1, 10, 1, C.W), R(3, 2, 1, 1, C.W), R(14, 2, 1, 1, C.W)];
    }
    return [];
  }
  function acc(id) {
    if (id === 'sunflower') {
      return [
        R(12, 7, 3, 3, C.Y), R(13, 8, 1, 1, '#7A4A21'),
        R(13, 10, 1, 4, C.G), R(14, 11, 1, 1, C.G)
      ];
    }
    if (id === 'camera') {
      return [R(12, 12, 2, 1, '#4A4A55'), R(11, 13, 4, 3, '#4A4A55'), R(12, 14, 2, 1, '#FFFCF0')];
    }
    if (id === 'star') {
      return [R(13, 10, 1, 4, '#B08968'), R(13, 6, 1, 1, C.Y), R(12, 7, 3, 2, C.Y), R(13, 9, 1, 1, C.Y)];
    }
    return [];
  }

  function svg(st) {
    var rects = []
      .concat(hairBack(), body(), top(st.top), bottom(st.bottom), shoes(st.shoes), hairFront(), head(st.head), acc(st.acc));
    var inner = rects.map(function (r) {
      return '<rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="' + r[3] + '" fill="' + r[4] + '"/>';
    }).join('');
    return '<svg viewBox="0 0 18 24" shape-rendering="crispEdges" aria-hidden="true">' + inner + '</svg>';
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
