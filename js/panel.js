/* İrəli — şəxsi panel (demo) */
(function () {
  "use strict";

  var DEMO = { email: "demo@ireli.az", password: "ireli2026", name: "Kənan Alışov" };

  function safeParse(raw) {
    try { return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  function getSessionUser() {
    var keys = ["ireli_auth", "ireli_user"];
    for (var i = 0; i < keys.length; i++) {
      var k = keys[i];
      var raw = localStorage.getItem(k) || sessionStorage.getItem(k);
      var obj = safeParse(raw);
      if (!obj) continue;
      if (obj.user && typeof obj.user === "object") return obj.user;
      if (obj.email || obj.name) return obj;
    }
    return null;
  }
  function getStoredSession() {
    return safeParse(localStorage.getItem("ireli_auth")) || safeParse(sessionStorage.getItem("ireli_auth"));
  }

  /* Demo rejimi: sessiya yoxdursa panel birbaşa açılsın */
  function ensureDemoSession() {
    var session = getStoredSession();
    var user = getSessionUser();
    if (session && user) return { session: session, user: user };
    var demoUser = {
      name: DEMO.name,
      email: DEMO.email,
      goal: "Data analitik"
    };
    var payload = { user: demoUser, remember: true, at: Date.now(), demo: true };
    try {
      localStorage.setItem("ireli_auth", JSON.stringify(payload));
      localStorage.setItem("ireli_user", JSON.stringify(demoUser));
      sessionStorage.removeItem("ireli_auth");
      sessionStorage.removeItem("ireli_user");
    } catch (e) {}
    return { session: payload, user: demoUser };
  }

  var current = ensureDemoSession();
  var session = current.session;
  var sessionUser = current.user;

  function escapeHtml(str) {
    return String(str || "").replace(/[&<>"']/g, function (c) {
      return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c];
    });
  }
  function normalizeName(name) {
    return String(name || "").trim().replace(/\s+/g, " ");
  }
  function firstNameOf(name) {
    var parts = normalizeName(name).split(" ").filter(Boolean);
    return parts[0] || "dostum";
  }
  function initialsOf(name) {
    var parts = normalizeName(name).split(" ").filter(Boolean).slice(0, 2);
    var ini = parts.map(function (p) { return p.charAt(0); }).join("");
    return ini.toLocaleUpperCase("az") || "İ";
  }
  function displayNameOf(name) {
    var parts = normalizeName(name).split(" ").filter(Boolean);
    return parts.slice(0, 2).join(" ") || "İstifadəçi";
  }

  // ---------- User/UI ----------
  var displayName = normalizeName(sessionUser.name) || DEMO.name;
  var firstName = firstNameOf(displayName);
  var initials = initialsOf(displayName);

  var greeting = document.getElementById("panelGreeting");
  if (greeting) greeting.innerHTML = "Salam, " + escapeHtml(firstName) + " \uD83D\uDC4B";

  var sideUserName = document.getElementById("sideUserName");
  if (sideUserName) sideUserName.textContent = displayNameOf(displayName);
  var sideAvatar = document.getElementById("sideAvatar");
  if (sideAvatar) sideAvatar.textContent = initials;
  var topUserName = document.getElementById("topUserName");
  if (topUserName) topUserName.textContent = firstName;
  var topAvatar = document.getElementById("topAvatar");
  if (topAvatar) topAvatar.textContent = initials;

  // today label
  var todayLabel = document.getElementById("todayLabel");
  if (todayLabel) {
    try {
      var d = new Date();
      var fmt = new Intl.DateTimeFormat("az-Latn-AZ", { weekday: "long", day: "numeric", month: "long" });
      var txt = fmt.format(d);
      todayLabel.textContent = txt.charAt(0).toLocaleUpperCase("az") + txt.slice(1);
    } catch (e) {}
  }

  // ---------- Sidebar ----------
  var sidebar = document.getElementById("sidebar");
  var overlay = document.getElementById("overlay");
  var menuOpen = document.getElementById("menuOpen");
  var sidebarClose = document.getElementById("sidebarClose");

  function openSidebar() {
    if (sidebar) sidebar.classList.add("is-open");
    if (overlay) overlay.hidden = false;
    document.body.classList.add("menu-open");
  }
  function closeSidebar() {
    if (sidebar) sidebar.classList.remove("is-open");
    if (overlay) overlay.hidden = true;
    document.body.classList.remove("menu-open");
  }
  if (menuOpen) menuOpen.addEventListener("click", openSidebar);
  if (sidebarClose) sidebarClose.addEventListener("click", closeSidebar);
  if (overlay) overlay.addEventListener("click", function () { closeSidebar(); closeNotifications(); closeProfile(); });

  // ---------- Notifications ----------
  var bellBtn = document.getElementById("bellBtn");
  var notifPanel = document.getElementById("notificationPanel");
  var notifClose = document.getElementById("notifClose");
  var notifReadAll = document.getElementById("notifReadAll");
  var notifList = document.getElementById("notificationList");
  var notifDot = bellBtn ? bellBtn.querySelector(".icon-btn__dot") : null;

  function openNotifications() {
    if (!notifPanel) return;
    closeProfile();
    notifPanel.hidden = false;
    notifPanel.classList.add("is-open");
    if (bellBtn) bellBtn.setAttribute("aria-expanded", "true");
    closeSidebar();
    if (notifClose) notifClose.focus();
  }
  function closeNotifications() {
    if (!notifPanel) return;
    notifPanel.hidden = true;
    notifPanel.classList.remove("is-open");
    if (bellBtn) bellBtn.setAttribute("aria-expanded", "false");
  }
  function markNotificationsRead() {
    if (notifList) {
      notifList.querySelectorAll(".notification").forEach(function (n) { n.classList.add("is-read"); });
    }
    if (notifDot) notifDot.style.display = "none";
    var sub = document.querySelector(".notification-panel__sub");
    if (sub) sub.textContent = "Yeni bildiriş yoxdur";
  }
  if (bellBtn) {
    bellBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (notifPanel && !notifPanel.hidden) closeNotifications(); else openNotifications();
    });
  }
  if (notifClose) notifClose.addEventListener("click", function () { closeNotifications(); if (bellBtn) bellBtn.focus(); });
  if (notifPanel) notifPanel.addEventListener("click", function (e) { e.stopPropagation(); });
  if (notifReadAll) {
    notifReadAll.addEventListener("click", function () {
      markNotificationsRead();
      showToast("Bütün bildirişlər oxundu.");
    });
  }

  // ---------- Profil paneli ----------
  var profileBtn = document.getElementById("profileBtn");
  var profilePanel = document.getElementById("profilePanel");
  var profileClose = document.getElementById("profileClose");
  var profileForm = document.getElementById("profileForm");
  var profileName = document.getElementById("profileName");
  var profileEmail = document.getElementById("profileEmail");
  var profileGoal = document.getElementById("profileGoal");
  var profileMsg = document.getElementById("profileMsg");

  function openProfile() {
    if (!profilePanel) return;
    closeNotifications();
    if (profileName) profileName.value = (sessionUser && sessionUser.name) || displayName || "";
    if (profileEmail) profileEmail.value = (sessionUser && sessionUser.email) || "";
    if (profileGoal && sessionUser && sessionUser.goal) profileGoal.value = sessionUser.goal;
    if (profileMsg) { profileMsg.textContent = ""; profileMsg.className = "profile-form__msg"; }
    profilePanel.hidden = false;
    if (profileBtn) profileBtn.setAttribute("aria-expanded", "true");
    if (profileName) profileName.focus();
  }
  function closeProfile() {
    if (!profilePanel || profilePanel.hidden) return;
    profilePanel.hidden = true;
    if (profileBtn) profileBtn.setAttribute("aria-expanded", "false");
  }
  if (profileBtn) {
    profileBtn.addEventListener("click", function (e) {
      e.stopPropagation();
      if (profilePanel && !profilePanel.hidden) closeProfile(); else openProfile();
    });
  }
  if (profileClose) profileClose.addEventListener("click", function () { closeProfile(); if (profileBtn) profileBtn.focus(); });
  if (profilePanel) profilePanel.addEventListener("click", function (e) { e.stopPropagation(); });
  document.addEventListener("click", function (e) {
    if (profilePanel && !profilePanel.hidden && !e.target.closest(".profile-wrap")) closeProfile();
    if (notifPanel && !notifPanel.hidden && !e.target.closest(".notification-wrap")) closeNotifications();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { closeSidebar(); closeNotifications(); closeProfile(); }
  });

  function saveUserToStorage(nextUser) {
    try {
      if (localStorage.getItem("ireli_user")) localStorage.setItem("ireli_user", JSON.stringify(nextUser));
      if (sessionStorage.getItem("ireli_user")) sessionStorage.setItem("ireli_user", JSON.stringify(nextUser));
      if (!localStorage.getItem("ireli_user") && !sessionStorage.getItem("ireli_user")) {
        localStorage.setItem("ireli_user", JSON.stringify(nextUser));
      }
      ["ireli_auth"].forEach(function (key) {
        try {
          var rawL = localStorage.getItem(key);
          if (rawL) { var obj = JSON.parse(rawL); if (obj && typeof obj === "object") { obj.user = Object.assign({}, obj.user || {}, nextUser); localStorage.setItem(key, JSON.stringify(obj)); } }
        } catch (e) {}
        try {
          var rawS = sessionStorage.getItem(key);
          if (rawS) { var obj2 = JSON.parse(rawS); if (obj2 && typeof obj2 === "object") { obj2.user = Object.assign({}, obj2.user || {}, nextUser); sessionStorage.setItem(key, JSON.stringify(obj2)); } }
        } catch (e) {}
      });
    } catch (e) {}
  }
  function applyUserToUI(user) {
    var parts = String(user.name || "").trim().split(/\s+/).filter(Boolean);
    var first = parts[0] || "dostum";
    var display = parts.slice(0, 2).join(" ") || user.name || "İstifadəçi";
    var ini = parts.slice(0, 2).map(function (p) { return p.charAt(0); }).join("").toLocaleUpperCase("az") || "İ";
    var g = document.getElementById("panelGreeting");
    if (g) g.innerHTML = "Salam, " + escapeHtml(first) + " \uD83D\uDC4B";
    var sn = document.getElementById("sideUserName"); if (sn) sn.textContent = display;
    var sa = document.getElementById("sideAvatar"); if (sa) sa.textContent = ini;
    var tn = document.getElementById("topUserName"); if (tn) tn.textContent = first;
    var ta = document.getElementById("topAvatar"); if (ta) ta.textContent = ini;
  }

  if (profileForm) {
    profileForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = profileName ? profileName.value.trim() : "";
      var email = profileEmail ? profileEmail.value.trim() : "";
      var goal = profileGoal ? profileGoal.value : "";
      if (name.length < 3) { if (profileMsg) { profileMsg.textContent = "Ad soyad ən azı 3 simvol olmalıdır."; profileMsg.className = "profile-form__msg is-error"; } return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { if (profileMsg) { profileMsg.textContent = "Düzgün e-poçt daxil edin."; profileMsg.className = "profile-form__msg is-error"; } return; }
      sessionUser.name = name; sessionUser.email = email; sessionUser.goal = goal;
      saveUserToStorage(sessionUser);
      applyUserToUI(sessionUser);
      if (profileMsg) { profileMsg.textContent = "Profil yadda saxlandı."; profileMsg.className = "profile-form__msg"; }
      showToast("Profil yeniləndi.");
    });
  }

  // ---------- Toast ----------
  var toast = document.getElementById("toast");
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.classList.remove("is-show"); }, 2400);
  }

  // ---------- Courses sync ----------
  var store = window.IRELI_COURSES || window.IreliCourses;
  function syncCourses() {
    if (!store) return;
    var total = 0, count = 0, completedLessons = 0, totalLessons = 0;
    var courses = store.getCourses();
    courses.forEach(function (course) {
      var pct = store.getCoursePercent(course);
      total += pct; count += 1;
      var prog = store.getCourseProgress(course.id);
      completedLessons += (prog.completed || []).length;
      totalLessons += course.lessons.length;
      var card = document.querySelector('[data-course-id="' + course.id + '"]');
      if (!card) return;
      var pctEl = card.querySelector('[data-course-pct]');
      if (pctEl) pctEl.textContent = pct + '%';
      var bar = card.querySelector('[data-course-bar]');
      if (bar) bar.style.setProperty('--w', pct + '%');
      var btn = card.querySelector('[data-course-btn]');
      if (btn) {
        if (pct >= 100) { btn.textContent = 'Yenidən bax'; btn.className = 'course__btn course__btn--done'; }
        else if (pct > 0) { btn.textContent = 'Davam et'; btn.className = 'course__btn course__btn--active'; }
        else { btn.textContent = 'Başla'; btn.className = 'course__btn'; }
      }
    });
    var avg = count ? Math.round(total / count) : 0;
    var overall = document.getElementById('overallScore');
    if (overall) overall.textContent = avg + '%';
    var done = document.getElementById('completedCourses');
    if (done) done.textContent = String(completedLessons);
    // progress pill in roadmap text if exists
    var overallLabel = document.getElementById('overallLabel');
    if (overallLabel) overallLabel.textContent = avg + '%';
  }

  // course buttons
  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-course-link]');
    if (!btn) return;
    var id = btn.getAttribute('data-course-link');
    if (id) window.location.href = 'kurs.html?kurs=' + encodeURIComponent(id);
  });

  // reset
  var resetCoursesBtn = document.getElementById('resetCoursesBtn');
  if (resetCoursesBtn) {
    resetCoursesBtn.addEventListener('click', function () {
      try {
        var email = (sessionUser && sessionUser.email ? String(sessionUser.email).toLowerCase() : 'guest');
        localStorage.removeItem('ireli_course_progress:' + email);
        localStorage.removeItem('ireli_course_progress'); // kohne umumi acar
      } catch (e) {}
      syncCourses();
      showToast('Kurs tapşırıqları və irəliləyiş sıfırlandı.');
    });
  }

  // ---------- Nav / scrollspy ----------
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.side-nav a[href^="#"]'));
  function setActiveNav(id) {
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  }
  function scrollToSection(id) {
    var el = document.getElementById(id);
    if (!el) return;
    var topbar = document.querySelector('.topbar');
    var offset = (topbar ? topbar.offsetHeight : 0) + 16;
    var top = el.getBoundingClientRect().top + window.pageYOffset - offset;
    window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }
  navLinks.forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = (a.getAttribute('href') || '').slice(1);
      var target = id ? document.getElementById(id) : null;
      if (!target) return;
      e.preventDefault();
      closeSidebar();
      setActiveNav(id);
      scrollToSection(id);
      try { history.replaceState(null, '', '#' + id); } catch (err) {}
    });
  });

  var sections = navLinks.map(function (a) { return document.getElementById((a.getAttribute('href') || '').slice(1)); }).filter(Boolean);
  function updateSpy() {
    if (!sections.length) return;
    var marker = window.scrollY + (window.innerHeight * 0.28);
    var current = sections[0].id;
    sections.forEach(function (sec) { if (sec.offsetTop <= marker) current = sec.id; });
    setActiveNav(current);
  }
  window.addEventListener('scroll', updateSpy, { passive: true });
  window.addEventListener('resize', updateSpy);

  // ---------- Search filter ----------
  var search = document.getElementById('panelSearch');
  function applyFilter() {
    var q = (search ? search.value : '').trim().toLocaleLowerCase('az');
    var items = document.querySelectorAll('[data-search]');
    var any = false;
    items.forEach(function (el) {
      var hay = (el.getAttribute('data-search') || '').toLocaleLowerCase('az');
      var show = !q || hay.indexOf(q) !== -1;
      el.style.display = show ? '' : 'none';
      if (show) any = true;
    });
    var empty = document.getElementById('searchEmpty');
    if (empty) empty.hidden = any || !q;
  }
  if (search) search.addEventListener('input', applyFilter);

  // ---------- Small UI actions ----------
  var refreshSkills = document.getElementById('refreshSkills');
  if (refreshSkills) refreshSkills.addEventListener('click', function () {
    var fills = document.querySelectorAll('.skill__fill');
    fills.forEach(function (f) {
      var w = parseInt(f.style.getPropertyValue('--w'), 10) || 0;
      var n = Math.min(100, w + 3);
      f.style.setProperty('--w', n + '%');
      var row = f.closest('.skill');
      var val = row ? row.querySelector('.skill__value') : null;
      if (val) val.textContent = n + '%';
    });
    var o = document.getElementById('overallScore');
    if (o) { var v = Math.min(99, (parseInt(o.textContent,10)||78) + 1); o.textContent = v + '%'; }
    showToast('Bacarıq göstəriciləri yeniləndi.');
  });

  var aiTipsBtn = document.getElementById('aiTipsBtn');
  var aiTips = [
    'SQL üzrə növbəti dərsi tamamla — uyğunluğun 2% arta bilər.',
    'Portfolio bölməsinə 1 layihə əlavə et: görünürlüyün yüksəlir.',
    '“Data vizuallaşdırma” kursunda son dərsi bitirsən, sertifikat yaxınlaşar.'
  ];
  var aiTipIndex = 0;
  if (aiTipsBtn) aiTipsBtn.addEventListener('click', function () {
    var box = document.getElementById('aiTipText');
    aiTipIndex = (aiTipIndex + 1) % aiTips.length;
    if (box) box.textContent = aiTips[aiTipIndex];
    showToast('Yeni tövsiyə hazırdır.');
  });

  var roadmapBtn = document.getElementById('roadmapBtn');
  if (roadmapBtn) roadmapBtn.addEventListener('click', function () {
    syncCourses();
    showToast('Plan yeniləndi.');
    scrollToSection('yol-xeritesi');
  });

  // ---------- Logout ----------
  var logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) logoutBtn.addEventListener('click', function () {
    try {
      localStorage.removeItem('ireli_auth');
      sessionStorage.removeItem('ireli_auth');
      // keep irel_user minimal? better clear
      localStorage.removeItem('ireli_user');
      sessionStorage.removeItem('ireli_user');
    } catch (e) {}
    window.location.href = 'giris.html?cikis=1';
  });

  // ---------- Init ----------
  syncCourses();
  // handle hash on load
  var initial = (location.hash || '#icmal').slice(1);
  if (initial && document.getElementById(initial)) {
    setActiveNav(initial);
    setTimeout(function () { scrollToSection(initial); }, 60);
  } else {
    updateSpy();
  }
  window.addEventListener('focus', syncCourses);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) syncCourses(); });
})();
