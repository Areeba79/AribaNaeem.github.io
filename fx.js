(() => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = s => document.querySelector(s);

  /* Reading progress and active section in the nav */
  const bar = $("#bar"), root = document.documentElement;
  addEventListener("scroll", () => { bar.style.width = (root.scrollTop / Math.max(1, root.scrollHeight - root.clientHeight) * 100) + "%"; }, { passive: true });
  const links = [...document.querySelectorAll(".nav nav a")];
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) links.forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + e.target.id));
  }), { rootMargin: "-45% 0px -50% 0px" });
  links.forEach(a => { const t = $(a.getAttribute("href")); if (t) io.observe(t); });

  /* Cursor spotlight on cards */
  document.addEventListener("pointermove", e => {
    const c = e.target.closest && e.target.closest(".card,.skill,.event");
    if (!c) return;
    const b = c.getBoundingClientRect();
    c.style.setProperty("--mx", (e.clientX - b.left) + "px");
    c.style.setProperty("--my", (e.clientY - b.top) + "px");
  });

  /* Sequence strip: human ubiquitin, coloured by residue chemistry */
  const U = "MQIFVKTLTGKTITLEVEPSDTIENVKAKIQDKEGIPPDQQRLIFAGKQLEDGRTLSDYNIQKESTLHLVLRLRGG";
  const cls = c => "AVLIMFWCGP".includes(c) ? "h" : "STNQYH".includes(c) ? "p" : "KR".includes(c) ? "c" : "n";
  const half = U + U;
  $("#seq").innerHTML = (half + half).split("").map(c => `<span class="${cls(c)}">${c}</span>`).join("");

  /* Living helix: two strands, rungs, and depth; the pointer bends the motion */
  const cv = $("#helix"), g = cv.getContext("2d");
  let W, H, mx = 0, t = 0;
  const fit = () => { const d = devicePixelRatio || 1; W = cv.clientWidth; H = cv.clientHeight; cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); };
  fit(); addEventListener("resize", fit);
  addEventListener("pointermove", e => { mx = e.clientX / innerWidth - .5; }, { passive: true });
  const N = Math.round(innerWidth / 22);
  function draw() {
    g.clearRect(0, 0, W, H);
    const n = Math.max(24, Math.round(W / 22)), A = H * .34 * (1 + Math.abs(mx) * .35);
    for (let i = 0; i < n; i++) {
      const x = (i + .5) * W / n, ph = i * .42 + t + mx * 2.2;
      const s = Math.sin(ph), z = Math.cos(ph), y1 = H / 2 + s * A, y2 = H / 2 - s * A;
      g.strokeStyle = "rgba(47,75,255,.16)"; g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(x, y1); g.lineTo(x, y2); g.stroke();
      g.fillStyle = `rgba(47,75,255,${.45 + .55 * (z + 1) / 2})`; g.beginPath(); g.arc(x, y1, 3 + 2.4 * (z + 1) / 2, 0, 7); g.fill();
      g.fillStyle = `rgba(25,195,160,${.45 + .55 * (1 - z) / 2})`; g.beginPath(); g.arc(x, y2, 3 + 2.4 * (1 - z) / 2, 0, 7); g.fill();
    }
    if (!reduce) { t += .018; requestAnimationFrame(draw); }
  }
  draw();
})();
