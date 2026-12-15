/* =========================================================
   İrəli — əsas interaksiyalar
   ========================================================= */
(function () {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- Header + scroll progress ---------- */
  const header = document.getElementById("siteHeader");
  const progress = document.getElementById("scrollProgress");
  let ticking = false;

  function onScroll() {
    const y = window.scrollY || document.documentElement.scrollTop;
    if (header) header.classList.toggle("is-scrolled", y > 24);

    if (progress) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const pct = max > 0 ? Math.min(100, (y / max) * 100) : 0;
      progress.style.width = pct + "%";
    }

    updateActiveNav(y);
    ticking = false;
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });

  /* ---------- Aktiv naviqasiya linki ---------- */
  const navLinks = Array.from(document.querySelectorAll(".nav a[href^='#']"));
  const navSections = navLinks
    .map(function (link) {
      const id = link.getAttribute("href").slice(1);
      const section = document.getElementById(id);
      return section ? { link: link, section: section } : null;
    })
    .filter(Boolean);

  function updateActiveNav(y) {
    let current = null;
    navSections.forEach(function (item) {
      if (item.section.offsetTop - 140 <= y) current = item;
    });
    navLinks.forEach(function (link) { link.classList.remove("is-active"); });
    if (current) current.link.classList.add("is-active");
  }

  onScroll();

  /* ---------- Mobil menyu ---------- */
  const menuBtn = document.getElementById("menuBtn");
  const menuClose = document.getElementById("menuClose");
  const mobileMenu = document.getElementById("mobileMenu");

  function openMenu() {
    if (!mobileMenu) return;
    mobileMenu.hidden = false;
    document.body.classList.add("no-scroll");
    if (menuBtn) menuBtn.setAttribute("aria-expanded", "true");
    if (menuClose) menuClose.focus();
  }

  function closeMenu() {
    if (!mobileMenu || mobileMenu.hidden) return;
    mobileMenu.hidden = true;
    document.body.classList.remove("no-scroll");
    if (menuBtn) {
      menuBtn.setAttribute("aria-expanded", "false");
      menuBtn.focus({ preventScroll: true });
    }
  }

  if (menuBtn) menuBtn.addEventListener("click", openMenu);
  if (menuClose) menuClose.addEventListener("click", closeMenu);
  if (mobileMenu) {
    mobileMenu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });
  }
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeMenu();
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1080) closeMenu();
  });

  /* ---------- Scroll reveal ---------- */
  const revealEls = Array.from(document.querySelectorAll("[data-reveal]"));
  if ("IntersectionObserver" in window && !reduceMotion) {
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-in"); });
  }

  /* ---------- Rəqəm animasiyası ---------- */
  const counters = Array.from(document.querySelectorAll("[data-count]"));

  function formatNum(n) {
    return Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  function animateCounter(el) {
    const target = parseFloat(el.getAttribute("data-count")) || 0;
    const suffix = el.getAttribute("data-suffix") || "";
    if (reduceMotion) {
      el.textContent = formatNum(target) + suffix;
      return;
    }
    const duration = 1500;
    const start = performance.now();

    function frame(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = formatNum(target * eased) + suffix;
      if (t < 1) window.requestAnimationFrame(frame);
      else el.textContent = formatNum(target) + suffix;
    }
    window.requestAnimationFrame(frame);
  }

  if ("IntersectionObserver" in window && counters.length) {
    const counterIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { counterIO.observe(el); });
  } else {
    counters.forEach(animateCounter);
  }

  /* ---------- Toast ---------- */
  const toast = document.getElementById("toast");
  let toastTimer = null;

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove("is-show");
    }, 2600);
  }

  /* ---------- Şəxsi plan kartı ---------- */
  const planTasks = document.getElementById("planTasks");
  const planRing = document.getElementById("planRing");
  const planPercent = document.getElementById("planPercent");

  if (planTasks && planRing && planPercent) {
    const inputs = Array.from(planTasks.querySelectorAll("input[type='checkbox']"));

    function updatePlan(silent) {
      const total = inputs.length;
      const done = inputs.filter(function (i) { return i.checked; }).length;
      const percent = Math.round((done / total) * 100);
      planPercent.textContent = percent + "%";
      planRing.style.strokeDashoffset = String(100 - percent);
      if (percent === 100 && !silent) {
        showToast("Plan tamamlandı — əla iş! 🎉");
      }
    }

    inputs.forEach(function (input) {
      input.addEventListener("change", function () {
        updatePlan(false);
        if (input.checked && !reduceMotion) {
          input.closest("label").animate(
            [{ transform: "translateX(0)" }, { transform: "translateX(4px)" }, { transform: "translateX(0)" }],
            { duration: 260, easing: "ease-out" }
          );
        }
      });
    });

    updatePlan(true);
  }

  /* ---------- Tablar ---------- */
  const tabs = Array.from(document.querySelectorAll(".tab"));
  const panels = Array.from(document.querySelectorAll(".tab-panel"));

  function activateTab(tab, focus) {
    tabs.forEach(function (t) {
      const active = t === tab;
      t.classList.toggle("is-active", active);
      t.setAttribute("aria-selected", active ? "true" : "false");
      t.tabIndex = active ? 0 : -1;
    });

    panels.forEach(function (panel) {
      const active = panel.id === tab.getAttribute("aria-controls");
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
      if (active && !reduceMotion) {
        panel.style.animation = "none";
        void panel.offsetWidth;
        panel.style.animation = "";
      }
    });

    if (focus) tab.focus();
  }

  tabs.forEach(function (tab, index) {
    tab.addEventListener("click", function () { activateTab(tab, false); });
    tab.addEventListener("keydown", function (e) {
      let next = null;
      if (e.key === "ArrowRight") next = tabs[(index + 1) % tabs.length];
      if (e.key === "ArrowLeft") next = tabs[(index - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") next = tabs[0];
      if (e.key === "End") next = tabs[tabs.length - 1];
      if (next) {
        e.preventDefault();
        activateTab(next, true);
      }
    });
  });

  /* ---------- Qeydiyyat formu ---------- */
  const form = document.getElementById("signupForm");
  const email = document.getElementById("email");
  const formNote = document.getElementById("formNote");

  if (form && email && formNote) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      const value = email.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);

      if (!valid) {
        email.classList.add("is-invalid");
        email.setAttribute("aria-invalid", "true");
        formNote.textContent = "Düzgün e-poçt ünvanı daxil et.";
        formNote.classList.remove("is-success");
        email.focus();
        return;
      }

      email.classList.remove("is-invalid");
      email.removeAttribute("aria-invalid");
      formNote.textContent = "Qeydiyyat səhifəsinə yönləndirilirsin…";
      formNote.classList.add("is-success");

      window.setTimeout(function () {
        window.location.href = "qeydiyyat.html?email=" + encodeURIComponent(value);
      }, 260);
    });

    email.addEventListener("input", function () {
      email.classList.remove("is-invalid");
      email.removeAttribute("aria-invalid");
    });
  }

  /* ---------- Sosial linklər (demo) ---------- */
  document.querySelectorAll(".socials a").forEach(function (link) {
    link.addEventListener("click", function (e) {
      e.preventDefault();
      showToast("Demo model — sosial şəbəkə linki hələ qoşulmayıb.");
    });
  });
})();
