/* Portfolio behavior. You should not need to edit this file.
   Everything is driven by classes/attributes in index.html. */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const store = {
    get: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } }
  };

  /* ---------- Navigation ---------- */
  const menuToggle = $("#menuToggle");
  const navLinksBox = $("#navLinks");
  const navLinks = $$('.nav-links a[href^="#"]');

  function setMenu(open) {
    if (!menuToggle || !navLinksBox) return;
    navLinksBox.classList.toggle("open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
  }
  menuToggle?.addEventListener("click", () => setMenu(!navLinksBox.classList.contains("open")));
  navLinks.forEach((a) => a.addEventListener("click", () => setMenu(false)));
  document.addEventListener("click", (e) => {
    if (!e.target.closest(".navbar")) setMenu(false);
  });

  // Highlight the nav link of the section crossing the middle of the screen
  const sections = $$("header[id], main section[id]");
  if ("IntersectionObserver" in window) {
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === `#${entry.target.id}`));
      });
    }, { rootMargin: "-45% 0px -50% 0px", threshold: 0 });
    sections.forEach((s) => spy.observe(s));
  }

  /* ---------- Theme (dark by default) ---------- */
  const themeToggle = $("#themeToggle");
  const root = document.documentElement;
  const paintTheme = () => {
    const light = root.dataset.theme === "light";
    if (themeToggle) {
      themeToggle.textContent = light ? "☀️" : "🌙";
      themeToggle.setAttribute("aria-pressed", String(light));
    }
  };
  paintTheme();
  themeToggle?.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    store.set("theme", next);
    paintTheme();
  });

  /* ---------- Broken-image fallback (no placeholder file needed) ---------- */
  const PLACEHOLDER = "data:image/svg+xml;utf8," + encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450"><rect width="800" height="450" fill="#111a2e"/>' +
    '<g fill="none" stroke="#3b82f6" stroke-width="6" opacity=".7"><rect x="330" y="150" width="140" height="110" rx="12"/>' +
    '<circle cx="375" cy="190" r="12"/><path d="M340 250l40-40 30 28 20-18 40 30"/></g>' +
    '<text x="400" y="310" fill="#94a3b8" font-family="sans-serif" font-size="22" text-anchor="middle">Image coming soon</text></svg>'
  );
  const useFallback = (img) => {
    if (img.dataset.fallback) return;
    img.dataset.fallback = "1";
    img.src = PLACEHOLDER;
  };
  document.addEventListener("error", (e) => {
    if (e.target instanceof HTMLImageElement) useFallback(e.target);
  }, true);
  $$("img").forEach((img) => { if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) useFallback(img); });

  $$("[data-year]").forEach((el) => { el.textContent = new Date().getFullYear(); });

  /* ---------- Resume: every [data-resume-link] follows #resumeDownload ---------- */
  const resumeMain = $("#resumeDownload");
  if (resumeMain) {
    $$("[data-resume-link]").forEach((a) => a.setAttribute("href", resumeMain.getAttribute("href")));
  }

  /* ---------- Project filters (built from each card's data-category) ---------- */
  const filterBar = $("#projectFilters");
  const projectCards = $$(".project-card[data-category]");
  const cats = (card) => card.dataset.category.split(",").map((c) => c.trim()).filter(Boolean);

  if (filterBar) {
    const seen = new Map();
    projectCards.forEach((card) => cats(card).forEach((c) => { if (!seen.has(c.toLowerCase())) seen.set(c.toLowerCase(), c); }));

    if (seen.size < 2) {
      filterBar.hidden = true;
    } else {
      const make = (label, value) => {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "filter-btn";
        b.textContent = label;
        b.dataset.filter = value;
        b.setAttribute("aria-pressed", "false");
        return b;
      };
      filterBar.append(make("All", "all"), ...[...seen].map(([key, label]) => make(label, key)));
      const buttons = $$(".filter-btn", filterBar);

      const apply = (selected) => {
        buttons.forEach((b) => {
          const on = b.dataset.filter === selected;
          b.classList.toggle("active", on);
          b.setAttribute("aria-pressed", String(on));
        });
        projectCards.forEach((card) => {
          const match = selected === "all" || cats(card).some((c) => c.toLowerCase() === selected);
          card.hidden = !match;
          if (match) card.classList.add("show");
        });
      };
      filterBar.addEventListener("click", (e) => {
        const btn = e.target.closest(".filter-btn");
        if (btn) apply(btn.dataset.filter);
      });
      apply("all");
    }
  }

  /* ---------- Scroll reveal for any .reveal element ---------- */
  const reveals = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("show");
        obs.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add("show"));
  }

  /* ---------- Image gallery modal ----------
     Any element with data-gallery="a.jpg|b.jpg" (works on every host) or
     data-gallery-dir="images/Folder/" (only works where folder listing is on,
     e.g. serve.bat) gets a working viewer via its image or [data-gallery-open] button. */
  const modal = $("#imageModal");
  const modalImg = $("#imageModalImg");
  const modalTitle = $("#imageModalTitle");
  const modalChoices = $("#imageModalChoices");
  const modalFrame = $("#imageModalFrame");
  const modalControls = $("#imageModalControls");
  const modalCounter = $("#imageModalCounter");
  const modalPrev = $("#imageModalPrev");
  const modalNext = $("#imageModalNext");
  const modalBack = $("#imageModalBack");
  const dirCache = new Map();
  let urls = [];
  let index = 0;
  let opener = null;
  let galleryPicker = null;
  let galleryPickerTitle = "";

  const splitList = (raw) => (raw || "").split("|").map((s) => s.trim()).filter(Boolean);

  async function listDirectory(folder) {
    if (dirCache.has(folder)) return dirCache.get(folder);
    let found = [];
    try {
      const res = await fetch(folder);
      if (res.ok) {
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        found = $$("a[href]", doc)
          .map((a) => a.getAttribute("href") || "")
          .filter((h) => /\.(png|jpe?g|webp|gif|svg)$/i.test(h))
          .map((h) => new URL(h, res.url).pathname)
          .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
      }
    } catch { /* folder listing unavailable */ }
    dirCache.set(folder, found);
    return found;
  }

  async function resolveGallery(el) {
    const explicit = splitList(el.dataset.gallery);
    if (explicit.length) return explicit;
    const folder = (el.dataset.galleryDir || "").trim();
    if (folder) {
      const fromDir = await listDirectory(folder);
      if (fromDir.length) return fromDir;
    }
    const thumb = $(".card-media img", el);
    return thumb?.getAttribute("src") ? [thumb.getAttribute("src")] : [];
  }

  function render() {
    delete modalImg.dataset.fallback;
    modalImg.src = urls[index];
    modalImg.alt = `${modalTitle.textContent} – image ${index + 1} of ${urls.length}`;
    modalControls.hidden = urls.length < 2 && !galleryPicker;
    modalPrev.hidden = urls.length < 2;
    modalNext.hidden = urls.length < 2;
    modalBack.hidden = !galleryPicker;
    modalCounter.textContent = `${index + 1} / ${urls.length}`;
  }

  function showGallery(title, list) {
    if (!modal || !list.length) return;
    urls = list;
    index = 0;
    modalTitle.textContent = title || "Preview";
    modalChoices.hidden = true;
    modalFrame.hidden = false;
    render();
    if (galleryPicker) modalBack.focus();
  }

  function openModal(title, list, trigger) {
    if (!modal || !list.length) return;
    opener = trigger || null;
    galleryPicker = null;
    showGallery(title, list);
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("#imageModalClose")?.focus();
  }

  function openGalleryPicker(title, template, trigger) {
    if (!modal || !template) return;
    opener = trigger || null;
    galleryPicker = template;
    galleryPickerTitle = title || "Choose a gallery";
    modalTitle.textContent = galleryPickerTitle;
    modalChoices.replaceChildren(template.content.cloneNode(true));
    modalChoices.hidden = false;
    modalFrame.hidden = true;
    modalControls.hidden = true;
    modalImg.removeAttribute("src");
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    $("[data-gallery-option]", modalChoices)?.focus();
  }

  modalChoices?.addEventListener("click", (e) => {
    const choice = e.target.closest("[data-gallery-option]");
    if (!choice) return;
    showGallery(choice.dataset.title, splitList(choice.dataset.gallery));
  });

  modalBack?.addEventListener("click", () => {
    if (!galleryPicker) return;
    modalTitle.textContent = galleryPickerTitle;
    modalChoices.hidden = false;
    modalFrame.hidden = true;
    modalControls.hidden = true;
    modalImg.removeAttribute("src");
    $("[data-gallery-option]", modalChoices)?.focus();
  });

  function closeModal() {
    modal.hidden = true;
    modalImg.removeAttribute("src");
    document.body.style.overflow = "";
    galleryPicker = null;
    modalChoices.hidden = true;
    modalFrame.hidden = false;
    modalControls.hidden = true;
    opener?.focus();
    opener = null;
  }

  const step = (dir) => { index = (index + dir + urls.length) % urls.length; render(); };

  document.addEventListener("click", async (e) => {
    const trigger = e.target.closest(".card-media img, [data-gallery-open]");
    if (!trigger) return;
    const container = trigger.closest("[data-gallery], [data-gallery-dir], [data-gallery-picker]");
    if (!container) return;
    const heading = $("h3", container);
    if (container.hasAttribute("data-gallery-picker")) {
      openGalleryPicker(heading ? heading.textContent.trim() : "Choose a gallery", $("template[data-gallery-options]", container), trigger);
      return;
    }
    openModal(heading ? heading.textContent.trim() : "Preview", await resolveGallery(container), trigger);
  });

  // Profile photo in the hero
  $("#homeImageBtn")?.addEventListener("click", (e) => {
    const btn = e.currentTarget;
    openModal(btn.dataset.title || "Profile", splitList(btn.dataset.gallery), btn);
  });

  $("#imageModalBackdrop")?.addEventListener("click", closeModal);
  $("#imageModalClose")?.addEventListener("click", closeModal);
  $("#imageModalPrev")?.addEventListener("click", () => step(-1));
  $("#imageModalNext")?.addEventListener("click", () => step(1));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
    if (!modal || modal.hidden) return;
    if (e.key === "Escape") closeModal();
    else if (e.key === "ArrowLeft" && urls.length > 1) step(-1);
    else if (e.key === "ArrowRight" && urls.length > 1) step(1);
    else if (e.key === "Tab") { // keep focus inside the dialog
      const items = $$("button:not([hidden])", modal).filter((b) => b.offsetParent !== null && b.id !== "imageModalBackdrop");
      if (!items.length) return;
      const first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
})();
