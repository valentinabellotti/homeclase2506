(function () {
  'use strict';
 
  /* 1. HAMBURGER MENU */
  const btn = document.getElementById('hamburger-btn');
  const nav = document.getElementById('primary-nav');
  if (btn && nav) {
    function toggleMenu() {
      const isOpen = btn.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        nav.classList.remove('is-open');
        btn.setAttribute('aria-expanded', 'false');
        document.body.style.overflow = '';
      } else {
        nav.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
        document.body.style.overflow = 'hidden';
      }
    }
    btn.addEventListener('click', toggleMenu);
    nav.querySelectorAll('.navbar__link').forEach(link => link.addEventListener('click', () => {
      nav.classList.remove('is-open');
      btn.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }));
  }
 
  /* 2. EVOLUTION TIMELINE */
  const gridContainer = document.querySelector('.evolution__grid');
  if (gridContainer) {
    const timelineFill = document.querySelector('.evolution__timeline-fill');
    const steps = document.querySelectorAll('.evolution__step');
    function updateTimeline() {
      const rect = gridContainer.getBoundingClientRect();
      const height = gridContainer.offsetHeight;
      const triggerLine = window.innerHeight * 0.6;
      let percentage = ((triggerLine - rect.top) / height) * 100;
      percentage = Math.max(0, Math.min(percentage, 100));
      if (timelineFill) timelineFill.style.height = percentage + '%';
      steps.forEach(step => {
        const stepRect = step.getBoundingClientRect();
        step.classList.toggle('is-active', stepRect.top <= triggerLine);
      });
    }
    window.addEventListener('scroll', updateTimeline);
    window.addEventListener('resize', updateTimeline);
    updateTimeline();
  }
 
  /* 3. CURSO CARDS (FLIP EN MÓVIL) */
  document.querySelectorAll('.course-card').forEach(card => {
    card.addEventListener('click', function() {
      if (window.innerWidth <= 1024) {
        this.classList.toggle('active');
      }
    });
  });
 
  /* 4. REVEAL ON SCROLL */
  const reveals = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry, index) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('show'), index * 180);
      }
    });
  }, { threshold: 0.2 });
  reveals.forEach(card => revealObserver.observe(card));
 
  /* 5. CIRCUITS */
  const circuitsSection = document.querySelector('.circuits');
  if (circuitsSection) {
    const CIRCUITS = [
      { country: 'Italia',      official: 'Autodromo Nazionale Monza',    length: '5.793', turns: '11', lat: "45°37'N", lng: "09°17'E" },
      { country: 'Bélgica',     official: 'Circuit de Spa-Francorchamps', length: '7.004', turns: '19', lat: "50°26'N", lng: "05°58'E" },
      { country: 'Reino Unido', official: 'Silverstone Circuit',          length: '5.891', turns: '18', lat: "52°04'N", lng: "01°01'W" },
      { country: 'Brasil',      official: 'Autodromo José Carlos Pace',   length: '4.309', turns: '15', lat: "23°42'S", lng: "46°41'W" }
    ];
 
    let circuitCurrent = 0;
    const bgImgs    = circuitsSection.querySelectorAll('.circuits__bg-img');
    const names     = circuitsSection.querySelectorAll('.circuits__name');
    const trackImgs = circuitsSection.querySelectorAll('.circuits__track-img');
    const circuitDots = circuitsSection.querySelectorAll('.circuits__dot');
 
    const elCountry  = circuitsSection.querySelector('#meta-country');
    const elOfficial = circuitsSection.querySelector('#meta-official');
    const elLength   = circuitsSection.querySelector('#spec-length');
    const elTurns    = circuitsSection.querySelector('#spec-turns');
    const elLat      = circuitsSection.querySelector('#coord-lat');
    const elLng      = circuitsSection.querySelector('#coord-lng');
 
    function goToCircuit(next) {
      bgImgs[circuitCurrent].classList.remove('active');
      names[circuitCurrent].classList.remove('active');
      trackImgs[circuitCurrent].classList.remove('active');
      circuitDots[circuitCurrent].classList.remove('active');
 
      circuitCurrent = next;
 
      bgImgs[circuitCurrent].classList.add('active');
      names[circuitCurrent].classList.add('active');
      trackImgs[circuitCurrent].classList.add('active');
      circuitDots[circuitCurrent].classList.add('active');
 
      const d = CIRCUITS[circuitCurrent];
      if (elCountry)  elCountry.textContent  = d.country;
      if (elOfficial) elOfficial.textContent = d.official;
      if (elLength)   elLength.textContent   = d.length;
      if (elTurns)    elTurns.textContent    = d.turns;
      if (elLat)      elLat.textContent      = d.lat;
      if (elLng)      elLng.textContent      = d.lng;
    }
 
    circuitsSection.querySelector('#btnNext').addEventListener('click', () =>
      goToCircuit((circuitCurrent + 1) % CIRCUITS.length)
    );
    circuitsSection.querySelector('#btnPrev').addEventListener('click', () =>
      goToCircuit((circuitCurrent - 1 + CIRCUITS.length) % CIRCUITS.length)
    );
    circuitDots.forEach((dot, i) => dot.addEventListener('click', () => goToCircuit(i)));
 
    /* Swipe mobile */
    let ctx = 0, cty = 0;
    circuitsSection.addEventListener('touchstart', e => {
      ctx = e.changedTouches[0].screenX;
      cty = e.changedTouches[0].screenY;
    }, { passive: true });
    circuitsSection.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].screenX - ctx;
      const dy = e.changedTouches[0].screenY - cty;
      if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 44) {
        dx < 0
          ? goToCircuit((circuitCurrent + 1) % CIRCUITS.length)
          : goToCircuit((circuitCurrent - 1 + CIRCUITS.length) % CIRCUITS.length);
      }
    }, { passive: true });
  }
 
})();
 
/* 6. TESTIMONIALS */
(function initTestimonials() {
  const section = document.querySelector('.testimonials');
  if (!section) return;
 
  const cards   = section.querySelectorAll('.testimonial-card');
  const dots    = section.querySelectorAll('.testimonials__dot');
  const btnPrev = section.querySelector('.testimonials__arrow--prev');
  const btnNext = section.querySelector('.testimonials__arrow--next');
 
  const total = cards.length;
  let current = 0;
  let animating = false;
 
  function goTo(next) {
    if (animating || next === current) return;
    animating = true;
 
    cards[current].classList.remove('active');
    dots[current].classList.remove('active');
    dots[current].setAttribute('aria-selected', 'false');
 
    current = (next + total) % total;
 
    cards[current].classList.add('active');
    dots[current].classList.add('active');
    dots[current].setAttribute('aria-selected', 'true');
 
    scrollToActive();
    setTimeout(() => animating = false, 550);
  }
 
  function scrollToActive() {
    const activeCard = cards[current];
    const viewport   = section.querySelector('.testimonials__viewport');
    const viewportW  = viewport.offsetWidth;
    const cardLeft   = activeCard.offsetLeft;
    const cardW      = activeCard.offsetWidth;
    viewport.scrollTo({ left: cardLeft - (viewportW / 2) + (cardW / 2), behavior: 'smooth' });
  }
 
  const nextSlide = () => goTo(current + 1);
  const prevSlide = () => goTo(current - 1);
 
  btnNext.addEventListener('click', nextSlide);
  btnPrev.addEventListener('click', prevSlide);
 
  dots.forEach((dot, i) => dot.addEventListener('click', () => goTo(i)));
 
  cards.forEach((card, i) => {
    card.addEventListener('click', () => { if (i !== current) goTo(i); });
  });
 
  document.addEventListener('keydown', e => {
    const r = section.getBoundingClientRect();
    if (r.top >= window.innerHeight || r.bottom <= 0) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); nextSlide(); }
    if (e.key === 'ArrowLeft')  { e.preventDefault(); prevSlide(); }
  });
 
  let tx = 0, ty = 0;
  section.addEventListener('touchstart', e => {
    tx = e.changedTouches[0].screenX;
    ty = e.changedTouches[0].screenY;
  }, { passive: true });
  section.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].screenX - tx;
    const dy = e.changedTouches[0].screenY - ty;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 44) {
      dx < 0 ? nextSlide() : prevSlide();
    }
  }, { passive: true });
 
  cards[0].classList.add('active');
  dots[0].classList.add('active');
  setTimeout(scrollToActive, 100);
})();

(function () {
  "use strict";
 
  // Habilita el estado animado solo si hay JS
  document.documentElement.classList.add("js");
 
  var prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
 
  // true solo en dispositivos con mouse real (no touch) — mismo criterio
  // que usa el CSS para decidir si el hover-grow se aplica o no
  var hasRealHover = window.matchMedia(
    "(hover: hover) and (pointer: fine)"
  ).matches;
 
  var cards = document.querySelectorAll(".stats__card");
  if (!cards.length) return;
 
  var STAGGER_MS = 90;       // separación entre la aparición de cada card
  var COUNT_DURATION = 1300; // duración del conteo de cada número (ms)
 
  /* ── Animación de conteo (easeOutCubic) ──
     Cada llamada genera un "token" propio. Si se dispara una
     animación nueva sobre el mismo número antes de que termine
     la anterior (por ej. pasás el mouse varias veces rápido),
     la vieja se cancela sola al chequear el token — así nunca
     se pisan ni titilan dos animaciones en paralelo. */
  function animateCount(el, target, duration) {
    var token = (el._countToken || 0) + 1;
    el._countToken = token;
 
    var startTime = null;
 
    function step(timestamp) {
      if (el._countToken !== token) return; // una animación más nueva la reemplazó
 
      if (startTime === null) startTime = timestamp;
      var elapsed = timestamp - startTime;
      var progress = Math.min(elapsed / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // desacelera al final
 
      var current = Math.round(eased * target);
      el.textContent = "+" + current;
 
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = "+" + target; // asegura el valor exacto al final
      }
    }
 
    requestAnimationFrame(step);
  }
 
  /* ── Caso sin animación: reduced motion o sin IntersectionObserver ── */
  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    cards.forEach(function (card) {
      card.classList.add("is-visible");
      // Los números ya tienen su valor final en el HTML, no hace falta tocarlos
    });
    return;
  }
 
  /* ── Deja los números en 0 hasta que el JS los anime ──
     (la card está oculta por opacity:0 vía .js .stats__card,
     así que este reset no se ve, no genera "flash") */
  var numberEls = document.querySelectorAll(".stats__number[data-count-to]");
  numberEls.forEach(function (el) {
    el.textContent = "+0";
  });
 
  /* ── Observer: dispara fade-up + conteo cuando la card entra en pantalla ── */
  var observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
 
        var card = entry.target;
        var index = Array.prototype.indexOf.call(cards, card);
        var delay = index * STAGGER_MS;
 
        card.style.animationDelay = delay + "ms";
        card.classList.add("is-visible");
 
        var numberEl = card.querySelector(".stats__number[data-count-to]");
        if (numberEl) {
          var target = parseInt(numberEl.getAttribute("data-count-to"), 10) || 0;
          setTimeout(function () {
            animateCount(numberEl, target, COUNT_DURATION);
          }, delay);
        }
 
        obs.unobserve(card);
      });
    },
    {
      threshold: 0.2,
      rootMargin: "0px 0px -40px 0px",
    }
  );
 
  cards.forEach(function (card) {
    observer.observe(card);
  });
 
  /* ── Replay del conteo al pasar el mouse (solo desktop con hover real) ── */
  if (hasRealHover && !prefersReducedMotion) {
    cards.forEach(function (card) {
      var numberEl = card.querySelector(".stats__number[data-count-to]");
      if (!numberEl) return;
 
      var target = parseInt(numberEl.getAttribute("data-count-to"), 10) || 0;
 
      card.addEventListener("mouseenter", function () {
        animateCount(numberEl, target, COUNT_DURATION);
      });
    });
  }
})();
(function () {
  "use strict";
 
  var yearEl = document.getElementById("footer-year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
})();
 