(function () {
  const P = window.PORTFOLIO, D = window.DEMOS;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /* ---------------- Lista de proyectos ---------------- */
  const list = document.getElementById("project-list");
  const kindName = { engine: "Motores y gráficos", game: "Juego", web: "Web", native: "App nativa" };
  const highlight = code => esc(code).replace(/\b(fn|let|struct|use|world|App)\b/g, '<span class="k">$1</span>');

  list.innerHTML = P.projects.map(p => `
    <li class="project" id="p-${p.id}" data-kind="${p.kind.join(" ")}">
      <button class="project-toggle" type="button" aria-expanded="false" aria-controls="b-${p.id}">
        <h3>${esc(p.title)}</h3>
        <p class="tagline">${esc(p.tagline)}</p>
        <span class="meta"><b>${esc(kindName[p.kind[0]])}</b><span class="year">${p.year}</span><br><span class="plus" aria-hidden="true"></span></span>
      </button>
      <div class="project-body" id="b-${p.id}" hidden>
        <div>
          <div class="viewport${p.demo === "game" ? " is-game" : ""}" tabindex="0" aria-label="Demo interactiva de ${esc(p.title)}"></div>
          <div class="controls"></div>
          <p class="viewport-hint">${esc(p.demoHint)}</p>
        </div>
        <div class="details">
          <ul class="stack">${p.stack.map(s => `<li>${esc(s)}</li>`).join("")}</ul>
          ${p.body.map(t => `<p>${esc(t)}</p>`).join("")}
          <dl class="facts">${p.facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
          <div class="repo-links">
            ${p.live ? `<a href="${p.live}" target="_blank" rel="noopener">Abrir la demo completa</a>` : ""}
            ${p.repo ? `<a href="${p.repo}" target="_blank" rel="noopener">Ver el código en GitHub</a>` : `<span class="private">Código en un repositorio privado. Puedo enseñarlo en una entrevista.</span>`}
          </div>
          ${p.code ? `<pre class="code" aria-label="Ejemplo de código"><code>${highlight(p.code)}</code></pre>` : ""}
        </div>
      </div>
    </li>`).join("");

  const running = new Map();
  function setOpen(li, open) {
    const btn = li.querySelector(".project-toggle"), body = li.querySelector(".project-body");
    const p = P.projects.find(x => "p-" + x.id === li.id);
    btn.setAttribute("aria-expanded", open);
    body.hidden = !open;
    li.classList.toggle("is-open", open);
    if (open && !running.has(li.id)) {
      li.querySelector(".viewport").classList.toggle("is-html", ["rls", "latency", "menubar"].includes(p.demo));
      running.set(li.id, D[p.demo](li.querySelector(".viewport"), li.querySelector(".controls"), p));
    } else if (!open && running.has(li.id)) {
      running.get(li.id).stop();
      running.delete(li.id);
      li.querySelector(".controls").innerHTML = "";
    }
  }
  list.addEventListener("click", e => {
    const btn = e.target.closest(".project-toggle"); if (!btn) return;
    const li = btn.closest(".project");
    const open = !li.classList.contains("is-open");
    // solo un visor abierto a la vez: así solo corre un bucle de animación
    list.querySelectorAll(".project.is-open").forEach(o => o !== li && setOpen(o, false));
    setOpen(li, open);
    if (open) requestAnimationFrame(() => li.scrollIntoView({ behavior: D.reduced ? "auto" : "smooth", block: "start" }));
  });

  document.querySelectorAll(".chip").forEach(chip => chip.addEventListener("click", () => {
    const f = chip.dataset.filter;
    document.querySelectorAll(".chip").forEach(c => { const on = c === chip; c.classList.toggle("is-on", on); c.setAttribute("aria-pressed", on); });
    list.querySelectorAll(".project").forEach(li => {
      const show = f === "all" || li.dataset.kind.split(" ").includes(f);
      if (!show && li.classList.contains("is-open")) setOpen(li, false);
      li.hidden = !show;
    });
  }));

  /* ---------------- Línea temporal y otros ---------------- */
  document.getElementById("timeline").innerHTML = P.engines.map(e => `
    <li><time>${e.year}</time><div><h3>${esc(e.name)}<span>${esc(e.api)}</span></h3><p>${esc(e.note)}</p></div></li>`).join("");
  document.getElementById("other-list").innerHTML = P.others.map(o => `
    <li><h3>${o.repo ? `<a href="${o.repo}" target="_blank" rel="noopener">${esc(o.name)}</a>` : esc(o.name)}</h3><p>${esc(o.what)}</p><small>${esc(o.stack)}</small></li>`).join("");

  /* ---------------- Mar de la portada ---------------- */
  (function sea() {
    const cv = document.getElementById("sea"), ctx = cv.getContext("2d");
    let w, h, d, mouse = { x: -1, y: -1, t: 0 }, visible = true;
    const fit = () => { d = Math.min(devicePixelRatio || 1, 2); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    fit(); addEventListener("resize", fit);
    cv.parentElement.addEventListener("pointermove", e => { const r = cv.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top, t: performance.now() / 1000 }; });
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cv);

    const COLS = 90, ROWS = 46, horizon = 0.34;
    const waves = [[0.9, 0.35, 1.0, 0.9], [-0.4, 0.8, 0.62, 1.4], [0.2, -1, 0.4, 2.3], [1, 0.1, 0.25, 3.1]];
    function frame(t) {
      const hz = h * horizon;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, "#0f1d33"); g.addColorStop(horizon, "#1d3459"); g.addColorStop(1, "#0f1d33");
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      // proyectar una rejilla de agua en perspectiva: cada fila cubre todo el ancho
      const mx = mouse.x, my = mouse.y, age = t - mouse.t;
      const spread = 1.15 * w / h;
      for (let r = ROWS - 1; r >= 0; r--) {
        const zN = r / (ROWS - 1);               // 0 cerca, 1 lejos
        const z = 1.5 + Math.pow(zN, 1.4) * 26;
        const sy = hz + (h - hz) * 1.5 / z;
        for (let c = 0; c < COLS; c++) {
          const u = c / (COLS - 1) - 0.5;
          const wx = u * z * spread;
          let y = 0;
          for (const [dx, dz, a, k] of waves) y += a * Math.sin((wx * dx + z * dz) * k * 0.9 + t * Math.sqrt(k) * 1.4);
          const sx = w / 2 + u * w * 1.1;
          if (mx >= 0) {
            const dist = Math.hypot(sx - mx, sy - my) / 60;
            y += Math.sin(dist * 2.4 - age * 6) * 2.2 * Math.exp(-dist * 0.5) * Math.exp(-age * 0.6);
          }
          const py = sy - y * (h * 0.07) / z;
          const crest = Math.max(0, y) / 2.2;
          const alpha = Math.min(1, (1 - zN) * 0.9 + 0.2);
          ctx.fillStyle = crest > 0.6 ? `rgba(244,197,66,${Math.min(1, alpha * crest * 1.3)})` : `rgba(230,239,242,${alpha * (0.45 + crest * 0.55)})`;
          const s = Math.max(1.2, 4.2 / Math.sqrt(z));
          ctx.fillRect(sx, py, s, s);
        }
      }
    }
    if (D.reduced) { frame(2); addEventListener("resize", () => frame(2)); return; }
    (function tick(ms) { if (visible) frame(ms / 1000); requestAnimationFrame(tick); })(0);
  })();

  /* ---------------- Trazador de rayos ---------------- */
  (function rt() {
    const cv = document.getElementById("rt"), ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height, img = ctx.createImageData(W, H);
    let light = [2, 3, -1], visible = false, t0 = 0;
    const norm = v => { const l = Math.hypot(...v); return v.map(x => x / l); };
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const sphere = (o, d, c, r) => { const oc = [o[0] - c[0], o[1] - c[1], o[2] - c[2]], b = dot(oc, d), q = dot(oc, oc) - r * r, h = b * b - q; return h < 0 ? -1 : -b - Math.sqrt(h); };
    cv.addEventListener("pointermove", e => {
      const r = cv.getBoundingClientRect();
      light = [((e.clientX - r.left) / r.width - 0.5) * 8, (0.5 - (e.clientY - r.top) / r.height) * 6 + 1.5, -1.5];
    });
    new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(cv);
    function render(t) {
      const S = [Math.sin(t * 0.7) * 0.6, 0, 3.2], R = 1;
      const S2 = [Math.cos(t * 0.9) * 1.6 + 0.5, -0.55, 2.2 + Math.sin(t * 0.9) * 0.8], R2 = 0.45;
      const objs = [[S, R, [244, 197, 66]], [S2, R2, [230, 239, 242]]];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const d = norm([(x - W / 2) / H, -(y - H / 2) / H, 1]);
        let col = [15 + y * 0.12, 29 + y * 0.15, 51 + y * 0.2], hitT = Infinity, n, p, base;
        for (const [c, r, k] of objs) { const t1 = sphere([0, 0, 0], d, c, r); if (t1 > 0 && t1 < hitT) { hitT = t1; p = d.map(v => v * t1); n = norm([p[0] - c[0], p[1] - c[1], p[2] - c[2]]); base = k; } }
        const tp = d[1] < 0 ? -1 / d[1] : -1; // suelo en y = -1
        if (tp > 0 && tp < hitT) { hitT = tp; p = d.map(v => v * tp); n = [0, 1, 0]; base = (Math.floor(p[0] * 1.5) + Math.floor(p[2] * 1.5)) & 1 ? [36, 64, 107] : [23, 41, 74]; }
        if (hitT < Infinity) {
          const L = norm([light[0] - p[0], light[1] - p[1], light[2] - p[2]]);
          let diff = Math.max(0, dot(n, L));
          const o = p.map((v, i) => v + n[i] * 1e-3);
          for (const [c, r] of objs) if (sphere(o, L, c, r) > 0) { diff *= 0.25; break; }
          const hv = norm([L[0] - d[0], L[1] - d[1], L[2] - d[2]]), spec = n[1] === 1 ? 0 : Math.pow(Math.max(0, dot(n, hv)), 40) * 255;
          col = base.map(v => v * (0.18 + diff * 0.9) + spec);
        }
        const i = (y * W + x) * 4;
        img.data[i] = col[0]; img.data[i + 1] = col[1]; img.data[i + 2] = col[2]; img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
    }
    if (D.reduced) { render(0); cv.addEventListener("pointermove", () => render(0)); return; }
    (function tick(ms) { if (visible) render(ms / 1000); requestAnimationFrame(tick); })(0);
  })();
})();
