(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('tm-js');

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var main = document.querySelector('.tm-main');
    if (!main) return;

   
    var items = main.querySelectorAll('[data-tm]');
    var counters = main.querySelectorAll('[data-count]');
    var fills = main.querySelectorAll('.tm-fill');

    function countUp(el) {
      var end = parseFloat(el.getAttribute('data-count'));
      var suf = el.getAttribute('data-suffix') || '';
      if (reduce) { el.textContent = end.toLocaleString('en-US') + suf; return; }
      var dur = 2000, t0 = null;
      function step(t) {
        if (t0 === null) t0 = t;
        var p = Math.min((t - t0) / dur, 1);
        var e = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(end * e).toLocaleString('en-US') + (p === 1 ? suf : suf);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }

    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          e.target.classList.add('tm-in');
          var c = e.target.querySelectorAll('[data-count]');
          c.forEach(countUp);
          io.unobserve(e.target);
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      items.forEach(function (i) { io.observe(i); });

      var io2 = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          var f = e.target;
          var idx = Array.prototype.indexOf.call(fills, f);
          setTimeout(function () { f.style.width = f.getAttribute('data-w') + '%'; }, idx * 100);
          io2.unobserve(f);
        });
      }, { threshold: 0.4 });
      fills.forEach(function (f) { io2.observe(f); });
    } else {
      items.forEach(function (i) { i.classList.add('tm-in'); });
      counters.forEach(countUp);
      fills.forEach(function (f) { f.style.width = f.getAttribute('data-w') + '%'; });
    }

   
    var dots = Array.prototype.slice.call(main.querySelectorAll('.side-nav-dot'));
    var secs = dots.map(function (d) { return document.getElementById(d.getAttribute('data-t')); });
    var ticking = false;
    function spy() {
      ticking = false;
      var line = window.innerHeight * 0.4;
      var cur = 0;
      secs.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) cur = i; });
      dots.forEach(function (d, i) { d.classList.toggle('active', i === cur); });
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(spy); }
    }, { passive: true });
    window.addEventListener('resize', spy);
    spy();
    dots.forEach(function (d, i) {
      d.addEventListener('click', function () {
        var s = secs[i];
        if (s) s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });

   
    var slides = Array.prototype.slice.call(main.querySelectorAll('.tm-slide'));
    var tdots = Array.prototype.slice.call(main.querySelectorAll('.tm-dot'));
    var cur = 0, timer = null;
    function go(n) {
      cur = (n + slides.length) % slides.length;
      slides.forEach(function (s, i) { s.classList.toggle('on', i === cur); });
      tdots.forEach(function (d, i) { d.classList.toggle('on', i === cur); });
    }
    function auto() {
      clearInterval(timer);
      if (!reduce) timer = setInterval(function () { go(cur + 1); }, 5000);
    }
    tdots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); auto(); }); });
    var arr = main.querySelectorAll('.tm-arr');
    if (arr[0]) arr[0].addEventListener('click', function () { go(cur - 1); auto(); });
    if (arr[1]) arr[1].addEventListener('click', function () { go(cur + 1); auto(); });
    auto();

   
    if (!reduce && window.matchMedia('(pointer: fine)').matches) {
      main.querySelectorAll('.tm-tilt').forEach(function (el) {
        el.addEventListener('mousemove', function (e) {
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width;
          var py = (e.clientY - r.top) / r.height;
          var rx = (0.5 - py) * 12;
          var ry = (px - 0.5) * 12;
          el.style.transform = 'perspective(800px) rotateX(' + rx.toFixed(3) + 'deg) rotateY(' + ry.toFixed(3) + 'deg) scale(1.02)';
        });
        el.addEventListener('mouseleave', function () { el.style.transform = ''; });
      });
    }

   
    var cfg = { hero: { n: 28, a: 0.18 }, soft: { n: 22, a: 0.2 }, dark: { n: 26, a: 0.55 } };
    var canvases = Array.prototype.slice.call(main.querySelectorAll('canvas[data-particles]'));
    var systems = canvases.map(function (cv) {
      var c = cfg[cv.getAttribute('data-particles')] || cfg.dark;
      var ctx = cv.getContext('2d');
      var s = { cv: cv, ctx: ctx, c: c, w: 0, h: 0, p: [], vis: false };
      function size() {
        var r = cv.getBoundingClientRect();
        var d = window.devicePixelRatio || 1;
        s.w = r.width; s.h = r.height;
        cv.width = Math.max(1, r.width * d); cv.height = Math.max(1, r.height * d);
        ctx.setTransform(d, 0, 0, d, 0, 0);
        if (!s.p.length) {
          for (var i = 0; i < c.n; i++) s.p.push({
            x: Math.random() * s.w, y: Math.random() * s.h,
            r: 1 + Math.random() * 2.2, vx: (Math.random() - 0.5) * 0.25, vy: (Math.random() - 0.5) * 0.25,
            a: (0.35 + Math.random() * 0.65) * c.a
          });
        }
      }
      size();
      window.addEventListener('resize', size);
      return s;
    });
    if ('IntersectionObserver' in window) {
      var io3 = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          systems.forEach(function (s) { if (s.cv === e.target) s.vis = e.isIntersecting; });
        });
      });
      canvases.forEach(function (cv) { io3.observe(cv); });
    } else {
      systems.forEach(function (s) { s.vis = true; });
    }
    function frame() {
      systems.forEach(function (s) {
        if (!s.vis) return;
        var ctx = s.ctx;
        ctx.clearRect(0, 0, s.w, s.h);
        s.p.forEach(function (p) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -4) p.x = s.w + 4; else if (p.x > s.w + 4) p.x = -4;
          if (p.y < -4) p.y = s.h + 4; else if (p.y > s.h + 4) p.y = -4;
          ctx.beginPath();
          ctx.fillStyle = 'rgba(242,101,34,' + p.a + ')';
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.fill();
        });
      });
      requestAnimationFrame(frame);
    }
    if (!reduce) requestAnimationFrame(frame);

   
    if (!reduce && window.matchMedia('(pointer: fine)').matches) {
      var cc = document.createElement('canvas');
      cc.className = 'tm-cursor-canvas';
      cc.setAttribute('aria-hidden', 'true');
      document.body.appendChild(cc);
      var cx = cc.getContext('2d');
      var trail = [];
      function rs() {
        var d = window.devicePixelRatio || 1;
        cc.width = window.innerWidth * d; cc.height = window.innerHeight * d;
        cx.setTransform(d, 0, 0, d, 0, 0);
      }
      rs();
      window.addEventListener('resize', rs);
      var lastT = 0;
      window.addEventListener('mousemove', function (e) {
        var n = performance.now();
        if (n - lastT < 30) return;
        lastT = n;
        trail.push({ x: e.clientX, y: e.clientY, life: 1 });
        if (trail.length > 24) trail.shift();
      }, { passive: true });
      (function draw() {
        cx.clearRect(0, 0, window.innerWidth, window.innerHeight);
        for (var i = trail.length - 1; i >= 0; i--) {
          var t = trail[i];
          t.life -= 0.03;
          if (t.life <= 0) { trail.splice(i, 1); continue; }
          cx.beginPath();
          cx.fillStyle = 'rgba(242,101,34,' + (t.life * 0.5) + ')';
          cx.arc(t.x, t.y, 2 + t.life * 4, 0, Math.PI * 2);
          cx.fill();
        }
        requestAnimationFrame(draw);
      })();
    }
  });
})();