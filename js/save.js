window.G0656 = window.G0656 || {};

G0656.SAVE_KEY = 'g0656_cobalt_hypsometer_save_v1';

G0656.Save = (function () {
  function getDefaultData() {
    return {
      unlockedLevel: 1,
      levelStars: {},
      levelScores: {},
      shards: 0,
      unlockedWeapons: ['energy_blaster'],
      weaponLevels: {
        energy_blaster: 1,
        plasma_launcher: 1,
        electric_shock: 1,
        magnetic_pulse: 1,
        cobalt_cannon: 1
      },
      equippedWeapon: 'energy_blaster',
      unlockedSkins: ['mk1_cobalt'],
      equippedSkin: 'mk1_cobalt',
      settings: {
        sfxVolume: 0.75,
        musicVolume: 0.55,
        screenShake: 'full',
        touchMode: 'auto'
      }
    };
  }

  let state = getDefaultData();

  function load() {
    try {
      const raw = localStorage.getItem(G0656.SAVE_KEY);
      if (!raw) {
        state = getDefaultData();
        return state;
      }
      const parsed = JSON.parse(raw);
      const def = getDefaultData();
      state = {
        ...def,
        ...parsed,
        levelStars: { ...def.levelStars, ...(parsed.levelStars || {}) },
        levelScores: { ...def.levelScores, ...(parsed.levelScores || {}) },
        weaponLevels: { ...def.weaponLevels, ...(parsed.weaponLevels || {}) },
        settings: { ...def.settings, ...(parsed.settings || {}) },
        unlockedWeapons: Array.isArray(parsed.unlockedWeapons) && parsed.unlockedWeapons.length ? parsed.unlockedWeapons : def.unlockedWeapons,
        unlockedSkins: Array.isArray(parsed.unlockedSkins) && parsed.unlockedSkins.length ? parsed.unlockedSkins : def.unlockedSkins
      };
    } catch (e) {
      state = getDefaultData();
    }
    return state;
  }

  function save() {
    try {
      localStorage.setItem(G0656.SAVE_KEY, JSON.stringify(state));
    } catch (e) {
      // Ignore storage quota errors
    }
  }

  function get() {
    return state;
  }

  function reset() {
    state = getDefaultData();
    save();
    return state;
  }

  function totalStars() {
    let sum = 0;
    for (let i = 1; i <= 10; i++) {
      sum += state.levelStars[i] || 0;
    }
    return sum;
  }

  function unlockWeapon(id) {
    if (!state.unlockedWeapons.includes(id)) {
      state.unlockedWeapons.push(id);
      save();
      return true;
    }
    return false;
  }

  function unlockSkin(id) {
    if (!state.unlockedSkins.includes(id)) {
      state.unlockedSkins.push(id);
      save();
      return true;
    }
    return false;
  }

  load();

  return {
    load,
    save,
    get,
    reset,
    totalStars,
    unlockWeapon,
    unlockSkin
  };
})();
