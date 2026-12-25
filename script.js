/* =========================================================
   Yasir Rahim — Portfolio script

   Rule used everywhere: the page is complete without this file.
   JavaScript only ADDS motion and convenience.

    1. Helpers                 6. GSAP scroll animations
    2. Smooth scroll (Lenis)   7. Mouse effects
    3. Navigation              8. Copy email button
    4. Scroll reveals          9. 3D orbit (Three.js)
    5. Hero entrance          10. Start everything
   ========================================================= */
(function () {
  'use strict';

  // Set to false to switch off the 3D scene (useful if your computer feels slow).
  const ENABLE_3D = true;

  /* ---------- 1. Helpers ---------- */
  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const hasGSAP = Boolean(window.gsap && window.ScrollTrigger);

  // If one feature fails, the others keep working.
  function run(name, feature) {
    try { feature(); } catch (error) { console.warn('[portfolio] "' + name + '" was skipped:', error); }
  }

  // Run a function at most once per screen frame.
  function perFrame(fn) {
    let waiting = false;
    return function (...args) {
      if (waiting) return;
      waiting = true;
      requestAnimationFrame(() => { waiting = false; fn(...args); });
    };
  }

  /* ---------- 2. Smooth scroll (Lenis) ---------- */
  let lenis = null;
  let wakeScroll = () => {};

  function initSmoothScroll() {
    if (reduceMotion || !window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.11 });

    // The loop only runs while the page is gliding, then goes to sleep.
    let frameId = 0;
    let last = 0;
    let clock = 1;
    function frame(now) {
      clock += last ? Math.min(now - last, 64) : 16;
      last = now;
      lenis.raf(clock);
      if (lenis.isScrolling === 'smooth') {
        frameId = requestAnimationFrame(frame);
      } else {
        frameId = 0;
        last = 0;
      }
    }
    wakeScroll = () => { if (!frameId) frameId = requestAnimationFrame(frame); };
    lenis.on('virtual-scroll', wakeScroll);

    if (hasGSAP) lenis.on('scroll', window.ScrollTrigger.update);
  }

  function scrollToPosition(target) {
    if (lenis) {
      lenis.scrollTo(target, { duration: 1.3 });
      wakeScroll();
    } else {
      const top = typeof target === 'number' ? target : target.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }

  /* ---------- 3. Navigation ---------- */
  function initNavigation() {
    const nav = $('.nav');
    const toggle = $('.nav-toggle');
    const links = $$('.menu a');
    const sections = $$('[data-nav]');
    const bar = $('.progress span');
    const behind = [$('main'), $('.footer')];

    function setMenu(open) {
      document.body.classList.toggle('menu-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      behind.forEach((el) => { el.inert = open; });
      if (lenis) { open ? lenis.stop() : lenis.start(); }
    }

    toggle.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && document.body.classList.contains('menu-open')) {
        setMenu(false);
        toggle.focus();
      }
    });
    window.matchMedia('(min-width: 861px)').addEventListener('change', (e) => { if (e.matches) setMenu(false); });

    // Every "#section" link scrolls smoothly and moves keyboard focus there.
    $$('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const id = link.getAttribute('href');
        const target = id.length > 1 ? $(id) : null;
        if (!target) return;
        event.preventDefault();
        setMenu(false);
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
        scrollToPosition(target);
        history.replaceState(null, '', id);
      });
    });

    // Highlights the current section, shades the bar and fills the progress line.
    function onScroll() {
      const y = window.scrollY;
      const max = root.scrollHeight - window.innerHeight;
      nav.classList.toggle('scrolled', y > 24);
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';

      let current = 'home';
      sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= window.innerHeight * 0.45) current = section.dataset.nav;
      });
      if (max > 0 && y >= max - 4) current = 'contact';

      links.forEach((link) => {
        const active = link.dataset.link === current;
        link.classList.toggle('active', active);
        if (active) link.setAttribute('aria-current', 'true');
        else link.removeAttribute('aria-current');
      });
    }
    const update = perFrame(onScroll);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    onScroll();
  }

  /* ---------- 4. Scroll reveals (Intersection Observer) ---------- */
  function splitWords(element) {
    const words = element.textContent.trim().split(/\s+/);
    element.textContent = '';
    words.forEach((word, index) => {
      const outer = document.createElement('span');
      const inner = document.createElement('span');
      outer.className = 'w';
      inner.textContent = word;
      inner.style.setProperty('--d', index * 80 + 'ms');
      outer.appendChild(inner);
      element.appendChild(outer);
      if (index < words.length - 1) element.appendChild(document.createTextNode(' '));
    });
  }

  function initReveals() {
    if (reduceMotion || !('IntersectionObserver' in window)) return;

    $$('[data-split]').forEach(splitWords);
    // Items inside a [data-stagger] group appear one after another.
    $$('[data-stagger]').forEach((group) => {
      $$('[data-reveal]', group).forEach((item, i) => item.style.setProperty('--d', i * 90 + 'ms'));
    });
    root.classList.add('reveal-on');

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        observer.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });

    $$('[data-reveal], [data-split]').forEach((el) => observer.observe(el));
  }

  /* ---------- 5. Hero entrance ---------- */
  function initHero() {
    const hero = $('.hero');
    root.classList.add('hero-ready');

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => hero.classList.toggle('is-offscreen', !entry.isIntersecting)).observe(hero);
    }

    if (!hasGSAP || reduceMotion) return;
    const gsap = window.gsap;
    gsap.timeline({ delay: 0.9, defaults: { ease: 'power4.out' } })
      .from('.portrait', { autoAlpha: 0, y: 40, scale: 0.95, duration: 1.4 }, 0)
      .from('.name .line > span', { yPercent: 110, duration: 1.2, stagger: 0.12 }, 0.15)
      .from('[data-hero]', { autoAlpha: 0, y: 22, duration: 0.9, stagger: 0.09 }, 0.55);
  }

  /* ---------- 6. GSAP scroll animations ---------- */
  function initScrollAnimations() {
    if (!hasGSAP || reduceMotion) return;
    const gsap = window.gsap;
    const ScrollTrigger = window.ScrollTrigger;
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    // matchMedia rebuilds the animations when the screen size changes.
    const media = gsap.matchMedia();
    media.add({
      desktop: '(min-width: 900px) and (min-height: 560px)',
      any: '(min-width: 1px)'
    }, (context) => {
      const { desktop } = context.conditions;
      // (created from top to bottom of the page so positions stay correct)

      // Parallax: background layers move at different speeds
      const heroScroll = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
      gsap.to('.glow', { yPercent: 14, ease: 'none', scrollTrigger: heroScroll });
      gsap.to('.ring-a', { y: -130, ease: 'none', scrollTrigger: heroScroll });
      gsap.to('.ring-b', { y: 180, ease: 'none', scrollTrigger: heroScroll });
      if (desktop) gsap.to('.hero-copy', { y: -70, ease: 'none', scrollTrigger: heroScroll });

      // About: the statement lights up word by word
      const statement = $('.statement');
      if (!statement.querySelector('.w')) splitWords(statement);
      gsap.fromTo($$('.w', statement), { opacity: 0.14 }, {
        opacity: 1, stagger: 0.1, ease: 'none',
        scrollTrigger: { trigger: statement, start: 'top 82%', end: 'bottom 45%', scrub: true }
      });

      // About: photo drifts inside its frame
      gsap.fromTo('.media-frame img', { yPercent: -5.5 }, {
        yPercent: 0, ease: 'none',
        scrollTrigger: { trigger: '.about-media', start: 'top bottom', end: 'bottom top', scrub: true }
      });

      // Build. Learn. Grow.
      const words = $$('.creed li');
      if (desktop) {
        const creed = gsap.timeline({
          scrollTrigger: { trigger: '.manifesto-pin', start: 'top top', end: '+=130%', pin: true, scrub: 0.5 }
        });
        words.forEach((item, i) => {
          if (i === 0) return; // the first word is already lit
          creed.fromTo(item, { opacity: 0.14, x: 50 }, { opacity: 1, x: 0, duration: 1 });
        });
        creed.to({}, { duration: 0.5 }); // short pause before unpinning
      } else {
        words.forEach((item) => {
          gsap.fromTo(item, { opacity: 0.2 }, {
            opacity: 1, ease: 'none',
            scrollTrigger: { trigger: item, start: 'top 90%', end: 'top 60%', scrub: true }
          });
        });
      }

      // Education: the gold line draws itself
      gsap.from('.timeline-line', {
        scaleY: 0, ease: 'none',
        scrollTrigger: { trigger: '.timeline', start: 'top 78%', end: 'bottom 60%', scrub: true }
      });

      // Projects: vertical scrolling moves the gallery sideways
      if (!desktop) return undefined;
      const section = $('.projects');
      const track = $('.projects-track');
      section.classList.add('is-horizontal');
      const distance = () => Math.max(0, track.scrollWidth - root.clientWidth);

      const slide = gsap.to(track, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: {
          trigger: '.projects-pin', start: 'top top', end: () => '+=' + distance(),
          pin: true, scrub: 0.6, invalidateOnRefresh: true
        }
      });

      // Previews drift inside their cards while the gallery moves
      $$('.project .shot svg, .project .shot img').forEach((art) => gsap.fromTo(art, { xPercent: 7 }, {
        xPercent: -7, ease: 'none',
        scrollTrigger: { trigger: art.closest('.project'), containerAnimation: slide, start: 'left right', end: 'right left', scrub: true }
      }));

      // Keyboard users: bring a focused card link into view
      function onFocus(event) {
        const card = event.target.closest('.project');
        if (!card) return;
        const offset = Math.min(distance(), Math.max(0, card.offsetLeft - 40));
        scrollToPosition(slide.scrollTrigger.start + offset);
      }
      track.addEventListener('focusin', onFocus);

      return () => {
        section.classList.remove('is-horizontal');
        track.removeEventListener('focusin', onFocus);
      };
    });

    // Fonts change text height, so measure again once they arrive.
    if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  /* ---------- 7. Mouse effects (desktop only) ---------- */
  function initPointerEffects() {
    if (!finePointer || reduceMotion) return;

    // Gold border glow and 3D tilt
    $$('.spotlight').forEach((card) => {
      const tilts = card.classList.contains('tilt');
      card.addEventListener('pointermove', perFrame((event) => {
        const box = card.getBoundingClientRect();
        const x = event.clientX - box.left;
        const y = event.clientY - box.top;
        card.style.setProperty('--mx', x + 'px');
        card.style.setProperty('--my', y + 'px');
        if (tilts && card.matches(':hover')) {
          card.style.setProperty('--ry', ((x / box.width - 0.5) * 8).toFixed(2) + 'deg');
          card.style.setProperty('--rx', ((0.5 - y / box.height) * 8).toFixed(2) + 'deg');
        }
      }));
      card.addEventListener('pointerleave', () => {
        requestAnimationFrame(() => {
          card.style.removeProperty('--rx');
          card.style.removeProperty('--ry');
        });
      });
    });

    // Buttons lean slightly toward the cursor
    $$('.magnetic').forEach((button) => {
      button.addEventListener('pointermove', (event) => {
        const box = button.getBoundingClientRect();
        const x = (event.clientX - box.left - box.width / 2) * 0.18;
        const y = (event.clientY - box.top - box.height / 2) * 0.3;
        button.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      });
      button.addEventListener('pointerleave', () => { button.style.translate = ''; });
    });

    // Gold ring that follows the mouse. The normal cursor stays visible.
    const ring = $('.cursor');
    let targetX = 0, targetY = 0, x = 0, y = 0, frameId = 0;
    function follow() {
      x += (targetX - x) * 0.2;
      y += (targetY - y) * 0.2;
      ring.style.translate = x.toFixed(1) + 'px ' + y.toFixed(1) + 'px';
      const moving = Math.abs(targetX - x) > 0.2 || Math.abs(targetY - y) > 0.2;
      frameId = moving ? requestAnimationFrame(follow) : 0;
    }
    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!ring.classList.contains('is-visible')) { x = targetX; y = targetY; ring.classList.add('is-visible'); }
      ring.classList.toggle('is-over', Boolean(event.target.closest('a, button')));
      if (!frameId) frameId = requestAnimationFrame(follow);
    }, { passive: true });
    root.addEventListener('mouseleave', () => ring.classList.remove('is-visible'));
  }

  /* ---------- 8. Copy email button ---------- */
  function initCopy() {
    const button = $('[data-copy]');
    const status = $('.copy-status');

    function oldStyleCopy(text) {
      const box = document.createElement('textarea');
      box.value = text;
      box.style.position = 'fixed';
      box.style.opacity = '0';
      document.body.appendChild(box);
      box.select();
      const worked = document.execCommand('copy');
      box.remove();
      return worked;
    }

    button.addEventListener('click', async () => {
      const text = button.dataset.copy;
      let copied = false;
      try {
        await navigator.clipboard.writeText(text);
        copied = true;
      } catch (error) {
        copied = oldStyleCopy(text);
      }
      status.textContent = copied ? 'Email address copied.' : 'Could not copy. Please select the address and copy it.';
    });
  }

  /* ---------- 9. 3D orbit around the portrait (Three.js) ----------
     Loaded only on wide screens with enough memory and real graphics support.
     If anything is wrong, the CSS orbit stays in place instead.        */
  function canRun3D() {
    if (!ENABLE_3D || reduceMotion || window.innerWidth < 861) return false;
    if (!('IntersectionObserver' in window) || !('ResizeObserver' in window)) return false;
    if (navigator.deviceMemory && navigator.deviceMemory < 4) return false;
    if (navigator.connection && navigator.connection.saveData) return false;
    const test = document.createElement('canvas').getContext('webgl', { failIfMajorPerformanceCaveat: true });
    if (!test) return false;
    const release = test.getExtension('WEBGL_lose_context');
    if (release) release.loseContext();
    return true;
  }

  function init3D() {
    if (!canRun3D()) return;
    const script = document.createElement('script');
    // r149 is the last clean "plain script" build of Three.js, so no modules or build tools are needed.
    script.src = 'https://cdn.jsdelivr.net/npm/three@0.149.0/build/three.min.js';
    script.onload = () => run('3D scene', buildOrbit);
    document.head.appendChild(script);
  }

  function buildOrbit() {
    const THREE = window.THREE;
    const holder = $('.hero-visual');
    const portrait = $('.globe-core');
    const canvas = $('.orbit-3d');

    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);

    // Lights: warm key light and a navy rim light
    scene.add(new THREE.AmbientLight(0xffffff, 0.35));
    const warm = new THREE.DirectionalLight(0xffe6a8, 1.5);
    warm.position.set(-3, 4, 5);
    const cool = new THREE.DirectionalLight(0xffb020, 1.2);
    cool.position.set(5, -1, -3);
    scene.add(warm, cool);

    const gold = new THREE.MeshStandardMaterial({ color: 0xf0b429, metalness: 0.55, roughness: 0.32, emissive: 0x3d2c06 });
    const orbit = new THREE.Group();
    scene.add(orbit);

    // Invisible arch the size of the photo. It hides the BACK half of the rings,
    // so they appear to travel behind Yasir and come out in front.
    const occluder = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ colorWrite: false }));
    occluder.renderOrder = -1;
    scene.add(occluder);

    // Dotted gold globe: rough continents as ovals [lat, lon, half-height, half-width]
    const land = [[8, 20, 32, 25], [52, 15, 15, 28], [48, 90, 26, 60], [22, 78, 14, 10], [45, -100, 22, 36], [-15, -60, 30, 17], [-25, 134, 13, 20]];
    const dots = [], rad = Math.PI / 180;
    for (let la = -80; la <= 80; la += 4) {
      for (let lo = -180; lo < 180; lo += 4 / Math.cos(la * rad)) {
        if (land.some(([a, o, y, x]) => ((la - a) / y) ** 2 + ((lo - o) / x) ** 2 < 1)) {
          dots.push(Math.cos(la * rad) * Math.sin(lo * rad), Math.sin(la * rad), Math.cos(la * rad) * Math.cos(lo * rad));
        }
      }
    }
    const landShape = new THREE.BufferGeometry();
    landShape.setAttribute('position', new THREE.Float32BufferAttribute(dots, 3));
    const globe = new THREE.Points(landShape, new THREE.PointsMaterial({ color: 0xffd36a, size: 0.04 }));
    globe.add(new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.MeshBasicMaterial({ color: 0xf0b429, wireframe: true, transparent: true, opacity: 0.14 })));
    scene.add(globe);

    let ringA, ringB, beads = [];

    // Low-poly floating shapes; spots are fractions of the half canvas
    const spots = [[-0.84, 0.5], [0.84, 0.64], [-0.82, -0.3], [0.86, -0.1]];
    const floaters = [new THREE.BoxGeometry(0.24, 0.24, 0.24), new THREE.IcosahedronGeometry(0.2),
      new THREE.OctahedronGeometry(0.16), new THREE.BoxGeometry(0.14, 0.14, 0.14)].map((shape) => {
      const mesh = new THREE.Mesh(shape, gold);
      scene.add(mesh);
      return mesh;
    });

    function clearRings() {
      [ringA, ringB].forEach((ring) => {
        if (!ring) return;
        orbit.remove(ring);
        ring.geometry.dispose();
      });
      beads.forEach((bead) => bead.mesh.geometry.dispose());
      beads = [];
    }

    // 1 world unit = 100 screen pixels, so 3D shapes line up with the HTML photo.
    function resize() {
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.position.set(0, 0, (height / 100) / (2 * Math.tan(THREE.MathUtils.degToRad(15))));
      camera.updateProjectionMatrix();
      floaters.forEach((mesh, i) => {
        mesh.position.x = spots[i][0] * width / 200;
        mesh.userData.y = spots[i][1] * height / 200;
      });

      const w = portrait.offsetWidth / 100;
      const h = portrait.offsetHeight / 100;
      const centreX = (portrait.offsetWidth / 2 - canvas.offsetLeft - width / 2) / 100;
      const centreY = -(portrait.offsetHeight / 2 - canvas.offsetTop - height / 2) / 100;

      const arch = new THREE.Shape();
      arch.absarc(0, 0, w / 2, 0, Math.PI * 2);
      occluder.geometry.dispose();
      occluder.geometry = new THREE.ShapeGeometry(arch, 40);
      occluder.position.set(centreX, centreY, 0);

      clearRings();
      orbit.position.set(centreX, centreY, 0);
      globe.position.set(centreX, centreY, 0);
      globe.scale.setScalar(w / 2);

      ringA = new THREE.Mesh(new THREE.TorusGeometry(w * 0.63, 0.017, 8, 140), gold);
      ringA.rotation.set(-1.34, -0.04, -0.13);
      ringB = new THREE.Mesh(new THREE.TorusGeometry(w * 0.58, 0.007, 6, 120), gold);
      ringB.rotation.set(-1.41, 0.08, 0.05);
      orbit.add(ringA, ringB);

      // Small gold stones that travel along the rings
      [[ringA, w * 0.63, 0.075, 0], [ringA, w * 0.63, 0.035, 2.4], [ringB, w * 0.58, 0.045, 4.2]].forEach(([ring, radius, size, start]) => {
        const mesh = new THREE.Mesh(new THREE.OctahedronGeometry(size), gold);
        ring.add(mesh);
        beads.push({ mesh, radius, start });
      });
    }

    // A few slow dust points (kept very low for weak laptops)
    const points = new Float32Array(60 * 3);
    for (let i = 0; i < 60; i++) {
      points[i * 3] = (Math.random() - 0.5) * 6.4;
      points[i * 3 + 1] = (Math.random() - 0.5) * 6.4;
      points[i * 3 + 2] = -Math.random() * 2;
    }
    const dustGeometry = new THREE.BufferGeometry();
    dustGeometry.setAttribute('position', new THREE.BufferAttribute(points, 3));
    const dust = new THREE.Points(dustGeometry, new THREE.PointsMaterial({ color: 0xf0b429, size: 0.035, transparent: true, opacity: 0.55 }));
    scene.add(dust);

    let mouseX = 0, mouseY = 0, time = 0;
    if (finePointer) {
      window.addEventListener('pointermove', (event) => {
        mouseX = event.clientX / window.innerWidth - 0.5;
        mouseY = event.clientY / window.innerHeight - 0.5;
      }, { passive: true });
    }

    function draw(delta) {
      time += delta;
      // Ease toward the mouse position, plus a little scroll-driven turn
      orbit.rotation.y += (mouseX * 0.22 - orbit.rotation.y) * 0.06;
      orbit.rotation.x += (mouseY * 0.14 - orbit.rotation.x) * 0.06;
      orbit.rotation.z = Math.sin(time * 0.35) * 0.025 + Math.min(window.scrollY, 900) * 0.00018;
      camera.position.x += (mouseX * 0.28 - camera.position.x) * 0.05;
      camera.lookAt(0, 0, 0);
      beads.forEach((bead) => {
        const angle = bead.start + time * 0.42;
        bead.mesh.position.set(Math.cos(angle) * bead.radius, Math.sin(angle) * bead.radius, 0);
        bead.mesh.rotation.y = time;
      });
      floaters.forEach((mesh, i) => {
        mesh.rotation.set(time * 0.3 + i, time * 0.4, 0);
        mesh.position.y = mesh.userData.y + Math.sin(time * 0.8 + i * 2) * 0.12;
      });
      globe.rotation.set(0.3, time * 0.35 + mouseX, 0);
      dust.rotation.z = time * 0.015;
      renderer.render(scene, camera);
    }

    // Render loop: 30 frames per second, only while visible
    let frameId = 0, previous = 0, onScreen = true, stopped = false;
    let samples = 0, total = 0;

    function loop(now) {
      frameId = requestAnimationFrame(loop);
      const gap = now - previous;
      if (gap < 31) return;
      previous = now;
      draw(Math.min(gap, 64) / 1000);

      // Too slow on this computer? Switch back to the CSS version.
      if (samples < 90 && gap < 500) {
        samples++;
        if (samples > 20) total += gap;
        if (samples === 90 && total / 70 > 60) giveUp();
      }
    }
    function sync() {
      const shouldRun = !stopped && onScreen && !document.hidden;
      if (shouldRun && !frameId) { previous = performance.now(); frameId = requestAnimationFrame(loop); }
      if (!shouldRun && frameId) { cancelAnimationFrame(frameId); frameId = 0; }
    }
    function giveUp() {
      stopped = true;
      holder.classList.remove('has-3d');
      sync();
    }

    resize();
    draw(0);
    holder.classList.add('has-3d');
    new ResizeObserver(() => { resize(); if (!stopped) draw(0); }).observe(holder);
    new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; sync(); }).observe(canvas);
    document.addEventListener('visibilitychange', sync);
    canvas.addEventListener('webglcontextlost', (event) => { event.preventDefault(); giveUp(); });
    sync();
  }

  /* ---------- Extras: drawn lines and cursor dot ---------- */
  function initExtras() {
    if ('IntersectionObserver' in window) {
      const seen = new IntersectionObserver((list) => list.forEach((e) => e.target.classList.toggle('seen', e.isIntersecting)), { rootMargin: '0px 0px -15% 0px' });
      $$('.section, .about-text').forEach((el) => seen.observe(el));
    }
    if (!finePointer || reduceMotion) return;
    const dot = document.createElement('div');
    dot.className = 'dot';
    dot.setAttribute('aria-hidden', 'true');
    document.body.appendChild(dot);
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      dot.style.opacity = 1;
      dot.style.translate = e.clientX + 'px ' + e.clientY + 'px';
    }, { passive: true });
    root.addEventListener('mouseleave', () => { dot.style.opacity = 0; });
  }

  /* ---------- 10. Start everything ---------- */
  run('smooth scroll', initSmoothScroll);
  run('navigation', initNavigation);
  run('reveals', initReveals);
  run('hero', initHero);
  run('scroll animations', initScrollAnimations);
  run('mouse effects', initPointerEffects);
  run('copy button', initCopy);
  run('extras', initExtras);

  // The 3D scene waits until the page has finished loading.
  const start3D = () => setTimeout(() => run('3D', init3D), 300);
  if (document.readyState === 'complete') start3D();
  else window.addEventListener('load', start3D);
})();
