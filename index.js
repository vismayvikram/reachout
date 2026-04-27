// ═══════════════════════════════════════════════════════
//  index.js — ReachOut Landing Page
//  Handles:
//    1. Sticky nav show/hide on hero scroll
//    2. Scroll indicator hide after first scroll
//    3. IntersectionObserver scroll reveals
//    4. Stat counter animation (counts up)
//    5. Firebase stat loading via window.loadLandingStats()
// ═══════════════════════════════════════════════════════

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  initScrollIndicator();
  initRevealObserver();
  initStatsObserver();
});

// ── 1. STICKY NAV ────────────────────────────────────────
// Show nav once the hero section scrolls out of view
function initNav() {
  const nav  = document.getElementById("sticky-nav");
  const hero = document.getElementById("hero");

  const observer = new IntersectionObserver(
    ([entry]) => {
      // entry.isIntersecting = hero is visible
      nav.classList.toggle("visible", !entry.isIntersecting);
    },
    { threshold: 0.1 }
  );

  observer.observe(hero);
}

// ── 2. SCROLL INDICATOR ──────────────────────────────────
// Hide the "Scroll ↓" arrow after the user scrolls once
function initScrollIndicator() {
  const indicator = document.getElementById("scroll-indicator");
  let hidden = false;

  window.addEventListener("scroll", () => {
    if (!hidden && window.scrollY > 60) {
      indicator.classList.add("hidden");
      hidden = true;
    }
  }, { passive: true });
}

// ── 3. SCROLL REVEAL OBSERVER ────────────────────────────
// Watches elements with .reveal / .reveal-left / .reveal-right
// Adds .visible when they enter the viewport
function initRevealObserver() {
  const revealClasses = [".reveal", ".reveal-left", ".reveal-right"];
  const elements = document.querySelectorAll(revealClasses.join(", "));

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          // stagger delay if element has data-delay
          const delay = entry.target.dataset.delay || 0;
          setTimeout(() => {
            entry.target.classList.add("visible");
          }, delay);
          observer.unobserve(entry.target); // animate once
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach(el => observer.observe(el));
}

// ── 4. STAT COUNTER ANIMATION ────────────────────────────
// Counts a number up from 0 to target over ~1.2s
function animateCounter(element, target) {
  const duration = 1200;
  const start    = performance.now();

  function step(now) {
    const elapsed  = now - start;
    const progress = Math.min(elapsed / duration, 1);
    // ease out cubic
    const eased    = 1 - Math.pow(1 - progress, 3);
    const current  = Math.round(eased * target);

    element.textContent = current.toLocaleString();

    if (progress < 1) requestAnimationFrame(step);
  }

  requestAnimationFrame(step);
}

// ── 5. STATS OBSERVER ────────────────────────────────────
// Triggers counters when the stats section scrolls into view
// Uses real Firebase numbers if available, falls back to demo numbers
function initStatsObserver() {
  const statsSection = document.getElementById("stats-section");
  let triggered = false;

  const observer = new IntersectionObserver(
    ([entry]) => {
      if (entry.isIntersecting && !triggered) {
        triggered = true;
        observer.unobserve(statsSection);
        loadAndAnimateStats();
      }
    },
    { threshold: 0.3 }
  );

  observer.observe(statsSection);
}

async function loadAndAnimateStats() {
  // Try to get real numbers from Firebase
  // window.loadLandingStats is set by firebase-config.js
  let volCount     = 24;   // fallback demo numbers
  let needsCount   = 18;
  let matchesCount = 11;

  try {
    if (typeof window.loadLandingStats === "function") {
      const stats  = await window.loadLandingStats();
      volCount     = stats.volunteers  ?? volCount;
      needsCount   = stats.needs       ?? needsCount;
      matchesCount = stats.matches     ?? matchesCount;
    }
  } catch (e) {
    // Firebase not configured — use demo numbers
    console.warn("Landing stats: using demo numbers.", e.message);
  }

  // Animate all three counters
  animateCounter(document.getElementById("count-vol"),     volCount);
  animateCounter(document.getElementById("count-needs"),   needsCount);
  animateCounter(document.getElementById("count-matches"), matchesCount);
}
