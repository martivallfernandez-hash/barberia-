/* =============================================
   Club Navalha — main.js
   ============================================= */

// ── Stripe (test mode) ──
const STRIPE_PK = 'pk_test_51PLACEHOLDER_REPLACE_WITH_YOUR_KEY';
let stripe = null;

try {
  if (typeof Stripe !== 'undefined') {
    stripe = Stripe(STRIPE_PK);
  }
} catch (e) {
  console.warn('Stripe no cargado — modo demo.');
}

// ── Navbar scroll effect ──
const navbar = document.getElementById('navbar');

window.addEventListener('scroll', () => {
  if (window.scrollY > 40) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}, { passive: true });

// ── Intersection Observer — fade-in animations ──
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

document.addEventListener('DOMContentLoaded', () => {
  // Trigger hero elements on load
  setTimeout(() => {
    document.querySelectorAll('.hero .fade-in').forEach(el => el.classList.add('visible'));
  }, 150);

  // Observe all other fade-in elements
  document.querySelectorAll('.fade-in:not(.hero .fade-in)').forEach(el => observer.observe(el));

  // Stats counter animation
  animateCounters();
});

// ── Counter animation ──
function animateCounters() {
  const statNums = document.querySelectorAll('.stat-number');

  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      const text = el.textContent;

      if (text.includes('127')) animateCount(el, 0, 127, '', '');
      else if (text.includes('4.9')) animateCount(el, 4.0, 4.9, '', '★', true);
      else if (text.includes('0')) {
        // Static
      }

      counterObserver.unobserve(el);
    });
  }, { threshold: 0.5 });

  statNums.forEach(el => counterObserver.observe(el));
}

function animateCount(el, from, to, prefix, suffix, isFloat = false) {
  const duration = 1200;
  const start = performance.now();

  function step(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = from + (to - from) * eased;
    el.textContent = prefix + (isFloat ? value.toFixed(1) : Math.floor(value)) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

// ── Modal ──
let currentPlan = '';
let currentPrice = '';

function openModal(plan, price) {
  currentPlan = plan;
  currentPrice = price;

  document.getElementById('modal-plan-label').textContent = `Plan ${plan}`;
  document.getElementById('modal-price-display').textContent = `${price}€/mes`;

  const overlay = document.getElementById('modal-overlay');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';

  // Focus first input for accessibility
  setTimeout(() => {
    const nameInput = document.getElementById('input-name');
    if (nameInput) nameInput.focus();
  }, 300);
}

function closeModal() {
  const overlay = document.getElementById('modal-overlay');
  overlay.classList.remove('open');
  document.body.style.overflow = '';
}

// Close modal on overlay click
document.getElementById('modal-overlay').addEventListener('click', function (e) {
  if (e.target === this) closeModal();
});

// Close on ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

// ── Checkout handler ──
function handleCheckout() {
  const name = document.getElementById('input-name').value.trim();
  const email = document.getElementById('input-email').value.trim();

  if (!name) {
    shakeField('input-name');
    return;
  }

  if (!email || !isValidEmail(email)) {
    shakeField('input-email');
    return;
  }

  const btn = document.getElementById('btn-checkout');
  btn.disabled = true;
  btn.innerHTML = `
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="animation:spin 0.8s linear infinite"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>
    Procesando...
  `;

  // Simulate payment processing (DEMO)
  setTimeout(() => {
    // In production: call your backend to create a PaymentIntent, then stripe.confirmCardPayment(...)
    // For demo: redirect directly to success page
    window.location.href = `success.html?plan=${encodeURIComponent(currentPlan)}&price=${encodeURIComponent(currentPrice)}`;
  }, 1800);
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function shakeField(id) {
  const input = document.getElementById(id);
  input.style.borderColor = '#e05a5a';
  input.style.animation = 'shake 0.35s ease';

  setTimeout(() => {
    input.style.animation = '';
  }, 400);

  input.focus();
}

// ── CSS animation for spinner ──
const style = document.createElement('style');
style.textContent = `
  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }
  @keyframes shake {
    0%, 100% { transform: translateX(0); }
    20% { transform: translateX(-6px); }
    40% { transform: translateX(6px); }
    60% { transform: translateX(-4px); }
    80% { transform: translateX(4px); }
  }
`;
document.head.appendChild(style);

// ── Smooth anchor scroll ──
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (!target) return;
    e.preventDefault();
    const offset = 80;
    const top = target.getBoundingClientRect().top + window.scrollY - offset;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});
