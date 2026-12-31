/* Standalone CV Page Interactions (cv.html) */
document.addEventListener('DOMContentLoaded', () => {
  const cvRoot = document.getElementById('cv-modal');
  const cvThemeToggle = document.getElementById('cv-theme-toggle');
  const printCvBtn = document.getElementById('cv-print-btn');
  const footerPrintCvBtn = document.getElementById('cv-footer-print-btn');
  const cvScrollProgress = document.getElementById('cv-scroll-progress');
  const cvToast = document.getElementById('cv-toast');
  const cvAvatarStage = document.querySelector('.cv-avatar-stage');
  const cvBody = document.querySelector('.cv-body');
  const cvKpiBand = document.querySelector('.cv-infographic-band');
  const cvMetersSection = document.querySelector('.cv-meters-section');
  const cvRevealTargets = document.querySelectorAll('.cv-section, .cv-bottom-band, .cv-timeline-item');
  const isTouchDevice = ('ontouchstart' in window || navigator.maxTouchPoints > 0);
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  let cvToastTimer = null;
  let cvKpiPlayed = false;
  let cvMetersPlayed = false;

  // Independent Light / Dark Theme Toggle
  const applyCvTheme = (theme) => {
    if (!cvRoot) return;
    const next = theme === 'dark' ? 'dark' : 'light';
    cvRoot.setAttribute('data-cv-theme', next);
    document.body.setAttribute('data-cv-theme', next);
    if (cvThemeToggle) {
      const label = cvThemeToggle.querySelector('.cv-theme-label');
      if (label) label.textContent = next === 'dark' ? 'Light' : 'Dark';
      cvThemeToggle.setAttribute('title', next === 'dark' ? 'Switch CV to Light Mode' : 'Switch CV to Dark Mode');
    }
  };

  applyCvTheme(localStorage.getItem('cv-modal-theme') || 'light');

  if (cvThemeToggle) {
    cvThemeToggle.addEventListener('click', () => {
      const current = cvRoot.getAttribute('data-cv-theme') || 'light';
      const next = current === 'light' ? 'dark' : 'light';
      applyCvTheme(next);
      localStorage.setItem('cv-modal-theme', next);
    });
  }

  // Cascade offset per row inside Key Skills & Strengths
  document.querySelectorAll('.cv-sbar-row').forEach((row, idx) => {
    row.style.setProperty('--row-delay', `${(idx * 0.14).toFixed(2)}s`);
  });

  // Smooth Number Counter
  const animateNumber = (el, target, decimals, suffix, duration, delay = 0) => {
    if (prefersReduced || isNaN(target)) {
      el.textContent = (decimals > 0 ? target.toFixed(decimals) : Math.round(target)) + suffix;
      return;
    }
    el.textContent = (decimals > 0 ? (0).toFixed(decimals) : '0') + suffix;
    setTimeout(() => {
      const startTime = performance.now();
      const step = (now) => {
        const progress = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        el.textContent = (decimals > 0 ? value.toFixed(decimals) : Math.round(value)) + suffix;
        if (progress < 1) {
          requestAnimationFrame(step);
        } else {
          el.textContent = (decimals > 0 ? target.toFixed(decimals) : Math.round(target)) + suffix;
        }
      };
      requestAnimationFrame(step);
    }, delay);
  };

  const playKpis = () => {
    if (!cvKpiBand || cvKpiPlayed) return;
    cvKpiPlayed = true;
    requestAnimationFrame(() => {
      cvKpiBand.classList.add('kpi-play');
      cvKpiBand.querySelectorAll('.cv-ring-val[data-count]').forEach((el, idx) => {
        const target = parseFloat(el.getAttribute('data-count'));
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';
        animateNumber(el, target, decimals, suffix, 1600, 120 + idx * 70);
      });
    });
  };

  const playMeters = () => {
    if (!cvMetersSection || cvMetersPlayed) return;
    cvMetersPlayed = true;
    cvMetersSection.querySelectorAll('[data-meter-count]').forEach((el, idx) => {
      const target = parseFloat(el.getAttribute('data-meter-count'));
      animateNumber(el, target, 0, '%', 1450, 100 + idx * 120);
    });
  };

  // Scroll-reveal Observer (window viewport!)
  cvRevealTargets.forEach((el) => el.classList.add('cv-reveal'));

  if ('IntersectionObserver' in window) {
    const revealObs = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          if (entry.target === cvMetersSection) playMeters();
          revealObs.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -20px 0px' });

    cvRevealTargets.forEach((el) => revealObs.observe(el));

    if (cvKpiBand) {
      const kpiObs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setTimeout(playKpis, 320);
            kpiObs.unobserve(entry.target);
          }
        });
      }, { threshold: 0.2 });
      kpiObs.observe(cvKpiBand);
    }
  } else {
    cvRevealTargets.forEach((el) => el.classList.add('is-in'));
    playKpis();
    playMeters();
  }

  // Page Scroll Progress Bar
  if (cvScrollProgress) {
    const updateProgress = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = maxScroll > 0 ? Math.min(Math.max(window.scrollY / maxScroll, 0), 1) : 0;
      cvScrollProgress.style.setProperty('--cv-progress', ratio.toFixed(4));
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  // Subtle Ambient Pointer Spotlight Glow
  if (cvBody && !isTouchDevice) {
    cvBody.addEventListener('mousemove', (e) => {
      const rect = cvBody.getBoundingClientRect();
      cvBody.style.setProperty('--cv-mx', `${e.clientX - rect.left}px`);
      cvBody.style.setProperty('--cv-my', `${e.clientY - rect.top}px`);
    });
  }

  // Interactive 3D Tilt on Hero Avatar
  if (cvAvatarStage && !isTouchDevice) {
    cvAvatarStage.addEventListener('mousemove', (e) => {
      const rect = cvAvatarStage.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width - 0.5;
      const py = (e.clientY - rect.top) / rect.height - 0.5;
      cvAvatarStage.style.transform = `perspective(520px) rotateX(${(-py * 16).toFixed(2)}deg) rotateY(${(px * 16).toFixed(2)}deg) scale(1.03)`;
    });
    cvAvatarStage.addEventListener('mouseleave', () => {
      cvAvatarStage.style.transform = '';
    });
  }

  // Copy Phone / Email + Toast
  const showToast = (msg) => {
    if (!cvToast) return;
    cvToast.textContent = msg;
    cvToast.classList.add('is-visible');
    clearTimeout(cvToastTimer);
    cvToastTimer = setTimeout(() => cvToast.classList.remove('is-visible'), 1900);
  };

  document.querySelectorAll('.cv-copy-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const value = btn.getAttribute('data-copy');
      const label = btn.getAttribute('data-copy-label') || 'Copied!';
      const done = () => {
        btn.classList.add('is-copied');
        showToast(`${label} ✓`);
        setTimeout(() => btn.classList.remove('is-copied'), 1500);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done).catch(() => showToast(value));
      } else {
        const ta = document.createElement('textarea');
        ta.value = value;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
        done();
      }
    });
  });

  // Print / Save PDF
  const triggerPrint = () => {
    document.body.classList.add('cv-printing');
    window.print();
    setTimeout(() => document.body.classList.remove('cv-printing'), 300);
  };

  if (printCvBtn) printCvBtn.addEventListener('click', triggerPrint);
  if (footerPrintCvBtn) footerPrintCvBtn.addEventListener('click', triggerPrint);
  window.addEventListener('afterprint', () => document.body.classList.remove('cv-printing'));
});
