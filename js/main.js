/* ══════════════════════════════════════════
   MINDWHIZ — main.js
   ══════════════════════════════════════════ */

/* ─── NAV SCROLL ─── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  navbar.classList.toggle('scrolled', window.scrollY > 60);
}, { passive: true });

/* ─── HAMBURGER MENU ─── */
const navLinksEl  = document.getElementById('navLinks');
const hamburgerEl = document.getElementById('hamburger');

function toggleMenu() {
  const isOpen = navLinksEl.classList.toggle('open');
  hamburgerEl.classList.toggle('active', isOpen);
  hamburgerEl.setAttribute('aria-expanded', String(isOpen));
  document.body.style.overflow = isOpen ? 'hidden' : '';
}

// Close on any link click
document.querySelectorAll('.nav-links a').forEach(a => {
  a.addEventListener('click', closeMenu);
});

// Close on outside click
document.addEventListener('click', e => {
  if (
    navLinksEl.classList.contains('open') &&
    !navLinksEl.contains(e.target) &&
    !hamburgerEl.contains(e.target)
  ) closeMenu();
});

// Close on Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    closeMenu();
    closeLightbox();
  }
});

// Close on resize to desktop
window.addEventListener('resize', () => {
  if (window.innerWidth > 900) closeMenu();
}, { passive: true });

function closeMenu() {
  navLinksEl.classList.remove('open');
  hamburgerEl.classList.remove('active');
  hamburgerEl.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

/* ─── SCROLL SPY ─── */
const navAnchors = Array.from(document.querySelectorAll('.nav-links a[href*="#"]'));
const allSections = Array.from(document.querySelectorAll('section[id]'));

const visibleRatios = new Map();

function updateActiveNav() {
  let bestId = '';
  let bestRatio = 0;
  allSections.forEach(s => {
    const r = visibleRatios.get(s.id) || 0;
    if (r > bestRatio) { bestRatio = r; bestId = s.id; }
  });
  navAnchors.forEach(a => {
    const hash = (a.getAttribute('href') || '').replace(/^.*#/, '');
    a.classList.toggle('active', hash === bestId);
  });
}

new IntersectionObserver((entries) => {
  entries.forEach(e => visibleRatios.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
  updateActiveNav();
}, { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.5, 0.75, 1] }).observe;

allSections.forEach(s => {
  new IntersectionObserver((entries) => {
    entries.forEach(e => visibleRatios.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0));
    updateActiveNav();
  }, { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.5, 0.75, 1] }).observe(s);
});

/* ─── SCROLL REVEAL ─── */
const revealObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revealObs.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

/* ─── COUNTER ANIMATION ─── */
function animCount(id, target, duration) {
  const el = document.getElementById(id);
  if (!el) return;
  let v = 0;
  const step = target / (duration / 16);
  const t = setInterval(() => {
    v = Math.min(v + step, target);
    el.textContent = Math.floor(v);
    if (v >= target) { el.textContent = target; clearInterval(t); }
  }, 16);
}
const statsEl = document.querySelector('.hero-stats');
if (statsEl) {
  new IntersectionObserver(entries => {
    if (entries[0].isIntersecting) {
      animCount('cnt1', 300, 1800);
      animCount('cnt2', 5000, 2000);
      animCount('cnt3', 500, 1600);
      animCount('cnt4', 10, 1200);
      entries[0].target._obs?.disconnect();
    }
  }, { threshold: 0.5 }).observe(statsEl);
}

/* ─── LIGHTBOX ─── */
function openLightbox(src) {
  const img = document.getElementById('lbImg');
  const box = document.getElementById('lightbox');
  if (!img || !box) return;
  img.src = src;
  box.classList.add('active');
  document.body.style.overflow = 'hidden';
}
function closeLightbox() {
  const box = document.getElementById('lightbox');
  if (!box) return;
  box.classList.remove('active');
  if (!navLinksEl.classList.contains('open')) {
    document.body.style.overflow = '';
  }
}

/* ─── CONTACT FORM ─── */
const contactForm = document.getElementById('contactForm');
if (contactForm) {
  contactForm.addEventListener('submit', async function(e) {
    e.preventDefault();
    const btn = document.getElementById('submitBtn');
    const msg = document.getElementById('formMsg');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    msg.className = 'form-msg';
    msg.style.display = 'none';
    try {
      const res  = await fetch('php/contact.php', { method: 'POST', body: new FormData(contactForm) });
      const data = await res.json();
      if (data.success) {
        msg.textContent = 'Thank you! Your message has been sent. We will contact you shortly.';
        msg.className   = 'form-msg success';
        contactForm.reset();
      } else {
        msg.textContent = data.message || 'Something went wrong. Please call 9998196890.';
        msg.className   = 'form-msg error';
      }
    } catch {
      msg.textContent = 'Connection error. Please call 9998196890 or email info@Mindwhiz.in';
      msg.className   = 'form-msg error';
    }
    msg.style.display = 'block';
    btn.textContent   = 'Send Message';
    btn.disabled      = false;
  });
}
