(() => {
  const toggle = document.querySelector(".motion-toggle");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const desk = document.querySelector(".contact-desk");
  let paused = false;
  let revealObserver;

  function resetDesk() {
    if (!desk) return;
    desk.style.removeProperty("--desk-x");
    desk.style.removeProperty("--desk-y");
  }

  function moveDesk(event) {
    if (!desk || paused || reducedMotion.matches || !finePointer.matches ||
        event.pointerType !== "mouse") return;

    const bounds = desk.getBoundingClientRect();
    const x = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    const y = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    desk.style.setProperty("--desk-x", x.toFixed(3));
    desk.style.setProperty("--desk-y", y.toFixed(3));
  }

  function reveal(item) {
    item.classList.remove("reveal-pending");
    item.classList.add("reveal-entered");
    revealObserver.unobserve(item);
  }

  function finishReveals() {
    if (revealObserver) revealObserver.disconnect();
    document.querySelectorAll(".reveal-item").forEach((item) => {
      item.classList.remove("reveal-pending", "reveal-entered");
    });
  }

  function updateMotion() {
    document.documentElement.dataset.motion =
      paused || reducedMotion.matches ? "paused" : "running";
    if (toggle) {
      toggle.textContent = reducedMotion.matches
        ? "Reduced motion"
        : paused ? "Resume motion" : "Pause motion";
      toggle.disabled = reducedMotion.matches;
      toggle.title = reducedMotion.matches
        ? "Motion is off to respect your device's reduced-motion setting."
        : "Pause or resume animation on this page.";
    }
    if (paused || reducedMotion.matches) {
      finishReveals();
      resetDesk();
    }
  }

  function observeReveals() {
    if (reducedMotion.matches || !("IntersectionObserver" in window)) return;

    const items = document.querySelectorAll([
      ".section-heading", ".work > h2", ".section-lead",
      ".case", ".method-layout > div", ".method-list li", ".experience > h2",
      ".experience-row", ".toolkit", ".ai-note", ".about-copy",
      ".learning > div", ".contact-section h2", ".contact-bottom",
    ].join(", "));

    revealObserver = new IntersectionObserver((entries) => {
      if (paused || reducedMotion.matches) return;
      entries.forEach((entry) => {
        if (entry.isIntersecting) reveal(entry.target);
      });
    }, { threshold: 0, rootMargin: "0px 0px -4% 0px" });

    items.forEach((item) => {
      item.classList.add("reveal-item", "reveal-pending");
      revealObserver.observe(item);
    });

    document.addEventListener("focusin", (event) => {
      if (!(event.target instanceof Element)) return;
      const item = event.target.closest(".reveal-pending");
      if (item) reveal(item);
    });
  }

  if (toggle) {
    toggle.addEventListener("click", () => {
      paused = !paused;
      updateMotion();
    });
  }
  reducedMotion.addEventListener("change", updateMotion);
  finePointer.addEventListener("change", resetDesk);
  if (desk) {
    desk.addEventListener("pointermove", moveDesk);
    desk.addEventListener("pointerleave", resetDesk);
    desk.addEventListener("pointercancel", resetDesk);
  }
  window.addEventListener("blur", resetDesk);

  updateMotion();
  if (toggle) toggle.hidden = false;
  observeReveals();
})();
