/* =========================================================
   İrəli — demo autentifikasiya (localStorage / sessionStorage)
   ========================================================= */
(function () {
  "use strict";

  var SESSION_KEY = "ireli_auth";
  var USER_KEY = "ireli_user";
  var USERS_KEY = "ireli_users";

  var DEMO = {
    name: "Admin",
    email: "demo@ireli.az",
    password: "ireli2026"
  };

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  /* ---------- Storage köməkçiləri ---------- */
  function safeParse(raw) {
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function readKey(key) {
    var raw = null;
    try {
      raw = window.localStorage.getItem(key);
    } catch (e) { /* storage əlçatmazdır */ }
    if (raw === null) {
      try {
        raw = window.sessionStorage.getItem(key);
      } catch (e) { /* storage əlçatmazdır */ }
    }
    return safeParse(raw);
  }

  function getUsers() {
    var list = null;
    try {
      list = safeParse(window.localStorage.getItem(USERS_KEY));
    } catch (e) { /* storage əlçatmazdır */ }
    return Array.isArray(list) ? list : [];
  }

  function saveUsers(list) {
    try {
      window.localStorage.setItem(USERS_KEY, JSON.stringify(list));
    } catch (e) { /* storage əlçatmazdır */ }
  }

  function saveSession(user, remember) {
    var payload = {
      user: { name: user.name, email: user.email },
      remember: !!remember,
      at: Date.now()
    };
    var target = remember ? window.localStorage : window.sessionStorage;
    var other = remember ? window.sessionStorage : window.localStorage;
    try {
      other.removeItem(SESSION_KEY);
      other.removeItem(USER_KEY);
      target.setItem(SESSION_KEY, JSON.stringify(payload));
      target.setItem(USER_KEY, JSON.stringify(payload.user));
    } catch (e) { /* storage əlçatmazdır */ }
  }

  function clearSession() {
    [window.localStorage, window.sessionStorage].forEach(function (store) {
      try {
        store.removeItem(SESSION_KEY);
        store.removeItem(USER_KEY);
      } catch (e) { /* storage əlçatmazdır */ }
    });
  }

  function getSessionUser() {
    var user = readKey(USER_KEY);
    if (user && typeof user.email === "string") return user;
    var session = readKey(SESSION_KEY);
    if (session && session.user && typeof session.user.email === "string") {
      return session.user;
    }
    return null;
  }

  function findUser(email, password) {
    var normalized = email.trim().toLowerCase();
    if (normalized === DEMO.email && password === DEMO.password) {
      return DEMO;
    }
    var match = getUsers().filter(function (item) {
      return item && String(item.email).toLowerCase() === normalized;
    })[0];
    return match && match.password === password ? match : null;
  }

  function emailTaken(email) {
    var normalized = email.trim().toLowerCase();
    if (normalized === DEMO.email) return true;
    return getUsers().some(function (item) {
      return item && String(item.email).toLowerCase() === normalized;
    });
  }

  function firstName(name) {
    return String(name || "").trim().split(/\s+/)[0] || "dostum";
  }

  /* ---------- UI köməkçiləri ---------- */
  var alertBox = null;

  function showAlert(type, message) {
    if (!alertBox) return;
    var text = alertBox.querySelector("[data-alert-text]");
    if (text) text.textContent = message;
    alertBox.className = "auth-alert auth-alert--" + type + " is-show";
  }

  function hideAlert() {
    if (!alertBox) return;
    alertBox.className = "auth-alert";
  }

  function setError(input, errorEl, message) {
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add("is-show");
    }
    if (input) {
      input.setAttribute("aria-invalid", "true");
      if (input.type === "checkbox") {
        input.setAttribute("aria-describedby", errorEl ? errorEl.id : "");
      }
    }
  }

  function clearError(input, errorEl) {
    if (errorEl) {
      errorEl.textContent = "";
      errorEl.classList.remove("is-show");
    }
    if (input) input.removeAttribute("aria-invalid");
  }

  function validEmail(value) {
    return EMAIL_RE.test(value);
  }

  function initPasswordToggles() {
    Array.prototype.forEach.call(
      document.querySelectorAll("[data-password-toggle]"),
      function (btn) {
        btn.addEventListener("click", function () {
          var input = document.getElementById(btn.getAttribute("data-password-toggle"));
          if (!input) return;
          var show = input.type === "password";
          input.type = show ? "text" : "password";
          btn.setAttribute("aria-pressed", show ? "true" : "false");
          btn.setAttribute("aria-label", show ? "Şifrəni gizlət" : "Şifrəni göstər");
          var use = btn.querySelector("use");
          if (use) use.setAttribute("href", show ? "#i-eye-off" : "#i-eye");
          input.focus({ preventScroll: true });
        });
      }
    );
  }

  function setLoading(button, loading, loadingText, idleText) {
    if (!button) return;
    button.disabled = loading;
    var label = button.querySelector("[data-btn-text]");
    if (label) label.textContent = loading ? loadingText : idleText;
  }

  /* ---------- Giriş səhifəsi ---------- */
  function initLogin(params) {
    var form = document.getElementById("loginForm");
    if (!form) return;

    var emailInput = document.getElementById("loginEmail");
    var passwordInput = document.getElementById("loginPassword");
    var rememberInput = document.getElementById("rememberMe");
    var emailError = document.getElementById("loginEmailError");
    var passwordError = document.getElementById("loginPasswordError");
    var demoFill = document.getElementById("demoFill");
    var submitBtn = form.querySelector("[type='submit']");

    var prefill = params.get("email");
    if (prefill && emailInput && !emailInput.value) {
      emailInput.value = prefill;
    }

    if (demoFill) {
      demoFill.addEventListener("click", function () {
        if (emailInput) emailInput.value = DEMO.email;
        if (passwordInput) passwordInput.value = DEMO.password;
        if (rememberInput) rememberInput.checked = true;
        clearError(emailInput, emailError);
        clearError(passwordInput, passwordError);
        showAlert("success", "Demo məlumatlar dolduruldu — “Daxil ol” düyməsini bas.");
        if (passwordInput) passwordInput.focus();
      });
    }

    [emailInput, passwordInput].forEach(function (input) {
      if (!input) return;
      input.addEventListener("input", function () {
        clearError(input, input === emailInput ? emailError : passwordError);
        hideAlert();
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      hideAlert();

      var email = emailInput ? emailInput.value.trim() : "";
      var password = passwordInput ? passwordInput.value : "";
      var ok = true;

      if (!email) {
        setError(emailInput, emailError, "E-poçt ünvanını daxil et.");
        ok = false;
      } else if (!validEmail(email)) {
        setError(emailInput, emailError, "Düzgün e-poçt ünvanı daxil et.");
        ok = false;
      }

      if (!password) {
        setError(passwordInput, passwordError, "Şifrəni daxil et.");
        ok = false;
      }

      if (!ok) {
        if (emailInput && emailInput.getAttribute("aria-invalid") === "true") {
          emailInput.focus();
        } else if (passwordInput) {
          passwordInput.focus();
        }
        return;
      }

      var user = findUser(email, password);
      if (!user) {
        showAlert("error", "E-poçt və ya şifrə yanlışdır. Demo məlumatlardan istifadə edə bilərsən.");
        setError(passwordInput, passwordError, "Yenidən yoxla.");
        if (passwordInput) passwordInput.focus();
        return;
      }

      saveSession(user, rememberInput ? rememberInput.checked : false);
      setLoading(submitBtn, true, "Daxil olunur…", "Daxil ol");
      showAlert("success", "Xoş gəldin, " + firstName(user.name) + "! Panelə keçid edilir…");

      window.setTimeout(function () {
        window.location.href = "panel.html";
      }, 650);
    });
  }

  /* ---------- Qeydiyyat səhifəsi ---------- */
  function initRegister(params) {
    var form = document.getElementById("registerForm");
    if (!form) return;

    var nameInput = document.getElementById("regName");
    var emailInput = document.getElementById("regEmail");
    var passwordInput = document.getElementById("regPassword");
    var confirmInput = document.getElementById("regPassword2");
    var termsInput = document.getElementById("regTerms");
    var nameError = document.getElementById("regNameError");
    var emailError = document.getElementById("regEmailError");
    var passwordError = document.getElementById("regPasswordError");
    var confirmError = document.getElementById("regPassword2Error");
    var termsError = document.getElementById("regTermsError");
    var submitBtn = form.querySelector("[type='submit']");

    var prefill = params.get("email");
    if (prefill && emailInput && !emailInput.value) {
      emailInput.value = prefill;
    }

    var pairs = [
      [nameInput, nameError],
      [emailInput, emailError],
      [passwordInput, passwordError],
      [confirmInput, confirmError]
    ];

    pairs.forEach(function (pair) {
      if (!pair[0]) return;
      pair[0].addEventListener("input", function () {
        clearError(pair[0], pair[1]);
        hideAlert();
      });
    });

    if (termsInput) {
      termsInput.addEventListener("change", function () {
        clearError(termsInput, termsError);
        hideAlert();
      });
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      hideAlert();

      var name = nameInput ? nameInput.value.trim().replace(/\s+/g, " ") : "";
      var email = emailInput ? emailInput.value.trim() : "";
      var password = passwordInput ? passwordInput.value : "";
      var confirm = confirmInput ? confirmInput.value : "";
      var ok = true;

      if (name.length < 2) {
        setError(nameInput, nameError, "Ad və soyadını yaz.");
        ok = false;
      }

      if (!email) {
        setError(emailInput, emailError, "E-poçt ünvanını daxil et.");
        ok = false;
      } else if (!validEmail(email)) {
        setError(emailInput, emailError, "Düzgün e-poçt ünvanı daxil et.");
        ok = false;
      } else if (emailTaken(email)) {
        setError(emailInput, emailError, "Bu e-poçt ilə hesab artıq mövcuddur. Daxil ol.");
        ok = false;
      }

      if (password.length < 6) {
        setError(passwordInput, passwordError, "Şifrə ən azı 6 simvol olmalıdır.");
        ok = false;
      }

      if (confirm !== password || !confirm) {
        setError(confirmInput, confirmError, "Şifrələr uyğun gəlmir.");
        ok = false;
      }

      if (termsInput && !termsInput.checked) {
        setError(termsInput, termsError, "Davam etmək üçün şərtləri qəbul et.");
        ok = false;
      }

      if (!ok) {
        var firstInvalid = form.querySelector("[aria-invalid='true']");
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var user = {
        name: name,
        email: email,
        password: password,
        createdAt: Date.now()
      };

      var users = getUsers();
      users.push(user);
      saveUsers(users);
      saveSession(user, true);
      setLoading(submitBtn, true, "Hesab yaradılır…", "Hesab yarat");

      showAlert("success", "Hesabın yaradıldı, " + firstName(name) + "! Panelə keçid edilir…");

      window.setTimeout(function () {
        window.location.href = "panel.html";
      }, 750);
    });
  }

  /* ---------- Ümumi başlatma ---------- */
  function boot() {
    alertBox = document.getElementById("authAlert");

    var mode = document.body.getAttribute("data-auth");
    if (!mode) return;

    initPasswordToggles();

    Array.prototype.forEach.call(
      document.querySelectorAll("[data-demo-note]"),
      function (el) {
        el.addEventListener("click", function (e) {
          e.preventDefault();
          showAlert("success", el.getAttribute("data-demo-note") || "Demo model.");
        });
      }
    );

    var params = new URLSearchParams(window.location.search);

    if (params.get("cikis") === "1") {
      clearSession();
      if (mode === "login") {
        var le = document.getElementById("loginEmail");
        var lp = document.getElementById("loginPassword");
        var rm = document.getElementById("rememberMe");
        if (le) le.value = "";
        if (lp) lp.value = "";
        if (rm) rm.checked = false;
      }
      showAlert("success", "Hesabdan çıxış etdin. Yenidən daxil ola bilərsən.");
    }

    var currentUser = getSessionUser();
    if (currentUser && params.get("cikis") !== "1") {
      window.location.replace("panel.html");
      return;
    }

    if (mode === "login") initLogin(params);
    if (mode === "register") initRegister(params);
  }

  /* Auth səhifələri DOM hazır olduqdan sonra işə düşür */
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }

  /* Panel və digər səhifələr üçün ictimai API */
  window.IreliAuth = {
    getUser: getSessionUser,
    clear: clearSession,
    demo: DEMO,
    keys: {
      session: SESSION_KEY,
      user: USER_KEY,
      users: USERS_KEY
    }
  };
})();
