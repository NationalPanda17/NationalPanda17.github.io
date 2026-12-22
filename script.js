(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Starfield behind the hero
  const canvas = document.querySelector(".starfield");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let stars = [];
    let width = 0;
    let height = 0;
    let running = false;

    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const count = Math.round((width * height) / 5200);
      stars = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        z: Math.random() * 0.8 + 0.2,
        t: Math.random() * Math.PI * 2,
      }));
      draw(0);
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      for (const s of stars) {
        const twinkle = reduceMotion ? 1 : 0.6 + 0.4 * Math.sin(s.t + time / 900);
        ctx.globalAlpha = s.z * twinkle;
        ctx.fillStyle = s.z > 0.85 ? "#9ee7ff" : "#e8ecf7";
        const size = s.z * 1.6;
        ctx.fillRect(s.x, s.y, size, size);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (time) => {
      if (!running) return;
      for (const s of stars) {
        s.x -= s.z * 0.12;
        if (s.x < 0) s.x += width;
      }
      draw(time);
      requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);

    if (!reduceMotion && "IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        const wasRunning = running;
        running = entry.isIntersecting;
        if (running && !wasRunning) requestAnimationFrame(tick);
      }).observe(canvas);
    }
  }

  // Header background once the page scrolls
  const header = document.querySelector(".site-header");
  const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  // Highlight the nav link for the section in view
  const links = [...document.querySelectorAll(".site-nav a[href^='#']")];
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          for (const a of links) {
            const active = a.getAttribute("href") === "#" + entry.target.id;
            a.classList.toggle("is-active", active);
            if (active) a.setAttribute("aria-current", "true");
            else a.removeAttribute("aria-current");
          }
        }
      },
      { rootMargin: "-45% 0px -50% 0px" }
    );
    sections.forEach((s) => observer.observe(s));
  }
})();
