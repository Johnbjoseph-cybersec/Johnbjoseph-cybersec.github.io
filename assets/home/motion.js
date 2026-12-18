/* Light editorial motion layer (John, 19 Dec 2026: "best transitions, scroll effects, animations and 3D effects").
   Scroll-driven only: nothing follows the cursor. Every effect is isolated; with JS off or reduced motion the page is static and complete. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof window.gsap === 'undefined' || typeof window.ScrollTrigger === 'undefined') return;
  gsap.registerPlugin(ScrollTrigger);
  function safe(name, fn) { try { fn(); } catch (e) { if (window.console) console.warn('[motion] ' + name + ' skipped:', e); } }
  function $(s) { return document.querySelector(s); }
  function all(s) { return gsap.utils.toArray(s); }
  var WIDE = window.matchMedia('(min-width: 1021px)').matches;

  /* 1. smooth scroll, one RAF loop shared with GSAP */
  safe('lenis', function () {
    if (typeof window.Lenis === 'undefined') return;
    var lenis = new Lenis({ duration: 1.1, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
    document.querySelectorAll('a[href^="#"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        var id = a.getAttribute('href'); if (id.length < 2) return;
        var t = document.querySelector(id); if (!t) return;
        e.preventDefault(); lenis.scrollTo(t, { offset: -72 }); history.replaceState(null, '', id);
      });
    });
  });

  /* 2. hero hands over in depth: copy lifts away, the arch tips back, the photo rises through it */
  safe('hero-depth', function () {
    var hero = $('.hero'); if (!hero) return;
    var st = { trigger: hero, start: 'top top', end: 'bottom top', scrub: 0.6 };
    gsap.to('.hero__copy', { yPercent: -14, autoAlpha: 0.2, ease: 'none', scrollTrigger: st });
    gsap.to('.stage__arch', { rotateX: 14, scale: 0.92, yPercent: 6, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: st });
    gsap.to('.stage__me', { yPercent: -5, scale: 1.04, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: st });
    gsap.to('.stage__ring', { rotate: 90, scale: 1.15, ease: 'none', scrollTrigger: st });
    gsap.from('.stage__arch', { clipPath: 'inset(100% 0 0 0 round 999px 999px 28px 28px)', duration: 1.4, ease: 'expo.out', delay: 0.05, clearProps: 'clipPath' });
    gsap.from('.stage__ring', { scale: 0.6, autoAlpha: 0, duration: 1.6, ease: 'expo.out', stagger: 0.12, delay: 0.3 });
  });

  /* 3. the book turns toward you as it crosses the screen */
  safe('book-3d', function () {
    var obj = $('.book3d__obj'); if (!obj) return;
    gsap.fromTo(obj, { rotateY: -48, rotateX: 10, y: 60 }, { rotateY: -14, rotateX: 3, y: 0, ease: 'none',
      scrollTrigger: { trigger: '.book__scene', start: 'top bottom', end: 'center 45%', scrub: 0.8 } });
    gsap.fromTo('.book__shadow', { scaleX: 0.6, autoAlpha: 0.3 }, { scaleX: 1, autoAlpha: 1, ease: 'none',
      scrollTrigger: { trigger: '.book__scene', start: 'top bottom', end: 'center 45%', scrub: 0.8 } });
  });

  /* 4. the navy bands open like a lens as they arrive */
  safe('band-open', function () {
    all('.sec--dark').forEach(function (s) {
      gsap.fromTo(s, { clipPath: 'inset(0% 3.5% 0% 3.5% round 36px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'none',
        scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 20%', scrub: 0.5 } });
    });
  });

  /* 5. the three problems rise and fold flat, like cards dealt onto a table */
  safe('probs-3d', function () {
    var cards = all('.prob'); if (!cards.length) return;
    gsap.set(cards, { transformPerspective: 1100, transformOrigin: '50% 0%' });
    ScrollTrigger.create({ trigger: '.probs', start: 'top 85%', once: true, onEnter: function () {
      gsap.fromTo(cards, { rotateX: -28, y: 70, autoAlpha: 0 }, { rotateX: 0, y: 0, autoAlpha: 1, duration: 1.2, ease: 'expo.out', stagger: 0.12, clearProps: 'transform,opacity,visibility' });
    } });
  });

  /* 6. the belief statement lights up word by word as you read it */
  safe('statement', function () {
    var p = $('#statement'); if (!p || typeof window.SplitText === 'undefined') return;
    var sp = SplitText.create(p, { type: 'words' });
    gsap.fromTo(sp.words, { opacity: 0.18 }, { opacity: 1, ease: 'none', stagger: 0.1,
      scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 45%', scrub: true } });
  });

  /* 7. pictures drift inside their frames (depth without moving the layout) */
  safe('image-depth', function () {
    all('.proj__main img, .vid__img img, .labstage img').forEach(function (img) {
      gsap.fromTo(img, { scale: 1.12, yPercent: -4 }, { scale: 1, yPercent: 4, ease: 'none',
        scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
  });

  /* 8. story chapters: the numbers swing in on their edge */
  safe('story-3d', function () {
    var ns = all('.tl__n'); if (!ns.length) return;
    gsap.set(ns, { transformPerspective: 600 });
    ScrollTrigger.batch(ns, { start: 'top 88%', once: true, onEnter: function (b) {
      gsap.fromTo(b, { rotateY: 80, autoAlpha: 0 }, { rotateY: 0, autoAlpha: 1, duration: 1, ease: 'expo.out', stagger: 0.08, clearProps: 'transform,opacity,visibility' });
    } });
  });

  /* 9. section headings: the amber word slides in after the line */
  safe('soft-words', function () {
    all('.sec h2 .soft').forEach(function (s) {
      gsap.from(s, { x: WIDE ? 40 : 16, autoAlpha: 0, duration: 1.1, ease: 'expo.out', delay: 0.2, clearProps: 'transform,opacity,visibility',
        scrollTrigger: { trigger: s, start: 'top 90%', once: true } });
    });
  });

  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
