(function () {
  try {
    const savedTheme = localStorage.getItem('hci_viewer_theme');
    if (savedTheme === 'dark' || savedTheme === 'light') {
      document.documentElement.setAttribute('data-theme', savedTheme);
    }
  } catch (_) {}

  window.toggleTheme = function () {
    const root = document.documentElement;
    const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('hci_viewer_theme', next); } catch (_) {}
  };

  const DATA = window.LECTURE_DATA;
  if (!DATA) return;

  const LEC_NUM = DATA.num;
  const SLIDE_IMAGES = DATA.images || [];
  const SLIDES = DATA.slides || [];
  const END_EXAM_SETS = DATA.endExamSets || [];
  const STORAGE_KEY = `hci_lec${LEC_NUM}_study_v1`;

  document.title = `HCI Lecture ${LEC_NUM} — ${DATA.title}`;

  document.getElementById('app').innerHTML = `
    <div id="page-shell" class="min-h-screen flex flex-col">
    <!-- Top Progress Bar -->
    <div class="fixed top-0 inset-x-0 h-1 z-50 bg-[var(--secondary)]">
      <div id="top-progress" class="h-full bg-[var(--primary)] transition-all duration-300" style="width: 3%;"></div>
    </div>

    <!-- Slim Sticky Header -->
    <header class="shrink-0 sticky top-0 z-40 bg-[var(--background)] border-b border-[var(--border)]">
      <div class="w-full max-w-[1720px] mx-auto px-3 sm:px-5 py-2 flex items-center justify-between gap-2">
        <div class="flex items-center gap-2 min-w-0">
          <a href="../index.html" title="All Lectures"
            class="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-semibold hover:border-[var(--primary)] transition-colors no-underline text-inherit">
            <span>←</span>
            <span class="hidden sm:inline">Lectures</span>
          </a>
          <button onclick="toggleDrawer(true)" title="Slide Index"
            class="shrink-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer transition-colors">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
            <span class="hidden sm:inline">Index</span>
          </button>
          <div class="min-w-0 pl-0.5">
            <div class="flex items-center gap-2">
              <h1 class="text-sm sm:text-base font-bold truncate">HCI — Lecture ${LEC_NUM}</h1>
              <span id="header-counter" class="shrink-0 text-xs font-mono px-2 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--secondary-foreground)]">1 / ${SLIDES.length}</span>
            </div>
            <p id="header-section" class="text-xs text-[var(--muted-foreground)] truncate hidden md:block"></p>
          </div>
        </div>

        <div class="flex items-center gap-1.5 shrink-0">
          <div class="hidden md:inline-flex items-center p-0.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-xs">
            <button id="f-all" onclick="setModeSlides()" class="px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors"></button>
            <button id="f-quiz" onclick="openQuizModalFromHeader()" class="px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors"></button>
            <button id="f-endexam" onclick="openEndExam()" class="px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors"></button>
          </div>

          <div id="studied-pill" class="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[var(--card)] border border-[var(--border)] text-xs text-[var(--muted-foreground)]">
            <span style="color: var(--success);">✓</span>
            <span id="studied-count" class="font-mono">0/${SLIDES.length}</span>
          </div>

          <button onclick="toggleTheme()" title="Toggle Light/Dark theme"
            class="px-2 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs cursor-pointer hover:border-[var(--primary)]">
            🌓
          </button>
        </div>
      </div>

      <!-- Mobile Compact Nav Strip -->
      <div class="md:hidden px-3 pb-2 flex items-center gap-1.5 overflow-x-auto whitespace-nowrap">
        <button id="fm-all" onclick="setModeSlides()" class="px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer border"></button>
        <button id="fm-quiz" onclick="openQuizModalFromHeader()" class="px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer border"></button>
        <button id="fm-endexam" onclick="openEndExam()" class="px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer border"></button>
        <span id="studied-count-mobile" class="ml-auto text-xs text-[var(--muted-foreground)] font-mono">✓ 0/${SLIDES.length}</span>
      </div>
    </header>

    <!-- Main Workspace (Viewport-locked studio split on desktop — zero page scroll!) -->
    <main id="main-wrap" class="w-full max-w-[1720px] mx-auto px-2.5 sm:px-4 py-3 flex-1 min-h-0 flex flex-col">
      <!-- SLIDES VIEW: Large ~67% Slide Left + Explanation Right (Zero Page Scroll) -->
      <div id="slides-view" class="grid grid-cols-1 lg:grid-cols-12 gap-3.5 lg:flex-1 lg:min-h-0">

        <!-- HERO SLIDE COLUMN (8 of 12 cols = 67%, fills exact viewport height) -->
        <section class="lg:col-span-8 flex flex-col gap-2 min-w-0 lg:min-h-0">
          <div class="rounded-2xl overflow-hidden bg-[var(--card)] border border-[var(--border)] shadow-sm flex flex-col lg:flex-1 lg:min-h-0">
            <div id="slide-stage" class="group relative w-full aspect-video lg:aspect-auto lg:flex-1 lg:min-h-0 bg-[var(--secondary)] select-none overflow-hidden flex items-center justify-center">
              <img id="slide-img" src="" alt="Slide" onclick="handleSlideTap()"
                class="w-full h-full object-contain block cursor-zoom-in will-change-transform" />

              <!-- Desktop Edge Arrows -->
              <button id="edge-prev" onclick="event.stopPropagation(); navigate(-1)" aria-label="Previous slide"
                style="background: color-mix(in srgb, var(--card) 85%, transparent);"
                class="hidden sm:flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[var(--border)] text-lg font-bold text-[var(--foreground)] opacity-0 group-hover:opacity-100 hover:border-[var(--primary)] disabled:opacity-0 cursor-pointer shadow-md transition-opacity backdrop-blur">
                ‹
              </button>
              <button id="edge-next" onclick="event.stopPropagation(); navigate(1)" aria-label="Next slide"
                style="background: color-mix(in srgb, var(--card) 85%, transparent);"
                class="hidden sm:flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full border border-[var(--border)] text-lg font-bold text-[var(--foreground)] opacity-0 group-hover:opacity-100 hover:border-[var(--primary)] disabled:opacity-0 cursor-pointer shadow-md transition-opacity backdrop-blur">
                ›
              </button>

              <!-- Zoom pill -->
              <button onclick="event.stopPropagation(); openZoom()" title="Zoom slide"
                style="background: color-mix(in srgb, var(--card) 92%, transparent);"
                class="absolute bottom-2.5 right-2.5 z-10 px-2.5 py-1 rounded-lg border border-[var(--border)] text-xs font-semibold text-[var(--foreground)] hover:border-[var(--primary)] cursor-pointer shadow-md backdrop-blur">
                Zoom ⤢
              </button>
            </div>

            <!-- Unified Compact Control Dock attached to slide -->
            <div class="shrink-0 px-3 py-2 border-t border-[var(--border)] bg-[var(--card)] flex flex-wrap items-center justify-between gap-2">
              <div class="flex items-center gap-1.5">
                <button id="btn-prev" onclick="navigate(-1)"
                  class="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[var(--secondary)] text-[var(--secondary-foreground)] text-xs font-semibold hover:opacity-85 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-opacity">
                  <span>←</span><span>Prev</span>
                </button>
                <button id="btn-next" onclick="navigate(1)"
                  class="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed transition-opacity">
                  <span id="btn-next-label">Next</span><span>→</span>
                </button>
              </div>

              <div class="flex-1 min-w-[130px] max-w-sm">
                <select id="slide-select" onchange="jumpToSlide(Number(this.value))" aria-label="Jump to slide"
                  class="w-full px-2.5 py-1.5 rounded-lg bg-[var(--background)] border border-[var(--border)] text-xs text-[var(--foreground)] cursor-pointer">
                </select>
              </div>

              <div class="flex items-center gap-1.5">
                <button id="btn-slide-quiz" onclick="openCurrentSlideQuiz()"
                  class="hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors">
                </button>
                <button id="btn-mark-studied" onclick="toggleStudied()"
                  class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-semibold cursor-pointer transition-colors">
                </button>
              </div>
            </div>
          </div>

          <!-- Subtle Footer Bar -->
          <div class="shrink-0 flex items-center justify-between px-1 text-xs text-[var(--muted-foreground)]">
            <span class="lg:hidden">Swipe slide left or right to navigate</span>
            <span class="hidden lg:inline">Shortcuts: <kbd class="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--card)] font-mono">←</kbd> Prev · <kbd class="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--card)] font-mono">→</kbd> Next · <kbd class="px-1.5 py-0.5 rounded border border-[var(--border)] bg-[var(--card)] font-mono">Q</kbd> Quick Check</span>
            <span id="quiz-score-summary" class="font-medium"></span>
          </div>
        </section>

        <!-- RIGHT SIDE EXPLANATION COLUMN (4 of 12 cols = 33%, self-contained height) -->
        <aside class="notes-scroll lg:col-span-4 space-y-2.5 min-w-0 lg:min-h-0 lg:overflow-y-auto lg:pr-1">
          <div class="p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-2.5">
            <div class="space-y-1">
              <div class="flex items-center gap-2 flex-wrap">
                <span id="panel-section" class="inline-block text-xs px-2.5 py-0.5 rounded-full font-medium"
                  style="background: color-mix(in srgb, var(--primary) 15%, transparent); color: var(--primary);"></span>
                <span id="panel-slide-num" class="text-xs font-mono text-[var(--muted-foreground)]"></span>
              </div>
              <h2 id="panel-title" class="text-base sm:text-lg font-bold leading-snug"></h2>
            </div>

            <div id="panel-summary" class="p-2.5 rounded-xl bg-[var(--secondary)] border-l-4 border-[var(--primary)] text-xs sm:text-sm leading-relaxed"></div>

            <div class="space-y-1.5">
              <h3 class="text-xs font-bold uppercase tracking-wider text-[var(--muted-foreground)]">Key Breakdown</h3>
              <ul id="panel-points" class="space-y-2 text-xs sm:text-sm leading-relaxed"></ul>
            </div>
          </div>

          <div id="exam-card" class="hidden p-3.5 rounded-2xl border space-y-1"
            style="background: color-mix(in srgb, var(--warning) 10%, var(--card)); border-color: color-mix(in srgb, var(--warning) 45%, var(--border));">
            <div class="flex items-center gap-1.5 text-xs font-bold" style="color: var(--warning);">
              <span>★</span><span>Exam Focus</span>
            </div>
            <p id="exam-text" class="text-xs leading-relaxed text-[var(--foreground)]"></p>
          </div>

          <div id="quiz-callout-card" class="hidden p-3.5 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex items-center justify-between gap-2.5">
            <div class="min-w-0">
              <div class="text-xs font-bold" style="color: var(--primary);">? Quick Check</div>
              <div id="quiz-callout-status" class="text-xs text-[var(--muted-foreground)]"></div>
            </div>
            <button onclick="openCurrentSlideQuiz()"
              class="shrink-0 py-1.5 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold hover:opacity-90 cursor-pointer transition-opacity">
              Open Quiz →
            </button>
          </div>

          <div id="end-exam-cta" class="hidden p-3.5 rounded-2xl border space-y-2"
            style="background: color-mix(in srgb, var(--primary) 8%, var(--card)); border-color: color-mix(in srgb, var(--primary) 38%, var(--border));">
            <div class="text-sm font-bold">Ready for the End-of-Lecture Exam?</div>
            <p class="text-xs text-[var(--muted-foreground)]">${END_EXAM_SETS[0].questions.length} challenging conceptual questions covering Lecture ${LEC_NUM}.</p>
            <button onclick="openEndExam()"
              class="w-full py-2 px-3 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-bold hover:opacity-90 cursor-pointer">
              Start End Exam →
            </button>
          </div>
        </aside>
      </div>

      <!-- INTEGRATED END-OF-LECTURE EXAM VIEW -->
      <section id="end-exam-view" class="hidden max-w-4xl mx-auto space-y-4">
        <div class="p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
          <div class="flex flex-wrap items-start justify-between gap-3">
            <div class="space-y-1">
              <div class="flex items-center gap-2 flex-wrap">
                <button onclick="closeEndExam()"
                  class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer">
                  ← Back to Slides
                </button>
                <span class="text-xs font-mono px-2.5 py-0.5 rounded-full bg-[var(--secondary)] text-[var(--primary)] font-bold">End-of-Lecture Exam</span>
              </div>
              <h2 id="ee-title" class="text-lg sm:text-xl font-bold pt-1"></h2>
              <p id="ee-desc" class="text-xs text-[var(--muted-foreground)]"></p>
            </div>
            <div class="flex items-center gap-2 flex-wrap">
              <div class="inline-flex p-0.5 rounded-lg bg-[var(--secondary)] border border-[var(--border)] text-xs">
                <button id="ee-mode-study" onclick="setEndExamMode('study')" class="px-2.5 py-1 rounded-md font-semibold cursor-pointer">Study (Instant)</button>
                <button id="ee-mode-exam" onclick="setEndExamMode('exam')" class="px-2.5 py-1 rounded-md font-medium cursor-pointer">Exam (Submit)</button>
              </div>
              <button onclick="resetEndExam(true)"
                class="px-2.5 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--background)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer">
                Shuffle &amp; Restart
              </button>
            </div>
          </div>
          <div id="ee-part-tabs" class="flex items-center gap-1.5 flex-wrap pt-2 border-t border-[var(--border)]"></div>
        </div>

        <div id="ee-score-banner" class="hidden p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3"
          style="background: color-mix(in srgb, var(--primary) 8%, var(--card)); border-color: color-mix(in srgb, var(--primary) 35%, var(--border));">
          <div class="space-y-0.5">
            <div class="text-xs font-semibold uppercase tracking-wide text-[var(--muted-foreground)]">Exam Score</div>
            <div id="ee-score-headline" class="text-xl font-bold"></div>
            <p id="ee-score-sub" class="text-xs text-[var(--muted-foreground)]"></p>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <button id="ee-btn-missed" onclick="toggleEndExamMissed()"
              class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer">
              Review Missed Only
            </button>
            <button onclick="resetEndExam(false)"
              class="px-3 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 cursor-pointer">
              Retake
            </button>
          </div>
        </div>

        <div id="ee-questions" class="space-y-3.5"></div>

        <div id="ee-submit-bar" class="hidden p-4 rounded-2xl bg-[var(--card)] border border-[var(--border)] flex flex-wrap items-center justify-between gap-3">
          <span id="ee-submit-hint" class="text-xs text-[var(--muted-foreground)]"></span>
          <button onclick="submitEndExam()"
            class="px-5 py-2.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-sm font-bold hover:opacity-90 cursor-pointer">
            Submit Exam &amp; Grade
          </button>
        </div>
      </section>
    </main>
    </div>

    <!-- POP-UP QUIZ DIALOG MODAL -->
    <div id="quiz-modal-overlay" onclick="closeQuizModal()" class="hidden fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div onclick="event.stopPropagation()" role="dialog" aria-modal="true" aria-labelledby="qm-question"
        class="w-full max-w-xl rounded-2xl bg-[var(--card)] border border-[var(--border)] shadow-2xl overflow-hidden slide-img-fade">
        <!-- Modal Header -->
        <div class="px-5 py-3.5 border-b border-[var(--border)] flex items-center justify-between gap-2 bg-[var(--background)]">
          <div class="flex items-center gap-2 min-w-0">
            <span class="text-xs font-bold px-2.5 py-0.5 rounded-full"
              style="background: color-mix(in srgb, var(--primary) 15%, transparent); color: var(--primary);">? Quick Check</span>
            <span id="qm-meta" class="text-xs font-mono text-[var(--muted-foreground)] truncate"></span>
          </div>
          <button onclick="closeQuizModal()" aria-label="Close quiz"
            class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-bold cursor-pointer hover:border-[var(--primary)]">
            ✕
          </button>
        </div>

        <!-- Modal Body -->
        <div class="p-5 space-y-4">
          <div class="flex items-center justify-between gap-2 text-xs">
            <span id="qm-slide-title" class="text-[var(--muted-foreground)] truncate"></span>
            <span id="qm-status-badge" class="shrink-0 font-semibold"></span>
          </div>
          <p id="qm-question" class="text-sm sm:text-base font-semibold leading-relaxed"></p>
          <div id="qm-options" class="space-y-2.5"></div>
          <div id="qm-feedback" class="hidden p-3.5 rounded-xl text-xs sm:text-sm leading-relaxed"></div>
        </div>

        <!-- Modal Footer -->
        <div class="px-5 py-3 border-t border-[var(--border)] bg-[var(--background)] flex items-center justify-between gap-2">
          <button id="qm-goto-slide" onclick="jumpToQuizSlide()"
            class="px-3 py-1.5 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-semibold hover:border-[var(--primary)] cursor-pointer">
            View Slide
          </button>
          <button onclick="closeQuizModal()"
            class="ml-auto px-4 py-1.5 rounded-lg bg-[var(--primary)] text-[var(--primary-foreground)] text-xs font-semibold hover:opacity-90 cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </div>

    <!-- Slide Index Drawer -->
    <div id="drawer-overlay" onclick="toggleDrawer(false)" class="hidden fixed inset-0 z-50 bg-black/55 backdrop-blur-sm">
      <div onclick="event.stopPropagation()"
        class="fixed inset-y-0 left-0 w-full max-w-md bg-[var(--background)] border-r border-[var(--border)] shadow-2xl flex flex-col">
        <div class="p-3.5 border-b border-[var(--border)] flex items-center justify-between gap-2">
          <div>
            <h2 class="text-sm font-bold">Lecture ${LEC_NUM} Index (${SLIDES.length} Slides)</h2>
            <p class="text-xs text-[var(--muted-foreground)]">Jump to any slide or the End Exam</p>
          </div>
          <button onclick="toggleDrawer(false)"
            class="px-2.5 py-1 rounded-lg border border-[var(--border)] bg-[var(--card)] text-xs font-bold cursor-pointer hover:border-[var(--primary)]">✕</button>
        </div>
        <div id="drawer-list" class="flex-1 overflow-y-auto p-3 space-y-4"></div>
      </div>
    </div>

    <!-- Zoom Lightbox -->
    <div id="zoom-overlay" onclick="closeZoom()" class="hidden fixed inset-0 z-50 bg-black/88 flex items-center justify-center p-2 sm:p-6 cursor-zoom-out">
      <div onclick="event.stopPropagation()" class="relative max-w-7xl w-full">
        <img id="zoom-img" src="" alt="Zoomed slide" class="w-full max-h-[90vh] object-contain rounded-lg shadow-2xl border border-white/15" />
        <button onclick="closeZoom()"
          class="absolute top-2.5 right-2.5 px-3 py-1.5 rounded-lg bg-[var(--card)] text-[var(--foreground)] border border-[var(--border)] text-xs font-bold cursor-pointer">
          Close (Esc) ✕
        </button>
      </div>
    </div>
  `;

  const QUIZ_SLIDES = SLIDES.filter(s => s.quiz !== null);

  let state = {
    view: 'slides', // 'slides' | 'endexam'
    currentSlide: 1,
    studied: {},
    quizAnswers: {},
    endExamBest: null
  };

  let modalQuizSlide = null;
  let lastNavDir = 0;
  let justSwiped = false;

  let ee = {
    setIdx: 0,
    mode: 'study',
    questions: [],
    answers: {},
    submitted: false,
    missedOnly: false
  };

  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    if (saved.studied) state.studied = saved.studied;
    if (saved.quizAnswers) state.quizAnswers = saved.quizAnswers;
    if (saved.endExamBest) state.endExamBest = saved.endExamBest;
    if (saved.currentSlide && saved.currentSlide >= 1 && saved.currentSlide <= SLIDES.length) {
      state.currentSlide = saved.currentSlide;
    }
  } catch (_) {}

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        currentSlide: state.currentSlide,
        studied: state.studied,
        quizAnswers: state.quizAnswers,
        endExamBest: state.endExamBest
      }));
    } catch (_) {}
  }

  function shuffleArr(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function initEndExamSet(idx, shuffle) {
    ee.setIdx = idx;
    const src = END_EXAM_SETS[idx].questions;
    const arr = shuffle ? shuffleArr(src) : src.slice();
    ee.questions = arr.map((q, i) => ({ ...q, _idx: i }));
    ee.answers = {};
    ee.submitted = false;
    ee.missedOnly = false;
  }

  initEndExamSet(0, false);

  window.setModeSlides = function () {
    state.view = 'slides';
    closeQuizModal();
    renderAll();
  };

  window.openEndExam = function () {
    state.view = 'endexam';
    closeQuizModal();
    toggleDrawer(false);
    renderAll();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  window.closeEndExam = function () {
    state.view = 'slides';
    renderAll();
  };

  window.handleSlideTap = function () {
    if (justSwiped) return;
    openZoom();
  };

  window.navigate = function (delta) {
    const idx = SLIDES.findIndex(s => s.slide === state.currentSlide);
    if (delta > 0 && idx === SLIDES.length - 1) {
      state.studied[state.currentSlide] = true;
      saveState();
      closeZoom();
      openEndExam();
      return;
    }
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < SLIDES.length) {
      if (delta > 0) state.studied[state.currentSlide] = true;
      lastNavDir = delta;
      state.currentSlide = SLIDES[nextIdx].slide;
      saveState();
      renderAll();
      const zoomOverlay = document.getElementById('zoom-overlay');
      if (zoomOverlay && !zoomOverlay.classList.contains('hidden')) {
        document.getElementById('zoom-img').src = SLIDE_IMAGES[state.currentSlide - 1] || '';
      }
    }
  };

  window.jumpToSlide = function (num) {
    state.view = 'slides';
    state.currentSlide = num;
    saveState();
    renderAll();
    toggleDrawer(false);
  };

  window.toggleStudied = function () {
    const s = state.currentSlide;
    if (state.studied[s]) delete state.studied[s];
    else state.studied[s] = true;
    saveState();
    renderProgress();
    renderStudiedButton();
    renderSelectAndNav();
  };

  // ---- POP-UP QUIZ MODAL ----
  window.openCurrentSlideQuiz = function () {
    openQuizModal(state.currentSlide);
  };

  window.openQuizModal = function (slideNum) {
    const slide = SLIDES.find(s => s.slide === slideNum && s.quiz);
    if (!slide) return;
    modalQuizSlide = slide.slide;
    document.getElementById('quiz-modal-overlay').classList.remove('hidden');
    renderQuizModal();
    updateHeaderTabs();
  };

  window.openQuizModalFromHeader = function () {
    if (QUIZ_SLIDES.length === 0) return;
    const current = SLIDES.find(s => s.slide === state.currentSlide);
    if (state.view === 'slides' && current && current.quiz) {
      openQuizModal(current.slide);
      return;
    }
    const firstUnanswered = QUIZ_SLIDES.find(s => state.quizAnswers[s.slide] === undefined);
    openQuizModal((firstUnanswered || QUIZ_SLIDES[0]).slide);
  };

  window.closeQuizModal = function () {
    modalQuizSlide = null;
    const el = document.getElementById('quiz-modal-overlay');
    if (el) el.classList.add('hidden');
    updateHeaderTabs();
  };

  window.jumpToQuizSlide = function () {
    if (modalQuizSlide === null) return;
    const target = modalQuizSlide;
    closeQuizModal();
    jumpToSlide(target);
  };

  window.answerQuizModal = function (slideNum, optionIdx) {
    state.quizAnswers[slideNum] = optionIdx;
    saveState();
    renderQuizModal();
    renderQuizTriggers();
    renderQuizScoreSummary();
  };

  function renderQuizModal() {
    if (modalQuizSlide === null) return;
    const slide = SLIDES.find(s => s.slide === modalQuizSlide);
    if (!slide || !slide.quiz) return;
    const qPos = QUIZ_SLIDES.findIndex(s => s.slide === slide.slide);

    document.getElementById('qm-meta').textContent = `Quiz ${qPos + 1} / ${QUIZ_SLIDES.length} · Slide ${slide.slide}`;
    document.getElementById('qm-slide-title').textContent = `${slide.section} — ${slide.title}`;
    document.getElementById('qm-question').textContent = slide.quiz.q;

    const chosen = state.quizAnswers[slide.slide];
    const answered = chosen !== undefined;
    const badge = document.getElementById('qm-status-badge');
    badge.textContent = answered
      ? (chosen === slide.quiz.answer ? '✓ Correct' : '✕ Review')
      : 'Choose an answer';
    badge.style.color = answered
      ? (chosen === slide.quiz.answer ? 'var(--success)' : 'var(--error)')
      : 'var(--muted-foreground)';

    document.getElementById('qm-options').innerHTML = slide.quiz.options.map((opt, idx) => {
      let style = 'border-color: var(--border); background: var(--background);';
      let icon = `<span class="font-mono text-xs text-[var(--muted-foreground)]">${String.fromCharCode(65 + idx)}</span>`;
      if (answered) {
        if (idx === slide.quiz.answer) {
          style = 'border-color: var(--success); background: color-mix(in srgb, var(--success) 14%, transparent);';
          icon = '<span style="color: var(--success); font-weight: 700;">✓</span>';
        } else if (idx === chosen) {
          style = 'border-color: var(--error); background: color-mix(in srgb, var(--error) 14%, transparent);';
          icon = '<span style="color: var(--error); font-weight: 700;">✕</span>';
        }
      }
      return `
        <button onclick="answerQuizModal(${slide.slide}, ${idx})" style="${style}"
          class="w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 cursor-pointer transition-all hover:opacity-90">
          <span class="shrink-0 mt-0.5 w-4 text-center">${icon}</span>
          <span class="leading-relaxed">${opt}</span>
        </button>`;
    }).join('');

    const fb = document.getElementById('qm-feedback');
    if (answered) {
      fb.classList.remove('hidden');
      const ok = chosen === slide.quiz.answer;
      fb.style.background = ok
        ? 'color-mix(in srgb, var(--success) 12%, transparent)'
        : 'color-mix(in srgb, var(--error) 12%, transparent)';
      fb.innerHTML = `<strong style="color:${ok ? 'var(--success)' : 'var(--error)'}">${ok ? 'Spot on!' : 'Why:'}</strong> ${slide.quiz.explain}`;
    } else {
      fb.classList.add('hidden');
    }

    document.getElementById('qm-goto-slide').classList.toggle('hidden', state.view === 'slides' && state.currentSlide === slide.slide);
  }

  // ---- END EXAM ----
  window.selectEndExamSet = function (idx) { initEndExamSet(idx, false); renderEndExam(); };
  window.setEndExamMode = function (m) { ee.mode = m; ee.answers = {}; ee.submitted = false; ee.missedOnly = false; renderEndExam(); };
  window.resetEndExam = function (shuffle) { initEndExamSet(ee.setIdx, shuffle); renderEndExam(); };
  window.toggleEndExamMissed = function () { ee.missedOnly = !ee.missedOnly; renderEndExam(); };

  window.pickEndExamAnswer = function (qIdx, optIdx) {
    if (ee.mode === 'exam' && ee.submitted) return;
    ee.answers[qIdx] = optIdx;
    if (ee.mode === 'study' && Object.keys(ee.answers).length === ee.questions.length) {
      recordEndExamBest();
    }
    renderEndExam();
  };

  window.submitEndExam = function () {
    ee.submitted = true;
    recordEndExamBest();
    renderEndExam();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  function recordEndExamBest() {
    const total = ee.questions.length;
    const score = ee.questions.filter(q => ee.answers[q._idx] === q.answer).length;
    const pct = score / total;
    const prevPct = state.endExamBest ? (state.endExamBest.score / state.endExamBest.total) : -1;
    if (pct >= prevPct) {
      state.endExamBest = { score, total };
      saveState();
    }
  }

  function updateHeaderTabs() {
    const quizOpen = modalQuizSlide !== null;
    const labels = {
      all: `Slides (${SLIDES.length})`,
      quiz: `? Quizzes (${QUIZ_SLIDES.length})`,
      endexam: `End Exam (${END_EXAM_SETS[0].questions.length})`
    };
    const activeKey = quizOpen ? 'quiz' : (state.view === 'endexam' ? 'endexam' : 'all');
    ['all', 'quiz', 'endexam'].forEach(key => {
      const active = key === activeKey;
      const dBtn = document.getElementById('f-' + key);
      const mBtn = document.getElementById('fm-' + key);
      if (dBtn) {
        dBtn.textContent = labels[key];
        dBtn.className = active
          ? 'px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'px-2.5 py-1 rounded-md font-medium cursor-pointer transition-colors text-[var(--secondary-foreground)] hover:opacity-80';
      }
      if (mBtn) {
        mBtn.textContent = labels[key];
        mBtn.className = active
          ? 'px-2.5 py-1 rounded-md text-xs font-semibold cursor-pointer border border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)]'
          : 'px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)]';
      }
    });
  }

  function renderSlideVisual() {
    const slide = SLIDES.find(s => s.slide === state.currentSlide);
    const img = document.getElementById('slide-img');
    const src = SLIDE_IMAGES[slide.slide - 1] || '';
    if (img.getAttribute('src') !== src) {
      img.classList.remove('slide-img-fade', 'slide-in-next', 'slide-in-prev');
      void img.offsetWidth;
      img.src = src;
      img.alt = `Slide ${slide.slide}: ${slide.title}`;
      const anim = lastNavDir > 0 ? 'slide-in-next' : (lastNavDir < 0 ? 'slide-in-prev' : 'slide-img-fade');
      img.classList.add(anim);
      lastNavDir = 0;
    }
  }

  function renderStudiedButton() {
    const done = !!state.studied[state.currentSlide];
    const btn = document.getElementById('btn-mark-studied');
    if (done) {
      btn.innerHTML = '<span>✓</span><span>Done</span>';
      btn.style.background = 'color-mix(in srgb, var(--success) 16%, transparent)';
      btn.style.borderColor = 'var(--success)';
      btn.style.color = 'var(--success)';
    } else {
      btn.innerHTML = '<span>○</span><span>Done</span>';
      btn.style.background = 'transparent';
      btn.style.borderColor = 'var(--border)';
      btn.style.color = 'var(--muted-foreground)';
    }
  }

  function renderQuizTriggers() {
    const slide = SLIDES.find(s => s.slide === state.currentSlide);
    const dockBtn = document.getElementById('btn-slide-quiz');
    const railCard = document.getElementById('quiz-callout-card');
    const railStatus = document.getElementById('quiz-callout-status');

    if (!slide || !slide.quiz) {
      dockBtn.classList.add('hidden');
      railCard.classList.add('hidden');
      return;
    }

    const chosen = state.quizAnswers[slide.slide];
    const answered = chosen !== undefined;
    const ok = answered && chosen === slide.quiz.answer;

    dockBtn.classList.remove('hidden');
    railCard.classList.remove('hidden');

    if (ok) {
      dockBtn.innerHTML = '<span>✓</span><span>Quiz Solved</span>';
      dockBtn.style.background = 'color-mix(in srgb, var(--success) 15%, transparent)';
      dockBtn.style.borderColor = 'var(--success)';
      dockBtn.style.color = 'var(--success)';
      railStatus.textContent = '✓ Solved';
      railStatus.style.color = 'var(--success)';
    } else if (answered) {
      dockBtn.innerHTML = '<span>?</span><span>Retry Quiz</span>';
      dockBtn.style.background = 'color-mix(in srgb, var(--error) 14%, transparent)';
      dockBtn.style.borderColor = 'var(--error)';
      dockBtn.style.color = 'var(--error)';
      railStatus.textContent = 'Review';
      railStatus.style.color = 'var(--error)';
    } else {
      dockBtn.innerHTML = '<span>?</span><span>Quick Check</span>';
      dockBtn.style.background = 'color-mix(in srgb, var(--primary) 14%, transparent)';
      dockBtn.style.borderColor = 'var(--primary)';
      dockBtn.style.color = 'var(--primary)';
      railStatus.textContent = 'Unanswered';
      railStatus.style.color = 'var(--muted-foreground)';
    }
  }

  function renderQuizScoreSummary() {
    let correct = 0, attempted = 0;
    QUIZ_SLIDES.forEach(s => {
      if (state.quizAnswers[s.slide] !== undefined) {
        attempted++;
        if (state.quizAnswers[s.slide] === s.quiz.answer) correct++;
      }
    });
    const el = document.getElementById('quiz-score-summary');
    if (el) {
      el.textContent = attempted > 0
        ? `Quick Checks: ${correct}/${QUIZ_SLIDES.length} correct`
        : `${QUIZ_SLIDES.length} pop-up quizzes · ${END_EXAM_SETS[0].questions.length}-Q end exam`;
    }
  }

  function renderProgress() {
    const count = Object.keys(state.studied).length;
    document.getElementById('studied-count').textContent = `${count}/${SLIDES.length}`;
    document.getElementById('studied-count-mobile').textContent = `✓ ${count}/${SLIDES.length}`;
    if (state.view === 'endexam') {
      document.getElementById('top-progress').style.width = '100%';
      return;
    }
    const idx = Math.max(0, SLIDES.findIndex(s => s.slide === state.currentSlide));
    const pct = Math.round(((idx + 1) / Math.max(1, SLIDES.length)) * 100);
    document.getElementById('top-progress').style.width = pct + '%';
  }

  function renderSelectAndNav() {
    const idx = SLIDES.findIndex(s => s.slide === state.currentSlide);
    const onLast = idx === SLIDES.length - 1;
    document.getElementById('btn-prev').disabled = idx <= 0;
    document.getElementById('edge-prev').disabled = idx <= 0;
    document.getElementById('btn-next').disabled = false;
    document.getElementById('edge-next').disabled = false;
    document.getElementById('btn-next-label').textContent = onLast ? 'End Exam' : 'Next';
    document.getElementById('header-counter').textContent =
      state.view === 'endexam' ? 'End Exam' : `${state.currentSlide} / ${SLIDES.length}`;

    const sel = document.getElementById('slide-select');
    sel.innerHTML = SLIDES.map(s => {
      const qMark = s.quiz ? ' ?' : '';
      const chk = state.studied[s.slide] ? ' ✓' : '';
      return `<option value="${s.slide}" ${s.slide === state.currentSlide ? 'selected' : ''}>Slide ${s.slide}: ${s.title}${qMark}${chk}</option>`;
    }).join('');
  }

  function renderPanel() {
    const slide = SLIDES.find(s => s.slide === state.currentSlide);
    document.getElementById('header-section').textContent =
      state.view === 'endexam' ? END_EXAM_SETS[ee.setIdx].title : `${slide.section} · ${slide.title}`;
    document.getElementById('panel-section').textContent = slide.section;
    document.getElementById('panel-slide-num').textContent = `Slide ${slide.slide}`;
    document.getElementById('panel-title').textContent = slide.title;
    document.getElementById('panel-summary').innerHTML = slide.summary;

    document.getElementById('panel-points').innerHTML = slide.points.map(p => `
      <li class="flex items-start gap-2.5">
        <span class="shrink-0 mt-2 w-1.5 h-1.5 rounded-full bg-[var(--primary)]"></span>
        <span>${p}</span>
      </li>`).join('');

    const hasExamTip = Boolean(slide.examTip && slide.examTip.trim());
    const hasQuiz = Boolean(slide.quiz);
    const isLast = slide.slide === SLIDES.length;

    const examCard = document.getElementById('exam-card');
    if (hasExamTip) {
      examCard.classList.remove('hidden');
      document.getElementById('exam-text').textContent = slide.examTip;
    } else {
      examCard.classList.add('hidden');
    }

    document.getElementById('end-exam-cta').classList.toggle('hidden', !isLast);
    renderQuizTriggers();
    renderStudiedButton();
  }

  function renderEndExam() {
    const curSet = END_EXAM_SETS[ee.setIdx];
    document.getElementById('ee-title').textContent = curSet.title;
    document.getElementById('ee-desc').textContent = curSet.desc;
    document.getElementById('header-section').textContent = curSet.title;

    ['study', 'exam'].forEach(m => {
      const btn = document.getElementById('ee-mode-' + m);
      const on = ee.mode === m;
      btn.className = on
        ? 'px-2.5 py-1 rounded-md font-semibold cursor-pointer bg-[var(--primary)] text-[var(--primary-foreground)]'
        : 'px-2.5 py-1 rounded-md font-medium cursor-pointer text-[var(--secondary-foreground)] hover:opacity-80';
    });

    const partTabs = document.getElementById('ee-part-tabs');
    partTabs.classList.toggle('hidden', END_EXAM_SETS.length <= 1);
    partTabs.innerHTML = END_EXAM_SETS.map((s, i) => {
      const on = i === ee.setIdx;
      return `
        <button onclick="selectEndExamSet(${i})"
          class="px-3 py-1.5 rounded-lg text-xs cursor-pointer border transition-colors ${on ? 'border-[var(--primary)] bg-[var(--primary)] text-[var(--primary-foreground)] font-semibold' : 'border-[var(--border)] bg-[var(--background)] text-[var(--foreground)] hover:border-[var(--primary)] font-medium'}">
          ${s.label}
        </button>`;
    }).join('');

    const total = ee.questions.length;
    const answeredCount = Object.keys(ee.answers).length;
    const correctCount = ee.questions.filter(q => ee.answers[q._idx] === q.answer).length;
    const showBanner = (ee.mode === 'exam' && ee.submitted) || (ee.mode === 'study' && answeredCount === total);

    const banner = document.getElementById('ee-score-banner');
    if (showBanner) {
      banner.classList.remove('hidden');
      const pct = Math.round((correctCount / total) * 100);
      document.getElementById('ee-score-headline').textContent = `${correctCount} / ${total} (${pct}%)`;
      document.getElementById('ee-score-sub').textContent =
        pct >= 85 ? 'Strong conceptual mastery!' :
        pct >= 65 ? 'Solid understanding — review any missed explanations below.' :
        'Review the reasoning below and hit Shuffle & Restart to practice again.';
      const missed = total - correctCount;
      const mBtn = document.getElementById('ee-btn-missed');
      mBtn.classList.toggle('hidden', missed === 0);
      mBtn.textContent = ee.missedOnly ? `Show All (${total})` : `Review Missed Only (${missed})`;
    } else {
      banner.classList.add('hidden');
    }

    const submitBar = document.getElementById('ee-submit-bar');
    if (ee.mode === 'exam' && !ee.submitted) {
      submitBar.classList.remove('hidden');
      const left = total - answeredCount;
      document.getElementById('ee-submit-hint').textContent =
        left === 0 ? 'All questions answered — ready to submit!' : `${left} question(s) left (you can still submit anytime).`;
    } else {
      submitBar.classList.add('hidden');
    }

    const visibleQs = (showBanner && ee.missedOnly)
      ? ee.questions.filter(q => ee.answers[q._idx] !== q.answer)
      : ee.questions;

    document.getElementById('ee-questions').innerHTML = visibleQs.map(q => {
      const chosen = ee.answers[q._idx];
      const hasChosen = chosen !== undefined;
      const reveal = (ee.mode === 'study' && hasChosen) || (ee.mode === 'exam' && ee.submitted);
      const ok = chosen === q.answer;

      const optsHtml = q.options.map((opt, oi) => {
        let style = 'border-color: var(--border); background: var(--background);';
        let marker = `<span class="font-mono text-xs text-[var(--muted-foreground)]">${String.fromCharCode(65 + oi)}</span>`;
        if (reveal) {
          if (oi === q.answer) {
            style = 'border-color: var(--success); background: color-mix(in srgb, var(--success) 14%, transparent);';
            marker = '<span style="color: var(--success); font-weight: 700;">✓</span>';
          } else if (oi === chosen) {
            style = 'border-color: var(--error); background: color-mix(in srgb, var(--error) 14%, transparent);';
            marker = '<span style="color: var(--error); font-weight: 700;">✕</span>';
          }
        } else if (oi === chosen) {
          style = 'border-color: var(--primary); background: color-mix(in srgb, var(--primary) 13%, transparent);';
          marker = '<span style="color: var(--primary); font-weight: 700;">●</span>';
        }
        return `
          <button onclick="pickEndExamAnswer(${q._idx}, ${oi})" style="${style}"
            class="w-full text-left p-3 rounded-xl border text-xs sm:text-sm flex items-start gap-2.5 cursor-pointer transition-all hover:opacity-90">
            <span class="shrink-0 mt-0.5 w-4 text-center">${marker}</span>
            <span class="leading-relaxed">${opt}</span>
          </button>`;
      }).join('');

      const explainHtml = reveal ? `
        <div class="p-3 rounded-xl text-xs leading-relaxed"
          style="background: ${ok ? 'color-mix(in srgb, var(--success) 12%, transparent)' : 'color-mix(in srgb, var(--error) 12%, transparent)'};">
          <strong style="color: ${ok ? 'var(--success)' : 'var(--error)'};">${ok ? 'Correct!' : (hasChosen ? 'Why:' : 'Unanswered — Explanation:')}</strong>
          <span> ${q.explain}</span>
        </div>` : '';

      return `
        <article class="p-4 sm:p-5 rounded-2xl bg-[var(--card)] border border-[var(--border)] space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="text-xs font-mono font-bold px-2 py-0.5 rounded bg-[var(--secondary)] text-[var(--foreground)]">Q${q._idx + 1}</span>
              <span class="text-xs font-mono text-[var(--muted-foreground)]">${q.type}</span>
            </div>
            ${reveal ? `<span class="text-xs font-semibold" style="color: ${ok ? 'var(--success)' : 'var(--error)'};">${ok ? '✓ Correct' : '✕ Review'}</span>` : ''}
          </div>
          <p class="text-sm sm:text-base font-semibold leading-relaxed">${q.q}</p>
          <div class="space-y-2">${optsHtml}</div>
          ${explainHtml}
        </article>`;
    }).join('');
  }

  function renderDrawer() {
    const groups = [];
    SLIDES.forEach(s => {
      let g = groups.find(x => x.name === s.section);
      if (!g) { g = { name: s.section, items: [] }; groups.push(g); }
      g.items.push(s);
    });

    const slideGroupsHtml = groups.map(g => `
      <div class="space-y-1.5">
        <div class="text-xs font-bold uppercase tracking-wide text-[var(--muted-foreground)] px-1">${g.name}</div>
        <div class="space-y-1.5">
          ${g.items.map(s => {
            const active = state.view === 'slides' && s.slide === state.currentSlide;
            const done = !!state.studied[s.slide];
            return `
              <button onclick="jumpToSlide(${s.slide})"
                class="w-full text-left p-2 rounded-lg border flex items-center gap-2.5 cursor-pointer transition-colors ${active ? 'border-[var(--primary)] bg-[var(--card)]' : 'border-[var(--border)] bg-[var(--card)] hover:border-[var(--primary)]'}">
                <img src="${SLIDE_IMAGES[s.slide - 1] || ''}" alt="" loading="lazy"
                  class="w-16 h-9 object-cover rounded border border-[var(--border)] shrink-0 bg-[var(--secondary)]" />
                <div class="min-w-0 flex-1">
                  <div class="flex items-center justify-between gap-1">
                    <span class="text-xs font-semibold truncate">${s.title}</span>
                    <span class="text-xs font-mono text-[var(--muted-foreground)] shrink-0">#${s.slide}</span>
                  </div>
                  <div class="flex items-center gap-2 mt-0.5 text-xs text-[var(--muted-foreground)]">
                    ${s.examTip ? '<span style="color: var(--warning);">★ Focus</span>' : ''}
                    ${s.quiz ? '<span style="color: var(--primary);">? Quiz</span>' : ''}
                    ${done ? '<span style="color: var(--success);">✓ Done</span>' : ''}
                  </div>
                </div>
              </button>`;
          }).join('')}
        </div>
      </div>`).join('');

    const endExamCardHtml = `
      <div class="pt-2 border-t border-[var(--border)]">
        <button onclick="openEndExam()"
          class="w-full text-left p-3 rounded-xl border border-[var(--primary)] bg-[var(--card)] hover:opacity-90 cursor-pointer flex items-center justify-between gap-2">
          <div>
            <div class="text-xs font-bold text-[var(--primary)]">★ End-of-Lecture Exam</div>
            <div class="text-xs text-[var(--muted-foreground)]">${END_EXAM_SETS[0].questions.length} conceptual questions</div>
          </div>
          <span class="text-xs font-bold text-[var(--primary)]">Open →</span>
        </button>
      </div>`;

    document.getElementById('drawer-list').innerHTML = slideGroupsHtml + endExamCardHtml;
  }

  window.toggleDrawer = function (open) {
    const el = document.getElementById('drawer-overlay');
    el.classList.toggle('hidden', !open);
    if (open) renderDrawer();
  };

  window.openZoom = function () {
    const img = document.getElementById('zoom-img');
    img.src = SLIDE_IMAGES[state.currentSlide - 1] || '';
    document.getElementById('zoom-overlay').classList.remove('hidden');
  };

  window.closeZoom = function () {
    document.getElementById('zoom-overlay').classList.add('hidden');
  };

  function renderAll() {
    const isSlides = state.view === 'slides';
    document.getElementById('slides-view').classList.toggle('hidden', !isSlides);
    document.getElementById('end-exam-view').classList.toggle('hidden', isSlides);

    // Lock page to exact viewport height on desktop when viewing slides (zero page scroll!)
    const shell = document.getElementById('page-shell');
    const mainWrap = document.getElementById('main-wrap');
    if (shell && mainWrap) {
      shell.className = isSlides
        ? 'min-h-screen lg:h-dvh lg:overflow-hidden flex flex-col'
        : 'min-h-screen flex flex-col';
      mainWrap.className = isSlides
        ? 'w-full max-w-[1720px] mx-auto px-2.5 sm:px-4 py-3 flex-1 min-h-0 flex flex-col'
        : 'w-full max-w-[1720px] mx-auto px-2.5 sm:px-4 py-4 pb-12 flex-1';
    }

    updateHeaderTabs();
    renderSelectAndNav();
    renderProgress();
    if (state.view === 'slides') {
      renderSlideVisual();
      renderPanel();
      renderQuizScoreSummary();
    } else {
      renderEndExam();
    }
  }

  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'SELECT' || e.target.tagName === 'INPUT') return;
    if (e.key === 'Escape') { closeQuizModal(); closeZoom(); toggleDrawer(false); return; }
    if (modalQuizSlide !== null) return;
    if (state.view !== 'slides') return;
    if (e.key === 'ArrowLeft') { e.preventDefault(); navigate(-1); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); navigate(1); }
    else if (e.key.toLowerCase() === 'q') {
      const s = SLIDES.find(x => x.slide === state.currentSlide);
      if (s && s.quiz) openQuizModal(s.slide);
    }
  });

  // Smooth touch swipe for mobile phones (slide stage + zoom lightbox)
  function attachSwipe(containerId, targetImgId) {
    const el = document.getElementById(containerId);
    const img = document.getElementById(targetImgId);
    if (!el || !img) return;
    let startX = 0, startY = 0, dx = 0, dragging = false, lockedAxis = null;

    el.addEventListener('touchstart', (e) => {
      if (state.view !== 'slides' || e.touches.length !== 1) return;
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
      dx = 0;
      dragging = false;
      lockedAxis = null;
      img.style.transition = 'none';
    }, { passive: true });

    el.addEventListener('touchmove', (e) => {
      if (state.view !== 'slides' || e.touches.length !== 1) return;
      const curX = e.touches[0].clientX;
      const curY = e.touches[0].clientY;
      dx = curX - startX;
      const dy = curY - startY;
      if (!lockedAxis && (Math.abs(dx) > 10 || Math.abs(dy) > 10)) {
        lockedAxis = Math.abs(dx) > Math.abs(dy) * 1.15 ? 'x' : 'y';
      }
      if (lockedAxis === 'x') {
        dragging = true;
        e.preventDefault();
        const damped = Math.max(-140, Math.min(140, dx * 0.48));
        img.style.transform = `translateX(${damped}px)`;
      }
    }, { passive: false });

    const finishSwipe = () => {
      if (!dragging) {
        img.style.transition = '';
        img.style.transform = '';
        return;
      }
      const moved = dx;
      dragging = false;
      dx = 0;
      justSwiped = true;
      setTimeout(() => { justSwiped = false; }, 250);
      img.style.transition = 'transform 0.16s ease-out';
      img.style.transform = 'translateX(0)';
      setTimeout(() => { img.style.transition = ''; }, 170);

      if (Math.abs(moved) >= 48) {
        if (moved < 0) navigate(1);
        else navigate(-1);
      }
    };

    el.addEventListener('touchend', finishSwipe, { passive: true });
    el.addEventListener('touchcancel', finishSwipe, { passive: true });
  }

  attachSwipe('slide-stage', 'slide-img');
  attachSwipe('zoom-overlay', 'zoom-img');

  renderAll();
})();
