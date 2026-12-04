window.G0656 = window.G0656 || {};

G0656.Game = (function () {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  let viewW = 1280;
  let viewH = 720;
  let dpr = 1;

  let mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'victory' | 'gameover'
  let currentLevelId = 1;
  let level = null;
  let worldW = 2000;
  let worldH = 800;

  let time = 0;
  let camX = 0;
  let camY = 0;
  let shakeTime = 0;
  let shakeMag = 0;

  let player = null;
  let platforms = [];
  let movingPlatforms = [];
  let enemies = [];
  let projectiles = [];
  let enemyProjectiles = [];
  let particles = [];
  let floatingTexts = [];
  let waterDrops = [];
  let ghostTrail = [];

  let hypsometers = [];
  let boilers = [];
  let chutes = [];
  let tremorNodes = [];
  let pickups = [];

  // Survival Telemetry
  let equipCondition = 100;
  let boilerTemp = 100;
  let pressureKpa = 101;
  let lastElevation = null;
  let chuteA = 50;
  let chuteB = 50;
  let cells = 3;
  let missionShards = 0;
  let score = 0;
  let cellsUsed = 0;
  let accuracySamples = [];
  let stabilitySamples = [];

  let tremorTimer = 0;
  let tremorWarnTimer = 0;
  let tremorActiveTimer = 0;
  let nearPrompt = '';
  let nearTarget = null;
  let victorySequenceTimer = 0;

  // Input state
  const keys = {};
  const mouse = { x: 640, y: 360, down: false, worldX: 640, worldY: 360 };
  const touch = {
    moveX: 0,
    moveY: 0,
    aimX: 1,
    aimY: 0,
    aimActive: false,
    shoot: false,
    jump: false
  };

  let rafId = null;
  let lastFrameTime = performance.now();

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    viewW = window.innerWidth;
    viewH = window.innerHeight;
    canvas.width = Math.floor(viewW * dpr);
    canvas.height = Math.floor(viewH * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function updateTouchVisibility() {
    const touchMode = G0656.Save.get().settings.touchMode;
    const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
    const show = mode === 'playing' && (touchMode === 'on' || (touchMode === 'auto' && isTouchDevice));
    document.getElementById('touch-controls').classList.toggle('hidden', !show);
  }

  function getSkin() {
    const save = G0656.Save.get();
    return G0656.SKINS.find(s => s.id === save.equippedSkin) || G0656.SKINS[0];
  }

  function startLevel(lvlId) {
    Object.keys(keys).forEach(k => { keys[k] = false; });
    mouse.down = false;
    touch.shoot = false;
    touch.jump = false;
    currentLevelId = lvlId;
    level = G0656.LEVELS.find(l => l.id === lvlId) || G0656.LEVELS[0];
    worldW = level.worldW;
    worldH = level.worldH;

    const save = G0656.Save.get();
    const skin = getSkin();
    const maxHp = G0656.CONFIG.MAX_HP_BASE + skin.bonusHp;

    const ammoMap = {};
    G0656.WEAPONS.forEach(w => {
      ammoMap[w.id] = G0656.WeaponSystem.getScaledStats(w.id).magSize;
    });

    const startWeapon = save.unlockedWeapons.includes(save.equippedWeapon)
      ? save.equippedWeapon
      : 'energy_blaster';

    player = {
      x: level.spawn.x,
      y: level.spawn.y,
      w: G0656.CONFIG.PLAYER_W,
      h: G0656.CONFIG.PLAYER_H,
      vx: 0,
      vy: 0,
      hp: maxHp,
      maxHp,
      facing: 1,
      aimAngle: 0,
      onGround: false,
      onLadder: false,
      dropThroughTimer: 0,
      state: 'idle',
      animTime: 0,
      stateTimer: 0,
      landTimer: 0,
      hurtTimer: 0,
      invulnTimer: 0,
      dodgeTimer: 0,
      dodgeCd: 0,
      operateTimer: 0,
      footstepTimer: 0,
      weaponId: startWeapon,
      ammo: ammoMap,
      fireTimer: 0,
      reloadTimer: 0,
      reloadDuration: 1.0,
      recoil: 0,
      switchTimer: 0
    };

    platforms = level.platforms.map(p => ({ ...p }));
    movingPlatforms = level.movingPlatforms.map(mp => ({
      ...mp,
      origX: mp.x,
      origY: mp.y,
      dx: 0,
      dy: 0,
      t: 0
    }));

    hypsometers = level.hypsometers.map(h => ({ ...h, calibrated: false, progress: 0 }));
    boilers = level.boilers.map(b => ({ ...b }));
    chutes = level.chutes.map(c => ({ ...c, jammed: false, jamTimer: 0 }));
    tremorNodes = level.tremorNodes.map(n => ({ ...n, stabilizedTimer: 0 }));
    pickups = level.pickups.map(p => ({ ...p, collected: false }));

    enemies = level.enemies.map(e =>
      G0656.EnemySystem.createEnemy(e.type, e.x, e.y, e.diff, e.patrol)
    );

    projectiles = [];
    enemyProjectiles = [];
    particles = [];
    floatingTexts = [];
    ghostTrail = [];

    waterDrops = [];
    for (let i = 0; i < 24; i++) {
      waterDrops.push({
        x: Math.random() * worldW,
        y: Math.random() * (worldH - 120),
        speed: 240 + Math.random() * 140
      });
    }

    equipCondition = 100;
    pressureKpa = level.basePressure;
    boilerTemp = getOptimalTemp();
    lastElevation = null;
    chuteA = 50;
    chuteB = 50;
    cells = level.startCells;
    missionShards = 0;
    score = 0;
    cellsUsed = 0;
    accuracySamples = [];
    stabilitySamples = [];
    tremorTimer = level.tremorInterval || 0;
    tremorWarnTimer = 0;
    tremorActiveTimer = 0;
    victorySequenceTimer = 0;

    camX = G0656.UTILS.clamp(player.x - viewW * 0.35, 0, Math.max(0, worldW - viewW));
    camY = G0656.UTILS.clamp(player.y - viewH * 0.6, 0, Math.max(0, worldH - viewH));

    mode = 'playing';
    G0656.UI.hideOverlay();
    document.getElementById('hud').classList.remove('hidden');
    updateTouchVisibility();
    G0656.Audio.setMusicMode('level');
  }

  function getOptimalTemp() {
    return 100 + (pressureKpa - 101) * 0.28;
  }

  function addShake(amount) {
    const setting = G0656.Save.get().settings.screenShake;
    if (setting === 'off') return;
    const mult = setting === 'reduced' ? 0.45 : 1.0;
    shakeMag = Math.max(shakeMag, amount * mult);
    shakeTime = Math.max(shakeTime, 0.28);
  }

  function spawnParticles(x, y, color, count = 12, speed = 180) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.7) * speed;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 30,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6,
        size: 2 + Math.random() * 3.5,
        color
      });
    }
  }

  function addFloatText(x, y, text, color = '#22d3ee') {
    floatingTexts.push({ x, y, text, color, life: 1.05 });
  }

  function triggerBossIntro(boss) {
    G0656.Audio.setMusicMode('boss');
    G0656.Audio.playBossRoar();
    addShake(10);
    G0656.UI.showBossBanner(boss.name, boss.sub);
  }

  function switchWeapon(wid) {
    if (!player || mode !== 'playing') return;
    const save = G0656.Save.get();
    if (!save.unlockedWeapons.includes(wid) || player.weaponId === wid) return;
    player.weaponId = wid;
    player.reloadTimer = 0;
    player.switchTimer = 0.22;
    save.equippedWeapon = wid;
    G0656.Save.save();
    G0656.Audio.playSwitch();
  }

  function cycleWeapon(dir = 1) {
    const save = G0656.Save.get();
    const list = save.unlockedWeapons;
    if (list.length <= 1) return;
    const idx = list.indexOf(player.weaponId);
    const next = list[(idx + dir + list.length) % list.length];
    switchWeapon(next);
  }

  function startReload() {
    if (!player || mode !== 'playing') return;
    const stats = G0656.WeaponSystem.getScaledStats(player.weaponId);
    if (player.reloadTimer > 0 || player.ammo[player.weaponId] >= stats.magSize) return;
    player.reloadDuration = stats.reloadTime;
    player.reloadTimer = stats.reloadTime;
    G0656.Audio.playReload();
  }

  function useCoolantCell() {
    if (!player || mode !== 'playing') return;
    if (cells <= 0) {
      addFloatText(player.x + 17, player.y - 10, 'NO CELLS LEFT', '#ef4444');
      return;
    }
    if (equipCondition >= 99 && player.hp >= player.maxHp && Math.abs(boilerTemp - getOptimalTemp()) < 3) {
      addFloatText(player.x + 17, player.y - 10, 'SYSTEMS ALREADY OPTIMAL', '#94a3b8');
      return;
    }
    cells--;
    cellsUsed++;
    equipCondition = Math.min(100, equipCondition + 28);
    player.hp = Math.min(player.maxHp, player.hp + 20);
    boilerTemp = G0656.UTILS.lerp(boilerTemp, getOptimalTemp(), 0.75);
    G0656.Audio.playSteam();
    G0656.Audio.playPickup();
    spawnParticles(player.x + 17, player.y + 30, '#38bdf8', 16, 160);
    addFloatText(player.x + 17, player.y - 14, '+EQUIP / +HP / COOLANT', '#34d399');
  }

  function tryDodge() {
    if (!player || mode !== 'playing' || player.dodgeTimer > 0 || player.dodgeCd > 0 || player.state === 'defeat') return;
    player.dodgeTimer = G0656.CONFIG.DODGE_DURATION;
    player.dodgeCd = G0656.CONFIG.DODGE_COOLDOWN;
    player.invulnTimer = G0656.CONFIG.DODGE_DURATION + 0.08;
    const moveDir = (keys['KeyD'] || keys['ArrowRight'] ? 1 : 0) - (keys['KeyA'] || keys['ArrowLeft'] ? 1 : 0) || (Math.abs(touch.moveX) > 0.2 ? Math.sign(touch.moveX) : player.facing);
    player.vx = moveDir * G0656.CONFIG.DODGE_VEL;
    player.vy = Math.min(player.vy, 0);
    G0656.Audio.playDodge();
  }

  function damagePlayer(amount, knockX = 0) {
    if (!player || player.invulnTimer > 0 || player.state === 'defeat' || mode !== 'playing') return;
    player.hp = Math.max(0, player.hp - amount);
    player.invulnTimer = 0.75;
    player.hurtTimer = 0.26;
    player.vx = knockX;
    player.vy = -210;
    G0656.Audio.playPlayerHurt();
    addShake(7);

    const fx = document.getElementById('fx-overlay');
    fx.classList.add('damage-flash');
    setTimeout(() => fx.classList.remove('damage-flash'), 180);

    if (player.hp <= 0) {
      triggerGameOver('Suit integrity depleted in the cobalt shaft.');
    }
  }

  function triggerGameOver(reason) {
    player.state = 'defeat';
    player.stateTimer = 0;
    mode = 'gameover';
    G0656.Audio.setMusicMode('none');
    G0656.Audio.playDefeat();
    setTimeout(() => {
      if (mode === 'gameover') G0656.UI.showGameOver(reason);
    }, 850);
  }

  function spawnEnemyProjectile(x, y, vx, vy, damage, color, radius = 6) {
    enemyProjectiles.push({ x, y, vx, vy, damage, color, radius, life: 3.2 });
  }

  function fireWeapon() {
    if (!player || player.reloadTimer > 0 || player.fireTimer > 0 || player.switchTimer > 0 || player.dodgeTimer > 0) return;
    const stats = G0656.WeaponSystem.getScaledStats(player.weaponId);
    if (player.ammo[player.weaponId] <= 0) {
      startReload();
      return;
    }

    player.ammo[player.weaponId]--;
    player.fireTimer = stats.fireRate;
    player.recoil = 1.0;
    G0656.Audio.playWeapon(player.weaponId);

    const sx = player.x + player.w / 2 + Math.cos(player.aimAngle) * 26;
    const sy = player.y + 24 + Math.sin(player.aimAngle) * 26;
    const ang = player.aimAngle + (Math.random() - 0.5) * stats.spread;

    projectiles.push({
      x: sx,
      y: sy,
      vx: Math.cos(ang) * stats.projSpeed,
      vy: Math.sin(ang) * stats.projSpeed,
      weaponId: player.weaponId,
      damage: stats.damage,
      radius: stats.projRadius,
      color: stats.color,
      glow: stats.glow,
      splashRadius: stats.splashRadius || 0,
      stunDuration: stats.stunDuration || 0,
      chainCount: stats.chainCount || 0,
      knockback: stats.knockback || 0,
      pierce: stats.pierce || 1,
      hitIds: new Set(),
      life: 1.8
    });

    if (player.weaponId === 'plasma_launcher' || player.weaponId === 'cobalt_cannon') {
      addShake(3.5);
    }

    if (player.ammo[player.weaponId] <= 0) {
      startReload();
    }
  }

  function getObjectives() {
    if (!level) return [];
    const hypsoDone = hypsometers.filter(h => h.calibrated).length;
    const activeEnemies = enemies.filter(e => e.state !== 'dead').length;
    const objs = [
      {
        label: `Calibrate Hypsometers (${hypsoDone}/${hypsometers.length})`,
        done: hypsoDone >= hypsometers.length
      },
      {
        label: `Eliminate Hostiles (${enemies.length - activeEnemies}/${enemies.length})`,
        done: activeEnemies === 0
      }
    ];
    if (level.hasChutes) {
      const balOk = Math.abs(chuteA - chuteB) <= 26 && chutes.every(c => !c.jammed);
      objs.push({
        label: 'Keep Chutes A & B Balanced',
        done: balOk
      });
    }
    return objs;
  }

  function areExitObjectivesComplete() {
    const hypsoDone = hypsometers.every(h => h.calibrated);
    const enemiesDone = enemies.every(e => e.state === 'dead');
    const chutesOk = !level.hasChutes || (Math.abs(chuteA - chuteB) <= 32 && chutes.every(c => !c.jammed));
    return hypsoDone && enemiesDone && chutesOk;
  }

  function handleInteract(dt, isPressedOnce) {
    if (!player) return;
    const px = player.x + player.w / 2;
    const py = player.y + player.h;

    nearPrompt = '';
    nearTarget = null;

    // 1. Check Hypsometers
    for (const h of hypsometers) {
      if (!h.calibrated && Math.hypot(px - h.x, py - h.y) < 68) {
        nearPrompt = `HOLD [E] CALIBRATE HYPSOMETER (${h.elevation}m)`;
        nearTarget = { kind: 'hypso', obj: h };
        if (keys['KeyE'] || touchInteractHeld) {
          player.operateTimer = 0.15;
          h.progress += dt / 1.3;
          if (Math.random() < 0.35) spawnParticles(h.x, h.y - 40, '#22d3ee', 2, 70);
          if (h.progress >= 1) {
            h.progress = 1;
            h.calibrated = true;
            lastElevation = h.elevation;
            const tempErr = Math.abs(boilerTemp - getOptimalTemp());
            const acc = Math.round(G0656.UTILS.clamp(100 - tempErr * 2.2 - (100 - equipCondition) * 0.25, 45, 100));
            accuracySamples.push(acc);
            score += 250 + acc * 2;
            missionShards += 10;
            G0656.Audio.playInteract();
            spawnParticles(h.x, h.y - 50, '#34d399', 22, 190);
            addFloatText(h.x, h.y - 95, `ELEVATION ${h.elevation}m LOCKED (${acc}%)`, '#34d399');
          }
        }
        return;
      }
    }

    // 2. Check Boilers
    for (const b of boilers) {
      if (Math.hypot(px - b.x, py - b.y) < 68) {
        nearPrompt = 'PRESS [E] REGULATE BOILING TUBE';
        nearTarget = { kind: 'boiler', obj: b };
        if (isPressedOnce) {
          player.operateTimer = 0.3;
          boilerTemp = G0656.UTILS.lerp(boilerTemp, getOptimalTemp(), 0.8);
          G0656.Audio.playSteam();
          spawnParticles(b.x, b.y - 80, '#e2e8f0', 16, 120);
          addFloatText(b.x, b.y - 92, 'BOILER CALIBRATED', '#38bdf8');
        }
        return;
      }
    }

    // 3. Check Chutes
    for (const c of chutes) {
      if (Math.hypot(px - c.x, py - c.y) < 70) {
        nearPrompt = c.jammed ? `PRESS [E] UNJAM & BALANCE CHUTE ${c.label}` : `PRESS [E] BALANCE CHUTE ${c.label}`;
        nearTarget = { kind: 'chute', obj: c };
        if (isPressedOnce) {
          player.operateTimer = 0.3;
          c.jammed = false;
          chuteA = G0656.UTILS.lerp(chuteA, 50, 0.72);
          chuteB = 100 - chuteA;
          G0656.Audio.playInteract();
          spawnParticles(c.x, c.y - 55, '#3b82f6', 14, 140);
          addFloatText(c.x, c.y - 105, 'CHUTES BALANCED 50/50', '#60a5fa');
        }
        return;
      }
    }

    // 4. Check Tremor Nodes
    for (const n of tremorNodes) {
      if (n.stabilizedTimer <= 0 && Math.hypot(px - n.x, py - n.y) < 68) {
        nearPrompt = 'PRESS [E] DAMPEN MAGNETIC NODE';
        nearTarget = { kind: 'node', obj: n };
        if (isPressedOnce) {
          player.operateTimer = 0.3;
          n.stabilizedTimer = 18;
          tremorWarnTimer = Math.max(0, tremorWarnTimer - 2);
          missionShards += 5;
          G0656.Audio.playInteract();
          spawnParticles(n.x, n.y - 60, '#c084fc', 18, 160);
          addFloatText(n.x, n.y - 85, 'MAG-NODE DAMPENED (+5 ◆)', '#c084fc');
        }
        return;
      }
    }
  }

  let prevKeyE = false;
  let touchInteractHeld = false;
  let touchInteractQueued = false;

  function update(dt) {
    time += dt;

    if (mode === 'menu' || mode === 'paused') return;

    if (mode === 'victory') {
      victorySequenceTimer += dt;
      player.animTime += dt;
      return;
    }

    if (mode === 'gameover') {
      player.stateTimer += dt;
      return;
    }

    // Screen shake decay
    if (shakeTime > 0) {
      shakeTime = Math.max(0, shakeTime - dt);
      if (shakeTime === 0) shakeMag = 0;
    }

    // Update moving platforms
    for (const mp of movingPlatforms) {
      mp.t += dt * mp.speed;
      const oldX = mp.x;
      const oldY = mp.y;
      if (mp.axis === 'x') mp.x = mp.origX + Math.sin(mp.t) * mp.range;
      else mp.y = mp.origY + Math.sin(mp.t) * mp.range;
      mp.dx = mp.x - oldX;
      mp.dy = mp.y - oldY;
    }

    const allPlats = [...platforms, ...movingPlatforms];

    // Survival systems update
    if (level.pressureDrift > 0) {
      pressureKpa = level.basePressure + Math.sin(time * 0.45) * level.pressureDrift;
    }
    const optTemp = getOptimalTemp();
    const driftDir = Math.sin(time * 0.32 + level.id) >= 0 ? 1 : -1;
    boilerTemp = G0656.UTILS.clamp(boilerTemp + driftDir * level.boilerDrift * dt, 62, 138);

    const tempErr = Math.abs(boilerTemp - optTemp);
    if (tempErr > 16) {
      equipCondition = Math.max(0, equipCondition - dt * 1.4);
    }

    if (level.hasChutes) {
      const jamFactor = chutes.some(c => c.jammed) ? 1.8 : 1.0;
      const skewDir = Math.sin(time * 0.25) >= 0 ? 1 : -1;
      chuteA = G0656.UTILS.clamp(chuteA + skewDir * level.chuteDrift * jamFactor * dt, 8, 92);
      chuteB = 100 - chuteA;
      stabilitySamples.push(100 - Math.abs(chuteA - 50) * 1.8);
      if (Math.abs(chuteA - chuteB) > 48) {
        equipCondition = Math.max(0, equipCondition - dt * 0.9);
      }
      // Random periodic jam on higher levels
      for (const c of chutes) {
        c.jamTimer += dt;
        if (!c.jammed && c.jamTimer > 22 && Math.random() < 0.008) {
          c.jammed = true;
          c.jamTimer = 0;
          addFloatText(c.x, c.y - 110, `CHUTE ${c.label} JAMMED!`, '#ef4444');
        }
      }
    } else {
      stabilitySamples.push(Math.max(40, 100 - tempErr * 2));
    }

    // Tremor nodes cooldown
    for (const n of tremorNodes) {
      if (n.stabilizedTimer > 0) n.stabilizedTimer = Math.max(0, n.stabilizedTimer - dt);
    }

    // Magnetic Ore Tremors
    if (level.tremorInterval > 0) {
      if (tremorWarnTimer > 0) {
        tremorWarnTimer -= dt;
        if (tremorWarnTimer <= 0) {
          // Tremor hits!
          const dampedCount = tremorNodes.filter(n => n.stabilizedTimer > 0).length;
          const severity = Math.max(0.25, 1 - dampedCount * 0.35);
          tremorActiveTimer = 1.4;
          G0656.Audio.playTremorQuake();
          addShake(11 * severity);
          boilerTemp = G0656.UTILS.clamp(boilerTemp + (Math.random() > 0.5 ? 12 : -12) * severity, 62, 138);
          equipCondition = Math.max(0, equipCondition - 7 * severity);
          if (level.hasChutes && Math.random() < 0.55 * severity) {
            const targetC = chutes[Math.floor(Math.random() * chutes.length)];
            if (targetC) targetC.jammed = true;
          }
          tremorTimer = level.tremorInterval;
        }
      } else {
        tremorTimer -= dt;
        if (tremorTimer <= 0) {
          tremorWarnTimer = 4.2;
          G0656.Audio.playTremorWarning();
        }
      }
    }

    const fxOverlay = document.getElementById('fx-overlay');
    if (tremorActiveTimer > 0) {
      tremorActiveTimer -= dt;
      fxOverlay.classList.add('tremor-tint');
    } else {
      fxOverlay.classList.remove('tremor-tint');
    }

    if (equipCondition <= 0) {
      triggerGameOver('Critical equipment condition failure! Use Coolant Cells [H] or Boilers.');
      return;
    }

    // Player timers
    player.animTime += dt;
    if (player.invulnTimer > 0) player.invulnTimer = Math.max(0, player.invulnTimer - dt);
    if (player.hurtTimer > 0) player.hurtTimer = Math.max(0, player.hurtTimer - dt);
    if (player.landTimer > 0) player.landTimer = Math.max(0, player.landTimer - dt);
    if (player.dodgeCd > 0) player.dodgeCd = Math.max(0, player.dodgeCd - dt);
    if (player.operateTimer > 0) player.operateTimer = Math.max(0, player.operateTimer - dt);
    if (player.fireTimer > 0) player.fireTimer = Math.max(0, player.fireTimer - dt);
    if (player.recoil > 0) player.recoil = Math.max(0, player.recoil - dt * 5.5);
    if (player.switchTimer > 0) player.switchTimer = Math.max(0, player.switchTimer - dt);
    if (player.dropThroughTimer > 0) player.dropThroughTimer = Math.max(0, player.dropThroughTimer - dt);

    if (player.reloadTimer > 0) {
      player.reloadTimer -= dt;
      if (player.reloadTimer <= 0) {
        player.reloadTimer = 0;
        const stats = G0656.WeaponSystem.getScaledStats(player.weaponId);
        player.ammo[player.weaponId] = stats.magSize;
      }
    }

    // Movement input
    const moveLeft = keys['KeyA'] || keys['ArrowLeft'] || touch.moveX < -0.25;
    const moveRight = keys['KeyD'] || keys['ArrowRight'] || touch.moveX > 0.25;
    const moveUp = keys['KeyW'] || keys['ArrowUp'] || touch.moveY < -0.45;
    const moveDown = keys['KeyS'] || keys['ArrowDown'] || touch.moveY > 0.45;
    const jumpHeld = keys['Space'] || touch.jump;

    const skin = getSkin();
    const moveSpeed = G0656.CONFIG.MOVE_SPEED * skin.speedMult;

    // Ladder detection
    const pCenterX = player.x + player.w / 2;
    const pBottom = player.y + player.h;
    const nearLadder = level.ladders.find(l =>
      Math.abs(pCenterX - l.x) < 22 && pBottom >= l.y && player.y <= l.y + l.h
    );

    if (nearLadder && (moveUp || moveDown)) {
      player.onLadder = true;
    } else if (!nearLadder) {
      player.onLadder = false;
    }

    if (player.dodgeTimer > 0) {
      player.dodgeTimer -= dt;
      ghostTrail.push({ x: player.x, y: player.y, facing: player.facing, life: 0.2 });
    } else if (player.onLadder) {
      player.vx = (moveRight ? 1 : moveLeft ? -1 : 0) * moveSpeed * 0.65;
      player.vy = (moveDown ? 1 : moveUp ? -1 : 0) * G0656.CONFIG.CLIMB_SPEED;
      if (keys['Space']) {
        player.onLadder = false;
        player.vy = G0656.CONFIG.JUMP_VEL;
        G0656.Audio.playJump();
      }
    } else {
      const dir = (moveRight ? 1 : 0) - (moveLeft ? 1 : 0);
      if (player.hurtTimer <= 0) {
        player.vx = dir * moveSpeed;
      }
      if (moveDown && keys['Space'] && player.onGround) {
        player.dropThroughTimer = 0.22;
        player.onGround = false;
      } else if (jumpHeld && player.onGround && !moveDown) {
        player.vy = G0656.CONFIG.JUMP_VEL;
        player.onGround = false;
        G0656.Audio.playJump();
        spawnParticles(pCenterX, pBottom, '#94a3b8', 6, 80);
      }
      player.vy += G0656.CONFIG.GRAVITY * dt;
    }

    // Move & collide X
    player.x += player.vx * dt;
    for (const p of allPlats) {
      if (p.oneWay) continue;
      if (G0656.UTILS.rectsOverlap(player, p)) {
        if (player.vx > 0) player.x = p.x - player.w;
        else if (player.vx < 0) player.x = p.x + p.w;
      }
    }
    player.x = G0656.UTILS.clamp(player.x, 30, worldW - player.w - 30);

    // Move & collide Y
    const wasOnGround = player.onGround;
    const prevVy = player.vy;
    player.y += player.vy * dt;
    player.onGround = false;

    for (const p of allPlats) {
      if (p.oneWay) {
        if (player.dropThroughTimer > 0 || player.vy < 0) continue;
        const prevBottom = player.y + player.h - player.vy * dt;
        if (prevBottom > p.y + 8) continue;
      }
      if (G0656.UTILS.rectsOverlap(player, p)) {
        if (player.vy >= 0) {
          player.y = p.y - player.h;
          player.vy = 0;
          player.onGround = true;
          if (p.dx) player.x += p.dx;
        } else if (player.vy < 0 && !p.oneWay) {
          player.y = p.y + p.h;
          player.vy = 0;
        }
      }
    }

    if (!wasOnGround && player.onGround && prevVy > 220) {
      player.landTimer = 0.14;
      G0656.Audio.playLand();
      spawnParticles(player.x + player.w / 2, player.y + player.h, '#94a3b8', 7, 90);
    }

    // Aim angle
    if (touch.aimActive) {
      player.aimAngle = Math.atan2(touch.aimY, touch.aimX);
    } else if (touch.shoot && !mouse.down) {
      // Smart auto-aim toward closest living enemy on mobile Fire button tap
      let best = null;
      let bestD = 700;
      for (const e of enemies) {
        if (e.state === 'dead') continue;
        const d = Math.hypot((e.x + e.w / 2) - (player.x + 17), (e.y + e.h / 2) - (player.y + 24));
        if (d < bestD) { bestD = d; best = e; }
      }
      if (best) {
        player.aimAngle = Math.atan2((best.y + best.h / 2) - (player.y + 24), (best.x + best.w / 2) - (player.x + 17));
      } else {
        player.aimAngle = player.facing > 0 ? 0 : Math.PI;
      }
    } else {
      mouse.worldX = mouse.x + camX;
      mouse.worldY = mouse.y + camY;
      player.aimAngle = Math.atan2(mouse.worldY - (player.y + 24), mouse.worldX - (player.x + player.w / 2));
    }

    if (player.dodgeTimer <= 0) {
      player.facing = Math.cos(player.aimAngle) >= 0 ? 1 : -1;
    }

    // Firing
    if (mouse.down || touch.shoot) {
      fireWeapon();
    }

    // Interact check
    const ePressedOnce = (keys['KeyE'] && !prevKeyE) || touchInteractQueued;
    prevKeyE = !!keys['KeyE'];
    touchInteractQueued = false;
    handleInteract(dt, ePressedOnce);

    // Determine character animation state
    if (player.hurtTimer > 0) player.state = 'hurt';
    else if (player.dodgeTimer > 0) player.state = 'dodge';
    else if (player.operateTimer > 0) player.state = 'operate';
    else if (player.onLadder) player.state = 'climb';
    else if (!player.onGround) player.state = 'jump';
    else if (player.landTimer > 0) player.state = 'land';
    else if (player.reloadTimer > 0) player.state = 'reload';
    else if (player.switchTimer > 0) player.state = 'switch';
    else if (Math.abs(player.vx) > 200) player.state = 'run';
    else if (Math.abs(player.vx) > 20) player.state = 'walk';
    else if (player.recoil > 0.2) player.state = 'shoot';
    else if (mouse.down || touch.aimActive) player.state = 'aim';
    else player.state = 'idle';

    // Footstep SFX
    if (player.onGround && (player.state === 'walk' || player.state === 'run')) {
      player.footstepTimer -= dt;
      if (player.footstepTimer <= 0) {
        player.footstepTimer = player.state === 'run' ? 0.26 : 0.36;
        G0656.Audio.playFootstep();
      }
    }

    // Update Enemies
    enemies = enemies.filter(e => G0656.EnemySystem.updateEnemy(e, dt, api));

    // Update Projectiles
    updateProjectiles(dt);
    updateEnemyProjectiles(dt);

    // Pickups
    for (const pk of pickups) {
      if (pk.collected) continue;
      if (Math.hypot((player.x + 17) - pk.x, (player.y + 31) - pk.y) < 34) {
        pk.collected = true;
        G0656.Audio.playPickup();
        if (pk.kind === 'shard') {
          missionShards += 12;
          score += 60;
          addFloatText(pk.x, pk.y - 12, '+12 SHARDS', '#22d3ee');
        } else if (pk.kind === 'cell') {
          cells++;
          addFloatText(pk.x, pk.y - 12, '+1 COOLANT CELL', '#38bdf8');
        } else if (pk.kind === 'med') {
          player.hp = Math.min(player.maxHp, player.hp + 30);
          addFloatText(pk.x, pk.y - 12, '+30 SUIT HP', '#34d399');
        }
        spawnParticles(pk.x, pk.y, '#22d3ee', 10, 120);
      }
    }

    // Particles, ghosts, floating texts, water drips
    particles = particles.filter(pt => {
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += 260 * dt;
      pt.life -= dt;
      return pt.life > 0;
    });
    ghostTrail = ghostTrail.filter(g => {
      g.life -= dt;
      return g.life > 0;
    });
    floatingTexts = floatingTexts.filter(ft => {
      ft.y -= 28 * dt;
      ft.life -= dt;
      return ft.life > 0;
    });
    for (const wd of waterDrops) {
      wd.y += wd.speed * dt;
      if (wd.y > worldH - 50) {
        wd.y = 20;
        wd.x = Math.random() * worldW;
      }
    }

    // Smooth camera follow with look-ahead
    const targetCamX = G0656.UTILS.clamp(
      player.x + player.w / 2 + player.facing * 90 - viewW * 0.5,
      0,
      Math.max(0, worldW - viewW)
    );
    const targetCamY = G0656.UTILS.clamp(
      player.y + player.h / 2 - viewH * 0.55,
      0,
      Math.max(0, worldH - viewH)
    );
    camX = G0656.UTILS.lerp(camX, targetCamX, Math.min(1, dt * 6.5));
    camY = G0656.UTILS.lerp(camY, targetCamY, Math.min(1, dt * 6.5));

    // Check extraction portal completion
    if (areExitObjectivesComplete()) {
      const ex = level.extraction;
      if (Math.hypot((player.x + 17) - ex.x, (player.y + 31) - (ex.y - 40)) < 48) {
        completeLevel();
      }
    }

    G0656.UI.updateHUD(api);
  }

  function updateProjectiles(dt) {
    const nextProjs = [];
    for (const pr of projectiles) {
      pr.life -= dt;
      if (pr.life <= 0) continue;

      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;

      if (pr.weaponId === 'cobalt_cannon' && Math.random() < 0.7) {
        particles.push({ x: pr.x, y: pr.y, vx: 0, vy: 0, life: 0.18, maxLife: 0.18, size: 5, color: '#22d3ee' });
      }

      // Check solid wall hit
      let hitWall = false;
      for (const plat of platforms) {
        if (plat.oneWay) continue;
        if (pr.x > plat.x && pr.x < plat.x + plat.w && pr.y > plat.y && pr.y < plat.y + plat.h) {
          hitWall = true;
          break;
        }
      }

      // Magnetic Pulse interacts with Tremor Nodes & Chutes
      if (pr.weaponId === 'magnetic_pulse') {
        for (const n of tremorNodes) {
          if (n.stabilizedTimer <= 0 && Math.hypot(pr.x - n.x, pr.y - (n.y - 50)) < 42) {
            n.stabilizedTimer = 18;
            tremorWarnTimer = Math.max(0, tremorWarnTimer - 2);
            missionShards += 5;
            G0656.Audio.playInteract();
            spawnParticles(n.x, n.y - 55, '#c084fc', 16, 170);
            addFloatText(n.x, n.y - 80, 'MAG-NODE DAMPENED (+5 ◆)', '#c084fc');
            hitWall = true;
          }
        }
        for (const c of chutes) {
          if (c.jammed && Math.hypot(pr.x - c.x, pr.y - (c.y - 50)) < 45) {
            c.jammed = false;
            chuteA = G0656.UTILS.lerp(chuteA, 50, 0.55);
            chuteB = 100 - chuteA;
            G0656.Audio.playInteract();
            spawnParticles(c.x, c.y - 50, '#38bdf8', 14, 150);
            addFloatText(c.x, c.y - 105, `CHUTE ${c.label} UNJAMMED`, '#67e8f9');
            hitWall = true;
          }
        }
      }

      // Check enemy hit
      let consumed = hitWall;
      for (const e of enemies) {
        if (e.state === 'dead' || pr.hitIds.has(e.id)) continue;
        if (pr.x + pr.radius > e.x && pr.x - pr.radius < e.x + e.w &&
            pr.y + pr.radius > e.y && pr.y - pr.radius < e.y + e.h) {
          pr.hitIds.add(e.id);
          applyWeaponHit(pr, e);
          if (pr.hitIds.size >= pr.pierce) {
            consumed = true;
            break;
          }
        }
      }

      if (consumed) {
        if (pr.splashRadius > 0) {
          G0656.Audio.playExplosion(false);
          addShake(4.5);
          spawnParticles(pr.x, pr.y, '#fb923c', 22, 230);
          for (const e of enemies) {
            if (e.state === 'dead' || pr.hitIds.has(e.id)) continue;
            const d = Math.hypot((e.x + e.w / 2) - pr.x, (e.y + e.h / 2) - pr.y);
            if (d <= pr.splashRadius) {
              damageEnemy(e, Math.round(pr.damage * (1 - d / (pr.splashRadius * 1.4))));
            }
          }
        } else {
          spawnParticles(pr.x, pr.y, pr.color, 6, 110);
        }
      } else {
        nextProjs.push(pr);
      }
    }
    projectiles = nextProjs;
  }

  function applyWeaponHit(pr, e) {
    damageEnemy(e, pr.damage);

    if (pr.stunDuration > 0 && e.mechanical) {
      e.stunTimer = Math.max(e.stunTimer, pr.stunDuration);
      addFloatText(e.x + e.w / 2, e.y - 14, 'EMP STUNNED', '#67e8f9');
      // Chain lightning to nearby enemy
      if (pr.chainCount > 0) {
        for (const other of enemies) {
          if (other === e || other.state === 'dead') continue;
          const d = Math.hypot(other.x - e.x, other.y - e.y);
          if (d < 170) {
            damageEnemy(other, Math.round(pr.damage * 0.6));
            if (other.mechanical) other.stunTimer = Math.max(other.stunTimer, pr.stunDuration * 0.7);
            spawnParticles((e.x + other.x) / 2, (e.y + other.y) / 2, '#67e8f9', 8, 120);
            break;
          }
        }
      }
    }

    if (pr.knockback > 0 && !e.isBoss) {
      const dir = pr.vx >= 0 ? 1 : -1;
      e.vx += dir * pr.knockback * (e.magnetic ? 1.4 : 0.7);
    }
  }

  function damageEnemy(e, dmg) {
    if (e.state === 'dead') return;
    e.hp -= dmg;
    e.hitFlash = 0.1;
    G0656.Audio.playHit(e.mechanical);
    spawnParticles(e.x + e.w / 2, e.y + e.h / 2, e.mechanical ? '#f59e0b' : '#22d3ee', 6, 130);

    if (e.hp <= 0) {
      e.hp = 0;
      e.state = 'dead';
      e.deadTimer = 0;
      score += e.score;
      missionShards += e.shards;
      G0656.Audio.playExplosion(e.isBoss);
      if (e.isBoss) {
        addShake(14);
        G0656.Audio.setMusicMode('level');
      }
      spawnParticles(e.x + e.w / 2, e.y + e.h / 2, e.isBoss ? '#22d3ee' : '#f59e0b', e.isBoss ? 48 : 18, e.isBoss ? 320 : 180);
      addFloatText(e.x + e.w / 2, e.y - 10, `+${e.score}`, '#fbbf24');

      // Chance to drop med or coolant cell
      if (Math.random() < 0.45) {
        pickups.push({
          kind: Math.random() < 0.5 ? 'cell' : 'med',
          x: e.x + e.w / 2,
          y: e.y + e.h / 2,
          collected: false
        });
      }
    }
  }

  function updateEnemyProjectiles(dt) {
    const next = [];
    for (const ep of enemyProjectiles) {
      ep.life -= dt;
      if (ep.life <= 0) continue;
      ep.x += ep.vx * dt;
      ep.y += ep.vy * dt;

      let hitWall = false;
      for (const p of platforms) {
        if (p.oneWay) continue;
        if (ep.x > p.x && ep.x < p.x + p.w && ep.y > p.y && ep.y < p.y + p.h) {
          hitWall = true;
          break;
        }
      }
      if (hitWall) {
        spawnParticles(ep.x, ep.y, ep.color, 5, 90);
        continue;
      }

      if (ep.x + ep.radius > player.x && ep.x - ep.radius < player.x + player.w &&
          ep.y + ep.radius > player.y && ep.y - ep.radius < player.y + player.h) {
        damagePlayer(ep.damage, Math.sign(ep.vx) * 170);
        spawnParticles(ep.x, ep.y, ep.color, 8, 120);
        continue;
      }
      next.push(ep);
    }
    enemyProjectiles = next;
  }

  function completeLevel() {
    if (mode !== 'playing') return;
    mode = 'victory';
    player.state = 'victory';
    player.vx = 0;
    G0656.Audio.setMusicMode('none');
    G0656.Audio.playVictory();

    const accuracy = accuracySamples.length
      ? Math.round(accuracySamples.reduce((a, b) => a + b, 0) / accuracySamples.length)
      : 100;
    const stability = stabilitySamples.length
      ? Math.round(G0656.UTILS.clamp(stabilitySamples.reduce((a, b) => a + b, 0) / stabilitySamples.length, 0, 100))
      : 100;
    const survival = Math.round(((player.hp / player.maxHp) * 0.5 + (equipCondition / 100) * 0.5) * 100);

    const avgRating = (accuracy + stability + survival) / 3;
    const stars = avgRating >= 80 ? 3 : avgRating >= 58 ? 2 : 1;

    const save = G0656.Save.get();
    const totalShardsEarned = level.rewardShards + missionShards;
    save.shards += totalShardsEarned;
    save.levelStars[level.id] = Math.max(save.levelStars[level.id] || 0, stars);
    save.levelScores[level.id] = Math.max(save.levelScores[level.id] || 0, score);
    if (level.id >= save.unlockedLevel && level.id < 10) {
      save.unlockedLevel = level.id + 1;
    }

    const unlockMessages = [];
    if (level.unlockWeapon && G0656.Save.unlockWeapon(level.unlockWeapon)) {
      const wDef = G0656.WeaponSystem.getDef(level.unlockWeapon);
      unlockMessages.push(`NEW WEAPON UNLOCKED: ${wDef.name}`);
    }
    G0656.SKINS.forEach(sk => {
      if (sk.unlockLevel <= save.unlockedLevel && !save.unlockedSkins.includes(sk.id)) {
        unlockMessages.push(`NEW ARMOR SKIN AVAILABLE IN SHOP: ${sk.name}`);
      }
    });
    G0656.Save.save();

    setTimeout(() => {
      G0656.UI.showVictory({
        levelId: level.id,
        levelName: level.name,
        stars,
        accuracy,
        stability,
        survival,
        shardsEarned: totalShardsEarned,
        score,
        unlockMessages
      });
    }, 1050);
  }

  function render() {
    ctx.clearRect(0, 0, viewW, viewH);

    // Menu ambient animated mine backdrop
    if (!level || mode === 'menu') {
      const demoLevel = G0656.LEVELS[0];
      G0656.EnvRenderer.drawBackground(ctx, time * 24, 0, viewW, viewH, demoLevel, time);
      return;
    }

    G0656.EnvRenderer.drawBackground(ctx, camX, camY, viewW, viewH, level, time);

    ctx.save();
    const sx = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag * 2 : 0;
    const sy = shakeTime > 0 ? (Math.random() - 0.5) * shakeMag * 2 : 0;
    ctx.translate(-camX + sx, -camY + sy);

    const allDone = areExitObjectivesComplete();
    G0656.EnvRenderer.drawWorldGeometry(ctx, level, movingPlatforms, time, allDone);

    // Water drips
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.35)';
    ctx.lineWidth = 1.5;
    for (const wd of waterDrops) {
      ctx.beginPath();
      ctx.moveTo(wd.x, wd.y);
      ctx.lineTo(wd.x, wd.y + 8);
      ctx.stroke();
    }

    // Machinery
    const px = player.x + player.w / 2;
    const py = player.y + player.h;
    for (const h of hypsometers) {
      G0656.Machinery.drawHypsometer(ctx, h, time, Math.hypot(px - h.x, py - h.y) < 68);
    }
    for (const b of boilers) {
      G0656.Machinery.drawBoiler(ctx, b, boilerTemp, getOptimalTemp(), time);
    }
    for (const c of chutes) {
      const pct = c.side === 'A' ? chuteA : chuteB;
      G0656.Machinery.drawChute(ctx, c, pct, time);
    }
    for (const n of tremorNodes) {
      G0656.Machinery.drawTremorNode(ctx, n, time);
    }
    for (const pk of pickups) {
      if (!pk.collected) G0656.Machinery.drawPickup(ctx, pk, time);
    }

    // Dodge ghost trail
    const skin = getSkin();
    for (const g of ghostTrail) {
      ctx.save();
      ctx.globalAlpha = g.life * 1.8;
      ctx.fillStyle = skin.visorColor;
      ctx.fillRect(g.x + 6, g.y + 6, player.w - 12, player.h - 10);
      ctx.restore();
    }

    // Enemies
    for (const e of enemies) {
      G0656.EnemySystem.drawEnemy(ctx, e, time);
    }

    // Player
    G0656.CharRenderer.drawCharacter(ctx, player, skin, time);

    // Projectiles
    for (const pr of projectiles) {
      ctx.save();
      ctx.shadowColor = pr.glow;
      ctx.shadowBlur = 12;
      ctx.fillStyle = pr.color;
      if (pr.weaponId === 'magnetic_pulse') {
        ctx.strokeStyle = pr.glow;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pr.weaponId === 'cobalt_cannon') {
        ctx.translate(pr.x, pr.y);
        ctx.rotate(Math.atan2(pr.vy, pr.vx));
        ctx.fillRect(-16, -4, 32, 8);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(-12, -2, 24, 4);
      } else {
        ctx.beginPath();
        ctx.arc(pr.x, pr.y, pr.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const ep of enemyProjectiles) {
      ctx.save();
      ctx.shadowColor = ep.color;
      ctx.shadowBlur = 10;
      ctx.fillStyle = ep.color;
      ctx.beginPath();
      ctx.arc(ep.x, ep.y, ep.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Particles
    for (const pt of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
      ctx.restore();
    }

    // Floating combat/telemetry text
    for (const ft of floatingTexts) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, ft.life);
      ctx.font = 'bold 12px Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
      ctx.restore();
    }

    // Dynamic ambient radial lamp around player
    ctx.save();
    const grad = ctx.createRadialGradient(px, py - 34, 25, px, py - 34, 310);
    grad.addColorStop(0, 'rgba(34, 211, 238, 0.08)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(px - 320, py - 350, 640, 640);
    ctx.restore();

    ctx.restore();
  }

  function loop(now) {
    const dt = Math.min(0.033, (now - lastFrameTime) / 1000);
    lastFrameTime = now;
    update(dt);
    render();
    rafId = requestAnimationFrame(loop);
  }

  function bindInputs() {
    window.addEventListener('resize', resize);

    window.addEventListener('keydown', (e) => {
      keys[e.code] = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code) && mode === 'playing') {
        e.preventDefault();
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (mode === 'playing' || mode === 'paused') togglePause();
      }
      if (mode !== 'playing') return;

      if (e.code === 'Digit1') switchWeapon('energy_blaster');
      if (e.code === 'Digit2') switchWeapon('plasma_launcher');
      if (e.code === 'Digit3') switchWeapon('electric_shock');
      if (e.code === 'Digit4') switchWeapon('magnetic_pulse');
      if (e.code === 'Digit5') switchWeapon('cobalt_cannon');
      if (e.code === 'KeyQ') cycleWeapon(1);
      if (e.code === 'KeyR') startReload();
      if (e.code === 'KeyH') useCoolantCell();
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') tryDodge();
    });

    window.addEventListener('keyup', (e) => {
      keys[e.code] = false;
    });

    canvas.addEventListener('mousemove', (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
    });
    canvas.addEventListener('mousedown', (e) => {
      if (e.button === 0 && mode === 'playing') {
        G0656.Audio.unlock();
        mouse.down = true;
      }
    });
    window.addEventListener('mouseup', (e) => {
      if (e.button === 0) mouse.down = false;
    });
    canvas.addEventListener('wheel', (e) => {
      if (mode === 'playing') cycleWeapon(e.deltaY > 0 ? 1 : -1);
    }, { passive: true });

    // Mobile Touch Controls
    const joyBase = document.getElementById('touch-joystick-base');
    const joyKnob = document.getElementById('touch-joystick-knob');
    let joyTouchId = null;

    joyBase.addEventListener('touchstart', (e) => {
      e.preventDefault();
      G0656.Audio.unlock();
      const t = e.changedTouches[0];
      joyTouchId = t.identifier;
      updateJoy(t);
    }, { passive: false });
    joyBase.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) updateJoy(t);
      }
    }, { passive: false });
    const resetJoy = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === joyTouchId) {
          joyTouchId = null;
          touch.moveX = 0;
          touch.moveY = 0;
          joyKnob.style.transform = 'translate(0px, 0px)';
        }
      }
    };
    joyBase.addEventListener('touchend', resetJoy);
    joyBase.addEventListener('touchcancel', resetJoy);

    function updateJoy(t) {
      const r = joyBase.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dx = t.clientX - cx;
      const dy = t.clientY - cy;
      const maxR = r.width * 0.38;
      const d = Math.hypot(dx, dy);
      const clampedD = Math.min(d, maxR);
      const ang = Math.atan2(dy, dx);
      const nx = Math.cos(ang) * clampedD;
      const ny = Math.sin(ang) * clampedD;
      joyKnob.style.transform = `translate(${nx}px, ${ny}px)`;
      touch.moveX = nx / maxR;
      touch.moveY = ny / maxR;
    }

    const aimPad = document.getElementById('touch-aim-pad');
    let aimTouchId = null;
    aimPad.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const t = e.changedTouches[0];
      aimTouchId = t.identifier;
      touch.aimActive = true;
      touch.shoot = true;
      updateAimPad(t);
    }, { passive: false });
    aimPad.addEventListener('touchmove', (e) => {
      e.preventDefault();
      for (const t of e.changedTouches) {
        if (t.identifier === aimTouchId) updateAimPad(t);
      }
    }, { passive: false });
    const endAimPad = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === aimTouchId) {
          aimTouchId = null;
          touch.aimActive = false;
          touch.shoot = false;
        }
      }
    };
    aimPad.addEventListener('touchend', endAimPad);
    aimPad.addEventListener('touchcancel', endAimPad);
    function updateAimPad(t) {
      const r = aimPad.getBoundingClientRect();
      touch.aimX = t.clientX - (r.left + r.width / 2);
      touch.aimY = t.clientY - (r.top + r.height / 2);
    }

    const bindTouchBtn = (id, onDown, onUp) => {
      const el = document.getElementById(id);
      el.addEventListener('touchstart', (e) => { e.preventDefault(); G0656.Audio.unlock(); onDown(); }, { passive: false });
      if (onUp) {
        el.addEventListener('touchend', (e) => { e.preventDefault(); onUp(); }, { passive: false });
        el.addEventListener('touchcancel', onUp);
      }
    };
    bindTouchBtn('touch-btn-jump', () => { touch.jump = true; }, () => { touch.jump = false; });
    bindTouchBtn('touch-btn-shoot', () => { touch.shoot = true; }, () => { touch.shoot = false; });
    bindTouchBtn('touch-btn-dodge', () => tryDodge());
    bindTouchBtn('touch-btn-switch', () => cycleWeapon(1));
    bindTouchBtn('touch-btn-cell', () => useCoolantCell());
    bindTouchBtn('touch-btn-interact', () => {
      touchInteractHeld = true;
      touchInteractQueued = true;
    }, () => {
      touchInteractHeld = false;
    });
  }

  function togglePause() {
    if (mode === 'playing') {
      mode = 'paused';
      document.getElementById('pause-level-label').textContent = `SECTOR ${String(level.id).padStart(2, '0')} // ${level.name}`;
      G0656.UI.showOverlay('pause');
      updateTouchVisibility();
    } else if (mode === 'paused') {
      mode = 'playing';
      G0656.UI.hideOverlay();
      updateTouchVisibility();
    }
  }

  function restartLevel() {
    startLevel(currentLevelId);
  }

  function abortToMenu() {
    mode = 'menu';
    document.getElementById('hud').classList.add('hidden');
    document.getElementById('touch-controls').classList.add('hidden');
    G0656.Audio.setMusicMode('menu');
    G0656.UI.showOverlay('menu');
  }

  const api = {
    get player() { return player; },
    get level() { return level; },
    get worldW() { return worldW; },
    get worldH() { return worldH; },
    get platforms() { return [...platforms, ...movingPlatforms]; },
    get enemies() { return enemies; },
    get hypsometers() { return hypsometers; },
    get equipCondition() { return equipCondition; },
    get boilerTemp() { return boilerTemp; },
    get pressureKpa() { return pressureKpa; },
    get lastElevation() { return lastElevation; },
    get chuteA() { return chuteA; },
    get chuteB() { return chuteB; },
    get cells() { return cells; },
    get missionShards() { return missionShards; },
    get score() { return score; },
    get tremorWarnTimer() { return tremorWarnTimer; },
    get nearPrompt() { return nearPrompt; },
    getOptimalTemp,
    getObjectives,
    spawnParticles,
    addShake,
    damagePlayer,
    spawnEnemyProjectile,
    triggerBossIntro,
    switchWeapon,
    togglePause,
    restartLevel,
    abortToMenu,
    updateTouchVisibility,
    startLevel,
    isPausedInMission: () => mode === 'paused',
    getCurrentLevelId: () => currentLevelId,
    init() {
      resize();
      bindInputs();
      rafId = requestAnimationFrame(loop);
    }
  };

  return api;
})();
