const root = document.documentElement;
const themeButton = document.querySelector("#theme-button");

const storage = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {}
  }
};

if (storage.get("theme") === "dark") root.classList.add("dark");

function updateThemeButton() {
  if (!themeButton) return;
  const darkMode = root.classList.contains("dark");
  themeButton.innerHTML = darkMode ? "<span aria-hidden=\"true\">☀</span>" : "<span aria-hidden=\"true\">☾</span>";
  themeButton.setAttribute("aria-label", darkMode ? "Switch to light mode" : "Switch to dark mode");
  themeButton.setAttribute("aria-pressed", darkMode ? "true" : "false");
}

updateThemeButton();

themeButton?.addEventListener("click", () => {
  const darkMode = root.classList.toggle("dark");
  storage.set("theme", darkMode ? "dark" : "light");
  updateThemeButton();
});

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealItems = document.querySelectorAll(".services-preview, .page-shell > *, .service-list article, .gallery img, .service-panel");

if (!reduceMotion && "IntersectionObserver" in window) {
  revealItems.forEach((item, index) => {
    item.classList.add("reveal");
    item.style.setProperty("--reveal-delay", `${Math.min(index % 4, 3) * 80}ms`);
  });
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
    });
  }, { threshold: 0.15 });
  revealItems.forEach((item) => observer.observe(item));
}

const galleryImages = document.querySelectorAll(".gallery img");
if (galleryImages.length) {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Image preview");
  lightbox.setAttribute("aria-describedby", "lightbox-caption");
  lightbox.setAttribute("aria-hidden", "true");
  lightbox.innerHTML = '<button class="lightbox-close" type="button" aria-label="Close image">×</button><img alt=""><p id="lightbox-caption"></p>';
  document.body.append(lightbox);

  const lightboxImage = lightbox.querySelector("img");
  const lightboxCaption = lightbox.querySelector("p");
  const closeButton = lightbox.querySelector(".lightbox-close");
  let lastFocused = null;

  const getBackground = () => Array.from(document.body.children).filter((el) => el !== lightbox && el.tagName !== "SCRIPT");

  const openLightbox = (image) => {
    lastFocused = image;
    lightboxImage.src = image.currentSrc || image.src;
    lightboxImage.alt = image.alt;
    lightboxCaption.textContent = image.alt;
    lightbox.classList.add("open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("lightbox-open");
    getBackground().forEach((el) => el.setAttribute("inert", ""));
    requestAnimationFrame(() => {
      if (lightbox.classList.contains("open")) closeButton.focus({ preventScroll: true });
    });
  };

  const closeLightbox = () => {
    if (!lightbox.classList.contains("open")) return;
    lightbox.classList.remove("open");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("lightbox-open");
    getBackground().forEach((el) => el.removeAttribute("inert"));
    if (lastFocused) lastFocused.focus({ preventScroll: true });
  };

  galleryImages.forEach((image) => {
    image.tabIndex = 0;
    image.setAttribute("role", "button");
    image.setAttribute("aria-haspopup", "dialog");
    image.setAttribute("aria-label", `View larger: ${image.alt}`);
    const showImage = () => openLightbox(image);
    image.addEventListener("click", showImage);
    image.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); showImage(); }
    });
  });

  lightbox.addEventListener("click", (event) => { if (event.target === lightbox) closeLightbox(); });
  closeButton.addEventListener("click", closeLightbox);
  document.addEventListener("keydown", (event) => {
    if (!lightbox.classList.contains("open")) return;
    if (event.key === "Escape") { event.preventDefault(); closeLightbox(); return; }
    if (event.key === "Tab") {
      const focusable = lightbox.querySelectorAll('button, [href], [tabindex]:not([tabindex="-1"])');
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }
  });
}
