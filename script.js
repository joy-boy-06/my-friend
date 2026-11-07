/* ============================================================
   A LITTLE WORD FOR DEVI ❤️ — script.js
   Vanilla JS · screens, password gate, date greetings,
   fireworks, heart particles, letter reveal.

   NOTE: the birthday gate is a client-side surprise for fun,
   not real security — content lives in the page on purpose.
   ============================================================ */
(() => {
  'use strict';

  /* ---------- tiny helpers ---------- */
  const $  = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const rand = (min, max) => Math.random() * (max - min) + min;
  const motionQuery = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const reduceMotion = !!(motionQuery && motionQuery.matches);

  /* ---------- intro loading overlay ---------- */
  const intro = $('#intro');
  let introHidden = false;
  const hideIntro = () => {
    if (introHidden || !intro) return;
    introHidden = true;
    intro.classList.add('intro-done');
  };
  window.addEventListener('load', () => setTimeout(hideIntro, 350));
  setTimeout(hideIntro, 1900); // safety fallback (e.g. slow font fetch)
  if (intro) intro.addEventListener('pointerdown', () => hideIntro()); // never eat a first tap

  /* ============================================================
     FX SYSTEM — floating hearts, petals, sparks
     ============================================================ */
  const fxLayer = $('#fxLayer');
  const FX_MAX = reduceMotion ? 0 : 90;
  let fxCount = 0;

  function spawnFx(kind, x, y, i, n) {
    if (fxCount > FX_MAX || !fxLayer) return;
    const el = document.createElement('span');
    el.className = 'fx fx-' + kind;
    el.style.left = Math.round(x + rand(-14, 14)) + 'px';
    el.style.top = Math.round(y) + 'px';
    el.style.setProperty('--tx',  Math.round(rand(-170, 170)) + 'px');
    el.style.setProperty('--tt', (kind === 'sparks' ? rand(-24, -6) : rand(-40, -16)) + 'vh');
    el.style.setProperty('--rot', Math.round(rand(-220, 220)) + 'deg');
    el.style.setProperty('--dur', rand(1.6, 3.1).toFixed(2) + 's');
    el.style.setProperty('--size', Math.round(rand(11, 24)) + 'px');
    el.style.setProperty('--s', rand(0.75, 1.5).toFixed(2));

    let c;
    if (kind === 'hearts')   c = ['#e88baa', '#f8c8dc', '#d76f95', '#ff9db8'][(Math.random() * 4) | 0];
    if (kind === 'petals')   c = ['#ffdcc8', '#dcd6ff', '#f6a8c5', '#ffe1ec'][(Math.random() * 4) | 0];
    if (kind === 'sparks')   c = '#ffd28a';
    if (kind === 'flowers')  c = ['#f6a8c5', '#c9b6f7', '#ffbf9e'][(Math.random() * 3) | 0];
    if (c) el.style.setProperty('--c', c);

    fxLayer.appendChild(el);
    fxCount++;
    const drop = () => { el.remove(); fxCount--; };
    el.addEventListener('animationend', drop);
    setTimeout(drop, 3600); // safety net
  }

  function burst(kind, x, y, n = 12) {
    if (reduceMotion || !fxLayer) return;
    n = Math.min(n, 26);
    for (let i = 0; i < n; i++) spawnFx(kind, x, y, i, n);
  }

  /** Burst around the event position (works for keyboard too). */
  function burstFromEvent(e, kind, n = 10) {
    let x = window.innerWidth / 2, y = window.innerHeight / 2;
    if (e && e.clientX !== undefined && (e.clientX || e.clientY)) {
      x = e.clientX; y = e.clientY;
    } else if (e && e.currentTarget && e.currentTarget.getBoundingClientRect) {
      const r = e.currentTarget.getBoundingClientRect();
      x = r.left + r.width / 2; y = r.top + r.height / 2;
    }
    burst(kind, x, y, n);
  }

  /** Gentle ambient conversation: a heart rises now and then. */
  function ambientHeart() {
    if (fxCount > FX_MAX * 0.6 || document.hidden) return;
    spawnFx('hearts', rand(0.06, 0.94) * window.innerWidth, window.innerHeight - 12, 0, 1);
  }
  const ambientTimer = setInterval(ambientHeart, 1300);

  /* ============================================================
     SCREENS
     ============================================================ */
  const screens = $$('.screen');
  const stage = $('#stage');

  function goToScreen(name) {
    screens.forEach(s => {
      const active = s.dataset.screen === name;
      s.classList.toggle('is-active', active);
      s.setAttribute('aria-hidden', active ? 'false' : 'true');
    });
    if (name === 'diwali') fxFireworks.startAmbient();
  }

  /* generic ripple on every button */
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn, .heart-big, .love-word, .eye');
    if (!btn || reduceMotion) return;
    const r = btn.getBoundingClientRect();
    const rip = document.createElement('span');
    rip.className = 'ripple';
    const size = Math.max(r.width, r.height);
    rip.style.width = rip.style.height = size + 'px';
    rip.style.left = (e.clientX - r.left - size / 2) + 'px';
    rip.style.top = (e.clientY - r.top - size / 2) + 'px';
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 700);
  });

  /* click anywhere playful sparkle on welcome screen */
  $('#screen-welcome').addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    burst('hearts', e.clientX, e.clientY, 5);
  });

  /* OPEN 💌 → gift screen */
  const openBtn = $('#openBtn');
  if (openBtn) {
    openBtn.addEventListener('click', (e) => {
      hideIntro(); // in case a hanging font/resource delayed intro fade
      burstFromEvent(e, 'hearts', 12);
      openBtn.disabled = true;
      setTimeout(() => {
        goToScreen('gift');
        openBtn.disabled = false;
      }, reduceMotion ? 60 : 420);
    });
  }

  /* ============================================================
     SCREEN 2 · PASSWORD GATE
     ============================================================ */
  const passForm  = $('#passForm');
  const passInput = $('#passInput');
  const passWrap  = $('#passWrap');
  const passErr   = $('#passErr');
  const eyeBtn    = $('#eyeBtn');
  const giftBox   = $('#giftBox');
  const giftDoll  = $('.gift-doll');
  const giftGlow  = $('.gift-glow');
  const giftSuccess = $('#giftSuccess');
  let passLocked = false;

  /* auto-format DD/MM/YYYY while typing */
  passInput.addEventListener('input', () => {
    if (passLocked) return;
    const digits = passInput.value.replace(/\D/g, '').slice(0, 8);
    let out = digits;
    if (digits.length > 4)      out = digits.slice(0, 2) + '/' + digits.slice(2, 4) + '/' + digits.slice(4);
    else if (digits.length > 2) out = digits.slice(0, 2) + '/' + digits.slice(2);
    passInput.value = out;
    passErr.hidden = true;
  });

  /* reveal / hide toggle */
  eyeBtn.addEventListener('click', () => {
    const showing = passInput.type === 'text';
    passInput.type = showing ? 'password' : 'text';
    eyeBtn.classList.toggle('show', !showing);
    eyeBtn.setAttribute('aria-pressed', String(!showing));
    eyeBtn.setAttribute('aria-label', showing ? 'Show the date' : 'Hide the date');
    passInput.focus();
  });

  function showPassError() {
    passErr.hidden = false;
    passWrap.classList.remove('shake');
    void passWrap.offsetWidth; // restart animation
    passWrap.classList.add('shake');
    passErr.classList.remove('pop-again');
    void passErr.offsetWidth;
    passErr.classList.add('pop-again');
  }

  const CORRECT_DIGITS = '20022002'; // 20/02/2002

  passForm.addEventListener('submit', (e) => {
    e.preventDefault();
    if (passLocked) return;
    const digits = passInput.value.replace(/\D/g, '');
    const dd = +digits.slice(0, 2), mm = +digits.slice(2, 4);
    const sane = digits.length === 8 && dd >= 1 && dd <= 31 && mm >= 1 && mm <= 12;
    if (sane && digits === CORRECT_DIGITS) successSequence();
    else {
      showPassError();
      passInput.select();
    }
  });

  /* ---- gift opening ceremony ---- */
  let giftOpened = false;

  function successSequence() {
    if (giftOpened) return;
    giftOpened = true;
    passLocked = true;
    passInput.disabled = true;
    eyeBtn.disabled = true;
    passErr.hidden = true;

    const T = reduceMotion ? 0.55 : 1;
    showSuccessMsg();
    giftBox.classList.add('shaking');

    setTimeout(() => {
      giftBox.classList.remove('shaking');
      giftBox.classList.add('opening', 'is-open');
    }, 850 * T);

    setTimeout(() => {
      giftDoll && giftDoll.classList.add('celebrate');
      giftGlow && giftGlow.classList.add('lit');
      const r = giftBox.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height * 0.42;
      burst('hearts',  cx, cy, 20);
      burst('petals',  cx, cy, 12);
      burst('sparks',  cx, cy, 14);
      burst('flowers', cx, cy, 8);
      fxFireworks.showcase(2);
    }, 1250 * T);

    setTimeout(() => {
      giftSuccess.hidden = true;   // clear the stage for Diwali
      goToScreen('diwali');
    }, (reduceMotion ? 1900 : 3050) * T);
  }

  function showSuccessMsg() {
    if (!giftSuccess) return;
    giftSuccess.hidden = false;
    giftSuccess.classList.add('pop');
  }

  /* ============================================================
     SCREEN 3 · DIWALI GREETINGS (date-aware)
     ============================================================ */
  const GREETINGS = {
    advance: 'Advance Happy Diwali di Devi! 🪔💚',
    today:   'HAPPY DIWALI DI DEVI! 🪔💚'
  };
  const promptAdv   = $('#promptAdv');
  const promptToday = $('#promptToday');
  const greetZone   = $('#greetZone');
  const greetText   = $('#greetText');
  const replayBtn   = $('#replayBtn');
  let greetingPlaying = false;
  let lastGreeting = null;

  (function initDiwali() {
    const d = new Date(); // visitor's LOCAL date
    const y = d.getFullYear(), m = d.getMonth() + 1, day = d.getDate();
    const isAdv   = y === 2026 && m === 11 && day === 7;
    const isToday = y === 2026 && m === 11 && day === 8;

    if (isAdv && !isToday)       promptToday.hidden = true;
    else if (isToday && !isAdv)  promptAdv.hidden = true;
    /* any other day → both options stay available */
  })();

  $$('.btn-greet').forEach(btn => {
    btn.addEventListener('click', (e) => {
      burstFromEvent(e, 'sparks', 8);
      playGreeting(btn.dataset.greet);
    });
  });

  function playGreeting(kind) {
    if (greetingPlaying || !GREETINGS[kind]) return;
    greetingPlaying = true;
    lastGreeting = kind;

    $$('.btn-greet').forEach(b => { b.disabled = true; });
    $$('.prompt').forEach(p => p.classList.add('hide'));

    /* reset + play */
    greetZone.hidden = false;
    greetZone.classList.add('show');
    greetText.className = 'greet-text';
    greetText.textContent = GREETINGS[kind];
    void greetText.offsetWidth; // reflow → restart animation
    greetText.classList.add('greet-in', kind);

    fxFireworks.showcase(kind === 'today' ? 3 : 2);
    const cx = window.innerWidth / 2;
    const cy = window.innerHeight * 0.42;
    burst('hearts', cx, cy + 40, 14);
    if (kind === 'today') {
      burst('petals', cx, cy, 12);
      burst('flowers', cx, cy, 8);
      setTimeout(() => burst('sparks', cx, cy - 60, 16), 400);
    }

    setTimeout(() => {
      greetingPlaying = false;
      replayBtn.hidden = false;
      /* re-enable both wish buttons so the other option stays usable */
      $$('.btn-greet').forEach(b => { b.disabled = false; });
    }, reduceMotion ? 400 : 2300);
  }

  replayBtn.addEventListener('click', () => {
    if (greetingPlaying) return;
    burstFromEvent({ clientX: window.innerWidth / 2, clientY: window.innerHeight * 0.55 }, 'sparks', 8);
    playGreeting(lastGreeting || 'advance');
  });

  /* ============================================================
     LETTER REVEAL
     ============================================================ */
  const flow = $('#flow');
  const envelope = $('#envelope');
  const letterCard = $('#letterCard');
  const readBtn = $('#readBtn');
  let letterOpen = false;

  readBtn.addEventListener('click', () => {
    if (letterOpen) return;
    letterOpen = true;
    burstFromEvent({ clientX: window.innerWidth / 2, clientY: window.innerHeight / 2 }, 'hearts', 8);

    fxFireworks.stop();
    clearInterval(ambientTimer);
    stage.classList.add('stage-out');
    flow.hidden = false;
    document.body.classList.add('free');

    setTimeout(() => {
      stage.style.display = 'none';
      /* scroll to the letter — guarded so no browser/profile can break the reveal */
      const target = $('#letterSection');
      if (target && typeof target.scrollIntoView === 'function') {
        try { target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }
        catch (_) { try { target.scrollIntoView(); } catch (_e) { /* no-op */ } }
      }
      setTimeout(openEnvelope, reduceMotion ? 100 : 1400);
    }, reduceMotion ? 100 : 850);
  });

  function openEnvelope() {
    envelope.classList.add('open');
    revealLetter();
  }

  function revealLetter() {
    letterCard.classList.add('shown');
    const items = $$('.reveal-item', letterCard);
    items.forEach((el, i) => {
      const delay = reduceMotion ? 0 : Math.min(i * 70, 3000) + 250;
      setTimeout(() => el.classList.add('shown'), delay);
    });
  }

  /* ============================================================
     INTERACTIVE LOVE WORD
     ============================================================ */
  const loveWord = $('#loveWord');
  const loveBubble = $('#loveBubble');
  let loveTimer = null, bubbleTimer = null;

  loveWord.addEventListener('click', (e) => {
    const r = loveWord.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    burst('hearts', cx, cy, 10);
    burst('petals', cx, cy, 6);
    burst('sparks', cx, cy, 8);
    burst('flowers', cx, cy, 4);

    loveWord.classList.remove('loved');
    void loveWord.offsetWidth; // allow re-popping
    loveWord.classList.add('loved');
    clearTimeout(loveTimer);
    loveTimer = setTimeout(() => loveWord.classList.remove('loved'), 1100);

    if (loveBubble) {
      loveBubble.hidden = false;
      clearTimeout(bubbleTimer);
      bubbleTimer = setTimeout(() => { loveBubble.hidden = true; }, 3600);
    }
  });

  /* big heart next to "Love you Devi" */
  const bigHeart = $('#bigHeart');
  bigHeart.addEventListener('click', (e) => {
    const r = bigHeart.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    burst('hearts', cx, cy, 12);
    burst('sparks', cx, cy, 8);
    bigHeart.classList.remove('boom');
    void bigHeart.offsetWidth;
    bigHeart.classList.add('boom');
    setTimeout(() => bigHeart.classList.remove('boom'), 2000);
  });

  /* ============================================================
     FIREWORKS (lightweight canvas, golden + rose)
     ============================================================ */
  const fxFireworks = (() => {
    const canvas = $('#fxCanvas');
    if (!canvas) return { startAmbient() {}, showcase() {}, stop() {} };
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return { startAmbient() {}, showcase() {}, stop() {} };
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    let W = 0, H = 0, raf = null, ambient = null, running = false;
    const rockets = [], parts = [];

    function resize() {
      W = canvas.width = Math.round(innerWidth * DPR);
      H = canvas.height = Math.round(innerHeight * DPR);
    }
    resize();
    window.addEventListener('resize', resize);

    const GOLD = [42, 48, 54], ROSE = [332, 340, 348];

    function launch() {
      if (rockets.length > 8) return;
      const pal = Math.random() < 0.62 ? GOLD : ROSE;
      rockets.push({
        x: (0.14 + Math.random() * 0.72) * W,
        y: H * 0.93,
        vx: (Math.random() - 0.5) * 0.0016 * W,
        vy: -(0.0105 + Math.random() * 0.0045) * H,
        hue: pal[(Math.random() * pal.length) | 0]
      });
    }

    function explode(r) {
      if (parts.length > 420) return;
      const n = 54;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (0.18 + Math.random() * 0.82) * (H * 0.0016 + 0.9);
        parts.push({
          x: r.x, y: r.y,
          vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
          life: 1, decay: 0.012 + Math.random() * 0.02,
          hue: r.hue + rand(-8, 8),
          size: (Math.random() * 2 + 1.5) * DPR
        });
      }
    }

    function frame() {
      if (!running) return;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';

      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i];
        r.x += r.vx; r.y += r.vy; r.vy += H * 0.00006;
        ctx.fillStyle = `hsla(${r.hue},100%,74%,0.85)`;
        ctx.fillRect(r.x - DPR, r.y, 2 * DPR, 5 * DPR);
        if (r.vy > -H * 0.0021) { explode(r); rockets.splice(i, 1); }
      }

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy;
        p.vy += H * 0.00012; p.vx *= 0.985;
        p.life -= p.decay;
        if (p.life <= 0) { parts.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(p.life, 0);
        ctx.fillStyle = `hsl(${p.hue},100%,${66 + p.life * 8}%)`;
        ctx.fillRect(p.x, p.y, p.size, p.size);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    }

    function ensureLoop() {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      if (raf) cancelAnimationFrame(raf);
      if (ambient) clearInterval(ambient);
      raf = null; ambient = null;
      rockets.length = 0; parts.length = 0;
      ctx.clearRect(0, 0, W, H);
    }

    return {
      startAmbient() {
        if (reduceMotion) return;
        ensureLoop();
        if (ambient) return;
        ambient = setInterval(() => { if (!document.hidden) launch(); }, 1100);
      },
      showcase(count = 2) {
        if (reduceMotion) return;
        ensureLoop();
        let k = 0;
        const iv = setInterval(() => { launch(); if (++k >= count * 2) clearInterval(iv); }, 240);
      },
      stop
    };
  })();

  /* ============================================================
     SCROLL REVEALS + GENTLE PARALLAX
     ============================================================ */
  const revealIO = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add('revealed');
        revealIO.unobserve(en.target);
      }
    });
  }, { threshold: 0.16 });
  $$('.reveal').forEach(el => revealIO.observe(el));

  /* garden flowers grow once the field reveals */
  const field = $('.flower-field');
  if (field) {
    new IntersectionObserver((entries, io) => {
      entries.forEach(en => {
        if (en.isIntersecting) { field.classList.add('revealed'); io.disconnect(); }
      });
    }, { threshold: 0.25 }).observe(field);
  }

  if (!reduceMotion) {
    const orbs = $$('.orb');
    let ticking = false;
    window.addEventListener('scroll', () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY;
        orbs.forEach((o, i) => {
          o.style.transform = `translate3d(0, ${(y * (0.04 + i * 0.022)).toFixed(1)}px, 0)`;
        });
        ticking = false;
      });
    }, { passive: true });
  }

  /* pause ambient fx when tab hidden */
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) fxLayer && fxLayer.querySelectorAll('.fx').forEach(el => el.remove());
    fxCount = fxLayer ? fxLayer.children.length : 0;
  });
})();
