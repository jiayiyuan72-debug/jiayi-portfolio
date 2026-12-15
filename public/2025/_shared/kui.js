/* 小葵 · 封面上的手绘小人 */
(function () {
  var kui = document.querySelector('.kui');
  if (!kui) return;

  var head = kui.querySelector('.kui-head');
  var look = kui.querySelector('.kui-look');
  var bubble = document.querySelector('.kui-bubble');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var LINES = [
    '嗨，我是小葵',
    '向日葵送你一朵',
    '往下翻，有四页纸',
    '今天也有一点点开心',
    '2026，一起走',
    '向日葵是背对太阳开的'
  ];
  var li = 0;

  /* 眨眼 */
  var blinkTimer;
  function blink() {
    kui.classList.add('blink');
    setTimeout(function () { kui.classList.remove('blink'); }, 130);
    blinkTimer = setTimeout(blink, 2600 + Math.random() * 3200);
  }
  if (!reduce) blinkTimer = setTimeout(blink, 1800);

  /* 眼神跟着鼠标走 */
  var raf = 0, px = 0, py = 0;
  function applyLook() {
    raf = 0;
    var r = kui.getBoundingClientRect();
    if (!r.width) return;
    var cx = r.left + r.width * 0.47;
    var cy = r.top + r.height * 0.29;
    var dx = px - cx;
    var dy = py - cy;
    var d = Math.hypot(dx, dy) || 1;
    var ex = Math.max(-1, Math.min(1, dx / (r.width * 1.1)));
    var ey = Math.max(-1, Math.min(1, dy / (r.height * 1.2)));
    if (look) {
      look.style.transform = 'translate(' + (ex * 4.2).toFixed(2) + 'px,' + (ey * 3.2).toFixed(2) + 'px)';
    }
    if (head && !reduce) {
      var tilt = (dx / d) * Math.min(1, Math.abs(dx) / (r.width * 1.5)) * 5;
      head.style.transform = 'rotate(' + tilt.toFixed(2) + 'deg)';
    }
  }
  document.addEventListener('mousemove', function (e) {
    px = e.clientX; py = e.clientY;
    if (!raf) raf = requestAnimationFrame(applyLook);
  }, { passive: true });
  document.addEventListener('mouseleave', function () {
    if (look) look.style.transform = '';
    if (head) head.style.transform = '';
  });

  /* 戳一下：挥手 + 说一句 */
  var hideTimer, waveTimer;
  function say() {
    if (!bubble) return;
    if (bubble.classList.contains('show')) { li = (li + 1) % LINES.length; }
    bubble.textContent = LINES[li];
    li = (li + 1) % LINES.length;
    bubble.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { bubble.classList.remove('show'); }, 4200);
  }
  function wave() {
    kui.classList.remove('wave');
    void kui.offsetWidth;
    kui.classList.add('wave');
    clearTimeout(waveTimer);
    waveTimer = setTimeout(function () { kui.classList.remove('wave'); }, 2200);
  }
  function poke() {
    wave();
    say();
  }
  kui.addEventListener('click', poke);
  kui.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault();
      poke();
    }
  });

  /* 进门先打个招呼 */
  setTimeout(function () { wave(); say(); }, 1900);
})();
