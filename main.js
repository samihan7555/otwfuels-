/* =========================================================
   OTW FUELS – Main JavaScript
   Handles: SPA routing, scroll animations, gallery, forms,
            floating buttons, counter animation, mobile nav
   ========================================================= */

'use strict';

/* ─── PAGE ROUTING ─── */
const pages = ['home', 'about', 'services', 'sectors', 'gallery', 'contact', 'order'];

function showPage(id, updateHash = true) {
  // Validate page id
  if (!pages.includes(id)) id = 'home';

  // Hide all pages
  pages.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (el) el.classList.remove('active');
  });

  // Show target page
  const target = document.getElementById('page-' + id);
  if (target) target.classList.add('active');

  // Update nav active state
  pages.forEach(p => {
    const link = document.getElementById('nl-' + p);
    if (link) link.classList.toggle('active', p === id);
  });

  // Update URL hash so refresh restores the same page
  if (updateHash) {
    history.replaceState(null, '', id === 'home' ? '#' : '#' + id);
  }

  // Scroll to top
  window.scrollTo({ top: 0, behavior: 'smooth' });

  // Trigger reveal for the new page
  setTimeout(triggerReveal, 100);

  // Build gallery grid when gallery page opens
  if (id === 'gallery') buildGallery();

  // Animate counters on home page
  if (id === 'home') animateCounters();
}

// ─── Restore page from URL hash on load / back-forward ───
function restorePageFromHash() {
  const hash = window.location.hash.replace('#', '').trim();
  const page = pages.includes(hash) ? hash : 'home';
  showPage(page, false); // false = don't re-write hash on init
}

// Run on initial load
restorePageFromHash();

// Also handle browser back/forward buttons
window.addEventListener('popstate', restorePageFromHash);


/* ─── NAVBAR SCROLL EFFECT ─── */
const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => {
  if (navbar) navbar.classList.toggle('scrolled', window.scrollY > 60);
  const fabTop = document.getElementById('fabTop');
  if (fabTop) fabTop.classList.toggle('show', window.scrollY > 400);
}, { passive: true });

/* ─── TRUCK SCROLL ANIMATION ─── */
(function initTruckScroll() {
  const truck = document.getElementById('scroll-truck');
  if (!truck) return;

  let rafId = null;

  function animateTruck() {
    const hero = document.getElementById('hero');
    if (!hero) return;

    const heroH = hero.offsetHeight;
    const scrollY = window.scrollY;

    // Progress: 0 = top of hero, 1 = mostly scrolled
    const progress = Math.min(Math.max(scrollY / (heroH * 0.6), 0), 1);

    // Drive off to the right by shifting left % and fading out
    // base is 50% (centered), shift right means increasing left
    const leftPct = 50 + progress * 90; // 50% → 140% = drives off right
    const opacity = 1 - progress * 1.2;

    truck.style.left = leftPct + '%';
    truck.style.opacity = Math.max(opacity, 0);

    rafId = null;
  }

  window.addEventListener('scroll', () => {
    if (!rafId) rafId = requestAnimationFrame(animateTruck);
  }, { passive: true });

  // Run once on load to set initial state
  animateTruck();
})();


/* ─── MOBILE NAV ─── */
const mobileNav = document.getElementById('mobileNav');
const hamburger = document.getElementById('hamburger');
let mobileOpen = false;

function toggleMobileNav() {
  mobileOpen = !mobileOpen;
  if (mobileNav) mobileNav.classList.toggle('open', mobileOpen);
  if (hamburger) hamburger.classList.toggle('open', mobileOpen);
}

// Close mobile nav on outside click
document.addEventListener('click', (e) => {
  if (mobileOpen && !mobileNav.contains(e.target) && !hamburger.contains(e.target)) {
    mobileOpen = false;
    mobileNav.classList.remove('open');
    hamburger.classList.remove('open');
  }
});

/* ─── SCROLL REVEAL ─── */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

function triggerReveal() {
  const els = document.querySelectorAll('.reveal:not(.visible), .reveal-left:not(.visible), .reveal-right:not(.visible)');
  els.forEach(el => revealObserver.observe(el));
}

// Initial reveal on load
document.addEventListener('DOMContentLoaded', () => {
  triggerReveal();
  animateCounters();
  buildGallery();     // pre-build so grid is ready
});

/* ─── COUNTER ANIMATION ─── */
function animateCounters() {
  const counters = document.querySelectorAll('.stat-num[data-count]');
  counters.forEach(el => {
    const target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target)) return;
    let current = 0;
    const step = Math.ceil(target / 50) || 1;
    const interval = setInterval(() => {
      current = Math.min(current + step, target);
      el.textContent = current + (target >= 100 ? '+' : '');
      if (current >= target) clearInterval(interval);
    }, 30);
  });
}

/* ─── BACK TO TOP ─── */
function scrollToTop() {
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ─── GALLERY ─── */
const galleryItems = [
  { cat: 'tanker', icon: '🚛', label: 'OTW FUELS Tanker Fleet' },
  { cat: 'delivery', icon: '⛽', label: 'Factory Site Delivery' },
  { cat: 'tanker', icon: '🚛', label: 'Tanker Loading at Depot' },
  { cat: 'industrial', icon: '🏭', label: 'Industrial Fuel Supply' },
  { cat: 'delivery', icon: '🏗️', label: 'Construction Site Delivery' },
  { cat: 'team', icon: '👷', label: 'Our Expert Delivery Team' },
  { cat: 'tanker', icon: '🚛', label: 'Night Delivery Tanker' },
  { cat: 'industrial', icon: '⛏️', label: 'Mining Site Operations' },
  { cat: 'delivery', icon: '🌾', label: 'Agriculture Fuel Delivery' },
  { cat: 'team', icon: '🧑‍💼', label: 'Operations Management Team' },
  { cat: 'industrial', icon: '🏥', label: 'Hospital Emergency Supply' },
  { cat: 'tanker', icon: '🛻', label: 'Small Volume Delivery Unit' },
];

let currentFilter = 'all';

function buildGallery() {
  const grid = document.getElementById('galleryGrid');
  if (!grid || grid.innerHTML !== '') return; // already built

  galleryItems.forEach((item, i) => {
    const div = document.createElement('div');
    div.className = 'gallery-item reveal';
    div.setAttribute('data-cat', item.cat);
    div.style.transitionDelay = (i * 0.05) + 's';
    div.innerHTML = `
      <div class="gallery-placeholder">
        <div class="gp-icon">${item.icon}</div>
        <div class="gp-label">${item.label}</div>
      </div>
      <div class="gallery-overlay"><span>🔍</span></div>`;
    div.addEventListener('click', () => openLightbox(item));
    grid.appendChild(div);
  });

  setTimeout(triggerReveal, 50);
}

function filterGallery(cat, btn) {
  currentFilter = cat;
  // Update button states
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');

  // Filter items
  document.querySelectorAll('.gallery-item').forEach(item => {
    const match = cat === 'all' || item.getAttribute('data-cat') === cat;
    item.classList.toggle('hidden', !match);
    // Animate back in
    if (match) {
      item.style.animation = 'none';
      item.offsetHeight; // reflow
      item.style.animation = '';
    }
  });
}

/* ─── LIGHTBOX ─── */
function openLightbox(item) {
  const lb = document.getElementById('lightbox');
  const content = document.getElementById('lightboxContent');
  if (!lb || !content) return;
  content.innerHTML = `
    <div class="gallery-placeholder" style="padding:40px 20px;">
      <div class="gp-icon" style="font-size:5rem;">${item.icon}</div>
      <div class="gp-label" style="font-size:1rem;margin-top:1rem;">${item.label}</div>
    </div>`;
  lb.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  const lb = document.getElementById('lightbox');
  if (lb) lb.classList.remove('open');
  document.body.style.overflow = '';
}

// Close on backdrop click
document.addEventListener('DOMContentLoaded', () => {
  const lb = document.getElementById('lightbox');
  if (lb) lb.addEventListener('click', (e) => { if (e.target === lb) closeLightbox(); });
});

// Close on Escape key
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeLightbox();
});

/* ─── ORDER FORM ─── */
function submitOrder(e) {
  e.preventDefault();
  const fields = [
    { id: 'fname', errId: 'err-fname', check: v => v.trim().length >= 2 },
    { id: 'company', errId: 'err-company', check: v => v.trim().length >= 2 },
    { id: 'phone', errId: 'err-phone', check: v => /^[+\d\s\-()]{10,15}$/.test(v.trim()) },
    { id: 'quantity', errId: 'err-quantity', check: v => !isNaN(parseFloat(v)) && parseFloat(v) >= 100 },
    { id: 'location', errId: 'err-location', check: v => v.trim().length >= 4 },
    { id: 'delivery-time', errId: 'err-delivery-time', check: v => v !== '' },
  ];

  let valid = true;
  fields.forEach(({ id, errId, check }) => {
    const input = document.getElementById(id);
    const errEl = document.getElementById(errId);
    const ok = check(input ? input.value : '');
    if (input) input.classList.toggle('error', !ok);
    if (errEl) errEl.classList.toggle('show', !ok);
    if (!ok) valid = false;
  });

  if (!valid) return;

  // Disable button and show loading state
  const btn = e.target.querySelector('.form-submit');
  if (btn) { btn.textContent = 'Sending…'; btn.disabled = true; }

  // Collect form data
  const payload = {
    _subject: '🛢️ New Fuel Order – OTW FUELS',
    Name: document.getElementById('fname').value,
    Company: document.getElementById('company').value,
    Phone: document.getElementById('phone').value,
    'Client Email': document.getElementById('cemail').value || 'Not provided',
    'Quantity Required (Litres)': document.getElementById('quantity').value + ' Litres',
    'Delivery Location': document.getElementById('location').value,
    'Preferred Delivery Time': document.getElementById('delivery-time').value,
    'Industry Sector': document.getElementById('sector').value || 'Not specified',
    'Additional Notes': document.getElementById('notes').value || 'None',
  };

  // Send to FormSubmit.co
  fetch('https://formsubmit.co/ajax/samagare7555@gmail.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(res => res.json())
    .then(() => {
      const form = document.getElementById('orderForm');
      const msg = document.getElementById('successMsg');
      if (form) form.style.display = 'none';
      if (msg) msg.classList.add('show');
    })
    .catch(() => {
      if (btn) { btn.textContent = '⚡ Submit Fuel Order'; btn.disabled = false; }
      alert('Could not send. Please call us at +91 88229 97711.');
    });
}

function resetForm() {
  const form = document.getElementById('orderForm');
  const msg = document.getElementById('successMsg');
  if (form) { form.reset(); form.style.display = ''; }
  if (msg) msg.classList.remove('show');
  // Clear error states
  document.querySelectorAll('.form-group input, .form-group select, .form-group textarea')
    .forEach(el => el.classList.remove('error'));
  document.querySelectorAll('.form-error').forEach(el => el.classList.remove('show'));
}

/* ─── CONTACT FORM ─── */
function submitContact(e) {
  e.preventDefault();
  const name = document.getElementById('cname');
  const contact = document.getElementById('ccontact');
  const msg = document.getElementById('cmsg');

  if (!name?.value.trim() || !contact?.value.trim() || !msg?.value.trim()) {
    alert('Please fill in all fields before sending.');
    return;
  }

  const btn = e.target.querySelector('button[type="submit"]');
  if (btn) { btn.textContent = 'Sending…'; btn.disabled = true; }

  const payload = {
    _subject: '📩 New Message – OTW FUELS Website',
    Name: name.value,
    Contact: contact.value,
    Message: msg.value,
  };

  fetch('https://formsubmit.co/ajax/samagare7555@gmail.com', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
    body: JSON.stringify(payload)
  })
    .then(res => res.json())
    .then(() => {
      const successEl = document.getElementById('contactSuccess');
      if (e.target) e.target.style.display = 'none';
      if (successEl) successEl.classList.add('show');
    })
    .catch(() => {
      if (btn) { btn.textContent = 'Send Message →'; btn.disabled = false; }
      alert('Could not send. Please email us at otwfuels@gmail.com');
    });
}

/* ─── INLINE VALIDATION (live) ─── */
document.addEventListener('DOMContentLoaded', () => {
  ['fname', 'company', 'phone', 'cemail', 'quantity', 'location', 'delivery-time'].forEach(id => {
    const el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('input', () => {
      el.classList.remove('error');
      const errEl = document.getElementById('err-' + id);
      if (errEl) errEl.classList.remove('show');
    });
  });
});
