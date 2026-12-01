import './style.css';
import { levels, why, steps, caseFiles, workedWith, plans, plansNote, tools, testimonials, needs, site, faqs } from './content.js';
import { formatINR, buildWhatsAppUrl, buildWhatsAppMessage } from './util.js';

const params = new URLSearchParams(location.search);
const SELFTEST = params.get('selftest') === '1';
const NOWEBGL = params.get('nowebgl') === '1';
const REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Render dynamic sections into existing HTML mounts ---------- */

function el(html) {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
}

// Levels
const levelList = document.getElementById('level-list');
if (levelList) {
  levels.forEach((lv, i) => {
    levelList.append(el(`
      <div class="level-node reveal" data-level="${i}">
        <div class="level-pin"><span>${i < 4 ? i + 1 : 'B'}</span></div>
        <div class="sticker level-card">
          <h3>${lv.num} ${lv.title}</h3>
          <ul>${lv.bullets.map((b) => `<li>${b}</li>`).join('')}</ul>
        </div>
      </div>
    `));
  });
}

// Why
const whyGrid = document.getElementById('why-grid');
if (whyGrid) {
  const skins = ['', 'sticker--mango', 'sticker--lagoon', 'sticker--flamingo'];
  why.forEach((w, i) => {
    whyGrid.append(el(`
      <div class="sticker ${skins[i % 4]} reveal">
        <h3>${w.title}</h3>
        <p>${w.text}</p>
      </div>
    `));
  });
}

// Steps
const track = document.getElementById('board-track');
if (track) {
  track.append(el('<div class="board-token" id="board-token"></div>'));
  steps.forEach((s) => {
    track.append(el(`
      <div class="sticker step-card reveal">
        <div class="step-coin">${s.num}</div>
        <h3>${s.title}</h3>
        <p>${s.line}</p>
      </div>
    `));
  });
}

// Case files
const caseGrid = document.getElementById('case-grid');
if (caseGrid) {
  const skins = ['sticker--mango', 'sticker--sky'];
  caseFiles.forEach((c, i) => {
    caseGrid.append(el(`
      <a class="sticker case-card ${skins[i % 2]} reveal" href="${c.url}" target="_blank" rel="noopener">
        <span class="case-place">${c.place}</span>
        <h3>${c.name}</h3>
        <p>${c.work}</p>
      </a>
    `));
  });
  const strip = document.getElementById('worked-strip');
  if (strip) {
    strip.innerHTML = `<span>WORKED WITH</span>` + workedWith.map((n) => `<span>${n}</span>`).join(`<span class="dot">&middot;</span>`);
  }
}

// Plans
const plansGrid = document.getElementById('plans-grid');
if (plansGrid) {
  plans.forEach((p) => {
    plansGrid.append(el(`
      <div class="sticker plan-card reveal">
        ${p.badge ? `<div class="plan-badge">${p.badge}</div>` : ''}
        <div class="coin-slot">&cent;</div>
        <h3>${p.name}</h3>
        <ul>${p.items.map((i) => `<li>${i}</li>`).join('')}</ul>
        <a class="btn btn--sun plan-quote" href="https://wa.me/${site.whatsapp}?text=${encodeURIComponent(`Hi Digital Veda! Please send me a quote for the ${p.name} plan.`)}" target="_blank" rel="noopener">GET A QUOTE</a>
      </div>
    `));
  });
  const note = document.getElementById('plans-note');
  if (note) note.textContent = plansNote;
}

// Tools
const toolsGrid = document.getElementById('tools-grid');
if (toolsGrid) {
  const carts = ['sticker--mango', 'sticker--lagoon', 'sticker--sky', 'sticker--mango'];
  tools.forEach((t, i) => {
    const card = el(`
      <a class="tool-card reveal" href="/tools/${t.slug}/">
        <div class="tool-cartridge">
          <img class="tool-art" data-og="/tools/${t.slug}/og.png" alt="" loading="lazy" />
        </div>
        <div class="sticker ${carts[i % 4]}">
          <h3>${t.title}</h3>
          <p>${t.text}</p>
        </div>
      </a>
    `);
    toolsGrid.append(card);
  });
  // OG image is optional art on top; only show if it exists
  document.querySelectorAll('img[data-og]').forEach((img) => {
    const probe = new Image();
    probe.onload = () => { img.src = img.dataset.og; };
    probe.src = img.dataset.og;
  });
}

// Testimonials — only cards with a filled quote; hide whole section if none
const filled = testimonials.filter((t) => t.quote && t.quote.trim());
const testiSection = document.getElementById('testimonials');
if (testiSection) {
  if (!filled.length) {
    testiSection.hidden = true;
  } else {
    const grid = testiSection.querySelector('.testi-grid');
    filled.forEach((t) => {
      grid.append(el(`
        <div class="sticker testi-card reveal">
          <p class="quote">&ldquo;${t.quote}&rdquo;</p>
          <div class="who">${t.name}</div>
          <div class="role">${t.role}</div>
        </div>
      `));
    });
  }
}

// FAQ JSON-LD
const faqLd = document.getElementById('faq-jsonld');
if (faqLd) {
  faqLd.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  });
}

// Render FAQ accordion
const faqList = document.getElementById('faq-list');
if (faqList) {
  faqs.forEach((f) => {
    faqList.append(el(`
      <div class="sticker reveal" style="margin-bottom:18px">
        <h3 style="font-size:17px;margin-bottom:8px">${f.q}</h3>
        <p>${f.a}</p>
      </div>
    `));
  });
}

/* ---------- Contact form -> WhatsApp ---------- */
const chosen = new Set();
const chipRow = document.getElementById('needs-chips');
if (chipRow) {
  needs.forEach((n) => {
    const b = el(`<button type="button" class="chip" data-need="${n}">${n}</button>`);
    b.addEventListener('click', () => {
      if (chosen.has(n)) { chosen.delete(n); b.classList.remove('on'); }
      else { chosen.add(n); b.classList.add('on'); }
    });
    chipRow.append(b);
  });
}

const form = document.getElementById('contact-form');
if (form) {
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const f = form.elements;
    const fields = {
      name: f.name.value.trim(),
      business: f.business.value.trim(),
      city: f.city.value.trim(),
      needs: Array.from(chosen),
    };
    const url = buildWhatsAppUrl(fields, site.whatsapp);
    window.open(url, '_blank', 'noopener');
    stamp('SENT TO WHATSAPP');
  });
}

function stamp(text) {
  const s = el(`<div class="stamp-slam"><div class="stamp">${text}</div></div>`);
  document.body.append(s);
  setTimeout(() => s.remove(), 1600);
}

// Email button visibility
const emailRow = document.getElementById('email-row');
const emailBtn = document.getElementById('email-btn');
if (!site.email) {
  if (emailRow) emailRow.hidden = true;
  if (emailBtn) emailBtn.hidden = true;
}
if (emailBtn && site.email) emailBtn.href = 'mailto:' + site.email;

/* ---------- Hero: three.js lazy-loaded with SVG fallback ---------- */
const canvas = document.getElementById('hero-canvas');
const fallback = document.getElementById('hero-fallback');

function showFallback() {
  if (!fallback || fallback.childElementCount) return;
  fallback.innerHTML = `
  <svg viewBox="0 0 1200 675" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Cartoon street at sunset with a local shop">
    <defs>
      <linearGradient id="skyg" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#2B0F4C"/><stop offset="0.45" stop-color="#5B2A86"/>
        <stop offset="0.72" stop-color="#FF3D81"/><stop offset="1" stop-color="#FF7A1A"/>
      </linearGradient>
      <g id="star"><path d="M0-10 L3-3 L10-3 L4.5 1.5 L6.5 8.5 L0 4.5 L-6.5 8.5 L-4.5 1.5 L-10-3 L-3-3 Z" fill="#FFC93C" stroke="#170B26" stroke-width="1.5"/></g>
      <g id="walker"><rect x="-9" y="-26" width="18" height="26" rx="9" fill="#FF3D81" stroke="#170B26" stroke-width="2"/><circle cx="0" cy="-33" r="7" fill="#FFF3DC" stroke="#170B26" stroke-width="2"/></g>
      <g id="palm">
        <path d="M0 0 Q 30 -160 10 -300" stroke="#170B26" stroke-width="24" fill="none" stroke-linecap="round"/>
        <g fill="#170B26">
          <path d="M10 -300 Q -100 -330 -150 -270 Q -60 -310 10 -290 Z"/>
          <path d="M10 -300 Q 60 -400 130 -400 Q 50 -380 10 -290 Z"/>
          <path d="M10 -300 Q 120 -330 160 -270 Q 80 -310 10 -290 Z"/>
        </g>
      </g>
    </defs>
    <rect width="1200" height="675" fill="url(#skyg)"/>
    <!-- striped retro sun -->
    <g transform="translate(600,470)">
      <circle r="130" fill="#FFC93C" stroke="#170B26" stroke-width="6"/>
      <clipPath id="sunclip"><circle r="130"/></clipPath>
      <g clip-path="url(#sunclip)" fill="#FF7A1A">
        <rect x="-130" y="30" width="260" height="12"/>
        <rect x="-130" y="58" width="260" height="16"/>
        <rect x="-130" y="92" width="260" height="20"/>
        <rect x="-130" y="128" width="260" height="24"/>
      </g>
    </g>
    <use href="#palm" transform="translate(150,660) scale(1.05)"/>
    <use href="#palm" transform="translate(1080,672) scale(-0.9,0.9)"/>
    <!-- cream pavement + lagoon road -->
    <rect y="540" width="1200" height="135" fill="#FFF3DC" stroke="#170B26" stroke-width="5"/>
    <rect y="560" width="1200" height="40" fill="#00C9A7" stroke="#170B26" stroke-width="4"/>
    <g fill="#FFF3DC"><rect x="80" y="577" width="60" height="7" rx="3"/><rect x="220" y="577" width="60" height="7" rx="3"/><rect x="360" y="577" width="60" height="7" rx="3"/><rect x="500" y="577" width="60" height="7" rx="3"/><rect x="640" y="577" width="60" height="7" rx="3"/><rect x="780" y="577" width="60" height="7" rx="3"/><rect x="920" y="577" width="60" height="7" rx="3"/></g>
    <!-- the shop -->
    <g>
      <rect x="470" y="300" width="260" height="240" rx="6" fill="#FFC93C" stroke="#170B26" stroke-width="5"/>
      <rect x="458" y="282" width="284" height="24" rx="5" fill="#170B26"/>
      <path d="M470 330 h260 v20 l-130 28 l-130 -28 Z" fill="#FF3D81" stroke="#170B26" stroke-width="3"/>
      <path d="M470 330 h52 v40 l-52 -16 Z" fill="#FFF3DC" stroke="#170B26" stroke-width="3"/>
      <path d="M574 330 h52 v55 l-52 -18 Z" fill="#FFF3DC" stroke="#170B26" stroke-width="3"/>
      <rect x="498" y="392" width="86" height="88" fill="#3FA9F5" stroke="#170B26" stroke-width="4"/>
      <rect x="618" y="410" width="66" height="130" fill="#00C9A7" stroke="#170B26" stroke-width="4"/>
      <rect x="488" y="318" width="224" height="56" rx="4" fill="#170B26"/>
      <text x="600" y="356" text-anchor="middle" font-family="Bungee, 'Arial Black', sans-serif" font-size="34" fill="#FFC93C">YOUR SHOP</text>
    </g>
    <!-- street lamps -->
    <g stroke="#170B26" stroke-width="7" fill="#FFC93C">
      <line x1="380" y1="540" x2="380" y2="420"/><circle cx="380" cy="408" r="14"/>
      <line x1="830" y1="540" x2="830" y2="420"/><circle cx="830" cy="408" r="14"/>
    </g>
    <g class="walker"><use href="#walker" transform="translate(1150,505)"/></g>
    <g class="walker"><use href="#walker" transform="translate(1230,522)"/></g>
    <g class="walker"><use href="#walker" transform="translate(1080,532)"/></g>
    <g class="pin-drop">
      <g transform="translate(600,190)">
        <path d="M0 -90 C -40 -90 -60 -60 -60 -35 C -60 -5 0 40 0 40 C 0 40 60 -5 60 -35 C 60 -60 40 -90 0 -90 Z" fill="#FF3D81" stroke="#170B26" stroke-width="5"/>
        <circle cx="0" cy="-40" r="20" fill="#FFF3DC" stroke="#170B26" stroke-width="4"/>
      </g>
    </g>
    <g class="star-drop"><use href="#star" transform="translate(510,290) scale(1.4)"/></g>
    <g class="star-drop"><use href="#star" transform="translate(555,302) scale(1.4)"/></g>
    <g class="star-drop"><use href="#star" transform="translate(600,310) scale(1.4)"/></g>
    <g class="star-drop"><use href="#star" transform="translate(645,302) scale(1.4)"/></g>
    <g class="star-drop"><use href="#star" transform="translate(690,290) scale(1.4)"/></g>
  </svg>`;
}

function startHero() {
  if (!canvas) return;
  if (NOWEBGL || REDUCED) { showFallback(); return; }
  // Detect WebGL support before loading the heavy library
  try {
    const test = document.createElement('canvas');
    if (!test.getContext('webgl2') && !test.getContext('webgl')) throw new Error('no webgl');
  } catch (e) {
    showFallback();
    return;
  }
  // Lazy-load three.js after first paint
  const kick = () => {
    import('./shop3d.js').then(({ createShopScene }) => {
      const scene = createShopScene(canvas, { reduced: REDUCED });
      if (!scene) showFallback();
    }).catch(() => showFallback());
  };
  if ('requestIdleCallback' in window) requestIdleCallback(kick, { timeout: 1500 });
  else setTimeout(kick, 300);
}
startHero();

/* ---------- Game layer: Lenis + GSAP + anime.js ---------- */
async function startGameLayer() {
  const gsapMod = await import('gsap');
  const gsap = gsapMod.gsap || gsapMod.default;
  const { ScrollTrigger } = await import('gsap/ScrollTrigger');
  gsap.registerPlugin(ScrollTrigger);
  const anime = (await import('animejs')).default;

  let lenis = null;
  if (!REDUCED) {
    const lenisMod = await import('lenis');
    const Lenis = lenisMod.default;
    lenis = new Lenis({ autoRaf: false });
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  // XP bar
  const xpBar = document.getElementById('xp-bar');
  const xpText = document.getElementById('xp-text');
  let levelComplete = false;
  function updateXP() {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(window.scrollY / max, 1) : 0;
    if (xpBar) xpBar.style.width = (pct * 100).toFixed(1) + '%';
    const contact = document.getElementById('contact');
    if (contact) {
      const r = contact.getBoundingClientRect();
      const reached = r.top < window.innerHeight * 0.6;
      if (xpText) xpText.textContent = reached ? 'LEVEL COMPLETE' : Math.round(pct * 100) + ' XP';
      if (reached && !levelComplete) {
        levelComplete = true;
        if (xpText) xpText.textContent = 'LEVEL COMPLETE';
        confetti();
      }
    }
  }
  window.addEventListener('scroll', updateXP, { passive: true });
  updateXP();

  function confetti() {
    if (REDUCED || !anime) return;
    const holder = el('<div style="position:fixed;inset:0;pointer-events:none;z-index:9999"></div>');
    document.body.append(holder);
    const colors = ['#FF3D81', '#FFC93C', '#00C9A7', '#3FA9F5', '#FF7A1A'];
    for (let i = 0; i < 40; i++) {
      const p = el(`<div style="position:absolute;width:10px;height:10px;left:50%;top:40%;background:${colors[i % 5]};border:2px solid #170B26"></div>`);
      holder.append(p);
      const ang = Math.random() * Math.PI * 2;
      const dist = 100 + Math.random() * 260;
      anime({
        targets: p,
        translateX: Math.cos(ang) * dist,
        translateY: Math.sin(ang) * dist + 150,
        rotate: Math.random() * 720 - 360,
        opacity: [1, 0],
        easing: 'easeOutQuad',
        duration: 1200 + Math.random() * 600,
      });
    }
    setTimeout(() => holder.remove(), 2000);
  }

  // Button squash micro-interaction
  document.querySelectorAll('.btn, .chip, .plan-card').forEach((b) => {
    b.addEventListener('click', () => {
      if (REDUCED || !anime) return;
      anime({ targets: b, scale: [1, 0.94, 1.03, 1], duration: 450, easing: 'easeOutElastic(1, .5)' });
    });
  });

  // Reveals
  if (!REDUCED) {
    document.querySelectorAll('.reveal').forEach((r) => {
      ScrollTrigger.create({
        trigger: r,
        start: 'top 88%',
        onEnter: () => r.classList.add('in'),
      });
    });
  } else {
    document.querySelectorAll('.reveal').forEach((r) => r.classList.add('in'));
  }

  // Level nodes light up + badge counters tick
  document.querySelectorAll('.level-node').forEach((node, i) => {
    ScrollTrigger.create({
      trigger: node,
      start: 'top 70%',
      onEnter: () => node.classList.add('lit'),
    });
  });

  // Board game token moves along track on scroll
  const token = document.getElementById('board-token');
  const board = document.getElementById('board-track');
  if (token && board && !REDUCED) {
    ScrollTrigger.create({
      trigger: board,
      start: 'top 70%',
      end: 'bottom 40%',
      scrub: 1,
      onUpdate: (self) => {
        const stepsEls = board.querySelectorAll('.step-card');
        const idx = Math.min(Math.floor(self.progress * stepsEls.length), stepsEls.length - 1);
        const target = stepsEls[idx];
        if (target) {
          token.style.top = (target.offsetTop + 10) + 'px';
          token.style.left = (target.offsetLeft + 20) + 'px';
        }
      },
    });
  }

  // Badge counters tick up
  document.querySelectorAll('[data-count]').forEach((badge) => {
    const end = parseInt(badge.dataset.count, 10) || 0;
    const suffix = badge.dataset.suffix || '';
    const obj = { v: 0 };
    ScrollTrigger.create({
      trigger: badge,
      start: 'top 90%',
      once: true,
      onEnter: () => {
        anime({
          targets: obj,
          v: end,
          round: 1,
          duration: 1400,
          easing: 'easeOutCubic',
          update: () => { badge.textContent = obj.v + suffix; },
        });
      },
    });
  });
}
if (!SELFTEST) startGameLayer();

/* ---------- SELFTEST ---------- */
const selftestEl = document.getElementById('selftest');
if (SELFTEST && selftestEl) {
  document.body.classList.add('selftest-mode');
  const results = [];
  const check = (name, fn) => {
    try { results.push([name, !!fn()]); }
    catch (e) { results.push([name, false, String(e)]); }
  };

  // 1. every nav link has a matching section id
  check('nav-links', () => {
    const navLinks = document.querySelectorAll('nav.main-nav a, .hero-ctas a[href^="#"], footer a[href^="#"]');
    for (const a of navLinks) {
      const href = a.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        if (!document.querySelector(href)) return false;
      }
    }
    return navLinks.length > 0;
  });

  // 2. WhatsApp builder encoding
  check('whatsapp', () => {
    const url = buildWhatsAppUrl({ name: 'Asha', business: 'Asha Clinic', needs: ['Local SEO', 'Website'] }, site.whatsapp);
    const text = decodeURIComponent(url.split('?text=')[1].replace(/\+/g, '%20'));
    return url.startsWith('https://wa.me/919014459204')
      && text.includes('Asha') && text.includes('Asha Clinic')
      && text.includes('Local SEO') && text.includes('Website');
  });

  // 3. rupee formatting
  check('formatINR', () => formatINR(1500000) === '\u20B915,00,000' && formatINR(15000) === '\u20B915,000');

  // 3b. plan prices stay hidden; every plan asks for a WhatsApp quote
  check('prices-hidden', () => {
    const grid = document.getElementById('plans-grid');
    const cards = grid ? grid.querySelectorAll('.plan-card') : [];
    const quotes = grid ? grid.querySelectorAll('a.plan-quote[href^="https://wa.me/' + site.whatsapp + '?text="]') : [];
    return cards.length === 3 && quotes.length === 3 && !grid.textContent.includes(String.fromCharCode(8377));
  });

  // 4. testimonials hidden when all quotes empty
  check('testimonials-hidden', () => {
    const sec = document.getElementById('testimonials');
    return sec && sec.hidden === true;
  });

  // 5. hero renders: 3D canvas in normal mode, SVG with ?nowebgl=1
  check('hero-renders', () => {
    if (NOWEBGL) return !!(fallback && fallback.querySelector('svg'));
    // Normal mode: either the 3D canvas is painting or the SVG fallback took over
    if (fallback && fallback.querySelector('svg')) return true;
    return !!(canvas && canvas.clientWidth > 0 && canvas.clientHeight > 0);
  });

  // 6. every card has dark text, never cream-on-cream.
  // WCAG relative luminance (sRGB gamma); transparent backgrounds walk up to
  // the nearest opaque ancestor.
  const wcagLum = (r, g, b) => {
    const f = (c) => {
      c /= 255;
      return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const parseRgb = (str) => {
    const m = str.match(/\d+(\.\d+)?/g);
    if (!m) return null;
    return { r: +m[0], g: +m[1], b: +m[2], a: m[3] !== undefined ? +m[3] : 1 };
  };
  const effectiveLum = (node) => {
    let el = node, r = 0, g = 0, b = 0, a = 0;
    while (el && el !== document.documentElement) {
      const c = parseRgb(getComputedStyle(el).backgroundColor);
      if (!c) break;
      const ca = a * (1 - c.a) + c.a;
      r = (r * a * (1 - c.a) + c.r * c.a) / (ca || 1);
      g = (g * a * (1 - c.a) + c.g * c.a) / (ca || 1);
      b = (b * a * (1 - c.a) + c.b * c.a) / (ca || 1);
      a = ca;
      if (a >= 1) break;
      el = el.parentElement;
    }
    if (a < 1) { r += (255 - r) * (1 - a); g += (255 - g) * (1 - a); b += (255 - b) * (1 - a); }
    return wcagLum(r, g, b);
  };
  check('card-text', () => {
    const cards = document.querySelectorAll('.sticker');
    if (!cards.length) return false;
    for (const card of cards) {
      const bgLum = effectiveLum(card);
      const col = parseRgb(getComputedStyle(card).color);
      if (!col) return false;
      const fgLum = wcagLum(col.r, col.g, col.b);
      const hi = Math.max(bgLum, fgLum), lo = Math.min(bgLum, fgLum);
      if ((hi + 0.05) / (lo + 0.05) < 4.5) return false;
    }
    return true;
  });

  const passed = results.filter((r) => r[1]).length;
  selftestEl.textContent = `SELFTEST PASS ${passed}/${results.length}`;
  results.forEach(([name, ok, err]) => console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${err ? ' — ' + err : ''}`));
  console.log(`SELFTEST PASS ${passed}/${results.length}`);
}
