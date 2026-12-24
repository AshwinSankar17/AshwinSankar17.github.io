/* Paper figures for blog posts. Each <figure class="pfig" data-kind="bars|steps"> carries its data as JSON in a
   <script type="application/json"> child. Bars are paper strips that unfold from the baseline on a hinge when the
   figure first scrolls into view; steps are cards that fold up from the page. Every figure also gets a data table.
   Nothing animates for visitors who prefer reduced motion. */
(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function fmt(v, d) { return d.format === 'pct' ? v + '%' : String(v); }
  function niceMax(m) { var p = Math.pow(10, Math.floor(Math.log10(m))), s = [1, 2, 2.5, 5, 10]; for (var i = 0; i < s.length; i++) if (s[i] * p >= m) return s[i] * p; return 10 * p; }

  function table(d, rows, cols) {
    var det = el('details', 'pfig-data'), sum = el('summary', null, 'Show the data as a table'); det.appendChild(sum);
    var t = el('table'), th = el('tr'); cols.forEach(function (c) { th.appendChild(el('th', null, c)); }); var thead = el('thead'); thead.appendChild(th); t.appendChild(thead);
    var tb = el('tbody'); rows.forEach(function (r) { var tr = el('tr'); r.forEach(function (c) { tr.appendChild(el('td', null, c)); }); tb.appendChild(tr); }); t.appendChild(tb);
    det.appendChild(t); return det;
  }

  function bars(fig, d) {
    var max = d.max || niceMax(Math.max.apply(null, d.rows.map(function (r) { return r.value; })));
    var plot = el('div', 'pfig-bars'); plot.setAttribute('role', 'img'); plot.setAttribute('aria-label', d.alt || d.title);
    var ticks = d.ticks || [0, max / 2, max];
    var grid = el('div', 'pfig-grid'); ticks.forEach(function (t) { var g = el('span', 'pfig-tick'); g.style.left = (t / max * 100) + '%'; g.appendChild(el('i', null, fmt(t, d))); grid.appendChild(g); });
    d.rows.forEach(function (r, i) {
      var row = el('div', 'pfig-row'), name = el('span', 'pfig-name', r.label), track = el('span', 'pfig-track');
      var bar = el('span', 'pfig-bar'); bar.style.width = (r.value / max * 100) + '%'; bar.style.setProperty('--i', i);
      bar.tabIndex = 0; bar.setAttribute('aria-label', r.label + ': ' + fmt(r.value, d)); bar.dataset.tip = r.label + ': ' + fmt(r.value, d) + (r.note ? ' (' + r.note + ')' : '');
      track.appendChild(bar);
      if (r.mark) { var v = el('span', 'pfig-val', fmt(r.value, d)); v.style.setProperty('--i', i); v.style.left = 'calc(' + (r.value / max * 100) + '% + .4rem)'; track.appendChild(v); }
      row.appendChild(name); row.appendChild(track); plot.appendChild(row);
    });
    var wrap = el('div', 'pfig-plot'); wrap.appendChild(plot); wrap.appendChild(grid);
    if (d.axis) wrap.appendChild(el('p', 'pfig-axis', d.axis));
    return { node: wrap, table: table(d, d.rows.map(function (r) { return [r.label, fmt(r.value, d)].concat(d.extraHead ? [r.extra] : []); }), [d.labelHead || 'Item', d.valueHead || 'Value'].concat(d.extraHead ? [d.extraHead] : [])) };
  }

  function steps(fig, d) {
    var ol = el('ol', 'pfig-steps');
    d.steps.forEach(function (s, i) {
      var li = el('li', 'pfig-step'); li.style.setProperty('--i', i);
      li.appendChild(el('b', null, s.title)); if (s.text) li.appendChild(el('span', null, s.text));
      ol.appendChild(li);
    });
    return { node: ol, table: null };
  }

  var tip = null;
  function showTip(e) {
    var t = e.target.closest && e.target.closest('.pfig-bar'); if (!t) return;
    if (!tip) { tip = el('div', 'pfig-tip'); tip.setAttribute('role', 'tooltip'); document.body.appendChild(tip); }
    tip.textContent = t.dataset.tip; var r = t.getBoundingClientRect();
    tip.style.left = Math.min(innerWidth - tip.offsetWidth - 8, Math.max(8, r.right - tip.offsetWidth / 2)) + 'px';
    tip.style.top = (r.top + scrollY - tip.offsetHeight - 8) + 'px'; tip.classList.add('on');
  }
  function hideTip() { if (tip) tip.classList.remove('on'); }

  function build(fig) {
    var src = fig.querySelector('script[type="application/json"]'); if (!src) return;
    var d; try { d = JSON.parse(src.textContent); } catch (e) { return; }
    var head = el('figcaption', 'pfig-head'); head.appendChild(el('b', null, d.title)); if (d.sub) head.appendChild(el('span', null, d.sub));
    var out = d.kind === 'steps' || fig.dataset.kind === 'steps' ? steps(fig, d) : bars(fig, d);
    fig.textContent = ''; fig.appendChild(head); fig.appendChild(out.node);
    if (d.source) fig.appendChild(el('p', 'pfig-src', d.source));
    if (out.table) fig.appendChild(out.table);
    fig.classList.add('ready');
  }

  function init() {
    var figs = [].slice.call(document.querySelectorAll('figure.pfig'));
    figs.forEach(build);
    document.addEventListener('pointerover', showTip); document.addEventListener('pointerout', hideTip);
    document.addEventListener('focusin', showTip); document.addEventListener('focusout', hideTip);
    if (reduce || !('IntersectionObserver' in window)) { figs.forEach(function (f) { f.classList.add('open'); }); return; }
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('open'); io.unobserve(e.target); } }); }, { threshold: 0.35 });
    figs.forEach(function (f) { f.classList.add('folded'); io.observe(f); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
