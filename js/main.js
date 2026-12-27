import { init3DScene } from './scene3d.js';

gsap.registerPlugin(ScrollTrigger);

// ── 1. Initialize 3D WebGL Scene ──
init3DScene();

// ── 2. Preloader & Hero Split-Char Reveal ──
const loader = document.getElementById('loader');
const loaderBar = document.querySelector('#loader .loader-bar span');
const loaderPct = document.querySelector('#loader .loader-pct');

function splitChars(el) {
  if (!el) return [];
  const text = el.textContent;
  el.innerHTML = '';
  return [...text].map((ch) => {
    const span = document.createElement('span');
    span.className = 'char';
    span.textContent = ch === ' ' ? '\u00A0' : ch;
    el.appendChild(span);
    return span;
  });
}

const heroChars = splitChars(document.querySelector('.hero-title'));
gsap.set(heroChars, { y: 90, opacity: 0 });

let loadVal = 0;
const loadTimer = setInterval(() => {
  loadVal += Math.floor(Math.random() * 18) + 12;
  if (loadVal >= 100) {
    loadVal = 100;
    clearInterval(loadTimer);
    if (loaderBar) loaderBar.style.width = '100%';
    if (loaderPct) loaderPct.textContent = '100%';

    setTimeout(() => {
      loader?.classList.add('done');
      gsap.to(heroChars, {
        y: 0,
        opacity: 1,
        duration: 0.9,
        stagger: 0.035,
        ease: 'power4.out',
      });
    }, 260);
  } else {
    if (loaderBar) loaderBar.style.width = `${loadVal}%`;
    if (loaderPct) loaderPct.textContent = `${String(loadVal).padStart(3, '0')}%`;
  }
}, 55);

// ── 3. Lenis Smooth Scroll + GSAP Ticker Sync ──
const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((time) => lenis.raf(time * 1000));
gsap.ticker.lagSmoothing(0);

// Smooth anchor navigation
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener('click', (e) => {
    const id = anchor.getAttribute('href');
    if (id && id.length > 1) {
      const target = document.querySelector(id);
      if (target) {
        e.preventDefault();
        lenis.scrollTo(target, { offset: -40, duration: 1.2 });
        document.getElementById('mobile-drawer')?.classList.remove('open');
      }
    }
  });
});

// Back to Top
document.getElementById('back-to-top')?.addEventListener('click', () => {
  lenis.scrollTo(0, { duration: 1.4 });
});

// Mobile Drawer
document.querySelector('.mobile-menu-btn')?.addEventListener('click', () => {
  document.getElementById('mobile-drawer')?.classList.add('open');
});
document.querySelector('.close-drawer')?.addEventListener('click', () => {
  document.getElementById('mobile-drawer')?.classList.remove('open');
});

// ── 4. Pinned Hero Scroll Choreography ──
const heroRoot = document.getElementById('hero');
if (heroRoot) {
  const heroTl = gsap.timeline({
    scrollTrigger: {
      trigger: heroRoot,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.6,
    },
  });

  heroTl
    .to('.hero-center', { opacity: 0, y: -60, scale: 0.96, duration: 0.35 }, 0.05)
    .to('.scroll-cue', { opacity: 0, duration: 0.2 }, 0.05)
    .fromTo('.hero-beat-2', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35 }, 0.35)
    .to('.hero-beat-2', { opacity: 0, y: -40, duration: 0.3 }, 0.78);
}

// Live scroll coordinates in Hero
const coordsEl = document.querySelector('.hero-coords');
window.addEventListener('scroll', () => {
  const y = Math.round(window.scrollY);
  if (coordsEl) {
    coordsEl.textContent = `SYS.SCROLL // ${String(y).padStart(5, '0')}PX`;
  }

  // Sticky Nav & Chapter Rail visibility after Hero
  const heroBottom = heroRoot ? heroRoot.offsetHeight * 0.72 : 900;
  const nav = document.getElementById('brandnav');
  const rail = document.getElementById('chapter-rail');
  if (window.scrollY > heroBottom) {
    nav?.classList.add('on');
    rail?.classList.add('visible');
  } else {
    nav?.classList.remove('on');
    rail?.classList.remove('visible');
  }
}, { passive: true });

// ── 5. Scroll Reveal for Content Sections ──
document.querySelectorAll('[data-reveal]').forEach((el) => {
  ScrollTrigger.create({
    trigger: el,
    start: 'top 82%',
    once: true,
    onEnter: () => el.classList.add('in'),
  });
});

// Active Section Tracking for Nav & Chapter Rail
const sections = document.querySelectorAll('section[id]');
const railDots = document.querySelectorAll('.rail-dot');
const navLinks = document.querySelectorAll('#brandnav .nav-links a');

sections.forEach((sec) => {
  ScrollTrigger.create({
    trigger: sec,
    start: 'top 45%',
    end: 'bottom 45%',
    onEnter: () => setActiveSection(sec.id),
    onEnterBack: () => setActiveSection(sec.id),
  });
});

function setActiveSection(id) {
  railDots.forEach((d) => d.classList.toggle('active', d.getAttribute('href') === `#${id}`));
  navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${id}`));
}

// ── 6. Services Interactive Capability Matrix ──
const serviceData = [
  {
    code: 'SRV // 01',
    title: 'Performance Marketing & Paid Media',
    desc: 'Algorithmic media buying across Meta, Google, TikTok, and programmatic channels—engineered for compounding ROAS rather than vanity clicks.',
    tags: ['Paid Social', 'Search Arbitrage', 'Creative Testing', 'ROAS Attribution'],
    glowX: '10%',
    glowY: '-10%',
  },
  {
    code: 'SRV // 02',
    title: 'Brand Identity & 3D Creative Direction',
    desc: 'Category-defining visual systems, motion languages, and interactive 3D brand worlds that make competitors look like yesterday.',
    tags: ['3D Art Direction', 'Design Systems', 'Motion Identity', 'Launch Films'],
    glowX: '-25%',
    glowY: '20%',
  },
  {
    code: 'SRV // 03',
    title: 'SEO & Organic Growth Architecture',
    desc: 'Technical search dominance, programmatic content ecosystems, and high-authority digital PR built for long-term organic compounding.',
    tags: ['Technical SEO', 'Programmatic Content', 'Search Intent', 'Authority Links'],
    glowX: '25%',
    glowY: '35%',
  },
  {
    code: 'SRV // 04',
    title: 'Conversion-Focused Web & 3D Flagships',
    desc: 'Award-caliber WebGL, GSAP, and high-velocity landing experiences designed to turn cold traffic into high-intent pipeline.',
    tags: ['WebGL / Three.js', 'GSAP Choreography', 'CRO Engineering', 'Sub-Second Speed'],
    glowX: '-15%',
    glowY: '-20%',
  },
  {
    code: 'SRV // 05',
    title: 'Social Media & Viral Content Systems',
    desc: 'Culture-first short-form video engines, creator seeding, and community flywheels that capture organic attention at scale.',
    tags: ['Short-Form Engines', 'Creator Seeding', 'Retention Hooks', 'Brand Voice'],
    glowX: '15%',
    glowY: '15%',
  },
];

const serviceItems = document.querySelectorAll('.service-item');
const stageEl = document.querySelector('.service-spotlight-stage');
const stageCode = document.getElementById('srv-code');
const stageTitle = document.getElementById('srv-title');
const stageDesc = document.getElementById('srv-desc');
const stageTags = document.getElementById('srv-tags');
const stageGlow = document.querySelector('.spotlight-glow');

function activateService(idx) {
  const data = serviceData[idx];
  if (!data) return;

  serviceItems.forEach((item, i) => item.classList.toggle('active', i === idx));
  if (stageCode) stageCode.textContent = data.code;
  if (stageTitle) stageTitle.textContent = data.title;
  if (stageDesc) stageDesc.textContent = data.desc;
  if (stageTags) {
    stageTags.innerHTML = data.tags.map((t) => `<span>${t}</span>`).join('');
  }
  if (stageGlow) {
    stageGlow.style.transform = `translate(${data.glowX}, ${data.glowY})`;
  }
  if (stageEl) {
    stageEl.classList.remove('animate');
    void stageEl.offsetWidth;
    stageEl.classList.add('animate');
  }
}

serviceItems.forEach((item, idx) => {
  item.addEventListener('click', () => activateService(idx));
  item.addEventListener('mouseenter', () => activateService(idx));
});
activateService(0);

// ── 7. Process Energy Pulse ──
const processTrack = document.querySelector('.process-track');
const processPulse = document.querySelector('.process-line-pulse');
const processSteps = document.querySelectorAll('.process-step');

if (processTrack && processPulse) {
  gsap.to(processPulse, {
    height: '100%',
    ease: 'none',
    scrollTrigger: {
      trigger: processTrack,
      start: 'top 65%',
      end: 'bottom 65%',
      scrub: 0.4,
    },
  });

  processSteps.forEach((step) => {
    ScrollTrigger.create({
      trigger: step,
      start: 'top 65%',
      onEnter: () => step.classList.add('active'),
      onLeaveBack: () => step.classList.remove('active'),
    });
  });
}

// ── 8. Portfolio 3D Tilt & Case Study Modal ──
const caseStudies = [
  {
    client: 'AETHERIX AUDIO',
    category: '3D Flagship + Global Paid Launch',
    title: 'Spatial Audio Launch & 4.9x ROAS Scale',
    summary: 'Engineered a scroll-driven 3D product reveal paired with full-funnel Meta and YouTube creative testing for a luxury acoustics brand.',
    metrics: [
      { val: '4.9x', lbl: 'Blended ROAS' },
      { val: '$2.4M', lbl: 'Launch Revenue' },
      { val: '62%', lbl: 'Lower CPA' },
    ],
    challenge: 'Aetherix needed to launch a $490 flagship headset in a saturated market dominated by legacy audio giants.',
    execution: 'DIGISHEERAN built an interactive WebGL launch experience and deployed 36 modular video hooks across paid social within 14 days.',
  },
  {
    client: 'VORTEX CLOUD',
    category: 'B2B Demand Gen + Brand Rearchitecture',
    title: 'Enterprise SaaS Pipeline Acceleration',
    summary: 'Transformed a technical developer platform into an enterprise category leader through high-intent SEO and LinkedIn ABM.',
    metrics: [
      { val: '+310%', lbl: 'Qualified Demos' },
      { val: '18.4M', lbl: 'Organic Impressions' },
      { val: '3.2x', lbl: 'Pipeline Velocity' },
    ],
    challenge: 'Complex developer tooling struggled to convert C-suite buyers during long enterprise sales cycles.',
    execution: 'We redesigned their digital flagship with interactive architecture diagrams and launched a precision ABM + programmatic SEO engine.',
  },
  {
    client: 'SOLARIS LABS',
    category: 'Viral Content Engine + CRO',
    title: 'DTC Skincare Hyper-Growth System',
    summary: 'Scaled a clean-science skincare line from seed stage to national retail readiness using creator-led short-form systems.',
    metrics: [
      { val: '42M+', lbl: 'Organic Views' },
      { val: '5.1%', lbl: 'Site Conversion' },
      { val: '380%', lbl: 'YoY Growth' },
    ],
    challenge: 'Rising CPMs made traditional static ads unprofitable for customer acquisition.',
    execution: 'Built a repeatable creator seeding engine and rebuilt the mobile checkout flow with frictionless bundle upsells.',
  },
  {
    client: 'NEXUS FINTECH',
    category: '3D Identity + Performance Acquisition',
    title: 'Next-Gen Wealth App Onboarding',
    summary: 'Crafted a futuristic 3D brand identity and high-converting acquisition funnel for a modern wealth management platform.',
    metrics: [
      { val: '140K', lbl: 'Verified Signups' },
      { val: '-48%', lbl: 'CAC Reduction' },
      { val: '4.6x', lbl: 'Retention Lift' },
    ],
    challenge: 'Low trust and high drop-off rates during mobile KYC onboarding.',
    execution: 'Introduced kinetic trust signals, interactive 3D card previews, and hyper-targeted search + social retargeting.',
  },
];

document.querySelectorAll('.project-card').forEach((card, idx) => {
  card.addEventListener('mousemove', (e) => {
    if (window.innerWidth < 900) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    card.style.transform = `perspective(900px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`;
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = 'perspective(900px) rotateY(0deg) rotateX(0deg)';
  });

  card.addEventListener('click', () => openCaseModal(idx));
});

const modal = document.getElementById('case-modal');
function openCaseModal(idx) {
  const c = caseStudies[idx];
  if (!c || !modal) return;
  document.getElementById('modal-cat').textContent = `${c.client} // ${c.category}`;
  document.getElementById('modal-title').textContent = c.title;
  document.getElementById('modal-summary').textContent = c.summary;
  document.getElementById('modal-challenge').textContent = c.challenge;
  document.getElementById('modal-execution').textContent = c.execution;
  document.getElementById('modal-metrics').innerHTML = c.metrics
    .map((m) => `<div><div class="m-val">${m.val}</div><div class="m-lbl">${m.lbl}</div></div>`)
    .join('');
  modal.classList.add('open');
}

document.querySelector('.modal-close')?.addEventListener('click', () => modal?.classList.remove('open'));
modal?.addEventListener('click', (e) => {
  if (e.target === modal) modal.classList.remove('open');
});

// ── 9. Results & Achievements Count-Up ──
document.querySelectorAll('.stat-num[data-target]').forEach((el) => {
  const target = parseFloat(el.dataset.target);
  const suffix = el.dataset.suffix || '';
  const decimals = el.dataset.decimals ? parseInt(el.dataset.decimals, 10) : 0;

  ScrollTrigger.create({
    trigger: el,
    start: 'top 85%',
    once: true,
    onEnter: () => {
      const obj = { val: 0 };
      gsap.to(obj, {
        val: target,
        duration: 1.8,
        ease: 'power3.out',
        onUpdate: () => {
          el.textContent = `${obj.val.toFixed(decimals)}${suffix}`;
        },
      });
    },
  });
});

// ── 10. Testimonials Depth Stage ──
const quotes = [
  {
    text: '“DIGISHEERAN didn’t just run ads—they rebuilt our entire digital presence into a 3D experience that tripled our conversion rate in 60 days.”',
    author: 'Elena Vance — CMO, Aetherix Audio',
  },
  {
    text: '“DG Shiran and his team think like creative directors and execute like quantitative engineers. Our pipeline velocity jumped 3.2x.”',
    author: 'Marcus Chen — Founder, Vortex Cloud',
  },
  {
    text: '“Every agency promised scale. DIGISHEERAN delivered 42 million organic views and turned our product launch into a cultural moment.”',
    author: 'Sophia Alverez — Co-Founder, Solaris Labs',
  },
  {
    text: '“Rarely do you find a studio that masters both WebGL storytelling and hard performance ROI under one roof.”',
    author: 'Liam Thorne — VP Growth, Nexus Fintech',
  },
];

let quoteIdx = 0;
const quoteTextEl = document.getElementById('quote-text');
const quoteAuthorEl = document.getElementById('quote-author');

function setQuote(nextIdx) {
  if (!quoteTextEl || !quoteAuthorEl) return;
  quoteTextEl.classList.add('switching');
  setTimeout(() => {
    quoteIdx = (nextIdx + quotes.length) % quotes.length;
    quoteTextEl.textContent = quotes[quoteIdx].text;
    quoteAuthorEl.textContent = quotes[quoteIdx].author;
    quoteTextEl.classList.remove('switching');
  }, 220);
}

document.getElementById('quote-prev')?.addEventListener('click', () => setQuote(quoteIdx - 1));
document.getElementById('quote-next')?.addEventListener('click', () => setQuote(quoteIdx + 1));

// ── 11. Contact Form & Clipboard Toast ──
document.querySelectorAll('.pill-btn').forEach((btn) => {
  btn.addEventListener('click', () => btn.classList.toggle('selected'));
});

const contactForm = document.getElementById('inquiry-form');
const formFeedback = document.getElementById('form-feedback');

contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = contactForm.querySelector('input[name="name"]')?.value.trim();
  const email = contactForm.querySelector('input[name="email"]')?.value.trim();
  if (!name || !email) {
    showToast('Please enter your name and email.');
    return;
  }
  const btn = contactForm.querySelector('button[type="submit"]');
  if (btn) btn.textContent = 'Transmitting...';

  setTimeout(() => {
    if (btn) btn.textContent = 'Mission Brief Sent ✓';
    if (formFeedback) {
      formFeedback.textContent = `Thank you, ${name}. DG Shiran & the DIGISHEERAN team will respond within 24 hours.`;
      formFeedback.classList.add('show');
    }
    showToast('Inquiry received by DIGISHEERAN');
    contactForm.reset();
    document.querySelectorAll('.pill-btn').forEach((b) => b.classList.remove('selected'));
    setTimeout(() => {
      if (btn) btn.textContent = 'Launch Project Brief →';
    }, 3000);
  }, 650);
});

document.querySelectorAll('[data-copy]').forEach((el) => {
  el.addEventListener('click', () => {
    const val = el.dataset.copy;
    if (val && navigator.clipboard) {
      navigator.clipboard.writeText(val);
      showToast(`Copied: ${val}`);
    }
  });
});

function showToast(msg) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2600);
}

// ── 12. Custom Interactive Cursor ──
const ring = document.querySelector('.cursor-ring');
const dot = document.querySelector('.cursor-dot');

if (ring && dot && window.matchMedia('(hover: hover)').matches) {
  let cx = -100, cy = -100, rx = -100, ry = -100;
  window.addEventListener('mousemove', (e) => {
    cx = e.clientX;
    cy = e.clientY;
    document.body.classList.add('cursor-active');
    dot.style.left = `${cx}px`;
    dot.style.top = `${cy}px`;
  }, { passive: true });

  function updateCursor() {
    rx += (cx - rx) * 0.16;
    ry += (cy - ry) * 0.16;
    ring.style.left = `${rx}px`;
    ring.style.top = `${ry}px`;
    requestAnimationFrame(updateCursor);
  }
  updateCursor();

  document.querySelectorAll('a, button, .service-item, .pill-btn, .contact-chip').forEach((el) => {
    el.addEventListener('mouseenter', () => document.body.classList.add('cursor-hover'));
    el.addEventListener('mouseleave', () => document.body.classList.remove('cursor-hover'));
  });

  document.querySelectorAll('.project-card').forEach((el) => {
    el.addEventListener('mouseenter', () => {
      document.body.classList.add('cursor-view');
      ring.textContent = 'VIEW';
    });
    el.addEventListener('mouseleave', () => {
      document.body.classList.remove('cursor-view');
      ring.textContent = '';
    });
  });
}
