/* ============================================================
   CHIZY PORTFOLIO — script.js
   3D Particle Background + Animations + Interactions
   ============================================================ */

"use strict";

// ── DOM Ready ────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  initParticleCanvas();
  initTypingEffect();
  initNavbar();
  initScrollReveal();
  initSkillBars();
  initProjectCards();
});

/* ============================================================
   1. 3D WATER CANVAS BACKGROUND (animated ocean / pouring water)
   ============================================================ */
function initParticleCanvas() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let W, H, t = 0, raf;
  let ripples = [];

  // Wave layer definitions — layered to create depth / 3D pour effect
  const WAVE_LAYERS = [
    { amp: 26, freq: 0.010, speed: 0.55, yRatio: 0.28, alpha: 0.10, color: "0,160,220"  },
    { amp: 20, freq: 0.016, speed: 0.80, yRatio: 0.38, alpha: 0.14, color: "0,190,245"  },
    { amp: 15, freq: 0.022, speed: 1.05, yRatio: 0.50, alpha: 0.17, color: "10,215,255" },
    { amp: 10, freq: 0.030, speed: 1.30, yRatio: 0.60, alpha: 0.21, color: "50,225,255" },
    { amp:  6, freq: 0.040, speed: 1.60, yRatio: 0.68, alpha: 0.28, color: "120,235,255"},
  ];

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function addRipple(x, y) {
    ripples.push({ x, y, r: 0, alpha: 0.55, speed: 2.2 });
  }

  function drawWavePath(layer) {
    const yBase = H * layer.yRatio;
    const phase = t * layer.speed;
    ctx.beginPath();
    for (let x = 0; x <= W; x += 3) {
      const y = yBase
        + Math.sin(x * layer.freq + phase)              * layer.amp
        + Math.sin(x * layer.freq * 1.8 + phase * 1.35) * layer.amp * 0.38
        + Math.sin(x * layer.freq * 0.45 + phase * 0.7) * layer.amp * 0.55;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // ── Deep-ocean gradient base ──────────────────────────────
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0,   "#010a16");
    bg.addColorStop(0.3, "#031220");
    bg.addColorStop(0.7, "#041830");
    bg.addColorStop(1,   "#020c1c");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // ── Wave layers (3D depth via stacked translucent fills) ──
    WAVE_LAYERS.forEach((layer) => {
      drawWavePath(layer);
      const yBase = H * layer.yRatio;
      const grad  = ctx.createLinearGradient(0, yBase - layer.amp * 2.5, 0, H);
      grad.addColorStop(0,   `rgba(${layer.color},${layer.alpha})`);
      grad.addColorStop(0.45,`rgba(${layer.color},${(layer.alpha * 0.55).toFixed(3)})`);
      grad.addColorStop(1,   `rgba(${layer.color},0.01)`);
      ctx.fillStyle = grad;
      ctx.fill();
    });

    // ── Pouring-water vertical streaks ────────────────────────
    for (let i = 0; i < 9; i++) {
      const sx   = ((t * 18 * (i % 2 === 0 ? 1 : -1) + i * (W / 9)) % W + W) % W;
      const sy   = H * (0.05 + (i * 0.09) % 0.38);
      const len  = 70 + i * 18;
      const sg   = ctx.createLinearGradient(sx, sy, sx + len * 0.3, sy + len);
      sg.addColorStop(0, "rgba(0,210,255,0)");
      sg.addColorStop(0.4, `rgba(0,210,255,${0.032 + i * 0.004})`);
      sg.addColorStop(1, "rgba(0,210,255,0)");
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + len * 0.3, sy + len);
      ctx.strokeStyle = sg;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // ── Caustic light blobs (underwater shimmer) ─────────────
    for (let i = 0; i < 22; i++) {
      const cx = (Math.sin(t * 0.28 + i * 2.6) * 0.5 + 0.5) * W;
      const cy = (Math.sin(t * 0.19 + i * 1.9) * 0.5 + 0.5) * H;
      const r  = 28 + Math.sin(t * 0.75 + i) * 14;
      const cg = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      cg.addColorStop(0, "rgba(0,195,255,0.042)");
      cg.addColorStop(1, "rgba(0,170,255,0)");
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = cg;
      ctx.fill();
    }

    // ── Surface sparkle on top wave peaks ────────────────────
    const top = WAVE_LAYERS[WAVE_LAYERS.length - 1];
    for (let x = 0; x < W; x += 55) {
      const wx   = x + Math.sin(t + x * 0.012) * 28;
      const wy   = H * top.yRatio + Math.sin(wx * top.freq + t * top.speed) * top.amp;
      const salp = 0.25 + 0.5 * Math.abs(Math.sin(t * 2.2 + x * 0.06));
      ctx.beginPath();
      ctx.arc(wx, wy, 1.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(190,245,255,${salp})`;
      ctx.fill();
    }

    // ── Ripples from mouse clicks ─────────────────────────────
    ripples = ripples.filter((rip) => rip.alpha > 0.01);
    ripples.forEach((rip) => {
      ctx.beginPath();
      ctx.arc(rip.x, rip.y, rip.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(0,215,255,${rip.alpha})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();

      if (rip.r > 18) {
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, rip.r * 0.58, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(120,235,255,${rip.alpha * 0.45})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      rip.r     += rip.speed;
      rip.speed *= 0.985;
      rip.alpha *= 0.966;
    });

    // ── Radial glow pulse at canvas center ───────────────────
    const pulse = 0.03 + 0.015 * Math.sin(t * 0.8);
    const rg = ctx.createRadialGradient(W / 2, H * 0.45, 0, W / 2, H * 0.45, Math.max(W, H) * 0.6);
    rg.addColorStop(0, `rgba(0,180,255,${pulse})`);
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    t  += 0.016;
    raf = requestAnimationFrame(draw);
  }

  resize();
  draw();

  window.addEventListener("resize", () => {
    cancelAnimationFrame(raf);
    resize();
    draw();
  });

  // Create ripple on click anywhere
  document.addEventListener("click", (e) => {
    addRipple(e.clientX, e.clientY);
  });
}

/* ============================================================
   2. TYPING EFFECT
   ============================================================ */
function initTypingEffect() {
  const el = document.getElementById("typed-text");
  if (!el) return;

  const phrases = [
    "Full-Stack Developer",
    "AI & ML Enthusiast",
    "FinTech Builder",
    "TypeScript Coder",
    "Python Programmer",
    "Creative Problem Solver",
  ];

  let phraseIndex = 0;
  let charIndex = 0;
  let isDeleting = false;
  let delay = 100;

  function type() {
    const current = phrases[phraseIndex];

    if (isDeleting) {
      el.textContent = current.slice(0, charIndex - 1);
      charIndex--;
      delay = 60;
    } else {
      el.textContent = current.slice(0, charIndex + 1);
      charIndex++;
      delay = 100;
    }

    if (!isDeleting && charIndex === current.length) {
      delay = 1800;
      isDeleting = true;
    } else if (isDeleting && charIndex === 0) {
      isDeleting = false;
      phraseIndex = (phraseIndex + 1) % phrases.length;
      delay = 400;
    }

    setTimeout(type, delay);
  }

  setTimeout(type, 800);
}

/* ============================================================
   3. NAVBAR: scroll class + active section + mobile toggle
   ============================================================ */
function initNavbar() {
  const navbar    = document.getElementById("navbar");
  const toggle    = document.getElementById("nav-toggle");
  const navLinks  = document.querySelector(".nav-links");
  const links     = document.querySelectorAll(".nav-link");

  // Scroll class
  window.addEventListener("scroll", () => {
    navbar.classList.toggle("scrolled", window.scrollY > 60);
    updateActiveLink();
  });

  // Mobile toggle
  function openMenu() {
    const expanded = navLinks.classList.contains("open");
    navLinks.classList.toggle("open", !expanded);
    toggle.setAttribute("aria-expanded", String(!expanded));
  }

  toggle.addEventListener("click", openMenu);
  toggle.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openMenu(); }
  });

  // Close on link click
  links.forEach((link) => {
    link.addEventListener("click", () => {
      navLinks.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    });
  });

  // Active section highlighting
  function updateActiveLink() {
    const sections = document.querySelectorAll("section[id]");
    const scrollY = window.scrollY + 120;

    sections.forEach((section) => {
      const top    = section.offsetTop;
      const bottom = top + section.offsetHeight;
      const id     = section.getAttribute("id");
      const link   = document.querySelector(`.nav-link[data-section="${id}"]`);
      if (link) {
        link.classList.toggle("active", scrollY >= top && scrollY < bottom);
      }
    });
  }

  updateActiveLink();
}

/* ============================================================
   4. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
function initScrollReveal() {
  const elements = document.querySelectorAll(
    ".section-header, .about-grid, .skill-card, .project-card, " +
    ".contact-grid, .highlight-item, .contact-item"
  );

  elements.forEach((el) => el.classList.add("reveal"));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ============================================================
   5. SKILL BAR ANIMATIONS (triggered on scroll)
   ============================================================ */
function initSkillBars() {
  const bars = document.querySelectorAll(".skill-fill");
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("animated");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  bars.forEach((bar) => observer.observe(bar));
}

/* ============================================================
   6. PROJECT CARDS — spotlight glow on mouse move (desktop)
   The CSS flip is handled entirely via :hover on .project-card,
   so we only track the spotlight position here without touching
   the card's transform.
   ============================================================ */
function initProjectCards() {
  const cards = document.querySelectorAll(".project-card");

  cards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${((e.clientX - rect.left) / rect.width)  * 100}%`);
      card.style.setProperty("--my", `${((e.clientY - rect.top)  / rect.height) * 100}%`);
    });

    card.addEventListener("mouseleave", () => {
      card.style.removeProperty("--mx");
      card.style.removeProperty("--my");
    });
  });
}

/* ============================================================
   7. SMOOTH SCROLL for anchor links
   ============================================================ */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    const targetId = this.getAttribute("href").slice(1);
    const target   = document.getElementById(targetId);
    if (!target) return;

    e.preventDefault();
    const offset = 80; // navbar height
    const top    = target.getBoundingClientRect().top + window.scrollY - offset;

    window.scrollTo({ top, behavior: "smooth" });
  });
});

// ===== SHOE HERO 3D TILT =====
(function() {
  const tiltWrap = document.querySelector('.shoe-tilt-wrap');
  const heroSec  = document.querySelector('.hero-ad-section');

  if (!tiltWrap || !heroSec) return;

  const isTouch = () => window.matchMedia('(hover: none)').matches;

  // ── Inject brand-word background ─────────────────────────
  const brandCanvas = document.getElementById('brandBgCanvas');
  if (brandCanvas) {
    // 13 brand words cycled across 22 elements via modulo for varied repetition
    const brands = [
      'Nike', 'Dunk', 'High', 'Air', 'Force',
      'Just Do It', 'Swoosh', 'Street', 'Culture',
      'Jordan', 'Retro', 'Premium', 'Limited',
    ];
    for (let i = 0; i < 22; i++) {
      const span = document.createElement('span');
      span.className = 'brand-word';
      span.textContent = brands[i % brands.length];
      span.style.setProperty('--x',    `${Math.random() * 95}%`);
      span.style.setProperty('--y',    `${Math.random() * 95}%`);
      span.style.setProperty('--size', `${0.7 + Math.random() * 1.4}rem`);
      span.style.setProperty('--dur',  `${5 + Math.random() * 8}s`);
      span.style.setProperty('--delay',`${Math.random() * -10}s`);
      brandCanvas.appendChild(span);
    }
  }

  // ── Inject background cubes ───────────────────────────────
  const cubesWrap = document.getElementById('bgCubesWrap');
  if (cubesWrap) {
    for (let i = 0; i < 14; i++) {
      const div = document.createElement('div');
      div.className = 'bg-cube';
      div.style.setProperty('--cx',    `${Math.random() * 95}%`);
      div.style.setProperty('--cy',    `${Math.random() * 95}%`);
      div.style.setProperty('--cdur',  `${6 + Math.random() * 8}s`);
      div.style.setProperty('--cdelay',`${Math.random() * -8}s`);
      cubesWrap.appendChild(div);
    }
  }

  // ── Inject floating particles ─────────────────────────────
  const particlesWrap = document.getElementById('particlesWrap');
  if (particlesWrap) {
    for (let i = 0; i < 18; i++) {
      const div = document.createElement('div');
      div.className = 'shoe-particle';
      div.style.setProperty('--px', `${Math.random() * 95}%`);
      div.style.setProperty('--py', `${Math.random() * 95}%`);
      div.style.setProperty('--pd', `${Math.random() * -4}s`);
      particlesWrap.appendChild(div);
    }
  }

  // ── Mouse-tilt on desktop ─────────────────────────────────
  heroSec.addEventListener('mousemove', (e) => {
    if (isTouch()) return;
    const rect  = tiltWrap.getBoundingClientRect();
    const cx    = rect.left + rect.width  / 2;
    const cy    = rect.top  + rect.height / 2;
    const dx    = e.clientX - cx;
    const dy    = e.clientY - cy;
    const maxTilt = 18;
    const rx    = (dy / (rect.height / 2)) * -maxTilt;
    const ry    = (dx / (rect.width  / 2)) *  maxTilt;

    tiltWrap.style.transform =
      `perspective(800px) rotateX(${rx}deg) rotateY(${ry}deg)`;

    const shoeImg = tiltWrap.querySelector('.shoe-img-3d');
    if (shoeImg) shoeImg.style.animationPlayState = 'paused';
  });

  heroSec.addEventListener('mouseleave', () => {
    tiltWrap.style.transform =
      'perspective(800px) rotateX(0deg) rotateY(0deg)';
    const shoeImg = tiltWrap.querySelector('.shoe-img-3d');
    if (shoeImg) shoeImg.style.animationPlayState = 'running';
  });
})();
