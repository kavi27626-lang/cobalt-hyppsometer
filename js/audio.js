window.G0656 = window.G0656 || {};

G0656.Audio = (function () {
  let ctx = null;
  let masterSfx = null;
  let masterMusic = null;
  let ambienceGain = null;
  let ambienceRunning = false;
  let musicMode = 'none'; // 'none' | 'menu' | 'level' | 'boss'
  let musicTimer = null;
  let musicStep = 0;

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
      masterSfx = ctx.createGain();
      masterMusic = ctx.createGain();
      masterSfx.connect(ctx.destination);
      masterMusic.connect(ctx.destination);
      applyVolumes();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function applyVolumes() {
    if (!ctx) return;
    const s = G0656.Save.get().settings;
    masterSfx.gain.setTargetAtTime(s.sfxVolume * 0.65, ctx.currentTime, 0.03);
    masterMusic.gain.setTargetAtTime(s.musicVolume * 0.4, ctx.currentTime, 0.05);
  }

  function playTone(freqStart, freqEnd, duration, type = 'sine', gainVal = 0.25, dest = 'sfx', delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const osc = c.createOscillator();
    const g = c.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(20, freqStart), now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);
    }
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainVal, now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(g);
    g.connect(dest === 'music' ? masterMusic : masterSfx);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playNoise(duration, filterFreq, q = 1, gainVal = 0.2, filterType = 'bandpass', delay = 0) {
    const c = ensureContext();
    if (!c) return;
    const now = c.currentTime + delay;
    const sampleCount = Math.floor(c.sampleRate * duration);
    const buffer = c.createBuffer(1, sampleCount, c.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;

    const filter = c.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(filterFreq, now);
    filter.Q.setValueAtTime(q, now);

    const g = c.createGain();
    g.gain.setValueAtTime(gainVal, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(masterSfx);
    src.start(now);
  }

  function startAmbience() {
    const c = ensureContext();
    if (!c || ambienceRunning) return;
    ambienceRunning = true;
    const bufferSize = c.sampleRate * 2;
    const buffer = c.createBuffer(1, bufferSize, c.sampleRate);
    const out = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      out[i] = (last + 0.03 * white) / 1.03;
      last = out[i];
      out[i] *= 2.4;
    }
    const src = c.createBufferSource();
    src.buffer = buffer;
    src.loop = true;

    const filter = c.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;

    ambienceGain = c.createGain();
    ambienceGain.gain.value = 0.16;

    src.connect(filter);
    filter.connect(ambienceGain);
    ambienceGain.connect(masterMusic);
    src.start();
  }

  function setMusicMode(mode) {
    if (musicMode === mode) return;
    musicMode = mode;
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
    if (mode === 'none') return;
    ensureContext();
    startAmbience();

    const tempoMs = mode === 'boss' ? 145 : mode === 'level' ? 210 : 280;
    musicStep = 0;
    const scaleNormal = [55, 65.41, 73.42, 82.41, 98, 110, 130.81, 146.83];
    const scaleBoss = [49, 55, 58.27, 73.42, 77.78, 98, 110, 116.54];

    musicTimer = setInterval(() => {
      if (!ctx || ctx.state !== 'running') return;
      const step = musicStep++;
      if (musicMode === 'menu') {
        if (step % 4 === 0) playTone(scaleNormal[0], scaleNormal[0], 0.5, 'triangle', 0.16, 'music');
        if (step % 2 === 1) {
          const note = scaleNormal[(step * 3) % scaleNormal.length] * 2;
          playTone(note, note * 0.99, 0.25, 'sine', 0.08, 'music');
        }
      } else if (musicMode === 'level') {
        const bassPattern = [0, 0, 3, 2, 0, 4, 2, 1];
        const bNote = scaleNormal[bassPattern[step % bassPattern.length]];
        playTone(bNote, bNote * 0.96, 0.18, 'sawtooth', 0.11, 'music');
        if (step % 4 === 2) {
          const lead = scaleNormal[(step + 3) % scaleNormal.length] * 4;
          playTone(lead, lead, 0.16, 'triangle', 0.07, 'music');
        }
      } else if (musicMode === 'boss') {
        const bassPattern = [0, 0, 1, 0, 2, 0, 4, 3];
        const bNote = scaleBoss[bassPattern[step % bassPattern.length]];
        playTone(bNote, bNote * 0.92, 0.13, 'sawtooth', 0.17, 'music');
        if (step % 2 === 0) {
          const arp = scaleBoss[(step * 5) % scaleBoss.length] * 4;
          playTone(arp, arp * 1.01, 0.1, 'square', 0.07, 'music');
        }
      }
    }, tempoMs);
  }

  return {
    unlock: ensureContext,
    applyVolumes,
    setMusicMode,
    playFootstep() {
      playNoise(0.055, 280, 1.5, 0.07, 'lowpass');
    },
    playJump() {
      playTone(170, 420, 0.14, 'triangle', 0.18);
    },
    playLand() {
      playNoise(0.08, 190, 1.2, 0.14, 'lowpass');
    },
    playDodge() {
      playNoise(0.18, 950, 1.4, 0.18, 'bandpass');
      playTone(340, 140, 0.16, 'sine', 0.12);
    },
    playWeapon(weaponId) {
      if (weaponId === 'energy_blaster') {
        playTone(760, 220, 0.11, 'sawtooth', 0.18);
        playTone(1100, 400, 0.06, 'sine', 0.1);
      } else if (weaponId === 'plasma_launcher') {
        playTone(220, 75, 0.26, 'sawtooth', 0.28);
        playNoise(0.18, 420, 1.2, 0.22, 'lowpass');
      } else if (weaponId === 'electric_shock') {
        playNoise(0.14, 2400, 3.0, 0.2, 'bandpass');
        playTone(980, 1480, 0.08, 'square', 0.12);
      } else if (weaponId === 'magnetic_pulse') {
        playTone(150, 560, 0.22, 'sine', 0.24);
        playTone(300, 90, 0.25, 'triangle', 0.18, 'sfx', 0.03);
      } else if (weaponId === 'cobalt_cannon') {
        playTone(540, 90, 0.34, 'sawtooth', 0.3);
        playTone(1240, 320, 0.28, 'square', 0.16);
        playNoise(0.24, 700, 1.0, 0.22, 'bandpass');
      }
    },
    playReload() {
      playTone(320, 580, 0.12, 'triangle', 0.15);
      playTone(580, 820, 0.1, 'sine', 0.14, 'sfx', 0.14);
    },
    playSwitch() {
      playTone(460, 640, 0.07, 'square', 0.1);
    },
    playHit(isMechanical = false) {
      if (isMechanical) {
        playTone(880, 260, 0.09, 'square', 0.15);
        playNoise(0.06, 1800, 2, 0.12, 'highpass');
      } else {
        playTone(280, 110, 0.09, 'triangle', 0.16);
      }
    },
    playExplosion(big = false) {
      playNoise(big ? 0.48 : 0.24, big ? 260 : 420, 0.9, big ? 0.36 : 0.24, 'lowpass');
      playTone(big ? 130 : 180, 35, big ? 0.42 : 0.22, 'sawtooth', big ? 0.28 : 0.18);
    },
    playPlayerHurt() {
      playTone(210, 90, 0.18, 'sawtooth', 0.24);
      playNoise(0.12, 600, 1, 0.16, 'bandpass');
    },
    playInteract() {
      playTone(520, 780, 0.1, 'sine', 0.16);
      playTone(780, 1040, 0.12, 'triangle', 0.14, 'sfx', 0.09);
    },
    playSteam() {
      playNoise(0.32, 2200, 0.8, 0.16, 'highpass');
    },
    playTremorWarning() {
      playTone(620, 440, 0.22, 'sawtooth', 0.2);
      playTone(620, 440, 0.22, 'sawtooth', 0.2, 'sfx', 0.28);
    },
    playTremorQuake() {
      playNoise(0.85, 110, 0.8, 0.34, 'lowpass');
      playTone(70, 38, 0.8, 'sine', 0.28);
    },
    playPickup() {
      playTone(660, 990, 0.1, 'sine', 0.16);
      playTone(990, 1320, 0.12, 'sine', 0.14, 'sfx', 0.08);
    },
    playBossRoar() {
      playTone(140, 48, 0.7, 'sawtooth', 0.34);
      playNoise(0.6, 300, 1.1, 0.24, 'lowpass');
    },
    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        playTone(n, n, 0.28, 'triangle', 0.22, 'sfx', idx * 0.12);
      });
    },
    playDefeat() {
      const notes = [330, 293.66, 246.94, 164.81];
      notes.forEach((n, idx) => {
        playTone(n, n * 0.94, 0.32, 'sawtooth', 0.2, 'sfx', idx * 0.16);
      });
    }
  };
})();
