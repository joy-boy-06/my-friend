/* ============================================================
   FOR DEVI 💜 — Carrom surprise
   Welcome → surprise reveal → real APK download → invitation
   ============================================================ */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const rand = (a, b) => Math.random() * (b - a) + a;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- tiny heart / sparkle bursts ---------- */
  const fxLayer = $('#fxLayer');
  let fxCount = 0;
  function spawn(kind, x, y) {
    if (reduceMotion || !fxLayer || fxCount > 70) return;
    const el = document.createElement('span');
    el.className = 'fx fx-' + kind;
    el.style.left = (x + rand(-16, 16)) + 'px';
    el.style.top = y + 'px';
    el.style.setProperty('--tx', Math.round(rand(-180, 180)) + 'px');
    el.style.setProperty('--tt', Math.round(rand(-38, -15)) + 'vh');
    el.style.setProperty('--rot', Math.round(rand(-220, 220)) + 'deg');
    el.style.setProperty('--d', rand(1.6, 3) .toFixed(2) + 's');
    el.style.setProperty('--s', Math.round(rand(11, 24)) + 'px');
    el.style.setProperty('--sc', rand(.75, 1.5).toFixed(2));
    el.style.setProperty('--c', kind === 'heart'
      ? ['#e88baa', '#f8c8dc', '#d76f95', '#b9a7e8'][(Math.random() * 4) | 0]
      : ['#ffb340', '#e88baa', '#b9a7e8'][(Math.random() * 3) | 0]);
    fxLayer.appendChild(el); fxCount++;
    const drop = () => { el.remove(); fxCount--; };
    el.addEventListener('animationend', drop);
    setTimeout(drop, 3400);
  }
  function burst(kind, x, y, n = 12) { for (let i = 0; i < Math.min(n, 26); i++) spawn(kind, x, y); }
  function centerOf(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

  /* gentle ambient hearts */
  if (!reduceMotion) {
    setInterval(() => {
      if (document.hidden || fxCount > 40) return;
      spawn('heart', rand(.06, .94) * innerWidth, innerHeight - 10);
    }, 1600);
  }

  /* button ripple */
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn, .heart-btn');
    if (!btn || reduceMotion) return;
    const r = btn.getBoundingClientRect(), size = Math.max(r.width, r.height);
    const rip = document.createElement('span');
    rip.className = 'ripple';
    rip.style.width = rip.style.height = size + 'px';
    rip.style.left = (e.clientX - r.left - size / 2) + 'px';
    rip.style.top = (e.clientY - r.top - size / 2) + 'px';
    btn.appendChild(rip);
    setTimeout(() => rip.remove(), 700);
  });

  /* ---------- screens ---------- */
  const welcome = $('#welcome');
  const downloadSection = $('#downloadSection');
  const afterSection = $('#afterSection');
  const endMark = $('#endMark');

  function show(el) {
    el.hidden = false;
    el.classList.remove('entering'); void el.offsetWidth;
    el.classList.add('entering');
  }
  function swapTo(next, current) {
    const delay = reduceMotion ? 40 : 420;
    current.classList.add('leaving');
    setTimeout(() => {
      current.hidden = true;
      current.classList.remove('leaving');
      show(next);
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
    }, delay);
  }

  /* tap anywhere on welcome → sparkle; tap board → bounce */
  welcome.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    burst('heart', e.clientX, e.clientY, 5);
  });
  const heroBoard = $('#heroBoard');
  heroBoard.addEventListener('pointerdown', () => {
    if (reduceMotion) return;
    heroBoard.classList.remove('tapped'); void heroBoard.offsetWidth;
    heroBoard.classList.add('tapped');
    const [x, y] = centerOf(heroBoard);
    burst('spark', x, y, 6);
  });

  /* 1 → 2 : reveal the surprise */
  const giftBtn = $('#giftBtn');
  giftBtn.addEventListener('click', (e) => {
    const [x, y] = centerOf(giftBtn);
    burst('heart', x, y, 14); burst('spark', x, y, 8);
    giftBtn.disabled = true;
    swapTo(downloadSection, welcome);
    setTimeout(() => { giftBtn.disabled = false; endMark.hidden = false; }, reduceMotion ? 80 : 900);
  });

  /* 2 → 3 : real download starts (native <a download>, never intercepted) */
  const downloadBtn = $('#downloadBtn');
  const dlStatus = $('#dlStatus');
  let downloadStarted = false;

  downloadBtn.addEventListener('click', () => {
    const [x, y] = centerOf(downloadBtn);
    burst('heart', x, y, 16); burst('spark', x, y, 10);

    if (!downloadStarted) {
      downloadStarted = true;
      dlStatus.hidden = false;
      dlStatus.classList.add('entering');
      setTimeout(() => show(afterSection), reduceMotion ? 60 : 1400);
      setTimeout(() => {
        if (afterSection) afterSection.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
      }, reduceMotion ? 120 : 2100);
    } else {
      /* re-download tap: friendly nudge back to the status card */
      dlStatus.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
    }
  });

  /* final heart */
  const finalHeart = $('#finalHeart');
  const heartMsg = $('#heartMsg');
  const msgs = ['yayyyy! 💖', 'Devi x Carrom = perfect match! 🎯', 'okay now go pocket some coins, champion! ✨', 'love you, Devi! 💜'];
  let msgI = 0;
  finalHeart.addEventListener('click', (e) => {
    const [x, y] = centerOf(finalHeart);
    burst('heart', x, y, 14); burst('spark', x, y, 6);
    finalHeart.classList.remove('boom'); void finalHeart.offsetWidth;
    finalHeart.classList.add('boom');
    heartMsg.textContent = msgs[msgI++ % msgs.length];
    setTimeout(() => finalHeart.classList.remove('boom'), 700);
  });

  /* replay */
  $('#againBtn').addEventListener('click', () => {
    downloadStarted = false;
    dlStatus.hidden = true;
    afterSection.hidden = true;
    endMark.hidden = true;
    swapTo(welcome, downloadSection);
  });
})();
