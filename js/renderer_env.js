window.G0656 = window.G0656 || {};

G0656.EnvRenderer = (function () {
  function drawBackground(ctx, camX, camY, viewW, viewH, level, time) {
    const theme = level.theme;
    // Deep cavern gradient
    const grad = ctx.createLinearGradient(0, 0, 0, viewH);
    grad.addColorStop(0, theme.bgTop);
    grad.addColorStop(1, theme.bgBottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, viewW, viewH);

    // Layer 1: Distant cavern arches & glowing cobalt veins (0.18x parallax)
    ctx.save();
    const p1 = -(camX * 0.18) % 420;
    for (let x = p1 - 420; x < viewW + 420; x += 420) {
      // Distant rock pillar
      ctx.fillStyle = 'rgba(10, 15, 25, 0.65)';
      ctx.beginPath();
      ctx.moveTo(x + 40, 0);
      ctx.lineTo(x + 120, 0);
      ctx.lineTo(x + 150, viewH);
      ctx.lineTo(x + 10, viewH);
      ctx.closePath();
      ctx.fill();

      // Distant cobalt crystal vein
      ctx.strokeStyle = theme.ore;
      ctx.globalAlpha = 0.2 + Math.sin(time * 2 + x) * 0.08;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(x + 65, viewH * 0.22);
      ctx.lineTo(x + 95, viewH * 0.36);
      ctx.lineTo(x + 75, viewH * 0.52);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    ctx.restore();

    // Layer 2: Industrial steel girders, vertical pipes & swaying cables (0.42x parallax)
    ctx.save();
    const p2 = -(camX * 0.42) % 340;
    for (let x = p2 - 340; x < viewW + 340; x += 340) {
      // Vertical steel truss
      ctx.fillStyle = 'rgba(28, 38, 56, 0.55)';
      ctx.fillRect(x + 140, 0, 18, viewH);
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.35)';
      ctx.lineWidth = 2;
      for (let y = 0; y < viewH; y += 50) {
        ctx.beginPath();
        ctx.moveTo(x + 140, y);
        ctx.lineTo(x + 158, y + 40);
        ctx.stroke();
      }

      // Industrial horizontal pipe
      ctx.fillStyle = 'rgba(30, 41, 59, 0.65)';
      ctx.fillRect(x, 85, 340, 14);
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x + 20, 90, 60, 4);
      ctx.globalAlpha = 1;

      // Swaying overhead cable
      const sway = Math.sin(time * 1.4 + x * 0.01) * 6;
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.quadraticCurveTo(x + 170, 80 + sway, x + 340, 20);
      ctx.stroke();

      // Hanging industrial lamp
      ctx.fillStyle = theme.ore;
      ctx.globalAlpha = 0.16;
      ctx.beginPath();
      ctx.moveTo(x + 170, 50);
      ctx.lineTo(x + 105, 240);
      ctx.lineTo(x + 235, 240);
      ctx.closePath();
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + 164, 46, 12, 6);
    }
    ctx.restore();
  }

  function drawWorldGeometry(ctx, level, movingPlatforms, time, allObjectivesDone) {
    const theme = level.theme;

    // Draw rock floor & walls + static platforms
    for (const p of level.platforms) {
      if (!p.oneWay) {
        // Solid rock/concrete wall or floor
        ctx.fillStyle = theme.rock;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        // Top metallic deck trim on floor
        if (p.w > 120) {
          ctx.fillStyle = '#334155';
          ctx.fillRect(p.x, p.y, p.w, 8);
          ctx.fillStyle = theme.accent;
          ctx.fillRect(p.x, p.y + 8, p.w, 2);

          // Embedded glowing cobalt ore crystals along floor
          for (let ox = p.x + 160; ox < p.x + p.w - 140; ox += 260) {
            ctx.save();
            ctx.fillStyle = theme.ore;
            ctx.globalAlpha = 0.65 + Math.sin(time * 3 + ox) * 0.25;
            ctx.beginPath();
            ctx.moveTo(ox, p.y);
            ctx.lineTo(ox + 9, p.y - 13);
            ctx.lineTo(ox + 18, p.y);
            ctx.closePath();
            ctx.fill();
            ctx.restore();
          }
        }
      } else {
        // Metallic bridge / catwalk platform
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(p.x, p.y, p.w, p.h);
        ctx.fillStyle = '#475569';
        ctx.fillRect(p.x, p.y, p.w, 5);
        ctx.strokeStyle = theme.ore;
        ctx.lineWidth = 1;
        ctx.strokeRect(p.x + 0.5, p.y + 0.5, p.w - 1, p.h - 1);
        // Truss rivets
        ctx.fillStyle = '#94a3b8';
        for (let rx = p.x + 12; rx < p.x + p.w - 10; rx += 28) {
          ctx.fillRect(rx, p.y + 9, 4, 4);
        }
      }
    }

    // Moving industrial platforms
    for (const mp of movingPlatforms) {
      ctx.save();
      ctx.fillStyle = '#172554';
      ctx.fillRect(mp.x, mp.y, mp.w, mp.h);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(mp.x, mp.y, mp.w, 4);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(mp.x, mp.y, mp.w, mp.h);
      ctx.restore();
    }

    // Ladders
    for (const l of level.ladders) {
      ctx.save();
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(l.x - 12, l.y);
      ctx.lineTo(l.x - 12, l.y + l.h);
      ctx.moveTo(l.x + 12, l.y);
      ctx.lineTo(l.x + 12, l.y + l.h);
      ctx.stroke();

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      for (let ry = l.y + 10; ry < l.y + l.h; ry += 18) {
        ctx.beginPath();
        ctx.moveTo(l.x - 11, ry);
        ctx.lineTo(l.x + 11, ry);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Extraction Portal / Elevator Gate
    const ex = level.extraction;
    ctx.save();
    ctx.translate(ex.x, ex.y);
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = allObjectivesDone ? '#10b981' : '#475569';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-28, -90, 56, 90, 8);
    ctx.fill();
    ctx.stroke();

    const pulse = 0.4 + Math.sin(time * 5) * 0.25;
    ctx.fillStyle = allObjectivesDone ? `rgba(16, 185, 129, ${pulse})` : 'rgba(71, 85, 105, 0.25)';
    ctx.fillRect(-20, -82, 40, 78);

    ctx.fillStyle = allObjectivesDone ? '#34d399' : '#94a3b8';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(allObjectivesDone ? 'EXIT READY' : 'LOCKED EXIT', 0, -98);
    ctx.restore();
  }

  return {
    drawBackground,
    drawWorldGeometry
  };
})();
