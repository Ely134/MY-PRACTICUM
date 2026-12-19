/* =====================================================================
   PRACTICUM JOURNAL — VANILLA JAVASCRIPT
   Clean, dependency-free interactions for VS Code Live Server
===================================================================== */

const initJournal = () => {
  // Progressive enhancement: only hide/reveal animated content when JS is running.
  document.body.classList.add("js-enabled");

  const header = document.getElementById("site-header");
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");
  const navLinks = Array.from(document.querySelectorAll(".nav-link"));
  const backToTopBtn = document.getElementById("back-to-top");

  /* -------------------------------------------------------------------
     1. Sticky Header State & Back-to-Top Visibility
  ------------------------------------------------------------------- */
  const handleScrollUI = () => {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle("is-scrolled", scrollY > 18);
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle("is-visible", scrollY > 480);
    }
  };

  handleScrollUI();
  window.addEventListener("scroll", handleScrollUI, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  /* -------------------------------------------------------------------
     2. Responsive Mobile Navigation
  ------------------------------------------------------------------- */
  const setMenuOpen = (open) => {
    if (!navToggle || !primaryNav) return;
    navToggle.setAttribute("aria-expanded", String(open));
    navToggle.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
    primaryNav.classList.toggle("is-open", open);
  };

  if (navToggle && primaryNav) {
    navToggle.addEventListener("click", () => {
      const isExpanded = navToggle.getAttribute("aria-expanded") === "true";
      setMenuOpen(!isExpanded);
    });

    navLinks.forEach((link) => {
      link.addEventListener("click", () => setMenuOpen(false));
    });

    document.addEventListener("click", (event) => {
      if (
        primaryNav.classList.contains("is-open") &&
        !primaryNav.contains(event.target) &&
        !navToggle.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && primaryNav.classList.contains("is-open")) {
        setMenuOpen(false);
        navToggle.focus();
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 820) {
        setMenuOpen(false);
      }
    });
  }

  /* -------------------------------------------------------------------
     3. Active Navigation Link Tracking (Scroll Spy)
  ------------------------------------------------------------------- */
  const observedSections = navLinks
    .map((link) => {
      const targetId = link.getAttribute("href");
      if (!targetId || !targetId.startsWith("#")) return null;
      return document.querySelector(targetId);
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && observedSections.length > 0) {
    const navObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        });
      },
      {
        rootMargin: "-35% 0px -55% 0px",
        threshold: 0,
      }
    );

    observedSections.forEach((section) => navObserver.observe(section));
  }

  /* -------------------------------------------------------------------
     4. Weekly Practicum Journal Navigation
  ------------------------------------------------------------------- */
  const journalTabs = Array.from(document.querySelectorAll(".journal-tab"));
  const journalEntries = Array.from(document.querySelectorAll(".journal-entry"));
  const journalContainer = document.getElementById("journal-entries");
  const journalPager = document.getElementById("journal-pager");
  const prevWeekBtn = document.getElementById("prev-week-btn");
  const nextWeekBtn = document.getElementById("next-week-btn");
  const pagerIndicator = document.getElementById("pager-indicator");

  const weekOrder = journalEntries.map((entry) => entry.dataset.week);
  let activeWeek = weekOrder[0] || "1";

  const formatWeekNum = (numStr) => numStr.padStart(2, "0");

  const animateEntryIn = (el) => {
    el.classList.add("is-entering");
    // Force reflow so transition runs reliably on tab switches
    void el.offsetWidth;
    requestAnimationFrame(() => {
      el.classList.remove("is-entering");
    });
  };

  const showJournalWeek = (selection, shouldScroll = false) => {
    activeWeek = selection;

    journalTabs.forEach((tab) => {
      const isSelected = tab.dataset.week === selection;
      tab.classList.toggle("is-active", isSelected);
      tab.setAttribute("aria-selected", String(isSelected));
    });

    if (!journalContainer) return;

    if (selection === "all") {
      journalContainer.classList.add("is-view-all");
      journalEntries.forEach((entry) => {
        entry.hidden = false;
        animateEntryIn(entry);
      });
      if (journalPager) journalPager.hidden = true;
    } else {
      journalContainer.classList.remove("is-view-all");
      journalEntries.forEach((entry) => {
        const matches = entry.dataset.week === selection;
        entry.hidden = !matches;
        if (matches) {
          animateEntryIn(entry);
        }
      });

      if (journalPager) {
        journalPager.hidden = false;
        const currentIndex = weekOrder.indexOf(selection);
        if (prevWeekBtn) prevWeekBtn.disabled = currentIndex <= 0;
        if (nextWeekBtn) nextWeekBtn.disabled = currentIndex >= weekOrder.length - 1;
        if (pagerIndicator) {
          pagerIndicator.textContent = `Week ${formatWeekNum(selection)} of ${formatWeekNum(String(weekOrder.length))}`;
        }
      }
    }

    if (shouldScroll) {
      const journalSection = document.getElementById("journal");
      if (journalSection) {
        journalSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  journalTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const selectedWeek = tab.dataset.week;
      if (selectedWeek) {
        showJournalWeek(selectedWeek, false);
      }
    });
  });

  if (prevWeekBtn) {
    prevWeekBtn.addEventListener("click", () => {
      const idx = weekOrder.indexOf(activeWeek);
      if (idx > 0) {
        showJournalWeek(weekOrder[idx - 1], true);
      }
    });
  }

  if (nextWeekBtn) {
    nextWeekBtn.addEventListener("click", () => {
      const idx = weekOrder.indexOf(activeWeek);
      if (idx >= 0 && idx < weekOrder.length - 1) {
        showJournalWeek(weekOrder[idx + 1], true);
      }
    });
  }

  // Initialize default active entry
  if (journalEntries.length > 0) {
    showJournalWeek(activeWeek, false);
  }

  /* -------------------------------------------------------------------
     5. Interactive Gallery Lightbox
  ------------------------------------------------------------------- */
  const galleryTriggers = Array.from(document.querySelectorAll(".gallery-trigger"));
  const lightbox = document.getElementById("lightbox");
  const lightboxBackdrop = document.getElementById("lightbox-backdrop");
  const lightboxClose = document.getElementById("lightbox-close");
  const lightboxPrev = document.getElementById("lightbox-prev");
  const lightboxNext = document.getElementById("lightbox-next");
  const lightboxImg = document.getElementById("lightbox-img");
  const lightboxCounter = document.getElementById("lightbox-counter");
  const lightboxTitle = document.getElementById("lightbox-title");
  const lightboxMeta = document.getElementById("lightbox-meta");

  const galleryItems = galleryTriggers.map((trigger) => {
    const img = trigger.querySelector("img");
    return {
      src: img ? (img.currentSrc || img.getAttribute("src") || "") : "",
      alt: img ? img.getAttribute("alt") : "",
      caption: trigger.dataset.caption || "",
      meta: trigger.dataset.meta || "",
      trigger,
    };
  });

  let currentGalleryIndex = 0;
  let lastFocusedElement = null;

  const updateLightboxContent = (index) => {
    if (!lightboxImg || galleryItems.length === 0) return;

    currentGalleryIndex = (index + galleryItems.length) % galleryItems.length;
    const item = galleryItems[currentGalleryIndex];

    lightboxImg.classList.remove("is-ready");

    const showImage = () => {
      lightboxImg.classList.add("is-ready");
    };

    lightboxImg.onload = showImage;
    lightboxImg.onerror = showImage;
    lightboxImg.src = item.src;
    lightboxImg.alt = item.alt;

    if (lightboxImg.complete) {
      requestAnimationFrame(showImage);
    }

    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentGalleryIndex + 1} / ${galleryItems.length}`;
    }
    if (lightboxTitle) {
      lightboxTitle.textContent = item.caption;
    }
    if (lightboxMeta) {
      lightboxMeta.textContent = item.meta;
    }
  };

  const openLightbox = (index) => {
    if (!lightbox) return;
    lastFocusedElement = document.activeElement;
    updateLightboxContent(index);
    lightbox.hidden = false;
    document.body.classList.add("is-locked");

    requestAnimationFrame(() => {
      lightbox.classList.add("is-open");
      if (lightboxClose) lightboxClose.focus();
    });
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("is-open");
    document.body.classList.remove("is-locked");

    window.setTimeout(() => {
      lightbox.hidden = true;
      if (lightboxImg) {
        lightboxImg.removeAttribute("src");
        lightboxImg.alt = "";
      }
      if (lastFocusedElement && typeof lastFocusedElement.focus === "function") {
        lastFocusedElement.focus();
      }
    }, 240);
  };

  galleryTriggers.forEach((trigger, index) => {
    trigger.addEventListener("click", () => openLightbox(index));
  });

  if (lightboxClose) lightboxClose.addEventListener("click", closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener("click", closeLightbox);

  if (lightboxPrev) {
    lightboxPrev.addEventListener("click", () => {
      updateLightboxContent(currentGalleryIndex - 1);
    });
  }

  if (lightboxNext) {
    lightboxNext.addEventListener("click", () => {
      updateLightboxContent(currentGalleryIndex + 1);
    });
  }

  document.addEventListener("keydown", (event) => {
    if (!lightbox || lightbox.hidden) return;

    if (event.key === "Escape") {
      closeLightbox();
    } else if (event.key === "ArrowLeft") {
      updateLightboxContent(currentGalleryIndex - 1);
    } else if (event.key === "ArrowRight") {
      updateLightboxContent(currentGalleryIndex + 1);
    }
  });

  /* -------------------------------------------------------------------
     6. Scroll Reveal Animations (IntersectionObserver)
  ------------------------------------------------------------------- */
  const revealElements = Array.from(document.querySelectorAll(".reveal"));
  const prefersReducedMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  if (prefersReducedMotion || !("IntersectionObserver" in window)) {
    revealElements.forEach((el) => el.classList.add("is-revealed"));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.08,
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* -------------------------------------------------------------------
     7. Graceful Image Error Fallback
  ------------------------------------------------------------------- */
  const contentImages = Array.from(document.querySelectorAll(".img-shell img"));
  contentImages.forEach((img) => {
    const markBroken = () => {
      const shell = img.closest(".img-shell");
      if (shell) shell.classList.add("is-broken");
    };

    img.addEventListener("error", markBroken);
    if (img.complete && img.naturalWidth === 0) {
      markBroken();
    }
  });
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initJournal);
} else {
  initJournal();
}
