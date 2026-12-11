(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.add('gl-js');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var EV = window.GL_EV || [], ARCH = window.GL_ARCH || [];
  var MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

  /* ---------- reveal ---------- */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('gl-in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('[data-gl]').forEach(function (el) { io.observe(el); });

  /* ---------- parallax ---------- */
  var pStripes = $('.gl-stripes'), pGrain = $('.gl-hero .gl-grain'), pCont = $('.gl-hero > .gl-c'), pGlows = $$('.gl-hero .gl-glow'), pTl = $$('.gl-tl-m');
  var pTick = false;
  function parallax() {
    pTick = false;
    var y = window.scrollY, vh = window.innerHeight;
    if (y < vh * 1.4) {
      var k = Math.min(y, 600);
      if (pStripes) pStripes.style.transform = 'translateY(' + (k * 0.25).toFixed(1) + 'px)';
      if (pGrain) pGrain.style.transform = 'translateY(' + (k * 0.2).toFixed(1) + 'px)';
      pGlows.forEach(function (g, i) { g.style.transform = 'translateY(' + (k * (i ? 0.1 : 0.3)).toFixed(1) + 'px)'; });
      if (pCont) pCont.style.transform = 'translateY(' + (-k * 0.0667).toFixed(1) + 'px)';
    }
    pTl.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var p = ((r.top + r.height / 2) - vh / 2) / vh;
      el.style.translate = '0 ' + (p * 40).toFixed(1) + 'px';
    });
  }
  if (!reduce) { addEventListener('scroll', function () { if (!pTick) { pTick = true; requestAnimationFrame(parallax); } }, { passive: true }); parallax(); }

  /* ---------- typing ---------- */
  var types = $$('.gl-type');
  var caret = $('.gl-caret');
  if (types.length) {
    var full = types.map(function (t) { return t.getAttribute('data-type'); });
    if (reduce) { types.forEach(function (t, i) { t.textContent = full[i]; }); }
    else {
      var ti = 0, ci = 0;
      var tick = function () {
        if (ti >= types.length) return;
        ci++;
        types[ti].textContent = full[ti].slice(0, ci);
        if (ci >= full[ti].length) {
          if (caret && ti === 0) types[0].after(caret);
          ti++; ci = 0; setTimeout(tick, 350);
        } else setTimeout(tick, 55);
      };
      setTimeout(tick, 400);
    }
  }

  /* ---------- side nav + sections ---------- */
  var secs = $$('.gl-sec'), sideLinks = $$('.gl-side a');
  function spy() {
    var mid = window.innerHeight * 0.4, cur = 0;
    secs.forEach(function (s, i) { if (s.getBoundingClientRect().top <= mid) cur = i; });
    sideLinks.forEach(function (a, i) { a.classList.toggle('is-on', i === cur); });
  }
  addEventListener('scroll', spy, { passive: true }); spy();
  sideLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var t = $(a.getAttribute('href')); if (!t) return;
      e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });
  $$('a[href^="#screen-"]').forEach(function (a) {
    if (a.closest('.gl-side')) return;
    a.addEventListener('click', function (e) {
      var t = $(a.getAttribute('href')); if (!t) return;
      e.preventDefault(); t.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
  });

  /* ---------- counters + bars ---------- */
  function fmt(n) { return n.toLocaleString('en-IN').replace(/,/g, ',') ; }
  function count(el) {
    var to = +el.getAttribute('data-count'), suf = el.getAttribute('data-suf') || '';
    if (reduce) { el.textContent = to.toLocaleString('en-US') + suf; return; }
    var t0 = performance.now(), dur = 1800;
    (function f(t) {
      var p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * e).toLocaleString('en-US') + suf;
      if (p < 1) requestAnimationFrame(f);
    })(t0);
  }
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      $$('[data-count]', e.target).forEach(count);
      if (e.target.matches('[data-count]')) count(e.target);
      $$('.gl-bar i', e.target).forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; });
      if (e.target.classList.contains('gl-nums')) { var l = $('.gl-nums-line', e.target); if (l) l.classList.add('gl-in'); }
    });
  }, { threshold: 0.3 });
  $$('.gl-stats,.gl-imp-list,.gl-nums').forEach(function (el) { cio.observe(el); });

  /* ---------- browse ---------- */
  var cards = $$('.gl-card'), chips = $$('.gl-chip'), shown = 6, filter = 'ALL';
  var moreBtn = $('#gl-more'), evCount = $('#gl-ev-count');
  function renderCards() {
    var vis = 0, total = 0;
    cards.forEach(function (c) {
      var ok = filter === 'ALL' || c.getAttribute('data-ini') === filter;
      if (ok) total++;
      var show = ok && vis < shown;
      if (show) vis++;
      var was = !c.hidden;
      c.hidden = !show;
      if (show && !was) { c.classList.remove('gl-pop'); void c.offsetWidth; c.classList.add('gl-pop'); }
    });
    if (evCount) evCount.textContent = total + ' event' + (total === 1 ? '' : 's') + ' shown';
    if (moreBtn) moreBtn.parentNode.style.display = total > shown ? '' : 'none';
  }
  chips.forEach(function (ch) {
    ch.addEventListener('click', function () {
      filter = ch.getAttribute('data-f'); shown = 6;
      chips.forEach(function (x) { x.classList.toggle('is-on', x === ch); });
      renderCards();
    });
  });
  if (moreBtn) moreBtn.addEventListener('click', function () { shown += 6; renderCards(); });
  renderCards();

  /* ---------- archive ---------- */
  var wraps = $$('.gl-fr-w'), PAGE = 12, limit = PAGE;
  var q = $('#gl-q'), fi = $('#gl-fi'), fy = $('#gl-fy'), fl = $('#gl-fl'), so = $('#gl-so');
  var loadBtn = $('#gl-load'), pcount = $('#gl-pcount'), emptyEl = $('#gl-empty'), mas = $('#gl-masonry');
  var items = ARCH.map(function (a, i) {
    var e = EV.filter(function (x) { return x[0] === a[0]; })[0] || [];
    return { i: i, img: a[0], short: e[1], ini: e[2], title: e[3], text: e[4], month: e[5], year: e[6], loc: e[7], feat: e[8], mi: MONTHS.indexOf(e[5]) };
  });
  var current = items.slice(), sorted = false;
  function sortFn(k) {
    if (k === 'featured') return function (a, b) { return (b.feat - a.feat) || (b.year - a.year) || (b.mi - a.mi); };
    if (k === 'az') return function (a, b) { return a.title.localeCompare(b.title); };
    return function (a, b) { return (b.year - a.year) || (b.mi - a.mi); };
  }
  function renderArch(resetLimit) {
    if (resetLimit) limit = PAGE;
    var s = (q.value || '').trim().toLowerCase();
    current = items.filter(function (x) {
      if (fi.value && x.ini !== fi.value) return false;
      if (fy.value && String(x.year) !== fy.value) return false;
      if (fl.value && x.loc !== fl.value) return false;
      if (s && (x.title + ' ' + x.ini + ' ' + x.loc + ' ' + x.text).toLowerCase().indexOf(s) < 0) return false;
      return true;
    });
    if (sorted) current.sort(sortFn(so.value));
    current.forEach(function (x, n) {
      var w = wraps[x.i];
      mas.appendChild(w);
      var show = n < limit, was = !w.hidden;
      w.hidden = !show;
      if (show && !was) { w.classList.remove('gl-pop'); void w.offsetWidth; w.classList.add('gl-pop'); }
    });
    items.forEach(function (x) { if (current.indexOf(x) < 0) wraps[x.i].hidden = true; });
    pcount.textContent = current.length + ' photo' + (current.length === 1 ? '' : 's') + ' found';
    emptyEl.hidden = current.length > 0;
    loadBtn.parentNode.style.display = current.length > limit ? '' : 'none';
  }
  [fi, fy, fl, so].forEach(function (el) { el.addEventListener('change', function () { if (el === so) sorted = true; renderArch(true); }); });
  q.addEventListener('input', function () { renderArch(true); });
  loadBtn.addEventListener('click', function () { limit += PAGE; renderArch(false); });
  $('#gl-album').addEventListener('click', function () { openLb(0); });
  $('#gl-coll').addEventListener('click', function () {
    q.value = ''; fi.value = ''; fy.value = ''; fl.value = ''; so.value = 'recent'; sorted = false; limit = items.length; renderArch(false);
    $('#screen-04 .gl-filters').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
  });
  renderArch(true);

  /* ---------- lightbox ---------- */
  var lb = $('#gl-lb'), lbi = $('#gl-lb-img'), pos = 0, lastFocus = null;
  function lbRender() {
    var x = current[pos]; if (!x) return;
    lbi.style.display = ''; lbi.src = '../assets/images/gallery/' + x.img + '.png'; lbi.alt = x.title;
    $('#gl-lb-n').textContent = String(pos + 1).padStart(2, '0') + ' / ' + String(current.length).padStart(2, '0');
    $('#gl-lb-i').textContent = x.ini;
    $('#gl-lb-t').textContent = x.title;
    $('#gl-lb-d').textContent = x.month + ' ' + x.year + ' · ' + x.loc;
    $('#gl-lb-x2').textContent = x.text;
  }
  lbi.addEventListener('error', function () { lbi.style.display = 'none'; });
  function openLb(n) {
    if (!current.length) return;
    pos = Math.max(0, Math.min(n, current.length - 1)); lastFocus = d.activeElement;
    lb.hidden = false; d.body.style.overflow = 'hidden'; lbRender(); $('#gl-lb-x').focus();
  }
  function closeLb() {
    lb.hidden = true; d.body.style.overflow = '';
    if (d.fullscreenElement && d.exitFullscreen) d.exitFullscreen();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function step(n) { pos = (pos + n + current.length) % current.length; lbRender(); }
  mas.addEventListener('click', function (e) {
    var b = e.target.closest('.gl-fr'); if (!b) return;
    var idx = current.indexOf(items[+b.getAttribute('data-lb')]);
    openLb(idx < 0 ? 0 : idx);
  });
  $$('[data-open]').forEach(function (b) {
    b.addEventListener('click', function () {
      var ev = EV[+b.getAttribute('data-open')]; if (!ev) return;
      var it = items.filter(function (x) { return x.img === ev[0]; })[0];
      var idx = current.indexOf(it);
      if (idx < 0) { q.value = ''; fi.value = ''; fy.value = ''; fl.value = ''; renderArch(true); idx = current.indexOf(it); }
      openLb(idx);
    });
  });
  $('#gl-lb-x').addEventListener('click', closeLb);
  $('#gl-lb-p').addEventListener('click', function () { step(-1); });
  $('#gl-lb-pv').addEventListener('click', function () { step(-1); });
  $('#gl-lb-nn').addEventListener('click', function () { step(1); });
  $('#gl-lb-nx').addEventListener('click', function () { step(1); });
  $('#gl-lb-fs').addEventListener('click', function () {
    if (d.fullscreenElement) d.exitFullscreen(); else if (lb.requestFullscreen) lb.requestFullscreen();
  });
  $('#gl-lb-dl').addEventListener('click', function () {
    var x = current[pos]; if (!x) return;
    var a = d.createElement('a'); a.href = '../assets/images/gallery/' + x.img + '.png'; a.download = x.img + '.png';
    d.body.appendChild(a); a.click(); a.remove();
  });
  $('#gl-lb-sh').addEventListener('click', function () {
    var x = current[pos]; if (!x) return;
    var data = { title: x.title, text: x.title + ' — SAMVEDNA Gallery', url: location.href.split('#')[0] };
    if (navigator.share) navigator.share(data).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(data.url).then(function () { var b = $('#gl-lb-sh'); b.textContent = '✓ Link copied'; setTimeout(function () { b.textContent = '↗ Share'; }, 1600); });
  });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  d.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });


  /* ---------- 3D tilt (cards, frames, timeline photos) ---------- */
  function tiltGroup(box, sel) {
    if (!box || reduce || !matchMedia('(pointer:fine)').matches) return;
    var cur = null;
    function flat(el) {
      if (!el) return;
      el.style.transition = 'transform .5s ease-out';
      el.style.transform = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
      el.style.zIndex = '';
    }
    box.addEventListener('mousemove', function (e) {
      var t = e.target.closest ? e.target.closest(sel) : null;
      if (cur && cur !== t) flat(cur);
      cur = t;
      if (!t) return;
      var r = t.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.style.transition = 'transform .15s ease-out';
      t.style.transform = 'perspective(800px) rotateX(' + ((0.5 - py) * 12).toFixed(3) + 'deg) rotateY(' + ((px - 0.5) * 12).toFixed(3) + 'deg) scale(1.02)';
      t.style.zIndex = '3';
    });
    box.addEventListener('mouseleave', function () { flat(cur); cur = null; });
  }
  tiltGroup($('#gl-cards'), '.gl-card');
  tiltGroup($('#gl-masonry'), '.gl-fr-w');
  tiltGroup($('.gl-tl-rows'), '.gl-fig');

  /* ---------- testimonials ---------- */
  var qs = $$('.gl-q'), dots = $$('.gl-dot'), qi = 0, qt;
  function showQ(n) {
    qi = (n + qs.length) % qs.length;
    qs.forEach(function (x, i) { x.classList.toggle('is-on', i === qi); });
    dots.forEach(function (x, i) { x.classList.toggle('is-on', i === qi); });
  }
  function qAuto() { clearInterval(qt); if (!reduce) qt = setInterval(function () { showQ(qi + 1); }, 6000); }
  dots.forEach(function (b, i) { b.addEventListener('click', function () { showQ(i); qAuto(); }); });
  qAuto();

  /* ---------- canvases ---------- */
  function fit(cv) {
    var r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.max(1, r.width * dpr); cv.height = Math.max(1, r.height * dpr);
    var c = cv.getContext('2d'); c.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { c: c, w: r.width, h: r.height };
  }
  function particles(cv, n, alpha) {
    var s = fit(cv), P = [], on = false, light = cv.getAttribute('data-gl-canvas') === 'hero';
    function mk() { return { x: Math.random() * s.w, y: Math.random() * s.h, r: 0.6 + Math.random() * 1.8, vx: (Math.random() - .5) * .25, vy: -.1 - Math.random() * .3, a: .15 + Math.random() * alpha, o: light ? true : Math.random() < .55 }; }
    for (var i = 0; i < n; i++) P.push(mk());
    function frame() {
      if (!on) return;
      s.c.clearRect(0, 0, s.w, s.h);
      P.forEach(function (p) {
        p.x += p.vx; p.y += p.vy;
        if (p.y < -5) { p.y = s.h + 5; p.x = Math.random() * s.w; }
        if (p.x < -5) p.x = s.w + 5; if (p.x > s.w + 5) p.x = -5;
        s.c.beginPath(); s.c.arc(p.x, p.y, p.r, 0, 6.2832);
        s.c.fillStyle = p.o ? 'rgba(242,103,31,' + p.a + ')' : 'rgba(255,255,255,' + (p.a * .5) + ')'; s.c.fill();
      });
      requestAnimationFrame(frame);
    }
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !on) { on = true; requestAnimationFrame(frame); } else if (!v) on = false; }).observe(cv);
    addEventListener('resize', function () { s = fit(cv); });
  }
  if (!reduce) $$('[data-gl-canvas]').forEach(function (cv) { particles(cv, cv.getAttribute('data-gl-canvas') === 'hero' ? 55 : 35, .5); });

  /* ripple */
  var rc = $('#gl-ripple-cv');
  if (rc && !reduce) {
    var rs = fit(rc), R = [], ron = false, last = 0;
    var drop = function () { R.push({ x: 40 + Math.random() * (rs.w - 80), y: 40 + Math.random() * (rs.h - 80), r: 0, m: 90 + Math.random() * 90 }); };
    var rf = function (t) {
      if (!ron) return;
      if (t - last > 900) { last = t; drop(); }
      rs.c.clearRect(0, 0, rs.w, rs.h);
      R = R.filter(function (r) { return r.r < r.m; });
      R.forEach(function (r) {
        r.r += 1.1;
        var a = 1 - r.r / r.m;
        for (var k = 0; k < 3; k++) {
          var rr = r.r - k * 14; if (rr <= 0) continue;
          rs.c.beginPath(); rs.c.arc(r.x, r.y, rr, 0, 6.2832);
          rs.c.strokeStyle = 'rgba(242,103,31,' + (a * (.55 - k * .15)) + ')'; rs.c.lineWidth = 1.5; rs.c.stroke();
        }
        rs.c.beginPath(); rs.c.arc(r.x, r.y, 2.2 * a + .5, 0, 6.2832); rs.c.fillStyle = 'rgba(242,103,31,' + a + ')'; rs.c.fill();
      });
      requestAnimationFrame(rf);
    };
    new IntersectionObserver(function (es) { var v = es[0].isIntersecting; if (v && !ron) { ron = true; requestAnimationFrame(rf); } else if (!v) ron = false; }).observe(rc);
    addEventListener('resize', function () { rs = fit(rc); });
  }

  /* cursor trail */
  var cc = $('#gl-cursor');
  if (cc && !reduce && matchMedia('(pointer:fine)').matches) {
    var cs = fit(cc), T = [], mx = 0, my = 0, moved = false;
    addEventListener('resize', function () { cs = fit(cc); });
    addEventListener('mousemove', function (e) { mx = e.clientX; my = e.clientY; moved = true; T.push({ x: mx + (Math.random() - .5) * 6, y: my + (Math.random() - .5) * 6, l: 1, r: 1 + Math.random() * 2.2, vx: (Math.random() - .5) * .6, vy: (Math.random() - .5) * .6 }); if (T.length > 90) T.shift(); }, { passive: true });
    (function loop() {
      cs.c.clearRect(0, 0, cs.w, cs.h);
      T = T.filter(function (p) { return p.l > 0; });
      T.forEach(function (p) {
        p.l -= .025; p.x += p.vx; p.y += p.vy;
        cs.c.beginPath(); cs.c.arc(p.x, p.y, p.r * p.l + .3, 0, 6.2832);
        cs.c.fillStyle = 'rgba(242,103,31,' + (p.l * .7) + ')'; cs.c.fill();
      });
      requestAnimationFrame(loop);
    })();
  }
})();