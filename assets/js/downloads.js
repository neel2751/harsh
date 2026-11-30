(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('dl-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.05 });
  $$('.dl-reveal').forEach(el => observer.observe(el));
  setTimeout(() => {
    $$('.dl-reveal:not(.dl-visible)').forEach(el => el.classList.add('dl-visible'));
  }, 2500);

  addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;
    const bg = document.getElementById('dl-parallax-bg');
    const innerImg = document.getElementById('dl-inner-parallax');
    if (bg) bg.style.transform = `translateY(${scrollY * 0.3}px)`;
    if (innerImg) innerImg.style.transform = `translateY(${scrollY * 0.1}px) scale(1.2)`;
  });

  const typewriterText = 'EMPOWERING ABILITY...';
  const typewriterElement = document.getElementById('dl-typewriter');
  let tIndex = 0;
  function typeWriter() {
    if (!typewriterElement) return;
    if (tIndex < typewriterText.length) {
      typewriterElement.innerHTML += typewriterText.charAt(tIndex);
      tIndex++;
      setTimeout(typeWriter, 100);
    } else {
      setTimeout(() => {
        typewriterElement.innerHTML = '';
        tIndex = 0;
        typeWriter();
      }, 2000);
    }
  }
  typeWriter();

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.dl-counter-value', entry.target).forEach(counter => {
          const target = +counter.getAttribute('data-target');
          const increment = target / 100;
          let current = 0;
          const updateCounter = () => {
            current += increment;
            if (current < target) {
              counter.innerText = Math.ceil(current).toLocaleString();
              requestAnimationFrame(updateCounter);
            } else {
              counter.innerText = target.toLocaleString();
            }
          };
          updateCounter();
        });
        counterObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  const statsSection = document.getElementById('dl-stats-section');
  if (statsSection) counterObserver.observe(statsSection);

  const chartObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.dl-bar-fill', entry.target).forEach(bar => bar.classList.add('dl-animated'));
        $$('.dl-donut-segment', entry.target).forEach(seg => seg.classList.add('dl-animated'));
        chartObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.3 });
  const chartsContainer = $('.dl-charts-container');
  if (chartsContainer) chartObserver.observe(chartsContainer);

  $$('.dl-tilt-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = (y - centerY) / 20;
      const rotateY = (centerX - x) / 20;
      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.03)`;
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
      card.style.transition = 'transform 0.5s ease';
    });
    card.addEventListener('mouseenter', () => {
      card.style.transition = 'none';
    });
  });

  const track = document.getElementById('dl-carouselTrack');
  const dots = $$('.dl-carousel-dot');
  let currentSlide = 0;
  const totalSlides = 3;
  function goToSlide(index) {
    if (track) track.style.transform = `translateX(-${index * 100}%)`;
    dots.forEach(dot => dot.classList.remove('dl-active'));
    if (dots[index]) dots[index].classList.add('dl-active');
    currentSlide = index;
  }
  dots.forEach(dot => {
    dot.addEventListener('click', () => goToSlide(parseInt(dot.getAttribute('data-index'), 10)));
  });
  setInterval(() => {
    goToSlide((currentSlide + 1) % totalSlides);
  }, 5000);

  const canvas = document.getElementById('dl-particle-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    let particlesArray = [];
    class Particle {
      constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = Math.random() * 1 - 0.5;
        this.speedY = Math.random() * -1 - 0.2;
        this.opacity = Math.random() * 0.5 + 0.1;
      }
      update() {
        this.x += this.speedX;
        this.y += this.speedY;
        if (this.y < 0 || this.x < 0 || this.x > canvas.width) {
          this.x = Math.random() * canvas.width;
          this.y = canvas.height + 10;
          this.opacity = Math.random() * 0.5 + 0.1;
        }
      }
      draw() {
        ctx.fillStyle = `rgba(255, 107, 0, ${this.opacity})`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const initParticles = () => {
      particlesArray = [];
      for (let i = 0; i < 60; i++) particlesArray.push(new Particle());
    };
    const animateParticles = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = 0; i < particlesArray.length; i++) {
        particlesArray[i].update();
        particlesArray[i].draw();
      }
      requestAnimationFrame(animateParticles);
    };
    initParticles();
    animateParticles();
    addEventListener('resize', () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      initParticles();
    });
  }

  const trailContainer = document.getElementById('dl-cursor-trail-container');
  if (trailContainer) {
    const trailDots = [];
    const maxDots = 30;
    for (let i = 0; i < maxDots; i++) {
      const dot = document.createElement('div');
      dot.classList.add('dl-cursor-trail');
      trailContainer.appendChild(dot);
      trailDots.push({ el: dot, x: 0, y: 0 });
    }
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', e => {
      mouseX = e.clientX;
      mouseY = e.clientY;
    });
    const animateTrail = () => {
      let x = mouseX, y = mouseY;
      trailDots.forEach((dot, index) => {
        dot.x += (x - dot.x) * 0.15;
        dot.y += (y - dot.y) * 0.15;
        dot.el.style.left = dot.x - 8 + 'px';
        dot.el.style.top = dot.y - 8 + 'px';
        dot.el.classList.add('active');
        const scale = (maxDots - index) / maxDots;
        dot.el.style.transform = `scale(${scale})`;
        dot.el.style.opacity = scale * 0.8;
        x = dot.x;
        y = dot.y;
      });
      requestAnimationFrame(animateTrail);
    };
    animateTrail();
  }

  const modal = document.getElementById('dl-previewModal');
  const openModal = () => {
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
  };
  const closeModal = () => {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
  };
  if (modal) {
    $$('[data-preview]').forEach(btn => btn.addEventListener('click', openModal));
    $('.dl-modal-close', modal).addEventListener('click', closeModal);
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    addEventListener('keydown', e => { if (e.key === 'Escape' && modal.style.display === 'flex') closeModal(); });
  }

  $$('.dl-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      $$('.dl-filter-btn').forEach(b => b.classList.remove('dl-active'));
      btn.classList.add('dl-active');
    });
  });
})();