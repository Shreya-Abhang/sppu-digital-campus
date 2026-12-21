/* ==========================================================================
   SPPU Digital Campus — Complete Interactive Application Logic
   Zero-dependency ES6 JavaScript (works on file://, localhost, and Vercel)
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.SPPU_DATA;
  const icon = window.SPPU_ICON;

  const SAVED_KEY = 'sppu_digital_campus_saved_v2';
  const REG_KEY = 'sppu_digital_campus_regs_v1';
  const THEME_KEY = 'sppu_theme_v1';

  const MONTH_NAMES = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  const state = {
    theme: loadString(THEME_KEY, 'light'),
    admissionsTab: 'ug',
    noticeCategory: 'All',
    noticeQuery: '',
    eventCategory: 'All',
    galleryCategory: 'All',
    activeGalleryIndex: 0,
    calYear: 2027,
    calMonth: 0, // January 2027 (0-indexed)
    calSelectedDate: '2027-01-14',
    explorerId: 'loc-main',
    savedIds: loadJson(SAVED_KEY, []),
    registeredEvents: loadJson(REG_KEY, []), // [{eventId, name, dept, timestamp}]
    lastFocusedEl: null,
  };

  /* ----------------------------------------------------------------------
     Storage & Utility Helpers
     ---------------------------------------------------------------------- */
  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      const parsed = raw ? JSON.parse(raw) : fallback;
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function saveJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
    } catch {
      // ignore private mode errors
    }
  }

  function loadString(key, fallback) {
    try {
      return localStorage.getItem(key) || fallback;
    } catch {
      return fallback;
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerHTML = `${icon('checkCircle', 16)} <span>${escapeHtml(message)}</span>`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2700);
  }

  function hydrateStaticIcons() {
    document.querySelectorAll('[data-icon]').forEach((el) => {
      const name = el.getAttribute('data-icon');
      const size = Number(el.getAttribute('data-size')) || 18;
      el.innerHTML = icon(name, size);
    });
  }

  function attachImageFallbacks(scope) {
    (scope || document).querySelectorAll('img[data-fallback]').forEach((img) => {
      img.addEventListener('error', function onErr() {
        const fb = img.getAttribute('data-fallback');
        if (fb && img.getAttribute('src') !== fb) img.setAttribute('src', fb);
        img.removeEventListener('error', onErr);
      });
    });
  }

  /* ----------------------------------------------------------------------
     Dark / Light Theme
     ---------------------------------------------------------------------- */
  function applyTheme(theme) {
    state.theme = theme === 'dark' ? 'dark' : 'light';
    if (state.theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
    }
    const iconEl = document.getElementById('theme-toggle-icon');
    if (iconEl) {
      iconEl.innerHTML = icon(state.theme === 'dark' ? 'sun' : 'moon', 15);
    }
    try {
      localStorage.setItem(THEME_KEY, state.theme);
    } catch {
      // ignore
    }
  }

  /* ----------------------------------------------------------------------
     1. Hero Brief, Stats, Timeline, Highlights
     ---------------------------------------------------------------------- */
  function renderHeroBrief() {
    const container = document.getElementById('hero-brief-list');
    if (!container) return;
    const items = [
      {
        meta: 'Academic Portal',
        title: 'Explore 4 Faculties & 46+ Campus Departments',
        action: () => document.getElementById('faculties')?.scrollIntoView({ behavior: 'smooth' }),
      },
      {
        meta: `Sample Notice · ${DATA.ANNOUNCEMENTS[0].date}`,
        title: DATA.ANNOUNCEMENTS[0].title.replace('Sample Notice: ', ''),
        action: () => openAnnouncementModal(DATA.ANNOUNCEMENTS[0].id),
      },
      {
        meta: `Demo Event · ${DATA.EVENTS[0].month} ${DATA.EVENTS[0].day}`,
        title: DATA.EVENTS[0].title.replace('Sample Seminar: ', ''),
        action: () => openEventModal(DATA.EVENTS[0].id),
      },
      {
        meta: 'Spatial Explorer',
        title: 'Launch Interactive Campus Map & Gallery',
        action: () => document.getElementById('campus-explorer')?.scrollIntoView({ behavior: 'smooth' }),
      },
    ];

    container.innerHTML = items
      .map(
        (it, idx) => `
        <button type="button" class="hero-brief-item" data-brief="${idx}">
          <div>
            <div class="hero-brief-item-meta">${escapeHtml(it.meta)}</div>
            <div class="hero-brief-item-title">${escapeHtml(it.title)}</div>
          </div>
          <span class="hero-brief-arrow">${icon('arrowRight', 15)}</span>
        </button>`
      )
      .join('');

    container.querySelectorAll('[data-brief]').forEach((btn) => {
      btn.addEventListener('click', () => items[Number(btn.dataset.brief)]?.action());
    });
  }

  function renderStats() {
    const grid = document.getElementById('stats-grid');
    if (!grid) return;
    grid.innerHTML = DATA.VERIFIED_STATS.map(
      (s) => `
      <div class="stat-cell">
        <div class="stat-top">
          <div class="stat-icon">${icon(s.icon, 18)}</div>
          <span class="badge ${s.verified ? 'badge-verified' : 'badge-demo'}">${s.verified ? 'Verified' : 'Demo'}</span>
        </div>
        <div class="stat-value">${escapeHtml(s.value)}</div>
        <div class="stat-label">${escapeHtml(s.label)}</div>
        <p class="stat-note">${escapeHtml(s.note)}</p>
      </div>`
    ).join('');
  }

  function renderTimeline() {
    const el = document.getElementById('history-timeline');
    if (!el) return;
    el.innerHTML = DATA.HISTORY_TIMELINE.map(
      (m) => `
      <article class="timeline-item">
        <div class="timeline-year">${escapeHtml(m.year)}</div>
        <h3 class="timeline-title">${escapeHtml(m.title)}</h3>
        <p class="timeline-desc">${escapeHtml(m.desc)}</p>
      </article>`
    ).join('');
  }

  function renderHighlights() {
    const grid = document.getElementById('highlights-grid');
    if (!grid) return;
    grid.innerHTML = DATA.ACADEMIC_HIGHLIGHTS.map(
      (h, idx) => `
      <article class="highlight-card reveal reveal-delay-${idx % 4}">
        <div class="highlight-icon">${icon(h.icon, 21)}</div>
        <h3 class="highlight-title">${escapeHtml(h.title)}</h3>
        <p class="highlight-text">${escapeHtml(h.text)}</p>
      </article>`
    ).join('');
  }

  /* ----------------------------------------------------------------------
     2. Faculties & Departments
     ---------------------------------------------------------------------- */
  function renderFaculties() {
    const grid = document.getElementById('faculties-grid');
    if (!grid) return;
    grid.innerHTML = DATA.FACULTIES.map(
      (f, i) => `
      <article class="faculty-card reveal ${i % 2 === 1 ? 'reveal-delay-1' : ''}">
        <div class="faculty-media">
          <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.imageAlt || f.title)}" loading="lazy" data-fallback="${escapeHtml(f.fallbackImage)}">
          <div class="faculty-media-overlay"></div>
          <div class="faculty-icon-float">${icon(f.icon, 20)}</div>
          <span class="faculty-count-pill">${escapeHtml(f.deptCountLabel)}</span>
        </div>
        <div class="faculty-body">
          <span class="faculty-code">${escapeHtml(f.code)}</span>
          <h3 class="faculty-title">${escapeHtml(f.title)}</h3>
          <p class="faculty-desc">${escapeHtml(f.shortDesc)}</p>
          <p class="faculty-photo-credit">${escapeHtml(f.photoNote)}</p>
          <div class="faculty-tags">
            ${f.highlights.map((h) => `<span class="tag-chip">${escapeHtml(h)}</span>`).join('')}
          </div>
          <div class="faculty-footer">
            <span class="badge badge-navy">${f.departments.length} Units Listed</span>
            <button type="button" class="btn btn-navy btn-sm" data-faculty-id="${escapeHtml(f.id)}">
              Explore Details ${icon('arrowRight', 15)}
            </button>
          </div>
        </div>
      </article>`
    ).join('');

    attachImageFallbacks(grid);
    grid.querySelectorAll('[data-faculty-id]').forEach((btn) => {
      btn.addEventListener('click', () => openFacultyModal(btn.dataset.facultyId));
    });
  }

  /* ----------------------------------------------------------------------
     3. Admissions & Academics Tabs
     ---------------------------------------------------------------------- */
  function renderAdmissions() {
    const tabsWrap = document.getElementById('admissions-tabs');
    const content = document.getElementById('admissions-content');
    if (!tabsWrap || !content) return;

    const keys = Object.keys(DATA.ADMISSIONS_TRACKS);
    tabsWrap.innerHTML = keys
      .map((k) => {
        const track = DATA.ADMISSIONS_TRACKS[k];
        return `<button type="button" role="tab" aria-selected="${state.admissionsTab === k}" class="filter-tab ${state.admissionsTab === k ? 'active' : ''}" data-adm-tab="${k}">${escapeHtml(track.label)}</button>`;
      })
      .join('');

    const active = DATA.ADMISSIONS_TRACKS[state.admissionsTab];
    content.innerHTML = `
      <p style="font-size:0.95rem;line-height:1.7;color:var(--text-secondary);">${escapeHtml(active.intro)}</p>
      <div class="admissions-grid">
        ${active.streams
          .map(
            (s) => `
            <article class="admission-stream-card">
              <span class="badge badge-cyan">${escapeHtml(s.faculty)}</span>
              <h4>${escapeHtml(s.title)}</h4>
              <p>${escapeHtml(s.summary)}</p>
            </article>`
          )
          .join('')}
      </div>
      <ul class="admissions-notes">
        ${active.notes.map((n) => `<li>${icon('info', 15)}<span>${escapeHtml(n)}</span></li>`).join('')}
      </ul>`;

    tabsWrap.querySelectorAll('[data-adm-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.admissionsTab = btn.dataset.admTab;
        renderAdmissions();
      });
    });
  }

  /* ----------------------------------------------------------------------
     4. Smart Notice Board
     ---------------------------------------------------------------------- */
  function renderNoticeFilters() {
    const wrap = document.getElementById('notice-filters');
    if (!wrap) return;
    const cats = ['All', 'Examinations', 'Admissions', 'Circulars', 'Events', 'General'];
    wrap.innerHTML = cats
      .map(
        (c) => `<button type="button" role="tab" aria-selected="${state.noticeCategory === c}" class="filter-tab ${state.noticeCategory === c ? 'active' : ''}" data-notice-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join('');
    wrap.querySelectorAll('[data-notice-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.noticeCategory = btn.dataset.noticeCat;
        renderNoticeFilters();
        renderAnnouncements();
      });
    });
  }

  function renderAnnouncements() {
    const grid = document.getElementById('announcements-grid');
    if (!grid) return;
    const q = state.noticeQuery.trim().toLowerCase();
    const list = DATA.ANNOUNCEMENTS.filter((a) => {
      const catOk = state.noticeCategory === 'All' || a.category === state.noticeCategory;
      const qOk =
        !q ||
        a.title.toLowerCase().includes(q) ||
        a.excerpt.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q);
      return catOk && qOk;
    });

    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">No sample notices match your filter or search query.</div>`;
      return;
    }

    grid.innerHTML = list
      .map((a) => {
        const isSaved = state.savedIds.includes(a.id);
        return `
        <article class="announcement-card">
          <div class="announcement-top">
            <span class="badge badge-cyan">${escapeHtml(a.category)}</span>
            <span class="announcement-date">${escapeHtml(a.date)}</span>
          </div>
          <h3 class="announcement-title">${escapeHtml(a.title)}</h3>
          <p class="announcement-excerpt">${escapeHtml(a.excerpt)}</p>
          <div class="announcement-actions">
            <button type="button" class="btn-link" data-notice-id="${escapeHtml(a.id)}">
              Read Notice ${icon('arrowRight', 15)}
            </button>
            <button type="button" class="bookmark-btn ${isSaved ? 'saved' : ''}" data-save-id="${escapeHtml(a.id)}" aria-label="${isSaved ? 'Remove bookmark' : 'Bookmark notice'}" title="${isSaved ? 'Bookmarked' : 'Bookmark notice'}">
              ${icon(isSaved ? 'bookmarkFilled' : 'bookmark', 15)}
            </button>
          </div>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('[data-notice-id]').forEach((b) =>
      b.addEventListener('click', () => openAnnouncementModal(b.dataset.noticeId))
    );
    grid.querySelectorAll('[data-save-id]').forEach((b) =>
      b.addEventListener('click', () => toggleSaved(b.dataset.saveId))
    );
  }

  /* ----------------------------------------------------------------------
     5. Events & Workshops + Frontend Demo Registration
     ---------------------------------------------------------------------- */
  function isEventRegistered(eventId) {
    return state.registeredEvents.some((r) => r.eventId === eventId);
  }

  function renderEventFilters() {
    const wrap = document.getElementById('event-filters');
    if (!wrap) return;
    const cats = ['All', ...new Set(DATA.EVENTS.map((e) => e.category))];
    wrap.innerHTML = cats
      .map(
        (c) => `<button type="button" role="tab" aria-selected="${state.eventCategory === c}" class="filter-tab ${state.eventCategory === c ? 'active' : ''}" data-event-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join('');
    wrap.querySelectorAll('[data-event-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.eventCategory = btn.dataset.eventCat;
        renderEventFilters();
        renderEvents();
      });
    });
  }

  function renderEvents() {
    const grid = document.getElementById('events-grid');
    if (!grid) return;
    const list = DATA.EVENTS.filter((e) => state.eventCategory === 'All' || e.category === state.eventCategory);
    grid.innerHTML = list
      .map((e) => {
        const reg = isEventRegistered(e.id);
        return `
        <article class="event-card">
          <div class="event-date-box">
            <span class="event-month">${escapeHtml(e.month)}</span>
            <span class="event-day">${escapeHtml(e.day)}</span>
            <span class="event-year">${escapeHtml(e.year)}</span>
          </div>
          <div>
            <div class="event-meta">
              <span class="badge badge-gold">${escapeHtml(e.category)}</span>
              <span class="badge badge-demo">Demo</span>
            </div>
            <h3 class="event-title">${escapeHtml(e.title)}</h3>
            <p class="event-desc">${escapeHtml(e.desc)}</p>
            <div class="event-details">
              <span>${icon('clock', 14)} ${escapeHtml(e.time)}</span>
              <span>${icon('mapPin', 14)} ${escapeHtml(e.venue)}</span>
            </div>
            <div class="event-actions">
              <button type="button" class="btn btn-outline btn-sm" data-event-id="${escapeHtml(e.id)}">Details</button>
              <button type="button" class="btn ${reg ? 'btn-gold' : 'btn-navy'} btn-sm" data-reg-id="${escapeHtml(e.id)}">
                ${icon(reg ? 'check' : 'calendar', 14)}
                ${reg ? 'Registered (Demo)' : 'Register (Demo)'}
              </button>
            </div>
          </div>
        </article>`;
      })
      .join('');

    grid.querySelectorAll('[data-event-id]').forEach((b) =>
      b.addEventListener('click', () => openEventModal(b.dataset.eventId))
    );
    grid.querySelectorAll('[data-reg-id]').forEach((b) =>
      b.addEventListener('click', () => openEventRegistrationModal(b.dataset.regId))
    );
  }

  /* ----------------------------------------------------------------------
     6. Interactive Monthly Academic Calendar
     ---------------------------------------------------------------------- */
  function formatIsoDate(y, m, d) {
    return `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  }

  function renderCalendar() {
    const label = document.getElementById('cal-month-label');
    const daysWrap = document.getElementById('calendar-days');
    if (!label || !daysWrap) return;

    const y = state.calYear;
    const m = state.calMonth;
    label.textContent = `${MONTH_NAMES[m]} ${y}`;

    const firstWeekday = new Date(y, m, 1).getDay();
    const totalDays = new Date(y, m + 1, 0).getDate();

    let cells = '';
    for (let i = 0; i < firstWeekday; i++) {
      cells += `<span class="calendar-day empty" aria-hidden="true"></span>`;
    }
    for (let d = 1; d <= totalDays; d++) {
      const iso = formatIsoDate(y, m, d);
      const hasEv = DATA.CALENDAR_EVENTS.some((ev) => ev.date === iso);
      const selected = state.calSelectedDate === iso;
      cells += `
        <button
          type="button"
          class="calendar-day ${hasEv ? 'has-event' : ''} ${selected ? 'selected' : ''}"
          data-cal-date="${iso}"
          aria-label="${MONTH_NAMES[m]} ${d}, ${y}${hasEv ? ' — has event' : ''}"
        >
          <span>${d}</span>
          ${hasEv ? '<span class="calendar-dot" aria-hidden="true"></span>' : ''}
        </button>`;
    }
    daysWrap.innerHTML = cells;

    daysWrap.querySelectorAll('[data-cal-date]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.calSelectedDate = btn.dataset.calDate;
        renderCalendar();
      });
    });

    renderCalendarSidebar();
  }

  function renderCalendarSidebar() {
    const title = document.getElementById('cal-selected-date');
    const sub = document.getElementById('cal-selected-sub');
    const list = document.getElementById('cal-selected-events');
    if (!title || !sub || !list) return;

    const monthPrefix = `${state.calYear}-${String(state.calMonth + 1).padStart(2, '0')}`;
    const exact = DATA.CALENDAR_EVENTS.filter((e) => e.date === state.calSelectedDate);
    const inMonth = DATA.CALENDAR_EVENTS.filter((e) => e.date.startsWith(monthPrefix));

    if (exact.length > 0) {
      title.textContent = state.calSelectedDate;
      sub.textContent = `${exact.length} item(s) scheduled on this date.`;
      list.innerHTML = exact
        .map(
          (ev) => `
          <div class="cal-event-item">
            <span class="badge ${ev.category === 'Commemoration' ? 'badge-verified' : 'badge-demo'}">${escapeHtml(ev.category)}</span>
            <strong>${escapeHtml(ev.title)}</strong>
            <p>${escapeHtml(ev.desc)}</p>
          </div>`
        )
        .join('');
    } else {
      title.textContent = `${MONTH_NAMES[state.calMonth]} ${state.calYear}`;
      sub.textContent = inMonth.length
        ? 'Showing all sample highlights for this month (no item on selected date).'
        : 'No illustrative entries scheduled for this month.';
      list.innerHTML = inMonth.length
        ? inMonth
            .map(
              (ev) => `
              <div class="cal-event-item">
                <span class="badge ${ev.category === 'Commemoration' ? 'badge-verified' : 'badge-demo'}">${escapeHtml(ev.date)}</span>
                <strong>${escapeHtml(ev.title)}</strong>
                <p>${escapeHtml(ev.desc)}</p>
              </div>`
            )
            .join('')
        : `<div class="empty-state" style="margin-top:0.85rem;padding:1.5rem;">Try navigating between December 2026 and March 2027.</div>`;
    }
  }

  /* ----------------------------------------------------------------------
     7. Facilities & Premium Photo Gallery (Filtered + Next/Prev Lightbox)
     ---------------------------------------------------------------------- */
  function renderFacilities() {
    const grid = document.getElementById('facilities-grid');
    if (!grid) return;
    grid.innerHTML = DATA.FACILITIES.map(
      (f, idx) => `
      <article class="facility-card reveal reveal-delay-${idx % 3}">
        <div class="facility-card-img">
          <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.alt)}" loading="lazy" data-fallback="assets/images/campus-main-2.jpg">
        </div>
        <div class="facility-card-body">
          <div class="facility-card-top">
            <span class="badge badge-navy">${escapeHtml(f.tag)}</span>
            <span style="color:var(--gold-500);">${icon(f.icon, 18)}</span>
          </div>
          <h3>${escapeHtml(f.title)}</h3>
          <p>${escapeHtml(f.desc)}</p>
          <span class="facility-credit">${escapeHtml(f.credit)}</span>
        </div>
      </article>`
    ).join('');
    attachImageFallbacks(grid);
  }

  function getFilteredGallery() {
    return DATA.GALLERY_ITEMS.filter(
      (g) => state.galleryCategory === 'All' || g.category === state.galleryCategory
    );
  }

  function renderGalleryFilters() {
    const wrap = document.getElementById('gallery-filters');
    if (!wrap) return;
    const cats = ['All', ...new Set(DATA.GALLERY_ITEMS.map((g) => g.category))];
    wrap.innerHTML = cats
      .map(
        (c) => `<button type="button" role="tab" aria-selected="${state.galleryCategory === c}" class="filter-tab ${state.galleryCategory === c ? 'active' : ''}" data-gal-cat="${escapeHtml(c)}">${escapeHtml(c)}</button>`
      )
      .join('');
    wrap.querySelectorAll('[data-gal-cat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.galleryCategory = btn.dataset.galCat;
        renderGalleryFilters();
        renderGallery();
      });
    });
  }

  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;
    const list = getFilteredGallery();
    grid.innerHTML = list
      .map(
        (g, idx) => `
        <button type="button" class="gallery-item ${state.galleryCategory === 'All' ? escapeHtml(g.layout) : 'third'}" data-gal-idx="${idx}">
          <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" loading="lazy" data-fallback="assets/images/campus-main-2.jpg">
          <div class="gallery-caption">
            <span class="gallery-caption-kicker">${escapeHtml(g.kicker)}</span>
            <h3 class="gallery-caption-title">${escapeHtml(g.title)}</h3>
            <p class="gallery-caption-sub">${escapeHtml(g.subtitle)}</p>
          </div>
        </button>`
      )
      .join('');
    attachImageFallbacks(grid);
    grid.querySelectorAll('[data-gal-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeGalleryIndex = Number(btn.dataset.galIdx);
        renderLightboxContent();
        openModal('detail-modal', true);
      });
    });
  }

  function renderLightboxContent() {
    const list = getFilteredGallery();
    if (!list.length) return;
    const idx = ((state.activeGalleryIndex % list.length) + list.length) % list.length;
    state.activeGalleryIndex = idx;
    const g = list[idx];
    const content = document.getElementById('detail-modal-content');
    content.innerHTML = `
      <div class="lightbox-stage">
        <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" class="lightbox-img">
        <button type="button" class="lightbox-nav-btn prev" id="lb-prev" aria-label="Previous photo">
          ${icon('chevronLeft', 22)}
        </button>
        <button type="button" class="lightbox-nav-btn next" id="lb-next" aria-label="Next photo">
          ${icon('chevronRight', 22)}
        </button>
      </div>
      <div class="lightbox-meta">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:1rem;">
          <span style="font-size:0.7rem;letter-spacing:0.14em;text-transform:uppercase;color:#d8bc82;font-weight:700;">
            ${escapeHtml(g.kicker)}
          </span>
          <span style="font-size:0.76rem;color:rgba(244,246,250,0.7);">${idx + 1} / ${list.length}</span>
        </div>
        <h3>${escapeHtml(g.title)}</h3>
        <p>${escapeHtml(g.subtitle)}</p>
        <p style="margin-top:0.5rem;font-size:0.74rem;color:rgba(244,246,250,0.62);">
          Authentic SPPU Photo &middot; Credit: ${escapeHtml(g.credit)}
        </p>
      </div>`;

    document.getElementById('lb-prev')?.addEventListener('click', () => {
      state.activeGalleryIndex -= 1;
      renderLightboxContent();
    });
    document.getElementById('lb-next')?.addEventListener('click', () => {
      state.activeGalleryIndex += 1;
      renderLightboxContent();
    });
  }

  /* ----------------------------------------------------------------------
     8. Interactive Campus Explorer
     ---------------------------------------------------------------------- */
  function renderExplorer() {
    const pinsWrap = document.getElementById('explorer-pins');
    const detail = document.getElementById('explorer-detail');
    const pills = document.getElementById('explorer-pills');
    if (!pinsWrap || !detail || !pills) return;

    pinsWrap.innerHTML = DATA.CAMPUS_LOCATIONS.map(
      (loc) => `
      <button
        type="button"
        class="map-pin-btn ${state.explorerId === loc.id ? 'active' : ''}"
        style="left:${loc.x}%;top:${loc.y}%;"
        data-loc-id="${escapeHtml(loc.id)}"
        aria-label="${escapeHtml(loc.name)}"
      >
        <span class="map-pin-circle">${icon(loc.icon, 17)}</span>
        <span class="map-pin-tag">${escapeHtml(loc.code)} · ${escapeHtml(loc.name.split('(')[0].trim())}</span>
      </button>`
    ).join('');

    const active = DATA.CAMPUS_LOCATIONS.find((l) => l.id === state.explorerId) || DATA.CAMPUS_LOCATIONS[0];
    detail.innerHTML = `
      <div class="explorer-card-media">
        <img src="${escapeHtml(active.image)}" alt="${escapeHtml(active.name)}" data-fallback="assets/images/campus-main-2.jpg">
      </div>
      <div class="explorer-card-body">
        <span class="badge badge-gold">${escapeHtml(active.zone)} · Pin ${escapeHtml(active.code)}</span>
        <h3>${escapeHtml(active.name)}</h3>
        <p>${escapeHtml(active.summary)}</p>
        <div class="faculty-tags" style="margin-bottom:0;">
          ${active.highlights.map((h) => `<span class="tag-chip">${escapeHtml(h)}</span>`).join('')}
        </div>
      </div>`;
    attachImageFallbacks(detail);

    pills.innerHTML = DATA.CAMPUS_LOCATIONS.map(
      (loc) => `<button type="button" class="filter-tab ${state.explorerId === loc.id ? 'active' : ''}" data-loc-id="${escapeHtml(loc.id)}">${escapeHtml(loc.code)} · ${escapeHtml(loc.name.split(' ')[0])}</button>`
    ).join('');

    document.querySelectorAll('[data-loc-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.explorerId = btn.dataset.locId;
        renderExplorer();
      });
    });
  }

  /* ----------------------------------------------------------------------
     9. Student Corner & Demo Student Dashboard
     ---------------------------------------------------------------------- */
  function renderResources() {
    const grid = document.getElementById('resources-grid');
    if (!grid) return;
    grid.innerHTML = DATA.STUDENT_RESOURCES.map(
      (r, idx) => `
      <article class="resource-card reveal reveal-delay-${idx % 3}">
        <div class="resource-icon-row">
          <div class="resource-icon">${icon(r.icon, 20)}</div>
          <span class="badge ${escapeHtml(r.badgeClass)}">${escapeHtml(r.badge)}</span>
        </div>
        <h3 class="resource-title">${escapeHtml(r.title)}</h3>
        <p class="resource-desc">${escapeHtml(r.desc)}</p>
        <a class="btn-link" href="${escapeHtml(r.url)}" ${r.internal ? '' : 'target="_blank" rel="noopener noreferrer"'}>
          ${escapeHtml(r.actionLabel)} ${icon(r.internal ? 'arrowRight' : 'externalLink', 15)}
        </a>
      </article>`
    ).join('');
  }

  function renderDashboard() {
    const statsWrap = document.getElementById('dashboard-stats');
    const gridWrap = document.getElementById('dashboard-grid');
    if (!statsWrap || !gridWrap) return;

    const kpis = [
      { icon: 'bookmark', val: state.savedIds.length, label: 'Saved Notices' },
      { icon: 'calendar', val: state.registeredEvents.length, label: 'Demo Event Registrations' },
      { icon: 'bell', val: DATA.ANNOUNCEMENTS.length, label: 'Sample Notices Available' },
      { icon: 'bookOpen', val: DATA.FACULTIES.length, label: 'Academic Faculties' },
    ];

    statsWrap.innerHTML = kpis
      .map(
        (k) => `
        <div class="dash-kpi">
          <div class="dash-kpi-icon">${icon(k.icon, 20)}</div>
          <div>
            <div class="dash-kpi-val">${k.val}</div>
            <div class="dash-kpi-label">${escapeHtml(k.label)}</div>
          </div>
        </div>`
      )
      .join('');

    const savedNotices = state.savedIds
      .map((id) => DATA.ANNOUNCEMENTS.find((a) => a.id === id))
      .filter(Boolean);

    const regItems = state.registeredEvents
      .map((r) => ({ ...r, event: DATA.EVENTS.find((e) => e.id === r.eventId) }))
      .filter((x) => x.event);

    const nextCal = DATA.CALENDAR_EVENTS.slice(0, 3);

    gridWrap.innerHTML = `
      <div class="dash-panel">
        <div class="dash-panel-head">
          <h3>Saved Notices</h3>
          <span class="badge badge-demo">${savedNotices.length}</span>
        </div>
        ${
          savedNotices.length
            ? savedNotices
                .map(
                  (a) => `<button type="button" class="dash-mini-item" data-dash-notice="${escapeHtml(a.id)}"><strong>${escapeHtml(a.title)}</strong><span>${escapeHtml(a.category)} · ${escapeHtml(a.date)}</span></button>`
                )
                .join('')
            : `<p style="font-size:0.84rem;color:var(--text-muted);">No notices bookmarked yet. Click the bookmark icon on any notice above.</p>`
        }
      </div>

      <div class="dash-panel">
        <div class="dash-panel-head">
          <h3>Registered Events (Demo)</h3>
          <span class="badge badge-gold">${regItems.length}</span>
        </div>
        ${
          regItems.length
            ? regItems
                .map(
                  (r) => `<button type="button" class="dash-mini-item" data-dash-event="${escapeHtml(r.event.id)}"><strong>${escapeHtml(r.event.title)}</strong><span>${escapeHtml(r.event.month)} ${escapeHtml(r.event.day)} · Attendee: ${escapeHtml(r.name)}</span></button>`
                )
                .join('')
            : `<p style="font-size:0.84rem;color:var(--text-muted);">No demo registrations yet. Click &ldquo;Register (Demo)&rdquo; on any event above.</p>`
        }
      </div>

      <div class="dash-panel">
        <div class="dash-panel-head">
          <h3>Calendar Preview</h3>
          <a href="#calendar" class="btn-link" style="font-size:0.78rem;">Open ${icon('arrowRight', 13)}</a>
        </div>
        ${nextCal
          .map(
            (c) => `<div class="dash-mini-item"><strong>${escapeHtml(c.title)}</strong><span>${escapeHtml(c.date)} · ${escapeHtml(c.category)}</span></div>`
          )
          .join('')}
      </div>`;

    gridWrap.querySelectorAll('[data-dash-notice]').forEach((b) =>
      b.addEventListener('click', () => openAnnouncementModal(b.dataset.dashNotice))
    );
    gridWrap.querySelectorAll('[data-dash-event]').forEach((b) =>
      b.addEventListener('click', () => openEventModal(b.dataset.dashEvent))
    );
  }

  /* ----------------------------------------------------------------------
     Saved Bookmarks & Drawers
     ---------------------------------------------------------------------- */
  function toggleSaved(id) {
    const idx = state.savedIds.indexOf(id);
    if (idx === -1) {
      state.savedIds.push(id);
      showToast('Bookmarked locally in browser');
    } else {
      state.savedIds.splice(idx, 1);
      showToast('Removed from bookmarks');
    }
    saveJson(SAVED_KEY, state.savedIds);
    updateSavedBadge();
    renderAnnouncements();
    renderDashboard();
    renderSavedDrawer();
  }

  function updateSavedBadge() {
    const badge = document.getElementById('saved-count-badge');
    if (!badge) return;
    const total = state.savedIds.length + state.registeredEvents.length;
    badge.hidden = total === 0;
    badge.textContent = String(total);
  }

  function renderSavedDrawer() {
    const body = document.getElementById('saved-drawer-body');
    if (!body) return;
    const noticeItems = state.savedIds
      .map((id) => DATA.ANNOUNCEMENTS.find((a) => a.id === id))
      .filter(Boolean);
    const regItems = state.registeredEvents
      .map((r) => ({ ...r, event: DATA.EVENTS.find((e) => e.id === r.eventId) }))
      .filter((x) => x.event);

    if (!noticeItems.length && !regItems.length) {
      body.innerHTML = `<div class="empty-state"><p style="font-weight:600;margin-bottom:0.3rem;">Nothing saved yet</p><p style="font-size:0.83rem;">Bookmark notices or register for demo events to see them here.</p></div>`;
      return;
    }

    body.innerHTML = `
      ${noticeItems
        .map(
          (a) => `
          <div class="saved-item-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-cyan">Saved Notice</span>
              <button type="button" data-unsave="${escapeHtml(a.id)}" aria-label="Remove bookmark">${icon('x', 15)}</button>
            </div>
            <h4>${escapeHtml(a.title)}</h4>
            <p>${escapeHtml(a.date)}</p>
          </div>`
        )
        .join('')}
      ${regItems
        .map(
          (r) => `
          <div class="saved-item-card">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span class="badge badge-gold">Registered (Demo)</span>
              <button type="button" data-unreg="${escapeHtml(r.eventId)}" aria-label="Cancel demo registration">${icon('x', 15)}</button>
            </div>
            <h4>${escapeHtml(r.event.title)}</h4>
            <p>${escapeHtml(r.event.month)} ${escapeHtml(r.event.day)} · ${escapeHtml(r.name)}</p>
          </div>`
        )
        .join('')}`;

    body.querySelectorAll('[data-unsave]').forEach((b) =>
      b.addEventListener('click', () => toggleSaved(b.dataset.unsave))
    );
    body.querySelectorAll('[data-unreg]').forEach((b) =>
      b.addEventListener('click', () => {
        state.registeredEvents = state.registeredEvents.filter((x) => x.eventId !== b.dataset.unreg);
        saveJson(REG_KEY, state.registeredEvents);
        updateSavedBadge();
        renderEvents();
        renderDashboard();
        renderSavedDrawer();
        showToast('Demo registration removed');
      })
    );
  }

  /* ----------------------------------------------------------------------
     Modals & Drawers
     ---------------------------------------------------------------------- */
  function openModal(modalId, isLightbox = false) {
    state.lastFocusedEl = document.activeElement;
    const modal = document.getElementById(modalId);
    if (!modal) return;
    if (modalId === 'detail-modal') {
      document.getElementById('detail-modal-panel')?.classList.toggle('lightbox', isLightbox);
    }
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
  }

  function closeModals() {
    document.querySelectorAll('.modal-backdrop.open').forEach((m) => {
      m.classList.remove('open');
      m.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('modal-open');
    if (state.lastFocusedEl && typeof state.lastFocusedEl.focus === 'function') {
      state.lastFocusedEl.focus();
    }
  }

  function openFacultyModal(facultyId) {
    const f = DATA.FACULTIES.find((x) => x.id === facultyId);
    if (!f) return;
    const content = document.getElementById('detail-modal-content');
    content.innerHTML = `
      <div class="modal-scroll">
        <div class="modal-hero-img">
          <img src="${escapeHtml(f.image)}" alt="${escapeHtml(f.title)}" data-fallback="${escapeHtml(f.fallbackImage)}">
          <div class="modal-hero-caption">
            <span class="badge badge-gold" style="margin-bottom:0.45rem;">${escapeHtml(f.code)}</span>
            <h2>${escapeHtml(f.title)}</h2>
          </div>
        </div>
        <div class="modal-body">
          <div class="modal-meta-row">
            <span class="badge badge-verified">Public Faculty Structure</span>
            ${f.programs.map((p) => `<span class="badge badge-navy">${escapeHtml(p)}</span>`).join('')}
          </div>
          <p style="font-size:0.94rem;line-height:1.7;color:var(--text-secondary);margin-bottom:1.1rem;">${escapeHtml(f.overview)}</p>
          <div class="dept-filter-wrap">
            ${icon('search', 15)}
            <input type="search" class="dept-filter-input" id="modal-dept-filter" placeholder="Filter departments in this faculty...">
          </div>
          <ul class="dept-list" id="modal-dept-list">
            ${f.departments.map((d) => `<li class="dept-item">${icon('building', 15)}<span>${escapeHtml(d)}</span></li>`).join('')}
          </ul>
          <p style="margin-top:1rem;font-size:0.76rem;color:var(--text-muted);">${escapeHtml(f.verifiedNote)}</p>
        </div>
      </div>
      <div class="modal-footer">
        <span style="font-size:0.78rem;color:var(--text-muted);">Independent Educational Summary</span>
        <a href="https://www.unipune.ac.in" target="_blank" rel="noopener noreferrer" class="btn btn-navy btn-sm">
          Official Directory ${icon('externalLink', 14)}
        </a>
      </div>`;
    attachImageFallbacks(content);
    const input = document.getElementById('modal-dept-filter');
    const listEl = document.getElementById('modal-dept-list');
    input?.addEventListener('input', () => {
      const t = input.value.trim().toLowerCase();
      const filtered = f.departments.filter((d) => d.toLowerCase().includes(t));
      listEl.innerHTML = filtered.length
        ? filtered.map((d) => `<li class="dept-item">${icon('building', 15)}<span>${escapeHtml(d)}</span></li>`).join('')
        : `<li class="dept-item" style="grid-column:1/-1;">No matching departments found.</li>`;
    });
    openModal('detail-modal', false);
  }

  function openAnnouncementModal(noticeId) {
    const a = DATA.ANNOUNCEMENTS.find((x) => x.id === noticeId);
    if (!a) return;
    const isSaved = state.savedIds.includes(a.id);
    const content = document.getElementById('detail-modal-content');
    content.innerHTML = `
      <div class="modal-scroll">
        <div class="modal-body" style="padding-top:2.1rem;">
          <div class="modal-meta-row">
            <span class="badge badge-cyan">${escapeHtml(a.category)}</span>
            <span class="badge badge-demo">Sample / Demo Notice</span>
            <span style="font-size:0.79rem;color:var(--text-muted);font-weight:600;">${escapeHtml(a.date)}</span>
          </div>
          <h2 style="font-family:var(--font-display);font-size:1.75rem;line-height:1.2;color:var(--text-heading);margin-bottom:0.35rem;">${escapeHtml(a.title)}</h2>
          <p style="font-size:0.77rem;color:var(--text-muted);margin-bottom:1.1rem;">Reference ID: <strong>${escapeHtml(a.refCode)}</strong></p>
          <div style="display:flex;flex-direction:column;gap:0.85rem;font-size:0.94rem;line-height:1.7;color:var(--text-secondary);">
            ${a.body.map((p) => `<p>${escapeHtml(p)}</p>`).join('')}
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn ${isSaved ? 'btn-gold' : 'btn-outline'} btn-sm" id="modal-save-notice">
          ${icon(isSaved ? 'bookmarkFilled' : 'bookmark', 14)}
          ${isSaved ? 'Bookmarked' : 'Bookmark Notice'}
        </button>
        <a href="https://www.unipune.ac.in" target="_blank" rel="noopener noreferrer" class="btn btn-navy btn-sm">
          Official Notices ${icon('externalLink', 14)}
        </a>
      </div>`;
    document.getElementById('modal-save-notice')?.addEventListener('click', () => {
      toggleSaved(a.id);
      openAnnouncementModal(a.id);
    });
    openModal('detail-modal', false);
  }

  function openEventModal(eventId) {
    const e = DATA.EVENTS.find((x) => x.id === eventId);
    if (!e) return;
    const reg = isEventRegistered(e.id);
    const content = document.getElementById('detail-modal-content');
    content.innerHTML = `
      <div class="modal-scroll">
        <div class="modal-body" style="padding-top:2.1rem;">
          <div class="modal-meta-row">
            <span class="badge badge-gold">${escapeHtml(e.category)}</span>
            <span class="badge badge-demo">Illustrative Demo Event</span>
          </div>
          <h2 style="font-family:var(--font-display);font-size:1.8rem;line-height:1.2;color:var(--text-heading);margin-bottom:0.8rem;">${escapeHtml(e.title)}</h2>
          <div class="event-details" style="margin-bottom:1.1rem;font-size:0.86rem;color:var(--text-primary);">
            <span>${icon('calendar', 15)} <strong>${escapeHtml(e.month)} ${escapeHtml(e.day)}, ${escapeHtml(e.year)}</strong></span>
            <span>${icon('clock', 15)} ${escapeHtml(e.time)}</span>
            <span>${icon('mapPin', 15)} ${escapeHtml(e.venue)}</span>
          </div>
          <p style="font-size:0.94rem;line-height:1.7;color:var(--text-secondary);margin-bottom:1.1rem;">${escapeHtml(e.desc)}</p>
          <ul class="vm-list">${e.highlights.map((h) => `<li>${icon('checkCircle', 16)}<span>${escapeHtml(h)}</span></li>`).join('')}</ul>
        </div>
      </div>
      <div class="modal-footer">
        <button type="button" class="btn ${reg ? 'btn-gold' : 'btn-navy'} btn-sm" id="modal-open-reg">
          ${icon(reg ? 'check' : 'calendar', 14)} ${reg ? 'View / Cancel Registration' : 'Register (Frontend Demo)'}
        </button>
        <span style="font-size:0.76rem;color:var(--text-muted);">No server data transmitted</span>
      </div>`;
    document.getElementById('modal-open-reg')?.addEventListener('click', () => openEventRegistrationModal(e.id));
    openModal('detail-modal', false);
  }

  function openEventRegistrationModal(eventId) {
    const e = DATA.EVENTS.find((x) => x.id === eventId);
    if (!e) return;
    const existing = state.registeredEvents.find((r) => r.eventId === eventId);
    const content = document.getElementById('detail-modal-content');

    if (existing) {
      content.innerHTML = `
        <div class="modal-body" style="padding-top:2.2rem;">
          <span class="badge badge-verified" style="margin-bottom:0.7rem;">Frontend Demo Confirmed</span>
          <h2 style="font-family:var(--font-display);font-size:1.65rem;color:var(--text-heading);margin-bottom:0.5rem;">Already Registered (Local Demo)</h2>
          <p style="color:var(--text-secondary);font-size:0.92rem;margin-bottom:1rem;">
            <strong>${escapeHtml(e.title)}</strong><br>
            Name: ${escapeHtml(existing.name)} &middot; Department: ${escapeHtml(existing.dept)}
          </p>
          <p style="font-size:0.8rem;color:var(--text-muted);">Stored strictly in your browser&rsquo;s <code>localStorage</code> for demonstration.</p>
        </div>
        <div class="modal-footer">
          <button type="button" class="btn btn-outline btn-sm" id="cancel-reg-btn">Cancel Demo Registration</button>
          <button type="button" class="btn btn-navy btn-sm" id="done-reg-btn">Close</button>
        </div>`;
      document.getElementById('cancel-reg-btn')?.addEventListener('click', () => {
        state.registeredEvents = state.registeredEvents.filter((r) => r.eventId !== eventId);
        saveJson(REG_KEY, state.registeredEvents);
        updateSavedBadge();
        renderEvents();
        renderDashboard();
        closeModals();
        showToast('Demo registration cancelled');
      });
      document.getElementById('done-reg-btn')?.addEventListener('click', closeModals);
      openModal('detail-modal', false);
      return;
    }

    content.innerHTML = `
      <div class="modal-body" style="padding-top:2.1rem;">
        <span class="badge badge-demo" style="margin-bottom:0.65rem;">Frontend-Only Demo Registration</span>
        <h2 style="font-family:var(--font-display);font-size:1.65rem;color:var(--text-heading);margin-bottom:0.35rem;">${escapeHtml(e.title)}</h2>
        <p style="font-size:0.85rem;color:var(--text-muted);margin-bottom:1.2rem;">
          ${escapeHtml(e.month)} ${escapeHtml(e.day)}, ${escapeHtml(e.year)} &middot; ${escapeHtml(e.venue)}. No real seat is booked and no data leaves your browser.
        </p>
        <form id="demo-reg-form">
          <div class="form-group">
            <label for="reg-name">Student Name</label>
            <input type="text" id="reg-name" placeholder="Enter your name" required>
          </div>
          <div class="form-group">
            <label for="reg-dept">Department / Stream</label>
            <input type="text" id="reg-dept" placeholder="e.g. Computer Science (BCS)" required>
          </div>
          <button type="submit" class="btn btn-gold" style="width:100%;">Confirm Demo Registration</button>
          <div id="reg-err" class="form-feedback error" hidden></div>
        </form>
      </div>`;

    document.getElementById('demo-reg-form')?.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const name = document.getElementById('reg-name').value.trim();
      const dept = document.getElementById('reg-dept').value.trim();
      const err = document.getElementById('reg-err');
      if (name.length < 2 || dept.length < 2) {
        err.textContent = 'Please enter both your name and department.';
        err.hidden = false;
        return;
      }
      state.registeredEvents.push({ eventId, name, dept, timestamp: Date.now() });
      saveJson(REG_KEY, state.registeredEvents);
      updateSavedBadge();
      renderEvents();
      renderDashboard();
      closeModals();
      showToast('Demo registration saved locally!');
    });

    openModal('detail-modal', false);
  }

  function openDrawer(drawerId, backdropId) {
    closeAllDrawers();
    document.getElementById(backdropId)?.classList.add('open');
    const drawer = document.getElementById(drawerId);
    if (drawer) {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
    }
    document.body.classList.add('modal-open');
  }

  function closeAllDrawers() {
    document.querySelectorAll('.drawer-backdrop.open').forEach((b) => b.classList.remove('open'));
    document.querySelectorAll('.drawer-panel.open').forEach((d) => {
      d.classList.remove('open');
      d.setAttribute('aria-hidden', 'true');
    });
    document.body.classList.remove('modal-open');
  }

  /* ----------------------------------------------------------------------
     Global Search Palette
     ---------------------------------------------------------------------- */
  let searchIndex = [];
  function buildSearchIndex() {
    const items = [
      { type: 'Section', badge: 'badge-navy', title: 'About SPPU & History', sub: 'Founded 1949, 411 acres, vision & mission', go: '#about' },
      { type: 'Section', badge: 'badge-navy', title: 'Admissions & Academics', sub: 'UG, PG, Ph.D. pathways & official links', go: '#admissions' },
      { type: 'Section', badge: 'badge-navy', title: 'Academic Calendar', sub: 'Interactive monthly calendar & sample dates', go: '#calendar' },
      { type: 'Section', badge: 'badge-navy', title: 'Interactive Campus Explorer', sub: 'Clickable schematic campus map', go: '#campus-explorer' },
      { type: 'Section', badge: 'badge-gold', title: 'Digital University Prospectus', sub: 'Printable brochure (Save as PDF)', go: '#prospectus' },
      { type: 'Section', badge: 'badge-demo', title: 'Student Dashboard', sub: 'Saved notices, registrations & calendar preview', go: '#dashboard' },
    ];
    DATA.FACULTIES.forEach((f) => {
      items.push({ type: 'Faculty', badge: 'badge-navy', title: f.title, sub: `${f.departments.length} representative units`, action: () => openFacultyModal(f.id) });
      f.departments.forEach((d) =>
        items.push({ type: 'Department', badge: 'badge-cyan', title: d, sub: f.title, action: () => openFacultyModal(f.id) })
      );
    });
    DATA.ANNOUNCEMENTS.forEach((a) =>
      items.push({ type: 'Sample Notice', badge: 'badge-demo', title: a.title, sub: `${a.category} · ${a.date}`, action: () => openAnnouncementModal(a.id) })
    );
    DATA.EVENTS.forEach((e) =>
      items.push({ type: 'Demo Event', badge: 'badge-gold', title: e.title, sub: `${e.month} ${e.day}, ${e.year} · ${e.venue}`, action: () => openEventModal(e.id) })
    );
    DATA.FACILITIES.forEach((fac) =>
      items.push({ type: 'Facility', badge: 'badge-verified', title: fac.title, sub: fac.desc, go: '#facilities' })
    );
    DATA.STUDENT_RESOURCES.forEach((r) =>
      items.push({
        type: 'Resource',
        badge: 'badge-verified',
        title: r.title,
        sub: r.desc,
        action: () => (r.internal ? document.querySelector(r.url)?.scrollIntoView({ behavior: 'smooth' }) : window.open(r.url, '_blank', 'noopener,noreferrer')),
      })
    );
    return items;
  }

  function renderGlobalSearch(query) {
    const out = document.getElementById('global-search-results');
    if (!out) return;
    const q = query.trim().toLowerCase();
    const matches = q
      ? searchIndex.filter((i) => i.title.toLowerCase().includes(q) || i.sub.toLowerCase().includes(q) || i.type.toLowerCase().includes(q))
      : searchIndex.slice(0, 9);

    if (!matches.length) {
      out.innerHTML = `<div class="empty-state" style="padding:2rem;">No results found for &ldquo;${escapeHtml(query)}&rdquo;.</div>`;
      return;
    }

    out.innerHTML = matches
      .slice(0, 15)
      .map(
        (m, idx) => `
        <button type="button" class="search-result-btn" data-s-idx="${idx}">
          <div style="min-width:0;">
            <div class="search-result-title">${escapeHtml(m.title)}</div>
            <div class="search-result-sub">${escapeHtml(m.sub)}</div>
          </div>
          <span class="badge ${escapeHtml(m.badge)}">${escapeHtml(m.type)}</span>
        </button>`
      )
      .join('');

    out.querySelectorAll('[data-s-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const item = matches[Number(btn.dataset.sIdx)];
        closeModals();
        if (item.action) item.action();
        else if (item.go) document.querySelector(item.go)?.scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  function openSearchPalette() {
    openModal('search-modal', false);
    const input = document.getElementById('global-search-input');
    if (input) {
      input.value = '';
      renderGlobalSearch('');
      setTimeout(() => input.focus(), 50);
    }
  }

  /* ----------------------------------------------------------------------
     Contact Form + Live Character Counter
     ---------------------------------------------------------------------- */
  function initContactForm() {
    const form = document.getElementById('contact-form');
    const feedback = document.getElementById('form-feedback');
    const msg = document.getElementById('inq-message');
    const counter = document.getElementById('msg-char-counter');
    if (!form || !feedback) return;

    msg?.addEventListener('input', () => {
      if (counter) counter.textContent = `${msg.value.length} / 400`;
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inq-name').value.trim();
      const email = document.getElementById('inq-email').value.trim();
      const topic = document.getElementById('inq-topic').value;
      const text = msg.value.trim();
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

      if (name.length < 2) {
        feedback.className = 'form-feedback error';
        feedback.textContent = 'Please enter your full name (minimum 2 characters).';
        feedback.hidden = false;
        return;
      }
      if (!emailOk) {
        feedback.className = 'form-feedback error';
        feedback.textContent = 'Please enter a valid email address.';
        feedback.hidden = false;
        return;
      }
      if (text.length < 10) {
        feedback.className = 'form-feedback error';
        feedback.textContent = 'Please enter a brief message (minimum 10 characters).';
        feedback.hidden = false;
        return;
      }

      feedback.className = 'form-feedback success';
      feedback.innerHTML = `<strong>Demo Validation Successful!</strong> Thank you, ${escapeHtml(name)}. Your sample inquiry about <em>${escapeHtml(topic)}</em> was validated locally in your browser. <strong>No message was sent or stored on a server.</strong>`;
      feedback.hidden = false;
      form.reset();
      if (counter) counter.textContent = '0 / 400';
      showToast('Demo inquiry validated (frontend only)');
    });
  }

  /* ----------------------------------------------------------------------
     Scroll Header, Active Nav Spy & Reveal Observer
     ---------------------------------------------------------------------- */
  function initScrollEnhancements() {
    const header = document.getElementById('site-header');
    const backTop = document.getElementById('back-to-top');
    const navLinks = Array.from(document.querySelectorAll('.primary-nav .nav-link'));
    const sections = navLinks.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean);

    function onScroll() {
      const y = window.scrollY;
      header?.classList.toggle('scrolled', y > 36);
      backTop?.classList.toggle('visible', y > 480);

      let currentId = 'home';
      for (const sec of sections) {
        if (sec.offsetTop - 140 <= y) currentId = sec.id;
      }
      navLinks.forEach((a) => a.classList.toggle('active', a.getAttribute('href') === `#${currentId}`));
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    backTop?.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((en) => {
            if (en.isIntersecting) {
              en.target.classList.add('is-visible');
              obs.unobserve(en.target);
            }
          });
        },
        { threshold: 0.08, rootMargin: '0px 0px -24px 0px' }
      );
      document.querySelectorAll('.reveal').forEach((el) => obs.observe(el));
    } else {
      document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    }
  }

  /* ----------------------------------------------------------------------
     Event Wiring & Boot
     ---------------------------------------------------------------------- */
  function initEvents() {
    document.getElementById('theme-toggle-btn')?.addEventListener('click', () => {
      const next = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      showToast(`Switched to ${next} mode`);
    });

    document.getElementById('print-prospectus-btn')?.addEventListener('click', () => {
      window.print();
    });

    document.getElementById('cal-prev-btn')?.addEventListener('click', () => {
      state.calMonth -= 1;
      if (state.calMonth < 0) {
        state.calMonth = 11;
        state.calYear -= 1;
      }
      state.calSelectedDate = '';
      renderCalendar();
    });

    document.getElementById('cal-next-btn')?.addEventListener('click', () => {
      state.calMonth += 1;
      if (state.calMonth > 11) {
        state.calMonth = 0;
        state.calYear += 1;
      }
      state.calSelectedDate = '';
      renderCalendar();
    });

    document.getElementById('detail-modal-close')?.addEventListener('click', closeModals);
    document.getElementById('search-modal-close')?.addEventListener('click', closeModals);
    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) closeModals();
      });
    });

    document.getElementById('open-search-btn')?.addEventListener('click', openSearchPalette);
    document.getElementById('global-search-input')?.addEventListener('input', (e) => renderGlobalSearch(e.target.value));

    document.getElementById('open-saved-btn')?.addEventListener('click', () => {
      renderSavedDrawer();
      openDrawer('saved-drawer', 'saved-backdrop');
    });
    document.getElementById('close-saved-btn')?.addEventListener('click', closeAllDrawers);
    document.getElementById('saved-backdrop')?.addEventListener('click', closeAllDrawers);

    document.getElementById('open-mobile-menu-btn')?.addEventListener('click', () => {
      openDrawer('mobile-drawer', 'mobile-backdrop');
    });
    document.getElementById('close-mobile-btn')?.addEventListener('click', closeAllDrawers);
    document.getElementById('mobile-backdrop')?.addEventListener('click', closeAllDrawers);
    document.querySelectorAll('.mobile-nav-link').forEach((a) => a.addEventListener('click', closeAllDrawers));

    document.getElementById('notice-search')?.addEventListener('input', (e) => {
      state.noticeQuery = e.target.value;
      renderAnnouncements();
    });

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openSearchPalette();
      } else if (e.key === 'Escape') {
        closeModals();
        closeAllDrawers();
      } else if (document.getElementById('detail-modal-panel')?.classList.contains('lightbox')) {
        if (e.key === 'ArrowLeft') {
          state.activeGalleryIndex -= 1;
          renderLightboxContent();
        } else if (e.key === 'ArrowRight') {
          state.activeGalleryIndex += 1;
          renderLightboxContent();
        }
      }
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyTheme(state.theme);
    hydrateStaticIcons();
    renderHeroBrief();
    renderStats();
    renderTimeline();
    renderFaculties();
    renderHighlights();
    renderAdmissions();
    renderNoticeFilters();
    renderAnnouncements();
    renderEventFilters();
    renderEvents();
    renderCalendar();
    renderFacilities();
    renderGalleryFilters();
    renderGallery();
    renderExplorer();
    renderResources();
    renderDashboard();
    updateSavedBadge();
    searchIndex = buildSearchIndex();
    initContactForm();
    initEvents();
    initScrollEnhancements();
  });
})();
