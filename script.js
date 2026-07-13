/* ==========================================================
   CONFIG — replace these two values with your own details
   ========================================================== */
const CONFIG = {
  // The Gmail address that should receive donor form submissions.
  // FormSubmit needs you to click one confirmation link the FIRST
  // time an email arrives from a new address/site — see the
  // instructions in the chat reply for details.
  RECEIVING_EMAIL: "krishnareddyv69@gmail.com",

  // WhatsApp number in international format, no + or spaces.
  // WhatsApp number in international format, no + or spaces.
  WHATSAPP_NUMBER: "917032998971",
  WHATSAPP_MESSAGE: "Hi! I'd like to know more about donating blood at VBBC Blood Centre."
};

document.addEventListener("DOMContentLoaded", () => {
  /* ---- wire up WhatsApp float button ---- */
  const waLink = document.getElementById("whatsappLink");
  if (waLink) {
    waLink.href = `https://wa.me/${CONFIG.WHATSAPP_NUMBER}?text=${encodeURIComponent(CONFIG.WHATSAPP_MESSAGE)}`;
  }

  /* ---- auto-scroll gallery ---- */
  const gallery = document.querySelector(".gallery-scroll");
  if (gallery) {
    let galleryPaused = false;

    const setGalleryPaused = (value) => {
      galleryPaused = value;
    };

    gallery.addEventListener("mouseenter", () => setGalleryPaused(true));
    gallery.addEventListener("mouseleave", () => setGalleryPaused(false));
    gallery.addEventListener("touchstart", () => setGalleryPaused(true), { passive: true });
    gallery.addEventListener("touchend", () => setGalleryPaused(false));
    gallery.addEventListener("focusin", () => setGalleryPaused(true));
    gallery.addEventListener("focusout", () => setGalleryPaused(false));

    setInterval(() => {
      if (galleryPaused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const nearEnd = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
      gallery.scrollTo({
        left: nearEnd ? 0 : gallery.scrollLeft + 1,
        behavior: nearEnd ? "auto" : "smooth"
      });
    }, 45);
  }

  /* ---- modal open/close ---- */
  const overlay = document.getElementById("donateOverlay");
  const openers = document.querySelectorAll("[data-open-donate]");
  const closeBtn = document.getElementById("donateClose");
  const form = document.getElementById("donateForm");
  const statusBox = document.getElementById("donateStatus");

  function openModal(e) {
    if (e) e.preventDefault();
    overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }
  function closeModal() {
    overlay.classList.remove("open");
    document.body.style.overflow = "";
    // reset to form view after the close animation settles
    setTimeout(() => {
      if (form) form.style.display = "";
      if (statusBox) statusBox.classList.remove("show", "error");
      if (form) form.reset();
    }, 200);
  }

  openers.forEach(btn => btn.addEventListener("click", openModal));
  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (overlay) {
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) closeModal();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay && overlay.classList.contains("open")) closeModal();
  });

  /* ---- form submit -> FormSubmit AJAX endpoint -> Gmail ---- */
  if (form) {
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const submitBtn = form.querySelector("button[type=submit]");
      const originalLabel = submitBtn.textContent;
      submitBtn.textContent = "Sending...";
      submitBtn.disabled = true;

      const data = new FormData(form);

      try {
        const res = await fetch(`https://formsubmit.co/ajax/${CONFIG.RECEIVING_EMAIL}`, {
          method: "POST",
          headers: { "Accept": "application/json" },
          body: data
        });

        if (!res.ok) throw new Error("Request failed");

        form.style.display = "none";
        statusBox.innerHTML = `
          <div class="icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
          </div>
          <h3>Thank you!</h3>
          <p>Your details have been sent to our team. We'll reach out to you shortly to confirm your donation.</p>`;
        statusBox.classList.add("show");
      } catch (err) {
        statusBox.innerHTML = `
          <div class="icon">
            <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
          </div>
          <h3>Something went wrong</h3>
          <p>Please try again, or reach us directly on WhatsApp.</p>`;
        statusBox.classList.add("show", "error");
      } finally {
        submitBtn.textContent = originalLabel;
        submitBtn.disabled = false;
      }
    });
  }
});
