/* ==========================================================================
   OSSystem — Navigation, Live Code Builder, Pipeline & Form Validation
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Sticky Header Scroll State
     ------------------------------------------------------------------------ */
  const header = document.getElementById('site-header');

  function updateHeaderState() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 12);
  }

  updateHeaderState();
  window.addEventListener('scroll', updateHeaderState, { passive: true });

  /* ------------------------------------------------------------------------
     2. Accessible Mobile Navigation
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileNav = document.getElementById('mobile-nav');

  function setMenuOpen(isOpen, options) {
    if (!menuToggle || !mobileNav) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute('aria-label', isOpen ? 'Zatvori meni' : 'Otvori meni');
    mobileNav.hidden = !isOpen;

    if (!isOpen && options && options.returnFocus) {
      menuToggle.focus();
    }
  }

  if (menuToggle && mobileNav) {
    menuToggle.addEventListener('click', function () {
      const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!currentlyOpen);
    });

    mobileNav.querySelectorAll('a[href]').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenuOpen(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && !mobileNav.hidden) {
        setMenuOpen(false, { returnFocus: true });
      }
    });

    document.addEventListener('click', function (event) {
      if (mobileNav.hidden) return;
      const target = event.target;
      if (
        target instanceof Node &&
        !mobileNav.contains(target) &&
        !menuToggle.contains(target)
      ) {
        setMenuOpen(false);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 768 && !mobileNav.hidden) {
        setMenuOpen(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     3. Interactive Hero Preview Filter ("Samo artikli za poručivanje")
     ------------------------------------------------------------------------ */
  const reorderFilterBtn = document.getElementById('preview-reorder-filter');
  const previewList = document.getElementById('preview-inventory-list');
  const previewShownCount = document.getElementById('preview-shown-count');

  if (reorderFilterBtn && previewList) {
    reorderFilterBtn.addEventListener('click', function () {
      const nextActive = reorderFilterBtn.getAttribute('aria-pressed') !== 'true';
      reorderFilterBtn.setAttribute('aria-pressed', String(nextActive));

      previewList.querySelectorAll('.app-table-row').forEach(function (row) {
        const status = row.getAttribute('data-status');
        row.hidden = nextActive && status === 'ok';
      });

      if (previewShownCount) {
        previewShownCount.textContent = nextActive
          ? '15 artikala (za poručivanje)'
          : '148 artikala';
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Demo Form Validation & Confirmation Flow
     ------------------------------------------------------------------------ */
  const form = document.getElementById('demo-form');
  const summaryError = document.getElementById('form-summary-error');
  const confirmationPanel = document.getElementById('form-confirmation');
  const resetButton = document.getElementById('reset-demo-form');

  if (!form || !confirmationPanel) return;

  const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const PHONE_ALLOWED_PATTERN = /^[+\d\s()./-]+$/;

  const fieldNames = ['fullName', 'company', 'email', 'phone', 'service', 'note'];
  let hasSubmittedOnce = false;

  function validateField(name, rawValue) {
    const value = rawValue.trim();

    switch (name) {
      case 'fullName': {
        if (!value) {
          return 'Unesite ime i prezime.';
        }
        const words = value.split(/\s+/).filter(Boolean);
        if (words.length < 2 || value.length < 4) {
          return 'Unesite puno ime i prezime.';
        }
        return '';
      }

      case 'company': {
        if (!value || value.length < 2) {
          return 'Unesite naziv firme.';
        }
        return '';
      }

      case 'email': {
        if (!value) {
          return 'Unesite poslovni email.';
        }
        if (!EMAIL_PATTERN.test(value)) {
          return 'Unesite ispravnu email adresu (npr. ime@firma.rs).';
        }
        return '';
      }

      case 'phone': {
        if (!value) {
          return 'Unesite broj telefona.';
        }
        const digitsOnly = value.replace(/\D/g, '');
        if (
          !PHONE_ALLOWED_PATTERN.test(value) ||
          digitsOnly.length < 8 ||
          digitsOnly.length > 15
        ) {
          return 'Unesite ispravan broj telefona (npr. 064 123 4567 ili +381 64 123 4567).';
        }
        return '';
      }

      case 'note':
      default:
        return '';
    }
  }

  function getFieldElements(name) {
    const input = form.elements.namedItem(name);
    const wrapper = form.querySelector('[data-field="' + name + '"]');
    const errorEl = document.getElementById(name + '-error');
    return { input, wrapper, errorEl };
  }

  function renderFieldState(name, errorMessage) {
    const { input, wrapper, errorEl } = getFieldElements(name);
    if (!input || !wrapper || !errorEl) return;

    const isInvalid = Boolean(errorMessage);
    wrapper.classList.toggle('has-error', isInvalid);
    errorEl.textContent = errorMessage;

    if (isInvalid) {
      input.setAttribute('aria-invalid', 'true');
    } else {
      input.removeAttribute('aria-invalid');
    }
  }

  function validateSingleField(name) {
    const { input } = getFieldElements(name);
    if (!input) return true;
    const error = validateField(name, input.value);
    renderFieldState(name, error);
    return !error;
  }

  function updateSummaryVisibility() {
    if (!summaryError || !hasSubmittedOnce) return;
    const anyInvalid = fieldNames.some(function (name) {
      const { input } = getFieldElements(name);
      return input ? Boolean(validateField(name, input.value)) : false;
    });
    summaryError.hidden = !anyInvalid;
  }

  fieldNames.forEach(function (name) {
    const { input } = getFieldElements(name);
    if (!input) return;

    input.addEventListener('blur', function () {
      if (input.value.trim() !== '' || hasSubmittedOnce) {
        validateSingleField(name);
        updateSummaryVisibility();
      }
    });

    input.addEventListener('input', function () {
      const { wrapper } = getFieldElements(name);
      if ((wrapper && wrapper.classList.contains('has-error')) || hasSubmittedOnce) {
        validateSingleField(name);
        updateSummaryVisibility();
      }
    });
  });

  function populateConfirmation(values) {
    const mapping = {
      'confirm-fullName': values.fullName,
      'confirm-company': values.company,
      'confirm-email': values.email,
      'confirm-phone': values.phone,
      'confirm-service': values.service || 'Opšti upit',
      'confirm-note': values.note || 'Nije uneta',
    };

    Object.keys(mapping).forEach(function (id) {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = mapping[id];
      }
    });
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    hasSubmittedOnce = true;

    let firstInvalidInput = null;
    const values = {};

    fieldNames.forEach(function (name) {
      const { input } = getFieldElements(name);
      if (!input) return;

      const trimmed = input.value.trim();
      values[name] = trimmed;

      const error = validateField(name, trimmed);
      renderFieldState(name, error);

      if (error && !firstInvalidInput) {
        firstInvalidInput = input;
      }
    });

    if (firstInvalidInput) {
      if (summaryError) {
        summaryError.textContent = 'Proverite označena polja i pokušajte ponovo.';
        summaryError.hidden = false;
      }
      firstInvalidInput.focus();
      return;
    }

    if (summaryError) {
      summaryError.hidden = true;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : '';

    function showSuccess() {
      populateConfirmation(values);
      form.hidden = true;
      confirmationPanel.hidden = false;
      confirmationPanel.focus();
    }

    // Submit to Netlify Forms over HTTP/HTTPS; allow local offline preview over file://
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Slanje...';
      }

      const formData = new FormData(form);
      if (!formData.get('form-name') && form.getAttribute('name')) {
        formData.set('form-name', form.getAttribute('name'));
      }

      fetch(window.location.pathname || '/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(formData).toString(),
      })
        .then(function (response) {
          if (!response.ok) {
            throw new Error('HTTP ' + response.status);
          }
          showSuccess();
        })
        .catch(function () {
          if (summaryError) {
            summaryError.textContent =
              'Došlo je do greške pri slanju. Pokušajte ponovo ili nam pišite direktno na ossystembeograd@gmail.com.';
            summaryError.hidden = false;
          }
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = originalBtnText;
          }
        });
      return;
    }

    showSuccess();
  });

  if (resetButton) {
    resetButton.addEventListener('click', function () {
      form.reset();
      hasSubmittedOnce = false;

      fieldNames.forEach(function (name) {
        renderFieldState(name, '');
      });

      if (summaryError) {
        summaryError.hidden = true;
      }

      confirmationPanel.hidden = true;
      form.hidden = false;

      const firstField = document.getElementById('fullName');
      if (firstField) {
        firstField.focus();
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Code-to-App Live Builder, Visual Pipeline & Subtle Micro-Animations
     ------------------------------------------------------------------------ */
  const prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 5a. Top header 2px scroll progress rail
  const progressBar = document.getElementById('build-progress-bar');
  let scrollTicking = false;

  function updateScrollBar() {
    scrollTicking = false;
    if (!progressBar) return;
    const docEl = document.documentElement;
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    const ratio = Math.min(1, Math.max(0.05, window.scrollY / maxScroll));
    progressBar.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }

  function onScrollBar() {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateScrollBar);
    }
  }

  updateScrollBar();
  window.addEventListener('scroll', onScrollBar, { passive: true });
  window.addEventListener('resize', onScrollBar, { passive: true });

  // 5b. Interactive B2B Solutions Switcher Tabs + Auto-Select Service on #kontakt
  const solutionsSwitcher = document.getElementById('solutions-switcher');
  if (solutionsSwitcher) {
    const tabs = Array.from(solutionsSwitcher.querySelectorAll('[data-sol-tab]'));
    const panels = Array.from(solutionsSwitcher.querySelectorAll('[data-sol-panel]'));

    function activateTab(key) {
      tabs.forEach(function (tab) {
        const isTarget = tab.getAttribute('data-sol-tab') === key;
        tab.classList.toggle('is-active', isTarget);
        tab.setAttribute('aria-selected', String(isTarget));
      });
      panels.forEach(function (panel) {
        const isTarget = panel.getAttribute('data-sol-panel') === key;
        panel.classList.toggle('is-active', isTarget);
        panel.hidden = !isTarget;
      });
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        activateTab(tab.getAttribute('data-sol-tab'));
      });
    });

    solutionsSwitcher.querySelectorAll('[data-select-service]').forEach(function (link) {
      link.addEventListener('click', function () {
        const serviceVal = link.getAttribute('data-select-service');
        const serviceSelect = document.getElementById('service');
        if (serviceSelect && serviceVal) {
          serviceSelect.value = serviceVal;
        }
      });
    });
  }

  // 5c. 4-Stage Visual Software Assembly Pipeline (#proces)
  const pipelineStrip = document.getElementById('pipeline-strip');
  if (pipelineStrip) {
    const pipeNodes = pipelineStrip.querySelectorAll('.pipeline-node');

    function activatePipeline() {
      pipelineStrip.classList.add('is-assembled');
      pipeNodes.forEach(function (node, idx) {
        const delay = prefersReducedMotion ? 0 : idx * 240;
        window.setTimeout(function () {
          node.classList.add('is-lit');
        }, delay);
      });
    }

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      activatePipeline();
    } else {
      const pipeObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              activatePipeline();
              pipeObserver.unobserve(pipelineStrip);
            }
          });
        },
        { threshold: 0.25 }
      );
      pipeObserver.observe(pipelineStrip);
    }
  }

  // 5d. Staggered Scroll Reveals (IntersectionObserver)
  const autoRevealTargets = document.querySelectorAll(
    '.feature-card, .step-card, .project-spotlight, .project-custom-card, .comparison-pair, .hero-metric-card'
  );

  if (!prefersReducedMotion && 'IntersectionObserver' in window && autoRevealTargets.length > 0) {
    document.documentElement.classList.add('js-reveal');
    autoRevealTargets.forEach(function (el) {
      el.setAttribute('data-reveal', '');
    });

    const revealObserver = new IntersectionObserver(
      function (entries) {
        let batchDelay = 0;
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            const target = entry.target;
            target.style.transitionDelay = Math.min(batchDelay, 220) + 'ms';
            target.classList.add('is-visible');
            revealObserver.unobserve(target);
            batchDelay += 50;
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
    );

    autoRevealTargets.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  // 5e. Subtle mouse-tracking cyan spotlight on cards (desktop pointers)
  if (!prefersReducedMotion && window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
    document.querySelectorAll('.feature-card, .step-card, .project-spotlight').forEach(function (card) {
      card.addEventListener('mousemove', function (e) {
        const rect = card.getBoundingClientRect();
        card.style.setProperty('--mouse-x', e.clientX - rect.left + 'px');
        card.style.setProperty('--mouse-y', e.clientY - rect.top + 'px');
      });
    });
  }

  // 5f. Smooth cross-page transition between OSSystem and project sub-pages
  if (!prefersReducedMotion) {
    document.querySelectorAll('a[href]').forEach(function (link) {
      link.addEventListener('click', function (event) {
        const href = link.getAttribute('href');
        if (
          !href ||
          href.startsWith('#') ||
          href.startsWith('mailto:') ||
          href.startsWith('tel:') ||
          href.startsWith('http') ||
          link.target === '_blank' ||
          event.metaKey ||
          event.ctrlKey ||
          event.shiftKey
        ) {
          return;
        }
        event.preventDefault();
        document.body.classList.add('is-page-leaving');
        window.setTimeout(function () {
          window.location.href = href;
        }, 160);
      });
    });
  }

  /* ------------------------------------------------------------------------
     6. Signature Hero: Interactive PCB Circuit & Data-Packet Canvas +
        Code-Decode Headline + Live Metric Rail Cycler
     ------------------------------------------------------------------------ */

  // 6a. Hero cyan highlight kept static to prevent mobile CLS and forced reflow
  const decodeEl = document.getElementById('hero-decode-text');
  if (decodeEl) {
    decodeEl.textContent = decodeEl.getAttribute('data-decode') || decodeEl.textContent || '';
  }

  // 6b. Live Cycling Laser-Pulse on the 3 Hero Metric Cards
  const heroMetricsWrap = document.getElementById('hero-metrics-live');
  if (heroMetricsWrap && !prefersReducedMotion) {
    const metricCards = Array.from(heroMetricsWrap.querySelectorAll('.hero-metric-card'));
    let activeMetric = 0;
    let hoverLocked = false;

    function setActiveMetric(idx) {
      metricCards.forEach(function (card, i) {
        card.classList.toggle('is-pulse-active', i === idx);
      });
    }

    metricCards.forEach(function (card, idx) {
      card.addEventListener('mouseenter', function () {
        hoverLocked = true;
        activeMetric = idx;
        setActiveMetric(idx);
      });
      card.addEventListener('mouseleave', function () {
        hoverLocked = false;
      });
    });

    window.setInterval(function () {
      if (hoverLocked || metricCards.length === 0) return;
      activeMetric = (activeMetric + 1) % metricCards.length;
      setActiveMetric(activeMetric);
    }, 2600);
  }

  // 6c. Interactive Motherboard / PCB Circuit & Glowing Data-Packet Canvas
  const heroCanvas = document.getElementById('hero-circuit-canvas');
  const heroSection = document.getElementById('vrh');

  if (heroCanvas && heroSection && heroCanvas.getContext) {
    const ctx = heroCanvas.getContext('2d');
    let width = 0;
    let height = 0;
    let dpr = 1;
    let traces = [];
    let nodes = [];
    let packets = [];
    let rafId = null;
    let isHeroVisible = true;
    const pointer = { x: -9999, y: -9999, active: false };

    function buildCircuitGeometry() {
      traces = [];
      nodes = [];
      packets = [];

      const grid = width < 768 ? 52 : 64;
      const cols = Math.ceil(width / grid) + 1;
      const rows = Math.ceil(height / grid) + 1;
      const traceCount = width < 768 ? 14 : 26;

      // Deterministic pseudo-random generator for balanced, crisp PCB aesthetics
      let seed = 1337;
      function rand() {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      }

      const nodeMap = new Map();
      function addNode(x, y, isHub) {
        const key = Math.round(x) + ':' + Math.round(y);
        if (!nodeMap.has(key)) {
          const n = { x: x, y: y, glow: 0, hub: Boolean(isHub) };
          nodeMap.set(key, n);
          nodes.push(n);
        } else if (isHub) {
          nodeMap.get(key).hub = true;
        }
      }

      for (let t = 0; t < traceCount; t++) {
        // Start traces evenly across width, favoring crisp right/top/bottom architectural paths
        let cx = Math.floor(rand() * cols) * grid;
        let cy = Math.floor(rand() * rows) * grid;
        const pts = [{ x: cx, y: cy }];
        addNode(cx, cy, true);

        const segs = 3 + Math.floor(rand() * 4);
        let dir = Math.floor(rand() * 4); // 0: right, 1: down, 2: left, 3: up

        for (let s = 0; s < segs; s++) {
          const steps = 2 + Math.floor(rand() * 4);
          let nx = cx;
          let ny = cy;
          if (dir === 0) nx += steps * grid;
          else if (dir === 1) ny += steps * grid;
          else if (dir === 2) nx -= steps * grid;
          else ny -= steps * grid;

          // Keep mostly inside hero bounds
          nx = Math.max(-grid, Math.min(width + grid, nx));
          ny = Math.max(-grid, Math.min(height + grid, ny));

          // Add a crisp 45-degree PCB chamfer corner on some turns
          if (s > 0 && rand() > 0.45 && Math.abs(nx - cx) + Math.abs(ny - cy) >= grid * 2) {
            const cOff = grid * 0.45;
            const prev = pts[pts.length - 1];
            const mx = cx + Math.sign(nx - cx) * cOff;
            const my = cy + Math.sign(ny - cy) * cOff;
            if (mx !== prev.x || my !== prev.y) {
              pts.push({ x: mx, y: my });
            }
          }

          if (nx !== cx || ny !== cy) {
            pts.push({ x: nx, y: ny });
            addNode(nx, ny, s === segs - 1);
            cx = nx;
            cy = ny;
          }

          // Turn 90 degrees left or right
          dir = (dir + (rand() > 0.5 ? 1 : 3)) % 4;
        }

        if (pts.length >= 2) {
          // Compute cumulative segment lengths for smooth constant-speed packet motion
          let totalLen = 0;
          const cumLens = [0];
          for (let i = 1; i < pts.length; i++) {
            const dx = pts[i].x - pts[i - 1].x;
            const dy = pts[i].y - pts[i - 1].y;
            totalLen += Math.hypot(dx, dy);
            cumLens.push(totalLen);
          }

          if (totalLen > grid) {
            const traceObj = {
              pts: pts,
              cumLens: cumLens,
              totalLen: totalLen,
              isBright: rand() > 0.65,
            };
            traces.push(traceObj);

            // Spawn 1 glowing data packet per trace (and 2 on long bright traces)
            const pktCount = traceObj.isBright && width >= 768 ? 2 : 1;
            for (let p = 0; p < pktCount; p++) {
              packets.push({
                trace: traceObj,
                dist: rand() * totalLen,
                speed: 55 + rand() * 85, // px/sec
                tail: 54 + rand() * 56,
                isWhite: rand() > 0.72,
              });
            }
          }
        }
      }
    }

    function pointOnTrace(trace, dist) {
      const clamped = Math.max(0, Math.min(trace.totalLen, dist));
      const pts = trace.pts;
      const lens = trace.cumLens;
      for (let i = 1; i < pts.length; i++) {
        if (clamped <= lens[i] || i === pts.length - 1) {
          const segLen = Math.max(1, lens[i] - lens[i - 1]);
          const f = (clamped - lens[i - 1]) / segLen;
          return {
            x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * f,
            y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * f,
          };
        }
      }
      return pts[0];
    }

    function resizeCanvas() {
      const rect = heroSection.getBoundingClientRect();
      width = Math.max(320, Math.round(rect.width));
      height = Math.max(420, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      heroCanvas.width = Math.round(width * dpr);
      heroCanvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildCircuitGeometry();
      if (prefersReducedMotion) {
        drawFrame(0);
      }
    }

    let lastTime = 0;

    function drawFrame(now) {
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 0.016;
      lastTime = now;

      ctx.clearRect(0, 0, width, height);

      // 1. Subtle interactive cursor ambient halo
      if (pointer.active) {
        const halo = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 240);
        halo.addColorStop(0, 'rgba(34, 211, 238, 0.14)');
        halo.addColorStop(0.55, 'rgba(34, 211, 238, 0.04)');
        halo.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = halo;
        ctx.fillRect(pointer.x - 240, pointer.y - 240, 480, 480);
      }

      // 2. Base PCB circuit traces
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      for (let i = 0; i < traces.length; i++) {
        const tr = traces[i];
        ctx.beginPath();
        ctx.moveTo(tr.pts[0].x, tr.pts[0].y);
        for (let k = 1; k < tr.pts.length; k++) {
          ctx.lineTo(tr.pts[k].x, tr.pts[k].y);
        }
        ctx.strokeStyle = tr.isBright
          ? 'rgba(34, 211, 238, 0.16)'
          : 'rgba(34, 211, 238, 0.085)';
        ctx.lineWidth = tr.isBright ? 1.4 : 1;
        ctx.stroke();
      }

      // 3. Moving glowing data packets with crisp comet tails along PCB traces
      for (let i = 0; i < packets.length; i++) {
        const pkt = packets[i];
        if (!prefersReducedMotion) {
          pkt.dist += pkt.speed * dt;
          if (pkt.dist > pkt.trace.totalLen + pkt.tail) {
            pkt.dist = -20;
          }
        }

        const headPos = pointOnTrace(pkt.trace, pkt.dist);
        const tailPos = pointOnTrace(pkt.trace, pkt.dist - pkt.tail);

        // Energize nearby circuit nodes when packet passes
        for (let n = 0; n < nodes.length; n++) {
          const nd = nodes[n];
          if (Math.abs(nd.x - headPos.x) < 18 && Math.abs(nd.y - headPos.y) < 18) {
            nd.glow = 1;
          }
        }

        if (pkt.dist > 0 && pkt.dist < pkt.trace.totalLen + pkt.tail * 0.7) {
          const grad = ctx.createLinearGradient(tailPos.x, tailPos.y, headPos.x, headPos.y);
          if (pkt.isWhite) {
            grad.addColorStop(0, 'rgba(248, 250, 252, 0)');
            grad.addColorStop(0.65, 'rgba(34, 211, 238, 0.55)');
            grad.addColorStop(1, 'rgba(248, 250, 252, 0.95)');
          } else {
            grad.addColorStop(0, 'rgba(34, 211, 238, 0)');
            grad.addColorStop(0.6, 'rgba(6, 182, 212, 0.55)');
            grad.addColorStop(1, 'rgba(103, 232, 249, 0.98)');
          }

          ctx.beginPath();
          const steps = 6;
          for (let s = 0; s <= steps; s++) {
            const d = pkt.dist - pkt.tail + (pkt.tail * s) / steps;
            const p = pointOnTrace(pkt.trace, d);
            if (s === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // Glowing head spark
          if (pkt.dist >= 0 && pkt.dist <= pkt.trace.totalLen) {
            ctx.beginPath();
            ctx.arc(headPos.x, headPos.y, 2.8, 0, Math.PI * 2);
            ctx.fillStyle = pkt.isWhite ? '#f8fafc' : '#67e8f9';
            ctx.fill();
          }
        }
      }

      // 4. Circuit junction nodes + interactive cursor connection beams
      for (let i = 0; i < nodes.length; i++) {
        const nd = nodes[i];
        nd.glow = Math.max(0, nd.glow - dt * 1.9);

        let cursorBoost = 0;
        if (pointer.active) {
          const distToMouse = Math.hypot(nd.x - pointer.x, nd.y - pointer.y);
          if (distToMouse < 185) {
            cursorBoost = 1 - distToMouse / 185;
            // Subtle crisp signal tether from cursor to nearby PCB hub nodes
            if (nd.hub && distToMouse < 155) {
              ctx.beginPath();
              ctx.moveTo(pointer.x, pointer.y);
              ctx.lineTo(nd.x, nd.y);
              ctx.strokeStyle = 'rgba(34, 211, 238, ' + (cursorBoost * 0.28).toFixed(3) + ')';
              ctx.lineWidth = 1;
              ctx.stroke();
            }
          }
        }

        const energy = Math.min(1, Math.max(nd.glow, cursorBoost));
        const r = nd.hub ? 3 + energy * 1.8 : 2 + energy * 1.2;

        ctx.beginPath();
        ctx.arc(nd.x, nd.y, r, 0, Math.PI * 2);
        ctx.fillStyle =
          energy > 0.15
            ? 'rgba(103, 232, 249, ' + (0.32 + energy * 0.68).toFixed(3) + ')'
            : nd.hub
              ? 'rgba(34, 211, 238, 0.26)'
              : 'rgba(34, 211, 238, 0.14)';
        ctx.fill();

        if (nd.hub && energy > 0.25) {
          ctx.beginPath();
          ctx.arc(nd.x, nd.y, r + 4.5, 0, Math.PI * 2);
          ctx.strokeStyle = 'rgba(34, 211, 238, ' + (energy * 0.38).toFixed(3) + ')';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      if (!prefersReducedMotion && isHeroVisible) {
        rafId = window.requestAnimationFrame(drawFrame);
      } else {
        rafId = null;
      }
    }

    function startLoop() {
      if (prefersReducedMotion || rafId !== null) return;
      lastTime = 0;
      rafId = window.requestAnimationFrame(drawFrame);
    }

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas, { passive: true });

    if (!prefersReducedMotion) {
      heroSection.addEventListener(
        'mousemove',
        function (e) {
          const rect = heroSection.getBoundingClientRect();
          pointer.x = e.clientX - rect.left;
          pointer.y = e.clientY - rect.top;
          pointer.active = true;
        },
        { passive: true }
      );
      heroSection.addEventListener('mouseleave', function () {
        pointer.active = false;
      });

      if ('IntersectionObserver' in window) {
        const heroObserver = new IntersectionObserver(
          function (entries) {
            isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
            if (isHeroVisible) startLoop();
          },
          { threshold: 0.02 }
        );
        heroObserver.observe(heroSection);
      }

      startLoop();
    }
  }
})();
