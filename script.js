// script.js

document.addEventListener('DOMContentLoaded', () => {

  // =============================================
  // STICKY HEADER
  // slides in after scrolling past the hero
  // hides when scrolling down, shows scrolling up
  // =============================================
  const bar  = document.getElementById('stickyBar');
  const hero = document.getElementById('hero');
  let lastY  = 0;
  let raf    = null;

  window.addEventListener('scroll', () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      const y = window.scrollY;
      const heroH = hero ? hero.offsetHeight : window.innerHeight;

      if (y > heroH) {
        if (y < lastY) {
          bar.classList.add('show');
          bar.classList.remove('hide');
        } else {
          bar.classList.remove('show');
          bar.classList.add('hide');
        }
      } else {
        bar.classList.remove('show', 'hide');
      }

      lastY = y < 0 ? 0 : y;
      raf = null;
    });
  }, { passive: true });


  // =============================================
  // MOBILE DRAWER
  // =============================================
  const drawer  = document.getElementById('drawer');
  const overlay = document.getElementById('drawerOverlay');
  const close   = document.getElementById('drawerClose');
  const ham     = document.getElementById('ham');
  const heroHam = document.getElementById('heroHam');

  function open() {
    drawer.classList.add('open');
    overlay.classList.add('show');
    [ham, heroHam].forEach(b => b && b.classList.add('open'));
    document.body.style.overflow = 'hidden';
  }
  function shut() {
    drawer.classList.remove('open');
    overlay.classList.remove('show');
    [ham, heroHam].forEach(b => b && b.classList.remove('open'));
    document.body.style.overflow = '';
  }

  ham?.addEventListener('click', open);
  heroHam?.addEventListener('click', open);
  close?.addEventListener('click', shut);
  overlay?.addEventListener('click', shut);
  drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', shut));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') shut(); });


  // =============================================
  // CAROUSEL
  // =============================================
  const track   = document.getElementById('carouselTrack');
  const prevBtn = document.getElementById('cPrev');
  const nextBtn = document.getElementById('cNext');
  const dotsEl  = document.getElementById('cDots');

  if (track) {
    const slides = [...track.querySelectorAll('.card')];
    const total  = slides.length;
    let cur      = 0;

    // make dots
    slides.forEach((_, i) => {
      const d = document.createElement('button');
      d.className = 'c-dot' + (i === 0 ? ' active' : '');
      d.setAttribute('aria-label', `slide ${i + 1}`);
      d.addEventListener('click', () => go(i));
      dotsEl.appendChild(d);
    });

    const dots = [...dotsEl.querySelectorAll('.c-dot')];

    function perView() {
      if (window.innerWidth <= 600) return 1;
      if (window.innerWidth <= 900) return 2;
      return 3;
    }

    function go(n) {
      const max = total - perView();
      cur = Math.max(0, Math.min(n, max));

      const gap = 20;
      const w   = slides[0].offsetWidth + gap;

      if (window.innerWidth <= 600) {
        track.scrollTo({ left: cur * w, behavior: 'smooth' });
      } else {
        track.style.transition = 'transform 400ms cubic-bezier(0.4,0,0.2,1)';
        track.style.transform  = `translateX(-${cur * w}px)`;
      }

      dots.forEach((d, i) => d.classList.toggle('active', i === cur));
      prevBtn.disabled = cur <= 0;
      nextBtn.disabled = cur >= max;
    }

    prevBtn?.addEventListener('click', () => go(cur - 1));
    nextBtn?.addEventListener('click', () => go(cur + 1));

    // swipe
    let sx = 0;
    track.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
    track.addEventListener('touchend',   e => {
      const d = sx - e.changedTouches[0].clientX;
      if (Math.abs(d) > 40) d > 0 ? go(cur + 1) : go(cur - 1);
    }, { passive: true });

    // resize
    let rt;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => {
        track.style.transition = 'none';
        go(cur);
        setTimeout(() => { track.style.transition = ''; }, 50);
      }, 150);
    });

    go(0);
  }


  // =============================================
  // CAROUSEL ZOOM — mouse tracking
  // =============================================
  document.querySelectorAll('.card').forEach(card => {
    const wrap    = card.querySelector('.card-img-wrap');
    const zoomImg = card.querySelector('.card-zoom img');
    if (!wrap || !zoomImg) return;

    wrap.addEventListener('mousemove', e => {
      const r  = wrap.getBoundingClientRect();
      const nx = (e.clientX - r.left)  / r.width;
      const ny = (e.clientY - r.top)   / r.height;
      // zoom image is 150% — max shift 25%
      const tx = -(nx * 25);
      const ty = -(ny * 25);
      zoomImg.style.transform = `translate(${tx}%, ${ty}%)`;
    });

    wrap.addEventListener('mouseleave', () => {
      zoomImg.style.transform = 'translate(0,0)';
    });
  });


  // =============================================
  // COUNTER ANIMATION
  // =============================================
  const counts = document.querySelectorAll('.count[data-to]');

  function animCount(el) {
    const to  = parseInt(el.dataset.to, 10);
    const dur = 1600;
    const t0  = performance.now();
    function tick(now) {
      const p = Math.min((now - t0) / dur, 1);
      const e = 1 - Math.pow(1 - p, 3); // ease out cubic
      el.textContent = Math.round(e * to).toLocaleString();
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { animCount(e.target); obs.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    counts.forEach(c => obs.observe(c));
  } else {
    counts.forEach(c => { c.textContent = parseInt(c.dataset.to).toLocaleString(); });
  }


  // =============================================
  // SCROLL REVEAL
  // =============================================
  const revEls = document.querySelectorAll([
    '.stat-item', '.card', '.about-img', '.about-text',
    '.section-head', '.faq-item', '.catalogue-cta', '.about-points li'
  ].join(', '));

  revEls.forEach((el, i) => {
    el.classList.add('reveal');
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
  });

  if ('IntersectionObserver' in window) {
    const ro = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); ro.unobserve(e.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });
    revEls.forEach(el => ro.observe(el));
  } else {
    revEls.forEach(el => el.classList.add('in'));
  }


  // =============================================
  // FAQ ACCORDION
  // =============================================
  document.querySelectorAll('.faq-q').forEach(btn => {
    btn.addEventListener('click', () => {
      const item   = btn.closest('.faq-item');
      const isOpen = item.classList.contains('open');

      // close all
      document.querySelectorAll('.faq-item').forEach(i => {
        i.classList.remove('open');
        i.querySelector('.faq-q').setAttribute('aria-expanded', 'false');
        // swap chevron path to point down
        const path = i.querySelector('.faq-icon path');
        if (path) path.setAttribute('d', 'M6 9L12 15L18 9');
      });

      // open clicked if it was closed
      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        const path = item.querySelector('.faq-icon path');
        if (path) path.setAttribute('d', 'M18 15L12 9L6 15');
      }
    });
  });


  // =============================================
  // CATALOGUE EMAIL FORM
  // =============================================
  const catBtn     = document.getElementById('catBtn');
  const catEmail   = document.getElementById('catEmail');
  const catSuccess = document.getElementById('catSuccess');

  catBtn?.addEventListener('click', () => {
    const val = catEmail?.value.trim();
    if (!val || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      catEmail.style.borderColor = '#d32f2f';
      catEmail.focus();
      return;
    }
    catEmail.style.borderColor = '';
    catBtn.disabled = true;
    catBtn.textContent = 'Sending…';

    setTimeout(() => {
      catEmail.value = '';
      catBtn.disabled = false;
      catBtn.textContent = 'Request Catalogue';
      catSuccess.textContent = '✓ Catalogue sent! Check your inbox.';
      setTimeout(() => { catSuccess.textContent = ''; }, 5000);
    }, 1000);
  });

  catEmail?.addEventListener('input', () => {
    catEmail.style.borderColor = '';
  });

});
