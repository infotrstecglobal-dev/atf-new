/* ============================================================
   ART-TECH FUZION — Global JS
   ============================================================ */

(function () {
  'use strict';

  /* ---------- Navbar scroll state ---------- */
  const navbar = document.querySelector('.navbar');
  const onScroll = () => {
    if (!navbar) return;
    navbar.classList.toggle('scrolled', window.scrollY > 30);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  const burger = document.querySelector('.nav-burger');
  const mobileMenu = document.querySelector('.mobile-menu');
  const body = document.body;

  function closeMenu() {
    if (!burger) return;
    burger.classList.remove('open');
    if (mobileMenu) mobileMenu.classList.remove('open');
    body.classList.remove('menu-open');
  }

  if (burger && mobileMenu) {
    burger.addEventListener('click', () => {
      const isOpen = mobileMenu.classList.toggle('open');
      burger.classList.toggle('open', isOpen);
      body.classList.toggle('menu-open', isOpen);
    });
    mobileMenu.querySelectorAll('a').forEach((a) =>
      a.addEventListener('click', closeMenu)
    );
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---------- Reveal on scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && revealEls.length) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => io.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('visible'));
  }

  /* ---------- Marquee: duplicate track for seamless loop ---------- */
  const marquee = document.querySelector('.marquee');
  if (marquee && !marquee.dataset.duplicated) {
    marquee.innerHTML += marquee.innerHTML;
    marquee.dataset.duplicated = '1';
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach((item) => {
    const q = item.querySelector('.faq-q');
    const answer = item.querySelector('.faq-answer');
    if (!q || !answer) return;

    q.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      document.querySelectorAll('.faq-item.open').forEach((other) => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-answer').style.maxHeight = '0px';
        }
      });

      item.classList.toggle('open', !isOpen);
      answer.style.maxHeight = isOpen ? '0px' : answer.scrollHeight + 'px';
    });
  });

  /* ---------- Contact form ---------- */
  const contactForm = document.querySelector('[data-contact-form]');
  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const status = contactForm.querySelector('.form-status');
      const name = contactForm.querySelector('#name')?.value.trim();
      const email = contactForm.querySelector('#email')?.value.trim();
      const message = contactForm.querySelector('#message')?.value.trim();

      if (!name || !email || !message) {
        if (status) {
          status.classList.add('error');
          status.textContent = 'Please fill in all required fields.';
        }
        return;
      }

      const btn = contactForm.querySelector('button[type="submit"]');
      if (btn) {
        btn.disabled = true;
        btn.textContent = 'Sending...';
      }

      setTimeout(() => {
        if (status) {
          status.classList.remove('error');
          status.classList.add('success');
          status.textContent =
            'Thank you, ' + name + '! Your message has been received. We will get back to you within 24 hours.';
        }
        if (btn) {
          btn.disabled = false;
          btn.textContent = 'Send Message';
        }
        contactForm.reset();
        status.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 900);
    });
  }

  /* ---------- Scroll progress bar ---------- */
  const progressBar = document.querySelector('.scroll-progress');
  if (progressBar) {
    const updateProgress = () => {
      const scrollTop = window.scrollY;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
      progressBar.style.width = pct + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  /* ---------- Back to top ---------- */
  const backTop = document.querySelector('.back-top');
  if (backTop) {
    const toggleBackTop = () => {
      backTop.classList.toggle('show', window.scrollY > 500);
    };
    window.addEventListener('scroll', toggleBackTop, { passive: true });
    toggleBackTop();
    backTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* ---------- Cursor glow follower ---------- */
  const glow = document.querySelector('.cursor-glow');
  const glowDot = document.querySelector('.cursor-glow-dot');
  if (glow && window.matchMedia('(pointer: fine)').matches) {
    let tx = -100, ty = -100, dotTx = -100, dotTy = -100;
    let gx = tx, gy = ty, dx = dotTx, dy = dotTy;
    let rafId = null;

    const loop = () => {
      gx += (tx - gx) * 0.16;
      gy += (ty - gy) * 0.16;
      dx += (dotTx - dx) * 0.5;
      dy += (dotTy - dy) * 0.5;
      glow.style.transform = 'translate(' + gx + 'px, ' + gy + 'px) translate(-50%, -50%)';
      if (glowDot) {
        glowDot.style.transform = 'translate(' + dx + 'px, ' + dy + 'px) translate(-50%, -50%)';
      }
      rafId = requestAnimationFrame(loop);
    };

    document.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      dotTx = e.clientX;
      dotTy = e.clientY;
      if (rafId === null) loop();
    });

    document.querySelectorAll('a, button, .glass-card, input, textarea, select').forEach((el) => {
      el.addEventListener('pointerenter', () => glow.classList.add('hovering'));
      el.addEventListener('pointerleave', () => glow.classList.remove('hovering'));
    });

    document.addEventListener('pointerleave', () => {
      glow.style.opacity = '0';
      if (glowDot) glowDot.style.opacity = '0';
    });
    document.addEventListener('pointerenter', () => {
      glow.style.opacity = '1';
      if (glowDot) glowDot.style.opacity = '1';
    });
  }

  /* ---------- 3D card tilt ---------- */
  const tiltCards = document.querySelectorAll('.tilt-card');
  if (tiltCards.length && window.matchMedia('(pointer: fine)').matches) {
    tiltCards.forEach((card) => {
      let raf = null;
      card.addEventListener('pointermove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 8;
        const ry = (px - 0.5) * 8;
        if (raf) cancelAnimationFrame(raf);
        raf = requestAnimationFrame(() => {
          card.style.transform = 'perspective(900px) rotateX(' + rx + 'deg) rotateY(' + ry + 'deg) translateY(-8px)';
        });
      });
      card.addEventListener('pointerleave', () => {
        if (raf) cancelAnimationFrame(raf);
        card.style.transform = '';
      });
    });
  }

  /* ---------- Count-up stats ---------- */
  const counters = document.querySelectorAll('[data-count]');
  if (counters.length) {
    const animateCount = (el) => {
      const target = parseFloat(el.dataset.count);
      const suffix = el.dataset.suffix || '';
      const duration = 1600;
      const start = performance.now();
      const step = (now) => {
        const p = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        const value = Math.round(target * eased);
        el.textContent = p >= 1 ? value + suffix : String(value);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    };

    if ('IntersectionObserver' in window) {
      const cio = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              animateCount(entry.target);
              cio.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.5 }
      );
      counters.forEach((el) => cio.observe(el));
    } else {
      counters.forEach(animateCount);
    }
  }

  /* ---------- Current year ---------- */
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = new Date().getFullYear();
  });
})();
