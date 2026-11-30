(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PAYMENT_URL = '';
  const MONTHLY_PAYMENT_URL = '';

  const words = [...document.querySelectorAll('.dn-rotate span')];
  if (words.length > 1 && !reduce) {
    let i = 0;
    setInterval(() => {
      const cur = words[i];
      cur.classList.remove('is-active');
      cur.classList.add('is-out');
      setTimeout(() => cur.classList.remove('is-out'), 650);
      i = (i + 1) % words.length;
      words[i].classList.add('is-active');
    }, 3000);
  }

  const track = document.querySelector('.dn-marquee-track');
  if (track) {
    [...track.children].forEach(el => {
      const c = el.cloneNode(true);
      c.setAttribute('aria-hidden', 'true');
      track.appendChild(c);
    });
  }

  const form = document.querySelector('.dn-form');
  if (form) {
    const toggle = form.querySelector('.dn-toggle');
    const freqBtns = [...toggle.querySelectorAll('button')];
    const amtBtns = [...form.querySelectorAll('.dn-amounts button')];
    const custom = form.querySelector('.dn-custom input');
    const label = form.querySelector('.dn-submit-text');
    const impact = form.querySelector('.dn-impact-line');
    let freq = 'once';
    let amount = 0;

    const inr = n => '₹' + Number(n).toLocaleString('en-IN');
    const impactText = n => {
      if (!n || n < 100) return '';
      if (n >= 10000) return 'Can help fund an assistive device or a small business start-up.';
      if (n >= 5000) return 'Can support skill training for one person for a month.';
      if (n >= 1000) return 'Can provide learning materials for a child for a term.';
      return 'Every rupee counts — thank you!';
    };
    const update = () => {
      label.textContent = amount ? `Donate ${inr(amount)}${freq === 'monthly' ? ' / month' : ''}` : 'Donate Now';
      impact.textContent = impactText(amount);
    };

    freqBtns.forEach(b => b.addEventListener('click', () => {
      freq = b.dataset.freq;
      freqBtns.forEach(x => x.setAttribute('aria-checked', x === b));
      toggle.classList.toggle('is-monthly', freq === 'monthly');
      update();
    }));
    amtBtns.forEach(b => b.addEventListener('click', () => {
      amount = +b.dataset.amt;
      custom.value = '';
      amtBtns.forEach(x => x.setAttribute('aria-checked', x === b));
      update();
    }));
    custom.addEventListener('input', () => {
      amount = Math.max(0, Math.floor(+custom.value || 0));
      amtBtns.forEach(x => x.setAttribute('aria-checked', 'false'));
      update();
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (amount && amount < 100) {
        custom.focus();
        impact.style.color = '#F87171';
        impact.textContent = 'Please choose or enter an amount of ₹100 or more.';
        setTimeout(() => { impact.style.color = ''; update(); }, 2500);
        return;
      }
      const url = (freq === 'monthly' && MONTHLY_PAYMENT_URL) ? MONTHLY_PAYMENT_URL : PAYMENT_URL;
      if (url) {
        window.open(url, '_blank', 'noopener');
      } else {
        window.location.href = 'contact.html';
      }
    });
    update();
  }

  const sticky = document.querySelector('.dn-sticky');
  const topBtn = document.querySelector('.dn-top');
  const hero = document.querySelector('.dn-hero');
  const onScroll = () => {
    const past = hero ? hero.getBoundingClientRect().bottom < 0 : scrollY > 600;
    sticky?.classList.toggle('is-on', past);
    sticky?.setAttribute('aria-hidden', !past);
    sticky?.querySelector('a')?.setAttribute('tabindex', past ? '0' : '-1');
    topBtn?.classList.toggle('is-on', scrollY > 600);
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
  topBtn?.addEventListener('click', e => {
    e.preventDefault();
    scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  });

  const modal = document.querySelector('.dn-modal');
  const openBtn = document.querySelector('[data-video-open]');
  if (modal && openBtn) {
    const vid = modal.querySelector('video');
    const closeBtn = modal.querySelector('.dn-modal-close');
    let lastFocus = null;
    const open = () => {
      lastFocus = document.activeElement;
      modal.hidden = false;
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
      vid.play().catch(() => {});
    };
    const close = () => {
      vid.pause();
      modal.hidden = true;
      document.body.style.overflow = '';
      lastFocus?.focus();
    };
    openBtn.addEventListener('click', open);
    closeBtn.addEventListener('click', close);
    modal.addEventListener('click', e => { if (e.target === modal) close(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) close(); });
  }
})();