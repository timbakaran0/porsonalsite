/* Timba Karan — Core Frontend Interactions, Sticky Bar, Quick-Form Modal, Lightbox & GA4 */
(function () {
  "use strict";

  document.documentElement.classList.add("js-ready");

  // 1. Mobile Navigation Drawer (with body scroll lock)
  var toggleBtn = document.getElementById("menuToggle");
  var nav = document.getElementById("primaryNav");

  if (toggleBtn && nav) {
    function setMenuState(open) {
      nav.setAttribute("data-open", open ? "true" : "false");
      toggleBtn.setAttribute("aria-expanded", open ? "true" : "false");
      toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
      document.body.classList.toggle("nav-open", open);
    }

    toggleBtn.addEventListener("click", function () {
      var isOpen = nav.getAttribute("data-open") === "true";
      setMenuState(!isOpen);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenuState(false);
      });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.getAttribute("data-open") === "true") {
        setMenuState(false);
        toggleBtn.focus();
      }
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 1080 && nav.getAttribute("data-open") === "true") {
        setMenuState(false);
      }
    });
  }

  // 2. Sticky Mobile Bottom Bar (direction-aware, hidden over hero & bottom CTA/footer) + Permanent Floating Dock
  var stickyBar = document.querySelector(".mobile-sticky-bar");
  var heroAnchor = document.querySelector(".hero-crimson .hero-actions, .page-banner");
  var heroFull = document.querySelector(".hero-crimson");
  var dockEl = document.getElementById("floatingFormDock");
  var bottomGuards = document.querySelectorAll(".band-crimson:not(.hero-crimson), .site-footer");
  var lastScrollY = window.scrollY || window.pageYOffset || 0;
  var scrollingDown = false;

  function isBottomAreaVisible() {
    var vh = window.innerHeight;
    for (var i = 0; i < bottomGuards.length; i++) {
      var r = bottomGuards[i].getBoundingClientRect();
      if (r.top < vh && r.bottom > 0) {
        return true;
      }
    }
    return false;
  }

  function updateScrollBars() {
    var currentY = window.scrollY || window.pageYOffset || 0;
    var delta = currentY - lastScrollY;
    if (delta > 3) {
      scrollingDown = true;
    } else if (delta < -3) {
      scrollingDown = false;
    }
    lastScrollY = currentY;

    if (stickyBar && heroAnchor) {
      var rect = heroAnchor.getBoundingClientRect();
      var passedHero = rect.bottom <= 72;
      var hideForBottom = isBottomAreaVisible();
      var showSticky = passedHero && scrollingDown && !hideForBottom && currentY > 20;
      stickyBar.classList.toggle("is-visible", showSticky);
      document.body.classList.toggle("sticky-bar-visible", showSticky);
    }

    if (dockEl && heroFull) {
      var heroRect = heroFull.getBoundingClientRect();
      var pastFullHero = heroRect.bottom <= 120;
      dockEl.classList.toggle("is-visible", pastFullHero);
    }
  }

  updateScrollBars();
  window.addEventListener("scroll", updateScrollBars, { passive: true });
  window.addEventListener("resize", updateScrollBars, { passive: true });

  // 3. GA4 Frontend Conversion Event Tracking
  function trackEvent(eventName, params) {
    if (typeof window.gtag === "function") {
      window.gtag("event", eventName, params || {});
    }
  }

  document.addEventListener("click", function (e) {
    var link = e.target.closest("a");
    if (!link) return;

    var href = link.getAttribute("href") || "";
    var locationLabel = link.getAttribute("data-track-location") || window.location.pathname;

    if (href.indexOf("wa.me/") !== -1 || href.indexOf("api.whatsapp.com") !== -1) {
      trackEvent("whatsapp_click", { link_location: locationLabel });
    } else if (href.indexOf("tel:") === 0) {
      trackEvent("call_click", { link_location: locationLabel });
    } else if (href.indexOf("mailto:") === 0) {
      trackEvent("email_click", { link_location: locationLabel });
    }
  });

  // 4. Gentle Scroll Reveal
  var revealItems = document.querySelectorAll("[data-reveal]");
  if (revealItems.length > 0 && "IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    revealItems.forEach(function (el) {
      io.observe(el);
    });
  } else {
    revealItems.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  // 5. Image Lightbox (Meta Ads Screenshots & SMM Creatives)
  var lightbox = document.getElementById("mediaLightbox");
  var zoomTriggers = document.querySelectorAll("[data-lightbox-src]");

  if (lightbox && zoomTriggers.length > 0) {
    var lbImg = lightbox.querySelector(".lightbox-img");
    var lbCap = lightbox.querySelector(".lightbox-caption");
    var lbClose = lightbox.querySelector(".lightbox-close");
    var lastFocused = null;

    function openLightbox(src, alt, caption) {
      lastFocused = document.activeElement;
      lbImg.src = src;
      lbImg.alt = alt || "";
      lbCap.textContent = caption || alt || "";
      lightbox.setAttribute("data-open", "true");
      lightbox.setAttribute("aria-hidden", "false");
      if (lbClose) lbClose.focus();
    }

    function closeLightbox() {
      lightbox.setAttribute("data-open", "false");
      lightbox.setAttribute("aria-hidden", "true");
      lbImg.src = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
      if (lastFocused && typeof lastFocused.focus === "function") {
        lastFocused.focus();
      }
    }

    zoomTriggers.forEach(function (btn) {
      btn.addEventListener("click", function () {
        openLightbox(
          btn.getAttribute("data-lightbox-src"),
          btn.getAttribute("data-lightbox-alt"),
          btn.getAttribute("data-lightbox-caption")
        );
      });
    });

    if (lbClose) {
      lbClose.addEventListener("click", closeLightbox);
    }

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && lightbox.getAttribute("data-open") === "true") {
        closeLightbox();
      }
    });
  }

  // 6. Permanent Floating Quick-Form Trigger & Popup Modal (Homepage)
  var quickModal = document.getElementById("quickFormModal");
  var modalClose = document.getElementById("quickFormClose");
  var modalTriggers = document.querySelectorAll("[data-open-quick-form]");

  if (quickModal) {
    var modalLastFocus = null;

    function openQuickModal() {
      modalLastFocus = document.activeElement;
      quickModal.setAttribute("data-open", "true");
      quickModal.setAttribute("aria-hidden", "false");
      document.body.classList.add("nav-open");
      var firstInput = quickModal.querySelector("input[type='text'], input:not([type='hidden'])");
      if (firstInput) firstInput.focus();
    }

    function closeQuickModal() {
      quickModal.setAttribute("data-open", "false");
      quickModal.setAttribute("aria-hidden", "true");
      document.body.classList.remove("nav-open");
      if (modalLastFocus && typeof modalLastFocus.focus === "function") {
        modalLastFocus.focus();
      }
    }

    modalTriggers.forEach(function (trigger) {
      trigger.addEventListener("click", function (e) {
        e.preventDefault();
        openQuickModal();
      });
    });

    if (modalClose) {
      modalClose.addEventListener("click", closeQuickModal);
    }

    quickModal.addEventListener("click", function (e) {
      if (e.target === quickModal) closeQuickModal();
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && quickModal.getAttribute("data-open") === "true") {
        closeQuickModal();
      }
    });
  }

  // 7. Web3Forms Inquiry Form Handler (Connect Page & Quick-Form Modal)
  function bindWeb3Form(formEl, statusEl, submitEl, formIdLabel) {
    if (!formEl || !statusEl || !submitEl) return;

    formEl.addEventListener("submit", async function (e) {
      e.preventDefault();

      var hp = formEl.querySelector('input[name="botcheck"]');
      if (hp && hp.checked) return;

      if (!formEl.checkValidity()) {
        formEl.reportValidity();
        return;
      }

      var originalLabel = submitEl.textContent;
      submitEl.disabled = true;
      submitEl.textContent = "Sending inquiry...";
      statusEl.removeAttribute("data-state");
      statusEl.textContent = "";

      try {
        var formData = new FormData(formEl);
        var response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData
        });
        var result = await response.json();

        if (response.ok && result.success) {
          statusEl.setAttribute("data-state", "success");
          statusEl.textContent = "Your message has been sent. Karan will reply by email or WhatsApp.";
          trackEvent("form_submit", {
            form_id: formIdLabel,
            service_selected: formData.get("service") || "unspecified"
          });
          formEl.reset();
        } else {
          throw new Error(result.message || "Submission failed");
        }
      } catch (err) {
        statusEl.setAttribute("data-state", "error");
        statusEl.textContent = "Could not send right now. Please message on WhatsApp (+91 9428752122) or email connect@timbakaran.in.";
      } finally {
        submitEl.disabled = false;
        submitEl.textContent = originalLabel;
      }
    });
  }

  bindWeb3Form(
    document.getElementById("connectForm"),
    document.getElementById("formStatus"),
    document.getElementById("submitBtn"),
    "connect_inquiry"
  );

  bindWeb3Form(
    document.getElementById("quickConnectForm"),
    document.getElementById("quickFormStatus"),
    document.getElementById("quickSubmitBtn"),
    "home_popup_inquiry"
  );

  // 8. Dynamic Blogs Loader (/blogs/blogs.json -> index.html & all-blogs.html)
  var homeBlogsEl = document.getElementById("homeBlogsList");
  var allBlogsEl = document.getElementById("allBlogsGrid");

  function createFallbackBlogThumb() {
    return "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='675'%3E%3Crect fill='%239e1128' width='1200' height='675'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='36' fill='white'%3ETimba Karan Blog%3C/text%3E%3C/svg%3E";
  }

  function buildAllBlogsCard(blog) {
    var link = document.createElement("a");
    link.className = "blog-card";
    link.href = blog.blog_url || "/all-blogs.html";

    var imgWrap = document.createElement("div");
    imgWrap.className = "blog-card-img";

    var img = document.createElement("img");
    img.src = blog.image_path || createFallbackBlogThumb();
    img.alt = blog.title || "Blog cover illustration";
    img.width = 1200;
    img.height = 675;
    img.loading = "lazy";
    img.addEventListener("error", function onImgErr() {
      img.removeEventListener("error", onImgErr);
      img.src = createFallbackBlogThumb();
    });
    imgWrap.appendChild(img);

    var body = document.createElement("div");
    body.className = "blog-card-body";

    var titleEl = document.createElement("h2");
    titleEl.textContent = blog.title || "Untitled Article";

    var descEl = document.createElement("p");
    descEl.textContent = blog.description || "";

    var ctaEl = document.createElement("span");
    ctaEl.className = "card-link";
    ctaEl.textContent = "Read article";

    body.appendChild(titleEl);
    body.appendChild(descEl);
    body.appendChild(ctaEl);
    link.appendChild(imgWrap);
    link.appendChild(body);
    return link;
  }

  function buildHomeBlogRow(blog) {
    var link = document.createElement("a");
    link.className = "card card-interactive";
    link.href = blog.blog_url || "/all-blogs.html";

    var strong = document.createElement("strong");
    strong.textContent = blog.title || "Untitled Article";

    var meta = document.createElement("span");
    meta.className = "card-meta";
    meta.textContent = blog.description || "";

    link.appendChild(strong);
    link.appendChild(meta);
    return link;
  }

  async function hydrateBlogsFromJson() {
    if (!homeBlogsEl && !allBlogsEl) return;

    try {
      var resp = await fetch("/blogs/blogs.json");
      if (!resp.ok) {
        throw new Error("HTTP " + resp.status);
      }
      var data = await resp.json();
      var list = Array.isArray(data && data.blogs) ? data.blogs.slice() : [];
      list.sort(function (a, b) {
        return (Number(a.rank) || 999) - (Number(b.rank) || 999);
      });

      if (list.length === 0) return;

      if (allBlogsEl) {
        allBlogsEl.innerHTML = "";
        list.forEach(function (blog) {
          allBlogsEl.appendChild(buildAllBlogsCard(blog));
        });
      }

      if (homeBlogsEl) {
        homeBlogsEl.innerHTML = "";
        list.slice(0, 3).forEach(function (blog) {
          homeBlogsEl.appendChild(buildHomeBlogRow(blog));
        });
      }
    } catch (err) {
      // Keep progressive fallback HTML intact if JSON fails to load
    }
  }

  hydrateBlogsFromJson();
})();
