/* ==========================================================================
   OVERFLOW STUDIO
   Motion exists only to explain the model: capacity, activation, flow.
   Everything here degrades to a readable static diagram without JS
   and freezes at its explained state under prefers-reduced-motion.
   ========================================================================== */
(function () {
  'use strict';

  /* ------------------------------------------------------------------
     CONTACT DESTINATION
     Set this to the destination the CTAs should point at
     (e.g. 'mailto:name@example.com' or a scheduling/intake URL).
     Left empty, every CTA simply scrolls to the final "Activate" section.
     ------------------------------------------------------------------ */
  var CONTACT_URL = '';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var timers = [];

  function wire(el, name, fn) { el && el.addEventListener(name, fn); }

  /* ---------- CTAs ---------- */
  if (CONTACT_URL) {
    $$('[data-cta]').forEach(function (a) {
      a.setAttribute('href', CONTACT_URL);
      if (/^https?:/i.test(CONTACT_URL)) { a.setAttribute('rel', 'noopener'); }
    });
  }

  /* ---------- nav ---------- */
  var nav = $('#nav');
  var toggle = $('#navToggle');
  var panel = $('#navPanel');

  var onScrollNav = function () {
    if (nav) { nav.classList.toggle('is-stuck', window.scrollY > 24); }
  };
  onScrollNav();

  function closePanel() {
    if (!panel) { return; }
    panel.classList.remove('is-open');
    panel.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
  }
  wire(toggle, 'click', function () {
    var open = toggle.getAttribute('aria-expanded') === 'true';
    if (open) { closePanel(); return; }
    panel.hidden = false;
    panel.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
  });
  $$('#navPanel a').forEach(function (a) { wire(a, 'click', closePanel); });
  wire(document, 'keydown', function (e) { if (e.key === 'Escape') { closePanel(); } });

  /* active section in nav */
  var navLinks = $$('.nav-links a');
  var targets = navLinks
    .map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); })
    .filter(Boolean);

  if (targets.length && 'IntersectionObserver' in window) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        navLinks.forEach(function (a) {
          a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    targets.forEach(function (t) { navObs.observe(t); });
  }

  /* ---------- reveals ---------- */
  var revealables = $$('[data-reveal], [data-stack]');

  /* stagger siblings so a group arrives as a sequence, not a burst */
  revealables.forEach(function (el) {
    if (!el.hasAttribute('data-reveal')) { return; }
    var parent = el.parentNode;
    if (typeof parent.__ovIdx !== 'number') { parent.__ovIdx = 0; }
    el.style.setProperty('--d', Math.min(parent.__ovIdx, 5) * 90 + 'ms');
    parent.__ovIdx += 1;
  });

  if ('IntersectionObserver' in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) { return; }
        en.target.classList.add('is-in');
        revObs.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revealables.forEach(function (el) { revObs.observe(el); });
  } else {
    revealables.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ------------------------------------------------------------------
     A tiny sequencer: runs a phase list on an element, pauses when the
     element leaves the viewport or the tab is hidden.
     ------------------------------------------------------------------ */
  function Sequence(el, steps, opts) {
    opts = opts || {};
    var i = 0;
    var t = null;
    var running = false;

    function apply(step) {
      el.setAttribute('data-phase', step.phase);
      if (opts.onStep) { opts.onStep(step, i); }
    }

    function next() {
      apply(steps[i]);
      t = setTimeout(function () {
        i += 1;
        if (i >= steps.length) {
          if (!opts.loop) { running = false; return; }
          i = 0;
        }
        next();
      }, steps[i].hold);
      timers.push(t);
    }

    return {
      start: function () {
        if (running || reduced.matches) { return; }
        running = true;
        next();
      },
      stop: function () {
        running = false;
        clearTimeout(t);
      },
      settle: function () {
        i = Math.max(0, steps.length - (opts.settleFromEnd || 1));
        apply(steps[i]);
      },
      isRunning: function () { return running; }
    };
  }

  function whenVisible(el, onIn, onOut) {
    if (!('IntersectionObserver' in window)) { onIn(); return; }
    var obs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { onIn(); } else if (onOut) { onOut(); }
      });
    }, { threshold: 0.25 });
    obs.observe(el);
  }

  /* ------------------------------------------------------------------
     HERO — the capacity rail.
     gap → approach → align → lock → stabilise → release → gap
     ------------------------------------------------------------------ */
  var rail = $('#heroRail');
  var railState = $('#railState');

  var RAIL_STEPS = [
    { phase: 'gap',      hold: 2200, label: 'Capacity gap' },
    { phase: 'approach', hold: 1300, label: 'Product department · incoming' },
    { phase: 'align',    hold: 850,  label: 'Aligning' },
    { phase: 'locked',   hold: 700,  label: 'Locked in' },
    { phase: 'stable',   hold: 5600, label: 'System complete · work shipping' },
    { phase: 'release',  hold: 1700, label: 'Capacity released' }
  ];

  if (rail) {
    var railSeq = Sequence(rail, RAIL_STEPS, {
      loop: true,
      onStep: function (step) { if (railState) { railState.textContent = step.label; } }
    });

    if (reduced.matches) {
      rail.setAttribute('data-phase', 'stable');
      if (railState) { railState.textContent = 'System complete · work shipping'; }
    } else {
      whenVisible(rail, railSeq.start, railSeq.stop);
      wire(document, 'visibilitychange', function () {
        if (document.hidden) { railSeq.stop(); } else { railSeq.start(); }
      });
    }
  }

  /* closing rail — runs once, then stays complete */
  var endRail = $('#endRail');
  if (endRail) {
    if (reduced.matches) {
      endRail.setAttribute('data-phase', 'stable');
    } else {
      var done = false;
      whenVisible(endRail, function () {
        if (done) { return; }
        done = true;
        ['approach', 'align', 'locked', 'stable'].forEach(function (p, n) {
          timers.push(setTimeout(function () { endRail.setAttribute('data-phase', p); }, 250 + n * 780));
        });
      });
    }
  }

  /* ------------------------------------------------------------------
     MODULAR CAPACITY — plug in, use, swap out.
     ------------------------------------------------------------------ */
  var swap = $('#swapViz');
  var swapMod = $('#swapMod span');
  var swapState = $('#swapState');
  var MODULES = ['Product', 'Another capability'];
  var modIndex = 0;

  if (swap) {
    var SWAP_STEPS = [
      { phase: 'empty', hold: 1600 },
      { phase: 'in',    hold: 1200 },
      { phase: 'hold',  hold: 3600 },
      { phase: 'out',   hold: 1400 }
    ];

    var swapSeq = Sequence(swap, SWAP_STEPS, {
      loop: true,
      onStep: function (step) {
        if (step.phase === 'empty') {
          if (swapMod) { swapMod.textContent = MODULES[modIndex]; }
          if (swapState) { swapState.textContent = 'Nothing permanent added'; }
        } else if (step.phase === 'in' || step.phase === 'hold') {
          if (swapState) { swapState.textContent = MODULES[modIndex] + ' · activated'; }
        } else {
          if (swapState) { swapState.textContent = 'Released — swap when the need changes'; }
          modIndex = (modIndex + 1) % MODULES.length;
        }
      }
    });

    if (reduced.matches) {
      swap.setAttribute('data-phase', 'hold');
      if (swapMod) { swapMod.textContent = MODULES[0]; }
      if (swapState) { swapState.textContent = 'Product · activated'; }
    } else {
      whenVisible(swap, swapSeq.start, swapSeq.stop);
      wire(document, 'visibilitychange', function () {
        if (document.hidden) { swapSeq.stop(); } else { swapSeq.start(); }
      });
    }
  }

  /* ------------------------------------------------------------------
     CAPABILITIES — the outcome determines the team.
     ------------------------------------------------------------------ */
  var tabs = $$('.caps-tab');
  var caps = $$('.cap');
  var grid = $('#caps-grid');

  function selectOutcome(tab) {
    var on = (tab.getAttribute('data-caps') || '').split(',');
    tabs.forEach(function (t) {
      var is = t === tab;
      t.classList.toggle('is-on', is);
      t.setAttribute('aria-selected', is ? 'true' : 'false');
      t.setAttribute('tabindex', is ? '0' : '-1');
    });
    if (grid) { grid.setAttribute('aria-labelledby', tab.id); }
    caps.forEach(function (c) {
      c.classList.toggle('is-on', on.indexOf(c.getAttribute('data-cap')) > -1);
    });
  }

  tabs.forEach(function (tab, n) {
    tab.setAttribute('tabindex', tab.classList.contains('is-on') ? '0' : '-1');
    wire(tab, 'click', function () { selectOutcome(tab); });
    wire(tab, 'keydown', function (e) {
      var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (!d) { return; }
      e.preventDefault();
      var nextTab = tabs[(n + d + tabs.length) % tabs.length];
      nextTab.focus();
      selectOutcome(nextTab);
    });
  });

  /* ------------------------------------------------------------------
     HOW IT WORKS — scroll-linked progress (never scroll-jacked).
     ------------------------------------------------------------------ */
  var stepsWrap = $('#steps');
  var stepsFill = $('#stepsFill');
  var stepEls = $$('[data-step]');
  var stepNow = $('#stepNow');
  var stepLabel = $('#stepLabel');
  var ticking = false;

  function updateSteps() {
    ticking = false;
    if (!stepsWrap || !stepsFill) { return; }
    var r = stepsWrap.getBoundingClientRect();
    var mid = window.innerHeight * 0.55;
    var p = (mid - r.top) / Math.max(r.height, 1);
    p = Math.max(0, Math.min(1, p));
    stepsFill.style.height = (p * 100) + '%';
    var active = 0;
    stepEls.forEach(function (s, n) {
      var sr = s.getBoundingClientRect();
      var on = sr.top < mid;
      s.classList.toggle('is-on', on);
      if (on) { active = n; }
    });
    if (stepNow) { stepNow.textContent = ('0' + (active + 1)).slice(-2); }
    if (stepLabel) {
      var h = stepEls[active] && stepEls[active].querySelector('.step-h');
      if (h) { stepLabel.textContent = h.textContent; }
    }
  }

  function onScroll() {
    onScrollNav();
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(updateSteps);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateSteps, { passive: true });
  updateSteps();

  /* ------------------------------------------------------------------
     PROOF — the counter rises once, factually.
     ------------------------------------------------------------------ */
  $$('[data-count]').forEach(function (el) {
    var target = parseFloat(el.getAttribute('data-count')) || 0;
    if (reduced.matches) { el.textContent = String(target); return; }
    var ran = false;
    el.textContent = '0';
    whenVisible(el, function () {
      if (ran) { return; }
      ran = true;
      var dur = 1100;
      var t0 = null;
      var tick = function (t) {
        if (t0 === null) { t0 = t; }
        var k = Math.min(1, (t - t0) / dur);
        var eased = 1 - Math.pow(1 - k, 3);
        el.textContent = String(Math.round(eased * target));
        if (k < 1) { window.requestAnimationFrame(tick); }
      };
      window.requestAnimationFrame(tick);
    });
  });

  /* if the motion preference changes mid-session, stop everything moving */
  var onPrefChange = function () {
    if (!reduced.matches) { return; }
    timers.forEach(clearTimeout);
    if (rail) { rail.setAttribute('data-phase', 'stable'); }
    if (endRail) { endRail.setAttribute('data-phase', 'stable'); }
    if (swap) { swap.setAttribute('data-phase', 'hold'); }
  };
  if (reduced.addEventListener) { reduced.addEventListener('change', onPrefChange); }
  else if (reduced.addListener) { reduced.addListener(onPrefChange); }
}());
