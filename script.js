(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Fireflies drifting through the bamboo
  const canvas = document.querySelector(".fireflies");
  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext("2d");
    let flies = [];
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
      const count = Math.max(18, Math.round((width * height) / 22000));
      flies = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: height * (0.25 + Math.random() * 0.75),
        r: Math.random() * 1.4 + 1,
        vx: (Math.random() - 0.5) * 0.25,
        vy: -(Math.random() * 0.18 + 0.04),
        t: Math.random() * Math.PI * 2,
        speed: Math.random() * 0.8 + 0.6,
      }));
      draw(0);
    };

    const draw = (time) => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flies) {
        const glow = reduceMotion ? 0.7 : Math.max(0, Math.sin(f.t + (time / 1000) * f.speed));
        if (glow < 0.05) continue;
        const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 7);
        g.addColorStop(0, `rgba(230, 248, 170, ${0.9 * glow})`);
        g.addColorStop(0.25, `rgba(199, 232, 143, ${0.35 * glow})`);
        g.addColorStop(1, "rgba(199, 232, 143, 0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r * 7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (time) => {
      if (!running) return;
      for (const f of flies) {
        f.x += f.vx + Math.sin(time / 1700 + f.t) * 0.15;
        f.y += f.vy;
        if (f.y < height * 0.15) {
          f.y = height + 10;
          f.x = Math.random() * width;
        }
        if (f.x < -10) f.x = width + 10;
        if (f.x > width + 10) f.x = -10;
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
