/* The ride's controls: a scroll, swipe or key sends the train to the next station; its sheet slides up on arrival.
   Without the scene (no WebGL, or still building) the page stays an ordinary scrolling page of sheets. */
(function () {
  var root = document.documentElement;
  var stops = Array.prototype.slice.call(document.querySelectorAll('.stop'));
  var links = Array.prototype.slice.call(document.querySelectorAll('.route a[data-k]'));
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var cur = 0, moving = false, quietUntil = 0, wheelSum = 0, started = false;
  var N = stops.length;

  function indexOfHash() {
    var id = location.hash.slice(1);
    for (var i = 0; i < N; i++) if (stops[i].id === id) return i;
    return 0;
  }
  function mark(k) {
    links.forEach(function (a, i) { if (i === k) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
  }
  function show(k) {
    stops.forEach(function (s, i) {
      var on = i === k;
      s.classList.toggle('on', on);
      s.inert = !on;
      s.setAttribute('aria-hidden', on ? 'false' : 'true');
      if (on) s.scrollTop = 0;
    });
  }
  function hideAll() { stops.forEach(function (s) { s.classList.remove('on'); s.inert = true; s.setAttribute('aria-hidden', 'true'); }); }

  function go(k) {
    if (!started) return false;
    k = Math.max(0, Math.min(N - 1, k));
    if (k === cur || moving) return false;
    cur = k; moving = true; wheelSum = 0;
    hideAll(); mark(k);
    history.replaceState(null, '', '#' + stops[k].id);
    window.__ride.go(k);
    return true;
  }

  // the scene tells us when the train leaves and when it has stopped at a station
  addEventListener('ride:depart', function () { moving = true; });
  addEventListener('ride:arrive', function (e) {
    var k = e.detail.k;
    cur = k; moving = false; quietUntil = performance.now() + (reduce ? 150 : 700);   // let a trackpad's glide die out
    show(k); mark(k);
    var h = stops[k].querySelector('h1, h2');
    if (h && started && document.activeElement && document.activeElement !== document.body && !stops[k].contains(document.activeElement)) h.focus({ preventScroll: true });
  });
  // a small paper train rides the route strip with the real one
  var tr = null, trAt = -1;
  function trainMarker() {
    var ol = document.querySelector('.route ol'); if (!ol) return;
    tr = document.createElement('span'); tr.className = 'tr'; tr.setAttribute('aria-hidden', 'true');
    tr.innerHTML = '<svg viewBox="0 0 30 10" width="30" height="10"><path d="M1 3h17c5 0 9 2 11 5.5H1z" fill="currentColor"/><path d="M3 4.5h11" stroke="#fff" stroke-width="1.4" stroke-dasharray="2 1.2"/></svg>';
    ol.appendChild(tr);
    (function tick() {
      var p = window.__ride && window.__ride.progress;
      if (typeof p === 'number' && Math.abs(p - trAt) > 0.0005) { trAt = p; tr.style.left = ((0.5 + p * (N - 1)) / N * 100) + '%'; }
      requestAnimationFrame(tick);
    })();
  }
  function start() {
    if (started || !window.__ride) return;
    started = true; moving = true;   // until the first arrival
    root.classList.add('ride');
    if (!tr) trainMarker();
    hideAll();
    cur = location.hash ? indexOfHash() : window.__ride.k; mark(cur);   // a #section link, else where the scene starts (?stop=)
    window.__ride.go(cur, { instant: true });
  }
  addEventListener('ride:ready', start);
  if (window.__ride && root.classList.contains('scene-ready')) start();

  // can this sheet still scroll in that direction? then the wheel or swipe belongs to it, not to the ride
  function sheetTakes(target, dy) {
    var s = stops[cur];
    if (!s || !s.contains(target)) return false;
    return dy > 0 ? s.scrollTop + s.clientHeight < s.scrollHeight - 2 : s.scrollTop > 2;
  }
  function busy() { return moving || performance.now() < quietUntil; }

  addEventListener('wheel', function (e) {
    if (!started) return;
    var dy = Math.abs(e.deltaY) >= Math.abs(e.deltaX) ? e.deltaY : e.deltaX;
    if (sheetTakes(e.target, dy)) return;
    e.preventDefault();
    if (busy()) { wheelSum = 0; return; }
    wheelSum += dy;
    if (Math.abs(wheelSum) > 40) go(cur + (wheelSum > 0 ? 1 : -1));
  }, { passive: false });

  var touch = null;
  addEventListener('touchstart', function (e) { if (started && e.touches.length === 1) touch = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.target }; }, { passive: true });
  addEventListener('touchmove', function (e) {
    if (!started || !touch) return;
    var dy = touch.y - e.touches[0].clientY;
    if (!sheetTakes(touch.t, dy)) e.preventDefault();   // no rubber-banding of the page under the scene
  }, { passive: false });
  addEventListener('touchend', function (e) {
    if (!started || !touch) return;
    var t = e.changedTouches[0], dy = touch.y - t.clientY, dx = touch.x - t.clientX, target = touch.t;
    touch = null;
    var d = Math.abs(dy) > Math.abs(dx) ? dy : dx;
    if (Math.abs(d) < 48 || busy()) return;
    if (Math.abs(dy) >= Math.abs(dx) && stops[cur].contains(target) && stops[cur].scrollHeight > stops[cur].clientHeight + 2) return;   // a swipe inside a long sheet scrolls it
    go(cur + (d > 0 ? 1 : -1));
  });

  addEventListener('keydown', function (e) {
    if (!started || e.altKey || e.ctrlKey || e.metaKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || e.target.isContentEditable) return;
    var next = { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 }[e.key];
    if (e.key === 'Home') { e.preventDefault(); go(0); return; }
    if (e.key === 'End') { e.preventDefault(); go(N - 1); return; }
    if (!next) return;
    if ((e.key === ' ' || e.key.indexOf('Page') === 0) && sheetTakes(document.activeElement || document.body, next)) return;
    if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && sheetTakes(document.activeElement || document.body, next)) return;
    e.preventDefault();
    if (!busy()) go(cur + next);
  });

  links.forEach(function (a, i) { a.addEventListener('click', function (e) { if (!started) return; e.preventDefault(); go(i); }); });
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-go]');
    if (!b || !started) return;
    var w = b.getAttribute('data-go');
    go(w === 'next' ? cur + 1 : w === 'prev' ? cur - 1 : w === 'first' ? 0 : Number(w));
  });
  addEventListener('hashchange', function () { if (started) go(indexOfHash()); });
  addEventListener('error', function (e) { if (String(e.filename || '').indexOf('papercraft') >= 0) root.classList.add('scene-failed'); });
})();
