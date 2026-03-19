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
   1. PARTICLE / STAR FIELD CANVAS (3D depth effect)
   ============================================================ */
function initParticleCanvas() {
  const canvas = document.getElementById("bg-canvas");
  if (!canvas) return;

  const ctx = canvas.getContext("2d");
  let W, H, particles, mouseX = 0, mouseY = 0, raf;

  const PARTICLE_COUNT = 140;
  const CONNECTION_DIST = 130;
  const PRIMARY   = "99,102,241";
  const ACCENT    = "6,182,212";

  function resize() {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function randomBetween(a, b) {
    return a + Math.random() * (b - a);
  }

  function createParticle() {
    return {
      x:    randomBetween(0, W),
      y:    randomBetween(0, H),
      z:    randomBetween(0.2, 1.0),           // depth (z=1 = close)
      vx:   randomBetween(-0.3, 0.3),
      vy:   randomBetween(-0.3, 0.3),
      r:    randomBetween(1, 2.5),
      color: Math.random() > 0.5 ? PRIMARY : ACCENT,
    };
  }

  function initParticles() {
    particles = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      particles.push(createParticle());
    }
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Subtle gradient overlay for depth
    const grad = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.7);
    grad.addColorStop(0, "rgba(99,102,241,0.04)");
    grad.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    particles.forEach((p, i) => {
      // Parallax offset based on mouse
      const mx = (mouseX / W - 0.5) * 40 * p.z;
      const my = (mouseY / H - 0.5) * 40 * p.z;
      const px = p.x + mx;
      const py = p.y + my;

      // Draw particle
      ctx.beginPath();
      ctx.arc(px, py, p.r * p.z, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${p.color},${0.3 + 0.5 * p.z})`;
      ctx.fill();

      // Draw connections
      for (let j = i + 1; j < particles.length; j++) {
        const q  = particles[j];
        const qx = q.x + (mouseX / W - 0.5) * 40 * q.z;
        const qy = q.y + (mouseY / H - 0.5) * 40 * q.z;
        const dx = px - qx;
        const dy = py - qy;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < CONNECTION_DIST) {
          const alpha = (1 - dist / CONNECTION_DIST) * 0.25 * Math.min(p.z, q.z);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(qx, qy);
          ctx.strokeStyle = `rgba(${p.color},${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Wrap
      if (p.x < -10) p.x = W + 10;
      else if (p.x > W + 10) p.x = -10;
      if (p.y < -10) p.y = H + 10;
      else if (p.y > H + 10) p.y = -10;
    });

    raf = requestAnimationFrame(draw);
  }

  resize();
  initParticles();
  draw();

  window.addEventListener("resize", () => {
    cancelAnimationFrame(raf);
    resize();
    initParticles();
    draw();
  });

  document.addEventListener("mousemove", (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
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
