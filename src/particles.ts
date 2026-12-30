export function createParticles(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const pieces: {
    x: number; y: number; vx: number; vy: number; size: number;
    angle: number; spin: number; life: number; color: string; dust: boolean;
  }[] = [];
  let frame = 0;
  let previous = 0;

  function draw(now: number) {
    const dt = Math.min(0.04, (now - previous) / 1000);
    previous = now;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.life -= dt;
      if (p.life <= 0 || p.y > canvas.height + 16) {
        pieces.splice(i, 1);
        continue;
      }
      p.vy += (p.dust ? 620 : 850) * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.angle += p.spin * dt;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = Math.min(1, p.life * (p.dust ? 5 : 2));
      ctx.fillStyle = p.color;
      ctx.scale(p.dust ? 1 : Math.cos(p.angle * 1.4), 1);
      if (p.dust) {
        ctx.strokeStyle = "#34436599";
        ctx.strokeRect(-p.size / 2, -p.size, p.size, p.size * 2);
      }
      ctx.fillRect(-p.size / 2, -p.size, p.size, p.size * 2);
      ctx.restore();
    }
    frame = pieces.length ? requestAnimationFrame(draw) : 0;
  }

  return {
    emit(x: number, y: number, card?: string, side = 0) {
      if (reduced.matches) return;
      if (canvas.width !== innerWidth || canvas.height !== innerHeight) {
        canvas.width = innerWidth;
        canvas.height = innerHeight;
      }
      // Pointer events and card bounds use viewport coordinates.
      const bounds = canvas.getBoundingClientRect();
      x = (x - bounds.left) * canvas.width / bounds.width;
      y = (y - bounds.top) * canvas.height / bounds.height;
      const dust = !card;
      const colors = dust ? ["#fff", "#b4bdce", "#edf3ff", "#818ba3"]
        : ["#fff", "#ffcf57", ...(card === "blue"
          ? ["#2981ff", "#68edff", "#5651db"]
          : ["#ff5199", "#ff98bc", "#c43a84"])];
      if (dust && pieces.length >= 240) pieces.splice(0, 6);
      for (let i = 0; i < (dust ? 6 : 135); i++) {
        const rand = Math.random;
        pieces.push({
          x, y, dust,
          vx: dust ? (rand() - .5) * 360
            : side * (rand() - .4) * Math.min(innerWidth, 950),
          vy: dust ? -75 - rand()*205 : -350 - rand()*Math.min(540, innerHeight*.72),
          size: dust ? 2.5 + rand()*3 : 8 + rand()*8,
          angle: rand()*6, spin: (rand() - .5)*24,
          life: dust ? .45 + rand()*.25 : 1.4 + rand()*.8,
          color: colors[i % colors.length],
        });
      }
      if (!frame) {
        previous = performance.now();
        frame = requestAnimationFrame(draw);
      }
    },
    stop() { cancelAnimationFrame(frame); },
  };
}
