/* Demos interactivas. Cada una recibe el visor y un contenedor de controles
   y devuelve { stop() } para liberar el bucle al cerrar el proyecto. */
(function () {
  const C = {
    night: "#0f1d33", deep: "#17294a", swell: "#24406b",
    foam: "#e6eff2", mist: "#93a9bd", buoy: "#f4c542", flare: "#ff7a59"
  };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Canvas que sigue el tamaño del visor. fixed = resolución interna fija (pixel art). */
  function makeCanvas(view, fixed) {
    const cv = document.createElement("canvas");
    view.appendChild(cv);
    const ctx = cv.getContext("2d");
    const st = { cv, ctx, w: 0, h: 0 };
    function fit() {
      const r = view.getBoundingClientRect();
      if (fixed) {
        st.w = fixed[0]; st.h = Math.round(fixed[0] * r.height / r.width) || fixed[1];
        cv.width = st.w; cv.height = st.h;
        cv.style.imageRendering = "pixelated";
        ctx.setTransform(1, 0, 0, 1, 0, 0);
      } else {
        const d = Math.min(devicePixelRatio || 1, 2);
        st.w = r.width; st.h = r.height;
        cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
        ctx.setTransform(d, 0, 0, d, 0, 0);
      }
    }
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(view);
    st.dispose = () => { ro.disconnect(); cv.remove(); };
    return st;
  }

  function loop(fn) {
    let id, last = performance.now(), on = true;
    function tick(t) {
      if (!on) return;
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      fn(dt, t / 1000);
      id = requestAnimationFrame(tick);
    }
    id = requestAnimationFrame(tick);
    return () => { on = false; cancelAnimationFrame(id); };
  }

  function keys(target) {
    const down = new Set();
    const kd = e => {
      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(e.key)) e.preventDefault();
      down.add(e.key.toLowerCase());
    };
    const ku = e => down.delete(e.key.toLowerCase());
    target.addEventListener("keydown", kd);
    target.addEventListener("keyup", ku);
    target.addEventListener("blur", () => down.clear());
    return { has: (...k) => k.some(x => down.has(x)), set: down };
  }

  /* Pulsaciones táctiles: devuelve -1 / 0 / 1 según la mitad que se toque. */
  function touchAxis(el) {
    const st = { x: 0, y: 0 };
    const set = e => {
      const r = el.getBoundingClientRect();
      st.x = (e.clientX - r.left) / r.width < 0.5 ? -1 : 1;
      st.y = (e.clientY - r.top) / r.height < 0.5 ? -1 : 1;
    };
    el.addEventListener("pointerdown", e => { el.focus(); set(e); });
    el.addEventListener("pointermove", e => { if (e.buttons) set(e); });
    const clear = () => { st.x = 0; st.y = 0; };
    el.addEventListener("pointerup", clear);
    el.addEventListener("pointerleave", clear);
    return st;
  }

  /* ---------------- RustE · dodge ---------------- */
  function ruste(view) {
    const s = makeCanvas(view);
    const k = keys(view), touch = touchAxis(view);
    let px = 0.5, blocks = [], spawn = 0, score = 0, best = 0, flash = 0, frame = 0;
    const stop = loop((dt) => {
      const { ctx, w, h } = s; frame++;
      let dir = (k.has("arrowright", "d") ? 1 : 0) - (k.has("arrowleft", "a") ? 1 : 0);
      if (!dir) dir = touch.x;
      px = Math.max(0.04, Math.min(0.96, px + dir * 0.9 * dt));
      spawn -= dt;
      const speed = 0.35 + Math.min(score / 60, 0.9);
      if (spawn <= 0) { blocks.push({ x: Math.random(), y: -0.08, s: 0.04 + Math.random() * 0.05 }); spawn = Math.max(0.18, 0.6 - score / 120); }
      score += dt;
      const pw = 0.06, ph = 0.05, py = 0.88;
      for (const b of blocks) b.y += speed * dt;
      blocks = blocks.filter(b => b.y < 1.1);
      const hit = blocks.some(b => Math.abs(b.x - px) < (b.s + pw) / 2 && Math.abs(b.y - py) < (b.s * w / h + ph) / 2);
      if (hit) { best = Math.max(best, score); score = 0; blocks = []; flash = 1; }
      flash = Math.max(0, flash - dt * 2.5);

      ctx.fillStyle = C.night; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = "rgba(147,169,189,.08)";
      for (let x = 0; x < w; x += 32) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      ctx.fillStyle = C.flare;
      for (const b of blocks) { const sz = b.s * w; ctx.fillRect(b.x * w - sz / 2, b.y * h - sz / 2, sz, sz); }
      ctx.fillStyle = C.foam;
      ctx.fillRect(px * w - pw * w / 2, py * h - ph * h / 2, pw * w, ph * h);
      if (flash) { ctx.fillStyle = `rgba(255,122,89,${flash * 0.35})`; ctx.fillRect(0, 0, w, h); }

      ctx.font = "600 12px JetBrains Mono, monospace";
      ctx.fillStyle = C.buoy;
      ctx.fillText(`tiempo ${score.toFixed(1)} s   récord ${best.toFixed(1)} s`, 14, 22);
      ctx.fillStyle = C.mist;
      ctx.fillText(`F3  entities ${blocks.length + 1}  frame ${frame}  dt ${(dt * 1000).toFixed(1)} ms`, 14, h - 14);
      if (document.activeElement !== view) {
        ctx.fillStyle = "rgba(15,29,51,.7)"; ctx.fillRect(0, h / 2 - 22, w, 44);
        ctx.fillStyle = C.foam; ctx.font = "600 15px Instrument Sans, sans-serif"; ctx.textAlign = "center";
        ctx.fillText("Pulsa aquí para jugar", w / 2, h / 2 + 5); ctx.textAlign = "left";
      }
    });
    return { stop() { stop(); s.dispose(); } };
  }

  /* ---------------- Ocean · mar con tormenta y faro ---------------- */
  function ocean(view, controls) {
    const s = makeCanvas(view);
    controls.innerHTML = `
      <label>Viento <input type="range" min="0" max="1" step="0.01" value="0.3" data-k="wind"></label>
      <button class="btn ghost" type="button" data-k="night" aria-pressed="false">Pasar a la noche</button>`;
    const wind = controls.querySelector("[data-k=wind]");
    const nightBtn = controls.querySelector("[data-k=night]");
    let night = 0, nightTarget = 0, bolt = 0;
    nightBtn.addEventListener("click", () => {
      nightTarget = nightTarget ? 0 : 1;
      nightBtn.textContent = nightTarget ? "Pasar al día" : "Pasar a la noche";
      nightBtn.setAttribute("aria-pressed", String(!!nightTarget));
    });
    const stars = Array.from({ length: 70 }, () => [Math.random(), Math.random() * 0.5]);
    const rain = Array.from({ length: 160 }, () => [Math.random(), Math.random()]);
    const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
    const rgb = a => `rgb(${a[0]},${a[1]},${a[2]})`;

    const stop = loop((dt, t) => {
      const { ctx, w, h } = s;
      const W = +wind.value;
      night += (nightTarget - night) * Math.min(1, dt * 2);
      const storm = Math.max(0, (W - 0.6) / 0.4);
      const horizon = h * 0.52;

      const skyTop = mix(mix([120, 170, 205], [8, 14, 30], night), [40, 46, 58], storm * 0.8);
      const skyLow = mix(mix([238, 205, 170], [26, 40, 70], night), [80, 86, 96], storm * 0.8);
      let g = ctx.createLinearGradient(0, 0, 0, horizon);
      g.addColorStop(0, rgb(skyTop)); g.addColorStop(1, rgb(skyLow));
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, horizon + 2);

      if (night > 0.3) {
        ctx.fillStyle = `rgba(230,239,242,${(night - 0.3) * (1 - storm)})`;
        for (const [x, y] of stars) ctx.fillRect(x * w, y * h, 1.5, 1.5);
      }
      if (storm > 0) {
        ctx.fillStyle = `rgba(30,34,44,${storm * 0.85})`;
        for (let i = 0; i < 7; i++) {
          const cx = ((i * 0.19 + t * 0.02 * (1 + W)) % 1.3 - 0.15) * w;
          ctx.beginPath(); ctx.ellipse(cx, h * 0.12 + (i % 3) * 14, w * 0.16, 26, 0, 0, Math.PI * 2); ctx.fill();
        }
        if (storm > 0.5 && Math.random() < 0.006 * storm) bolt = 1;
      }

      // Faro sobre el islote de la izquierda
      const lx = w * 0.14, ly = horizon - 42;
      ctx.fillStyle = rgb(mix([60, 80, 70], [14, 22, 30], night));
      ctx.beginPath(); ctx.moveTo(lx - 70, horizon + 4); ctx.quadraticCurveTo(lx, horizon - 28, lx + 80, horizon + 4); ctx.fill();
      ctx.fillStyle = rgb(mix([230, 230, 225], [70, 80, 95], night)); ctx.fillRect(lx - 6, ly, 12, 34);
      ctx.fillStyle = C.flare; ctx.fillRect(lx - 6, ly + 10, 12, 6);
      if (night > 0.2) {
        const a = t * 1.2;
        for (const off of [0, Math.PI]) {
          const ang = a + off, reach = w * 0.9;
          const dirx = Math.cos(ang);
          ctx.fillStyle = `rgba(255,236,170,${0.22 * night * (0.4 + 0.6 * Math.abs(dirx))})`;
          ctx.beginPath(); ctx.moveTo(lx, ly);
          ctx.lineTo(lx + dirx * reach, ly - 30 + Math.sin(ang) * 30);
          ctx.lineTo(lx + dirx * reach, ly + 26 + Math.sin(ang) * 30);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(255,240,190,${night})`; ctx.beginPath(); ctx.arc(lx, ly, 4, 0, Math.PI * 2); ctx.fill();
      }

      // Superficie: suma de ondas, la amplitud y la longitud crecen con el viento
      const amp = 4 + W * 26 + storm * 18;
      const surf = x => horizon + 26
        + Math.sin(x * 0.012 + t * 1.3) * amp * 0.55
        + Math.sin(x * 0.027 - t * 1.9 + 1.3) * amp * 0.3
        + Math.sin(x * 0.061 + t * 2.7) * amp * 0.15 * (0.4 + W);
      const seaTop = mix(mix([40, 110, 150], [10, 30, 55], night), [40, 60, 72], storm * 0.7);
      const seaLow = mix([12, 40, 70], [4, 12, 24], night);
      g = ctx.createLinearGradient(0, horizon, 0, h);
      g.addColorStop(0, rgb(seaTop)); g.addColorStop(1, rgb(seaLow));
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 6) ctx.lineTo(x, surf(x));
      ctx.lineTo(w, h); ctx.fill();
      // espuma en las crestas
      ctx.strokeStyle = `rgba(230,239,242,${0.25 + W * 0.5})`; ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 6) {
        const y = surf(x), crest = y < surf(x - 6) && y < surf(x + 6);
        if (crest || W > 0.5 && (surf(x + 6) - y) < -amp * 0.08) { ctx.moveTo(x - 5, y); ctx.lineTo(x + 5, y); }
      }
      ctx.stroke();

      // Lancha: se apoya en la ola y se inclina con su pendiente
      const bx = w * 0.62, by = surf(bx), slope = Math.atan2(surf(bx + 14) - surf(bx - 14), 28);
      ctx.save(); ctx.translate(bx, by - 2); ctx.rotate(slope);
      ctx.fillStyle = rgb(mix([235, 235, 228], [120, 130, 145], night));
      ctx.beginPath(); ctx.moveTo(-34, -10); ctx.lineTo(38, -10); ctx.lineTo(26, 6); ctx.lineTo(-30, 6); ctx.fill();
      ctx.fillStyle = C.flare; ctx.fillRect(-32, -2, 62, 3);
      ctx.fillStyle = rgb(mix([210, 220, 228], [60, 70, 85], night)); ctx.fillRect(-14, -26, 22, 16);
      ctx.fillStyle = night > 0.4 ? "rgba(255,220,140,.9)" : "rgba(120,170,200,.9)"; ctx.fillRect(-10, -22, 14, 7);
      ctx.restore();

      if (storm > 0.15) {
        ctx.strokeStyle = `rgba(200,215,225,${storm * 0.5})`; ctx.lineWidth = 1;
        ctx.beginPath();
        for (const r of rain) {
          r[1] = (r[1] + dt * 1.6) % 1; r[0] = (r[0] + dt * 0.25 * W) % 1;
          const x = r[0] * w, y = r[1] * h;
          ctx.moveTo(x, y); ctx.lineTo(x - 4 * W, y + 12);
        }
        ctx.stroke();
      }
      if (bolt > 0) { ctx.fillStyle = `rgba(235,240,255,${bolt * 0.55})`; ctx.fillRect(0, 0, w, h); bolt = Math.max(0, bolt - dt * 4); }

      ctx.font = "600 12px JetBrains Mono, monospace"; ctx.fillStyle = "rgba(230,239,242,.8)";
      const label = storm > 0.6 ? "tormenta" : storm > 0 ? "temporal" : W > 0.3 ? "marejada" : "calma";
      ctx.fillText(`viento ${(W * 30).toFixed(0)} m/s · ${label}`, 14, h - 14);
    });
    return { stop() { stop(); s.dispose(); } };
  }

  /* ---------------- Gallaecia · Row Level Security ---------------- */
  function rls(view) {
    const data = [
      ["fincas-atlantico", "C.P. Rúa do Príncipe 12", "Vigo", 24],
      ["fincas-atlantico", "C.P. Praza de Compostela 3", "Vigo", 18],
      ["fincas-atlantico", "Residencial As Gaivotas", "Baiona", 56],
      ["vigo-gestion", "C.P. Avenida de Castelao 41", "Vigo", 32],
      ["vigo-gestion", "Edificio Bouzas Mar", "Vigo", 40]
    ];
    view.innerHTML = `
      <div class="rls">
        <div class="rls-bar">
          <label for="rls-t">Empresa del token</label>
          <select id="rls-t">
            <option value="fincas-atlantico">Fincas Atlántico</option>
            <option value="vigo-gestion">Vigo Gestión</option>
            <option value="">Ninguna (olvido del programador)</option>
          </select>
          <button class="btn" type="button">Ejecutar consulta</button>
        </div>
        <div><code class="q"></code></div>
        <div class="rls-out" aria-live="polite"></div>
      </div>`;
    const sel = view.querySelector("select"), out = view.querySelector(".rls-out"), q = view.querySelector(".q");
    const show = () => { q.textContent = sel.value ? `SET app.tenant = '${sel.value}'; SELECT * FROM comunidades;` : `SELECT * FROM comunidades;  -- sin WHERE y sin tenant`; };
    const run = () => {
      const rows = sel.value ? data.filter(r => r[0] === sel.value) : [];
      out.innerHTML = rows.length
        ? `<table><thead><tr><th>comunidad</th><th>municipio</th><th>viviendas</th></tr></thead><tbody>${rows.map(r => `<tr class="new"><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]}</td></tr>`).join("")}</tbody></table>
           <p style="color:var(--mist);margin:.6rem 0 0">${rows.length} filas. Las ${data.length - rows.length} de la otra empresa no existen para esta sesión.</p>`
        : `<p class="empty">0 filas. app.current_tenant_id() es NULL, así que la política RLS no deja pasar nada. Un olvido no filtra datos ajenos.</p>`;
    };
    sel.addEventListener("change", show);
    view.querySelector("button").addEventListener("click", run);
    show(); run();
    return { stop() { view.innerHTML = ""; } };
  }

  /* ---------------- Consolas · presupuesto de latencia ---------------- */
  function latency(view) {
    const opts = [
      ["Cero copias", "Los fotogramas llegan como texturas de GPU, sin pasar por la memoria del sistema.", 1],
      ["Sin conversores", "El YUV se decodifica en el pixel shader. Con conversor se pierde además el HDR de 10 bits.", 1],
      ["Descartar fotogramas viejos", "Mejor saltarse una imagen que enseñarla tarde.", 1.5],
      ["Cola de un fotograma y tearing permitido", "MaximumFrameLatency = 1 y Present(0, ALLOW_TEARING).", 2],
      ["Sin ventana intermedia", "Win32 y swap chain directa, sin composición extra.", 1]
    ];
    const card = 4;
    view.innerHTML = `<div class="lat">${opts.map((o, i) => `<label><input type="checkbox" checked data-i="${i}"><span>${o[0]}<small>${o[1]}</small></span></label>`).join("")}
      <div class="lat-meter"><div class="lat-track"><span style="background:var(--mist)"></span><span style="background:var(--flare)"></span></div>
      <div class="lat-total" aria-live="polite"></div></div></div>`;
    const [a, b] = view.querySelectorAll(".lat-track span"), total = view.querySelector(".lat-total");
    const max = card + opts.reduce((s, o) => s + o[2], 0);
    const upd = () => {
      const extra = [...view.querySelectorAll("input")].reduce((s, el) => s + (el.checked ? 0 : opts[el.dataset.i][2]), 0);
      a.style.width = card / max * 100 + "%"; b.style.width = extra / max * 100 + "%";
      const f = card + extra;
      total.textContent = `${f.toFixed(1)} fotogramas · ${Math.round(f * 16.7)} ms a 60 Hz` + (extra ? ` (la app añade ${extra})` : " (todo es de la tarjeta)");
    };
    view.addEventListener("change", upd); upd();
    return { stop() { view.innerHTML = ""; } };
  }

  /* ---------------- SocialAddict · barra de menús ---------------- */
  function menubar(view) {
    const src = [
      { app: "YouTube Music", song: "Mar de fondo", by: "Lista de estudio", art: "linear-gradient(135deg,#ff4e45,#7a1f3d)", playing: true },
      { app: "Twitch", song: "Directo de speedrun", by: "Canal en emisión", art: "linear-gradient(135deg,#9146ff,#3b1f7a)", playing: false },
      { app: "Spotify", song: "Synthwave para conducir", by: "Lista", art: "linear-gradient(135deg,#1ed760,#0f5a34)", playing: false }
    ];
    view.innerHTML = `<div class="mac">
      <div class="mac-bar"><span>Archivo</span><span>Ver</span><span class="mac-item" tabindex="0" role="button" aria-haspopup="true" aria-expanded="false">♫ SocialAddict<div class="mac-panel"></div></span><span>12:00</span></div>
      <div class="mac-desk"></div>
      <div class="mac-keys">${["⌥Z Music", "⌥V YouTube", "⌥X X", "⌥T Twitch", "⌥K Kick", "⌥S Spotify", "⌥R Reddit", "⌥I Instagram"].map(k => `<kbd>${k}</kbd>`).join("")}</div></div>`;
    const item = view.querySelector(".mac-item"), panel = view.querySelector(".mac-panel"), desk = view.querySelector(".mac-desk");
    const render = () => {
      panel.innerHTML = src.map((s, i) => `<div class="mac-card"><span class="art" style="background:${s.art}"></span>
        <span class="t">${s.song}<small>${s.app} · ${s.by}</small></span>
        <span class="ctl"><button type="button" aria-label="Anterior">⏮</button><button type="button" data-i="${i}" aria-label="${s.playing ? "Pausar" : "Reproducir"} ${s.app}">${s.playing ? "⏸" : "▶"}</button><button type="button" aria-label="Siguiente">⏭</button></span></div>`).join("");
      const now = src.find(s => s.playing);
      desk.textContent = now ? `Sonando en ${now.app}: ${now.song}` : "SocialAddict";
    };
    const open = v => { item.classList.toggle("is-open", v); item.setAttribute("aria-expanded", v); };
    item.addEventListener("mouseenter", () => open(true));
    item.addEventListener("mouseleave", () => open(false));
    item.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(!item.classList.contains("is-open")); } if (e.key === "Escape") open(false); });
    item.addEventListener("click", e => {
      const b = e.target.closest("[data-i]");
      if (!b) { if (e.target === item) open(!item.classList.contains("is-open")); return; }
      const i = +b.dataset.i, was = src[i].playing;
      src.forEach(s => s.playing = false); // exclusión mutua: al iniciar una fuente se pausa la otra
      src[i].playing = !was;
      render();
    });
    render();
    return { stop() { view.innerHTML = ""; } };
  }

  /* ---------------- Juego real incrustado ---------------- */
  function game(view, controls, p) {
    const frame = document.createElement("iframe");
    frame.src = p.play;
    frame.title = p.title + ", juego completo";
    frame.allow = "fullscreen; autoplay; gamepad";
    frame.allowFullscreen = true;
    view.appendChild(frame);
    view.removeAttribute("tabindex");
    controls.innerHTML = `<button class="btn" type="button">Pantalla completa</button>
      <a class="btn ghost" href="${p.play}" target="_blank" rel="noopener">Abrir en otra pestaña</a>`;
    controls.querySelector("button").addEventListener("click", () => (frame.requestFullscreen || frame.webkitRequestFullscreen).call(frame));
    // el juego necesita el foco para recibir el teclado
    frame.addEventListener("load", () => frame.focus());
    return { stop() { frame.remove(); view.setAttribute("tabindex", "0"); } };
  }

  /* ---------------- Juego de RustE compilado a WebAssembly ----------------
     El motor y el juego corren en el propio navegador con WebGPU. Sin WebGPU se enseña
     la simulación en canvas. */
  function webgpu(view, controls, p) {
    const hint = view.parentElement.querySelector(".viewport-hint");
    if (!navigator.gpu) {
      const inner = ocean(view, controls);
      hint.textContent = "Tu navegador no tiene WebGPU, que el juego real necesita (Chrome, Edge o Safari recientes). Mientras tanto, una simulación: sube el viento hasta la tormenta y pasa a la noche para encender el faro.";
      return inner;
    }
    hint.textContent = p.demoHint;
    return game(view, controls, p);
  }

  window.DEMOS = { ruste, ocean, rls, latency, menubar, game, webgpu, reduced };
})();
