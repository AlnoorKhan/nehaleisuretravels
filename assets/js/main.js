/* Neha's Leisure Travels — interactions & scroll animations (GSAP + ScrollTrigger) */
(function () {
  var WA = '918082634044';
  document.documentElement.classList.remove('no-js');

  /* Header + menu */
  var head = document.querySelector('.site-head');
  var onScroll = function () { head && head.classList.toggle('scrolled', window.scrollY > 40); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var burger = document.querySelector('.burger');
  if (burger) {
    burger.addEventListener('click', function () {
      var open = document.body.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', open);
    });
    document.querySelectorAll('.menu a').forEach(function (a) {
      a.addEventListener('click', function () { document.body.classList.remove('menu-open'); });
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') document.body.classList.remove('menu-open'); });
  }


  /* In-page links: land exactly on the section even while photos load / pinned sections settle */
  function samePage(url) {
    var norm = function (p) { return p.replace(/\/index(\.html)?$/, '/').replace(/\.html$/, ''); };
    return url.origin === location.origin && norm(url.pathname) === norm(location.pathname);
  }
  function goTo(id, smooth) {
    var el = document.getElementById(id); if (!el) return;
    var y = function () { return el.getBoundingClientRect().top + window.pageYOffset - 70; };
    window.scrollTo({ top: y(), behavior: smooth ? 'smooth' : 'auto' });
    [600, 1200, 2000].forEach(function (t) {
      setTimeout(function () { if (Math.abs(el.getBoundingClientRect().top - 70) > 40) window.scrollTo({ top: y(), behavior: 'auto' }); }, t);
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a) return;
    var url = new URL(a.href, location.href); if (!url.hash || !samePage(url)) return;
    var id = decodeURIComponent(url.hash.slice(1)); if (!document.getElementById(id)) return;
    e.preventDefault(); document.body.classList.remove('menu-open');
    history.pushState(null, '', url.hash); goTo(id, true);
  });
  window.addEventListener('load', function () {
    if (location.hash) { var id = decodeURIComponent(location.hash.slice(1)); setTimeout(function () { if (window.ScrollTrigger) ScrollTrigger.refresh(); goTo(id, false); }, 150); }
  });

  /* Travel date picker: themed calendar, no past dates */
  var dateEl = document.querySelector('.datepick');
  if (dateEl) {
    if (window.flatpickr) {
      flatpickr(dateEl, { minDate: 'today', dateFormat: 'd M Y', disableMobile: true, monthSelectorType: 'static', position: 'auto left' });
    } else { dateEl.type = 'date'; dateEl.min = new Date().toISOString().slice(0, 10); }
  }

  /* Enquiry form -> WhatsApp */
  var form = document.getElementById('quoteForm');
  if (form) {
    var params = new URLSearchParams(location.search);
    if (params.get('dest')) { var df = form.querySelector('[name=destination]'); if (df) df.value = params.get('dest'); }
    var msg = document.getElementById('formMsg');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = new FormData(form), name = (d.get('name') || '').trim(), wa = (d.get('whatsapp') || '').trim();
      msg.style.display = 'block';
      if (!name || !wa) { msg.textContent = 'Please add your name and WhatsApp number so Neha can get back to you.'; return; }
      var lines = ['Hi Neha! ✈️ I would like a customised quote.', '', 'Name: ' + name, 'WhatsApp: ' + wa];
      [['destination', 'Destination'], ['date', 'Travel Date'], ['travellers', 'Travellers'], ['budget', 'Budget'], ['special', 'Special requests']].forEach(function (k) {
        var v = (d.get(k[0]) || '').trim(); if (v) lines.push(k[1] + ': ' + v);
      });
      var url = 'https://wa.me/' + WA + '?text=' + encodeURIComponent(lines.join('\n'));
      msg.innerHTML = 'Your enquiry is ready in WhatsApp — just tap send. Didn\'t open? <a href="' + url + '" target="_blank" rel="noopener">Click here</a>.';
      var a = document.createElement('a'); a.href = url; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove();
    });
  }

  /* Destination filters (home) */
  document.querySelectorAll('[data-filter]').forEach(function (b) {
    b.addEventListener('click', function () {
      document.querySelectorAll('[data-filter]').forEach(function (x) { x.classList.toggle('on', x === b); });
      var f = b.dataset.filter;
      document.querySelectorAll('.track .dcard').forEach(function (c) { c.classList.toggle('hide', !(f === 'all' || c.dataset.kind === f)); });
      if (window.ScrollTrigger) ScrollTrigger.refresh();
    });
  });

  if (!window.gsap || !window.ScrollTrigger || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    document.documentElement.classList.add('no-js');
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true }); // stop jumps when the phone's address bar hides/shows

  /* Split big headings into words for a staggered rise */
  document.querySelectorAll('[data-split]').forEach(function (el) {
    var words = el.textContent.trim().split(/\s+/);
    el.innerHTML = words.map(function (w) { return '<span class="w"><span>' + w + '</span></span>'; }).join(' ');
    el.classList.add('split');
    gsap.from(el.querySelectorAll('.w>span'), {
      yPercent: 110, duration: 1, ease: 'power4.out', stagger: 0.06,
      scrollTrigger: { trigger: el, start: 'top 85%' }
    });
  });

  /* Generic reveals */
  gsap.utils.toArray('.rv').forEach(function (el) {
    gsap.from(el, { y: 50, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });
  ScrollTrigger.batch('.rv-batch', {
    start: 'top 88%',
    onEnter: function (els) { gsap.from(els, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1 }); }
  });

  /* ===== HOME STORY ===== */
  var story = document.querySelector('.story');
  if (story) {
    var lines = gsap.utils.toArray('.story .line');
    var tl = gsap.timeline({
      scrollTrigger: { trigger: story, start: 'top top', end: '+=320%', scrub: 1, pin: true }
    });
    tl.to('.story .l-far', { yPercent: -6, ease: 'none' }, 0)
      .to('.story .l-mid', { yPercent: -12, ease: 'none' }, 0)
      .to('.story .l-near', { yPercent: -4, scale: 1.08, transformOrigin: '50% 100%', ease: 'none' }, 0)
      .to('.story .sun', { y: '-38vh', ease: 'none' }, 0)
      .to('.story .rays', { xPercent: 8, ease: 'none' }, 0)
      .to('.story .birds', { x: '40vw', y: '-10vh', ease: 'none' }, 0)
      .to('.scroll-cue', { opacity: 0, duration: 0.1 }, 0);
    // statements swap
    lines.forEach(function (ln, i) {
      if (i > 0) tl.fromTo(ln, { opacity: 0, y: 80 }, { opacity: 1, y: 0, duration: 0.12 }, i * 0.3);
      if (i < lines.length - 1) tl.to(ln, { opacity: 0, y: -80, duration: 0.1 }, i * 0.3 + 0.2);
    });
    var cloudAt = lines.length * 0.3 - 0.05;
    tl.to(lines[lines.length - 1], { opacity: 0, y: -60, duration: 0.15 }, cloudAt + 0.1)
      .fromTo('.story .clouds-up', { yPercent: 100 }, { yPercent: 0, ease: 'power1.out', duration: 0.35 }, cloudAt);

    // plane flies across the sky with scroll
    var sky = document.querySelector('.sky-scene');
    if (sky) {
      var t2 = gsap.timeline({ scrollTrigger: { trigger: sky, start: 'top top', end: '+=200%', scrub: 1, pin: true } });
      t2.fromTo('.sky-scene .plane', { x: '-60vw', y: '30vh', rotate: -4 }, { x: '110vw', y: '-25vh', rotate: -12, ease: 'none', duration: 1 }, 0)
        .to('.sky-scene .c1', { x: '-30vw', ease: 'none', duration: 1 }, 0)
        .to('.sky-scene .c2', { x: '-50vw', ease: 'none', duration: 1 }, 0)
        .to('.sky-scene .c3', { x: '-18vw', ease: 'none', duration: 1 }, 0)
        .from('.sky-scene .copy > *', { y: 60, opacity: 0, stagger: 0.08, duration: 0.3 }, 0.15);
    }

    // sea: title then mountains rise
    var sea = document.querySelector('.sea-scene');
    if (sea) {
      var t3 = gsap.timeline({ scrollTrigger: { trigger: sea, start: 'top top', end: '+=90%', scrub: 1, pin: true } });
      t3.from('.sea-scene .m-back', { yPercent: 30, ease: 'none' }, 0)
        .from('.sea-scene .m-front', { yPercent: 45, ease: 'none' }, 0)
        .from('.sea-scene .waves', { yPercent: 20, ease: 'none' }, 0)
        .fromTo('.sea-scene .title', { scale: 0.7, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power2.out', duration: 0.5 }, 0)
        .to('.sea-scene .title', { y: '-30vh', opacity: 0, duration: 0.4 }, 0.6);
    }
  }

  /* Horizontal pinned scroll (destinations on home, gallery on destination pages) */
  gsap.utils.toArray('[data-hscroll]').forEach(function (sec) {
    var track = sec.querySelector('.track, .hscroll');
    if (!track) return;
    var dist = function () { return Math.max(0, track.scrollWidth - window.innerWidth); };
    gsap.to(track, {
      x: function () { return -dist(); }, ease: 'none',
      scrollTrigger: { trigger: sec, start: 'top top', end: function () { return '+=' + dist(); }, scrub: 1, pin: true, invalidateOnRefresh: true }
    });
  });

  /* Services words */
  gsap.utils.toArray('.svc').forEach(function (s) {
    gsap.from(s.querySelector('h3'), { xPercent: -12, opacity: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 80%' } });
    gsap.from(s.querySelector('.svc-body'), { y: 40, opacity: 0, duration: 1, delay: 0.15, ease: 'power3.out', scrollTrigger: { trigger: s, start: 'top 80%' } });
  });

  /* Polaroids drift */
  gsap.utils.toArray('.polaroid').forEach(function (p, i) {
    gsap.fromTo(p, { y: 80 + i * 40 }, { y: -40 - i * 20, ease: 'none', scrollTrigger: { trigger: '.collage', start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* Flight path draws itself */
  var path = document.querySelector('.how .path path');
  if (path) {
    var len = path.getTotalLength();
    gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    gsap.to(path, { strokeDashoffset: 0, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top 70%', end: 'bottom 60%', scrub: true } });
    gsap.from('.how .mini-plane', { opacity: 0, scrollTrigger: { trigger: '.how', start: 'top 60%' } });
  }

  /* Masonry parallax */
  gsap.utils.toArray('.masonry figure').forEach(function (f, i) {
    gsap.from(f, { y: 60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: f, start: 'top 92%' } });
  });

  /* Sunset hills rise */
  var hills = document.querySelector('.enquiry .hills');
  if (hills) gsap.from(hills, { yPercent: 40, ease: 'none', scrollTrigger: { trigger: '.enquiry', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* ===== DESTINATION PAGE ===== */
  var dh = document.querySelector('.d-hero');
  if (dh) {
    gsap.to('.d-hero .bg img, .d-hero .bg.illus', { scale: 1, duration: 2.2, ease: 'power2.out' });
    gsap.from('.d-hero h1', { yPercent: 100, duration: 1.2, ease: 'power4.out' });
    gsap.from('.d-hero .inner > *:not(h1)', { y: 30, opacity: 0, duration: 1, delay: 0.4, stagger: 0.1, ease: 'power3.out' });
    gsap.to('.d-hero .bg', { yPercent: 25, ease: 'none', scrollTrigger: { trigger: dh, start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.d-hero .inner', { yPercent: -40, opacity: 0, ease: 'none', scrollTrigger: { trigger: dh, start: 'top top', end: 'bottom top', scrub: true } });
  }
  gsap.utils.toArray('.hl').forEach(function (h) {
    gsap.from(h.children, { y: 40, opacity: 0, stagger: 0.08, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } });
  });
  gsap.utils.toArray('.day').forEach(function (d) {
    gsap.from(d, { x: -60, opacity: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: d, start: 'top 90%' } });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
