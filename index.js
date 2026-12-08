(() => {
  const root = document.documentElement;

  /* ---------- light / dark theme ---------- */
  const themeBtn = document.getElementById("theme-toggle");
  const themeIcon = document.getElementById("theme-icon");
  const themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    const dark = theme === "dark";
    if (dark) root.setAttribute("data-theme", "dark");
    else root.removeAttribute("data-theme");
    themeIcon.className = dark ? "ri-sun-line" : "ri-moon-clear-line";
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    if (themeMeta) themeMeta.setAttribute("content", dark ? "#15120e" : "#f4ede2");
  }

  applyTheme(root.getAttribute("data-theme") === "dark" ? "dark" : "light");

  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    applyTheme(next);
    try { localStorage.setItem("theme", next); } catch (e) { /* private mode */ }
  });

  /* ---------- mobile menu ---------- */
  const menuBtn = document.getElementById("menu-toggle");
  const navLinks = document.getElementById("nav-links");

  function setMenu(open) {
    navLinks.classList.toggle("is-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    menuBtn.querySelector("i").className = open ? "ri-close-line" : "ri-menu-3-line";
  }

  menuBtn.addEventListener("click", () => setMenu(!navLinks.classList.contains("is-open")));
  navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (e) => { if (!e.target.closest(".navbar")) setMenu(false); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  window.matchMedia("(min-width: 861px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  /* ---------- navbar shadow and back-to-top button ---------- */
  const navbar = document.querySelector(".navbar");
  const topBtn = document.getElementById("topBtn");

  function onScroll() {
    const y = window.scrollY;
    navbar.classList.toggle("is-scrolled", y > 20);
    topBtn.classList.toggle("is-visible", y > 600);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  /* ---------- reveal sections as they come into view ---------- */
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    reveals.forEach((el) => revealObserver.observe(el));

    /* highlight the menu link of the section on screen */
    const sectionLinks = [...navLinks.querySelectorAll('a[href^="#"]')];
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        sectionLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === "#" + entry.target.id);
        });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    sectionLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean)
      .forEach((section) => spy.observe(section));
  } else {
    reveals.forEach((el) => el.classList.add("is-visible"));
  }

  /* ---------- stacked project cards ---------- */
  // Each card sticks a little below the one before it. If a card is taller than the
  // screen, it sticks only once its bottom is on screen, so nothing gets hidden.
  const cards = [...document.querySelectorAll(".card")];
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  function setStickyTops() {
    const navBottom = navbar.getBoundingClientRect().bottom;
    const step = window.innerWidth < 761 ? 12 : 20;
    const vh = window.innerHeight;
    cards.forEach((card, i) => {
      const wanted = navBottom + 16 + i * step;
      const fits = vh - card.offsetHeight - 16;
      card.style.setProperty("--stick-top", Math.round(Math.min(wanted, fits)) + "px");
    });
  }

  // a card shrinks and dims a little as the next one slides over it
  let depthFrame = 0;
  function updateDepth() {
    depthFrame = 0;
    cards.forEach((card, i) => {
      const next = cards[i + 1];
      let covered = 0;
      if (next && !reduceMotion.matches) {
        const top = card.getBoundingClientRect().top;   // the scale keeps the top edge in place
        const height = card.offsetHeight;               // unscaled height
        const nextTop = next.getBoundingClientRect().top;
        covered = Math.min(Math.max((top + height - nextTop) / height, 0), 1);
      }
      card.style.transform = covered ? `scale(${1 - 0.06 * covered})` : "";
      card.style.filter = covered ? `brightness(${1 - 0.3 * covered})` : "";
    });
  }
  function requestDepth() {
    if (!depthFrame) depthFrame = requestAnimationFrame(updateDepth);
  }

  function refreshCards() {
    setStickyTops();
    updateDepth();
  }
  refreshCards();
  window.addEventListener("resize", refreshCards);
  window.addEventListener("load", refreshCards);
  if (document.fonts) document.fonts.ready.then(refreshCards);
  window.addEventListener("scroll", requestDepth, { passive: true });

  /* ---------- soft glow that follows the mouse (mouse only) ---------- */
  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    let x = 0, y = 0, frame = 0;
    document.addEventListener("pointermove", (e) => {
      x = e.clientX;
      y = e.clientY;
      if (frame) return;
      frame = requestAnimationFrame(() => {
        glow.style.transform = `translate3d(${x - 160}px, ${y - 160}px, 0)`;
        glow.classList.add("is-on");
        frame = 0;
      });
    }, { passive: true });
    document.documentElement.addEventListener("mouseleave", () => glow.classList.remove("is-on"));
  }

  /* ---------- footer year ---------- */
  const year = document.getElementById("year");
  if (year) year.textContent = new Date().getFullYear();

  /* ---------- contact form (EmailJS) ---------- */
  const form = document.getElementById("contact-form");
  const submitBtn = document.getElementById("submit");
  const status = document.getElementById("form-status");
  const submitLabel = submitBtn.innerHTML;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!window.emailjs) {
      status.dataset.state = "error";
      status.textContent = "The form could not load. Please reach me on LinkedIn instead.";
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Sending…";
    status.textContent = "";
    delete status.dataset.state;

    emailjs.init({ publicKey: "1d2hq7b4YReTVqJQx" });
    emailjs.sendForm("service_fb79ps3", "template_78j059g", form)
      .then(() => {
        form.reset();
        status.dataset.state = "ok";
        status.textContent = "Thank you! Your message has been sent.";
      })
      .catch((error) => {
        console.error(error);
        status.dataset.state = "error";
        status.textContent = "Something went wrong. Please try again.";
      })
      .finally(() => {
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitLabel;
      });
  });
})();
