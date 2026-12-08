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
  // Each card sticks a little lower than the one before it, so the top edge of the
  // card behind always shows. A card should also fit on screen when it sticks.
  const cards = [...document.querySelectorAll(".card")];
  const cardList = document.querySelector(".cards");
  const singleColumn = window.matchMedia("(max-width: 760px)");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let cardHeights = [];

  // the darkening layer for each card
  const shades = cards.map((card) => {
    const shade = document.createElement("span");
    shade.className = "card-shade";
    shade.setAttribute("aria-hidden", "true");
    card.appendChild(shade);
    return shade;
  });

  // Screen height with the phone's address bar showing. It doesn't change while
  // scrolling, so cards don't jump when the bar slides away.
  const probe = document.createElement("div");
  probe.setAttribute("aria-hidden", "true");
  probe.style.cssText = "position:fixed;top:0;left:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const screenHeight = () => Math.min(probe.offsetHeight || Infinity, window.innerHeight);

  function layoutCards() {
    if (!cards.length) return;
    const vh = screenHeight();
    const navBottom = navbar.getBoundingClientRect().bottom;
    const step = singleColumn.matches ? 12 : 20;   // how much of the card behind shows
    const minStep = 10;
    const below = 14;                              // space kept under a stuck card
    const wanted = cards.map((_, i) => navBottom + 14 + i * step);

    // pick one screenshot size that lets every card fit on screen when it sticks
    // (phones and short laptop screens get a slightly smaller screenshot)
    const phone = singleColumn.matches;
    let size = Infinity;
    cards.forEach((card, i) => {
      const img = card.querySelector(".card-media img");
      // on phones the text sits above the screenshot; side by side only the screenshot counts
      const rest = phone && img ? card.offsetHeight - img.offsetHeight : 0;
      size = Math.min(size, vh - below - wanted[i] - rest);
    });
    const [smallest, largest] = phone ? [150, 288] : [260, 496];
    cardList.style.setProperty("--media-size", Math.round(Math.min(largest, Math.max(smallest, size))) + "px");

    cardHeights = cards.map((card) => card.offsetHeight);
    const tops = cards.map((_, i) => Math.min(wanted[i], vh - below - cardHeights[i]));
    // keep every card lower than the one before it (cards of the same height used
    // to land on exactly the same spot and hide each other completely)
    for (let i = tops.length - 2; i >= 0; i--) tops[i] = Math.min(tops[i], tops[i + 1] - minStep);
    tops[0] = Math.max(tops[0], navBottom + 8);
    for (let i = 1; i < tops.length; i++) tops[i] = Math.max(tops[i], tops[i - 1] + minStep);

    cards.forEach((card, i) => card.style.setProperty("--stick-top", Math.round(tops[i]) + "px"));
  }

  // a card shrinks and darkens a little as the next one slides over it
  let depthFrame = 0;
  function updateDepth() {
    depthFrame = 0;
    // read every position first, then write, so the browser lays out once per frame
    const tops = cards.map((card) => card.getBoundingClientRect().top);   // scaling keeps the top edge in place
    cards.forEach((card, i) => {
      let covered = 0;
      if (i < cards.length - 1 && !reduceMotion.matches) {
        const height = cardHeights[i] || card.offsetHeight;
        covered = Math.min(Math.max((tops[i] + height - tops[i + 1]) / height, 0), 1);
      }
      card.style.transform = covered ? `scale(${(1 - 0.06 * covered).toFixed(4)})` : "";
      shades[i].style.opacity = covered ? (0.3 * covered).toFixed(3) : "";
    });
  }
  function requestDepth() {
    if (!depthFrame) depthFrame = requestAnimationFrame(updateDepth);
  }

  function refreshCards() {
    layoutCards();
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
