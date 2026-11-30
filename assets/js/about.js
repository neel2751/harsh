
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const onView = (el, fn, opts = { threshold: 0.3 }) => {
    if (!el) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { fn(el); io.disconnect(); }
    }, opts);
    io.observe(el);
  };
 
  document.querySelectorAll('.ab-type-text').forEach(typeEl => {
    let phrases = [
      ['EMPOWERING ', 'ABILITY.'],
      ['ENABLING ', 'DIGNITY.'],
      ['BUILDING ', 'INCLUSIVE FUTURES.']
    ];
    try { if (typeEl.dataset.phrases) phrases = JSON.parse(typeEl.dataset.phrases); } catch (e) {}
    const render = (a, b) => {
      typeEl.innerHTML = '';
      typeEl.append(document.createTextNode(a));
      if (b) {
        const s = document.createElement('span');
        s.className = 't-o';
        s.textContent = b;
        typeEl.append(s);
      }
    };
    if (reduce) { render(phrases[0][0], phrases[0][1]); return; }
    let p = 0, i = 0, deleting = false;
    const tick = () => {
      const [a, b] = phrases[p];
      const full = a + b;
      i += deleting ? -1 : 1;
      const shown = full.slice(0, i);
      render(shown.slice(0, a.length), shown.slice(a.length));
      let wait = deleting ? 40 : 85;
      if (!deleting && i === full.length) { deleting = true; wait = 1800; }
      else if (deleting && i === 0) { deleting = false; p = (p + 1) % phrases.length; wait = 350; }
      setTimeout(tick, wait);
    };
    setTimeout(tick, 600);
  });


  document.querySelectorAll('.ab-rule').forEach(el => onView(el, x => x.classList.add('in')));

 
  const dotLinks = [...document.querySelectorAll('.ab-dots a')];
  const sections = dotLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);
  if (sections.length) {
    const setActive = () => {
      const mid = window.innerHeight * 0.45;
      let idx = 0;
      sections.forEach((s, i) => { if (s.getBoundingClientRect().top <= mid) idx = i; });
      dotLinks.forEach((a, i) => a.classList.toggle('is-active', i === idx));
    };
    addEventListener('scroll', setActive, { passive: true });
    setActive();
    dotLinks.forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      document.querySelector(a.getAttribute('href'))
        .scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }));
  }

 
  document.querySelectorAll('.ab-count').forEach(el => {
    onView(el, () => {
      const to = +el.dataset.to;
      const pre = el.dataset.prefix || '', suf = el.dataset.suffix || '';
      const fmt = n => pre + n.toLocaleString('en-IN') + suf;
      if (reduce) { el.textContent = fmt(to); return; }
      const dur = 2000, t0 = performance.now();
      const step = now => {
        const k = Math.min(1, (now - t0) / dur);
        el.textContent = fmt(Math.round(to * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }, { threshold: 0.6 });
  });

 
  document.querySelectorAll('.ab-donut').forEach(donut => {
    const segs = [...donut.querySelectorAll('.ab-seg')];
    if (!segs.length) return;
    const r = +segs[0].getAttribute('r');
    const C = 2 * Math.PI * r;
    let offset = 0;
    segs.forEach(s => {
      const len = C * (+s.dataset.val / 100);
      if (s.dataset.color) s.style.stroke = s.dataset.color;
      s.style.strokeDasharray = `0 ${C}`;
      s.style.strokeDashoffset = -offset;
      s.dataset.len = len;
      offset += len;
    });
    onView(donut, () => {
      segs.forEach((s, i) => {
        s.style.transitionDelay = (i * 0.25) + 's';
        const gap = segs.length > 1 ? 1.5 : 0;
        s.style.strokeDasharray = `${Math.max(0, s.dataset.len - gap)} ${C}`;
      });
    }, { threshold: 0.4 });
  });

 
  document.querySelectorAll('.ab-testi').forEach(testi => {
    const slides = [...testi.querySelectorAll('.ab-slide')];
    if (slides.length < 2) return;
    const dotsBox = testi.querySelector('.ab-testi-dots');
    const bar = testi.querySelector('.ab-testi-progress b');
    const DURATION = +(testi.dataset.interval || 6000);
    let cur = slides.findIndex(s => s.classList.contains('is-active'));
    if (cur < 0) cur = 0;
    let start = performance.now(), paused = false, elapsed = 0;

    const dots = dotsBox ? slides.map((_, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Go to testimonial ' + (i + 1));
      b.addEventListener('click', () => go(i));
      dotsBox.appendChild(b);
      return b;
    }) : [];

    const go = (n) => {
      const prev = slides[cur];
      cur = (n + slides.length) % slides.length;
      if (prev !== slides[cur]) {
        prev.classList.remove('is-active');
        prev.classList.add('is-leaving');
        setTimeout(() => prev.classList.remove('is-leaving'), 600);
      }
      slides[cur].classList.add('is-active');
      dots.forEach((d, i) => d.setAttribute('aria-selected', i === cur));
      elapsed = 0; start = performance.now();
    };

    const loop = (now) => {
      if (!paused) {
        const k = Math.min(1, (elapsed + now - start) / DURATION);
        if (bar) bar.style.width = (k * 100) + '%';
        if (k >= 1) go(cur + 1);
      }
      requestAnimationFrame(loop);
    };

    testi.querySelector('.ab-prev')?.addEventListener('click', () => go(cur - 1));
    testi.querySelector('.ab-next')?.addEventListener('click', () => go(cur + 1));
    testi.addEventListener('mouseenter', () => { paused = true; elapsed += performance.now() - start; });
    testi.addEventListener('mouseleave', () => { paused = false; start = performance.now(); });

    go(cur);
    if (!reduce) requestAnimationFrame(loop);
  });

 
  document.querySelectorAll('.ab-ripple-canvas').forEach(rip => {
    const ctx = rip.getContext('2d');
    let W = 0, H = 0, running = false, last = 0;
    const rings = [], drops = [];

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = rip.offsetWidth; H = rip.offsetHeight;
      rip.width = W * dpr; rip.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    addEventListener('resize', size);

    const spawnDrop = (x, y) => drops.push({
      x: x ?? W * (0.42 + Math.random() * 0.16),
      y: -20,
      ty: y ?? H * (0.5 + Math.random() * 0.12),
      r: 10 + Math.random() * 10,
      vy: 0
    });
    const splash = (x, y, big) => {
      for (let i = 0; i < (big ? 4 : 3); i++) {
        rings.push({ x, y, r: 4, max: (big ? 0.55 : 0.4) * Math.max(W, H), delay: i * 18, w: 2.2 - i * 0.4 });
      }
    };

    rip.parentElement.addEventListener('pointerdown', e => {
      const r = rip.getBoundingClientRect();
      spawnDrop(e.clientX - r.left, e.clientY - r.top);
    });

    const drawWater = (t) => {
      const g = ctx.createRadialGradient(W / 2, H * 0.58, 10, W / 2, H * 0.58, Math.max(W, H) * 0.75);
      g.addColorStop(0, '#3A3A3A');
      g.addColorStop(0.35, '#202020');
      g.addColorStop(1, '#070707');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
      ctx.save();
      ctx.translate(W / 2, H * 0.58);
      ctx.scale(1, 0.38);
      for (let i = 1; i <= 9; i++) {
        const rr = i * Math.max(W, H) * 0.09 + Math.sin(t / 900 + i) * 6;
        ctx.beginPath();
        ctx.arc(0, 0, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${0.05 - i * 0.004})`;
        ctx.lineWidth = 10;
        ctx.stroke();
      }
      ctx.restore();
    };

    const drawDrop = (d) => {
      const g = ctx.createRadialGradient(d.x - d.r * 0.35, d.y - d.r * 0.4, d.r * 0.1, d.x, d.y, d.r);
      g.addColorStop(0, '#FFD3A8');
      g.addColorStop(0.25, '#FF7A1F');
      g.addColorStop(0.7, '#C2400A');
      g.addColorStop(1, '#5A1A02');
      ctx.beginPath();
      ctx.ellipse(d.x, d.y, d.r * 0.9, d.r, 0, 0, Math.PI * 2);
      ctx.fillStyle = g;
      ctx.shadowColor = 'rgba(232,101,26,.6)';
      ctx.shadowBlur = 18;
      ctx.fill();
      ctx.shadowBlur = 0;
    };

    const frame = (t) => {
      if (!running) return;
      const dt = Math.min(32, t - (last || t)); last = t;
      drawWater(t);
      for (let i = rings.length - 1; i >= 0; i--) {
        const r = rings[i];
        if (r.delay > 0) { r.delay -= dt / 16; continue; }
        r.r += 1.6 * (dt / 16);
        const k = 1 - r.r / r.max;
        if (k <= 0) { rings.splice(i, 1); continue; }
        ctx.beginPath();
        ctx.ellipse(r.x, r.y, r.r, r.r * 0.38, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(232,101,26,${0.55 * k})`;
        ctx.lineWidth = Math.max(0.6, r.w);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(r.x, r.y + 3, r.r * 0.98, r.r * 0.37, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,255,255,${0.12 * k})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }
      for (let i = drops.length - 1; i >= 0; i--) {
        const d = drops[i];
        d.vy += 0.35 * (dt / 16);
        d.y += d.vy * (dt / 16);
        if (d.y >= d.ty) { splash(d.x, d.ty, d.r > 15); drops.splice(i, 1); continue; }
        drawDrop(d);
      }
      drawDrop({ x: W / 2 + 6, y: H * 0.68 + Math.sin(t / 700) * 6, r: 16 });
      requestAnimationFrame(frame);
    };

    let dropTimer = null;
    if (reduce) {
      drawWater(0);
      drawDrop({ x: W / 2, y: H * 0.3, r: 22 });
    } else {
      new IntersectionObserver(([e]) => {
        const was = running;
        running = e.isIntersecting;
        if (running && !was) {
          last = 0;
          if (!dropTimer) { spawnDrop(); dropTimer = setInterval(spawnDrop, 2600); }
          requestAnimationFrame(frame);
        }
        if (!running) { clearInterval(dropTimer); dropTimer = null; }
      }).observe(rip);
    }
  });
})();