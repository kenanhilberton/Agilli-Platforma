/* İrəli — kurs səhifəsi */
(function () {
  "use strict";

  var auth = window.IreliAuth;
  var store = window.IRELI_COURSES || window.IreliCourses;
  if (!store) return;

  var user = auth && typeof auth.getUser === "function" ? auth.getUser() : null;
  if (!user) {
    var demo = (auth && auth.demo) || { name: "Kənan Alışov", email: "demo@ireli.az" };
    user = { name: demo.name, email: demo.email, goal: "Data analitik" };
    try {
      window.localStorage.setItem("ireli_user", JSON.stringify(user));
      window.localStorage.setItem("ireli_auth", JSON.stringify({ user: user, remember: true, at: Date.now(), demo: true }));
    } catch (e) {}
  }

  var nameParts = String(user.name || "").trim().split(/\s+/).filter(Boolean);
  var initials = nameParts.slice(0, 2).map(function (part) { return part.charAt(0); }).join("").toLocaleUpperCase("az") || "İ";

  var userName = document.getElementById("courseUserName");
  var avatar = document.getElementById("courseAvatar");
  if (userName) userName.textContent = nameParts.slice(0, 2).join(" ") || user.name || "İstifadəçi";
  if (avatar) avatar.textContent = initials;

  var params = new URLSearchParams(window.location.search);
  var courseId = params.get("kurs") || "sql";
  var course = store.getCourse(courseId);

  var layout = document.getElementById("courseLayout");
  var empty = document.getElementById("courseEmpty");
  if (!course) {
    if (empty) empty.hidden = false;
    return;
  }
  if (layout) layout.hidden = false;

  document.title = course.title + " — İrəli";

  var category = document.getElementById("courseCategory");
  var title = document.getElementById("courseTitle");
  var desc = document.getElementById("courseDesc");
  var duration = document.getElementById("courseDuration");
  var totalCount = document.getElementById("courseTotalCount");
  var doneCount = document.getElementById("courseDoneCount");
  var percentEl = document.getElementById("coursePercent");
  var bar = document.getElementById("courseBar");
  var lessonList = document.getElementById("lessonList");
  var lessonType = document.getElementById("lessonType");
  var lessonIndex = document.getElementById("lessonIndex");
  var lessonTitle = document.getElementById("lessonTitle");
  var lessonMeta = document.getElementById("lessonMeta");
  var lessonStatus = document.getElementById("lessonStatus");
  var lessonIntro = document.getElementById("lessonIntro");
  var lessonPoints = document.getElementById("lessonPoints");
  var lessonTask = document.getElementById("lessonTask");
  var lessonCodeWrap = document.getElementById("lessonCodeWrap");
  var lessonCode = document.getElementById("lessonCode");
  var copyCodeBtn = document.getElementById("copyCodeBtn");
  var lessonVideoWrap = document.getElementById("lessonVideoWrap");
  var lessonVideo = document.getElementById("lessonVideo");
  var prevBtn = document.getElementById("prevLessonBtn");
  var nextBtn = document.getElementById("nextLessonBtn");
  var completeBtn = document.getElementById("completeLessonBtn");
  var practiceAnswer = document.getElementById("practiceAnswer");
  var practiceCounter = document.getElementById("practiceCounter");
  var practiceFeedback = document.getElementById("practiceFeedback");
  var checkPracticeBtn = document.getElementById("checkPracticeBtn");
  var clearPracticeBtn = document.getElementById("clearPracticeBtn");
  var toast = document.getElementById("toast");

  var REQUIRED_PRACTICE = 1;

  var activeLesson = 0;
  var progress = store.getCourseProgress(course.id);
  if (typeof progress.lastLesson === "number" && progress.lastLesson >= 0 && progress.lastLesson < course.lessons.length) {
    activeLesson = progress.lastLesson;
  }

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(function () {
      toast.classList.remove("is-show");
    }, 2200);
  }

  function escapeText(value) {
    return String(value || "");
  }

  function getPercent() {
    return store.getCoursePercent(course);
  }

  function isDone(index) {
    return store.isLessonDone(course.id, index);
  }

  function renderProgress() {
    var pct = getPercent();
    var progressNow = store.getCourseProgress(course.id);
    var done = 0;
    var seen = {};
    for (var i = 0; i < progressNow.completed.length; i++) {
      var idx = progressNow.completed[i];
      if (idx >= 0 && idx < course.lessons.length && !seen[idx]) {
        seen[idx] = true;
        done++;
      }
    }
    if (percentEl) percentEl.textContent = pct + "%";
    if (bar) bar.style.width = pct + "%";
    if (doneCount) doneCount.textContent = String(done);
    if (totalCount) totalCount.textContent = String(course.lessons.length);
  }

  function renderLessonList() {
    if (!lessonList) return;
    lessonList.innerHTML = "";
    for (var i = 0; i < course.lessons.length; i++) {
      (function (index) {
        var lesson = course.lessons[index];
        var li = document.createElement("li");
        li.className = "lesson-list__item";

        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "lesson-list__btn";
        if (index === activeLesson) btn.className += " is-active";
        if (isDone(index)) btn.className += " is-done";
        btn.setAttribute("data-lesson-index", String(index));

        var num = document.createElement("span");
        num.className = "lesson-list__num";
        num.textContent = isDone(index) ? "✓" : String(index + 1);

        var body = document.createElement("span");
        body.className = "lesson-list__body";

        var name = document.createElement("span");
        name.className = "lesson-list__title";
        name.textContent = lesson.title;

        var meta = document.createElement("span");
        meta.className = "lesson-list__meta";
        meta.textContent = lesson.type + " · " + lesson.duration;

        body.appendChild(name);
        body.appendChild(meta);

        var check = document.createElement("span");
        check.className = "lesson-list__check";
        check.textContent = index === activeLesson ? "●" : "";

        btn.appendChild(num);
        btn.appendChild(body);
        btn.appendChild(check);

        btn.addEventListener("click", function () {
          activeLesson = index;
          store.setLastLesson(course.id, activeLesson);
          render();
        });

        li.appendChild(btn);
        lessonList.appendChild(li);
      })(i);
    }
  }

  function renderLesson() {
    var lesson = course.lessons[activeLesson];
    if (!lesson) return;

    if (lessonType) lessonType.textContent = lesson.type;
    if (lessonIndex) lessonIndex.textContent = "Dərs " + (activeLesson + 1) + " / " + course.lessons.length;
    if (lessonTitle) lessonTitle.textContent = lesson.title;
    if (lessonMeta) lessonMeta.textContent = course.title + " · " + lesson.duration + " · " + course.level;
    if (lessonIntro) lessonIntro.textContent = lesson.intro;
    if (lessonTask) lessonTask.textContent = lesson.task;

    if (lessonPoints) {
      lessonPoints.innerHTML = "";
      for (var i = 0; i < lesson.points.length; i++) {
        var li = document.createElement("li");
        li.textContent = lesson.points[i];
        lessonPoints.appendChild(li);
      }
    }

    if (lessonCodeWrap && lessonCode) {
      if (lesson.code) {
        lessonCodeWrap.hidden = false;
        lessonCode.textContent = lesson.code;
      } else {
        lessonCodeWrap.hidden = true;
        lessonCode.textContent = "";
      }
    }

    if (lessonVideoWrap && lessonVideo) {
      if (lesson.video) {
        lessonVideoWrap.hidden = false;
        if (lessonVideo.getAttribute("src") !== lesson.video) lessonVideo.setAttribute("src", lesson.video);
      } else {
        lessonVideoWrap.hidden = true;
        lessonVideo.setAttribute("src", "");
      }
    }

    var done = isDone(activeLesson);
    var requiresPractice = Boolean(lesson.code); // nümunə olan dərslərdə praktik tələb olunur
    var attempts = store.getPracticeAttempts(course.id, activeLesson);
    var practiceReady = !requiresPractice || attempts >= REQUIRED_PRACTICE;
    var practiceCard = document.getElementById("practiceCard");

    if (practiceCard) practiceCard.hidden = !requiresPractice;

    if (lessonStatus) {
      lessonStatus.textContent = done ? "Tamamlandı" : (practiceReady ? "Tamamlanmağa hazır" : "Praktika lazımdır");
      lessonStatus.className = "lesson-view__badge" + (done || practiceReady ? " is-done" : "");
    }
    if (practiceCounter) {
      practiceCounter.textContent = Math.min(attempts, REQUIRED_PRACTICE) + " / " + REQUIRED_PRACTICE;
      practiceCounter.classList.toggle("is-ready", practiceReady);
    }
    if (practiceFeedback) {
      practiceFeedback.textContent = done
        ? "Bu dərs artıq tamamlanıb."
        : (requiresPractice && practiceReady ? "Praktika tamamlandı. İndi dərsi tamamlaya bilərsən." : "");
      practiceFeedback.className = "practice-feedback" + (practiceReady && !done && requiresPractice ? " is-ok" : "");
    }
    if (practiceAnswer) {
      practiceAnswer.value = "";
      practiceAnswer.disabled = done || !requiresPractice;
    }
    if (checkPracticeBtn) checkPracticeBtn.disabled = done || !requiresPractice;
    if (clearPracticeBtn) clearPracticeBtn.disabled = done || !requiresPractice;
    if (completeBtn) {
      completeBtn.textContent = done ? "Tamamlanıb ✓" : "Dərsi tamamla";
      completeBtn.disabled = done || (requiresPractice && !practiceReady);
    }
    var note = document.getElementById("courseNote");
    if (note) {
      if (done) note.textContent = "Bu dərs tamamlanıb. Növbəti dərsə keçə bilərsən.";
      else if (requiresPractice) note.textContent = "Nümunəyə bax, praktik cavabı yaz və yoxlatdıqdan sonra dərsi tamamla.";
      else if (lesson.video) note.textContent = "Videonu izlədikdən sonra dərsi tamamlaya bilərsən.";
      else note.textContent = "Dərsi oxuduqdan sonra tamamlayıb növbəti dərsə keçə bilərsən.";
    }
    if (prevBtn) prevBtn.disabled = activeLesson === 0;
    if (nextBtn) nextBtn.disabled = activeLesson === course.lessons.length - 1;
  }

  function render() {
    renderProgress();
    renderLessonList();
    renderLesson();
  }

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      if (activeLesson > 0) {
        activeLesson -= 1;
        store.setLastLesson(course.id, activeLesson);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      if (activeLesson < course.lessons.length - 1) {
        activeLesson += 1;
        store.setLastLesson(course.id, activeLesson);
        render();
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    });
  }

  if (checkPracticeBtn) {
    checkPracticeBtn.addEventListener("click", function () {
      if (isDone(activeLesson)) return;
      var answer = practiceAnswer ? practiceAnswer.value.trim() : "";
      var result = store.checkPractice(course.id, activeLesson, answer);
      if (!result.ok) {
        if (practiceFeedback) {
          practiceFeedback.textContent = "Cavab qəbul edilmədi. " + (result.hint || "Bir az daha ətraflı yaz.");
          practiceFeedback.className = "practice-feedback is-error";
        }
        return;
      }

      var attempts = store.addPracticeAttempt(course.id, activeLesson);
      var ready = attempts >= REQUIRED_PRACTICE;
      if (practiceFeedback) {
        practiceFeedback.textContent = ready
          ? "Əla! " + REQUIRED_PRACTICE + " düzgün yoxlama tamamlandı. Dərsi tamamlaya bilərsən."
          : "Düzgün cavab! Bir dəfə də yoxla (" + attempts + " / " + REQUIRED_PRACTICE + ").";
        practiceFeedback.className = "practice-feedback is-ok";
      }
      if (practiceCounter) {
        practiceCounter.textContent = Math.min(attempts, REQUIRED_PRACTICE) + " / " + REQUIRED_PRACTICE;
        practiceCounter.classList.toggle("is-ready", ready);
      }
      if (practiceAnswer) practiceAnswer.value = "";
      if (completeBtn) completeBtn.disabled = !ready;
      if (lessonStatus && ready) {
        lessonStatus.textContent = "Tamamlanmağa hazır";
        lessonStatus.className = "lesson-view__badge is-done";
      }
      showToast(ready ? "Praktika tamamlandı." : "Yoxlama qəbul edildi: " + attempts + " / " + REQUIRED_PRACTICE);
    });
  }

  if (clearPracticeBtn) {
    clearPracticeBtn.addEventListener("click", function () {
      if (practiceAnswer) practiceAnswer.value = "";
      if (practiceFeedback) {
        practiceFeedback.textContent = "";
        practiceFeedback.className = "practice-feedback";
      }
      if (practiceAnswer) practiceAnswer.focus();
    });
  }

  if (completeBtn) {
    completeBtn.addEventListener("click", function () {
      var lesson = course.lessons[activeLesson];
      if (isDone(activeLesson)) return;
      var requiresPractice = Boolean(lesson && lesson.code);
      if (requiresPractice && store.getPracticeAttempts(course.id, activeLesson) < REQUIRED_PRACTICE) {
        showToast("Əvvəlcə praktiki tapşırığı düzgün yerinə yetir.");
        return;
      }
      store.markLessonDone(course.id, activeLesson, course.lessons.length);
      var pct = getPercent();
      render();
      if (pct >= 100) {
        showToast("Təbriklər! Kursu tamamladın.");
      } else {
        showToast("Dərs tamamlandı. İrəliləyiş: " + pct + "%");
        if (activeLesson < course.lessons.length - 1) {
          var nextIndex = activeLesson + 1;
          setTimeout(function () {
            activeLesson = nextIndex;
            store.setLastLesson(course.id, activeLesson);
            render();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }, 500);
        }
      }
    });
  }

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener("click", function () {
      var text = lessonCode ? lessonCode.textContent : "";
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          showToast("Kod kopyalandı.");
        }).catch(function () {
          showToast("Kodu əl ilə seçib kopyalaya bilərsən.");
        });
      } else {
        showToast("Kodu əl ilə seçib kopyalaya bilərsən.");
      }
    });
  }

  if (category) category.textContent = course.category;
  if (title) title.textContent = course.title;
  if (desc) desc.textContent = course.description;
  if (duration) duration.textContent = course.duration + " · " + course.level;

  render();
})();
