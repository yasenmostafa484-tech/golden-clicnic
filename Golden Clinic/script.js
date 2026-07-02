/* =========================================================
   Golden Clinic – Dr. Karim Abu El Ezz
   Frontend interactions
   ========================================================= */

(function () {
  'use strict';

  /* ---------- Preloader ---------- */
  window.addEventListener('load', function () {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      setTimeout(() => preloader.classList.add('hidden'), 400);
    }
  });

  /* ---------- Year ---------- */
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Sticky Header ---------- */
  const header = document.getElementById('header');
  const onScroll = () => {
    if (window.scrollY > 30) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile Menu ---------- */
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  if (menuToggle && nav) {
    menuToggle.addEventListener('click', () => {
      menuToggle.classList.toggle('active');
      nav.classList.toggle('open');
    });
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        menuToggle.classList.remove('active');
        nav.classList.remove('open');
      });
    });
  }

  /* ---------- Smooth scroll with header offset ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const id = link.getAttribute('href');
      if (id.length > 1) {
        const target = document.querySelector(id);
        if (target) {
          e.preventDefault();
          const headerH = header ? header.offsetHeight : 0;
          const top = target.getBoundingClientRect().top + window.scrollY - headerH - 10;
          window.scrollTo({ top, behavior: 'smooth' });
        }
      }
    });
  });

  /* ---------- Active nav link on scroll ---------- */
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav a[href^="#"]');
  const setActiveLink = () => {
    let current = '';
    const headerH = header ? header.offsetHeight : 0;
    sections.forEach(section => {
      const sectionTop = section.offsetTop - headerH - 100;
      if (window.scrollY >= sectionTop) current = section.id;
    });
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + current);
    });
  };
  window.addEventListener('scroll', setActiveLink, { passive: true });

  /* ---------- Reveal on Scroll ---------- */
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -50px 0px' });
    revealEls.forEach((el, i) => {
      el.style.setProperty('--d', (i % 5) * 0.08 + 's');
      io.observe(el);
    });
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }

  /* ---------- Gallery Slider ---------- */
  const sliderTrack = document.getElementById('sliderTrack');
  const sliderPrev = document.getElementById('sliderPrev');
  const sliderNext = document.getElementById('sliderNext');
  const sliderDots = document.getElementById('sliderDots');
  if (sliderTrack && sliderPrev && sliderNext) {
    const slides = sliderTrack.children;
    const total = slides.length;
    let current = 0;
    let perView = 3;

    const updatePerView = () => {
      if (window.innerWidth <= 768) perView = 1;
      else if (window.innerWidth <= 1024) perView = 2;
      else perView = 3;
    };
    updatePerView();

    const maxIndex = () => Math.max(0, total - perView);

    const buildDots = () => {
      sliderDots.innerHTML = '';
      const dotCount = maxIndex() + 1;
      for (let i = 0; i < dotCount; i++) {
        const dot = document.createElement('button');
        dot.setAttribute('aria-label', `Go to slide ${i + 1}`);
        if (i === 0) dot.classList.add('active');
        dot.addEventListener('click', () => goTo(i));
        sliderDots.appendChild(dot);
      }
    };
    buildDots();

    const updateSlider = () => {
      const slideWidth = slides[0].getBoundingClientRect().width;
      const gap = 24;
      const offset = current * (slideWidth + gap);
      sliderTrack.style.transform = `translateX(-${offset}px)`;

      // update dots
      const dots = sliderDots.querySelectorAll('button');
      dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
    };

    const goTo = (idx) => {
      const m = maxIndex();
      current = Math.max(0, Math.min(idx, m));
      updateSlider();
    };

    sliderPrev.addEventListener('click', () => goTo(current - 1));
    sliderNext.addEventListener('click', () => goTo(current + 1));

    window.addEventListener('resize', () => {
      updatePerView();
      buildDots();
      if (current > maxIndex()) current = maxIndex();
      updateSlider();
    });

    // Auto-play
    let auto = setInterval(() => {
      if (document.hidden) return;
      goTo(current >= maxIndex() ? 0 : current + 1);
    }, 5500);

    // Pause on hover
    const sliderRoot = sliderTrack.closest('.gallery-slider');
    if (sliderRoot) {
      sliderRoot.addEventListener('mouseenter', () => clearInterval(auto));
      sliderRoot.addEventListener('mouseleave', () => {
        auto = setInterval(() => {
          if (document.hidden) return;
          goTo(current >= maxIndex() ? 0 : current + 1);
        }, 5500);
      });
    }

    // Touch swipe
    let startX = 0, isDown = false;
    sliderTrack.addEventListener('touchstart', (e) => {
      startX = e.touches[0].clientX;
      isDown = true;
    }, { passive: true });
    sliderTrack.addEventListener('touchend', (e) => {
      if (!isDown) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) {
        if (dx < 0) goTo(current + 1);
        else goTo(current - 1);
      }
      isDown = false;
    });

    updateSlider();
  }

  /* ---------- Booking Form ---------- */
  const bookingForm = document.getElementById('bookingForm');
  const formStatus = document.getElementById('formStatus');
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const data = new FormData(bookingForm);
      const name = (data.get('name') || '').toString().trim();
      const phone = (data.get('phone') || '').toString().trim();
      const treatment = (data.get('treatment') || '').toString().trim();
      const date = (data.get('date') || '').toString().trim();

      if (!name || !phone || !treatment || !date) {
        formStatus.className = 'form-status error';
        formStatus.textContent = 'Please fill in all required fields.';
        return;
      }

      // Build WhatsApp message
      const message = (data.get('message') || '').toString().trim();
      const text =
        `Hello Golden Clinic,%0A%0A` +
        `I'd like to book an appointment.%0A%0A` +
        `Name: ${encodeURIComponent(name)}%0A` +
        `Phone: ${encodeURIComponent(phone)}%0A` +
        `Treatment: ${encodeURIComponent(treatment)}%0A` +
        `Preferred Date: ${encodeURIComponent(date)}%0A` +
        (message ? `Message: ${encodeURIComponent(message)}%0A` : '');

      formStatus.className = 'form-status success';
      formStatus.innerHTML = 'Thank you! Redirecting you to WhatsApp to confirm your appointment…';

      setTimeout(() => {
        window.open(`https://wa.me/201008000646?text=${text}`, '_blank');
        bookingForm.reset();
        setTimeout(() => {
          formStatus.className = 'form-status';
          formStatus.textContent = '';
        }, 4000);
      }, 900);
    });

    // Set min date to today
    const dateInput = bookingForm.querySelector('input[type="date"]');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;
    }
  }

  /* ---------- Service Card → preselect treatment ---------- */
  document.querySelectorAll('.service-card[data-service]').forEach(card => {
    card.addEventListener('click', () => {
      const treatment = card.dataset.service;
      const select = document.querySelector('#bookingForm select[name="treatment"]');
      if (select) {
        // Find matching option
        const options = Array.from(select.options);
        const match = options.find(o => o.value === treatment);
        if (match) select.value = treatment;
      }
    });
  });

  /* ---------- Parallax hero on scroll (subtle) ---------- */
  const heroBgImage = document.querySelector('.hero-bg-image');
  if (heroBgImage && window.matchMedia('(min-width: 1024px)').matches) {
    window.addEventListener('scroll', () => {
      const y = Math.min(window.scrollY * 0.2, 200);
      heroBgImage.style.transform = `scale(1.08) translateY(${y}px)`;
    }, { passive: true });
  }

})();
