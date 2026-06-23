/* ================================================
   NAM DINH TRAVEL - Main JavaScript
   Handles: API fetching, rendering, interactions
   ================================================ */

const API_BASE = '/api';

/* ─── Utility Functions ─── */
const $ = (sel, parent = document) => parent.querySelector(sel);
const $$ = (sel, parent = document) => [...parent.querySelectorAll(sel)];

function debounce(fn, delay = 300) {
  let t;
  return (...args) => { clearTimeout(t); t = setTimeout(() => fn(...args), delay); };
}

async function fetchAPI(endpoint) {
  try {
    const res = await fetch(API_BASE + endpoint);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch (err) {
    console.error('API Error:', endpoint, err);
    return null;
  }
}

/* ─── Emoji icon mapping for people ─── */
const categoryEmoji = {
  'Anh hùng': '⚔️',
  'Vua Trần': '👑',
  'Văn học': '📝',
  'Khoa học': '🔬',
  'Nghệ thuật': '🎵',
};

/* ─── Star rating generator ─── */
function renderStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let html = '';
  for (let i = 0; i < full; i++) html += '⭐';
  if (half) html += '✨';
  return html;
}

/* ─── Month mapping ─── */
const monthNames = ['', 'Tháng 1', 'Tháng 2', 'Tháng 3', 'Tháng 4', 'Tháng 5', 'Tháng 6',
  'Tháng 7', 'Tháng 8', 'Tháng 9', 'Tháng 10', 'Tháng 11', 'Tháng 12'];

/* ─── Loading HTML ─── */
const loadingHTML = `<div class="loading"><div class="loading-dot"></div><div class="loading-dot"></div><div class="loading-dot"></div></div>`;

/* ─── Placeholder image SVG as data URI ─── */
function getPlaceholderImg(emoji, label, width = 400, height = 220) {
  const colors = {
    tamlinh: ['#1a0a00', '#3d1c00'],
    thiennhien: ['#041a04', '#0a3d0a'],
    bien: ['#00091a', '#001a3d'],
    dichkhac: ['#1a001a', '#3d003d'],
    default: ['#1a1000', '#3d2500'],
  };
  return emoji;
}

/* ======================================
   NAVBAR
   ====================================== */
function initNavbar() {
  const navbar = $('#navbar');
  const hamburger = $('#hamburger');
  const navLinks = $('#navLinks');

  // Scroll effect
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  }, { passive: true });

  // Hamburger toggle
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
    hamburger.classList.toggle('open');
  });

  // Close mobile menu on link click
  $$('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger.classList.remove('open');
    });
  });

  // Active link on scroll
  const sections = $$('section[id]');
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        $$('.nav-links a').forEach(a => a.classList.remove('active-nav'));
        const link = $(`.nav-links a[href="#${entry.target.id}"]`);
        if (link) link.style.color = 'var(--gold-light)';
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
}

/* ======================================
   PARTICLES
   ====================================== */
function initParticles() {
  const container = $('#particles');
  if (!container) return;

  const count = window.innerWidth > 768 ? 40 : 20;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 1;
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      bottom: ${Math.random() * 20}%;
      width: ${size}px;
      height: ${size}px;
      --dur: ${Math.random() * 8 + 5}s;
      --delay: ${Math.random() * 8}s;
      opacity: ${Math.random() * 0.6 + 0.2};
    `;
    container.appendChild(p);
  }
}

/* ======================================
   COUNTER ANIMATION
   ====================================== */
function animateCounter(el, target, suffix = '') {
  const duration = 2000;
  const start = performance.now();
  const startVal = 0;

  function update(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const current = Math.floor(eased * target);
    el.textContent = current.toLocaleString('vi-VN') + suffix;
    if (progress < 1) requestAnimationFrame(update);
    else el.textContent = target.toLocaleString('vi-VN') + suffix;
  }

  requestAnimationFrame(update);
}

function initCounters() {
  const counterEls = $$('[data-count]', $('#heroStats'));
  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = 'true';
        const target = parseInt(entry.target.dataset.count);
        animateCounter(entry.target, target, '+');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });

  counterEls.forEach(el => obs.observe(el));
}

/* ======================================
   SCROLL REVEAL
   ====================================== */
function initScrollReveal() {
  const elements = $$('.reveal');
  const obs = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        setTimeout(() => entry.target.classList.add('visible'), i * 80);
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  elements.forEach(el => obs.observe(el));
}

/* ======================================
   SEARCH FUNCTIONALITY
   ====================================== */
function initSearch() {
  const searchBtn = $('#searchBtn');
  const searchOverlay = $('#searchOverlay');
  const searchInput = $('#searchInput');
  const searchClose = $('#searchClose');
  const searchResults = $('#searchResults');

  function openSearch() {
    searchOverlay.classList.add('active');
    setTimeout(() => searchInput.focus(), 150);
  }

  function closeSearch() {
    searchOverlay.classList.remove('active');
    searchInput.value = '';
    searchResults.style.display = 'none';
    searchResults.innerHTML = '';
  }

  searchBtn.addEventListener('click', openSearch);
  searchClose.addEventListener('click', closeSearch);
  searchOverlay.addEventListener('click', (e) => {
    if (e.target === searchOverlay) closeSearch();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSearch();
    if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
      e.preventDefault();
      openSearch();
    }
  });

  const doSearch = debounce(async (query) => {
    if (!query.trim()) {
      searchResults.style.display = 'none';
      return;
    }

    searchResults.style.display = 'block';
    searchResults.innerHTML = loadingHTML;

    const result = await fetchAPI(`/search?q=${encodeURIComponent(query)}`);
    if (!result || !result.success) {
      searchResults.innerHTML = '<div class="search-empty">Lỗi tìm kiếm. Vui lòng thử lại.</div>';
      return;
    }

    if (result.data.length === 0) {
      searchResults.innerHTML = `<div class="search-empty">🔍 Không tìm thấy kết quả cho "<strong>${query}</strong>"</div>`;
      return;
    }

    searchResults.innerHTML = result.data.map(item => `
      <div class="search-result-item" onclick="scrollToSection(event, '${item.type}')">
        <div class="search-result-type">${item.type_label || ''}</div>
        <div class="search-result-name">${item.name}</div>
        <div class="search-result-desc">${item.description || ''}</div>
      </div>
    `).join('');
  }, 400);

  searchInput.addEventListener('input', (e) => doSearch(e.target.value));
}

function scrollToSection(e, type) {
  const map = {
    attraction: '#attractions',
    cuisine: '#cuisine',
    festival: '#festivals',
    person: '#people',
  };
  const target = map[type] || '#overview';
  document.querySelector(target)?.scrollIntoView({ behavior: 'smooth' });
  $('#searchOverlay').classList.remove('active');
}

/* ======================================
   LOAD OVERVIEW
   ====================================== */
async function loadOverview() {
  const result = await fetchAPI('/overview');
  if (!result?.success) return;

  const data = result.data;
  const factsGrid = $('#factsGrid');
  const overviewContent = $('#overviewContent');

  // Render facts grid
  factsGrid.innerHTML = data.key_facts.map(fact => `
    <div class="fact-card reveal">
      <div class="fact-icon">${fact.icon}</div>
      <div class="fact-value">${fact.value}</div>
      <div class="fact-unit">${fact.unit}</div>
      <div class="fact-label">${fact.label}</div>
    </div>
  `).join('');

  // Render overview content
  overviewContent.innerHTML = `
    <div class="overview-text">
      <h3>🌾 Về Nam Định</h3>
      <p>${data.history_summary}</p>
      <p>
        Nam Định có diện tích tự nhiên <strong style="color:var(--gold)">${data.area.toLocaleString('vi-VN')} km²</strong>,
        dân số <strong style="color:var(--gold)">${(data.population / 1000000).toFixed(2)} triệu người</strong>,
        gồm 1 thành phố và ${data.districts - 1} huyện.
        Tỉnh lỵ là <strong style="color:var(--gold)">${data.capital}</strong>.
      </p>
      <p>Cách thủ đô Hà Nội khoảng <strong style="color:var(--gold)">${data.distance_hanoi} km</strong> về phía Nam, Nam Định là điểm đến thuận tiện cho du khách khắp nơi.</p>
    </div>
    <div>
      <h3 style="font-family:'Playfair Display',serif;color:var(--gold-light);font-size:1.4rem;margin-bottom:1rem;">
        🏙️ Các đơn vị hành chính
      </h3>
      <div class="admin-list">
        <span class="admin-tag" style="border-color:var(--gold-dark);color:var(--gold-light);">
          🏙️ ${data.capital}
        </span>
        ${data.administrative.districts.map(d => `<span class="admin-tag">📍 Huyện ${d}</span>`).join('')}
      </div>
    </div>
  `;

  // Trigger reveal for new elements
  initScrollReveal();
}

/* ======================================
   LOAD HISTORY TIMELINE
   ====================================== */
const timelineEmoji = ['🏰', '⚔️', '👑', '🏭', '🎖️', '🌱'];

async function loadHistory() {
  const result = await fetchAPI('/overview');
  if (!result?.success) return;

  const timeline = $('#historyTimeline');
  const items = result.data.history_timeline;

  timeline.innerHTML = items.map((item, i) => `
    <div class="timeline-item reveal">
      ${i % 2 === 0 ? `
        <div class="timeline-content">
          <div class="timeline-year">${item.year}</div>
          <div class="timeline-title">${item.title}</div>
          <div class="timeline-desc">${item.description}</div>
        </div>
        <div class="timeline-dot">${timelineEmoji[i] || '📌'}</div>
        <div class="timeline-empty"></div>
      ` : `
        <div class="timeline-empty"></div>
        <div class="timeline-dot">${timelineEmoji[i] || '📌'}</div>
        <div class="timeline-content">
          <div class="timeline-year">${item.year}</div>
          <div class="timeline-title">${item.title}</div>
          <div class="timeline-desc">${item.description}</div>
        </div>
      `}
    </div>
  `).join('');

  initScrollReveal();
}

/* ======================================
   LOAD ATTRACTIONS
   ====================================== */
function renderAttractionCard(item) {
  return `
    <div class="attraction-card reveal" data-category="${item.category}">
      <div class="attraction-img-wrap">
        <div class="attraction-img-placeholder" style="
          width:100%;height:220px;
          background: linear-gradient(135deg, #1a0a00, #3d1c00);
          display:flex;align-items:center;justify-content:center;
          font-size:5rem;
        ">${getCategoryEmoji(item.category)}</div>
        <div class="attraction-badge">${item.category_label}</div>
        <div class="attraction-rating">⭐ ${item.rating}</div>
      </div>
      <div class="attraction-body">
        <h3>${item.name}</h3>
        <div class="attraction-location">📍 ${item.location}</div>
        <div class="attraction-desc">${item.description}</div>
        <div class="attraction-highlights">
          ${item.highlights.map(h => `<span class="highlight-tag">${h}</span>`).join('')}
        </div>
        <div style="margin-top:1rem;font-size:0.82rem;color:var(--text-muted);">
          🕐 Thời điểm đẹp: <span style="color:var(--gold)">${item.best_time}</span>
          &nbsp;|&nbsp; 👣 ${item.visits_per_year}
        </div>
      </div>
    </div>
  `;
}

function getCategoryEmoji(cat) {
  const map = { tamlinh: '⛩️', thiennhien: '🌿', bien: '🌊', dichkhac: '🏛️' };
  return map[cat] || '📍';
}

async function loadAttractions(category = 'all') {
  const grid = $('#attractionsGrid');
  grid.innerHTML = loadingHTML;

  const url = category === 'all' ? '/attractions' : `/attractions?category=${category}`;
  const result = await fetchAPI(url);

  if (!result?.success) {
    grid.innerHTML = '<p style="color:var(--text-muted);padding:2rem;text-align:center;">Không thể tải dữ liệu.</p>';
    return;
  }

  if (result.data.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-muted);padding:2rem;text-align:center;">Không có địa danh trong danh mục này.</p>';
    return;
  }

  grid.innerHTML = result.data.map(renderAttractionCard).join('');
  initScrollReveal();
}

function initAttractionFilters() {
  const tabs = $$('.filter-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      loadAttractions(tab.dataset.filter);
    });
  });
}

/* ======================================
   LOAD FESTIVALS
   ====================================== */
const significanceColor = {
  'Quốc gia – UNESCO': '#c9983a',
  'Quốc gia': '#e5b54d',
  'Tỉnh': '#8b9ca0',
  'Địa phương': '#6b7c80',
};

async function loadFestivals() {
  const grid = $('#festivalsGrid');
  const result = await fetchAPI('/festivals');

  if (!result?.success) {
    grid.innerHTML = '<p style="color:var(--text-muted);padding:2rem;text-align:center;">Không thể tải dữ liệu.</p>';
    return;
  }

  grid.innerHTML = result.data.map(item => `
    <div class="festival-card reveal">
      <div class="festival-month">📅 ${monthNames[item.month]} (âm lịch)</div>
      <h3>${item.name}</h3>
      <div class="festival-location">📍 ${item.location}</div>
      <div class="festival-desc">${item.description}</div>
      <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-top:0.5rem;">
        ${item.highlights.map(h => `<span class="highlight-tag">${h}</span>`).join('')}
      </div>
      <div style="display:flex;align-items:center;justify-content:space-between;margin-top:0.5rem;">
        <span class="festival-significance" style="color:${significanceColor[item.significance] || '#c9983a'}">
          🏅 ${item.significance}
        </span>
        <span style="font-size:0.8rem;color:var(--text-muted)">⏱️ ${item.duration}</span>
      </div>
    </div>
  `).join('');

  initScrollReveal();
}

/* ======================================
   LOAD CUISINE
   ====================================== */
async function loadCuisine() {
  const grid = $('#cuisineGrid');
  const result = await fetchAPI('/cuisine');

  if (!result?.success) {
    grid.innerHTML = '<p style="color:var(--text-muted);padding:2rem;text-align:center;">Không thể tải dữ liệu.</p>';
    return;
  }

  const foodEmojis = { 'Món chính': '🍜', 'Bánh truyền thống': '🥮', 'Đặc sản': '🎁', 'Hải sản': '🦐', 'Gia vị đặc sản': '🧂' };

  grid.innerHTML = result.data.map(item => `
    <div class="cuisine-card reveal">
      <div class="cuisine-img-wrap">
        <div style="
          width:100%;height:200px;
          background:linear-gradient(135deg,#1a0800,#3d1a00);
          display:flex;align-items:center;justify-content:center;
          font-size:6rem;
        ">${foodEmojis[item.type] || '🍽️'}</div>
        ${item.is_specialty ? '<div class="cuisine-specialty-badge">🏅 Đặc sản</div>' : ''}
      </div>
      <div class="cuisine-body">
        <div class="cuisine-type">${item.type}</div>
        <h3>${item.name}</h3>
        <div class="cuisine-desc">${item.description}</div>
        <div style="font-size:0.82rem;color:var(--text-muted);margin-top:0.5rem;">
          📍 ${item.where_to_eat}
        </div>
        <div class="cuisine-price">💰 ${item.price_range}</div>
      </div>
    </div>
  `).join('');

  initScrollReveal();
}

/* ======================================
   LOAD CRAFTS
   ====================================== */
async function loadCrafts() {
  const grid = $('#craftsGrid');
  const result = await fetchAPI('/crafts');

  if (!result?.success) {
    grid.innerHTML = '<p style="color:var(--text-muted);padding:2rem;text-align:center;">Không thể tải dữ liệu.</p>';
    return;
  }

  grid.innerHTML = result.data.map(item => `
    <div class="craft-card reveal">
      <div class="craft-workers">
        <strong>${item.workers}</strong>
        thợ nghề
      </div>
      <div class="craft-icon-wrap">${item.icon}</div>
      <h3>${item.name}</h3>
      <div class="craft-location">📍 ${item.location}</div>
      <div class="craft-established">🕰️ Hình thành: ${item.established}</div>
      <div class="craft-desc">${item.description}</div>
      <div class="craft-products">
        ${item.products.map(p => `<span class="craft-product-tag">${p}</span>`).join('')}
      </div>
    </div>
  `).join('');

  initScrollReveal();
}

/* ======================================
   LOAD PEOPLE
   ====================================== */
async function loadPeople() {
  const grid = $('#peopleGrid');
  const result = await fetchAPI('/people');

  if (!result?.success) {
    grid.innerHTML = '<p style="color:var(--text-muted);padding:2rem;text-align:center;">Không thể tải dữ liệu.</p>';
    return;
  }

  grid.innerHTML = result.data.map(item => `
    <div class="person-card reveal">
      <div class="person-avatar">
        ${categoryEmoji[item.category] || '👤'}
      </div>
      <div class="person-info">
        <div class="person-category">${item.category}</div>
        <div class="person-name">${item.name}</div>
        <div class="person-period">${item.period}</div>
        <div class="person-title">${item.title}</div>
        <div class="person-achievement">🏆 ${item.achievement}</div>
        <div class="person-desc">${item.description}</div>
      </div>
    </div>
  `).join('');

  initScrollReveal();
}

/* ======================================
   CONTACT FORM
   ====================================== */
function initContactForm() {
  const form = $('#contactForm');
  const submitBtn = $('#formSubmit');
  const formMessage = $('#formMessage');

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const name = $('#contactName').value.trim();
    const email = $('#contactEmail').value.trim();
    const phone = $('#contactPhone').value.trim();
    const subject = $('#contactSubject').value;
    const message = $('#contactMessage').value.trim();

    if (!name || !email || !message) {
      showFormMessage('error', '⚠️ Vui lòng điền đầy đủ: Họ tên, Email và Nội dung.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '⏳ Đang gửi...';
    formMessage.style.display = 'none';
    formMessage.className = 'form-message';

    try {
      const res = await fetch(API_BASE + '/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, subject, message }),
      });

      const data = await res.json();

      if (data.success) {
        showFormMessage('success', '✅ ' + data.message);
        form.reset();
      } else {
        showFormMessage('error', '❌ ' + (data.message || 'Có lỗi xảy ra. Vui lòng thử lại.'));
      }
    } catch (err) {
      showFormMessage('error', '❌ Không thể kết nối đến máy chủ. Vui lòng thử lại sau.');
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = '✉️ Gửi tin nhắn';
    }
  });

  function showFormMessage(type, text) {
    formMessage.className = `form-message ${type}`;
    formMessage.textContent = text;
    formMessage.style.display = 'block';
    formMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

/* ======================================
   BACK TO TOP
   ====================================== */
function initBackToTop() {
  const btn = $('#back-to-top');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ======================================
   SMOOTH SCROLL for nav links
   ====================================== */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(link => {
    link.addEventListener('click', (e) => {
      const target = document.querySelector(link.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 70; // navbar height
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ======================================
   HERO BACKGROUND GRADIENT ANIMATION
   ====================================== */
function initHeroBgAnimation() {
  const hero = $('#hero');
  document.addEventListener('mousemove', debounce((e) => {
    const x = (e.clientX / window.innerWidth) * 100;
    const y = (e.clientY / window.innerHeight) * 100;
    const bg = hero.querySelector('.hero-bg');
    if (bg) {
      bg.style.background = `
        radial-gradient(ellipse at ${x}% ${y}%, rgba(139,26,26,0.25) 0%, transparent 60%),
        radial-gradient(ellipse at ${100-x}% ${100-y}%, rgba(201,152,58,0.15) 0%, transparent 50%),
        radial-gradient(ellipse at 50% 100%, rgba(10,8,5,0.8) 0%, transparent 50%),
        linear-gradient(180deg, rgba(10,8,5,0.3) 0%, rgba(10,8,5,0.7) 70%, var(--bg-dark) 100%)
      `;
    }
  }, 50));
}

/* ======================================
   INITIALIZE ALL
   ====================================== */
async function init() {
  // UI Interactions (instant)
  initNavbar();
  initParticles();
  initScrollReveal();
  initSearch();
  initContactForm();
  initBackToTop();
  initSmoothScroll();
  initAttractionFilters();
  initCounters();
  initHeroBgAnimation();

  // Load data from API (parallel)
  await Promise.all([
    loadOverview(),
    loadHistory(),
    loadAttractions(),
    loadFestivals(),
    loadCuisine(),
    loadCrafts(),
    loadPeople(),
  ]);

  // Re-init scroll reveal after all content loaded
  initScrollReveal();

  console.log('%c🏛️ Nam Định Travel Website', 'color:#c9983a;font-size:1.5em;font-weight:bold;');
  console.log('%cDạy người ta yêu thêm quê hương Nam Định!', 'color:#b8a488;font-size:1em;');
}

// Start when DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
