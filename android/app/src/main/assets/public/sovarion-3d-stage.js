(() => {
  "use strict";
  const canvas = document.getElementById("sovarion3dCanvas");
  const host = document.getElementById("globalStage");
  if (!canvas || !host) return;
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return;

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const state = { width: 0, height: 0, dpr: 1, rotation: 0, targetRotation: 0, zoom: 1, dragging: false, lastX: 0, frame: 0, visible: true };
  const stars = Array.from({ length: 95 }, (_, i) => ({
    x: ((i * 127.1) % 997) / 997,
    y: ((i * 311.7) % 991) / 991,
    r: .35 + (i % 4) * .22,
    phase: i * .7
  }));
  const routes = [
    { a: -1.15, b: -.25, c: .65, d: -.45, color: "#e0bd77", phase: 0 },
    { a: -.8, b: .35, c: .95, d: .18, color: "#61d1c0", phase: 1.8 },
    { a: .15, b: -.55, c: 1.25, d: .42, color: "#73aee8", phase: 3.4 }
  ];
  const nodes = [
    { x: -.72, y: -.12, label: "NORTH ATLANTIC" },
    { x: .12, y: -.36, label: "EUROPE" },
    { x: .48, y: .15, label: "INDIAN OCEAN" },
    { x: -.35, y: .42, label: "WEST AFRICA" }
  ];

  function resize() {
    const box = host.getBoundingClientRect();
    state.width = Math.max(1, box.width);
    state.height = Math.max(1, box.height);
    state.dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(state.width * state.dpr);
    canvas.height = Math.round(state.height * state.dpr);
    canvas.style.width = state.width + "px";
    canvas.style.height = state.height + "px";
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);
  }

  function project(lon, lat, cx, cy, radius, spin) {
    const x = lon + spin;
    const cosLat = Math.cos(lat);
    return {
      x: cx + radius * cosLat * Math.sin(x),
      y: cy - radius * Math.sin(lat),
      z: cosLat * Math.cos(x)
    };
  }

  function draw(time) {
    const w = state.width, h = state.height;
    if (!w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const cx = w * .5, cy = h * .51;
    const radius = Math.min(w * .31, h * .73, 205) * state.zoom;
    const spin = state.rotation;
    const bg = ctx.createRadialGradient(cx, cy, radius * .1, cx, cy, radius * 1.8);
    bg.addColorStop(0, "rgba(21,65,87,.14)");
    bg.addColorStop(1, "rgba(4,12,22,0)");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    stars.forEach(s => {
      const pulse = .45 + .35 * Math.sin(time * .0007 + s.phase);
      ctx.globalAlpha = pulse;
      ctx.fillStyle = "#c9e8f0";
      ctx.beginPath();
      ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.shadowColor = "rgba(67,177,211,.35)";
    ctx.shadowBlur = 24;
    const ocean = ctx.createRadialGradient(cx - radius * .3, cy - radius * .35, radius * .08, cx, cy, radius);
    ocean.addColorStop(0, "#285c75");
    ocean.addColorStop(.58, "#12364e");
    ocean.addColorStop(1, "#071827");
    ctx.fillStyle = ocean;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    const shade = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
    shade.addColorStop(0, "rgba(1,8,17,.68)");
    shade.addColorStop(.42, "rgba(3,16,27,.03)");
    shade.addColorStop(1, "rgba(1,8,17,.42)");
    ctx.fillStyle = shade;
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);

    ctx.strokeStyle = "rgba(115,196,213,.27)";
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) {
      const y = cy - Math.sin(lat * Math.PI / 180) * radius;
      const rx = Math.cos(lat * Math.PI / 180) * radius;
      ctx.beginPath();
      ctx.ellipse(cx, y, rx, Math.max(2, radius * .09), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let lon = -150; lon < 180; lon += 30) {
      const angle = (lon * Math.PI / 180) + spin;
      ctx.beginPath();
      ctx.ellipse(cx, cy, Math.abs(Math.sin(angle)) * radius, radius, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Simplified continent silhouettes, deliberately illustrative rather than geographic data.
    const continents = [
      [[-2.5,.65],[-2.1,.78],[-1.7,.65],[-1.45,.3],[-1.65,.02],[-1.95,-.12],[-2.12,-.45],[-2.48,-.3],[-2.7,.1]],
      [[-1.35,.25],[-.95,.48],[-.62,.36],[-.5,.02],[-.72,-.35],[-.88,-.85],[-1.12,-.65],[-1.3,-.15]],
      [[-.25,.7],[.25,.85],[.65,.65],[.8,.35],[.5,.1],[.2,.22],[-.05,.05],[-.35,.3]],
      [[.2,-.05],[.55,-.12],[.72,-.5],[.45,-.95],[.15,-.72],[-.05,-.3]],
      [[.7,.75],[1.25,.8],[1.75,.62],[2.35,.48],[2.75,.15],[2.35,-.05],[1.9,.1],[1.55,-.1],[1.2,.2],[.8,.25]],
      [[1.55,-.45],[2.05,-.38],[2.25,-.65],[1.9,-.82],[1.55,-.7]]
    ];
    ctx.fillStyle = "rgba(81,145,133,.45)";
    ctx.strokeStyle = "rgba(151,208,183,.48)";
    ctx.lineWidth = 1.1;
    continents.forEach(poly => {
      ctx.beginPath();
      poly.forEach((p, i) => {
        const q = project(p[0], p[1], cx, cy, radius, spin);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      });
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    routes.forEach(route => {
      const p1 = project(route.a, route.b, cx, cy, radius, spin);
      const p2 = project(route.c, route.d, cx, cy, radius, spin);
      if (p1.z < 0 || p2.z < 0) return;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.quadraticCurveTo((p1.x + p2.x) / 2, Math.min(p1.y, p2.y) - radius * .25, p2.x, p2.y);
      ctx.strokeStyle = route.color;
      ctx.globalAlpha = .45;
      ctx.setLineDash([5, 7]);
      ctx.lineWidth = 1.6;
      ctx.stroke();
      ctx.setLineDash([]);
      const t = ((time * .00008 + route.phase) % 1);
      const mt = 1 - t;
      const mx = mt * mt * p1.x + 2 * mt * t * ((p1.x + p2.x) / 2) + t * t * p2.x;
      const my = mt * mt * p1.y + 2 * mt * t * (Math.min(p1.y, p2.y) - radius * .25) + t * t * p2.y;
      ctx.globalAlpha = .95;
      ctx.fillStyle = route.color;
      ctx.beginPath(); ctx.arc(mx, my, 3.2, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;

    nodes.forEach((node, i) => {
      const p = project(node.x, node.y, cx, cy, radius, spin);
      if (p.z < .1) return;
      const pulse = 4 + 2 * Math.sin(time * .003 + i);
      ctx.strokeStyle = "rgba(99,213,196,.35)";
      ctx.beginPath(); ctx.arc(p.x, p.y, pulse + 4, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#f0c77d";
      ctx.beginPath(); ctx.arc(p.x, p.y, 2.5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();

    ctx.strokeStyle = "rgba(113,199,218,.55)";
    ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(205,229,235,.72)";
    ctx.font = "10px Arial";
    ctx.textAlign = "left";
    ctx.fillText("SOVARION · GLOBAL SIMULATION", 18, h - 18);
    ctx.textAlign = "right";
    ctx.fillText("DRAG TO ROTATE · WHEEL TO ZOOM", w - 18, h - 18);
  }

  function loop(time) {
    if (!state.visible) return;
    if (!reducedMotion.matches && !state.dragging) state.targetRotation += .00018;
    state.rotation += (state.targetRotation - state.rotation) * .035;
    draw(time);
    state.frame = requestAnimationFrame(loop);
  }

  canvas.addEventListener("pointerdown", e => {
    state.dragging = true; state.lastX = e.clientX;
    canvas.setPointerCapture?.(e.pointerId);
  });
  canvas.addEventListener("pointermove", e => {
    if (!state.dragging) return;
    state.targetRotation += (e.clientX - state.lastX) * .008;
    state.lastX = e.clientX;
  });
  const stopDrag = () => { state.dragging = false; };
  canvas.addEventListener("pointerup", stopDrag);
  canvas.addEventListener("pointercancel", stopDrag);
  canvas.addEventListener("wheel", e => {
    e.preventDefault();
    state.zoom = Math.max(.78, Math.min(1.35, state.zoom - Math.sign(e.deltaY) * .06));
  }, { passive: false });

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  document.addEventListener("visibilitychange", () => {
    state.visible = !document.hidden;
    if (state.visible && !state.frame) state.frame = requestAnimationFrame(loop);
    if (!state.visible && state.frame) { cancelAnimationFrame(state.frame); state.frame = 0; }
  });
  resize();
  state.frame = requestAnimationFrame(loop);
  window.SOVARION_3D_STAGE = {
    reset() { state.targetRotation = 0; state.zoom = 1; },
    pause() { if (state.frame) cancelAnimationFrame(state.frame); state.frame = 0; },
    resume() { if (!state.frame && state.visible) state.frame = requestAnimationFrame(loop); },
    getState() { return { rotation: state.rotation, zoom: state.zoom, width: state.width, height: state.height }; }
  };
})();