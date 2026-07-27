/* =====================================================================
   HER SECURITY — shared behaviour
   Vanilla JS, no dependencies. In WordPress this becomes an enqueued
   script; every widget is opt-in via data-attributes / element ids so
   nothing breaks on pages that don't use it.
   ===================================================================== */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- mobile menu ---------- */
  var toggle = document.querySelector('.menu-toggle');
  if (toggle) {
    toggle.addEventListener('click', function () {
      document.body.classList.toggle('menu-open');
      var open = document.body.classList.contains('menu-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
    });
  }

  /* ---------- language selector (visual, ready to wire to WPML/Polylang) ---------- */
  var lang = document.querySelector('.lang');
  if (lang) {
    var lbtn = lang.querySelector('.lang-btn');
    lbtn.addEventListener('click', function (e) {
      e.stopPropagation();
      lang.classList.toggle('open');
    });
    document.addEventListener('click', function () { lang.classList.remove('open'); });
    lang.querySelectorAll('.lang-menu a').forEach(function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        // Placeholder: in WordPress this href points at the translated URL.
        lang.querySelectorAll('.lang-menu a').forEach(function (x) { x.removeAttribute('aria-current'); });
        a.setAttribute('aria-current', 'true');
        lang.querySelector('.lang-btn .code').textContent = a.dataset.code || a.textContent.trim();
        lang.classList.remove('open');
      });
    });
  }

  /* ---------- hero slider ---------- */
  var slider = document.querySelector('[data-slider]');
  if (slider) {
    var slides = Array.prototype.slice.call(slider.querySelectorAll('.slide'));
    var dotsWrap = slider.querySelector('.slider-dots');
    var i = 0, timer = null, delay = 6000;

    slides.forEach(function (s, n) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Go to slide ' + (n + 1));
      b.addEventListener('click', function () { go(n); rearm(); });
      dotsWrap.appendChild(b);
    });
    var dots = Array.prototype.slice.call(dotsWrap.children);

    function go(n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('active', k === i); });
      dots.forEach(function (d, k) { d.setAttribute('aria-current', k === i ? 'true' : 'false'); });
    }
    function next() { go(i + 1); }
    function prev() { go(i - 1); }
    function rearm() { if (timer) clearInterval(timer); if (!reduce) timer = setInterval(next, delay); }

    var pn = slider.querySelector('.slider-arrow.next');
    var pp = slider.querySelector('.slider-arrow.prev');
    if (pn) pn.addEventListener('click', function () { next(); rearm(); });
    if (pp) pp.addEventListener('click', function () { prev(); rearm(); });
    slider.addEventListener('mouseenter', function () { if (timer) clearInterval(timer); });
    slider.addEventListener('mouseleave', rearm);

    go(0); rearm();
  }

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if (reveals.length && 'IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.14 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll('.faq-item').forEach(function (item) {
    var q = item.querySelector('.faq-q');
    var a = item.querySelector('.faq-a');
    if (!q || !a) return;
    q.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', function () {
      var open = item.classList.toggle('open');
      q.setAttribute('aria-expanded', open ? 'true' : 'false');
      a.style.maxHeight = open ? a.scrollHeight + 'px' : null;
    });
  });

  /* ---------- quiz ---------- */
  var quiz = document.querySelector('[data-quiz]');
  if (quiz && window.HS_QUIZ) {
    var data = window.HS_QUIZ;
    var idx = 0, score = 0, answered = false;
    var elMeta = quiz.querySelector('.quiz-meta');
    var elQ = quiz.querySelector('.quiz-q');
    var elOpts = quiz.querySelector('.quiz-opts');
    var elExplain = quiz.querySelector('.quiz-explain');
    var elNext = quiz.querySelector('[data-next]');
    var elBar = quiz.querySelector('.progress span');
    var elStage = quiz.querySelector('.quiz-stage');
    var elResult = quiz.querySelector('.quiz-result');

    function render() {
      answered = false;
      var q = data[idx];
      elMeta.textContent = 'Question ' + (idx + 1) + ' of ' + data.length;
      elQ.textContent = q.q;
      elOpts.innerHTML = '';
      elExplain.classList.remove('show');
      elExplain.textContent = q.explain || '';
      elNext.disabled = true;
      elBar.style.width = (idx / data.length * 100) + '%';
      q.options.forEach(function (opt, n) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'opt';
        b.textContent = opt;
        b.addEventListener('click', function () { choose(n, b); });
        elOpts.appendChild(b);
      });
    }
    function choose(n, btn) {
      if (answered) return;
      answered = true;
      var q = data[idx];
      var kids = elOpts.querySelectorAll('.opt');
      kids.forEach(function (k) { k.disabled = true; });
      if (n === q.answer) { btn.classList.add('correct'); score++; }
      else { btn.classList.add('wrong'); kids[q.answer].classList.add('correct'); }
      elExplain.classList.add('show');
      elNext.disabled = false;
    }
    elNext.addEventListener('click', function () {
      idx++;
      if (idx >= data.length) { finish(); } else { render(); }
    });
    function finish() {
      elStage.style.display = 'none';
      elResult.classList.add('show');
      elResult.querySelector('.quiz-score').textContent = score + ' / ' + data.length;
      var msg = elResult.querySelector('[data-msg]');
      if (msg) {
        msg.textContent = score === data.length
          ? 'Sharp. You already think in decisions, not fear — the membership sharpens it further.'
          : (score === 0
            ? 'Nobody teaches this. That is exactly why Her Security exists — start with the ebook.'
            : 'Most women get one of these wrong. The ones you missed are the ones we teach first.');
      }
    }
    var retake = quiz.querySelector('[data-retake]');
    if (retake) retake.addEventListener('click', function () {
      idx = 0; score = 0;
      elResult.classList.remove('show');
      elStage.style.display = '';
      render();
    });
    render();
  }

  /* ---------- footer year ---------- */
  var yr = document.querySelector('[data-year]');
  if (yr) yr.textContent = new Date().getFullYear();
})();
