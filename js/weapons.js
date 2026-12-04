window.G0656 = window.G0656 || {};

G0656.WEAPONS = [
  {
    id: 'energy_blaster',
    key: '1',
    icon: '⚡',
    name: 'ENERGY BLASTER',
    shortName: 'BLASTER',
    unlockLevel: 1,
    description: 'Standard expedition sidearm. Balanced cyan energy bolts with rapid reload and reliable recoil.',
    damage: 20,
    fireRate: 0.22,
    magSize: 24,
    reloadTime: 1.0,
    projSpeed: 880,
    projRadius: 6,
    color: '#22d3ee',
    glow: '#00f5ff',
    spread: 0.03,
    upgradeBaseCost: 35,
    special: 'Balanced'
  },
  {
    id: 'plasma_launcher',
    key: '2',
    icon: '🔥',
    name: 'PLASMA LAUNCHER',
    shortName: 'PLASMA',
    unlockLevel: 2,
    description: 'Heavy molten plasma mortar. Slower firing rate, massive splash explosion on impact.',
    damage: 58,
    splashRadius: 95,
    fireRate: 0.68,
    magSize: 8,
    reloadTime: 1.55,
    projSpeed: 590,
    projRadius: 11,
    color: '#f59e0b',
    glow: '#fb923c',
    spread: 0.02,
    upgradeBaseCost: 50,
    special: 'Splash AoE'
  },
  {
    id: 'electric_shock',
    key: '3',
    icon: '🌩',
    name: 'ELECTRIC SHOCK GUN',
    shortName: 'SHOCK',
    unlockLevel: 4,
    description: 'High-voltage arc emitter. Temporarily stuns mechanical robots, drones, and industrial turrets.',
    damage: 24,
    stunDuration: 1.75,
    chainCount: 2,
    fireRate: 0.34,
    magSize: 18,
    reloadTime: 1.25,
    projSpeed: 980,
    projRadius: 7,
    color: '#38bdf8',
    glow: '#a5f3fc',
    spread: 0.04,
    upgradeBaseCost: 55,
    special: 'EMP Stun'
  },
  {
    id: 'magnetic_pulse',
    key: '4',
    icon: '🧲',
    name: 'MAGNETIC PULSE GUN',
    shortName: 'MAG-PULSE',
    unlockLevel: 5,
    description: 'Emits harmonic magnetic rings. Stabilizes tremor nodes, clears jammed chutes, and repels magnetic foes.',
    damage: 34,
    knockback: 260,
    fireRate: 0.44,
    magSize: 14,
    reloadTime: 1.35,
    projSpeed: 740,
    projRadius: 13,
    color: '#a855f7',
    glow: '#c084fc',
    spread: 0.015,
    upgradeBaseCost: 65,
    special: 'Ore Tech Sync'
  },
  {
    id: 'cobalt_cannon',
    key: '5',
    icon: '💠',
    name: 'COBALT ENERGY CANNON',
    shortName: 'COBALT',
    unlockLevel: 7,
    description: 'Experimental deep-crust hyper-cannon. Fires piercing cobalt beams that shred armored guardians.',
    damage: 86,
    pierce: 3,
    fireRate: 0.78,
    magSize: 6,
    reloadTime: 1.85,
    projSpeed: 1250,
    projRadius: 12,
    color: '#2563eb',
    glow: '#67e8f9',
    spread: 0.0,
    upgradeBaseCost: 85,
    special: 'Piercing Beam'
  }
];

G0656.WeaponSystem = {
  getDef(id) {
    return G0656.WEAPONS.find(w => w.id === id) || G0656.WEAPONS[0];
  },

  getScaledStats(id) {
    const def = this.getDef(id);
    const save = G0656.Save.get();
    const lvl = (save.weaponLevels && save.weaponLevels[id]) || 1;
    const dmgMult = 1 + (lvl - 1) * 0.2;
    const rateMult = Math.max(0.68, 1 - (lvl - 1) * 0.06);
    const magBonus = (lvl - 1) * Math.max(1, Math.round(def.magSize * 0.12));
    return {
      ...def,
      level: lvl,
      damage: Math.round(def.damage * dmgMult),
      fireRate: +(def.fireRate * rateMult).toFixed(2),
      magSize: def.magSize + magBonus,
      reloadTime: +(def.reloadTime * Math.max(0.7, 1 - (lvl - 1) * 0.05)).toFixed(2),
      upgradeCost: lvl >= 5 ? 0 : Math.round(def.upgradeBaseCost * lvl)
    };
  }
};
