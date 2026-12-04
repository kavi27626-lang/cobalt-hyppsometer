window.G0656 = window.G0656 || {};

G0656.UI = (function () {
  const $ = (id) => document.getElementById(id);

  let currentScreen = 'menu';
  let previewTime = 0;
  let previewAnimId = null;

  function showOverlay(screenId) {
    const overlay = $('ui-overlay');
    overlay.classList.remove('hidden-overlay');
    document.querySelectorAll('.screen-panel').forEach(p => p.classList.remove('active'));
    const target = $('screen-' + screenId);
    if (target) target.classList.add('active');
    currentScreen = screenId;
    refreshAllMenus();
  }

  function hideOverlay() {
    $('ui-overlay').classList.add('hidden-overlay');
    document.querySelectorAll('.screen-panel').forEach(p => p.classList.remove('active'));
    currentScreen = 'none';
  }

  function refreshAllMenus() {
    const save = G0656.Save.get();
    const skin = G0656.SKINS.find(s => s.id === save.equippedSkin) || G0656.SKINS[0];
    const weapon = G0656.WeaponSystem.getDef(save.equippedWeapon);

    $('menu-skin-name').textContent = skin.name;
    $('menu-shards').textContent = save.shards;
    $('menu-stars').textContent = `${G0656.Save.totalStars()} / 30`;
    $('menu-progress').textContent = `${save.unlockedLevel} / 10`;
    $('menu-active-weapon').textContent = `EQUIPPED: ${weapon.name}`;
    $('armory-shards').textContent = save.shards;
    $('char-shards').textContent = save.shards;

    renderLevelsGrid();
    renderWeaponsGrid();
    renderSkinsList();
    syncSettingsUI();
  }

  function renderLevelsGrid() {
    const save = G0656.Save.get();
    const grid = $('levels-grid');
    grid.innerHTML = '';

    G0656.LEVELS.forEach(lvl => {
      const unlocked = lvl.id <= save.unlockedLevel;
      const stars = save.levelStars[lvl.id] || 0;
      const card = document.createElement('div');
      card.className = 'level-card' + (unlocked ? '' : ' locked');

      const starsStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
      card.innerHTML = `
        <div class="lvl-top">
          <span>SECTOR ${String(lvl.id).padStart(2, '0')}</span>
          <span>${lvl.depth}</span>
        </div>
        <div class="lvl-name">${lvl.name}</div>
        <div class="lvl-desc">${lvl.description}</div>
        <div class="lvl-stars">${unlocked ? starsStr : '🔒 LOCKED'}</div>
      `;

      if (unlocked) {
        card.addEventListener('click', () => {
          G0656.Audio.unlock();
          G0656.Game.startLevel(lvl.id);
        });
      }
      grid.appendChild(card);
    });
  }

  function renderWeaponsGrid() {
    const save = G0656.Save.get();
    const grid = $('weapons-grid');
    grid.innerHTML = '';

    G0656.WEAPONS.forEach(w => {
      const unlocked = save.unlockedWeapons.includes(w.id);
      const equipped = save.equippedWeapon === w.id;
      const stats = G0656.WeaponSystem.getScaledStats(w.id);

      const card = document.createElement('div');
      card.className = 'weapon-card' + (equipped ? ' equipped' : '');

      const dmgPct = Math.min(100, Math.round((stats.damage / 150) * 100));
      const ratePct = Math.min(100, Math.round(((1.0 - Math.min(0.85, stats.fireRate)) / 0.85) * 100));

      card.innerHTML = `
        <div class="w-card-head">
          <div class="w-card-title">${w.icon} ${w.name}</div>
          <div class="w-card-lvl">${unlocked ? 'MK-' + stats.level : 'SECTOR ' + w.unlockLevel}</div>
        </div>
        <div class="w-card-desc">${w.description}</div>
        <div class="w-stats">
          <div class="w-stat-row">
            <span>DAMAGE ${stats.damage}</span>
            <div class="bar-track"><div class="bar-fill ammo-fill" style="width:${dmgPct}%"></div></div>
          </div>
          <div class="w-stat-row">
            <span>FIRE RATE</span>
            <div class="bar-track"><div class="bar-fill equip-fill" style="width:${ratePct}%"></div></div>
          </div>
          <div class="w-stat-row">
            <span>CAPACITY</span>
            <span style="color:#93c5fd;font-family:monospace">${stats.magSize} RDS // ${w.special}</span>
          </div>
        </div>
        <div class="w-card-actions"></div>
      `;

      const actions = card.querySelector('.w-card-actions');
      if (!unlocked) {
        const lockBtn = document.createElement('button');
        lockBtn.className = 'btn ghost-btn';
        lockBtn.disabled = true;
        lockBtn.textContent = `UNLOCKS AT SECTOR ${w.unlockLevel}`;
        actions.appendChild(lockBtn);
      } else {
        const equipBtn = document.createElement('button');
        equipBtn.className = equipped ? 'btn primary-btn' : 'btn secondary-btn';
        equipBtn.textContent = equipped ? '✓ EQUIPPED' : 'EQUIP';
        equipBtn.disabled = equipped;
        equipBtn.addEventListener('click', () => {
          save.equippedWeapon = w.id;
          G0656.Save.save();
          G0656.Audio.playSwitch();
          refreshAllMenus();
        });

        const upgBtn = document.createElement('button');
        upgBtn.className = 'btn ghost-btn';
        if (stats.level >= 5) {
          upgBtn.textContent = 'MAX LEVEL';
          upgBtn.disabled = true;
        } else {
          upgBtn.textContent = `UPGRADE (${stats.upgradeCost} ◆)`;
          upgBtn.disabled = save.shards < stats.upgradeCost;
          upgBtn.addEventListener('click', () => {
            if (save.shards >= stats.upgradeCost) {
              save.shards -= stats.upgradeCost;
              save.weaponLevels[w.id] = stats.level + 1;
              G0656.Save.save();
              G0656.Audio.playInteract();
              refreshAllMenus();
            }
          });
        }
        actions.appendChild(equipBtn);
        actions.appendChild(upgBtn);
      }
      grid.appendChild(card);
    });
  }

  function renderSkinsList() {
    const save = G0656.Save.get();
    const list = $('skins-list');
    list.innerHTML = '';

    G0656.SKINS.forEach(s => {
      const unlocked = save.unlockedSkins.includes(s.id);
      const equipped = save.equippedSkin === s.id;

      const card = document.createElement('div');
      card.className = 'skin-card' + (equipped ? ' equipped' : '');

      card.innerHTML = `
        <div class="skin-info">
          <h3 style="color:${s.visorColor}">${s.name}</h3>
          <p>${s.subtitle}</p>
        </div>
        <div class="skin-act"></div>
      `;

      const act = card.querySelector('.skin-act');
      const btn = document.createElement('button');
      if (unlocked) {
        btn.className = equipped ? 'btn primary-btn' : 'btn secondary-btn';
        btn.textContent = equipped ? '✓ EQUIPPED' : 'EQUIP SUIT';
        btn.disabled = equipped;
        btn.addEventListener('click', () => {
          save.equippedSkin = s.id;
          G0656.Save.save();
          G0656.Audio.playSwitch();
          refreshAllMenus();
        });
      } else {
        const reqMet = save.unlockedLevel >= s.unlockLevel;
        btn.className = 'btn ghost-btn';
        btn.textContent = reqMet ? `UNLOCK (${s.cost} ◆)` : `SECTOR ${s.unlockLevel} + ${s.cost} ◆`;
        btn.disabled = !reqMet || save.shards < s.cost;
        btn.addEventListener('click', () => {
          if (reqMet && save.shards >= s.cost) {
            save.shards -= s.cost;
            G0656.Save.unlockSkin(s.id);
            save.equippedSkin = s.id;
            G0656.Save.save();
            G0656.Audio.playPickup();
            refreshAllMenus();
          }
        });
      }
      act.appendChild(btn);
      list.appendChild(card);
    });

    const activeSkin = G0656.SKINS.find(x => x.id === save.equippedSkin) || G0656.SKINS[0];
    $('char-showcase-info').textContent = `${activeSkin.name} — ${activeSkin.subtitle}`;
  }

  function syncSettingsUI() {
    const s = G0656.Save.get().settings;
    $('set-sfx').value = Math.round(s.sfxVolume * 100);
    $('set-sfx-val').textContent = `${Math.round(s.sfxVolume * 100)}%`;
    $('set-music').value = Math.round(s.musicVolume * 100);
    $('set-music-val').textContent = `${Math.round(s.musicVolume * 100)}%`;
    $('set-shake').value = s.screenShake;
    $('set-touch').value = s.touchMode;
  }

  function startPreviewLoop() {
    if (previewAnimId) cancelAnimationFrame(previewAnimId);
    let last = performance.now();
    function tick(now) {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      previewTime += dt;

      if (currentScreen === 'menu' || currentScreen === 'characters') {
        const save = G0656.Save.get();
        const skin = G0656.SKINS.find(s => s.id === save.equippedSkin) || G0656.SKINS[0];
        const canvas = currentScreen === 'menu' ? $('menuPreviewCanvas') : $('charShowcaseCanvas');
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx.clearRect(0, 0, canvas.width, canvas.height);

          // Industrial bay backdrop
          const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
          g.addColorStop(0, '#070b14');
          g.addColorStop(1, '#132038');
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, canvas.width, canvas.height);

          // Pedestal platform
          ctx.fillStyle = '#1e293b';
          ctx.fillRect(canvas.width * 0.18, canvas.height - 46, canvas.width * 0.64, 16);
          ctx.fillStyle = skin.visorColor;
          ctx.fillRect(canvas.width * 0.22, canvas.height - 46, canvas.width * 0.56, 3);

          ctx.save();
          const scale = currentScreen === 'menu' ? 2.55 : 2.95;
          ctx.translate(canvas.width / 2, canvas.height - 46);
          ctx.scale(scale, scale);
          const dummy = {
            x: -17,
            y: -62,
            w: 34,
            h: 62,
            facing: 1,
            aimAngle: Math.sin(previewTime * 1.1) * 0.15,
            state: 'idle',
            animTime: previewTime,
            stateTimer: 0,
            onGround: true,
            invulnTimer: 0,
            weaponId: save.equippedWeapon,
            recoil: 0,
            switchTimer: 0,
            reloadTimer: 0,
            reloadDuration: 1
          };
          G0656.CharRenderer.drawCharacter(ctx, dummy, skin, previewTime);
          ctx.restore();
        }
      }
      previewAnimId = requestAnimationFrame(tick);
    }
    previewAnimId = requestAnimationFrame(tick);
  }

  function updateHUD(game) {
    const p = game.player;
    const lvl = game.level;

    $('hud-level-name').textContent = `LVL ${String(lvl.id).padStart(2, '0')} // ${lvl.name}`;
    $('hud-hp-bar').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    $('hud-hp-val').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;

    $('hud-equip-bar').style.width = `${Math.max(0, game.equipCondition)}%`;
    $('hud-equip-val').textContent = `${Math.round(game.equipCondition)}%`;

    $('hud-cells').textContent = game.cells;
    $('hud-shards').textContent = game.missionShards;
    $('hud-score').textContent = game.score;

    // Telemetry
    const optTemp = game.getOptimalTemp();
    const tDiff = Math.abs(game.boilerTemp - optTemp);
    $('hud-temp-val').textContent = `${Math.round(game.boilerTemp)}°C`;
    const tempPct = G0656.UTILS.clamp(((game.boilerTemp - 60) / 80) * 100, 0, 100);
    $('hud-temp-bar').style.width = `${tempPct}%`;
    const optStart = G0656.UTILS.clamp(((optTemp - 6 - 60) / 80) * 100, 0, 85);
    $('hud-temp-zone').style.left = `${optStart}%`;
    $('hud-temp-zone').style.width = `15%`;

    const tb = $('hud-temp-status');
    if (tDiff <= 6) { tb.textContent = 'OPTIMAL'; tb.className = 'tele-badge ok'; }
    else if (tDiff <= 14) { tb.textContent = 'DRIFT'; tb.className = 'tele-badge warn'; }
    else { tb.textContent = 'CRITICAL'; tb.className = 'tele-badge crit'; }

    $('hud-press-val').textContent = `${Math.round(game.pressureKpa)} kPa`;
    $('hud-press-bar').style.width = `${G0656.UTILS.clamp(((game.pressureKpa - 80) / 100) * 100, 5, 100)}%`;
    const pb = $('hud-press-status');
    const pDiff = Math.abs(game.pressureKpa - lvl.basePressure);
    if (pDiff <= 6) { pb.textContent = 'STABLE'; pb.className = 'tele-badge ok'; }
    else { pb.textContent = 'SURGE'; pb.className = 'tele-badge warn'; }

    const calCount = game.hypsometers.filter(h => h.calibrated).length;
    $('hud-elev-val').textContent = game.lastElevation !== null ? `${game.lastElevation} m` : lvl.depth;
    $('hud-hypso-count').textContent = `HYPSOMETERS: ${calCount}/${game.hypsometers.length}`;

    // Chutes
    const chutesRow = $('hud-chutes-row');
    if (lvl.hasChutes) {
      chutesRow.classList.remove('hidden');
      $('hud-chute-a-bar').style.width = `${game.chuteA}%`;
      $('hud-chute-a-val').textContent = `${Math.round(game.chuteA)}%`;
      $('hud-chute-b-bar').style.width = `${game.chuteB}%`;
      $('hud-chute-b-val').textContent = `${Math.round(game.chuteB)}%`;
      const bal = Math.abs(game.chuteA - game.chuteB);
      const bTag = $('hud-chute-balance');
      if (bal <= 24) {
        bTag.textContent = 'BALANCED';
        bTag.className = 'chute-balance-mid';
      } else {
        bTag.textContent = 'IMBALANCE!';
        bTag.className = 'chute-balance-mid warn';
      }
    } else {
      chutesRow.classList.add('hidden');
    }

    // Objectives
    const objList = $('hud-obj-list');
    objList.innerHTML = '';
    game.getObjectives().forEach(o => {
      const li = document.createElement('li');
      if (o.done) li.className = 'done';
      li.textContent = `${o.done ? '✓' : '○'} ${o.label}`;
      objList.appendChild(li);
    });

    // Tremor alert
    const alertBanner = $('hud-alert-banner');
    if (game.tremorWarnTimer > 0) {
      alertBanner.classList.remove('hidden');
      $('hud-alert-text').textContent = `MAGNETIC ORE TREMOR IN ${game.tremorWarnTimer.toFixed(1)}s — SHOOT MAG-NODES!`;
    } else {
      alertBanner.classList.add('hidden');
    }

    // Boss HP Bar
    const boss = game.enemies.find(e => e.isBoss && e.activated && e.state !== 'dead');
    const bossHud = $('hud-boss-bar');
    if (boss) {
      bossHud.classList.remove('hidden');
      $('hud-boss-name').textContent = boss.name;
      $('hud-boss-hp-txt').textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
      $('hud-boss-fill').style.width = `${Math.max(0, (boss.hp / boss.maxHp) * 100)}%`;
    } else {
      bossHud.classList.add('hidden');
    }

    // Interact prompt
    const promptEl = $('hud-interact-prompt');
    if (game.nearPrompt) {
      promptEl.classList.remove('hidden');
      $('hud-interact-text').textContent = game.nearPrompt;
    } else {
      promptEl.classList.add('hidden');
    }

    // Weapon slots & ammo
    const save = G0656.Save.get();
    const slotsEl = $('hud-weapon-slots');
    if (slotsEl.children.length !== G0656.WEAPONS.length) {
      slotsEl.innerHTML = '';
      G0656.WEAPONS.forEach(w => {
        const div = document.createElement('div');
        div.className = 'w-slot';
        div.dataset.wid = w.id;
        div.innerHTML = `<span class="w-key">${w.key}</span><span class="w-ico">${w.icon}</span>`;
        div.addEventListener('click', () => game.switchWeapon(w.id));
        slotsEl.appendChild(div);
      });
    }
    Array.from(slotsEl.children).forEach(el => {
      const wid = el.dataset.wid;
      const unlocked = save.unlockedWeapons.includes(wid);
      el.classList.toggle('locked', !unlocked);
      el.classList.toggle('active', p.weaponId === wid);
    });

    const wStats = G0656.WeaponSystem.getScaledStats(p.weaponId);
    const ammo = p.ammo[p.weaponId];
    $('hud-weapon-name').textContent = wStats.name;
    $('hud-ammo-text').textContent = p.reloadTimer > 0 ? 'RELOADING...' : `${ammo} / ${wStats.magSize}`;
    $('hud-ammo-bar').style.width = `${(ammo / wStats.magSize) * 100}%`;
    const cdPct = p.reloadTimer > 0
      ? (1 - p.reloadTimer / p.reloadDuration) * 100
      : Math.max(0, (p.fireTimer / wStats.fireRate) * 100);
    $('hud-cd-bar').style.width = `${cdPct}%`;
  }

  function showBossBanner(name, sub) {
    const b = $('boss-banner');
    $('boss-banner-name').textContent = name;
    $('boss-banner-sub').textContent = sub;
    b.classList.remove('hidden');
    setTimeout(() => b.classList.add('hidden'), 2600);
  }

  function showVictory(result) {
    $('hud').classList.add('hidden');
    $('touch-controls').classList.add('hidden');
    showOverlay('victory');

    $('victory-title').textContent = `SECTOR ${String(result.levelId).padStart(2, '0')} // ${result.levelName}`;
    $('victory-stars').textContent = '★'.repeat(result.stars) + '☆'.repeat(3 - result.stars);
    $('victory-breakdown').innerHTML = `
      <div>• Elevation Measurement Accuracy: <strong>${result.accuracy}%</strong></div>
      <div>• Dual Chute / Boiler Stability: <strong>${result.stability}%</strong></div>
      <div>• Suit &amp; Survival Rating: <strong>${result.survival}%</strong></div>
      <div>• Cobalt Shards Earned: <strong>+${result.shardsEarned} ◆</strong> | Score: <strong>${result.score}</strong></div>
    `;

    const unlockEl = $('victory-unlocks');
    if (result.unlockMessages.length > 0) {
      unlockEl.classList.remove('hidden');
      unlockEl.innerHTML = result.unlockMessages.map(m => `<div>🔓 ${m}</div>`).join('');
    } else {
      unlockEl.classList.add('hidden');
    }

    const nextBtn = $('btn-next-level');
    if (result.levelId >= 10) {
      nextBtn.textContent = '🏆 CAMPAIGN COMPLETE (REPLAY 10)';
    } else {
      nextBtn.textContent = `NEXT SECTOR (${result.levelId + 1}) ▶`;
    }
  }

  function showGameOver(reason) {
    $('hud').classList.add('hidden');
    $('touch-controls').classList.add('hidden');
    showOverlay('gameover');
    $('gameover-reason').textContent = reason;
  }

  function bindEvents() {
    $('btn-start-game').addEventListener('click', () => {
      G0656.Audio.unlock();
      const save = G0656.Save.get();
      G0656.Game.startLevel(save.unlockedLevel);
    });

    $('btn-level-select').addEventListener('click', () => { G0656.Audio.unlock(); showOverlay('levels'); });
    $('btn-weapon-select').addEventListener('click', () => { G0656.Audio.unlock(); showOverlay('weapons'); });
    $('btn-char-select').addEventListener('click', () => { G0656.Audio.unlock(); showOverlay('characters'); });
    $('btn-how-to-play').addEventListener('click', () => { G0656.Audio.unlock(); showOverlay('howto'); });
    $('btn-settings').addEventListener('click', () => { G0656.Audio.unlock(); showOverlay('settings'); });

    document.querySelectorAll('.back-to-menu').forEach(btn => {
      btn.addEventListener('click', () => {
        if (G0656.Game.isPausedInMission()) {
          showOverlay('pause');
        } else {
          showOverlay('menu');
        }
      });
    });

    $('btn-pause').addEventListener('click', () => G0656.Game.togglePause());
    $('btn-resume').addEventListener('click', () => G0656.Game.togglePause());
    $('btn-restart').addEventListener('click', () => G0656.Game.restartLevel());
    $('btn-pause-settings').addEventListener('click', () => showOverlay('settings'));
    $('btn-exit-menu').addEventListener('click', () => G0656.Game.abortToMenu());

    $('btn-next-level').addEventListener('click', () => {
      const next = Math.min(10, G0656.Game.getCurrentLevelId() + 1);
      G0656.Game.startLevel(next);
    });
    $('btn-victory-replay').addEventListener('click', () => G0656.Game.restartLevel());
    $('btn-victory-menu').addEventListener('click', () => G0656.Game.abortToMenu());

    $('btn-retry').addEventListener('click', () => G0656.Game.restartLevel());
    $('btn-go-weapons').addEventListener('click', () => {
      G0656.Game.abortToMenu();
      showOverlay('weapons');
    });
    $('btn-go-menu').addEventListener('click', () => G0656.Game.abortToMenu());

    // Settings controls
    $('set-sfx').addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      G0656.Save.get().settings.sfxVolume = val;
      $('set-sfx-val').textContent = `${e.target.value}%`;
      G0656.Save.save();
      G0656.Audio.applyVolumes();
    });
    $('set-music').addEventListener('input', (e) => {
      const val = Number(e.target.value) / 100;
      G0656.Save.get().settings.musicVolume = val;
      $('set-music-val').textContent = `${e.target.value}%`;
      G0656.Save.save();
      G0656.Audio.applyVolumes();
    });
    $('set-shake').addEventListener('change', (e) => {
      G0656.Save.get().settings.screenShake = e.target.value;
      G0656.Save.save();
    });
    $('set-touch').addEventListener('change', (e) => {
      G0656.Save.get().settings.touchMode = e.target.value;
      G0656.Save.save();
      G0656.Game.updateTouchVisibility();
    });
    $('btn-reset-save').addEventListener('click', () => {
      if (confirm('Reset all G0656 progress, stars, weapons, and armor skins?')) {
        G0656.Save.reset();
        refreshAllMenus();
      }
    });
  }

  return {
    init() {
      bindEvents();
      refreshAllMenus();
      startPreviewLoop();
    },
    showOverlay,
    hideOverlay,
    refreshAllMenus,
    updateHUD,
    showBossBanner,
    showVictory,
    showGameOver
  };
})();
