/* MAR LA CRIOLLA — prototipo privato */
(() => {
  const d = document, root = d.documentElement;
  root.classList.remove('no-js'); root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // WhatsApp: numero preso dalla landing (+39 344 408 4291). Ogni link ha il suo messaggio iniziale (data-wa).
  const WA = '393444084291';
  d.querySelectorAll('a[data-wa]').forEach(a => {
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.wa)}`;
    a.target = '_blank'; a.rel = 'noopener';
  });

  // Menu a tendina in alto a sinistra
  const btn = d.querySelector('.menu-btn'), menu = d.getElementById('menu');
  if (btn && menu) {
    const set = open => { btn.setAttribute('aria-expanded', open); menu.hidden = !open; if (open) menu.querySelector('a').focus(); };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    d.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { set(false); btn.focus(); } });
    d.addEventListener('click', e => { if (!menu.hidden && !menu.contains(e.target) && !btn.contains(e.target)) set(false); });
    menu.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  }

  // Header pieno dopo lo scroll
  const head = d.querySelector('.head');
  const onScroll = () => head && head.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  // Apertura: 8 secondi, si può saltare; con movimento ridotto si passa subito alla pagina.
  const intro = d.querySelector('.intro');
  if (intro) {
    let seen = false; try { seen = sessionStorage.getItem('mlc-intro') === '1'; } catch (e) {}
    if (reduce || seen) { intro.remove(); }
    else {
      intro.hidden = false;
      const skip = intro.querySelector('.intro-skip');
      skip.focus({ preventScroll: true });
      const close = () => {
        if (!intro.isConnected) return;
        try { sessionStorage.setItem('mlc-intro', '1'); } catch (e) {}
        intro.classList.add('out');
        setTimeout(() => intro.remove(), 1000);
        d.dispatchEvent(new Event('intro:done'));
      };
      skip.addEventListener('click', close);
      d.addEventListener('keydown', e => { if (e.key === 'Escape') close(); }, { once: true });
      setTimeout(close, 8000);
    }
  }

  // Sequenza cinematografica della home: 3 scene da ~8 s, senza audio, con pausa / avanti / scelta.
  const stage = d.querySelector('.stage');
  if (stage) {
    const scenes = [...stage.querySelectorAll('.scene')];
    const tabs = [...d.querySelectorAll('.ctrl .tab')];
    const video = stage.querySelector('video');
    const playBtn = d.querySelector('.ctrl .play');
    const nextBtn = d.querySelector('.ctrl .next');
    const mobile = matchMedia('(max-width: 760px)');
    const DUR = 8000;
    let i = 0, t0 = 0, elapsed = 0, playing = !reduce, raf;

    const srcFor = s => mobile.matches ? s.dataset.videoV : s.dataset.videoH;
    const posterFor = s => mobile.matches ? s.dataset.posterV : s.dataset.posterH;
    const loadVideo = s => {
      const src = srcFor(s);
      if (video.dataset.cur !== src) { video.dataset.cur = src; video.poster = posterFor(s); video.src = src; }
      if (playing) video.play().catch(() => {}); else video.pause();
    };
    const show = n => {
      i = (n + scenes.length) % scenes.length;
      scenes.forEach((s, k) => { s.classList.toggle('on', k === i); s.setAttribute('aria-hidden', k !== i); s.inert = k !== i; });
      tabs.forEach((b, k) => { b.setAttribute('aria-pressed', k === i); b.style.setProperty('--p', 0); });
      elapsed = 0; t0 = performance.now();
      loadVideo(scenes[i]);
    };
    const tick = now => {
      if (playing) {
        const p = Math.min(1, (elapsed + now - t0) / DUR);
        tabs[i].style.setProperty('--p', p);
        if (p >= 1) show(i + 1);
      }
      raf = requestAnimationFrame(tick);
    };
    const setPlaying = on => {
      if (on === playing) return;
      if (on) t0 = performance.now(); else elapsed += performance.now() - t0;
      playing = on;
      playBtn.setAttribute('aria-label', on ? 'Metti in pausa la sequenza' : 'Riproduci la sequenza');
      playBtn.innerHTML = on ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14" stroke="currentColor" stroke-width="2"/></svg>' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z" fill="currentColor"/></svg>';
      if (on) video.play().catch(() => {}); else video.pause();
    };
    playBtn.addEventListener('click', () => setPlaying(!playing));
    nextBtn.addEventListener('click', () => show(i + 1));
    tabs.forEach((b, k) => b.addEventListener('click', () => show(k)));
    mobile.addEventListener('change', () => loadVideo(scenes[i]));
    if (!playing) { playing = true; setPlaying(false); }
    show(0); raf = requestAnimationFrame(tick);
    // Pausa quando la scheda non è visibile
    d.addEventListener('visibilitychange', () => { if (d.hidden && playing) { setPlaying(false); stage.dataset.auto = '1'; } else if (!d.hidden && stage.dataset.auto) { delete stage.dataset.auto; setPlaying(true); } });
  }

  // Video testimonianze: audio solo su richiesta (controlli nativi), un video alla volta.
  const tv = [...d.querySelectorAll('.vid video')];
  tv.forEach(v => v.addEventListener('play', () => tv.forEach(o => o !== v && o.pause())));

  // Comparsa morbida dei blocchi
  const rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(el => io.observe(el));
  } else rv.forEach(el => el.classList.add('in'));
})();
