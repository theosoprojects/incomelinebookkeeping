(function () {
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!reduceMotion) {
    document.documentElement.classList.add("motion");

    var selectors = [
      ".section-head",
      ".card",
      ".flip-card",
      ".step",
      ".cred-list > li",
      ".contact-card",
      ".form",
      ".cta-band",
      ".check-list > li",
      ".story > *",
      ".split > .portrait",
      ".page-hero .container > *",
      ".contact-visual",
      ".spotlight-profile",
      ".footer-grid > *"
    ];

    var seen = new Set();
    var nodes = [];
    document.querySelectorAll(selectors.join(",")).forEach(function (el) {
      if (seen.has(el) || el.closest(".hero")) return;
      seen.add(el);
      nodes.push(el);
    });

    var counts = new Map();
    nodes.forEach(function (el) {
      var parent = el.parentElement;
      var index = counts.get(parent) || 0;
      counts.set(parent, index + 1);
      el.style.setProperty("--delay", Math.min(index, 7) * 80 + "ms");
      el.classList.add("reveal");
    });

    if ("IntersectionObserver" in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.14, rootMargin: "0px 0px -6% 0px" });
      nodes.forEach(function (el) { observer.observe(el); });
    } else {
      nodes.forEach(function (el) { el.classList.add("is-in"); });
    }
  }

  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".nav-toggle");
  const nav = document.querySelector(".site-nav");

  if (header) {
    const onScroll = function () {
      header.classList.toggle("is-scrolled", window.scrollY > 8);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (toggle && nav) {
    const closeNav = function () {
      nav.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
      document.body.classList.remove("nav-open");
    };

    toggle.addEventListener("click", function () {
      const open = !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
      document.body.classList.toggle("nav-open", open);
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  function setFlipState(card, open) {
    var btn = card.querySelector(".flip-toggle");
    card.classList.toggle("is-flipped", open);
    if (btn) btn.setAttribute("aria-pressed", String(open));
  }

  document.querySelectorAll(".flip-card").forEach(function (card) {
    var btn = card.querySelector(".flip-toggle");
    if (!btn) return;
    btn.addEventListener("click", function () {
      setFlipState(card, !card.classList.contains("is-flipped"));
    });
  });

  function openHashTarget() {
    const id = decodeURIComponent(location.hash.replace("#", ""));
    if (!id) return;
    const target = document.getElementById(id);
    if (!target) return;
    const details = target.closest("details");
    if (details) details.open = true;
    if (target.classList.contains("flip-card")) {
      document.querySelectorAll(".flip-card.is-flipped").forEach(function (card) {
        if (card !== target) setFlipState(card, false);
      });
      setFlipState(target, true);
    }
  }

  openHashTarget();
  window.addEventListener("hashchange", openHashTarget);

  const form = document.querySelector("#consult-form");
  if (!form) return;

  const success = document.querySelector("#form-success");
  const formError = document.querySelector("#form-error");
  const fields = {
    name: form.querySelector("#name"),
    email: form.querySelector("#email"),
    phone: form.querySelector("#phone"),
    business: form.querySelector("#business"),
    service: form.querySelector("#service"),
    message: form.querySelector("#message"),
    website: form.querySelector("#website")
  };

  function setError(input, message) {
    const error = document.getElementById(input.getAttribute("aria-describedby"));
    if (!message) {
      input.removeAttribute("aria-invalid");
      if (error) error.hidden = true;
      return;
    }
    input.setAttribute("aria-invalid", "true");
    if (error) {
      error.textContent = message;
      error.hidden = false;
    }
  }

  function validate() {
    let firstInvalid = null;
    const name = fields.name.value.trim();
    const email = fields.email.value.trim();
    const phone = fields.phone.value.trim();
    const service = fields.service.value;
    const message = fields.message.value.trim();
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const digits = phone.replace(/\D/g, "");

    const checks = [
      [fields.name, name.length >= 2 ? "" : "Enter your name."],
      [fields.email, emailOk ? "" : "Enter a valid email address."],
      [fields.phone, phone && digits.length < 10 ? "Enter a phone number with at least 10 digits, or leave this blank." : ""],
      [fields.service, service ? "" : "Select a service."],
      [fields.message, message ? "" : "Tell us a little about what you need."]
    ];

    checks.forEach(function (check) {
      setError(check[0], check[1]);
      if (check[1] && !firstInvalid) firstInvalid = check[0];
    });

    return firstInvalid;
  }

  Object.keys(fields).forEach(function (key) {
    const input = fields[key];
    if (!input || key === "website") return;
    input.addEventListener("input", function () {
      if (input.getAttribute("aria-invalid") === "true") {
        const stillInvalid = validate();
        if (!stillInvalid && formError) formError.hidden = true;
      }
    });
  });

  const submitButton = form.querySelector('button[type="submit"]');
  const submitLabel = submitButton ? submitButton.textContent : "Send Message";
  const endpoint = form.getAttribute("data-endpoint") || "/api/contact";

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (success) success.hidden = true;
    const invalid = validate();
    if (invalid) {
      if (formError) {
        formError.textContent = "Please check the highlighted fields and try again.";
        formError.hidden = false;
        formError.focus();
      }
      invalid.focus();
      return;
    }

    if (fields.website && fields.website.value.trim()) return;

    if (formError) formError.hidden = true;

    const name = fields.name.value.trim();
    const serviceLabel = fields.service.options[fields.service.selectedIndex].text;
    const payload = {
      name: name,
      email: fields.email.value.trim(),
      phone: fields.phone.value.trim(),
      business: fields.business.value,
      service: fields.service.value,
      serviceLabel: serviceLabel,
      message: fields.message.value.trim()
    };

    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
    }

    fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json"
      },
      body: JSON.stringify(payload)
    })
      .then(function (res) {
        return res.json().catch(function () {
          return {};
        }).then(function (data) {
          if (!res.ok) {
            const message =
              (data && data.error) ||
              "We could not send your message right now. Please call 204-698-5007 or email info@incomeline.ca.";
            throw new Error(message);
          }
          form.reset();
          if (success) {
            success.hidden = false;
            success.focus();
          }
        });
      })
      .catch(function (err) {
        if (formError) {
          formError.textContent = err.message || "We could not send your message. Please call or email us directly.";
          formError.hidden = false;
          formError.focus();
        }
      })
      .finally(function () {
        if (submitButton) {
          submitButton.disabled = false;
          submitButton.textContent = submitLabel;
        }
      });
  });
})();
