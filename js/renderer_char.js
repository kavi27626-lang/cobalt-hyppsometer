window.G0656 = window.G0656 || {};

G0656.CharRenderer = (function () {
  function drawWeaponModel(ctx, weaponId, recoil, switchProgress, reloadProgress) {
    ctx.save();
    // Weapon switch dip/rotate
    if (switchProgress > 0) {
      ctx.rotate(switchProgress * 0.8);
      ctx.globalAlpha = 1 - switchProgress * 0.4;
    }
    // Reload tilt
    if (reloadProgress > 0) {
      ctx.rotate(-Math.sin(reloadProgress * Math.PI) * 0.65);
    }

    const kick = recoil * 6;
    ctx.translate(-kick, 0);

    if (weaponId === 'energy_blaster') {
      // Sleek sci-fi carbine
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(0, -5, 24, 9);
      ctx.fillStyle = '#334155';
      ctx.fillRect(4, -7, 15, 4);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(8, -3, 12, 2);
      ctx.fillStyle = '#67e8f9';
      ctx.fillRect(23, -4, 4, 5);
    } else if (weaponId === 'plasma_launcher') {
      // Heavy wide-bore plasma mortar
      ctx.fillStyle = '#292524';
      ctx.fillRect(-2, -7, 29, 13);
      ctx.fillStyle = '#44403c';
      ctx.fillRect(4, -9, 20, 4);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(7, -3, 14, 5);
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(26, -1, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (weaponId === 'electric_shock') {
      // Twin-coil arc emitter
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, -5, 22, 10);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(8, -7, 16, 3);
      ctx.fillRect(8, 3, 16, 3);
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(22, -5);
      ctx.lineTo(27, -2);
      ctx.lineTo(23, 0);
      ctx.lineTo(28, 3);
      ctx.stroke();
    } else if (weaponId === 'magnetic_pulse') {
      // Dish/ring magnetic projector
      ctx.fillStyle = '#1e1b4b';
      ctx.fillRect(0, -6, 20, 11);
      ctx.fillStyle = '#8b5cf6';
      ctx.fillRect(6, -3, 10, 5);
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(23, -0.5, 7, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
    } else {
      // Cobalt Energy Cannon
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-4, -8, 36, 14);
      ctx.fillStyle = '#1d4ed8';
      ctx.fillRect(2, -10, 26, 4);
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(6, -3, 24, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(30, -5, 5, 8);
    }

    // Muzzle flash
    if (recoil > 0.55) {
      ctx.fillStyle = weaponId === 'plasma_launcher' ? 'rgba(251,146,60,0.85)' :
        weaponId === 'magnetic_pulse' ? 'rgba(192,132,252,0.85)' : 'rgba(103,232,249,0.9)';
      ctx.beginPath();
      ctx.arc(31, -1, 7 + recoil * 5, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawLimb(ctx, x1, y1, x2, y2, w1, w2, color, trim) {
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const len = Math.hypot(x2 - x1, y2 - y1);
    ctx.save();
    ctx.translate(x1, y1);
    ctx.rotate(ang);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(0, -w1 / 2, len, w1, 3);
    ctx.fill();
    if (trim) {
      ctx.strokeStyle = trim;
      ctx.lineWidth = 1;
      ctx.strokeRect(2, -w1 / 2 + 1, Math.max(2, len - 4), w1 - 2);
    }
    ctx.restore();
  }

  function drawCharacter(ctx, p, skin, time) {
    ctx.save();
    const cx = p.x + p.w / 2;
    const footY = p.y + p.h;
    ctx.translate(cx, footY);

    // Dodge ghost fade or invuln blink
    if (p.invulnTimer > 0 && Math.floor(time * 24) % 2 === 0 && p.state !== 'dodge') {
      ctx.globalAlpha = 0.55;
    }

    // Defeat collapse transform
    let defeatRot = 0;
    let defeatY = 0;
    if (p.state === 'defeat') {
      const t = Math.min(1, p.stateTimer * 1.6);
      defeatRot = -p.facing * t * (Math.PI * 0.48);
      defeatY = t * 18;
    }

    // Landing squash & stretch
    let scaleX = 1;
    let scaleY = 1;
    if (p.state === 'land') {
      scaleX = 1.12;
      scaleY = 0.88;
    } else if (p.state === 'jump') {
      scaleX = 0.94;
      scaleY = 1.07;
    } else if (p.state === 'dodge') {
      scaleX = 1.15;
      scaleY = 0.84;
    }

    ctx.translate(0, defeatY);
    ctx.rotate(defeatRot);
    ctx.scale(p.facing * scaleX, scaleY);

    // Shadow on ground
    if (p.onGround || p.state === 'idle' || p.state === 'walk' || p.state === 'run') {
      ctx.fillStyle = 'rgba(0,0,0,0.42)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 17, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // Compute animation cycle angles
    const walkPhase = p.animTime * (p.state === 'run' ? 14 : 9);
    let hipBob = 0;
    let torsoLean = 0;
    let lLegA = 0, rLegA = 0, lKnee = 0.1, rKnee = 0.1;

    if (p.state === 'idle' || p.state === 'aim' || p.state === 'shoot' || p.state === 'reload' || p.state === 'switch') {
      hipBob = Math.sin(time * 3.2) * 1.5;
      torsoLean = 0.04;
      lLegA = 0.14;
      rLegA = -0.14;
    } else if (p.state === 'walk' || p.state === 'run') {
      const amp = p.state === 'run' ? 0.62 : 0.42;
      hipBob = Math.abs(Math.sin(walkPhase)) * -3.5;
      torsoLean = p.state === 'run' ? 0.22 : 0.1;
      lLegA = Math.sin(walkPhase) * amp;
      rLegA = -Math.sin(walkPhase) * amp;
      lKnee = Math.max(0, -Math.cos(walkPhase)) * 0.55;
      rKnee = Math.max(0, Math.cos(walkPhase)) * 0.55;
    } else if (p.state === 'jump') {
      torsoLean = 0.12;
      lLegA = 0.45;
      rLegA = -0.3;
      lKnee = 0.65;
      rKnee = 0.4;
    } else if (p.state === 'land') {
      hipBob = 5;
      torsoLean = 0.24;
      lLegA = 0.42;
      rLegA = -0.38;
      lKnee = 0.7;
      rKnee = 0.65;
    } else if (p.state === 'climb') {
      const cPhase = p.animTime * 10;
      hipBob = Math.sin(cPhase) * 2;
      lLegA = Math.sin(cPhase) * 0.5;
      rLegA = -Math.sin(cPhase) * 0.5;
      lKnee = 0.6;
      rKnee = 0.6;
    } else if (p.state === 'dodge') {
      torsoLean = 0.48;
      lLegA = -0.55;
      rLegA = 0.55;
      lKnee = 0.5;
      rKnee = 0.4;
    } else if (p.state === 'operate') {
      hipBob = 3;
      torsoLean = 0.28 + Math.sin(time * 12) * 0.04;
      lLegA = 0.22;
      rLegA = -0.22;
    } else if (p.state === 'hurt') {
      torsoLean = -0.28;
      lLegA = -0.2;
      rLegA = 0.25;
    } else if (p.state === 'victory') {
      hipBob = Math.sin(time * 5) * 2;
      torsoLean = -0.05;
      lLegA = 0.18;
      rLegA = -0.18;
    }

    const hipY = -26 + hipBob;

    // Helper to draw a two-segment leg + heavy boot
    function renderLeg(angle, kneeBend, isBack) {
      const col1 = isBack ? skin.armorSecondary : skin.armorPrimary;
      const col2 = isBack ? '#0f172a' : skin.armorSecondary;
      const kx = Math.sin(angle) * 13;
      const ky = hipY + Math.cos(angle) * 13;
      const shinAngle = angle - kneeBend;
      const fx = kx + Math.sin(shinAngle) * 13;
      const fy = ky + Math.cos(shinAngle) * 13;

      drawLimb(ctx, 0, hipY, kx, ky, 8, 7, col1, skin.trimColor);
      drawLimb(ctx, kx, ky, fx, fy, 7, 6, col2, null);

      // Heavy protective boot
      ctx.save();
      ctx.translate(fx, fy);
      ctx.fillStyle = skin.armorSecondary;
      ctx.fillRect(-5, -3, 13, 6);
      ctx.fillStyle = skin.visorColor;
      ctx.fillRect(-4, 2, 11, 1.8);
      ctx.restore();
    }

    // Back leg
    renderLeg(lLegA, lKnee, true);

    // Torso pivot
    ctx.save();
    ctx.translate(0, hipY);
    ctx.rotate(torsoLean);

    // Mining Equipment Backpack (behind torso)
    ctx.save();
    ctx.translate(-11, -21);
    ctx.fillStyle = skin.packColor;
    ctx.strokeStyle = skin.trimColor;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(-8, -2, 12, 22, 3);
    ctx.fill();
    ctx.stroke();
    // Glowing pressure gauge tube on backpack
    const tubeFill = 0.55 + Math.sin(time * 4) * 0.2;
    ctx.fillStyle = '#090d16';
    ctx.fillRect(-5, 2, 5, 14);
    ctx.fillStyle = skin.visorColor;
    ctx.fillRect(-5, 2 + 14 * (1 - tubeFill), 5, 14 * tubeFill);
    // Antenna
    ctx.strokeStyle = skin.trimColor;
    ctx.beginPath();
    ctx.moveTo(-4, -2);
    ctx.lineTo(-6, -10);
    ctx.stroke();
    ctx.fillStyle = p.state === 'hurt' ? '#ef4444' : skin.visorGlow;
    ctx.beginPath();
    ctx.arc(-6, -10, 2, 0, Math.PI * 2);
    ctx.fill();
    // Jetpack thruster glow when jumping or dodging
    if (p.state === 'jump' || p.state === 'dodge') {
      ctx.fillStyle = skin.visorGlow;
      ctx.beginPath();
      ctx.moveTo(-6, 20);
      ctx.lineTo(-2, 20);
      ctx.lineTo(-4, 30 + Math.random() * 6);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    // Front leg (drawn over back hip)
    ctx.save();
    ctx.rotate(-torsoLean);
    ctx.translate(0, -hipY);
    renderLeg(rLegA, rKnee, false);
    ctx.restore();

    // Chest armor & utility belt
    ctx.fillStyle = skin.armorPrimary;
    ctx.strokeStyle = skin.trimColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-10, -23, 20, 23, 4);
    ctx.fill();
    ctx.stroke();

    // Armor accent chest plate
    ctx.fillStyle = skin.armorAccent;
    ctx.beginPath();
    ctx.roundRect(-7, -20, 15, 10, 2);
    ctx.fill();

    // Glowing core reactor on chest
    ctx.fillStyle = skin.visorGlow;
    ctx.beginPath();
    ctx.arc(2, -15, 2.8, 0, Math.PI * 2);
    ctx.fill();

    // Belt
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(-10, -4, 20, 4);
    ctx.fillStyle = skin.visorColor;
    ctx.fillRect(0, -3.5, 5, 3);

    // Head & Helmet
    ctx.save();
    ctx.translate(1, -26);
    // Slight head aim tracking
    let localAim = p.aimAngle;
    if (p.facing < 0) {
      localAim = Math.PI - p.aimAngle;
    }
    // Normalize localAim to [-PI, PI]
    while (localAim > Math.PI) localAim -= Math.PI * 2;
    while (localAim < -Math.PI) localAim += Math.PI * 2;
    const headTilt = G0656.UTILS.clamp(localAim * 0.25, -0.35, 0.35);
    ctx.rotate(headTilt);

    // Helmet shell
    ctx.fillStyle = skin.armorPrimary;
    ctx.strokeStyle = skin.trimColor;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.roundRect(-9, -15, 19, 16, 6);
    ctx.fill();
    ctx.stroke();

    // Helmet crest
    ctx.fillStyle = skin.armorAccent;
    ctx.fillRect(-6, -17, 12, 3);

    // Glowing Cyan Visor
    ctx.save();
    ctx.shadowColor = p.state === 'defeat' ? '#ef4444' : skin.visorGlow;
    ctx.shadowBlur = p.state === 'defeat' ? 2 : 10;
    ctx.fillStyle = p.state === 'defeat' ? '#334155' : skin.visorColor;
    ctx.beginPath();
    ctx.roundRect(0, -11, 10, 6, 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.65)';
    ctx.fillRect(2, -10, 5, 1.5);
    ctx.restore();

    ctx.restore(); // end head

    // Arms & Weapon
    const shoulderX = 1;
    const shoulderY = -18;
    let armAngle = G0656.UTILS.clamp(localAim, -1.35, 1.35) - torsoLean;

    if (p.state === 'climb') {
      armAngle = -1.2 + Math.sin(p.animTime * 10) * 0.5;
    } else if (p.state === 'operate') {
      armAngle = 0.25 + Math.sin(time * 16) * 0.18;
    } else if (p.state === 'victory') {
      armAngle = -0.95 + Math.sin(time * 6) * 0.12;
    } else if (p.state === 'defeat') {
      armAngle = 0.9;
    }

    ctx.save();
    ctx.translate(shoulderX, shoulderY);
    ctx.rotate(armAngle);

    // Shoulder pauldron
    ctx.fillStyle = skin.armorAccent;
    ctx.beginPath();
    ctx.arc(0, 0, 5.5, 0, Math.PI * 2);
    ctx.fill();

    // Forearm & Advanced Glove
    drawLimb(ctx, 0, 0, 15, 1, 6.5, 5.5, skin.armorSecondary, skin.trimColor);
    ctx.fillStyle = skin.armorAccent;
    ctx.fillRect(12, -3, 6, 6);

    // Weapon in hand (unless climbing or operating)
    if (p.state !== 'climb' && p.state !== 'operate' && p.state !== 'defeat') {
      ctx.translate(14, 0);
      drawWeaponModel(ctx, p.weaponId, p.recoil, p.switchTimer / 0.22, p.reloadTimer > 0 ? 1 - p.reloadTimer / p.reloadDuration : 0);
    } else if (p.state === 'operate') {
      // Holographic diagnostic / wrench tool
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(16, -2, 9, 3);
      ctx.fillStyle = 'rgba(34,211,238,0.35)';
      ctx.beginPath();
      ctx.arc(28, 0, 6 + Math.sin(time * 14) * 2, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore(); // end arm
    ctx.restore(); // end torso
    ctx.restore(); // end character
  }

  return {
    drawCharacter
  };
})();
