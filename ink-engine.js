// ============================================================================
// THE INK CHRONICLE — Scroll-Driven Black-Ink Brush Pen & Manuscript Engine
// ============================================================================

(function () {
  const DATA = window.PORTFOLIO_DATA;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Optional subtle dry-paper brush sound (Web Audio API) ----------
  let audioCtx = null;
  let noiseBuffer = null;
  let soundEnabled = false;
  let lastBrushAudioTs = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
      const len = audioCtx.sampleRate * 0.4;
      noiseBuffer = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
      const data = noiseBuffer.getChannelData(0);
      for (let i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len * 0.3);
      }
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playBrushWhisper(intensity = 0.03) {
    if (!soundEnabled) return;
    const now = performance.now();
    if (now - lastBrushAudioTs < 110) return;
    lastBrushAudioTs = now;
    const ctx = ensureAudio();
    if (!ctx || !noiseBuffer) return;

    const src = ctx.createBufferSource();
    src.buffer = noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1150 + Math.random() * 650;
    filter.Q.value = 1.8;

    const gain = ctx.createGain();
    const t = ctx.currentTime;
    const peak = Math.min(0.055, Math.max(0.012, intensity));
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(peak, t + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(t);
    src.stop(t + 0.15);
  }

  function playStampThud() {
    if (!soundEnabled) return;
    const ctx = ensureAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const t = ctx.currentTime;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.12);
    gain.gain.setValueAtTime(0.14, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.15);
  }

  // ---------- Toast helper ----------
  let toastTimer = null;
  function showToast(msg) {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-visible'), 2200);
  }

  // ---------- Render dynamic manuscript sections from data.js ----------
  function renderStats() {
    const wrap = document.getElementById('stat-plaques');
    if (!wrap) return;
    wrap.innerHTML = DATA.profile.stats
      .map(
        (s) => `
      <div class="stat-plaque ink-reveal">
        <div class="stat-plaque-value">${s.value}</div>
        <div class="stat-plaque-label">${s.label}</div>
        <div class="stat-plaque-note">${s.note}</div>
      </div>`
      )
      .join('');
  }

  function renderExperience() {
    const expWrap = document.getElementById('experience-list');
    if (expWrap) {
      expWrap.innerHTML = DATA.experience
        .map(
          (item) => `
        <article class="timeline-card ink-reveal">
          <div class="timeline-head">
            <h3 class="timeline-role">${item.role}</h3>
            <span class="timeline-period">${item.period}</span>
          </div>
          <div class="timeline-org">${item.org} · ${item.mode} · ${item.type}</div>
          <ul class="timeline-list">
            ${item.bullets.map((b) => `<li>${b}</li>`).join('')}
          </ul>
          <div class="tag-row">
            ${item.stack.map((t) => `<span class="tag">${t}</span>`).join('')}
          </div>
        </article>`
        )
        .join('');
    }

    const eduWrap = document.getElementById('education-list');
    if (eduWrap) {
      eduWrap.innerHTML = DATA.education
        .map(
          (e) => `
        <article class="edu-card ink-reveal">
          <div class="edu-period">${e.period}</div>
          <h3 class="edu-degree">${e.degree}</h3>
          <div class="edu-inst">${e.institution} · ${e.location}</div>
          <div class="edu-score">${e.score}</div>
        </article>`
        )
        .join('');
    }
  }

  function renderProjects(filter = 'all') {
    const grid = document.getElementById('projects-grid');
    if (!grid) return;

    const items =
      filter === 'all'
        ? DATA.projects
        : DATA.projects.filter((p) => p.categories.includes(filter));

    grid.innerHTML = items
      .map((p) => {
        const isLive = Boolean(p.live);
        return `
      <article class="project-card ${p.featured ? 'project-card--featured' : ''} ink-reveal is-written"
               data-project-id="${p.id}" tabindex="0" role="button" aria-label="Inspect ${p.title}">
        <div>
          <div class="project-card-top">
            <div class="project-code-wrap">
              <div class="project-kanji">${p.kanji}</div>
              <div>
                <div class="project-code">${p.code}</div>
                <div class="project-date">${p.date}</div>
              </div>
            </div>
            <span class="project-status ${isLive ? 'project-status--live' : ''}">${p.status}</span>
          </div>
          <h3 class="project-title">${p.title}</h3>
          <p class="project-summary">${p.summary}</p>
          <div class="tag-row">
            ${p.stack.slice(0, 6).map((t) => `<span class="tag">${t}</span>`).join('')}
            ${p.stack.length > 6 ? `<span class="tag">+${p.stack.length - 6}</span>` : ''}
          </div>
        </div>
        <div class="project-card-foot">
          <div class="project-links">
            ${
              p.live
                ? `<a class="proj-link proj-link--live" href="${p.live}" target="_blank" rel="noopener" onclick="event.stopPropagation()">Live ↗</a>`
                : ''
            }
            ${
              p.github
                ? `<a class="proj-link" href="${p.github}" target="_blank" rel="noopener" onclick="event.stopPropagation()">GitHub ↗</a>`
                : ''
            }
          </div>
          <span class="proj-inspect">OPEN SCROLL →</span>
        </div>
      </article>`;
      })
      .join('');

    grid.querySelectorAll('.project-card').forEach((card) => {
      card.addEventListener('click', () => openProjectModal(card.dataset.projectId));
      card.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          openProjectModal(card.dataset.projectId);
        }
      });
    });
  }

  function renderSkills() {
    const wrap = document.getElementById('skills-grid');
    if (!wrap) return;
    wrap.innerHTML = DATA.skills
      .map(
        (g) => `
      <div class="skill-scroll ink-reveal">
        <div class="skill-scroll-head">
          <div>
            <div style="font-family:var(--font-mono);font-size:9.5px;color:var(--terracotta);letter-spacing:0.18em;margin-bottom:3px;">${g.code}</div>
            <div class="skill-group-name">${g.group}</div>
          </div>
          <div class="skill-kanji">${g.kanji}</div>
        </div>
        <div class="skill-pills">
          ${g.items.map((item) => `<span class="skill-pill">${item}</span>`).join('')}
        </div>
      </div>`
      )
      .join('');
  }

  function renderHonors() {
    const hWrap = document.getElementById('honors-grid');
    if (hWrap) {
      hWrap.innerHTML = DATA.achievements
        .map(
          (a) => `
        <div class="honor-card ink-reveal">
          <div class="honor-top">
            <span class="honor-rank">${a.rank}</span>
            <span class="honor-seal">${a.seal}</span>
          </div>
          <h3 class="honor-title">${a.title}</h3>
          <p class="honor-detail">${a.detail}</p>
        </div>`
        )
        .join('');
    }

    const cWrap = document.getElementById('cert-list');
    if (cWrap) {
      cWrap.innerHTML = DATA.certifications
        .map(
          (c) => `
        <div class="cert-row ink-reveal">
          <span class="cert-year">${c.year}</span>
          <span class="cert-title">${c.title}</span>
          <span class="cert-issuer">${c.issuer}</span>
        </div>`
        )
        .join('');
    }
  }

  // ---------- Project Modal ----------
  function openProjectModal(id) {
    const p = DATA.projects.find((item) => item.id === id);
    if (!p) return;
    const backdrop = document.getElementById('project-modal');
    const body = document.getElementById('modal-body');
    if (!backdrop || !body) return;

    const artifactsHtml =
      p.artifacts && p.artifacts.length
        ? `<div class="modal-artifacts">
             <h4>VERIFIED REPOSITORY NOTEBOOKS (${p.artifacts.length})</h4>
             <div class="artifact-grid">
               ${p.artifacts.map((a) => `<div class="artifact-item">${a}</div>`).join('')}
             </div>
           </div>`
        : '';

    body.innerHTML = `
      <div class="modal-eyebrow">
        <span class="hanko-mini" style="width:26px;height:26px;font-size:14px;">${p.kanji}</span>
        <span>${p.code} // ${p.status} · ${p.date}</span>
      </div>
      <h2 class="modal-title">${p.title}</h2>
      <p class="modal-summary">${p.summary}</p>
      <ul class="modal-list">
        ${p.details.map((d) => `<li>${d}</li>`).join('')}
      </ul>
      ${artifactsHtml}
      <div class="tag-row" style="margin-bottom:24px;">
        ${p.stack.map((t) => `<span class="tag">${t}</span>`).join('')}
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:12px;">
        ${
          p.live
            ? `<a class="btn btn--terracotta" href="${p.live}" target="_blank" rel="noopener">Launch Live App ↗</a>`
            : ''
        }
        ${
          p.github
            ? `<a class="btn btn--ink" href="${p.github}" target="_blank" rel="noopener">View GitHub Repository ↗</a>`
            : ''
        }
        <button class="btn btn--linen" type="button" id="modal-close-inline">Close Scroll</button>
      </div>
    `;

    backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    const inlineClose = document.getElementById('modal-close-inline');
    if (inlineClose) inlineClose.addEventListener('click', closeProjectModal);
  }

  function closeProjectModal() {
    const backdrop = document.getElementById('project-modal');
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  // ---------- SAIGON SVG Brush-Stroke Preparation ----------
  function prepStrokes(container) {
    const strokes = Array.from(container.querySelectorAll('.saigon-stroke'));
    const info = strokes.map((el) => {
      let len = 100;
      try {
        len = el.getTotalLength();
      } catch (_) {}
      el.style.strokeDasharray = `${len} ${len}`;
      el.style.strokeDashoffset = `${len}`;
      return { el, len };
    });
    const totalLen = info.reduce((acc, s) => acc + s.len, 0) || 1;
    return { info, totalLen };
  }

  // Applies normalized progress [0..1] across a set of SVG strokes sequentially,
  // returning the viewport {x, y} of the active writing tip for the floating brush!
  function setStrokesProgress(bundle, progress) {
    const p = Math.max(0, Math.min(1, progress));
    const targetLen = p * bundle.totalLen;
    let cum = 0;
    let activeTip = null;

    for (const s of bundle.info) {
      if (targetLen >= cum + s.len) {
        s.el.style.strokeDashoffset = '0';
      } else if (targetLen <= cum) {
        s.el.style.strokeDashoffset = `${s.len}`;
      } else {
        const local = targetLen - cum;
        s.el.style.strokeDashoffset = `${s.len - local}`;
        try {
          const pt = s.el.getPointAtLength(local);
          const ctm = s.el.getScreenCTM();
          if (ctm) {
            const x = ctm.a * pt.x + ctm.c * pt.y + ctm.e;
            const y = ctm.b * pt.x + ctm.d * pt.y + ctm.f;
            activeTip = { x, y };
          }
        } catch (_) {}
      }
      cum += s.len;
    }

    return activeTip;
  }

  // ---------- Hero Opening Main-Character Intro Animation ----------
  let heroBundles = [];
  let ensoBundle = null;
  let introRaf = null;
  let introActive = false;

  function initHeroStrokes() {
    const ensoPath = document.getElementById('hero-enso-path');
    if (ensoPath) {
      const len = ensoPath.getTotalLength();
      ensoPath.style.strokeDasharray = `${len} ${len}`;
      ensoPath.style.strokeDashoffset = `${len}`;
      ensoBundle = { el: ensoPath, len };
    }

    const firstEl = document.getElementById('hero-saigon-first');
    const lastEl = document.getElementById('hero-saigon-last');
    heroBundles = [firstEl, lastEl].filter(Boolean).map(prepStrokes);
  }

  function playHeroIntro() {
    const hanko = document.getElementById('hero-hanko');
    const brushEl = document.getElementById('floating-brush');

    if (reducedMotion) {
      if (ensoBundle) ensoBundle.el.style.strokeDashoffset = '0';
      heroBundles.forEach((b) => setStrokesProgress(b, 1));
      if (hanko) {
        hanko.classList.remove('is-hidden');
        hanko.classList.add('is-stamped');
      }
      document.querySelectorAll('.hero-intro-item').forEach((el) => el.classList.add('is-written'));
      return;
    }

    if (introRaf) cancelAnimationFrame(introRaf);
    introActive = true;

    if (hanko) {
      hanko.classList.add('is-hidden');
      hanko.classList.remove('is-stamped');
    }

    // Reset all hero strokes
    if (ensoBundle) ensoBundle.el.style.strokeDashoffset = `${ensoBundle.len}`;
    heroBundles.forEach((b) => setStrokesProgress(b, 0));

    const startTime = performance.now();
    const ensoDuration = 950;
    const firstDuration = 1250;
    const lastDuration = 720;
    const totalDuration = 2350;
    let stamped = false;

    function tick(now) {
      const elapsed = now - startTime;

      // 1. Ensō ink ring sweeps across background
      if (ensoBundle) {
        const ep = Math.min(1, elapsed / ensoDuration);
        const eased = 1 - Math.pow(1 - ep, 3);
        ensoBundle.el.style.strokeDashoffset = `${ensoBundle.len * (1 - eased)}`;
      }

      // 2. Write PRIYANSHU stroke-by-stroke with black brush pen
      let tip = null;
      if (heroBundles[0]) {
        const fp = Math.max(0, Math.min(1, (elapsed - 180) / firstDuration));
        const eased = fp < 0.5 ? 2 * fp * fp : 1 - Math.pow(-2 * fp + 2, 2) / 2;
        const t = setStrokesProgress(heroBundles[0], eased);
        if (t) tip = t;
        if (fp > 0 && fp < 1) playBrushWhisper(0.026);
      }

      // 3. Write SAHU stroke-by-stroke
      if (heroBundles[1]) {
        const lp = Math.max(0, Math.min(1, (elapsed - 1220) / lastDuration));
        const eased = lp < 0.5 ? 2 * lp * lp : 1 - Math.pow(-2 * lp + 2, 2) / 2;
        const t = setStrokesProgress(heroBundles[1], eased);
        if (t) tip = t;
        if (lp > 0 && lp < 1) playBrushWhisper(0.03);
      }

      // 4. Move the physical bamboo brush nib right onto the active stroke tip!
      if (brushEl && tip && window.scrollY < 140) {
        const wobble = Math.sin(elapsed * 0.02) * 3.5;
        brushEl.style.opacity = '1';
        brushEl.style.transform = `translate3d(${tip.x - 10}px, ${tip.y - 100}px, 0) rotate(${wobble - 6}deg)`;
      }

      // 5. Stamp the terracotta Hanko seal once the name finishes writing
      if (!stamped && elapsed >= 1880) {
        stamped = true;
        if (hanko) {
          hanko.classList.remove('is-hidden');
          hanko.classList.add('is-stamped');
        }
        playStampThud();
      }

      if (elapsed < totalDuration) {
        introRaf = requestAnimationFrame(tick);
      } else {
        introActive = false;
        // Finish cleanly
        if (ensoBundle) ensoBundle.el.style.strokeDashoffset = '0';
        heroBundles.forEach((b) => setStrokesProgress(b, 1));
        if (!stamped && hanko) {
          hanko.classList.remove('is-hidden');
          hanko.classList.add('is-stamped');
        }
        document.querySelectorAll('.hero-intro-item').forEach((el) => el.classList.add('is-written'));
        updateScrollBrush();
      }
    }

    introRaf = requestAnimationFrame(tick);
  }

  // ---------- Scroll-Driven Brush Pen Spine & Chapter SAIGON Writing ----------
  let scrollChapters = [];
  let spinePath = null;
  let spineLen = 0;
  let lastScrollY = window.scrollY;
  let brushX = 28;
  let brushY = 120;
  let brushAngle = -8;
  let scrollRafPending = false;

  const CHAPTER_LABELS = {
    prologue: '00 · PROLOGUE',
    dossier: '01 · DOSSIER',
    experience: '02 · CHRONICLE',
    projects: '03 · ARMORY',
    skills: '04 · ARSENAL',
    honors: '05 · HONORS',
    'resume-preview': '06 · RESUME / CV',
    contact: '07 · SUMMON',
  };

  function setupScrollChapters() {
    spinePath = document.getElementById('ink-spine-fill');
    if (spinePath) {
      spineLen = spinePath.getTotalLength();
      spinePath.style.strokeDasharray = `${spineLen} ${spineLen}`;
      spinePath.style.strokeDashoffset = `${spineLen}`;
    }

    scrollChapters = Array.from(document.querySelectorAll('[data-saigon-scroll]')).map((el) => {
      const section = el.closest('.chapter') || el.parentElement;
      const bar = section ? section.querySelector('.chapter-ink-progress') : null;
      return {
        el,
        section,
        bar,
        bundle: prepStrokes(el),
      };
    });
  }

  function updateScrollBrush() {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const pct = Math.max(0, Math.min(1, scrollY / maxScroll));
    const velocity = scrollY - lastScrollY;
    lastScrollY = scrollY;

    // Update scroll % HUD badge
    const pctEl = document.getElementById('scroll-pct-num');
    if (pctEl) pctEl.textContent = `${Math.round(pct * 100).toString().padStart(3, '0')}%`;

    // Update persistent vertical black-ink manuscript spine
    const spineSvg = document.getElementById('ink-spine-svg');
    let spineTip = { x: window.innerWidth <= 820 ? 18 : 28, y: 120 };
    if (spinePath && spineLen > 0) {
      spinePath.style.strokeDashoffset = `${spineLen * (1 - pct)}`;
      try {
        const pt = spinePath.getPointAtLength(pct * spineLen);
        const rect = spineSvg.getBoundingClientRect();
        spineTip = {
          x: rect.left + (pt.x / 56) * rect.width,
          y: rect.top + (pt.y / 1000) * rect.height,
        };
      } catch (_) {}
    }

    if (Math.abs(velocity) > 3 && !introActive) {
      playBrushWhisper(Math.min(0.04, Math.abs(velocity) * 0.0007));
    }

    // Scrub every chapter header's SAIGON vector letters with scroll!
    const vh = window.innerHeight;
    let activeChapterTip = null;
    for (const ch of scrollChapters) {
      const rect = ch.el.getBoundingClientRect();
      // Start writing as the title enters lower 88% of viewport; complete around upper 38%
      const startY = vh * 0.9;
      const endY = vh * 0.34;
      const progress = Math.max(0, Math.min(1, (startY - rect.top) / (startY - endY)));

      const tip = setStrokesProgress(ch.bundle, reducedMotion ? 1 : progress);
      if (ch.bar) {
        ch.bar.style.transform = `scaleX(${reducedMotion ? 1 : progress})`;
      }
      if (tip && progress > 0.02 && progress < 0.99 && Math.abs(velocity) >= 0) {
        activeChapterTip = tip;
      }
    }

    // Update active chapter label & navbar highlight
    const sections = Object.keys(CHAPTER_LABELS)
      .map((id) => ({ id, el: document.getElementById(id) }))
      .filter((s) => s.el);

    let currentId = 'prologue';
    for (const s of sections) {
      const r = s.el.getBoundingClientRect();
      if (r.top <= vh * 0.42) currentId = s.id;
    }

    const labelEl = document.getElementById('spine-chapter-label');
    if (labelEl) labelEl.textContent = CHAPTER_LABELS[currentId] || '';

    document.querySelectorAll('.hud-nav a[data-nav]').forEach((a) => {
      a.classList.toggle('is-active', a.dataset.nav === currentId);
    });

    // Position the floating bamboo brush pen smoothly (if intro cutscene isn't driving it)
    const brushEl = document.getElementById('floating-brush');
    if (brushEl && !introActive) {
      const target = activeChapterTip || spineTip;
      const tilt = Math.max(-24, Math.min(24, velocity * 0.35)) - (activeChapterTip ? 4 : 10);
      brushX += (target.x - brushX) * 0.35;
      brushY += (target.y - brushY) * 0.35;
      brushAngle += (tilt - brushAngle) * 0.25;

      const tipOffsetX = window.innerWidth <= 820 ? 7 : 10;
      const tipOffsetY = window.innerWidth <= 820 ? 69 : 100;
      brushEl.style.opacity = '0.96';
      brushEl.style.transform = `translate3d(${brushX - tipOffsetX}px, ${brushY - tipOffsetY}px, 0) rotate(${brushAngle}deg)`;
    }
  }

  function finishHeroIntro() {
    if (!introActive) return;
    if (introRaf) cancelAnimationFrame(introRaf);
    introActive = false;
    if (ensoBundle) ensoBundle.el.style.strokeDashoffset = '0';
    heroBundles.forEach((b) => setStrokesProgress(b, 1));
    const hanko = document.getElementById('hero-hanko');
    if (hanko) {
      hanko.classList.remove('is-hidden');
      hanko.classList.add('is-stamped');
    }
    document.querySelectorAll('.hero-intro-item').forEach((el) => el.classList.add('is-written'));
  }

  function onScroll() {
    if (introActive && window.scrollY > 90) {
      finishHeroIntro();
    }
    if (scrollRafPending) return;
    scrollRafPending = true;
    requestAnimationFrame(() => {
      scrollRafPending = false;
      updateScrollBrush();
    });
  }

  // ---------- IntersectionObserver for smooth brush-wipe reveals ----------
  function setupReveals() {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-written');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );

    document.querySelectorAll('.ink-reveal').forEach((el) => {
      if (!el.classList.contains('is-written')) io.observe(el);
    });
  }

  // ---------- Bind UI Controls ----------
  function bindControls() {
    // Filter buttons
    document.querySelectorAll('.filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        renderProjects(btn.dataset.filter);
        playBrushWhisper(0.032);
      });
    });

    // Replay intro button
    const replayBtn = document.getElementById('replay-intro-btn');
    if (replayBtn) {
      replayBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        setTimeout(playHeroIntro, 240);
      });
    }

    // Sound toggle button
    const soundBtn = document.getElementById('sound-toggle-btn');
    if (soundBtn) {
      soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundBtn.classList.toggle('is-on', soundEnabled);
        soundBtn.textContent = soundEnabled ? 'INK SOUND: ON' : 'INK SOUND: OFF';
        if (soundEnabled) {
          ensureAudio();
          playBrushWhisper(0.045);
          showToast('BRUSH INK SOUND ENABLED');
        } else {
          showToast('BRUSH INK SOUND MUTED');
        }
      });
    }

    // Copy email buttons
    document.querySelectorAll('[data-copy-email]').forEach((btn) => {
      btn.addEventListener('click', () => {
        navigator.clipboard?.writeText(DATA.profile.email);
        showToast('COPIED: ' + DATA.profile.email);
      });
    });

    // Modal close handlers
    const modal = document.getElementById('project-modal');
    const closeBtn = document.getElementById('modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeProjectModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeProjectModal();
      });
    }
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal();
    });

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', () => {
      updateScrollBrush();
    });
  }

  // ---------- Boot ----------
  document.addEventListener('DOMContentLoaded', () => {
    renderStats();
    renderExperience();
    renderProjects('all');
    renderSkills();
    renderHonors();

    // Hydrate every SAIGON SVG display heading!
    if (window.SaigonFont) {
      window.SaigonFont.hydrateSaigonElements(document);
    }

    initHeroStrokes();
    setupScrollChapters();
    setupReveals();
    bindControls();

    // Start the dramatic Main-Character Intro brush sequence!
    playHeroIntro();
    updateScrollBrush();
  });
})();
