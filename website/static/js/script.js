document.addEventListener("DOMContentLoaded", () => {
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  ).matches;
  const hasFinePointer = window.matchMedia(
    "(hover: hover) and (pointer: fine)",
  ).matches;

  if (!prefersReducedMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("js-enhanced");
  }

  initNavigation();
  initScrollReveals(prefersReducedMotion);
  initCounters(prefersReducedMotion);
  initPortfolio();
  initUIHelpers();

  if (!prefersReducedMotion && hasFinePointer) {
    initPointerEffects();
  }

  if (!prefersReducedMotion) {
    initHeroParticles();
  }
});

/* ===== 1. NAVIGATION, SCROLL PROGRESS & BACK TO TOP ===== */
function initNavigation() {
  const header = document.getElementById("siteHeader");
  const scrollProgress = document.getElementById("scrollProgress");
  const backToTop = document.getElementById("backToTop");
  const menuToggle = document.getElementById("menuToggle");
  const navMenu = document.getElementById("navLinks");
  const links = [...document.querySelectorAll(".nav-links a")];

  function setMenuOpen(open) {
    if (!navMenu || !menuToggle) return;
    navMenu.classList.toggle("show", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    const icon = menuToggle.querySelector("i");
    if (icon) {
      icon.classList.toggle("fa-bars", !open);
      icon.classList.toggle("fa-xmark", open);
    }
  }

  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setMenuOpen(!navMenu.classList.contains("show"));
    });

    links.forEach((link) =>
      link.addEventListener("click", () => setMenuOpen(false)),
    );

    document.addEventListener("click", (e) => {
      if (
        navMenu.classList.contains("show") &&
        !navMenu.contains(e.target) &&
        !menuToggle.contains(e.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("show")) {
        setMenuOpen(false);
      }
    });
  }

  const items = links
    .map((link) => ({
      link,
      section: link.hash ? document.getElementById(link.hash.slice(1)) : null,
    }))
    .filter((item) => item.section);

  function updateOnScroll() {
    const scrollY = window.scrollY;
    const docHeight =
      document.documentElement.scrollHeight - window.innerHeight;

    if (header) {
      header.classList.toggle("scrolled", scrollY > 40);
    }

    if (scrollProgress && docHeight > 0) {
      const progress = Math.min(1, Math.max(0, scrollY / docHeight));
      scrollProgress.style.transform = `scaleX(${progress})`;
    }

    if (backToTop) {
      backToTop.classList.toggle("visible", scrollY > 420);
    }

    if (items.length) {
      let current = items[0].link;
      items.forEach(({ link, section }) => {
        if (section.getBoundingClientRect().top <= 140) {
          current = link;
        }
      });

      if (window.innerHeight + scrollY >= document.body.scrollHeight - 4) {
        current = items[items.length - 1].link;
      }

      links.forEach((link) =>
        link.classList.toggle("active", link === current),
      );
    }
  }

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateOnScroll();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true },
  );

  window.addEventListener("load", updateOnScroll);
  window.addEventListener("hashchange", updateOnScroll);
  updateOnScroll();
}

/* ===== 2. INTERSECTION OBSERVER REVEALS ===== */
function initScrollReveals(prefersReducedMotion) {
  const revealNodes = [...document.querySelectorAll("[data-reveal]")];
  if (!revealNodes.length) return;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealNodes.forEach((node) => node.classList.add("is-revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const delay = Number(entry.target.dataset.delay || 0);
        if (delay > 0) {
          entry.target.style.transitionDelay = `${delay}ms`;
        }
        entry.target.classList.add("is-revealed");
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.14, rootMargin: "0px 0px -40px 0px" },
  );

  revealNodes.forEach((node) => observer.observe(node));
}

/* ===== 3. ANIMATED STAT COUNTERS ===== */
function initCounters(prefersReducedMotion) {
  const counters = [...document.querySelectorAll(".counter[data-count]")];
  if (!counters.length) return;

  function animateCounter(el) {
    const target = parseInt(el.dataset.count, 10);
    if (Number.isNaN(target)) return;

    if (prefersReducedMotion || target === 0) {
      el.textContent = String(target);
      return;
    }

    const duration = 1400;
    const startTime = performance.now();

    function frame(now) {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(eased * target));
      if (progress < 1) {
        requestAnimationFrame(frame);
      } else {
        el.textContent = String(target);
      }
    }

    requestAnimationFrame(frame);
  }

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        obs.unobserve(entry.target);
      });
    },
    { threshold: 0.4 },
  );

  counters.forEach((counter) => observer.observe(counter));
}

/* ===== 4. POINTER GLOW, CARD SPOTLIGHT & MAGNETIC BUTTONS ===== */
function initPointerEffects() {
  const cursorGlow = document.getElementById("cursorGlow");
  let targetX = window.innerWidth / 2;
  let targetY = window.innerHeight / 2;
  let currentX = targetX;
  let currentY = targetY;
  let glowRaf = null;

  if (cursorGlow) {
    const updateGlow = () => {
      currentX += (targetX - currentX) * 0.14;
      currentY += (targetY - currentY) * 0.14;
      cursorGlow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;

      if (
        Math.abs(targetX - currentX) > 0.4 ||
        Math.abs(targetY - currentY) > 0.4
      ) {
        glowRaf = requestAnimationFrame(updateGlow);
      } else {
        glowRaf = null;
      }
    };

    window.addEventListener(
      "pointermove",
      (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        cursorGlow.classList.add("active");
        if (!glowRaf) {
          glowRaf = requestAnimationFrame(updateGlow);
        }
      },
      { passive: true },
    );

    document.addEventListener("pointerleave", () => {
      cursorGlow.classList.remove("active");
    });
  }

  document.querySelectorAll(".spotlight-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - rect.left}px`);
      card.style.setProperty("--my", `${e.clientY - rect.top}px`);
    });
  });

  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (e) => {
      const rect = btn.getBoundingClientRect();
      const offsetX = (e.clientX - rect.left - rect.width / 2) * 0.16;
      const offsetY = (e.clientY - rect.top - rect.height / 2) * 0.18;
      btn.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    });

    btn.addEventListener("pointerleave", () => {
      btn.style.transform = "";
    });
  });
}

/* ===== 5. AMBIENT HERO PARTICLES ===== */
function initHeroParticles() {
  const canvas = document.getElementById("heroParticles");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const hero = canvas.closest(".hero");
  let width = 0;
  let height = 0;
  let particles = [];
  let rafId = null;
  let isHeroVisible = true;

  function createParticles() {
    const count = Math.min(36, Math.max(14, Math.floor(width / 42)));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.28,
      vy: -(Math.random() * 0.3 + 0.08),
      alpha: Math.random() * 0.45 + 0.15,
    }));
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createParticles();
  }

  function render() {
    if (!isHeroVisible || document.hidden) {
      rafId = null;
      return;
    }

    ctx.clearRect(0, 0, width, height);

    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.y < -10) p.y = height + 10;
      if (p.x < -10) p.x = width + 10;
      if (p.x > width + 10) p.x = -10;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(232, 205, 146, ${p.alpha})`;
      ctx.fill();
    });

    rafId = requestAnimationFrame(render);
  }

  function startLoop() {
    if (!rafId && isHeroVisible && !document.hidden) {
      rafId = requestAnimationFrame(render);
    }
  }

  resize();
  startLoop();

  window.addEventListener("resize", resize, { passive: true });
  document.addEventListener("visibilitychange", startLoop);

  if (hero && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      ([entry]) => {
        isHeroVisible = entry.isIntersecting;
        startLoop();
      },
      { threshold: 0.05 },
    );
    observer.observe(hero);
  }
}

/* ===== 6. PORTFOLIO CATEGORY FILTER & QUICK-VIEW MODAL ===== */
function initPortfolio() {
  const filterContainer = document.getElementById("portfolioFilters");
  const cards = [...document.querySelectorAll(".portfolio-card")];

  if (filterContainer && cards.length) {
    const categories = [
      "All",
      ...new Set(
        cards
          .map((card) => (card.dataset.category || "").trim())
          .filter(Boolean),
      ),
    ];

    if (categories.length > 2) {
      categories.forEach((category, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `filter-pill${index === 0 ? " active" : ""}`;
        btn.textContent = category;
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", String(index === 0));

        btn.addEventListener("click", () => {
          filterContainer.querySelectorAll(".filter-pill").forEach((pill) => {
            const active = pill === btn;
            pill.classList.toggle("active", active);
            pill.setAttribute("aria-selected", String(active));
          });

          cards.forEach((card) => {
            const matches =
              category === "All" ||
              (card.dataset.category || "").trim() === category;
            card.classList.toggle("is-hidden", !matches);
          });
        });

        filterContainer.appendChild(btn);
      });
    } else {
      filterContainer.remove();
    }
  }

  const modal = document.getElementById("projectModal");
  if (!modal || !cards.length) return;

  const modalImage = document.getElementById("modalImage");
  const modalCategory = document.getElementById("modalCategory");
  const modalTitle = document.getElementById("modalTitle");
  const modalDescription = document.getElementById("modalDescription");
  const modalClose = document.getElementById("modalClose");
  let lastFocused = null;

  function openModal(card) {
    lastFocused = document.activeElement;
    const { title, category, description, image } = card.dataset;

    if (modalCategory) modalCategory.textContent = category || "";
    if (modalTitle) modalTitle.textContent = title || "";
    if (modalDescription) modalDescription.textContent = description || "";

    if (modalImage) {
      if (image) {
        modalImage.src = image;
        modalImage.alt = title || "Project preview";
        modalImage.parentElement.style.display = "";
      } else {
        modalImage.removeAttribute("src");
        modalImage.parentElement.style.display = "none";
      }
    }

    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    modalClose?.focus();
  }

  function closeModal() {
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    lastFocused?.focus?.();
  }

  cards.forEach((card) => {
    card.addEventListener("click", () => openModal(card));
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openModal(card);
      }
    });
  });

  modal.querySelectorAll("[data-close-modal], #modalClose").forEach((el) => {
    el.addEventListener("click", closeModal);
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && modal.classList.contains("open")) {
      closeModal();
    }
  });
}

/* ===== 7. PASSWORD TOGGLE & FLASH MESSAGES ===== */
function initUIHelpers() {
  document.querySelectorAll(".password-toggle").forEach((button) => {
    button.addEventListener("click", () => {
      const input = button.closest(".login-field")?.querySelector("input");
      if (!input) return;

      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.setAttribute("aria-pressed", String(show));
      button.setAttribute(
        "aria-label",
        show ? "Hide password" : "Show password",
      );

      const icon = button.querySelector("i");
      icon?.classList.toggle("fa-eye", !show);
      icon?.classList.toggle("fa-eye-slash", show);
    });
  });

  document.querySelectorAll(".message-dismiss").forEach((button) => {
    button.addEventListener("click", () => {
      const box = button.closest(".form-message");
      if (!box) return;
      box.classList.add("is-dismissed");
      setTimeout(() => box.remove(), 300);
    });
  });
}
