/* THE BOPP BAGS - slider, parallax engine, reveal, WhatsApp enquiry. No libraries. */
(function () {
  'use strict';
  var WHATSAPP = '918124621135'; // change the number here for the contact form
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- menu ---- */
  var header = $('.header'), burger = $('.burger');
  if (burger) burger.addEventListener('click', function () {
    burger.setAttribute('aria-expanded', header.classList.toggle('nav-open'));
  });
  var sub = $('.sub-toggle');
  if (sub) sub.addEventListener('click', function () {
    sub.setAttribute('aria-expanded', sub.parentNode.classList.toggle('open'));
  });
  $$('.nav a').forEach(function (a) {
    a.addEventListener('click', function () {
      if (header && header.classList.contains('nav-open')) {
        header.classList.remove('nav-open');
        if (burger) burger.setAttribute('aria-expanded', 'false');
      }
    });
  });

  /* ---- scroll reveal ---- */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else reveals.forEach(function (el) { el.classList.add('in'); });

  /* ---- home banner slider ---- */
  var hero = $('.hero');
  if (hero) {
    var hTrack = $('.hero-track', hero), hSlides = $$('.hero-slide', hero), hDots = $$('.hero-dot', hero);
    var hPrev = $('.hero-arrow--prev', hero), hNext = $('.hero-arrow--next', hero);
    var now = 0, startX = null, startY = null, timer = null, paused = false;
    if (hTrack && hSlides.length > 1) {
      var stopAuto = function () { if (timer) { clearInterval(timer); timer = null; } };
      var startAuto = function () {
        stopAuto();
        if (!reduce && !paused) timer = setInterval(function () { go(now + 1); }, 5500);
      };
      var go = function (n) {
        now = (n + hSlides.length) % hSlides.length;
        hTrack.style.transform = 'translate3d(' + (-now * 100) + '%,0,0)';
        hSlides.forEach(function (s, i) {
          s.classList.toggle('is-active', i === now);
          s.setAttribute('aria-hidden', String(i !== now));
        });
        hDots.forEach(function (d, i) {
          var active = i === now;
          d.classList.toggle('is-active', active);
          d.setAttribute('aria-selected', String(active));
        });
      };
      hDots.forEach(function (d, i) { d.addEventListener('click', function () { go(i); startAuto(); }); });
      if (hPrev) hPrev.addEventListener('click', function () { go(now - 1); startAuto(); });
      if (hNext) hNext.addEventListener('click', function () { go(now + 1); startAuto(); });
      hero.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { go(now + 1); startAuto(); }
        if (e.key === 'ArrowLeft') { go(now - 1); startAuto(); }
      });
      hero.addEventListener('mouseenter', function () { paused = true; stopAuto(); });
      hero.addEventListener('mouseleave', function () { paused = false; startAuto(); });
      hero.addEventListener('focusin', function () { paused = true; stopAuto(); });
      hero.addEventListener('focusout', function () { paused = false; startAuto(); });
      hero.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1 || e.target.closest('.hero-arrow, .hero-dots')) { startX = null; startY = null; return; }
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        stopAuto();
      }, { passive: true });
      hero.addEventListener('touchend', function (e) {
        if (startX === null || !e.changedTouches.length) { startAuto(); return; }
        var dx = e.changedTouches[0].clientX - startX;
        var dy = e.changedTouches[0].clientY - startY;
        startX = null;
        startY = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) go(now + (dx < 0 ? 1 : -1));
        startAuto();
      }, { passive: true });
      hero.addEventListener('touchcancel', function () { startX = null; startY = null; startAuto(); }, { passive: true });
      go(0);
      startAuto();
    }
  }

  /* ---- bag showcase click carousel ---- */
  var rail = $('.rail');
  if (rail) {
    var rTrack = $('.rail-track', rail), rViewport = $('.rail-viewport', rail);
    var rCards = $$('.card', rTrack), rDotsBox = $('.rail-dots', rail);
    var rPrev = $('.rail-prev', rail), rNext = $('.rail-next', rail);
    var rIdx = 0, rMax = 0, rLastMax = -1, rStartX = null, rStartY = null;

    var rCols = function () {
      return parseInt(getComputedStyle(rail).getPropertyValue('--cols'), 10) || 1;
    };
    var paintRail = function () {
      if (!rCards.length) return;
      var offset = rCards[rIdx].offsetLeft - rCards[0].offsetLeft;
      rTrack.style.transform = 'translate3d(' + (-offset) + 'px,0,0)';
      $$('.rail-dot', rDotsBox).forEach(function (dot, i) {
        var active = i === rIdx;
        dot.classList.toggle('is-active', active);
        dot.setAttribute('aria-selected', active);
      });
    };
    var goRail = function (n) {
      if (rMax <= 0) { rIdx = 0; paintRail(); return; }
      if (n > rMax) rIdx = 0;
      else if (n < 0) rIdx = rMax;
      else rIdx = n;
      paintRail();
    };
    var layoutRail = function () {
      rMax = Math.max(0, rCards.length - rCols());
      if (rIdx > rMax) rIdx = rMax;
      if (rMax !== rLastMax) {
        rLastMax = rMax;
        rDotsBox.innerHTML = '';
        for (var i = 0; i <= rMax; i++) {
          (function (idx) {
            var btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'rail-dot';
            btn.setAttribute('role', 'tab');
            btn.setAttribute('aria-label', 'Show slide ' + (idx + 1));
            btn.addEventListener('click', function () { goRail(idx); });
            rDotsBox.appendChild(btn);
          })(i);
        }
      }
      paintRail();
    };

    if (rPrev) rPrev.addEventListener('click', function () { goRail(rIdx - 1); });
    if (rNext) rNext.addEventListener('click', function () { goRail(rIdx + 1); });
    rail.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') goRail(rIdx + 1);
      if (e.key === 'ArrowLeft') goRail(rIdx - 1);
    });
    if (rViewport) {
      rViewport.addEventListener('touchstart', function (e) {
        if (e.touches.length !== 1) { rStartX = null; rStartY = null; return; }
        rStartX = e.touches[0].clientX;
        rStartY = e.touches[0].clientY;
      }, { passive: true });
      rViewport.addEventListener('touchend', function (e) {
        if (rStartX === null || !e.changedTouches.length) return;
        var dx = e.changedTouches[0].clientX - rStartX;
        var dy = e.changedTouches[0].clientY - rStartY;
        rStartX = null;
        rStartY = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.2) goRail(rIdx + (dx < 0 ? 1 : -1));
      }, { passive: true });
      rViewport.addEventListener('touchcancel', function () { rStartX = null; rStartY = null; }, { passive: true });
    }
    rail.addEventListener('focusin', function (e) {
      var card = e.target.closest('.card');
      if (!card) return;
      var cIdx = rCards.indexOf(card);
      if (cIdx !== -1) goRail(Math.min(cIdx, rMax));
    });
    window.addEventListener('resize', layoutRail);
    window.addEventListener('load', layoutRail);
    layoutRail();
  }

  /* ---- parallax engine ---- */
  var progress = $('.progress');
  var items = [], layers = $('.layers');
  var vh = 0, target = window.scrollY, current = target, mx = 0, my = 0, cmx = 0, cmy = 0, running = false;

  function top(el) { return el.getBoundingClientRect().top + window.scrollY; }

  function measure() {
    vh = window.innerHeight;
    var small = window.innerWidth < 992;
    items = $$('[data-speed]').map(function (el) {
      if (small && el.closest('.hero, .banner')) {
        el.style.transform = '';
        el.style.opacity = '';
        return null;
      }
      var box = el.closest('[data-scene]') || el.parentElement;
      return { el: el, box: box, top: top(box), h: box.offsetHeight,
               speed: parseFloat(el.getAttribute('data-speed')) * (small ? 0.5 : 1),
               from: el.getAttribute('data-from'), max: parseFloat(el.getAttribute('data-max')) || 0 };
    }).filter(Boolean);
    paint();
    kick();
  }

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  function pinned(section) {
    var r = top(section), pin = $('.pin', section);
    var offset = parseFloat(getComputedStyle(pin).top) || 0;
    return clamp((current - r + offset) / Math.max(1, section.offsetHeight - pin.offsetHeight), 0, 1);
  }

  function paint() {
    var doc = document.documentElement.scrollHeight - vh;
    header.classList.toggle('is-scrolled', target > 10);
    if (progress) progress.style.transform = 'scaleX(' + clamp(target / Math.max(1, doc), 0, 1) + ')';
    if (reduce) return;

    items.forEach(function (i) {
      if (i.top - current > vh * 1.3 || i.top + i.h - current < -vh * 0.3) return;
      // "top" layers move from the page top; others are centred on the screen
      var d = i.from === 'top' ? current : (current + vh / 2) - (i.top + i.h / 2);
      var y = d * i.speed;
      if (i.max) y = clamp(y, -i.max, i.max);
      var depth = i.el.getAttribute('data-mouse');
      var x = depth ? cmx * depth : 0;
      if (depth) y += cmy * depth;
      i.el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px,0)';
      if (i.el.hasAttribute('data-fade')) i.el.style.opacity = clamp(1 - current / (i.h * 0.85), 0, 1);
    });

    if (layers) {
      var p = pinned(layers), open = clamp(p / 0.68, 0, 1);
      $('.stack', layers).style.setProperty('--p', open.toFixed(3));
      $$('.steps li', layers).forEach(function (li, n) { li.classList.toggle('on', p >= n * 0.22); });
    }
  }

  function frame() {
    current += (target - current) * 0.12; // easing gives the smooth glide
    cmx += (mx - cmx) * 0.06;
    cmy += (my - cmy) * 0.06;
    var settled = Math.abs(target - current) < 0.4 && Math.abs(mx - cmx) < 0.002 && Math.abs(my - cmy) < 0.002;
    if (settled) current = target;
    paint();
    if (settled) running = false; else requestAnimationFrame(frame);
  }
  function kick() { if (!running) { running = true; requestAnimationFrame(frame); } }

  window.addEventListener('scroll', function () { target = window.scrollY; kick(); }, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  if (hero && !reduce && window.matchMedia('(pointer: fine)').matches) {
    hero.addEventListener('mousemove', function (e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      kick();
    });
  }
  measure();

  /* ---- contact form -> WhatsApp ---- */
  var form = $('#enquiry-form');
  if (form) {
    var wanted = new URLSearchParams(location.search).get('product');
    if (wanted) form.elements.product.value = wanted;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var lines = ['Hi THE BOPP BAGS, I have a product enquiry.',
        'Name: ' + f.name.value,
        'Email: ' + f.email.value,
        f.phone.value ? 'Phone: ' + f.phone.value : '',
        'Product: ' + f.product.value,
        f.message.value ? 'Message: ' + f.message.value : ''];
      var url = 'https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.filter(Boolean).join('\n'));
      if (!window.open(url, '_blank')) location.href = url;
    });
  }
})();
