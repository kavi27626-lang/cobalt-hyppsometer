window.G0656 = window.G0656 || {};

G0656.EnemySystem = (function () {
  const ARCHETYPES = {
    creature: {
      name: 'Cobalt Crawler',
      w: 36, h: 30,
      hp: 55,
      speed: 135,
      damage: 12,
      mechanical: false,
      magnetic: false,
      flying: false,
      score: 100,
      shards: 6,
      attackRange: 250,
      fireCooldown: 1.9
    },
    robot: {
      name: 'Security Robot',
      w: 36, h: 56,
      hp: 85,
      speed: 95,
      damage: 14,
      mechanical: true,
      magnetic: false,
      flying: false,
      score: 160,
      shards: 9,
      attackRange: 390,
      fireCooldown: 1.55
    },
    drone: {
      name: 'Mining Drone',
      w: 38, h: 28,
      hp: 65,
      speed: 150,
      damage: 11,
      mechanical: true,
      magnetic: false,
      flying: true,
      score: 140,
      shards: 8,
      attackRange: 360,
      fireCooldown: 1.65
    },
    mag_guardian: {
      name: 'Mag-Ore Sentinel',
      w: 44, h: 48,
      hp: 130,
      speed: 105,
      damage: 18,
      mechanical: true,
      magnetic: true,
      flying: true,
      score: 240,
      shards: 14,
      attackRange: 380,
      fireCooldown: 1.8
    },
    heavy_machine: {
      name: 'Industrial Crusher',
      w: 58, h: 64,
      hp: 210,
      speed: 62,
      damage: 22,
      mechanical: true,
      magnetic: true,
      flying: false,
      score: 320,
      shards: 18,
      attackRange: 440,
      fireCooldown: 2.1
    },
    elite: {
      name: 'Elite Defender',
      w: 40, h: 62,
      hp: 175,
      speed: 145,
      damage: 18,
      mechanical: true,
      magnetic: false,
      flying: false,
      score: 300,
      shards: 16,
      attackRange: 430,
      fireCooldown: 1.3
    },
    boss_mag_sentinel: {
      name: 'MAG-FLUX SENTINEL',
      sub: 'SECTOR 05 MAGNETIC OVERSEER',
      isBoss: true,
      w: 84, h: 90,
      hp: 750,
      speed: 110,
      damage: 22,
      mechanical: true,
      magnetic: true,
      flying: true,
      score: 1200,
      shards: 55,
      attackRange: 620,
      fireCooldown: 1.45
    },
    boss_ore_guardian: {
      name: 'MAGNETIC ORE GUARDIAN',
      sub: 'CLASS-VIII TECTONIC COLOSSUS',
      isBoss: true,
      w: 96, h: 102,
      hp: 1150,
      speed: 95,
      damage: 25,
      mechanical: true,
      magnetic: true,
      flying: true,
      score: 1800,
      shards: 80,
      attackRange: 680,
      fireCooldown: 1.3
    },
    boss_elite_warden: {
      name: 'DEEP-SHAFT WARDEN',
      sub: 'APEX SECURITY COMMANDER',
      isBoss: true,
      w: 76, h: 96,
      hp: 1350,
      speed: 155,
      damage: 24,
      mechanical: true,
      magnetic: false,
      flying: false,
      score: 2200,
      shards: 95,
      attackRange: 650,
      fireCooldown: 1.15
    },
    boss_cobalt_core: {
      name: 'COBALT CORE GUARDIAN',
      sub: 'ULTIMATE DEEP-CRUST TITAN',
      isBoss: true,
      w: 118, h: 124,
      hp: 1850,
      speed: 115,
      damage: 28,
      mechanical: true,
      magnetic: true,
      flying: true,
      score: 4000,
      shards: 150,
      attackRange: 760,
      fireCooldown: 1.05
    }
  };

  function createEnemy(type, x, y, diffScale = 1, patrolRange = 180) {
    const base = ARCHETYPES[type] || ARCHETYPES.creature;
    const hp = Math.round(base.hp * (base.isBoss ? (0.9 + diffScale * 0.12) : diffScale));
    return {
      id: Math.random().toString(36).slice(2),
      type,
      name: base.name,
      sub: base.sub || '',
      isBoss: !!base.isBoss,
      x,
      y,
      w: base.w,
      h: base.h,
      vx: 0,
      vy: 0,
      spawnX: x,
      spawnY: y,
      patrolRange,
      facing: -1,
      hp,
      maxHp: hp,
      speed: base.speed,
      damage: Math.round(base.damage * (0.85 + diffScale * 0.15)),
      mechanical: base.mechanical,
      magnetic: base.magnetic,
      flying: base.flying,
      score: base.score,
      shards: base.shards,
      attackRange: base.attackRange,
      fireCooldown: base.fireCooldown,
      fireTimer: Math.random() * 1.0 + 0.4,
      stunTimer: 0,
      hitFlash: 0,
      animTime: Math.random() * 10,
      state: 'patrol', // patrol | chase | attack | dead
      deadTimer: 0,
      phase: 1,
      patternIdx: 0,
      onGround: false,
      activated: !base.isBoss
    };
  }

  function updateEnemy(e, dt, game) {
    e.animTime += dt;
    if (e.hitFlash > 0) e.hitFlash = Math.max(0, e.hitFlash - dt);

    if (e.state === 'dead') {
      e.deadTimer += dt;
      return e.deadTimer < 0.55;
    }

    if (e.stunTimer > 0) {
      e.stunTimer = Math.max(0, e.stunTimer - dt);
      e.vx *= 0.85;
      if (!e.flying) {
        e.vy += G0656.CONFIG.GRAVITY * dt;
        moveAndCollide(e, dt, game.platforms);
      }
      return true;
    }

    const player = game.player;
    const px = player.x + player.w / 2;
    const py = player.y + player.h / 2;
    const ex = e.x + e.w / 2;
    const ey = e.y + e.h / 2;
    const dx = px - ex;
    const dy = py - ey;
    const dist = Math.hypot(dx, dy);

    // Activate boss when player enters range
    if (e.isBoss && !e.activated) {
      if (dist < 620) {
        e.activated = true;
        game.triggerBossIntro(e);
      } else {
        return true;
      }
    }

    // Boss phase transitions
    if (e.isBoss) {
      if (e.hp < e.maxHp * 0.55 && e.phase === 1) {
        e.phase = 2;
        game.spawnParticles(ex, ey, '#22d3ee', 24, 240);
        game.addShake(8);
      }
      if (e.type === 'boss_cobalt_core' && e.hp < e.maxHp * 0.25 && e.phase === 2) {
        e.phase = 3;
        game.spawnParticles(ex, ey, '#ef4444', 32, 280);
        game.addShake(12);
      }
    }

    const aggroDist = e.isBoss ? 900 : 540;
    if (dist < aggroDist) {
      e.facing = dx >= 0 ? 1 : -1;
      e.state = dist < e.attackRange ? 'attack' : 'chase';
    } else {
      e.state = 'patrol';
    }

    // Movement logic
    if (e.flying) {
      const hoverY = Math.sin(e.animTime * 2.6) * 18;
      if (e.state === 'patrol') {
        const targetX = e.spawnX + Math.sin(e.animTime * 0.9) * e.patrolRange;
        e.vx = G0656.UTILS.clamp((targetX - e.x) * 2, -e.speed * 0.7, e.speed * 0.7);
        e.vy = (e.spawnY + hoverY - e.y) * 2.5;
        e.facing = e.vx >= 0 ? 1 : -1;
      } else {
        const idealDist = e.isBoss ? 220 : 175;
        const moveDir = dist > idealDist ? 1 : dist < idealDist - 50 ? -0.7 : 0;
        e.vx = (dx / (dist || 1)) * e.speed * moveDir * (e.phase > 1 ? 1.2 : 1);
        const targetFlyY = py - (e.isBoss ? 110 : 95) + hoverY;
        e.vy = G0656.UTILS.clamp((targetFlyY - e.y) * 2.2, -e.speed, e.speed);
      }
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      // Keep inside world bounds
      e.x = G0656.UTILS.clamp(e.x, 30, game.worldW - e.w - 30);
      e.y = G0656.UTILS.clamp(e.y, 40, game.worldH - e.h - 60);
    } else {
      // Ground enemies
      if (e.state === 'patrol') {
        if (Math.abs(e.vx) < 10) e.vx = e.facing * e.speed * 0.55;
        if (e.x < e.spawnX - e.patrolRange) { e.vx = e.speed * 0.55; e.facing = 1; }
        if (e.x > e.spawnX + e.patrolRange) { e.vx = -e.speed * 0.55; e.facing = -1; }
      } else if (e.state === 'chase') {
        e.vx = e.facing * e.speed;
        if (e.type === 'creature' && e.onGround && Math.random() < 0.025) {
          e.vy = -410;
        }
      } else if (e.state === 'attack') {
        if (e.type === 'creature') {
          e.vx = e.facing * e.speed * 1.15;
          if (e.onGround && dist < 170 && Math.random() < 0.05) {
            e.vy = -380;
          }
        } else if (e.type === 'elite' || e.type === 'boss_elite_warden') {
          e.vx = dist > 180 ? e.facing * e.speed * 0.75 : -e.facing * e.speed * 0.4;
        } else {
          e.vx *= 0.75;
        }
      }
      e.vy += G0656.CONFIG.GRAVITY * dt;
      moveAndCollide(e, dt, game.platforms);
    }

    // Contact damage
    if (G0656.UTILS.rectsOverlap(
      { x: e.x + 4, y: e.y + 4, w: e.w - 8, h: e.h - 8 },
      { x: player.x + 4, y: player.y + 4, w: player.w - 8, h: player.h - 8 }
    )) {
      game.damagePlayer(e.damage * 0.75, e.facing * 220);
    }

    // Attack firing
    e.fireTimer -= dt * (e.phase > 1 ? 1.3 : 1);
    if (e.state === 'attack' && e.fireTimer <= 0) {
      e.fireTimer = e.fireCooldown;
      fireEnemyAttack(e, ex, ey, px, py, game);
    }

    return true;
  }

  function moveAndCollide(e, dt, platforms) {
    e.x += e.vx * dt;
    for (const p of platforms) {
      if (p.oneWay) continue;
      if (G0656.UTILS.rectsOverlap(e, p)) {
        if (e.vx > 0) { e.x = p.x - e.w; e.vx = -e.vx; }
        else if (e.vx < 0) { e.x = p.x + p.w; e.vx = -e.vx; }
      }
    }
    e.y += e.vy * dt;
    e.onGround = false;
    for (const p of platforms) {
      if (p.oneWay && e.vy < 0) continue;
      if (p.oneWay && (e.y + e.h - e.vy * dt) > p.y + 6) continue;
      if (G0656.UTILS.rectsOverlap(e, p)) {
        if (e.vy > 0) {
          e.y = p.y - e.h;
          e.vy = 0;
          e.onGround = true;
        } else if (e.vy < 0 && !p.oneWay) {
          e.y = p.y + p.h;
          e.vy = 0;
        }
      }
    }
  }

  function fireEnemyAttack(e, ex, ey, px, py, game) {
    const baseAngle = Math.atan2(py - ey, px - ex);

    if (e.isBoss) {
      e.patternIdx = (e.patternIdx + 1) % 3;
      if (e.patternIdx === 0) {
        // Fan spread
        const count = e.phase >= 2 ? 5 : 3;
        for (let i = 0; i < count; i++) {
          const a = baseAngle + (i - (count - 1) / 2) * 0.2;
          game.spawnEnemyProjectile(ex, ey, Math.cos(a) * 390, Math.sin(a) * 390, e.damage * 0.75, '#ef4444', 7);
        }
      } else if (e.patternIdx === 1) {
        // Magnetic ring burst
        const bolts = e.phase >= 3 ? 10 : 7;
        for (let i = 0; i < bolts; i++) {
          const a = (Math.PI * 2 * i) / bolts + e.animTime;
          game.spawnEnemyProjectile(ex, ey, Math.cos(a) * 290, Math.sin(a) * 290, e.damage * 0.65, '#a855f7', 8);
        }
      } else {
        // Heavy cobalt orb + occasional drone reinforcement in final boss
        game.spawnEnemyProjectile(ex, ey, Math.cos(baseAngle) * 480, Math.sin(baseAngle) * 480, e.damage, '#22d3ee', 12);
        if (e.type === 'boss_cobalt_core' && game.enemies.length < 5) {
          game.enemies.push(createEnemy('drone', ex + (Math.random() > 0.5 ? 90 : -90), ey - 40, 1.2, 120));
        }
      }
      G0656.Audio.playWeapon('magnetic_pulse');
      return;
    }

    if (e.type === 'creature') {
      game.spawnEnemyProjectile(ex, ey, Math.cos(baseAngle) * 320, Math.sin(baseAngle) * 320, e.damage * 0.8, '#22d3ee', 6);
    } else if (e.type === 'robot') {
      game.spawnEnemyProjectile(ex + e.facing * 14, ey - 8, Math.cos(baseAngle) * 440, Math.sin(baseAngle) * 440, e.damage, '#f59e0b', 5);
    } else if (e.type === 'drone') {
      game.spawnEnemyProjectile(ex, ey + 10, Math.cos(baseAngle) * 380, Math.sin(baseAngle) * 380, e.damage, '#fb923c', 5);
    } else if (e.type === 'mag_guardian') {
      for (let i = -1; i <= 1; i++) {
        const a = baseAngle + i * 0.25;
        game.spawnEnemyProjectile(ex, ey, Math.cos(a) * 330, Math.sin(a) * 330, e.damage * 0.75, '#c084fc', 7);
      }
    } else if (e.type === 'heavy_machine') {
      game.spawnEnemyProjectile(ex + e.facing * 20, ey - 10, Math.cos(baseAngle) * 360, Math.sin(baseAngle) * 360, e.damage, '#ef4444', 10);
    } else if (e.type === 'elite') {
      for (let i = 0; i < 2; i++) {
        const a = baseAngle + (i - 0.5) * 0.12;
        game.spawnEnemyProjectile(ex + e.facing * 15, ey - 10, Math.cos(a) * 480, Math.sin(a) * 480, e.damage * 0.8, '#38bdf8', 6);
      }
    }
  }

  function drawEnemy(ctx, e, time) {
    ctx.save();
    const cx = e.x + e.w / 2;
    const cy = e.y + e.h / 2;

    if (e.state === 'dead') {
      ctx.globalAlpha = Math.max(0, 1 - e.deadTimer / 0.55);
      ctx.translate(cx, cy);
      ctx.scale(1 + e.deadTimer * 1.4, 1 - e.deadTimer * 0.8);
      ctx.translate(-cx, -cy);
    }

    // Stun electric jitter
    const jx = e.stunTimer > 0 ? (Math.random() - 0.5) * 4 : 0;
    const jy = e.stunTimer > 0 ? (Math.random() - 0.5) * 4 : 0;

    ctx.translate(cx + jx, cy + jy);
    ctx.scale(e.facing, 1);

    if (e.hitFlash > 0) {
      ctx.filter = 'brightness(2.2)';
    }

    if (e.type === 'creature') {
      // Crystalline subterranean spider-crawler
      const legWave = Math.sin(e.animTime * 15) * 5;
      ctx.strokeStyle = '#1e3a8a';
      ctx.lineWidth = 3;
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 6, 4);
        ctx.lineTo(i * 14, 14 + (i % 2 === 0 ? legWave : -legWave));
        ctx.stroke();
      }
      ctx.fillStyle = '#0f172a';
      ctx.beginPath();
      ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
      ctx.fill();
      // Cobalt crystal spines
      ctx.fillStyle = '#22d3ee';
      ctx.beginPath();
      ctx.moveTo(-6, -8); ctx.lineTo(-2, -18); ctx.lineTo(3, -8);
      ctx.moveTo(2, -7); ctx.lineTo(8, -16); ctx.lineTo(11, -5);
      ctx.fill();
      // Glowing eyes
      ctx.fillStyle = '#f43f5e';
      ctx.fillRect(8, -4, 4, 3);
    } else if (e.type === 'robot') {
      const stride = Math.sin(e.animTime * 9) * 6;
      // Legs
      ctx.fillStyle = '#334155';
      ctx.fillRect(-8, 8, 6, 18 + stride * 0.4);
      ctx.fillRect(2, 8, 6, 18 - stride * 0.4);
      // Armored chassis
      ctx.fillStyle = '#475569';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 1.5;
      ctx.fillRect(-13, -18, 26, 28);
      ctx.strokeRect(-13, -18, 26, 28);
      // Visor slit
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(0, -14, 11, 5);
      // Arm cannon
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(6, -4, 16, 7);
    } else if (e.type === 'drone') {
      const rotor = Math.sin(time * 40) * 14;
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-rotor, -13);
      ctx.lineTo(rotor, -13);
      ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#38bdf8';
      ctx.stroke();
      ctx.fillStyle = '#fb923c';
      ctx.beginPath();
      ctx.arc(5, 0, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === 'mag_guardian' || e.type === 'boss_mag_sentinel' || e.type === 'boss_ore_guardian' || e.type === 'boss_cobalt_core') {
      const r = e.w * 0.34;
      // Orbiting magnetized ore shards
      const shardCount = e.isBoss ? (e.phase >= 2 ? 6 : 4) : 3;
      for (let i = 0; i < shardCount; i++) {
        const a = e.animTime * 2.4 + (i * Math.PI * 2) / shardCount;
        const ox = Math.cos(a) * (r + 16);
        const oy = Math.sin(a) * (r + 12);
        ctx.fillStyle = e.type === 'boss_cobalt_core' ? '#22d3ee' : '#a855f7';
        ctx.beginPath();
        ctx.moveTo(ox, oy - 8);
        ctx.lineTo(ox + 7, oy);
        ctx.lineTo(ox, oy + 8);
        ctx.lineTo(ox - 7, oy);
        ctx.closePath();
        ctx.fill();
      }
      // Core body
      ctx.fillStyle = '#1e1b4b';
      ctx.strokeStyle = e.type === 'boss_cobalt_core' ? '#22d3ee' : '#c084fc';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      // Glowing eye/reactor
      ctx.fillStyle = e.phase >= 2 ? '#ef4444' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(4, 0, r * 0.42, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.type === 'heavy_machine') {
      // Treads
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-26, 18, 52, 14);
      // Heavy body
      ctx.fillStyle = '#3f3f46';
      ctx.strokeStyle = '#f59e0b';
      ctx.lineWidth = 2;
      ctx.fillRect(-24, -24, 48, 44);
      ctx.strokeRect(-24, -24, 48, 44);
      // Twin cannons
      ctx.fillStyle = '#18181b';
      ctx.fillRect(10, -14, 24, 10);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-4, -16, 12, 8);
    } else {
      // Elite defender / Elite Warden boss
      const s = e.isBoss ? 1.5 : 1;
      ctx.scale(s, s);
      ctx.fillStyle = '#172554';
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      ctx.fillRect(-13, -24, 26, 34);
      ctx.strokeRect(-13, -24, 26, 34);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(-8, -32, 17, 12);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(1, -28, 9, 4);
      ctx.fillStyle = '#334155';
      ctx.fillRect(-10, 10, 8, 20);
      ctx.fillRect(2, 10, 8, 20);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(8, -10, 18, 7);
    }

    ctx.restore();

    // Stun arc indicator
    if (e.stunTimer > 0 && e.state !== 'dead') {
      ctx.save();
      ctx.strokeStyle = '#67e8f9';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(e.x, e.y + 6);
      ctx.lineTo(e.x + e.w * 0.5, e.y - 4);
      ctx.lineTo(e.x + e.w, e.y + 8);
      ctx.stroke();
      ctx.restore();
    }

    // Non-boss floating HP bar
    if (!e.isBoss && e.state !== 'dead' && e.hp < e.maxHp) {
      const bw = e.w + 8;
      const bx = e.x - 4;
      const by = e.y - 10;
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(bx, by, bw, 5);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(bx, by, bw * Math.max(0, e.hp / e.maxHp), 5);
    }
  }

  return {
    ARCHETYPES,
    createEnemy,
    updateEnemy,
    drawEnemy
  };
})();
