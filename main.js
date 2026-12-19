/**
 * ==========================================================================
 * JOSHUA BRITO — LÓGICA PRINCIPAL (main.js)
 * GSAP 3.13.0 + ScrollTrigger + Lenis 1.3.27
 * Transições em pixel, Mini Cases FIAP (5 passos), Canvas Interativo e Modal
 * ==========================================================================
 */

(() => {
  "use strict";

  const COLORS = {
    blue: "#0131CD",
    white: "#FFFFFF",
    lime: "#B9FC01",
    ink: "#060B1E"
  };

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const projects = Array.isArray(window.PROJECTS_DATA) ? window.PROJECTS_DATA : [];
  const certificates = Array.isArray(window.CERTIFICATES_DATA) ? window.CERTIFICATES_DATA : [];

  let lenis = null;
  let activeCategory = "Todos";
  let currentFilteredProjects = [...projects];
  let currentModalIndex = 0;
  let lastFocusedElement = null;

  /* ========================================================================
     1. SMOOTH SCROLL (LENIS) + GSAP SCROLLTRIGGER
     ======================================================================== */
  function initSmoothScroll() {
    if (typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      gsap.registerPlugin(ScrollTrigger);
    }

    if (typeof Lenis !== "undefined" && !prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.12,
        easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
        smoothWheel: true,
        wheelMultiplier: 0.95,
        touchMultiplier: 1.4
      });

      lenis.on("scroll", () => {
        if (typeof ScrollTrigger !== "undefined") {
          ScrollTrigger.update();
        }
        updateScrollProgress();
      });

      if (typeof gsap !== "undefined") {
        gsap.ticker.add((time) => {
          lenis.raf(time * 1000);
        });
        gsap.ticker.lagSmoothing(0);
      } else {
        const raf = (time) => {
          lenis.raf(time);
          requestAnimationFrame(raf);
        };
        requestAnimationFrame(raf);
      }
    } else {
      window.addEventListener("scroll", updateScrollProgress, { passive: true });
    }
  }

  function scrollToTarget(selector) {
    const target = document.querySelector(selector);
    if (!target) return;

    if (lenis) {
      lenis.scrollTo(target, { offset: -74, duration: 1.1 });
    } else {
      target.scrollIntoView({ behavior: "smooth" });
    }
  }

  function updateScrollProgress() {
    const bar = document.getElementById("scrollProgressBar");
    if (!bar) return;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    bar.style.transform = `scaleX(${progress})`;
  }

  /* ========================================================================
     2. CORTINA DE TRANSIÇÃO EM PIXELS & COREOGRAFIA DA HOME
     ======================================================================== */
  function initPixelCurtainAndHero() {
    const curtain = document.getElementById("pixelCurtain");
    const heroFadeItems = document.querySelectorAll(
      ".hero__topbar, .hero__statement, .hero__cta-group, .hero-canvas-card, .hero__scroll-cue"
    );

    if (prefersReducedMotion || typeof gsap === "undefined") {
      if (curtain) curtain.style.display = "none";
      return;
    }

    if (curtain) {
      const cols = window.innerWidth < 768 ? 8 : 14;
      const rows = window.innerWidth < 768 ? 10 : 8;
      curtain.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
      curtain.style.gridTemplateRows = `repeat(${rows}, 1fr)`;
      curtain.classList.add("is-active");

      const frag = document.createDocumentFragment();
      const total = cols * rows;
      for (let i = 0; i < total; i += 1) {
        const cell = document.createElement("div");
        cell.className = "pixel-curtain__cell";
        if (i % 19 === 0 || i % 31 === 0) {
          cell.classList.add("is-lime");
        }
        frag.appendChild(cell);
      }
      curtain.innerHTML = "";
      curtain.appendChild(frag);
    }

    gsap.set(heroFadeItems, { opacity: 0, y: 24 });

    const tl = gsap.timeline({
      defaults: { ease: "power4.out" },
      onComplete: () => {
        if (curtain) {
          curtain.classList.remove("is-active");
          curtain.style.display = "none";
        }
      }
    });

    if (curtain) {
      tl.to(".pixel-curtain__cell", {
        scale: 0,
        opacity: 0,
        duration: 0.42,
        stagger: { amount: 0.38, from: "random" },
        ease: "power3.inOut"
      });
    }

    tl.to(
      heroFadeItems,
      {
        opacity: 1,
        y: 0,
        duration: 0.65,
        stagger: 0.09,
        clearProps: "transform,opacity"
      },
      "-=0.22"
    );
  }

  /* ========================================================================
     3. GERADOR DE PIXELS: HERO, DIVISORES ENTRE SEÇÕES E MONOGRAMA "JB"
     ======================================================================== */
  function initHeroFloatingPixels() {
    const container = document.getElementById("heroPixels");
    if (!container) return;

    const specs = [
      { top: "18%", left: "4%", size: 14, variant: "lime" },
      { top: "24%", right: "5%", size: 18, variant: "lime" },
      { top: "56%", left: "3%", size: 12, variant: "white" },
      { top: "74%", right: "7%", size: 14, variant: "white" },
      { top: "82%", left: "22%", size: 10, variant: "lime" }
    ];

    container.innerHTML = "";
    const created = [];

    specs.forEach((p) => {
      const el = document.createElement("span");
      el.className = `hero-pixel ${p.variant === "white" ? "hero-pixel--white" : ""}`;
      el.style.width = `${p.size}px`;
      el.style.height = `${p.size}px`;
      if (p.top) el.style.top = p.top;
      if (p.left) el.style.left = p.left;
      if (p.right) el.style.right = p.right;
      container.appendChild(el);
      created.push(el);
    });

    if (prefersReducedMotion || typeof gsap === "undefined") return;

    created.forEach((el, idx) => {
      gsap.to(el, {
        y: idx % 2 === 0 ? -10 : 10,
        duration: 2.8 + idx * 0.35,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut"
      });
    });
  }

  function initPixelDividers() {
    const dividers = document.querySelectorAll(".pixel-divider");
    if (!dividers.length) return;

    const cols = window.innerWidth < 768 ? 16 : 32;
    const rows = 2;

    dividers.forEach((divider, dIdx) => {
      const seedOffset = Number(divider.dataset.seed || dIdx + 1) * 17.3;
      divider.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;
      divider.innerHTML = "";

      const frag = document.createDocumentFragment();
      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const cell = document.createElement("div");
          cell.className = "pixel-divider__cell";

          const raw = Math.sin((c + 1) * 12.9898 + (r + 1) * 78.233 + seedOffset) * 43758.5453;
          const rand = raw - Math.floor(raw);

          if (rand > 0.86) {
            cell.style.backgroundColor = COLORS.lime;
            cell.dataset.pixelActive = "true";
          } else if (rand > 0.62) {
            cell.style.backgroundColor = "rgba(255, 255, 255, 0.22)";
            cell.dataset.pixelActive = "true";
          } else {
            cell.style.backgroundColor = "transparent";
          }
          frag.appendChild(cell);
        }
      }

      divider.appendChild(frag);

      if (!prefersReducedMotion && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
        const activeCells = divider.querySelectorAll('[data-pixel-active="true"]');
        ScrollTrigger.create({
          trigger: divider,
          start: "top 92%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              activeCells,
              { scale: 0, opacity: 0 },
              {
                scale: 1,
                opacity: 1,
                duration: 0.42,
                stagger: { amount: 0.32, from: "random" },
                ease: "back.out(1.6)",
                clearProps: "transform,opacity"
              }
            );
          }
        });
      }
    });
  }

  function initMonogramGrid() {
    const grid = document.getElementById("monogramGrid");
    if (!grid) return;

    // Matriz 13x7 representando "JB." nivelado (J e B com 7 linhas exatas): 1 = white, 2 = lime, 0 = vazio
    const pattern = [
      "0111100111000",
      "0000100100100",
      "0000100100100",
      "0000100111000",
      "0100100100100",
      "0100100100100",
      "0011000111020"
    ];

    grid.innerHTML = "";
    const frag = document.createDocumentFragment();

    pattern.forEach((row) => {
      for (const ch of row) {
        const cell = document.createElement("span");
        cell.className = "monogram-cell";
        if (ch === "1") cell.classList.add("is-white");
        if (ch === "2") cell.classList.add("is-lime");
        frag.appendChild(cell);
      }
    });

    grid.appendChild(frag);

    if (!prefersReducedMotion && typeof gsap !== "undefined" && typeof ScrollTrigger !== "undefined") {
      const cells = grid.querySelectorAll(".monogram-cell");
      ScrollTrigger.create({
        trigger: ".profile-card",
        start: "top 90%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            cells,
            { scale: 0.25, opacity: 0 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.35,
              stagger: { amount: 0.42, from: "start" },
              ease: "back.out(1.4)",
              clearProps: "transform,opacity"
            }
          );
        }
      });
    }
  }

  /* ========================================================================
     4. NAVEGAÇÃO, MENU MOBILE, TELEMETRIA E CURSOR CUSTOMIZADO
     ======================================================================== */
  function initNavigationAndHeader() {
    const menuToggle = document.getElementById("menuToggle");
    const mobileMenu = document.getElementById("mobileMenu");
    const navLinks = document.querySelectorAll(".site-nav__link");

    document.querySelectorAll("[data-scroll-to]").forEach((el) => {
      el.addEventListener("click", (e) => {
        const target = el.getAttribute("data-scroll-to");
        if (!target || !target.startsWith("#")) return;
        e.preventDefault();

        if (mobileMenu && mobileMenu.classList.contains("is-open")) {
          toggleMobileMenu(false);
        }
        scrollToTarget(target);
      });
    });

    const backToTopBtn = document.getElementById("backToTopBtn");
    if (backToTopBtn) {
      backToTopBtn.addEventListener("click", () => scrollToTarget("#home"));
    }

    function toggleMobileMenu(forceState) {
      if (!menuToggle || !mobileMenu) return;
      const isOpen =
        typeof forceState === "boolean"
          ? forceState
          : !mobileMenu.classList.contains("is-open");

      mobileMenu.classList.toggle("is-open", isOpen);
      mobileMenu.setAttribute("aria-hidden", String(!isOpen));
      menuToggle.setAttribute("aria-expanded", String(isOpen));
      menuToggle.setAttribute(
        "aria-label",
        isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
      );

      if (lenis) {
        if (isOpen) lenis.stop();
        else lenis.start();
      }
    }

    if (menuToggle) {
      menuToggle.addEventListener("click", () => toggleMobileMenu());
    }

    function setActiveNav(sectionId) {
      navLinks.forEach((link) => {
        const isMatch = link.getAttribute("data-scroll-to") === `#${sectionId}`;
        link.classList.toggle("is-active", isMatch);
      });
    }

    if (typeof ScrollTrigger !== "undefined") {
      document.querySelectorAll("[data-section]").forEach((section) => {
        const id = section.dataset.section;
        ScrollTrigger.create({
          trigger: section,
          start: "top 40%",
          end: "bottom 40%",
          onEnter: () => setActiveNav(id),
          onEnterBack: () => setActiveNav(id)
        });
      });
    }
  }

  function initHeroTelemetry() {
    const clockEl = document.getElementById("liveClock");
    const coordsEl = document.getElementById("mouseCoords");
    const yearEl = document.getElementById("currentYear");

    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }

    if (clockEl) {
      const updateClock = () => {
        try {
          const formatted = new Intl.DateTimeFormat("pt-BR", {
            timeZone: "America/Recife",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false
          }).format(new Date());
          clockEl.textContent = `BRT ${formatted}`;
        } catch {
          clockEl.textContent = `LOCAL ${new Date().toLocaleTimeString("pt-BR")}`;
        }
      };
      updateClock();
      setInterval(updateClock, 1000);
    }

    if (coordsEl) {
      window.addEventListener(
        "mousemove",
        (e) => {
          const x = String(Math.round(e.clientX)).padStart(3, "0");
          const y = String(Math.round(e.clientY)).padStart(3, "0");
          coordsEl.textContent = `X:${x} Y:${y}`;
        },
        { passive: true }
      );
    }
  }

  function initCustomCursorAndMagnetics() {
    const isFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!isFinePointer || prefersReducedMotion || typeof gsap === "undefined") return;

    const cursor = document.getElementById("customCursor");
    const labelEl = document.getElementById("customCursorLabel");

    if (cursor && labelEl) {
      const moveX = gsap.quickTo(cursor, "x", { duration: 0.2, ease: "power3.out" });
      const moveY = gsap.quickTo(cursor, "y", { duration: 0.2, ease: "power3.out" });

      window.addEventListener("mousemove", (e) => {
        cursor.classList.add("is-visible");
        moveX(e.clientX);
        moveY(e.clientY);
      });

      document.addEventListener("mouseleave", () => {
        cursor.classList.remove("is-visible");
      });

      document.addEventListener("mouseover", (e) => {
        const target = e.target.closest("[data-cursor]");
        if (target) {
          labelEl.textContent = target.dataset.cursor;
          cursor.classList.add("is-labeled");
        }
      });

      document.addEventListener("mouseout", (e) => {
        const target = e.target.closest("[data-cursor]");
        if (target && !target.contains(e.relatedTarget)) {
          labelEl.textContent = "";
          cursor.classList.remove("is-labeled");
        }
      });
    }

    document.querySelectorAll(".magnetic").forEach((btn) => {
      const xTo = gsap.quickTo(btn, "x", { duration: 0.35, ease: "power3.out" });
      const yTo = gsap.quickTo(btn, "y", { duration: 0.35, ease: "power3.out" });

      btn.addEventListener("mousemove", (e) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - rect.left - rect.width / 2) * 0.2;
        const dy = (e.clientY - rect.top - rect.height / 2) * 0.2;
        xTo(dx);
        yTo(dy);
      });

      btn.addEventListener("mouseleave", () => {
        xTo(0);
        yTo(0);
      });
    });
  }

  /* ========================================================================
     5. RENDERIZAÇÃO DINÂMICA DE MINI CASES (5 PASSOS FIAP) + MODAL
     ======================================================================== */
  function createProjectVisualSVG(pattern, index) {
    const bgGrid = `
      <defs>
        <pattern id="grid-${index}" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M 24 0 L 0 0 0 24" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1" />
        </pattern>
      </defs>
      <rect width="640" height="320" fill="${COLORS.ink}" />
      <rect width="640" height="320" fill="url(#grid-${index})" />
    `;

    let art = "";

    switch (pattern) {
      case "nodes":
        art = `
          <line x1="120" y1="160" x2="320" y2="96" stroke="${COLORS.white}" stroke-width="3" />
          <line x1="120" y1="160" x2="320" y2="224" stroke="${COLORS.white}" stroke-width="3" />
          <line x1="320" y1="96" x2="520" y2="160" stroke="${COLORS.lime}" stroke-width="4" />
          <line x1="320" y1="224" x2="520" y2="160" stroke="${COLORS.blue}" stroke-width="4" />
          <rect x="88" y="128" width="64" height="64" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="3" />
          <rect x="288" y="64" width="64" height="64" fill="${COLORS.lime}" />
          <rect x="288" y="192" width="64" height="64" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="3" />
          <rect x="488" y="128" width="64" height="64" fill="${COLORS.lime}" />
        `;
        break;
      case "matrix":
        art = `
          <rect x="56" y="54" width="196" height="196" fill="${COLORS.blue}" fill-opacity="0.35" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="78" y="76" width="40" height="40" fill="${COLORS.lime}" />
          <rect x="134" y="76" width="40" height="40" fill="${COLORS.white}" />
          <rect x="190" y="132" width="40" height="40" fill="${COLORS.lime}" />
          <line x1="252" y1="100" x2="372" y2="100" stroke="${COLORS.lime}" stroke-width="4" />
          <line x1="252" y1="156" x2="430" y2="156" stroke="${COLORS.white}" stroke-width="3" stroke-dasharray="8 6" />
          <rect x="372" y="70" width="208" height="176" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="396" y="98" width="160" height="22" fill="${COLORS.lime}" />
          <rect x="396" y="136" width="128" height="14" fill="${COLORS.white}" />
          <rect x="396" y="164" width="146" height="14" fill="${COLORS.white}" opacity="0.65" />
          <rect x="396" y="196" width="84" height="28" fill="${COLORS.lime}" />
        `;
        break;
      case "bars":
        art = `
          <rect x="88" y="186" width="52" height="84" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="164" y="142" width="52" height="128" fill="${COLORS.white}" opacity="0.85" />
          <rect x="240" y="102" width="52" height="168" fill="${COLORS.lime}" />
          <rect x="316" y="128" width="52" height="142" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="392" y="76" width="52" height="194" fill="${COLORS.lime}" />
          <rect x="468" y="116" width="52" height="154" fill="${COLORS.white}" />
          <line x1="64" y1="270" x2="576" y2="270" stroke="${COLORS.white}" stroke-width="3" />
        `;
        break;
      case "waves":
        art = `
          <path d="M 32 224 Q 124 104 216 180 T 392 148 T 608 98" fill="none" stroke="${COLORS.lime}" stroke-width="5" />
          <path d="M 32 252 Q 140 156 236 212 T 428 180 T 608 148" fill="none" stroke="${COLORS.blue}" stroke-width="5" />
          <circle cx="216" cy="180" r="10" fill="${COLORS.white}" />
          <circle cx="392" cy="148" r="13" fill="${COLORS.lime}" />
          <circle cx="524" cy="116" r="10" fill="${COLORS.white}" />
        `;
        break;
      case "pixels":
        art = `
          <rect x="96" y="64" width="44" height="44" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="148" y="116" width="44" height="44" fill="${COLORS.lime}" />
          <rect x="200" y="64" width="44" height="44" fill="${COLORS.white}" />
          <rect x="252" y="116" width="44" height="44" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="304" y="168" width="44" height="44" fill="${COLORS.lime}" />
          <rect x="356" y="116" width="44" height="44" fill="${COLORS.white}" />
          <rect x="408" y="64" width="44" height="44" fill="${COLORS.lime}" />
          <rect x="460" y="116" width="44" height="44" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="148" y="200" width="96" height="44" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="408" y="200" width="96" height="44" fill="${COLORS.lime}" />
        `;
        break;
      default:
        art = `
          <rect x="64" y="72" width="512" height="176" fill="${COLORS.blue}" fill-opacity="0.35" stroke="${COLORS.white}" stroke-width="2" />
          <rect x="96" y="102" width="210" height="40" fill="${COLORS.white}" />
          <rect x="324" y="102" width="120" height="40" fill="${COLORS.lime}" />
          <rect x="164" y="164" width="286" height="48" fill="${COLORS.lime}" />
          <rect x="470" y="164" width="74" height="48" fill="${COLORS.blue}" stroke="${COLORS.white}" stroke-width="2" />
        `;
        break;
    }

    return `
      <svg class="project-card__svg" viewBox="0 0 640 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        ${bgGrid}
        ${art}
      </svg>
    `;
  }

  function renderProjectFilters() {
    const filterContainer = document.getElementById("projectFilters");
    if (!filterContainer) return;

    const orderedThemes = ["Todos", "Sistemas Web", "IA & Automação", "Dados & Dashboards"];
    const dynamicThemes = [...new Set(projects.map((p) => p.category))];
    const categories = [
      ...orderedThemes.filter((t) => t === "Todos" || dynamicThemes.includes(t)),
      ...dynamicThemes.filter((t) => !orderedThemes.includes(t))
    ];

    filterContainer.innerHTML = "";

    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill ${cat === activeCategory ? "is-active" : ""}`;
      btn.textContent = cat;
      btn.setAttribute("role", "tab");
      btn.setAttribute("aria-selected", String(cat === activeCategory));
      btn.dataset.cursor = "FILTRAR";

      btn.addEventListener("click", () => {
        if (activeCategory === cat) return;
        activeCategory = cat;
        filterContainer.querySelectorAll(".filter-pill").forEach((pill) => {
          const active = pill.textContent === cat;
          pill.classList.toggle("is-active", active);
          pill.setAttribute("aria-selected", String(active));
        });
        renderProjectsGrid(true);
      });

      filterContainer.appendChild(btn);
    });
  }

  function truncateText(text, maxLen) {
    if (!text || text.length <= maxLen) return text || "";
    return `${text.slice(0, maxLen).trim()}...`;
  }

  function renderProjectsGrid(animate = false) {
    const grid = document.getElementById("projectsGrid");
    const countEl = document.getElementById("projectCount");
    if (!grid) return;

    currentFilteredProjects =
      activeCategory === "Todos"
        ? [...projects]
        : projects.filter((p) => p.category === activeCategory);

    if (countEl) {
      const count = String(currentFilteredProjects.length).padStart(2, "0");
      countEl.textContent = `${count} ${currentFilteredProjects.length === 1 ? "CASE" : "CASES"}`;
    }

    grid.innerHTML = "";

    if (!currentFilteredProjects.length) {
      grid.innerHTML = `
        <div class="projects-empty">
          <span class="badge badge--lime badge--xs">EM ATUALIZAÇÃO</span>
          <h3>Projetos reais em curadoria</h3>
          <p>Os mini cases selecionados com repositórios, demonstrações e evidências verificáveis estão sendo adicionados aqui.</p>
        </div>
      `;
      return;
    }

    const frag = document.createDocumentFragment();

    currentFilteredProjects.forEach((project, idx) => {
      const card = document.createElement("article");
      card.className = "project-card";
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", `Abrir case completo do projeto ${project.title}`);
      card.dataset.cursor = "VER CASE";

      const tagsMarkup = (project.stack || [])
        .map((tag) => `<span class="tech-tag">${tag}</span>`)
        .join("");

      const statusClass =
        project.status && project.status.toLowerCase().includes("desenvolvimento")
          ? "status-pill status-pill--wip"
          : "status-pill";

      const evidenceLabel = project.evidencias?.repoLabel || "Ver no GitHub";

      const mediaContent = project.image
        ? `<img class="project-card__img" src="${project.image}" alt="Capa do projeto ${project.title}" loading="lazy" />`
        : createProjectVisualSVG(project.visualPattern, `${project.index}-${idx}`);

      card.innerHTML = `
        <div class="project-card__media">
          ${mediaContent}
        </div>
        <div class="project-card__body">
          <div class="project-card__header-row">
            <span class="badge badge--lime badge--xs">${project.category}</span>
            <span class="${statusClass}">${project.status || "Concluído"}</span>
          </div>
          <div class="project-card__meta mono-text">
            <span>${project.index} // ${project.year} · ${project.context}</span>
          </div>
          <h3 class="project-card__title">${project.title}</h3>
          <p class="project-card__summary">${project.summary}</p>
          <ol class="project-card__fiap-list">
            <li><strong>01. Problema:</strong> ${truncateText(project.problema, 115)}</li>
            <li><strong>02. Abordagem &amp; Arquitetura:</strong> ${truncateText(project.abordagem, 115)}</li>
            <li><strong>03. Resultado &amp; Impacto:</strong> ${truncateText(project.resultado, 115)}</li>
            <li><strong>04. Evidências:</strong> ${evidenceLabel} (${truncateText(project.evidencias?.note, 80)})</li>
            <li><strong>05. Aprendizados:</strong> ${truncateText(project.aprendizados, 115)}</li>
          </ol>
          <div class="project-card__tags">${tagsMarkup}</div>
          <div class="project-card__actions">
            <span class="project-card__cta">Abrir estudo de caso completo →</span>
            <div class="project-card__ext-links">
              ${
                project.evidencias?.github
                  ? `<a href="${project.evidencias.github}" target="_blank" rel="noopener noreferrer" class="project-card__repo-link" data-stop-card>GitHub ↗</a>`
                  : ""
              }
              ${
                project.evidencias?.linkedin
                  ? `<a href="${project.evidencias.linkedin}" target="_blank" rel="noopener noreferrer" class="project-card__repo-link" data-stop-card>LinkedIn ↗</a>`
                  : ""
              }
            </div>
          </div>
        </div>
      `;

      const openHandler = () => openProjectModal(project.id);
      card.addEventListener("click", (e) => {
        if (e.target.closest("[data-stop-card]")) return;
        openHandler();
      });
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openHandler();
        }
      });

      frag.appendChild(card);
    });

    grid.appendChild(frag);

    if (typeof gsap !== "undefined" && !prefersReducedMotion) {
      const cards = grid.querySelectorAll(".project-card");
      if (animate) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 24, scale: 0.98 },
          {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.45,
            stagger: 0.07,
            ease: "power3.out",
            clearProps: "transform,opacity",
            onComplete: () => {
              if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
            }
          }
        );
      } else if (typeof ScrollTrigger !== "undefined") {
        ScrollTrigger.create({
          trigger: grid,
          start: "top 88%",
          once: true,
          onEnter: () => {
            gsap.fromTo(
              cards,
              { opacity: 0, y: 30 },
              {
                opacity: 1,
                y: 0,
                duration: 0.6,
                stagger: 0.08,
                ease: "power3.out",
                clearProps: "transform,opacity"
              }
            );
          }
        });
      }
    }
  }

  /* Modal de Mini Case (5 Passos FIAP) */
  function initProjectModal() {
    const modal = document.getElementById("projectModal");
    if (!modal) return;

    modal.querySelectorAll("[data-close-modal]").forEach((el) => {
      el.addEventListener("click", closeProjectModal);
    });

    const prevBtn = document.getElementById("modalPrevBtn");
    const nextBtn = document.getElementById("modalNextBtn");
    if (prevBtn) prevBtn.addEventListener("click", () => navigateModal(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => navigateModal(1));

    document.addEventListener("keydown", (e) => {
      if (!modal.classList.contains("is-open")) return;
      if (e.key === "Escape") closeProjectModal();
      if (e.key === "ArrowLeft") navigateModal(-1);
      if (e.key === "ArrowRight") navigateModal(1);
    });
  }

  function populateModal(project) {
    document.getElementById("modalCategory").textContent = project.category;
    const statusEl = document.getElementById("modalStatus");
    if (statusEl) {
      statusEl.textContent = project.status || "Concluído";
      statusEl.className =
        project.status && project.status.toLowerCase().includes("desenvolvimento")
          ? "status-pill status-pill--wip"
          : "status-pill";
    }
    document.getElementById("modalIndexYear").textContent = `${project.index} // ${project.year}`;
    document.getElementById("modalVisual").innerHTML = project.image
      ? `<img class="project-modal__img" src="${project.image}" alt="Capa do projeto ${project.title}" />`
      : createProjectVisualSVG(project.visualPattern, `modal-${project.index}`);
    document.getElementById("modalTitle").textContent = project.title;
    document.getElementById("modalSubtitle").textContent = project.subtitle;
    document.getElementById("modalRole").textContent = project.role;
    document.getElementById("modalContext").textContent = project.context;
    document.getElementById("modalYear").textContent = project.year;

    // 5 Passos FIAP
    document.getElementById("modalProblema").textContent = project.problema;
    document.getElementById("modalAbordagem").textContent = project.abordagem;
    document.getElementById("modalResultado").textContent = project.resultado;
    document.getElementById("modalEvidenciasNote").textContent = project.evidencias?.note || "";
    document.getElementById("modalAprendizados").textContent = project.aprendizados;

    const stackEl = document.getElementById("modalStack");
    stackEl.innerHTML = (project.stack || [])
      .map((item) => `<span class="tech-tag">${item}</span>`)
      .join("");

    const metricsEl = document.getElementById("modalMetrics");
    const metricsList = project.evidencias?.metrics || [];
    metricsEl.style.display = metricsList.length ? "" : "none";
    metricsEl.innerHTML = metricsList
      .map(
        (m) => `
          <div class="modal-metric-box">
            <strong>${m.value}</strong>
            <span>${m.label}</span>
          </div>
        `
      )
      .join("");

    const linksEl = document.getElementById("modalLinks");
    if (linksEl) {
      const linkItems = [];
      if (project.evidencias?.github) {
        linkItems.push(`
          <a href="${project.evidencias.github}" target="_blank" rel="noopener noreferrer" class="btn btn--lime btn--sm">
            <span>Repositório GitHub</span>
            <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
        `);
      }
      if (project.evidencias?.demo) {
        linkItems.push(`
          <a href="${project.evidencias.demo}" target="_blank" rel="noopener noreferrer" class="btn btn--outline-white btn--sm">
            <span>Ver Demo ao Vivo</span>
            <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
        `);
      }
      if (project.evidencias?.linkedin) {
        linkItems.push(`
          <a href="${project.evidencias.linkedin}" target="_blank" rel="noopener noreferrer" class="btn btn--outline-white btn--sm">
            <span>LinkedIn</span>
            <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
        `);
      }
      linksEl.innerHTML = linkItems.join("");
    }

    const dialog = document.querySelector(".project-modal__dialog");
    if (dialog) dialog.scrollTop = 0;
  }

  function openProjectModal(projectId) {
    const modal = document.getElementById("projectModal");
    if (!modal) return;

    const idx = projects.findIndex((p) => p.id === projectId);
    if (idx === -1) return;

    currentModalIndex = idx;
    lastFocusedElement = document.activeElement;
    populateModal(projects[currentModalIndex]);

    modal.classList.add("is-open");
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lenis) lenis.stop();

    const closeBtn = document.getElementById("modalCloseBtn");
    if (closeBtn) closeBtn.focus();
  }

  function closeProjectModal() {
    const modal = document.getElementById("projectModal");
    if (!modal || !modal.classList.contains("is-open")) return;

    modal.classList.remove("is-open");
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    if (lenis) lenis.start();

    if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
      lastFocusedElement.focus();
    }
  }

  function navigateModal(direction) {
    if (!projects.length) return;
    currentModalIndex = (currentModalIndex + direction + projects.length) % projects.length;
    populateModal(projects[currentModalIndex]);
  }

  /* ========================================================================
     5B. RENDERIZAÇÃO DINÂMICA DE CERTIFICADOS (ORDEM CRONOLÓGICA)
     ======================================================================== */
  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
    }
    return fallbackCopyText(text);
  }

  function fallbackCopyText(text) {
    return new Promise((resolve, reject) => {
      const temp = document.createElement("textarea");
      temp.value = text;
      temp.setAttribute("readonly", "");
      temp.style.position = "fixed";
      temp.style.top = "-9999px";
      temp.style.left = "-9999px";
      document.body.appendChild(temp);
      temp.select();
      try {
        const ok = document.execCommand("copy");
        document.body.removeChild(temp);
        if (ok) resolve();
        else reject(new Error("copy failed"));
      } catch (err) {
        document.body.removeChild(temp);
        reject(err);
      }
    });
  }

  function renderCertificatesGrid() {
    const grid = document.getElementById("certificatesGrid");
    const countEl = document.getElementById("certificateCount");
    if (!grid) return;

    if (countEl) {
      const count = String(certificates.length).padStart(2, "0");
      countEl.textContent = `${count} ${certificates.length === 1 ? "CERTIFICADO" : "CERTIFICADOS"}`;
    }

    grid.innerHTML = "";
    if (!certificates.length) return;

    const frag = document.createDocumentFragment();

    certificates.forEach((cert) => {
      const card = document.createElement("article");
      card.className = "certificate-card";
      card.setAttribute("aria-label", `Certificado: ${cert.title}`);

      const metaChips = [
        `<span class="cert-meta-chip">Data: ${cert.date}</span>`
      ];
      if (cert.workload) {
        metaChips.push(`<span class="cert-meta-chip">Carga horária: ${cert.workload}</span>`);
      }
      if (cert.location) {
        metaChips.push(`<span class="cert-meta-chip">Local: ${cert.location}</span>`);
      }

      const skillsMarkup =
        Array.isArray(cert.skills) && cert.skills.length
          ? `<div class="certificate-card__skills">${cert.skills
              .map((s) => `<span class="tech-tag">${s}</span>`)
              .join("")}</div>`
          : "";

      const codesMarkup =
        Array.isArray(cert.codes) && cert.codes.length
          ? `<div class="certificate-card__codes">${cert.codes
              .map(
                (c) => `
                <div class="cert-code-box">
                  <span class="cert-code-box__label">${c.label}</span>
                  <div class="cert-code-box__row">
                    <code class="cert-code-box__value">${c.value}</code>
                    <button
                      type="button"
                      class="cert-copy-btn"
                      data-copy-code="${c.value}"
                      data-cursor="COPIAR"
                      aria-label="Copiar ${c.label} de ${cert.title}"
                    >Copiar</button>
                  </div>
                </div>
              `
              )
              .join("")}</div>`
          : "";

      const actionLinks = [];
      if (cert.validationUrl) {
        actionLinks.push(`
          <a
            href="${cert.validationUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn--lime btn--sm"
            data-cursor="VALIDAR"
            aria-label="${cert.validationLabel || "Validar certificado"} de ${cert.title} (abre em nova aba)"
          >
            <span>${cert.validationLabel || "Validar certificado"}</span>
            <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
        `);
        if (cert.fileUrl) {
          actionLinks.push(`
            <a
              href="${cert.fileUrl}"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn--outline-white btn--sm"
              data-cursor="PDF"
              aria-label="Ver PDF do certificado ${cert.title} (abre em nova aba)"
            >
              <span>Ver PDF</span>
              <span class="btn__arrow" aria-hidden="true">↗</span>
            </a>
          `);
        }
      } else if (cert.fileUrl) {
        actionLinks.push(`
          <a
            href="${cert.fileUrl}"
            target="_blank"
            rel="noopener noreferrer"
            class="btn btn--lime btn--sm"
            data-cursor="ABRIR"
            aria-label="Ver certificado ${cert.title} (abre em nova aba)"
          >
            <span>Ver certificado</span>
            <span class="btn__arrow" aria-hidden="true">↗</span>
          </a>
        `);
      }

      card.innerHTML = `
        <div class="certificate-card__top">
          <span class="certificate-card__index mono-text">${cert.index} // ${cert.year}</span>
          <span class="badge badge--lime badge--xs">${cert.badgeLabel || cert.type}</span>
        </div>
        <div class="certificate-card__heading">
          <h3 class="certificate-card__title">${cert.title}</h3>
          <p class="certificate-card__institution">${cert.institution}</p>
          <p class="certificate-card__type">${cert.type}</p>
        </div>
        <div class="certificate-card__meta">${metaChips.join("")}</div>
        <p class="certificate-card__desc">${cert.description}</p>
        ${skillsMarkup}
        ${codesMarkup}
        <div class="certificate-card__actions">${actionLinks.join("")}</div>
      `;

      frag.appendChild(card);
    });

    grid.appendChild(frag);

    // Delegação do botão "Copiar" para cada código de validação
    let liveRegion = document.getElementById("certCopyStatus");
    if (!liveRegion) {
      liveRegion = document.createElement("span");
      liveRegion.id = "certCopyStatus";
      liveRegion.className = "sr-only";
      liveRegion.setAttribute("role", "status");
      liveRegion.setAttribute("aria-live", "polite");
      grid.parentElement.appendChild(liveRegion);
    }

    grid.addEventListener("click", async (e) => {
      const btn = e.target.closest("[data-copy-code]");
      if (!btn) return;
      const code = btn.getAttribute("data-copy-code");
      if (!code) return;

      try {
        await copyTextToClipboard(code);
        btn.classList.add("is-copied");
        btn.textContent = "Copiado ✓";
        liveRegion.textContent = `Código ${code} copiado para a área de transferência.`;
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          btn.classList.remove("is-copied");
          btn.textContent = "Copiar";
        }, 2000);
      } catch {
        btn.textContent = "Erro";
        liveRegion.textContent = "Não foi possível copiar o código automaticamente.";
        clearTimeout(btn._copyTimer);
        btn._copyTimer = setTimeout(() => {
          btn.textContent = "Copiar";
        }, 2000);
      }
    });

    if (typeof gsap !== "undefined" && !prefersReducedMotion && typeof ScrollTrigger !== "undefined") {
      const cards = grid.querySelectorAll(".certificate-card");
      ScrollTrigger.create({
        trigger: grid,
        start: "top 88%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            cards,
            { opacity: 0, y: 30 },
            {
              opacity: 1,
              y: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: "power3.out",
              clearProps: "transform,opacity"
            }
          );
        }
      });
    }
  }

  /* ========================================================================
     6. CANVAS INTERATIVO NA HERO (FUNDO --ink #060B1E)
     ======================================================================== */
  function initInteractiveCanvas() {
    const canvas = document.getElementById("interactiveCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const modeDisplay = document.getElementById("canvasModeDisplay");
    const activeDisplay = document.getElementById("canvasActiveDisplay");
    const fpsDisplay = document.getElementById("canvasFpsDisplay");
    const modeButtons = document.querySelectorAll("[data-canvas-mode]");
    const pulseBtn = document.getElementById("canvasPulseBtn");

    const MODE_LABELS = {
      magnetic: "FLUXO MAGNÉTICO",
      wave: "SINAIS DE DADOS",
      nodes: "ROTAS AUTOMATIZADAS"
    };

    let width = 0;
    let height = 0;
    let cols = 0;
    let rows = 0;
    const cellSize = 18;
    let gridEnergy = [];
    let ripples = [];
    let routes = [];
    let mode = "magnetic";
    let isVisible = true;
    let frameCount = 0;
    let lastFpsTime = performance.now();
    let time = 0;

    const pointer = { x: -9999, y: -9999, active: false };

    function resizeCanvas() {
      const rect = canvas.parentElement.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      cols = Math.max(10, Math.floor(width / cellSize));
      rows = Math.max(8, Math.floor(height / cellSize));
      gridEnergy = new Float32Array(cols * rows);
      initRoutes();
    }

    function initRoutes() {
      routes = Array.from({ length: 3 }, (_, i) => ({
        x: Math.floor((cols / 4) * (i + 1)),
        y: Math.floor(rows / 2),
        dx: i % 2 === 0 ? 1 : -1,
        dy: 0,
        trail: [],
        color: i % 2 === 0 ? "lime" : "blue",
        tick: 0
      }));
    }

    function spawnRipple(x, y) {
      ripples.push({ x, y, radius: 6, maxRadius: Math.max(width, height) * 0.85, alpha: 1 });
      if (ripples.length > 5) ripples.shift();
    }

    function updatePointer(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
      pointer.active = true;
    }

    canvas.addEventListener("pointermove", (e) => updatePointer(e.clientX, e.clientY));
    canvas.addEventListener("pointerdown", (e) => {
      updatePointer(e.clientX, e.clientY);
      spawnRipple(pointer.x, pointer.y);
    });
    canvas.addEventListener("pointerleave", () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    });

    modeButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        mode = btn.dataset.canvasMode || "magnetic";
        modeButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
        if (modeDisplay) modeDisplay.textContent = MODE_LABELS[mode] || mode.toUpperCase();
        spawnRipple(width * 0.5, height * 0.5);
      });
    });

    if (pulseBtn) {
      pulseBtn.addEventListener("click", () => {
        spawnRipple(width * (0.25 + Math.random() * 0.5), height * (0.25 + Math.random() * 0.5));
      });
    }

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries[0]?.isIntersecting ?? true;
        },
        { threshold: 0.05 }
      );
      observer.observe(canvas);
    }

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);
    spawnRipple(width * 0.5, height * 0.5);

    function stepRoutes() {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      routes.forEach((rt) => {
        rt.tick += 1;
        if (rt.tick % 4 !== 0) return;

        if (pointer.active && Math.random() < 0.45) {
          const tc = Math.floor(pointer.x / cellSize);
          const tr = Math.floor(pointer.y / cellSize);
          if (Math.abs(tc - rt.x) > Math.abs(tr - rt.y)) {
            rt.dx = Math.sign(tc - rt.x) || 1;
            rt.dy = 0;
          } else {
            rt.dx = 0;
            rt.dy = Math.sign(tr - rt.y) || 1;
          }
        } else if (Math.random() < 0.25) {
          const [ndx, ndy] = dirs[Math.floor(Math.random() * dirs.length)];
          if (ndx !== -rt.dx || ndy !== -rt.dy) {
            rt.dx = ndx;
            rt.dy = ndy;
          }
        }

        rt.x = (rt.x + rt.dx + cols) % cols;
        rt.y = (rt.y + rt.dy + rows) % rows;
        rt.trail.unshift({ x: rt.x, y: rt.y });
        if (rt.trail.length > 12) rt.trail.pop();
      });
    }

    function render(now) {
      requestAnimationFrame(render);
      if (!isVisible) return;

      time += 0.035;
      frameCount += 1;
      if (now - lastFpsTime >= 600) {
        const fps = Math.round((frameCount * 1000) / (now - lastFpsTime));
        if (fpsDisplay) fpsDisplay.textContent = `${Math.min(120, fps)} FPS`;
        frameCount = 0;
        lastFpsTime = now;
      }

      // Fundo estritamente --ink (#060B1E)
      ctx.fillStyle = COLORS.ink;
      ctx.fillRect(0, 0, width, height);

      for (let i = ripples.length - 1; i >= 0; i -= 1) {
        const rp = ripples[i];
        rp.radius += 6.2;
        rp.alpha = Math.max(0, 1 - rp.radius / rp.maxRadius);
        if (rp.alpha <= 0.02) ripples.splice(i, 1);
      }

      if (mode === "nodes") {
        stepRoutes();
      }

      const offsetX = (width - cols * cellSize) * 0.5;
      const offsetY = (height - rows * cellSize) * 0.5;
      let activeCount = 0;

      for (let r = 0; r < rows; r += 1) {
        for (let c = 0; c < cols; c += 1) {
          const idx = r * cols + c;
          const cx = offsetX + c * cellSize + cellSize * 0.5;
          const cy = offsetY + r * cellSize + cellSize * 0.5;

          let energy = gridEnergy[idx] * 0.91;

          if (pointer.active) {
            const dist = Math.hypot(cx - pointer.x, cy - pointer.y);
            if (dist < 110) {
              energy = Math.max(energy, (1 - dist / 110) * 1.15);
            }
          }

          for (let i = 0; i < ripples.length; i += 1) {
            const rp = ripples[i];
            const dist = Math.hypot(cx - rp.x, cy - rp.y);
            if (Math.abs(dist - rp.radius) < 22) {
              energy = Math.max(energy, rp.alpha * 1.2);
            }
          }

          if (mode === "wave") {
            const w = (Math.sin(c * 0.42 + time * 1.6) * Math.cos(r * 0.46 - time * 1.1) + 1) * 0.5;
            energy = Math.max(energy, w * 0.85);
          } else if (mode === "magnetic") {
            // Pulso sutil contínuo de dados em trânsito
            const idle = (Math.sin(c * 0.35 - time * 1.2 + r * 0.25) + 1) * 0.5;
            if (idle > 0.82) energy = Math.max(energy, (idle - 0.82) * 3.2);
          }

          gridEnergy[idx] = Math.min(1.2, energy);

          if (energy > 0.14) {
            activeCount += 1;
            const size = Math.min(cellSize - 3, 4 + energy * (cellSize - 6));
            ctx.fillStyle = energy > 0.7 ? COLORS.lime : COLORS.blue;
            ctx.globalAlpha = Math.min(1, 0.35 + energy * 0.65);
            ctx.fillRect(cx - size * 0.5, cy - size * 0.5, size, size);
          } else {
            ctx.fillStyle = COLORS.blue;
            ctx.globalAlpha = 0.28;
            ctx.fillRect(cx - 1.5, cy - 1.5, 3, 3);
          }
        }
      }

      if (mode === "nodes") {
        routes.forEach((rt) => {
          rt.trail.forEach((seg, segIdx) => {
            const cx = offsetX + seg.x * cellSize + cellSize * 0.5;
            const cy = offsetY + seg.y * cellSize + cellSize * 0.5;
            const ratio = 1 - segIdx / rt.trail.length;
            const size = (cellSize - 4) * (0.45 + ratio * 0.55);
            ctx.globalAlpha = 0.35 + ratio * 0.65;
            ctx.fillStyle =
              segIdx === 0 ? COLORS.white : rt.color === "lime" ? COLORS.lime : COLORS.blue;
            ctx.fillRect(cx - size * 0.5, cy - size * 0.5, size, size);
            activeCount += 1;
          });
        });
      }

      ctx.globalAlpha = 1;
      if (activeDisplay) {
        activeDisplay.textContent = String(activeCount).padStart(3, "0");
      }
    }

    requestAnimationFrame(render);
  }

  /* ========================================================================
     7. ANIMAÇÕES DE SCROLL & FORMULÁRIO DE CONTATO
     ======================================================================== */
  function initScrollAnimations() {
    if (prefersReducedMotion || typeof gsap === "undefined" || typeof ScrollTrigger === "undefined") {
      return;
    }

    gsap.utils.toArray(".js-fade-up").forEach((el) => {
      ScrollTrigger.create({
        trigger: el,
        start: "top 90%",
        once: true,
        onEnter: () => {
          gsap.fromTo(
            el,
            { opacity: 0, y: 26 },
            {
              opacity: 1,
              y: 0,
              duration: 0.65,
              ease: "power3.out",
              clearProps: "transform,opacity"
            }
          );
        }
      });
    });
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    const feedback = document.getElementById("formFeedback");
    if (!form || !feedback) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    const submitLabel = submitBtn ? submitBtn.querySelector("span") : null;

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = form.elements.name.value.trim();
      const email = form.elements.email.value.trim();
      const message = form.elements.message.value.trim();

      feedback.classList.remove("is-success");

      if (!name || !email || !email.includes("@") || message.length < 10) {
        feedback.textContent =
          "PREENCHA SEU NOME, UM E-MAIL VÁLIDO E UMA MENSAGEM COM PELO MENOS 10 CARACTERES.";
        return;
      }

      if (submitBtn) submitBtn.disabled = true;
      if (submitLabel) submitLabel.textContent = "Enviando...";
      feedback.textContent = "ENVIANDO MENSAGEM...";

      try {
        const response = await fetch("https://formsubmit.co/ajax/joshuamiguelbrito@gmail.com", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json"
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _subject: `Novo contato via Portfólio — ${name}`,
            _template: "table"
          })
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        feedback.classList.add("is-success");
        feedback.textContent = `OBRIGADO, ${name.toUpperCase()}! SUA MENSAGEM FOI ENVIADA COM SUCESSO.`;
        form.reset();
      } catch {
        feedback.textContent =
          "NÃO FOI POSSÍVEL ENVIAR AGORA. TENTE NOVAMENTE OU ESCREVA PARA JOSHUAMIGUELBRITO@GMAIL.COM.";
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitLabel) submitLabel.textContent = "Enviar mensagem";
      }
    });
  }

  /* ========================================================================
     BOOTSTRAP DA APLICAÇÃO
     ======================================================================== */
  document.addEventListener("DOMContentLoaded", () => {
    initSmoothScroll();
    initPixelCurtainAndHero();
    initHeroFloatingPixels();
    initPixelDividers();
    initMonogramGrid();
    initNavigationAndHeader();
    initHeroTelemetry();
    renderProjectFilters();
    renderProjectsGrid(false);
    initProjectModal();
    renderCertificatesGrid();
    initInteractiveCanvas();
    initScrollAnimations();
    initCustomCursorAndMagnetics();
    initContactForm();

    window.addEventListener("load", () => {
      if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
    });

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (typeof ScrollTrigger !== "undefined") ScrollTrigger.refresh();
      });
    }
  });
})();
