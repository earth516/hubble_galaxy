// 별이 떨어지는 배경. 마우스/손가락을 피해 움직이고, 누르면 별가루가 터집니다.
(() => {
  const c = document.getElementById("sky"), ctx = c.getContext("2d");
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let w, h, stars = [], sparks = [], shoot = null, mx = -999, my = -999;
  const rand = (a, b) => a + Math.random() * (b - a);
  const star = y => { const z = rand(.3, 1); return {x:rand(0, w), y:y ?? rand(0, h), z, r:z * 2, dx:0, t:rand(0, 6)}; };

  function resize() {
    const d = window.devicePixelRatio || 1;
    w = innerWidth; h = innerHeight;
    c.width = w * d; c.height = h * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    stars = Array.from({length:Math.min(180, Math.round(w * h / 5000))}, () => star());
    if (still) draw(0);
  }
  function dot(x, y, r, color, alpha) {
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  window.burst = (x, y, color = "#ffe48a", n = 16) => {
    if (still) return;
    for (let i = 0; i < n; i++) {
      const a = rand(0, 7), v = rand(1, 5);
      sparks.push({x, y, vx:Math.cos(a) * v, vy:Math.sin(a) * v, life:1, color});
    }
  };
  function draw(time) {
    ctx.clearRect(0, 0, w, h);
    stars.forEach(s => {
      if (!still) {
        s.y += s.z * .9;
        const ox = s.x - mx, oy = s.y - my, d = Math.hypot(ox, oy);
        if (d < 90 && d > 0) s.dx += ox / d * .5;
        s.x += s.dx; s.dx *= .93;
        if (s.y > h + 5) Object.assign(s, star(-5));
      }
      dot(s.x, s.y, s.r, "#dfe6ff", .35 + .55 * Math.abs(Math.sin(time / 700 + s.t)));
    });
    sparks = sparks.filter(p => p.life > 0);
    sparks.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .08; p.life -= .025; dot(p.x, p.y, 2.5, p.color, Math.max(0, p.life)); });
    if (!still && !shoot && Math.random() < .005) shoot = {x:rand(0, w), y:rand(0, h / 3), life:1};
    if (shoot) {
      shoot.x += 11; shoot.y += 6; shoot.life -= .02;
      ctx.globalAlpha = Math.max(0, shoot.life); ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(shoot.x, shoot.y); ctx.lineTo(shoot.x - 70, shoot.y - 38); ctx.stroke();
      if (shoot.life <= 0) shoot = null;
    }
    ctx.globalAlpha = 1;
  }
  addEventListener("resize", resize);
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; });
  addEventListener("pointerup", () => { mx = my = -999; });
  addEventListener("pointerdown", e => { mx = e.clientX; my = e.clientY; burst(mx, my); });
  resize();
  if (!still) (function loop(t) { draw(t || 0); requestAnimationFrame(loop); })();
})();
