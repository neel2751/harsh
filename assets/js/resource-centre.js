(function () {
  'use strict';

  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  root.classList.add('rc-js');

  function ready(fn) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fn);
    else fn();
  }

  ready(function () {
    var main = document.querySelector('.rc-main');
    if (!main) return;

   
    var targets = main.querySelectorAll('[data-rc], .rc-diagram, .rc-art-box, .rc-draw');
    if ('IntersectionObserver' in window && !reduce) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('rc-in');
            io.unobserve(e.target);
          }
        });
      }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
      targets.forEach(function (t) { io.observe(t); });
    } else {
      targets.forEach(function (t) { t.classList.add('rc-in'); });
    }

   
    var sideLinks = Array.prototype.slice.call(main.querySelectorAll('.rc-side a'));
    var sections = sideLinks.map(function (a) {
      return document.getElementById(a.getAttribute('href').slice(1));
    });
    var topBtn = document.getElementById('rc-top');
    var ticking = false;

    function update() {
      ticking = false;
      var y = window.scrollY || window.pageYOffset;
      var line = window.innerHeight * 0.4;
      var current = 0;
      sections.forEach(function (s, i) {
        if (s && s.getBoundingClientRect().top <= line) current = i;
      });
      sideLinks.forEach(function (a, i) {
        var dot = a.querySelector('.rc-side-dot');
        if (dot) dot.classList.toggle('active', i === current);
        a.classList.toggle('is-active', i === current);
        if (i === current) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
      if (topBtn) topBtn.classList.toggle('rc-show', y > 600);
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();

    if (topBtn) {
      topBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
      });
    }

    sideLinks.forEach(function (a) {
      a.addEventListener('click', function (e) {
        var s = document.getElementById(a.getAttribute('href').slice(1));
        if (!s) return;
        e.preventDefault();
        s.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
      });
    });

   
    var items = Array.prototype.slice.call(main.querySelectorAll('.rc-faq-item'));

    function setOpen(item, open) {
      var btn = item.querySelector('.rc-faq-btn');
      var panel = item.querySelector('.rc-faq-panel');
      var body = panel.firstElementChild;
      item.setAttribute('data-state', open ? 'open' : 'closed');
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) {
        panel.style.height = body.offsetHeight + 'px';
        var done = function (ev) {
          if (ev.propertyName !== 'height') return;
          if (item.getAttribute('data-state') === 'open') panel.style.height = 'auto';
          panel.removeEventListener('transitionend', done);
        };
        panel.addEventListener('transitionend', done);
        if (reduce) panel.style.height = 'auto';
      } else {
        panel.style.height = panel.offsetHeight + 'px';
        void panel.offsetHeight;
        panel.style.height = '0px';
      }
    }

    items.forEach(function (item) {
      var btn = item.querySelector('.rc-faq-btn');
      btn.addEventListener('click', function () {
        var isOpen = item.getAttribute('data-state') === 'open';
        items.forEach(function (o) {
          if (o !== item && o.getAttribute('data-state') === 'open') setOpen(o, false);
        });
        setOpen(item, !isOpen);
      });
    });

   
    if (!reduce && window.matchMedia('(pointer: fine)').matches) {
      var last = 0;
      window.addEventListener('mousemove', function (e) {
        var now = performance.now();
        if (now - last < 40) return;
        last = now;
        var p = document.createElement('span');
        p.className = 'rc-cursor-particle';
        p.style.left = (e.clientX - 4) + 'px';
        p.style.top = (e.clientY - 4) + 'px';
        document.body.appendChild(p);
        setTimeout(function () { if (p.parentNode) p.parentNode.removeChild(p); }, 700);
      }, { passive: true });
    }
  });
})();