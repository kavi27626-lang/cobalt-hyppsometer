window.G0656 = window.G0656 || {};

G0656.Machinery = (function () {
  function drawHypsometer(ctx, h, time, playerNear) {
    ctx.save();
    ctx.translate(h.x, h.y);

    // Base pedestal
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = h.calibrated ? '#34d399' : '#38bdf8';
    ctx.lineWidth = 2;
    ctx.fillRect(-20, -64, 40, 64);
    ctx.strokeRect(-20, -64, 40, 64);

    // Cobalt-alloy hypsometer dome & boiling glass column
    ctx.fillStyle = '#090f1a';
    ctx.fillRect(-10, -56, 20, 38);

    const boilLevel = 0.55 + Math.sin(time * 5 + h.x) * 0.08;
    ctx.fillStyle = h.calibrated ? '#10b981' : '#22d3ee';
    ctx.fillRect(-8, -56 + 38 * (1 - boilLevel), 16, 38 * boilLevel);

    // Rising bubbles inside barometric tube
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    for (let i = 0; i < 3; i++) {
      const by = -20 - ((time * 28 + i * 11) % 32);
      const bx = Math.sin(time * 4 + i * 2) * 4;
      ctx.beginPath();
      ctx.arc(bx, by, 1.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Top antenna beacon
    ctx.strokeStyle = '#94a3b8';
    ctx.beginPath();
    ctx.moveTo(0, -64);
    ctx.lineTo(0, -80);
    ctx.stroke();

    ctx.fillStyle = h.calibrated ? '#34d399' : (Math.sin(time * 7) > 0 ? '#22d3ee' : '#1d4ed8');
    ctx.beginPath();
    ctx.arc(0, -82, 4.5, 0, Math.PI * 2);
    ctx.fill();

    // Calibration progress arc
    if (h.progress > 0 && !h.calibrated) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, -96, 12, -Math.PI / 2, -Math.PI / 2 + h.progress * Math.PI * 2);
      ctx.stroke();
    }

    // Label
    ctx.fillStyle = h.calibrated ? '#6ee7b7' : '#bae6fd';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(h.calibrated ? `${h.elevation}m LOCKED` : `HYPSO ${h.elevation}m`, 0, -90 - (h.progress > 0 && !h.calibrated ? 18 : 0));

    if (playerNear && !h.calibrated) {
      ctx.strokeStyle = '#22d3ee';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-26, -70, 52, 72);
    }

    ctx.restore();
  }

  function drawBoiler(ctx, b, temp, optimalTemp, time) {
    ctx.save();
    ctx.translate(b.x, b.y);

    const diff = temp - optimalTemp;
    const isHot = diff > 8;
    const isCold = diff < -8;

    // Heating Chamber Cylinder
    ctx.fillStyle = '#27272a';
    ctx.strokeStyle = isHot ? '#ef4444' : isCold ? '#38bdf8' : '#10b981';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-24, -66, 48, 66, 6);
    ctx.fill();
    ctx.stroke();

    // Glowing furnace viewport
    ctx.fillStyle = isHot ? '#dc2626' : isCold ? '#0284c7' : '#f59e0b';
    ctx.beginPath();
    ctx.roundRect(-14, -46, 28, 22, 4);
    ctx.fill();

    // Barometric gauge dial
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(0, -56, 8, 0, Math.PI * 2);
    ctx.fill();
    const needle = G0656.UTILS.clamp(diff / 25, -1, 1) * 1.2;
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -56);
    ctx.lineTo(Math.sin(needle) * 6, -56 - Math.cos(needle) * 6);
    ctx.stroke();

    // Steam chimney
    ctx.fillStyle = '#3f3f46';
    ctx.fillRect(-6, -82, 12, 16);

    ctx.fillStyle = '#e2e8f0';
    ctx.font = 'bold 10px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BOILER TUBE', 0, -88);

    ctx.restore();
  }

  function drawChute(ctx, c, pct, time) {
    ctx.save();
    ctx.translate(c.x, c.y);

    const jammed = c.jammed;
    ctx.fillStyle = '#1e293b';
    ctx.strokeStyle = jammed ? '#ef4444' : '#3b82f6';
    ctx.lineWidth = 2.2;
    ctx.fillRect(-26, -78, 52, 78);
    ctx.strokeRect(-26, -78, 52, 78);

    // Chute hopper funnel
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(-32, -96);
    ctx.lineTo(32, -96);
    ctx.lineTo(20, -78);
    ctx.lineTo(-20, -78);
    ctx.closePath();
    ctx.fill();

    // Ore flow gauge inside chute
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-16, -68, 32, 50);
    const fillH = 50 * G0656.UTILS.clamp(pct / 100, 0.05, 1);
    ctx.fillStyle = jammed ? '#ef4444' : '#22d3ee';
    ctx.fillRect(-14, -18 - fillH, 28, fillH);

    // Label
    ctx.fillStyle = jammed ? '#fca5a5' : '#93c5fd';
    ctx.font = 'bold 11px Consolas, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`CHUTE ${c.label} ${Math.round(pct)}%`, 0, -104);
    if (jammed) {
      ctx.fillStyle = Math.sin(time * 12) > 0 ? '#ef4444' : '#fbbf24';
      ctx.fillText('! JAMMED !', 0, -118);
    }

    ctx.restore();
  }

  function drawTremorNode(ctx, n, time) {
    ctx.save();
    ctx.translate(n.x, n.y);

    const stabilized = n.stabilizedTimer > 0;
    ctx.fillStyle = '#1e1b4b';
    ctx.strokeStyle = stabilized ? '#22d3ee' : '#a855f7';
    ctx.lineWidth = 2;
    ctx.fillRect(-16, -54, 32, 54);
    ctx.strokeRect(-16, -54, 32, 54);

    // Floating magnetic crystal core
    const bob = Math.sin(time * 4 + n.x) * 4;
    ctx.fillStyle = stabilized ? '#67e8f9' : '#c084fc';
    ctx.beginPath();
    ctx.moveTo(0, -76 + bob);
    ctx.lineTo(10, -64 + bob);
    ctx.lineTo(0, -52 + bob);
    ctx.lineTo(-10, -64 + bob);
    ctx.closePath();
    ctx.fill();

    ctx.font = 'bold 9px Consolas, monospace';
    ctx.fillStyle = stabilized ? '#67e8f9' : '#e9d5ff';
    ctx.textAlign = 'center';
    ctx.fillText(stabilized ? 'DAMPENED' : 'MAG-NODE', 0, -84);

    ctx.restore();
  }

  function drawPickup(ctx, p, time) {
    ctx.save();
    const bob = Math.sin(time * 4.5 + p.x) * 4;
    ctx.translate(p.x, p.y + bob);

    if (p.kind === 'shard') {
      ctx.fillStyle = '#22d3ee';
      ctx.strokeStyle = '#93c5fd';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, -10);
      ctx.lineTo(7, 0);
      ctx.lineTo(0, 10);
      ctx.lineTo(-7, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (p.kind === 'cell') {
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.fillRect(-9, -11, 18, 22);
      ctx.strokeRect(-9, -11, 18, 22);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(-5, -5, 10, 10);
    } else if (p.kind === 'med') {
      ctx.fillStyle = '#064e3b';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.fillRect(-10, -10, 20, 20);
      ctx.strokeRect(-10, -10, 20, 20);
      ctx.fillStyle = '#34d399';
      ctx.fillRect(-2, -6, 4, 12);
      ctx.fillRect(-6, -2, 12, 4);
    }

    ctx.restore();
  }

  return {
    drawHypsometer,
    drawBoiler,
    drawChute,
    drawTremorNode,
    drawPickup
  };
})();
