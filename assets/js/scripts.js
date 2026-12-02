(function () {
  "use strict";

  var root = document.documentElement;
  var themeToggle = document.querySelector("[data-theme-toggle], button[aria-label*='theme']");
  var storedTheme;

  try {
    storedTheme = localStorage.getItem("theme");
  } catch (error) {
    storedTheme = null;
  }

  function preferredTheme() {
    if (storedTheme === "light" || storedTheme === "dark") {
      return storedTheme;
    }

    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function setTheme(theme, saveTheme) {
    root.dataset.theme = theme;

    if (themeToggle) {
      var nextTheme = theme === "dark" ? "light" : "dark";
      var icon = themeToggle.querySelector("[aria-hidden='true']");

      themeToggle.setAttribute("aria-pressed", String(theme === "dark"));
      themeToggle.setAttribute("aria-label", "Switch to " + nextTheme + " theme");

      if (icon) {
        icon.textContent = theme === "dark" ? "\u2600" : "\u263e";
      }
    }

    if (saveTheme) {
      try {
        localStorage.setItem("theme", theme);
      } catch (error) {
        // Theme changes still work when browser storage is unavailable.
      }
    }
  }

  setTheme(preferredTheme(), false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var nextTheme = root.dataset.theme === "dark" ? "light" : "dark";
      storedTheme = nextTheme;
      setTheme(nextTheme, true);
    });
  }

  var menu = document.querySelector("[data-mobile-menu], #primary-menu, .nav-links");
  var menuToggle = document.querySelector("[data-menu-toggle], button[aria-controls='primary-menu']");

  function setMenu(open) {
    if (!menu || !menuToggle) return;

    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("menu-open", open);
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");

    var icon = menuToggle.querySelector("[aria-hidden='true']");
    if (icon) icon.textContent = open ? "\u00d7" : "\u2630";
  }

  if (menu && menuToggle) {
    menuToggle.addEventListener("click", function () {
      setMenu(!menu.classList.contains("is-open"));
    });

    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { setMenu(false); });
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 768) setMenu(false);
    });
  }

  document.querySelectorAll("#year, [data-current-year]").forEach(function (year) {
    year.textContent = new Date().getFullYear();
  });

  var currentPage = window.location.pathname.split("/").pop() || "index.html";
  var navLinks = document.querySelectorAll(".nav-links a, #primary-menu a, [data-mobile-menu] a");

  navLinks.forEach(function (link) {
    var linkPage = link.getAttribute("href");
    if (!linkPage || linkPage.charAt(0) === "#" || /^(https?:|mailto:|tel:)/.test(linkPage)) return;

    var isCurrentPage = linkPage.split("/").pop() === currentPage;
    link.classList.toggle("active", isCurrentPage);

    if (isCurrentPage) {
      link.setAttribute("aria-current", "page");
    } else {
      link.removeAttribute("aria-current");
    }
  });

  document.querySelectorAll("[data-carousel]").forEach(function (carousel) {
    var slides = carousel.querySelectorAll(".carousel-slide");
    var previous = carousel.querySelector("[data-carousel-prev]");
    var next = carousel.querySelector("[data-carousel-next]");
    var currentLabel = carousel.querySelector("[data-carousel-current]");
    var currentSlide = 0;

    if (!slides.length || !previous || !next) return;

    function showSlide(index) {
      currentSlide = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        var active = slideIndex === currentSlide;
        slide.classList.toggle("is-active", active);
        slide.setAttribute("aria-hidden", String(!active));
      });
      if (currentLabel) currentLabel.textContent = String(currentSlide + 1);
    }

    previous.addEventListener("click", function () { showSlide(currentSlide - 1); });
    next.addEventListener("click", function () { showSlide(currentSlide + 1); });
    showSlide(0);
  });

  var contactForm = document.querySelector("[data-contact-form]");

  if (contactForm) {
    var submitButton = contactForm.querySelector("[data-submit-button]");
    var formStatus = contactForm.querySelector("[data-form-status]");

    contactForm.addEventListener("submit", function (event) {
      event.preventDefault();

      if (!contactForm.checkValidity()) {
        contactForm.reportValidity();
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "Sending...";
      formStatus.textContent = "";

      // Formspree handles delivery without a custom backend; replace the form action to use another provider later.
      fetch(contactForm.action, {
        method: "POST",
        body: new FormData(contactForm),
        headers: { Accept: "application/json" }
      }).then(function (response) {
        if (!response.ok) throw new Error("Form submission failed");

        contactForm.reset();
        formStatus.textContent = "Thanks — your message has been sent successfully.";
      }).catch(function () {
        formStatus.textContent = "Sorry, your message could not be sent. Please email me directly.";
      }).finally(function () {
        submitButton.disabled = false;
        submitButton.textContent = "Send message";
      });
    });
  }
}());
