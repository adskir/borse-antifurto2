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
    v.play().catch(() => {});
  }

  // header on scroll + sticky CTA
  const top = document.getElementById("top");
  const sticky = document.querySelector(".sticky-cta");
  const hero = document.querySelector(".hero");
  const form = document.querySelector(".lead-form");
  const onScroll = () => {
    const y = scrollY;
    top.classList.toggle("scrolled", y > 40);
    if (sticky) {
      // stays with the visitor; steps aside only while the form is on screen
      const fr = form ? form.getBoundingClientRect() : null;
      const onForm = fr && fr.top < innerHeight - 80 && fr.bottom > 80;
      sticky.classList.toggle("show", y > hero.offsetHeight * 0.6 && !onForm);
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

  // mobile menu
  const burger = document.querySelector(".burger");
  const setMenu = (open) => {
    top.classList.toggle("open", open);
    document.documentElement.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", open);
    burger.setAttribute("aria-label", open ? "Chiudi il menu" : "Apri il menu");
  };
  if (burger) {
    burger.addEventListener("click", () => setMenu(!top.classList.contains("open")));
    $$(".nav a").forEach((a) => a.addEventListener("click", () => setMenu(false)));
    addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
  }

  // every button leads to the form, pre-filling what the visitor clicked
  $$('a[href="#contatto"]').forEach((a) => a.addEventListener("click", () => {
    if (!form) return;
    if (a.dataset.pick) form.interesse.value = a.dataset.pick;
    if (a.dataset.format) {
      const r = form.querySelector(`input[name="formato"][value="${a.dataset.format}"]`);
      if (r) r.checked = true;
    }
  }));

  // form: UTM from the ad link + Netlify Forms submit without leaving the page
  if (form) {
    const q = new URLSearchParams(location.search);
    ["utm_source", "utm_campaign", "utm_content"].forEach((k) => { if (q.get(k)) form[k].value = q.get(k); });
    const msg = form.querySelector(".form-msg");
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      msg.textContent = "Invio in corso…";
      try {
        const r = await fetch("/", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams(new FormData(form)).toString() });
        if (!r.ok) throw new Error(r.status);
        form.classList.add("sent");
        msg.textContent = "Grazie! Ho ricevuto la tua richiesta e ti contatterò al più presto.";
        form.reset();
        if (window.fbq) fbq("track", "Lead");
      } catch (err) {
        msg.textContent = "Ops, qualcosa non ha funzionato. Riprova oppure scrivimi su WhatsApp.";
      } finally {
        btn.disabled = false;
      }
    });
  }

  // quiz "Che ballo sei?"
  const quiz = document.querySelector(".quiz");
  if (quiz) {
    const qs = $$(".q", quiz), res = quiz.querySelector(".q-result"), bar = quiz.querySelector(".quiz-bar span");
    let ans = {};
    const show = (i) => {
      qs.forEach((q, k) => (q.hidden = k !== i));
      res.hidden = i < qs.length;
      bar.style.width = `${(Math.min(i, qs.length) / qs.length) * 100}%`;
      quiz.dataset.step = i;
      if (window.ScrollTrigger) requestAnimationFrame(() => ScrollTrigger.refresh());
    };
    qs.forEach((q, i) => $$("button", q).forEach((b) => b.addEventListener("click", () => {
      ans[q.dataset.q] = b.dataset.v;
      if (i + 1 < qs.length) return show(i + 1);
      res.querySelector(".q-style").textContent = ans.stile;
      res.querySelector(".q-meta").textContent = `${ans.formato === "Online" ? "Lezioni private online" : "Lezioni private in presenza a Bari"} · ${ans.livello}`;
      show(qs.length);
    })));
    quiz.querySelector(".q-again").addEventListener("click", () => { ans = {}; show(0); });
    quiz.querySelector(".q-go").addEventListener("click", () => {
      if (!form) return;
      const set = (n, v) => { const r = form.querySelector(`input[name="${n}"][value="${v}"]`); if (r) r.checked = true; };
      set("stile", ans.stile);
      set("formato", ans.formato);
      if (ans.formato !== "Online") form.interesse.value = "Lezione di prova · 30 €";
      if (!form.messaggio.value) form.messaggio.value = `Quiz «Che ballo sei?»: ${ans.stile}, ${ans.livello.toLowerCase()}, ${ans.formato.toLowerCase()}.`;
    });
  }

  // YouTube only on click, no cookies
  $$(".vid[data-yt]").forEach((f) => {
    f.querySelector(".vid-play").addEventListener("click", () => {
      f.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${f.dataset.yt}?autoplay=1&rel=0&playsinline=1" title="Testimonianza" allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen></iframe>`;
    });
  });
})();
