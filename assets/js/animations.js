
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SVG = (inner, stroke) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="' + stroke + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + inner + '</svg>';
  const NETWORK = '<circle cx="12" cy="5" r="2.2"/><circle cx="5" cy="18" r="2.2"/><circle cx="19" cy="18" r="2.2"/><path d="M12 7.2v4.3M12 11.5l-5.6 4.6M12 11.5l5.6 4.6"/>';
  const ACCESS = '<circle cx="16" cy="4" r="1"/><path d="m18 19 1-7-6 1M5 8l3-3 5.5 3-2.36 3.5M4.24 14.5a5 5 0 0 0 6.88 6M13.76 17.5a5 5 0 0 0-6.88-6"/>';
  document.querySelectorAll('.brand-mark').forEach(el => { el.innerHTML = SVG(NETWORK, '#fff'); });
  document.querySelectorAll('.a11y-btn').forEach(el => { el.innerHTML = SVG(ACCESS, 'currentColor'); });

 
  document.querySelectorAll('[data-stagger]').forEach(parent => {
    const step = parseFloat(parent.dataset.stagger) || 0.12;
    parent.querySelectorAll(':scope > [data-anim]').forEach((el, i) => {
      el.style.setProperty('--delay', (i * step) + 's');
    });
  });

 
  const animEls = document.querySelectorAll('[data-anim]');
  if (reduce) {
    animEls.forEach(el => el.classList.add('in'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add('in');
        // after it lands, remove delay so hover feels instant
        el.addEventListener('transitionend', () => el.style.setProperty('--delay', '0s'), { once: true });
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -10% 0px' });
    animEls.forEach(el => io.observe(el));
  }

 
  if (!reduce) {
    document.querySelectorAll('[data-tilt]').forEach(card => {
      const max = parseFloat(card.dataset.tilt) || 8;
      card.addEventListener('pointermove', e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        card.style.transition = 'transform .15s ease-out';
        card.style.transform = `perspective(900px) rotateX(${-y * max}deg) rotateY(${x * max}deg) translateY(-6px)`;
      });
      card.addEventListener('pointerleave', () => {
        card.style.transition = 'transform .5s ease';
        card.style.transform = '';
      });
    });
  }

  if (reduce) return; // nothing below runs for reduced-motion users

 
  const ORBS = [
    { w: 256, top: '10%', left: '5%',  op: .07, dur: 20 },
    { w: 192, top: '60%', left: '15%', op: .05, dur: 25 },
    { w: 224, top: '15%', left: '70%', op: .10, dur: 18 },
    { w: 160, top: '70%', left: '80%', op: .06, dur: 22 }
  ];
  document.querySelectorAll('[data-orbs]').forEach(host => {
    ORBS.forEach(o => {
      const d = document.createElement('span');
      d.className = 'fx-orb';
      Object.assign(d.style, {
        width: o.w + 'px', height: o.w + 'px', top: o.top, left: o.left,
        opacity: o.op, animationDuration: o.dur + 's'
      });
      host.prepend(d);
    });
  });

 
  document.querySelectorAll('[data-pulse]').forEach((el, i) => {
    const ring = document.createElement('span');
    ring.className = 'fx-ring';
    ring.style.animationDelay = (i * 0.6) + 's';
    el.appendChild(ring);
  });

 
  document.querySelectorAll('[data-particles]').forEach(sec => {
    const cv = document.createElement('canvas');
    cv.className = 'fx-particles';
    sec.prepend(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, running = false;
    const count = parseInt(sec.dataset.particles) || 40;

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = sec.offsetWidth; H = sec.offsetHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    addEventListener('resize', size);

    const dots = Array.from({ length: count }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: 1 + Math.random() * 2.5,
      a: .15 + Math.random() * .25,
      vx: (Math.random() - .5) * .2,
      vy: -(.1 + Math.random() * .3),
      p: Math.random() * Math.PI * 2
    }));

    const tick = () => {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      for (const d of dots) {
        d.p += .02;
        d.x += d.vx + Math.sin(d.p) * .15;
        d.y += d.vy;
        if (d.y < -10) { d.y = H + 10; d.x = Math.random() * W; }
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(232,101,26,${d.a * (.7 + .3 * Math.sin(d.p))})`;
        ctx.fill();
      }
      requestAnimationFrame(tick);
    };

    // only animate while the section is on screen
    new IntersectionObserver(([e]) => {
      const was = running;
      running = e.isIntersecting;
      if (running && !was) requestAnimationFrame(tick);
    }).observe(sec);
  });

 
  if (!matchMedia('(pointer: coarse)').matches) {
    const cv = document.createElement('canvas');
    cv.className = 'fx-cursor';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    let W = 0, H = 0, lx = null, ly = null, running = false;
    const P = [];

    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      W = innerWidth; H = innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    addEventListener('resize', size);

    const spawn = (x, y) => {
      if (P.length > 260) P.shift();
      const ang = Math.random() * Math.PI * 2;
      const sp = .2 + Math.random() * 1.1;
      P.push({
        x, y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp - .25,      // slight upward drift
        r: 2 + Math.random() * 4,
        life: 0,
        max: 70 + Math.random() * 70,      // ~1.2–2.3s
        hue: Math.random() * 30            // red → orange → amber
      });
    };

    const tick = () => {
      ctx.clearRect(0, 0, W, H);
      for (let i = P.length - 1; i >= 0; i--) {
        const p = P[i];
        if (++p.life > p.max) { P.splice(i, 1); continue; }
        const k = 1 - p.life / p.max;
        p.x += p.vx; p.y += p.vy;
        p.vx *= .97; p.vy *= .97;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(.4, p.r * k), 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue},100%,50%,${k * .85})`;
        ctx.fill();
      }
      if (P.length) requestAnimationFrame(tick);
      else running = false;
    };

    addEventListener('pointermove', e => {
      const x = e.clientX, y = e.clientY;
      const dist = lx === null ? 0 : Math.hypot(x - lx, y - ly);
      const n = Math.min(4, 1 + Math.floor(dist / 12));
      for (let i = 0; i < n; i++) {
        const t = i / n;
        spawn(lx === null ? x : lx + (x - lx) * t, ly === null ? y : ly + (y - ly) * t);
      }
      lx = x; ly = y;
      if (!running) { running = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }
})();