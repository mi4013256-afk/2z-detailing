(() => {
  const PHONE_WA = '79139549550';
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (!prefersReduced) {
    document.documentElement.classList.add('js-ready');
  }

  // Header elevation on scroll
  const header = document.querySelector('.site-header');
  if (header) {
    const onScroll = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // Scroll reveal
  const revealEls = document.querySelectorAll('.reveal');
  if (!prefersReduced && 'IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    revealEls.forEach((el) => observer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  // Mobile menu
  const menuToggle = document.querySelector('.menu-toggle');
  const mobileNav = document.getElementById('mobileNav');

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', () => {
      const isOpen = !mobileNav.hidden;
      mobileNav.hidden = isOpen;
      menuToggle.setAttribute('aria-expanded', String(!isOpen));
    });

    mobileNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileNav.hidden = true;
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // Price filter tabs with smooth row fade
  const tabButtons = document.querySelectorAll('.tab-btn');
  const ledgerRows = document.querySelectorAll('#priceLedger .ledger-row');

  tabButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;
      tabButtons.forEach((b) => {
        b.classList.remove('is-active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('is-active');
      btn.setAttribute('aria-selected', 'true');

      ledgerRows.forEach((row) => {
        const shouldHide = filter !== 'all' && row.dataset.cat !== filter;
        row.hidden = shouldHide;
        if (!shouldHide && !prefersReduced) {
          row.classList.remove('is-filtering');
          void row.offsetWidth;
          row.classList.add('is-filtering');
        }
      });
    });
  });

  // Animated estimate builder (strictly real 2GIS prices)
  const checkboxes = document.querySelectorAll('#serviceChecks input[type="checkbox"]');
  const calcPriceEl = document.getElementById('calcPrice');
  const selectedListEl = document.getElementById('calcSelectedList');
  const whatsappBtn = document.getElementById('whatsappCalcBtn');
  const carModelInput = document.getElementById('carModel');

  let displayedSum = 50000;
  let rafId = null;

  function animateSum(target) {
    if (prefersReduced) {
      displayedSum = target;
      calcPriceEl.textContent = `от ${target.toLocaleString('ru-RU')} ₽`;
      return;
    }

    if (rafId) cancelAnimationFrame(rafId);
    const start = displayedSum;
    const diff = target - start;
    const duration = 260;
    const startTime = performance.now();

    function step(now) {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(start + diff * eased);
      calcPriceEl.textContent = `от ${value.toLocaleString('ru-RU')} ₽`;
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        displayedSum = target;
      }
    }

    rafId = requestAnimationFrame(step);
  }

  function updateEstimate(animate = true) {
    let baseSum = 0;
    const selected = [];

    checkboxes.forEach((cb) => {
      if (cb.checked) {
        baseSum += Number(cb.dataset.price || 0);
        selected.push(cb.value);
      }
    });

    if (selected.length === 0) {
      if (rafId) cancelAnimationFrame(rafId);
      displayedSum = 0;
      calcPriceEl.textContent = 'Выберите услуги';
      selectedListEl.innerHTML = '';
    } else {
      if (animate) {
        animateSum(baseSum);
      } else {
        displayedSum = baseSum;
        calcPriceEl.textContent = `от ${baseSum.toLocaleString('ru-RU')} ₽`;
      }
      selectedListEl.innerHTML = selected
        .map((item) => `<span class="summary-chip">${item}</span>`)
        .join('');
    }

    const carText = carModelInput?.value.trim() ? `\nАвтомобиль: ${carModelInput.value.trim()}` : '';
    const servicesText = selected.length ? `\nУслуги:\n- ${selected.join('\n- ')}` : '\nНужна консультация.';
    const message = `Здравствуйте! Хочу записаться в 2z-detailing.${carText}${servicesText}`;

    if (whatsappBtn) {
      whatsappBtn.href = `https://wa.me/${PHONE_WA}?text=${encodeURIComponent(message)}`;
    }
  }

  checkboxes.forEach((cb) => cb.addEventListener('change', () => updateEstimate(true)));
  carModelInput?.addEventListener('input', () => updateEstimate(false));
  updateEstimate(false);
})();
