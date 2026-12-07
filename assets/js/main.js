(() => {
  const WA = "393444084291";
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // WhatsApp links with a ready-made message
  $$("[data-wa]").forEach((a) => {
    a.href = `https://wa.me/${WA}?text=${encodeURIComponent(a.dataset.wa)}`;
    a.target = "_blank";
    a.rel = "noopener";
  });

  // hero video: horizontal on desktop, vertical on phones
  const v = document.querySelector(".hero-video");
  if (v) {
    const k = matchMedia("(min-width: 861px)").matches ? "d" : "m";
    v.poster = v.dataset[k + "Poster"];
    v.innerHTML = `<source src="${v.dataset[k + "Webm"]}" type="video/webm"><source src="${v.dataset[k + "Mp4"]}" type="video/mp4">`;
    v.load();
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) v.play().catch(() => {});
  }

  // header on scroll + sticky CTA
  const top = document.getElementById("top");
  const sticky = document.querySelector(".sticky-cta");
  const hero = document.querySelector(".hero");
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle("scrolled", y > 40);
    if (sticky) {
      const nearEnd = innerHeight + y > document.body.scrollHeight - 260;
      sticky.classList.toggle("show", y > hero.offsetHeight * 0.7 && !nearEnd);
    }
  };
  addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // reveal on scroll
  const io = new IntersectionObserver(
    (es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }),
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );
  $$(".reveal, .steps").forEach((el) => io.observe(el));

  // counters
  const co = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    const el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || "";
    const t0 = performance.now(), dur = 1600;
    const tick = (t) => {
      const p = Math.min(1, (t - t0) / dur), eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(to * eased) + suf;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    co.unobserve(el);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach((el) => co.observe(el));

  // YouTube only on click, no cookies
  $$(".vid[data-yt]").forEach((f) => {
    f.querySelector(".vid-play").addEventListener("click", () => {
      f.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${f.dataset.yt}?autoplay=1&rel=0&playsinline=1" title="Testimonianza" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    });
  });
})();
