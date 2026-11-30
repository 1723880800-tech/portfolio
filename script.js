/* =========================================================
   Yan Xinyu — Portfolio
   Interaction layer: preloader, cursor, reveal, counters,
   lightbox, adaptive header, parallax.
   ========================================================= */
(function () {
  'use strict';

  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- PRELOADER ---------- */
  var preloader = $('#preloader');
  var countEl = $('#preloaderCount');
  var barEl = $('#preloaderBar');

  function startShow() {
    if (!preloader) return;
    var pct = 0;
    var timer = setInterval(function () {
      pct += Math.random() * 16 + 9;
      if (pct >= 100) pct = 100;
      countEl.textContent = Math.floor(pct);
      barEl.style.width = pct + '%';
      if (pct >= 100) {
        clearInterval(timer);
        setTimeout(function () {
          preloader.classList.add('done');
          document.body.style.overflow = '';
          revealAll();
        }, 320);
      }
    }, 90);
    document.body.style.overflow = 'hidden';
  }

  /* ---------- REVEAL ON SCROLL ---------- */
  var revealObserver = null;
  function revealAll() {
    var items = $$('.reveal:not(.in)');
    if (!items.length) return;
    if (reduced || !('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('in'); });
      return;
    }
    if (!revealObserver) {
      revealObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('in');
            revealObserver.unobserve(e.target);
          }
        });
      }, { threshold: 0.04, rootMargin: '0px 0px -3% 0px' });
    }
    items.forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- HEADER STATE ---------- */
  var header = $('#header');
  var darkZones = [];
  function collectZones() {
    darkZones = $$('.slide-dark, .iss-dark').map(function (el) {
      return { el: el, rect: el.getBoundingClientRect() };
    });
  }
  function updateHeader() {
    if (!header) return;
    var y = window.scrollY || window.pageYOffset;
    header.classList.toggle('stuck', y > 40);

    var probe = 28;
    var overDark = false;
    for (var i = 0; i < darkZones.length; i++) {
      var r = darkZones[i].el.getBoundingClientRect();
      if (probe >= r.top && probe <= r.bottom) { overDark = true; break; }
    }
    header.classList.toggle('dark-mode', overDark);
  }

  /* ---------- CURSOR ---------- */
  var cursor = $('#cursor');
  var cursorLabel = $('#cursorLabel');
  var cx = 0, cy = 0, tx = 0, ty = 0, cursorOn = false;

  if (cursor && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    document.body.classList.add('has-cursor');
    document.addEventListener('mousemove', function (e) {
      tx = e.clientX; ty = e.clientY;
      if (!cursorOn) { cursorOn = true; cx = tx; cy = ty; cursor.style.opacity = '1'; }
    });
    document.addEventListener('mouseleave', function () { cursor.style.opacity = '0'; });

    function loop() {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      cursor.style.transform = 'translate(' + cx + 'px,' + cy + 'px) translate(-50%,-50%)';
      requestAnimationFrame(loop);
    }
    loop();

    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor], .figure, a, button');
      if (!t) return;
      var label = t.getAttribute('data-cursor') || (t.classList.contains('figure') ? 'View' : '');
      if (label) {
        cursorLabel.textContent = label;
        cursor.classList.add('label');
      } else {
        cursor.classList.add('active');
      }
    });
    document.addEventListener('mouseout', function (e) {
      var t = e.target.closest('[data-cursor], .figure, a, button');
      if (!t) return;
      cursor.classList.remove('label', 'active');
    });
  }

  /* ---------- PARALLAX ---------- */
  var parallaxItems = $$('[data-parallax]');
  function parallax() {
    if (reduced) return;
    var y = window.scrollY || window.pageYOffset;
    parallaxItems.forEach(function (img) {
      var amount = parseFloat(img.getAttribute('data-parallax')) || 0.1;
      img.style.transform = 'translate3d(0,' + (y * amount).toFixed(2) + 'px,0) scale(1.06)';
    });
  }

  /* ---------- COUNTERS ---------- */
  function animateCount(el) {
    var raw = el.getAttribute('data-count');
    var target = parseFloat(raw);
    var decimals = (String(raw).split('.')[1] || '').length;
    var prefix = el.getAttribute('data-prefix') || '';
    var suffix = el.getAttribute('data-suffix') || '';
    var dur = 1400;
    var start = null;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var val = target * eased;
      el.textContent = prefix + (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  var countObserver = null;
  function observeCounters() {
    var nums = $$('.stat-num[data-count]');
    if (!nums.length) return;
    if (!('IntersectionObserver' in window)) { nums.forEach(animateCount); return; }
    countObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { animateCount(e.target); countObserver.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    nums.forEach(function (n) { countObserver.observe(n); });
  }

  /* ---------- LIGHTBOX ---------- */
  var lb = $('#lightbox');
  var lbImage = $('#lbImage');
  var lbCaption = $('#lbCaption');
  var lbItems = [];
  var lbIndex = 0;

  function openLb(list, index) {
    lbItems = list; lbIndex = index;
    paintLb();
    lb.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function paintLb() {
    var it = lbItems[lbIndex];
    if (!it) return;
    lbImage.src = it.img;
    lbImage.alt = it.alt || '';
    lbCaption.textContent = it.cap || '';
  }
  function closeLb() {
    lb.classList.remove('open');
    document.body.style.overflow = '';
  }
  function stepLb(dir) {
    if (!lbItems.length) return;
    lbIndex = (lbIndex + dir + lbItems.length) % lbItems.length;
    paintLb();
  }

  document.addEventListener('click', function (e) {
    var fig = e.target.closest('.figure');
    if (fig) {
      var group = Array.prototype.slice.call(fig.parentNode.querySelectorAll('.figure'));
      var list = group.map(function (f) {
        var img = f.querySelector('img');
        var cap = f.querySelector('figcaption');
        return {
          img: img ? img.src : '',
          alt: img ? img.alt : '',
          cap: cap ? cap.textContent.trim() : ''
        };
      });
      openLb(list, group.indexOf(fig));
      return;
    }
    if (e.target.closest('#lbClose') || e.target === lb) { closeLb(); return; }
    if (e.target.closest('#lbPrev')) { stepLb(-1); return; }
    if (e.target.closest('#lbNext')) { stepLb(1); return; }
  });
  document.addEventListener('keydown', function (e) {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') stepLb(-1);
    if (e.key === 'ArrowRight') stepLb(1);
  });

  /* ---------- MOBILE NAV ---------- */
  var burger = $('#burger');
  var nav = $('#nav');
  burger.addEventListener('click', function () {
    nav.classList.toggle('open');
    document.body.style.overflow = nav.classList.contains('open') ? 'hidden' : '';
  });
  $$('#nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      nav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  /* ---------- SMOOTH ANCHOR SCROLL ---------- */
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      var id = a.getAttribute('href');
      if (!id || id === '#') return;
      var target = document.querySelector(id);
      if (!target) return;
      e.preventDefault();
      var offset = id === '#top' ? 0 : 72;
      var top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top: top, behavior: reduced ? 'auto' : 'smooth' });
      if (history.replaceState) history.replaceState(null, '', id);
    });
  });

  /* ---------- SCROLL HANDLER ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      updateHeader();
      parallax();
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', function () { collectZones(); updateHeader(); parallax(); });

  /* ---------- BOOT ---------- */
  collectZones();
  updateHeader();
  parallax();
  observeCounters();
  revealAll();
  startShow();
})();
