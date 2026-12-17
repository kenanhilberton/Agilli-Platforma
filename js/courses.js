/* İrəli — kurs məlumatları və irəliləyiş yaddaşı (demo) */
(function () {
  "use strict";

  var STORAGE_KEY_BASE = "ireli_course_progress";

  function getStorageKey() {
    try {
      var raw = localStorage.getItem("ireli_user") || sessionStorage.getItem("ireli_user");
      if (raw) {
        var user = JSON.parse(raw);
        if (user && user.email) return STORAGE_KEY_BASE + ":" + String(user.email).toLowerCase();
      }
    } catch (e) {}
    return STORAGE_KEY_BASE + ":guest";
  }

  var COURSES = [
    {
      id: "sql",
      title: "SQL və məlumat bazaları",
      category: "Data",
      icon: "monitor",
      color: "blue",
      duration: "3 saat",
      level: "Başlanğıc",
      description: "Məlumat bazasından düzgün sual soruşmağı, SELECT sorğularını yazmağı və real iş tapşırıqları üçün nəticələri çıxarmağı öyrən.",
      lessons: [
        {
          title: "Məlumat bazası nədir?",
          duration: "12 dəq",
          type: "Video dərs",
          video: "https://www.youtube.com/embed/zsjvFFKOm3c",
          intro: "Məlumat bazası məlumatları nizamlı saxlamaq və lazım olanda tez tapmaq üçün istifadə olunur. Analitik gündəlik işində cədvəllərdən düzgün məlumat çıxarmaq əsas bacarıqdır.",
          points: [
            "Cədvəl, sətir və sütun anlayışları",
            "Relasional baza nə üçün istifadə olunur",
            "Real nümunə: müştəri və sifariş cədvəlləri"
          ],
          task: "Bir mağaza üçün hansı cədvəllərin lazım olacağını yaz: müştərilər, məhsullar, sifarişlər."
        },
        {
          title: "SELECT və FROM",
          duration: "18 dəq",
          type: "Praktika",
          intro: "SQL-də ən çox istifadə olunan sorğu SELECT-dir. O, hansı sütunları görmək istədiyini, FROM isə hansı cədvəldən götürdüyünü göstərir.",
          points: [
            "SELECT sütun_adı FROM cədvəl",
            "Bütün sütunlar üçün * istifadəsi",
            "Nəticəni oxunaqlı saxlamaq üçün sütun seçimi"
          ],
          task: "Müştərilər cədvəlindən yalnız ad və şəhər sütunlarını seçən sorğu yaz.",
          code: "SELECT ad, seher\nFROM musteriler;"
        },
        {
          title: "WHERE ilə filtr",
          duration: "20 dəq",
          type: "Praktika",
          intro: "WHERE şərti nəticəni daraldır. Məsələn, yalnız Bakı müştərilərini və ya müəyyən məbləğdən böyük sifarişləri görmək üçün istifadə edilir.",
          points: [
            "WHERE ilə müqayisə: =, >, <, >=",
            "Mətn və rəqəm şərtləri",
            "AND / OR ilə bir neçə şərt"
          ],
          task: "Məbləği 100-dən böyük olan sifarişləri seç.",
          code: "SELECT *\nFROM sifarisler\nWHERE mebleg > 100;"
        },
        {
          title: "ORDER BY və LIMIT",
          duration: "15 dəq",
          type: "Praktika",
          intro: "Nəticələri sıralamaq və yalnız ilk sətirləri görmək analitik hesabatlarda çox faydalıdır.",
          points: [
            "ORDER BY ASC/DESC",
            "Ən böyük və ya ən son nəticələri tapmaq",
            "LIMIT ilə nəticəni qısaltmaq"
          ],
          task: "Ən yüksək məbləğli 5 sifarişi göstər.",
          code: "SELECT *\nFROM sifarisler\nORDER BY mebleg DESC\nLIMIT 5;"
        },
        {
          title: "COUNT, SUM, AVG",
          duration: "22 dəq",
          type: "Video dərs",
          intro: "Aqreqasiya funksiyaları məlumatı yekun rəqəmlərə çevirir: neçə sifariş var, ümumi məbləğ nədir, orta göstərici nə qədərdir.",
          points: [
            "COUNT(*) ilə saymaq",
            "SUM() ilə cəmləmək",
            "AVG() ilə orta dəyər tapmaq"
          ],
          task: "Sifarişlərin ümumi məbləğini hesablayan sorğu yaz.",
          code: "SELECT SUM(mebleg) AS umumi_mebleg\nFROM sifarisler;"
        },
        {
          title: "GROUP BY",
          duration: "25 dəq",
          type: "Praktika",
          intro: "GROUP BY məlumatı kateqoriyalar üzrə qruplaşdırır. Məsələn, hər şəhər üzrə sifariş sayı və ya hər məhsul üzrə gəlir.",
          points: [
            "Qrup üzrə hesablama",
            "GROUP BY + COUNT/SUM birlikdə",
            "Hesabat düşüncəsi: kateqoriya, metrika"
          ],
          task: "Hər şəhər üzrə müştəri sayını çıxar.",
          code: "SELECT seher, COUNT(*) AS musteri_sayi\nFROM musteriler\nGROUP BY seher;"
        },
        {
          title: "JOIN-ə giriş",
          duration: "28 dəq",
          type: "Video dərs",
          intro: "Real layihələrdə məlumat bir neçə cədvəldə olur. JOIN bu cədvəlləri əlaqəli sütun üzrə birləşdirir.",
          points: [
            "INNER JOIN nə edir",
            "Açar sütun (id) ilə əlaqələndirmə",
            "Müştəri + sifariş nümunəsi"
          ],
          task: "Müştəri adı ilə onun sifariş məbləğini bir sorğuda göstər.",
          code: "SELECT m.ad, s.mebleg\nFROM musteriler m\nINNER JOIN sifarisler s\n  ON m.id = s.musteri_id;"
        },
        {
          title: "Mini layihə: satış hesabatı",
          duration: "30 dəq",
          type: "Layihə",
          intro: "Bu dərsdə öyrəndiklərini birləşdirərək kiçik satış hesabatı hazırlayırsan. Məqsəd sorğunu yazmaq və nəticəni şərh etməkdir.",
          points: [
            "Şəhər üzrə ümumi satış",
            "Nəticəni böyükdən kiçiyə sıralamaq",
            "Ən güclü 3 şəhəri göstərmək"
          ],
          task: "Şəhərlər üzrə ümumi satış məbləğini hesabla və ilk 3 nəticəni göstər.",
          code: "SELECT m.seher, SUM(s.mebleg) AS umumi\nFROM musteriler m\nJOIN sifarisler s ON m.id = s.musteri_id\nGROUP BY m.seher\nORDER BY umumi DESC\nLIMIT 3;"
        }
      ]
    },
    {
      id: "viz",
      title: "Data vizuallaşdırma",
      category: "Analitika",
      icon: "chart",
      color: "teal",
      duration: "2.5 saat",
      level: "Başlanğıc",
      description: "Rəqəmləri anlaşılan vizuallara çevirməyi, düzgün qrafik seçməyi və hesabatı inandırıcı təqdim etməyi öyrən.",
      lessons: [
        {
          title: "Vizuallaşdırma nə üçün lazımdır?",
          duration: "10 dəq",
          type: "Video dərs",
          intro: "Yaxşı qrafik məlumatdakı mənanı tez göstərir. Pis qrafik isə qərarı çətinləşdirir. Məqsəd gözəllik deyil, aydınlıqdır.",
          points: [
            "Rəqəmdən hekayəyə keçid",
            "Hədəf auditoriyanı düşünmək",
            "Bir qrafik = bir mesaj"
          ],
          task: "Son gördüyün hesabatdan bir qrafik seç və onun hansı sualı cavabladığını yaz."
        },
        {
          title: "Düzgün qrafik seçimi",
          duration: "18 dəq",
          type: "Praktika",
          intro: "Hər sual üçün uyğun qrafik tipi var. Səhv seçim düzgün məlumatı belə anlaşılmaz edə bilər.",
          points: [
            "Müqayisə üçün sütun qrafiki",
            "Trend üçün xətt qrafiki",
            "Pay bölgüsü üçün diqqətli pie/bar seçimi"
          ],
          task: "Aylıq satış trendi üçün hansı qrafiki seçərdin və niyə?"
        },
        {
          title: "Oxlar, etiketlər və rəng",
          duration: "20 dəq",
          type: "Praktika",
          intro: "Qrafikin oxları, başlığı və rəngləri oxucuya nəyi görməli olduğunu izah edir.",
          points: [
            "Aydın başlıq və ox adları",
            "Rəngi mənalı istifadə etmək",
            "Artıq dekorasiyadan qaçmaq"
          ],
          task: "Qarışıq bir qrafik üçün 3 düzəliş təklif et."
        },
        {
          title: "Dashboard düşüncəsi",
          duration: "25 dəq",
          type: "Video dərs",
          intro: "Dashboard bir neçə göstəricini bir ekranda birləşdirir. Əsas metrikalar yuxarıda, detal isə aşağıda olmalıdır.",
          points: [
            "KPI kartları",
            "Filtrlər və dövr seçimi",
            "İstifadəçi axını: ümumi baxış → detal"
          ],
          task: "Satış dashboard-u üçün 4 KPI seç."
        },
        {
          title: "Hekayə danışmaq",
          duration: "20 dəq",
          type: "Soft skill",
          intro: "Data təqdimatında yalnız qrafiki göstərmək kifayət deyil. Nə baş verib, niyə baş verib və nə etməli suallarına cavab ver.",
          points: [
            "Kontekst → insight → tövsiyə",
            "Rəqəmi sadə cümlə ilə izah etmək",
            "Qərar verən üçün aydın nəticə"
          ],
          task: "“Satış 12% düşdü” göstəricisini 2 cümləlik insight-ə çevir."
        },
        {
          title: "Mini layihə: satış dashboard-u",
          duration: "35 dəq",
          type: "Layihə",
          intro: "Öyrəndiklərinlə sadə dashboard planı qur. Hansı qrafik harada olacaq və hansı qərarı dəstəkləyəcək?",
          points: [
            "3 qrafik + 4 KPI seçimi",
            "Rəng və başlıq qaydaları",
            "Nəticəni 1 slaydla təqdim etmək"
          ],
          task: "Aylıq satış, məhsul kateqoriyası və şəhər üzrə performansı göstərən dashboard eskizi təsvir et."
        }
      ]
    },
    {
      id: "soft",
      title: "Ünsiyyət və təqdimat",
      category: "Soft skills",
      icon: "users",
      color: "violet",
      duration: "2 saat",
      level: "Başlanğıc",
      description: "İdeyanı aydın çatdırmağı, komanda ilə işləməyi və təqdimatda özünü inamlı göstərməyi öyrən.",
      lessons: [
        {
          title: "Aydın ünsiyyət",
          duration: "15 dəq",
          type: "Video dərs",
          intro: "Peşəkar ünsiyyətdə əsas məqsəd qarşı tərəfin mesajı düzgün anlamasıdır. Qısa, aydın və konkret danışmaq vacibdir.",
          points: [
            "Mesajı 1 məqsədlə qurmaq",
            "Qısa cümlələr və konkret nümunə",
            "Dinləmək və sual vermək"
          ],
          task: "Günün nəticəsini 3 cümləlik status mesajı kimi yaz."
        },
        {
          title: "Komandada əməkdaşlıq",
          duration: "20 dəq",
          type: "Praktika",
          intro: "Komanda işi rolları bölüşmək, məsuliyyəti daşımaq və vaxtında məlumat vermək deməkdir.",
          points: [
            "Rolu və gözləntini aydınlaşdırmaq",
            "Geri bildiriş vermək",
            "Problem çıxanda erkən xəbərdar etmək"
          ],
          task: "Gecikən tapşırıq üçün komanda yoldaşına düzgün mesaj yaz."
        },
        {
          title: "Təqdimat strukturu",
          duration: "25 dəq",
          type: "Praktika",
          intro: "Yaxşı təqdimatın başlanğıcı, əsas mesajı və yekunu olur. Dinləyici nəyi bilməlidir sualı əsas olmalıdır.",
          points: [
            "Açılış: problem və məqsəd",
            "Əsas hissə: 3 əsas nöqtə",
            "Yekun: nəticə və növbəti addım"
          ],
          task: "Layihəni təqdim etmək üçün 3 slaydlıq struktur qur."
        },
        {
          title: "Slayd və vizual qaydalar",
          duration: "20 dəq",
          type: "Video dərs",
          intro: "Slayd sənə kömək etməlidir, sənin yerinə danışmamalıdır. Az mətn, aydın başlıq və güclü vizual daha təsirlidir.",
          points: [
            "Bir slaydda bir fikir",
            "Oxunaqlı şrift və kontrast",
            "Qrafiklə mesajı gücləndirmək"
          ],
          task: "Həddən artıq mətnli slaydı necə sadələşdirərdin?"
        },
        {
          title: "Mini təqdimat",
          duration: "30 dəq",
          type: "Layihə",
          intro: "Son tapşırıqda qısa təqdimat planı hazırlayırsan. Bu, müsahibə və ya komanda görüşü üçün faydalı məşqdir.",
          points: [
            "1 dəqiqəlik giriş",
            "3 əsas arqument",
            "Aydın yekun və çağırış"
          ],
          task: "“Niyə data analitik olmaq istəyirəm?” mövzusunda 1 dəqiqəlik çıxış planı yaz."
        }
      ]
    }
  ];


  var PRACTICE = {
    sql: [
      { keywords: ['cədvəl', 'sətir', 'sütun', 'məlumat'], hint: 'Cədvəl, sətir və sütun anlayışlarını yaz.' },
      { keywords: ['select', 'from'], hint: 'SELECT və FROM açar sözlərini istifadə et.' },
      { keywords: ['where', '>', 'şərt', '100'], hint: 'WHERE şərtini yaz (məs: WHERE mebleg > 100).' },
      { keywords: ['order', 'desc', 'limit'], hint: 'ORDER BY, DESC və LIMIT istifadə et.' },
      { keywords: ['count', 'sum', 'avg', 'umumi'], hint: 'COUNT, SUM və ya AVG funksiyalarından yaz.' },
      { keywords: ['group', 'by', 'şəhər'], hint: 'GROUP BY ilə qruplaşdırmağı göstər.' },
      { keywords: ['join', 'on'], hint: 'JOIN və ON ilə cədvəlləri birləşdir.' },
      { keywords: ['group', 'order', 'limit', 'sum'], hint: 'GROUP BY, ORDER BY və LIMIT istifadə et.' }
    ],
    viz: [
      { keywords: ['qrafik', 'aydın', 'mesaj', 'sual'], hint: 'Qrafikin hansı sualı cavabladığını və mesajını yaz.' },
      { keywords: ['sütun', 'xətt', 'trend', 'müqayisə'], hint: 'Müqayisə üçün sütun, trend üçün xətt qrafiki yaz.' },
      { keywords: ['başlıq', 'ox', 'rəng'], hint: 'Başlıq, ox adları və rəng düzəlişlərini yaz.' },
      { keywords: ['kpi', 'filtr', 'detal', 'dashboard'], hint: 'KPI, filtr və detal səviyyələrini yaz.' },
      { keywords: ['kontekst', 'insight', 'tövsiyə', 'nəticə'], hint: 'Kontekst, insight və tövsiyə yaz.' },
      { keywords: ['qrafik', 'kpi', 'satış', 'dashboard'], hint: 'Dashboard üçün KPI və qrafik seçimini yaz.' }
    ],
    soft: [
      { keywords: ['qısa', 'aydın', 'konkret', 'status'], hint: 'Qısa, aydın və konkret mesaj yaz.' },
      { keywords: ['rol', 'vaxt', 'məlumat', 'komanda'], hint: 'Rol, vaxt və məlumat verməyi qeyd et.' },
      { keywords: ['giriş', 'əsas', 'yekun', 'slayd'], hint: 'Giriş, əsas hissə və yekun strukturunu yaz.' },
      { keywords: ['slayd', 'başlıq', 'vizual', 'mətn'], hint: 'Bir slaydda bir fikir, az mətn, aydın başlıq yaz.' },
      { keywords: ['çıxış', 'arqument', 'yekun', 'plan'], hint: 'Çıxış planında arqument və yekun olsun.' }
    ]
  };

  function normalizeAnswer(text) {
    return String(text || '')
      .toLocaleLowerCase('az')
      .replace(/[ıİ]/g, 'i')
      .replace(/[əƏ]/g, 'e')
      .replace(/[şŞ]/g, 's')
      .replace(/[çÇ]/g, 'c')
      .replace(/[ğĞ]/g, 'g')
      .replace(/[üÜ]/g, 'u')
      .replace(/[öÖ]/g, 'o');
  }

  function checkPractice(courseId, lessonIndex, answer) {
    var items = PRACTICE[courseId];
    var item = items && items[lessonIndex];
    if (!item) return { ok: false, hint: '' };
    var text = normalizeAnswer(answer);
    if (text.length < 12) return { ok: false, hint: item.hint };
    var found = item.keywords.filter(function (word) {
      return text.indexOf(normalizeAnswer(word)) !== -1;
    }).length;
    return { ok: found >= 2, hint: item.hint };
  }

  function getPracticeAttempts(courseId, lessonIndex) {
    var all = loadProgress();
    var item = all[courseId];
    if (!item || !item.practice || !item.practice[lessonIndex]) return 0;
    return item.practice[lessonIndex];
  }

  function addPracticeAttempt(courseId, lessonIndex) {
    var all = loadProgress();
    if (!all[courseId]) all[courseId] = { completed: [], lastLesson: 0, practice: {} };
    if (!all[courseId].practice) all[courseId].practice = {};
    var key = String(lessonIndex);
    all[courseId].practice[key] = (all[courseId].practice[key] || 0) + 1;
    saveProgress(all);
    return all[courseId].practice[key];
  }

  function getCourses() {
    return COURSES.map(function (course) {
      return Object.assign({}, course);
    });
  }

  function getCourse(id) {
    for (var i = 0; i < COURSES.length; i++) {
      if (COURSES[i].id === id) return COURSES[i];
    }
    return null;
  }

  function loadProgress() {
    try {
      var raw = localStorage.getItem(getStorageKey());
      var data = raw ? JSON.parse(raw) : null;
      if (data && typeof data === "object") return data;
    } catch (e) {}
    return {};
  }

  function saveProgress(data) {
    try {
      localStorage.setItem(getStorageKey(), JSON.stringify(data));
    } catch (e) {}
  }

  function getCourseProgress(id) {
    var all = loadProgress();
    var item = all[id];
    if (!item || typeof item !== "object") return { completed: [], lastLesson: 0 };
    var completed = Array.isArray(item.completed) ? item.completed.filter(function (n) {
      return typeof n === "number" && n >= 0;
    }) : [];
    var lastLesson = typeof item.lastLesson === "number" && item.lastLesson >= 0 ? item.lastLesson : 0;
    return { completed: completed, lastLesson: lastLesson };
  }

  function setCourseProgress(id, progress) {
    var all = loadProgress();
    all[id] = {
      completed: Array.isArray(progress.completed) ? progress.completed : [],
      lastLesson: typeof progress.lastLesson === "number" ? progress.lastLesson : 0
    };
    saveProgress(all);
    return all[id];
  }

  function getCoursePercent(course) {
    if (!course || !course.lessons.length) return 0;
    var progress = getCourseProgress(course.id);
    var done = 0;
    for (var i = 0; i < progress.completed.length; i++) {
      if (progress.completed[i] >= 0 && progress.completed[i] < course.lessons.length) done++;
    }
    // unique count
    var seen = {};
    var unique = 0;
    for (var j = 0; j < progress.completed.length; j++) {
      var idx = progress.completed[j];
      if (idx >= 0 && idx < course.lessons.length && !seen[idx]) {
        seen[idx] = true;
        unique++;
      }
    }
    return Math.round((unique / course.lessons.length) * 100);
  }

  function isLessonDone(courseId, lessonIndex) {
    var progress = getCourseProgress(courseId);
    return progress.completed.indexOf(lessonIndex) !== -1;
  }

  function markLessonDone(courseId, lessonIndex, totalLessons) {
    var progress = getCourseProgress(courseId);
    if (progress.completed.indexOf(lessonIndex) === -1) {
      progress.completed.push(lessonIndex);
    }
    var next = lessonIndex + 1;
    if (next >= totalLessons) next = lessonIndex;
    progress.lastLesson = next;
    return setCourseProgress(courseId, progress);
  }

  function setLastLesson(courseId, lessonIndex) {
    var progress = getCourseProgress(courseId);
    progress.lastLesson = lessonIndex;
    return setCourseProgress(courseId, progress);
  }

  window.IRELI_COURSES = {
    getCourses: getCourses,
    checkPractice: checkPractice,
    getPracticeAttempts: getPracticeAttempts,
    addPracticeAttempt: addPracticeAttempt,
    getCourse: getCourse,
    getCourseProgress: getCourseProgress,
    getCoursePercent: getCoursePercent,
    isLessonDone: isLessonDone,
    markLessonDone: markLessonDone,
    setLastLesson: setLastLesson
  };
})();
