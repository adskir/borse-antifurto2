// Motion layer: GSAP + ScrollTrigger + SplitText + Lenis (all served locally, no third-party requests).
// If anything is missing, the page keeps the simple CSS reveals from main.js.
(() => {
  const { gsap, ScrollTrigger, SplitText, Lenis } = window;
  if (!gsap || !ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  if (SplitText) gsap.registerPlugin(SplitText);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const mobile = matchMedia("(max-width: 860px)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  document.documentElement.classList.add("has-motion");

  // ---------- smooth scroll ----------
  let lenis = null;
  if (Lenis && !reduce) {
    lenis = new Lenis({ lerp: 0.09, smoothWheel: true, anchors: { offset: -70 } });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    window.__lenis = lenis;
    const top = $("#top");
    new MutationObserver(() => (top.classList.contains("open") ? lenis.stop() : lenis.start()))
      .observe(top, { attributes: true, attributeFilter: ["class"] });
  }

  // ---------- running ribbon: always moving, speeds up and flips with the scroll ----------
  const track = $(".mq-track");
  if (track) {
    let x = 0, dir = 1, boost = 0;
    const base = mobile ? 0.9 : 1.2;
    ScrollTrigger.create({
      onUpdate: (self) => {
        dir = self.direction;
        boost = Math.min(Math.abs(self.getVelocity()) / 120, 14);
      },
    });
    gsap.ticker.add(() => {
      const half = track.scrollWidth / 2;
      boost *= 0.93;
      x -= (base + boost) * dir;
      if (x <= -half) x += half;
      if (x > 0) x -= half;
      track.style.transform = `translate3d(${x}px,0,0)`;
    });
  }

  // ---------- headings: words rise from a mask ----------
  if (SplitText) {
    document.fonts.ready.then(() => {
      $$(".h2, .final h2").forEach((h) => {
        h.classList.remove("reveal");
        const split = new SplitText(h, { type: "lines,words", linesClass: "split-line" });
        gsap.from(split.words, {
          yPercent: 110, rotate: 4, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.045,
          scrollTrigger: { trigger: h, start: "top 85%" },
        });
      });
      ScrollTrigger.refresh();
    });
  }

  // ---------- kickers: letters spacing in ----------
  $$(".kicker").forEach((k) => {
    k.classList.remove("reveal");
    gsap.from(k, { letterSpacing: "0.6em", opacity: 0, duration: 1.2, ease: "power3.out",
      scrollTrigger: { trigger: k, start: "top 90%" } });
  });

  // ---------- hero: video sinks and zooms, copy drifts away ----------
  const hero = $(".hero");
  if (hero && !reduce) {
    gsap.to(".hero-video", { yPercent: 18, scale: 1.18, ease: "none",
      scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
    gsap.to(".hero-in", { y: -90, opacity: 0, ease: "none",
      scrollTrigger: { trigger: hero, start: "35% top", end: "bottom top", scrub: true } });
  }

  // ---------- images: curtain reveal + inner parallax ----------
  $$(".door-img").forEach((box) => {
    const img = box.querySelector("img");
    gsap.fromTo(box, { clipPath: "inset(18% 12% 18% 12% round 22px)" },
      { clipPath: "inset(0% 0% 0% 0% round 0px)", duration: 1.4, ease: "expo.out",
        scrollTrigger: { trigger: box, start: "top 85%" } });
    if (!reduce) gsap.fromTo(img, { yPercent: -8, scale: 1.18 }, { yPercent: 8, scale: 1.18, ease: "none",
      scrollTrigger: { trigger: box, start: "top bottom", end: "bottom top", scrub: true } });
  });
  const marPic = $(".mar-pic img");
  if (marPic) {
    gsap.fromTo(marPic, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "expo.out",
      scrollTrigger: { trigger: marPic, start: "top 80%" } });
    if (!reduce) gsap.to(".mar-badge", { y: -80, ease: "none",
      scrollTrigger: { trigger: ".mar", start: "top bottom", end: "bottom top", scrub: true } });
  }

  // ---------- method: the line draws with the scroll ----------
  const steps = $(".steps");
  if (steps && !reduce) {
    steps.classList.add("scrub");
    gsap.fromTo(steps, { "--p": 0 }, { "--p": 1, ease: "none",
      scrollTrigger: { trigger: steps, start: "top 80%", end: "bottom 55%", scrub: true } });
  }

  // ---------- numbers pop ----------
  gsap.from(".stat b", { scale: 0.6, opacity: 0, duration: 1, ease: "back.out(2)", stagger: 0.1,
    scrollTrigger: { trigger: ".stats", start: "top 80%" } });

  // ---------- price cards deal in like cards ----------
  const prices = $$(".price");
  prices.forEach((p) => p.classList.remove("reveal"));
  gsap.set(prices, { transition: "none" });
  gsap.from(prices, { y: 80, rotate: (i) => (i % 2 ? 3 : -3), opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.08,
    scrollTrigger: { trigger: ".prices", start: "top 80%" },
    onComplete: () => gsap.set(prices, { clearProps: "transform,opacity,transition" }) });

  // ---------- photo strip leans with scroll speed ----------
  const strip = $(".strip-track");
  if (strip && !reduce) {
    const skew = gsap.quickTo(".strip figure", "skewX", { duration: 0.5, ease: "power3" });
    ScrollTrigger.create({ trigger: ".strip", start: "top bottom", end: "bottom top",
      onUpdate: (s) => skew(gsap.utils.clamp(-8, 8, s.getVelocity() / -250)) });
  }

  // ---------- final: background breathes in ----------
  if (!reduce) gsap.fromTo(".final-bg img", { scale: 1.25 }, { scale: 1, ease: "none",
    scrollTrigger: { trigger: ".final", start: "top bottom", end: "center center", scrub: true } });

  // ---------- desktop: magnetic buttons + warm light following the cursor ----------
  if (fine && !reduce) {
    $$(".magnetic, .btn-sm").forEach((b) => {
      const xTo = gsap.quickTo(b, "x", { duration: 0.6, ease: "elastic.out(1,0.4)" });
      const yTo = gsap.quickTo(b, "y", { duration: 0.6, ease: "elastic.out(1,0.4)" });
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        xTo((e.clientX - r.left - r.width / 2) * 0.3);
        yTo((e.clientY - r.top - r.height / 2) * 0.4);
      });
      b.addEventListener("pointerleave", () => { xTo(0); yTo(0); });
    });
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);
    const gx = gsap.quickTo(glow, "x", { duration: 0.9, ease: "power3" });
    const gy = gsap.quickTo(glow, "y", { duration: 0.9, ease: "power3" });
    addEventListener("pointermove", (e) => { glow.style.opacity = 1; gx(e.clientX); gy(e.clientY); }, { passive: true });
    document.addEventListener("pointerleave", () => (glow.style.opacity = 0));

    // cards tilt toward the cursor
    $$(".door, .vid").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        gsap.to(c, { rotateY: ((e.clientX - r.left) / r.width - 0.5) * 8, rotateX: -((e.clientY - r.top) / r.height - 0.5) * 8,
          transformPerspective: 900, duration: 0.6, ease: "power3" });
      });
      c.addEventListener("pointerleave", () => gsap.to(c, { rotateX: 0, rotateY: 0, duration: 0.8, ease: "power3" }));
    });
  }

  addEventListener("load", () => ScrollTrigger.refresh());
})();
