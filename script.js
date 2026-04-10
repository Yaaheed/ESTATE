/* ══════════════════════════════════════════════════
   LUMIÈRE ESTATE — Main Script
   Uses: GSAP + ScrollTrigger + Three.js
   ══════════════════════════════════════════════════ */

"use strict";

/* ════════════════════ GSAP PLUGINS ════════════════════ */
gsap.registerPlugin(ScrollTrigger, ScrollToPlugin);

/* ════════════════════ PAGE LOADER ════════════════════ */
(function initLoader() {
  const loader = document.getElementById("loader");
  const fill = document.querySelector(".loader-fill");

  // Animate fill bar
  gsap.to(fill, { width: "100%", duration: 1.6, ease: "power2.inOut" });

  // Fade out loader after content ready
  window.addEventListener("load", () => {
    gsap.to(loader, {
      opacity: 0,
      duration: 0.8,
      delay: 0.3,
      ease: "power2.out",
      onComplete: () => {
        loader.style.display = "none";
        initHeroAnimations();
      }
    });
  });

  // Fallback: remove loader after 3s no matter what
  setTimeout(() => {
    if (loader.style.display !== "none") {
      loader.style.display = "none";
      initHeroAnimations();
    }
  }, 3000);
})();

/* ════════════════════ SCROLL PROGRESS ════════════════════ */
(function initScrollProgress() {
  const bar = document.getElementById("scroll-progress");
  window.addEventListener("scroll", () => {
    const scrollTop = window.scrollY;
    const docHeight = document.body.scrollHeight - window.innerHeight;
    const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    bar.style.width = pct + "%";
  }, { passive: true });
})();

/* ════════════════════ NAVBAR ════════════════════ */
(function initNavbar() {
  const navbar = document.getElementById("navbar");
  const hamburger = document.getElementById("hamburger");
  const navMenu = document.getElementById("nav-menu");
  const navLinks = document.querySelectorAll(".nav-link");

  // Scroll state
  let lastScroll = 0;
  window.addEventListener("scroll", () => {
    const scrollY = window.scrollY;
    if (scrollY > 60) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
    lastScroll = scrollY;
  }, { passive: true });

  // Hamburger
  hamburger.addEventListener("click", () => {
    hamburger.classList.toggle("open");
    navMenu.classList.toggle("open");
  });

  // Active link on scroll
  const sections = document.querySelectorAll("section[id]");
  const observerOpts = { rootMargin: "-40% 0px -55% 0px" };
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        navLinks.forEach(l => l.classList.remove("active"));
        const active = document.querySelector(`.nav-link[href="#${entry.target.id}"]`);
        if (active) active.classList.add("active");
      }
    });
  }, observerOpts);
  sections.forEach(s => sectionObserver.observe(s));

  // Smooth scroll
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute("href"));
      if (target) {
        navMenu.classList.remove("open");
        hamburger.classList.remove("open");
        gsap.to(window, {
          duration: 1.2,
          scrollTo: { y: target, offsetY: 70 },
          ease: "power3.inOut"
        });
      }
    });
  });
})();

/* ════════════════════ DARK MODE ════════════════════ */
(function initDarkMode() {
  const toggle = document.getElementById("theme-toggle");
  const icon = toggle.querySelector(".theme-icon");
  const saved = localStorage.getItem("lumiere-theme");
  if (saved === "dark") {
    document.body.classList.add("dark-mode");
    icon.textContent = "○";
  }
  toggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    icon.textContent = isDark ? "○" : "◐";
    localStorage.setItem("lumiere-theme", isDark ? "dark" : "light");
  });
})();

/* ════════════════════ THREE.JS — HERO CANVAS ════════════════════ */
(function initHeroThree() {
  const canvas = document.getElementById("hero-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(canvas.offsetWidth, canvas.offsetHeight);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, canvas.offsetWidth / canvas.offsetHeight, 0.1, 1000);
  camera.position.set(0, 0, 8);

  // Floating particles
  const particleCount = 120;
  const positions = new Float32Array(particleCount * 3);
  for (let i = 0; i < particleCount; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 20;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 12;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 10;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({ color: 0xc9a84c, size: 0.06, transparent: true, opacity: 0.7 });
  const particles = new THREE.Points(geo, mat);
  scene.add(particles);

  // Floating geometric accents
  const torusGeo = new THREE.TorusGeometry(2.5, 0.015, 8, 80);
  const torusMat = new THREE.MeshBasicMaterial({ color: 0xc9a84c, transparent: true, opacity: 0.15 });
  const torus1 = new THREE.Mesh(torusGeo, torusMat);
  torus1.rotation.x = Math.PI / 2;
  scene.add(torus1);

  const torus2 = new THREE.Mesh(
    new THREE.TorusGeometry(1.8, 0.01, 8, 60),
    new THREE.MeshBasicMaterial({ color: 0xe8c97a, transparent: true, opacity: 0.1 })
  );
  torus2.rotation.x = Math.PI / 3;
  torus2.rotation.y = Math.PI / 4;
  scene.add(torus2);

  let mouseX = 0, mouseY = 0;
  document.addEventListener("mousemove", (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  let raf;
  function animate() {
    raf = requestAnimationFrame(animate);
    const t = Date.now() * 0.001;
    particles.rotation.y = t * 0.04 + mouseX * 0.05;
    particles.rotation.x = mouseY * 0.03;
    torus1.rotation.z = t * 0.05;
    torus2.rotation.y = t * 0.04;
    torus2.rotation.x += 0.003;
    renderer.render(scene, camera);
  }
  animate();

  // Resize
  window.addEventListener("resize", () => {
    const w = canvas.offsetWidth, h = canvas.offsetHeight;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  });
})();

/* ════════════════════ THREE.JS — 3D SHOWCASE ════════════════════ */
(function initShowcaseThree() {
  const canvas = document.getElementById("showcase-canvas");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const w = canvas.offsetWidth, h = canvas.offsetHeight;
  renderer.setSize(w, h);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 1000);
  camera.position.set(0, 3, 12);
  camera.lookAt(0, 0, 0);

  // Lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.3);
  scene.add(ambient);

  const sunLight = new THREE.DirectionalLight(0xfff5e0, 1.8);
  sunLight.position.set(8, 12, 8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  scene.add(sunLight);

  const goldLight = new THREE.PointLight(0xc9a84c, 2, 20);
  goldLight.position.set(-4, 4, 4);
  scene.add(goldLight);

  const blueLight = new THREE.PointLight(0x1b2d40, 1.5, 20);
  blueLight.position.set(4, -2, -4);
  scene.add(blueLight);

  // Materials
  const wallMat = new THREE.MeshStandardMaterial({ color: 0xf5f0e8, roughness: 0.4, metalness: 0.05 });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.6, metalness: 0.1 });
  const glassMat = new THREE.MeshStandardMaterial({ color: 0x87ceeb, transparent: true, opacity: 0.4, roughness: 0.1, metalness: 0.5 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xc9a84c, roughness: 0.2, metalness: 0.8 });
  const groundMat = new THREE.MeshStandardMaterial({ color: 0x2d3d2a, roughness: 0.9 });

  // Pivot group for rotation
  const building = new THREE.Group();
  scene.add(building);

  // Ground
  const ground = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.15, 64), groundMat);
  ground.position.y = -2.5;
  ground.receiveShadow = true;
  building.add(ground);

  // Main building body
  const bodyGeo = new THREE.BoxGeometry(4, 4.5, 3);
  const body = new THREE.Mesh(bodyGeo, wallMat);
  body.position.y = -0.25;
  body.castShadow = true;
  body.receiveShadow = true;
  building.add(body);

  // Roof
  const roofGeo = new THREE.ConeGeometry(3.2, 1.8, 4);
  const roof = new THREE.Mesh(roofGeo, roofMat);
  roof.position.y = 3.15;
  roof.rotation.y = Math.PI / 4;
  roof.castShadow = true;
  building.add(roof);

  // Roof trim (gold)
  const roofTrimGeo = new THREE.BoxGeometry(4.2, 0.12, 3.2);
  const roofTrim = new THREE.Mesh(roofTrimGeo, goldMat);
  roofTrim.position.y = 2.25;
  building.add(roofTrim);

  // Door
  const doorGeo = new THREE.BoxGeometry(0.8, 1.6, 0.08);
  const door = new THREE.Mesh(doorGeo, new THREE.MeshStandardMaterial({ color: 0x4a3728, roughness: 0.5 }));
  door.position.set(0, -0.85, 1.52);
  building.add(door);

  // Windows (main floor)
  const winPositions = [[-1.4, 0.4], [1.4, 0.4], [-1.4, -1.0], [1.4, -1.0]];
  winPositions.forEach(([x, y]) => {
    const win = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.9, 0.06), glassMat);
    win.position.set(x, y, 1.52);
    building.add(win);

    const frame = new THREE.Mesh(
      new THREE.BoxGeometry(1.0, 1.0, 0.04),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.5 })
    );
    frame.position.set(x, y, 1.50);
    building.add(frame);
  });

  // Upper window
  const upperWin = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.8, 0.06), glassMat);
  upperWin.position.set(0, 1.4, 1.52);
  building.add(upperWin);

  // Side wings
  [-1, 1].forEach(side => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3, 2.5), wallMat);
    wing.position.set(side * 2.75, -0.75, 0);
    wing.castShadow = true;
    wing.receiveShadow = true;
    building.add(wing);

    const wingRoof = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 0.12, 2.6),
      roofMat
    );
    wingRoof.position.set(side * 2.75, 0.9, 0);
    building.add(wingRoof);
  });

  // Columns
  [-1.5, -0.5, 0.5, 1.5].forEach(x => {
    const col = new THREE.Mesh(
      new THREE.CylinderGeometry(0.08, 0.1, 2.5, 12),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.2 })
    );
    col.position.set(x, -1.25, 1.6);
    col.castShadow = true;
    building.add(col);
  });

  // Steps
  [0, 1, 2].forEach(i => {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(2.5 - i * 0.3, 0.12, 0.4),
      new THREE.MeshStandardMaterial({ color: 0xe8e0d0, roughness: 0.5 })
    );
    step.position.set(0, -2.0 + i * 0.12, 1.85 + i * 0.2);
    step.receiveShadow = true;
    building.add(step);
  });

  // Floating orbs (accent)
  [
    { pos: [3.5, 1.5, 2], color: 0xc9a84c, size: 0.18 },
    { pos: [-3.2, 0.5, 1.5], color: 0xe8c97a, size: 0.12 },
    { pos: [0, 5.5, 1], color: 0xc9a84c, size: 0.1 },
  ].forEach(({ pos, color, size }) => {
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(size, 16, 16),
      new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.5, roughness: 0.2, metalness: 0.8 })
    );
    orb.position.set(...pos);
    scene.add(orb);
  });

  // Mouse tracking for interactive camera
  let targetX = 0, targetY = 0, currentX = 0, currentY = 0;
  const section = document.getElementById("showcase");
  section.addEventListener("mousemove", (e) => {
    const rect = section.getBoundingClientRect();
    targetX = ((e.clientX - rect.left) / rect.width - 0.5) * 1.2;
    targetY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.6;
  }, { passive: true });
  section.addEventListener("mouseleave", () => {
    targetX = 0;
    targetY = 0;
  });

  // Touch support
  section.addEventListener("touchmove", (e) => {
    const touch = e.touches[0];
    const rect = section.getBoundingClientRect();
    targetX = ((touch.clientX - rect.left) / rect.width - 0.5) * 1.2;
    targetY = ((touch.clientY - rect.top) / rect.height - 0.5) * 0.6;
  }, { passive: true });

  // Animation loop
  let isVisible = false;
  const showcaseObserver = new IntersectionObserver((entries) => {
    isVisible = entries[0].isIntersecting;
  }, { threshold: 0.1 });
  showcaseObserver.observe(section);

  let t0 = Date.now();
  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const elapsed = (Date.now() - t0) * 0.001;

    // Smooth mouse follow
    currentX += (targetX - currentX) * 0.05;
    currentY += (targetY - currentY) * 0.05;

    // Auto rotation + mouse influence
    building.rotation.y = elapsed * 0.25 + currentX * 0.6;
    building.rotation.x = Math.sin(elapsed * 0.3) * 0.06 - currentY * 0.2;

    // Floating effect
    building.position.y = Math.sin(elapsed * 0.8) * 0.12;

    // Animate gold light
    goldLight.intensity = 1.5 + Math.sin(elapsed * 1.5) * 0.5;

    renderer.render(scene, camera);
  }
  animate();

  // Resize
  window.addEventListener("resize", () => {
    const nw = canvas.offsetWidth, nh = canvas.offsetHeight;
    renderer.setSize(nw, nh);
    camera.aspect = nw / nh;
    camera.updateProjectionMatrix();
  });
})();

/* ════════════════════ HERO ANIMATIONS ════════════════════ */
function initHeroAnimations() {
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.to(".hero-line", {
    opacity: 1,
    y: 0,
    duration: 1.1,
    stagger: 0.15,
  })
  .to(".hero-sub", { opacity: 1, y: 0, duration: 0.9 }, "-=0.5")
  .to(".hero-cta", { opacity: 1, y: 0, duration: 0.9 }, "-=0.5")
  .from(".hero-stats", { opacity: 0, y: 30, duration: 0.9 }, "-=0.4")
  .from(".scroll-indicator", { opacity: 0, duration: 0.6 }, "-=0.3");
}

/* ════════════════════ SCROLL ANIMATIONS ════════════════════ */
(function initScrollAnimations() {
  // Section headers
  gsap.utils.toArray(".section-header").forEach(el => {
    gsap.from(el, {
      scrollTrigger: { trigger: el, start: "top 85%" },
      opacity: 0,
      y: 50,
      duration: 1,
      ease: "power3.out"
    });
  });

  // Property cards
  const cards = gsap.utils.toArray(".property-card");
  cards.forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: { trigger: card, start: "top 88%" },
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: (i % 3) * 0.12,
      ease: "power3.out"
    });
  });

  // Service cards
  gsap.utils.toArray(".service-card").forEach((card, i) => {
    gsap.to(card, {
      scrollTrigger: { trigger: card, start: "top 88%" },
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: (i % 3) * 0.1,
      ease: "power3.out"
    });
  });

  // About section
  gsap.from(".about-content", {
    scrollTrigger: { trigger: ".about-section", start: "top 70%" },
    opacity: 0,
    x: 60,
    duration: 1.1,
    ease: "power3.out"
  });

  // Featured showcase
  gsap.from(".featured-gallery", {
    scrollTrigger: { trigger: ".featured-showcase", start: "top 75%" },
    opacity: 0,
    x: -60,
    duration: 1.1,
    ease: "power3.out"
  });
  gsap.from(".featured-details", {
    scrollTrigger: { trigger: ".featured-showcase", start: "top 75%" },
    opacity: 0,
    x: 60,
    duration: 1.1,
    delay: 0.15,
    ease: "power3.out"
  });

  // Showcase section
  gsap.from(".showcase-content", {
    scrollTrigger: { trigger: ".showcase-section", start: "top 70%" },
    opacity: 0,
    x: 60,
    duration: 1.1,
    ease: "power3.out"
  });

  // Contact section
  gsap.from(".contact-info", {
    scrollTrigger: { trigger: ".contact-section", start: "top 75%" },
    opacity: 0,
    x: -50,
    duration: 1,
    ease: "power3.out"
  });
  gsap.from(".contact-form-wrap", {
    scrollTrigger: { trigger: ".contact-section", start: "top 75%" },
    opacity: 0,
    x: 50,
    duration: 1,
    delay: 0.15,
    ease: "power3.out"
  });

  // Parallax hero background
  gsap.to(".hero-img", {
    scrollTrigger: {
      trigger: ".hero",
      start: "top top",
      end: "bottom top",
      scrub: 1.5
    },
    y: 120,
    ease: "none"
  });
})();

/* ════════════════════ ANIMATED COUNTERS ════════════════════ */
(function initCounters() {
  const counters = document.querySelectorAll(".counter-num");
  if (!counters.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      observer.unobserve(entry.target);

      const el = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const duration = 2000;
      const start = Date.now();

      function update() {
        const elapsed = Date.now() - start;
        const progress = Math.min(elapsed / duration, 1);
        // Ease out
        const eased = 1 - Math.pow(1 - progress, 3);
        el.textContent = Math.floor(eased * target).toLocaleString();
        if (progress < 1) requestAnimationFrame(update);
        else el.textContent = target.toLocaleString();
      }
      requestAnimationFrame(update);
    });
  }, { threshold: 0.4 });

  counters.forEach(c => observer.observe(c));
})();

/* ════════════════════ PROPERTY FILTER ════════════════════ */
(function initFilter() {
  const filterBtns = document.querySelectorAll(".filter-btn");
  const cards = document.querySelectorAll(".property-card");

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filterBtns.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");

      const filter = btn.dataset.filter;

      cards.forEach(card => {
        const show = filter === "all" || card.dataset.category === filter;
        if (show) {
          card.classList.remove("hidden");
          gsap.fromTo(card, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" });
        } else {
          gsap.to(card, {
            opacity: 0, y: -10, duration: 0.25,
            onComplete: () => card.classList.add("hidden")
          });
        }
      });
    });
  });
})();

/* ════════════════════ TESTIMONIALS CAROUSEL ════════════════════ */
(function initTestimonials() {
  const track = document.getElementById("testi-track");
  const dotsContainer = document.getElementById("testi-dots");
  const prevBtn = document.getElementById("testi-prev");
  const nextBtn = document.getElementById("testi-next");
  const cards = document.querySelectorAll(".testi-card");

  if (!track || !cards.length) return;

  let current = 0;
  let cardsPerView = window.innerWidth >= 900 ? 3 : 1;
  const total = cards.length;
  const maxSlide = Math.max(0, total - cardsPerView);

  // Create dots
  for (let i = 0; i <= maxSlide; i++) {
    const dot = document.createElement("button");
    dot.className = "testi-dot" + (i === 0 ? " active" : "");
    dot.setAttribute("aria-label", `Slide ${i + 1}`);
    dot.addEventListener("click", () => goTo(i));
    dotsContainer.appendChild(dot);
  }

  function goTo(index) {
    current = Math.max(0, Math.min(index, maxSlide));
    const cardWidth = cards[0].offsetWidth + 24; // gap
    gsap.to(track, { x: -current * cardWidth, duration: 0.6, ease: "power3.out" });
    document.querySelectorAll(".testi-dot").forEach((d, i) => d.classList.toggle("active", i === current));
  }

  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => goTo(current + 1));

  // Auto-play
  let autoPlay = setInterval(() => goTo(current >= maxSlide ? 0 : current + 1), 5000);
  track.addEventListener("mouseenter", () => clearInterval(autoPlay));
  track.addEventListener("mouseleave", () => {
    autoPlay = setInterval(() => goTo(current >= maxSlide ? 0 : current + 1), 5000);
  });

  // Touch swipe
  let startX = 0;
  track.addEventListener("touchstart", e => { startX = e.touches[0].clientX; }, { passive: true });
  track.addEventListener("touchend", e => {
    const diff = startX - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) goTo(diff > 0 ? current + 1 : current - 1);
  }, { passive: true });

  // Resize
  window.addEventListener("resize", () => {
    cardsPerView = window.innerWidth >= 900 ? 3 : 1;
    goTo(0);
  });

  // GSAP reveal
  gsap.from(".testi-card", {
    scrollTrigger: { trigger: ".testimonials-section", start: "top 80%" },
    opacity: 0,
    y: 40,
    stagger: 0.12,
    duration: 0.8,
    ease: "power3.out"
  });
})();

/* ════════════════════ FEATURED GALLERY SWITCHER ════════════════════ */
function switchFeatured(thumb, src) {
  const main = document.querySelector("#featured-main img");
  if (!main) return;
  gsap.to(main, {
    opacity: 0, scale: 0.98, duration: 0.2,
    onComplete: () => {
      main.src = src;
      gsap.to(main, { opacity: 1, scale: 1, duration: 0.3 });
    }
  });
  document.querySelectorAll(".thumb").forEach(t => t.classList.remove("active"));
  thumb.classList.add("active");
}

/* ════════════════════ MODAL ════════════════════ */
function openModal(title, imgSrc, price, location, meta) {
  const modal = document.getElementById("modal");
  document.getElementById("modal-img").src = imgSrc;
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-price").textContent = price;
  document.getElementById("modal-meta").textContent = `📍 ${location}  |  ${meta}`;
  modal.classList.add("open");
  document.body.style.overflow = "hidden";
}

function closeModal() {
  const modal = document.getElementById("modal");
  modal.classList.remove("open");
  document.body.style.overflow = "";
}

// Close on Escape
document.addEventListener("keydown", e => { if (e.key === "Escape") closeModal(); });

/* ════════════════════ CONTACT FORM ════════════════════ */
(function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    let valid = true;

    // Validate name
    const name = document.getElementById("name");
    const nameErr = document.getElementById("name-error");
    if (!name.value.trim() || name.value.trim().length < 2) {
      nameErr.textContent = "Please enter your full name.";
      gsap.to(name, { x: [-6, 6, -4, 4, 0], duration: 0.3 });
      valid = false;
    } else { nameErr.textContent = ""; }

    // Validate email
    const email = document.getElementById("email");
    const emailErr = document.getElementById("email-error");
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRe.test(email.value)) {
      emailErr.textContent = "Please enter a valid email address.";
      gsap.to(email, { x: [-6, 6, -4, 4, 0], duration: 0.3 });
      valid = false;
    } else { emailErr.textContent = ""; }

    // Validate message
    const msg = document.getElementById("message");
    const msgErr = document.getElementById("message-error");
    if (!msg.value.trim() || msg.value.trim().length < 10) {
      msgErr.textContent = "Please enter a message (min. 10 characters).";
      valid = false;
    } else { msgErr.textContent = ""; }

    if (!valid) return;

    // Simulate submit
    const submitBtn = document.getElementById("submit-btn");
    const btnText = submitBtn.querySelector(".btn-text");
    const btnLoader = submitBtn.querySelector(".btn-loader");
    btnText.style.display = "none";
    btnLoader.style.display = "block";
    submitBtn.disabled = true;

    setTimeout(() => {
      btnText.style.display = "block";
      btnLoader.style.display = "none";
      submitBtn.disabled = false;
      document.getElementById("form-success").textContent = "✓ Thank you! We'll be in touch within 24 hours.";
      form.reset();
      gsap.from("#form-success", { opacity: 0, y: 10, duration: 0.5 });
    }, 1800);
  });
})();

/* ════════════════════ BACK TO TOP + STICKY CTA ════════════════════ */
(function initBackToTop() {
  const btn = document.getElementById("back-to-top");
  const cta = document.getElementById("sticky-cta");

  window.addEventListener("scroll", () => {
    const scrolled = window.scrollY > 600;
    btn.classList.toggle("visible", scrolled);
    cta.classList.toggle("visible", scrolled && window.scrollY < document.body.scrollHeight - window.innerHeight - 400);
  }, { passive: true });

  btn.addEventListener("click", () => {
    gsap.to(window, { duration: 1.2, scrollTo: 0, ease: "power3.inOut" });
  });
})();

/* ════════════════════ NEWSLETTER ════════════════════ */
function subscribeNewsletter(e) {
  e.preventDefault();
  const input = e.target.querySelector("input");
  const btn = e.target.querySelector("button");
  const original = btn.textContent;
  btn.textContent = "✓ Subscribed!";
  btn.style.background = "#4caf50";
  input.value = "";
  setTimeout(() => {
    btn.textContent = original;
    btn.style.background = "";
  }, 3000);
}

/* ════════════════════ SMOOTH ANCHOR LINKS ════════════════════ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener("click", e => {
    const href = link.getAttribute("href");
    if (href === "#") {
      e.preventDefault();
      gsap.to(window, { scrollTo: 0, duration: 1.2, ease: "power3.inOut" });
      return;
    }
    const target = document.querySelector(href);
    if (target) {
      e.preventDefault();
      gsap.to(window, { scrollTo: { y: target, offsetY: 70 }, duration: 1.2, ease: "power3.inOut" });
    }
  });
});

/* ════════════════════ LAZY IMAGE LOADING ════════════════════ */
(function initLazyImages() {
  if ("IntersectionObserver" in window) {
    const lazyObs = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
            img.removeAttribute("data-src");
          }
          lazyObs.unobserve(img);
        }
      });
    }, { rootMargin: "200px 0px" });

    document.querySelectorAll("img[loading='lazy']").forEach(img => {
      if (img.dataset.src) lazyObs.observe(img);
    });
  }
})();

/* ════════════════════ CARD HOVER GSAP ════════════════════ */
(function initCardHover() {
  document.querySelectorAll(".property-card").forEach(card => {
    card.addEventListener("mouseenter", () => {
      gsap.to(card.querySelector(".card-img"), { scale: 1.08, duration: 0.5, ease: "power2.out" });
    });
    card.addEventListener("mouseleave", () => {
      gsap.to(card.querySelector(".card-img"), { scale: 1, duration: 0.5, ease: "power2.out" });
    });
  });
})();

/* ════════════════════ CURSOR GLOW EFFECT ════════════════════ */
(function initCursorGlow() {
  // Only on desktop
  if (window.innerWidth < 1024 || !window.matchMedia("(pointer: fine)").matches) return;

  const glow = document.createElement("div");
  glow.style.cssText = `
    position: fixed; pointer-events: none; z-index: 9998;
    width: 300px; height: 300px; border-radius: 50%;
    background: radial-gradient(circle, rgba(201,168,76,0.06) 0%, transparent 70%);
    transform: translate(-50%, -50%);
    transition: opacity 0.3s;
  `;
  document.body.appendChild(glow);

  document.addEventListener("mousemove", (e) => {
    gsap.to(glow, { x: e.clientX, y: e.clientY, duration: 0.6, ease: "power2.out" });
  }, { passive: true });
})();

/* ════════════════════ TEXT REVEAL ANIMATION ════════════════════ */
(function initTextReveal() {
  gsap.utils.toArray(".section-title").forEach(title => {
    gsap.from(title, {
      scrollTrigger: { trigger: title, start: "top 88%" },
      opacity: 0,
      y: 30,
      duration: 0.9,
      ease: "power3.out"
    });
  });
})();

/* ════════════════════ PERFORMANCE: REDUCE MOTION ════════════════════ */
(function respectReducedMotion() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    gsap.globalTimeline.timeScale(10); // speed up all anims
    document.querySelectorAll(".scroll-dot").forEach(d => d.style.animationDuration = "0.1s");
  }
})();

console.log("%cLumière Estate", "color:#c9a84c;font-family:Georgia,serif;font-size:24px;font-style:italic;");
console.log("%cPremium Real Estate — Built with ♦ GSAP + Three.js", "color:#888;font-size:11px;");
