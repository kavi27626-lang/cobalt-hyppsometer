window.G0656 = window.G0656 || {};

if (typeof CanvasRenderingContext2D !== 'undefined' && !CanvasRenderingContext2D.prototype.roundRect) {
  CanvasRenderingContext2D.prototype.roundRect = function (x, y, w, h, r) {
    const rad = Math.min(typeof r === 'number' ? r : (r && r[0]) || 0, Math.abs(w) / 2, Math.abs(h) / 2);
    this.beginPath();
    this.moveTo(x + rad, y);
    this.lineTo(x + w - rad, y);
    this.quadraticCurveTo(x + w, y, x + w, y + rad);
    this.lineTo(x + w, y + h - rad);
    this.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    this.lineTo(x + rad, y + h);
    this.quadraticCurveTo(x, y + h, x, y + h - rad);
    this.lineTo(x, y + rad);
    this.quadraticCurveTo(x, y, x + rad, y);
    this.closePath();
    return this;
  };
}

G0656.CONFIG = {
  GRAVITY: 1480,
  MOVE_SPEED: 295,
  SPRINT_MULT: 1.25,
  CLIMB_SPEED: 195,
  JUMP_VEL: -575,
  DODGE_VEL: 640,
  DODGE_DURATION: 0.24,
  DODGE_COOLDOWN: 0.95,
  MAX_HP_BASE: 100,
  PLAYER_W: 34,
  PLAYER_H: 62,
  WORLD_TILE: 40
};

G0656.SKINS = [
  {
    id: 'mk1_cobalt',
    name: 'MK-I COBALT STANDARD',
    subtitle: 'Standard Issue Expedition Exo-Suit',
    cost: 0,
    unlockLevel: 1,
    bonusHp: 0,
    speedMult: 1.0,
    armorPrimary: '#364152',
    armorSecondary: '#1e293b',
    armorAccent: '#2563eb',
    visorColor: '#22d3ee',
    visorGlow: '#00f5ff',
    packColor: '#475569',
    trimColor: '#94a3b8'
  },
  {
    id: 'mk2_cryo',
    name: 'MK-II CRYO VANGUARD',
    subtitle: '+15 Max Suit HP | Thermal-Insulated Plating',
    cost: 60,
    unlockLevel: 2,
    bonusHp: 15,
    speedMult: 1.03,
    armorPrimary: '#334e68',
    armorSecondary: '#102a43',
    armorAccent: '#0ea5e9',
    visorColor: '#67e8f9',
    visorGlow: '#a5f3fc',
    packColor: '#243b53',
    trimColor: '#bae6fd'
  },
  {
    id: 'mk3_mag',
    name: 'MK-III MAG-SHIELD TITAN',
    subtitle: '+30 Max Suit HP | Heavy Magnetic Deflector',
    cost: 120,
    unlockLevel: 4,
    bonusHp: 30,
    speedMult: 1.0,
    armorPrimary: '#312e81',
    armorSecondary: '#1e1b4b',
    armorAccent: '#8b5cf6',
    visorColor: '#38bdf8',
    visorGlow: '#c084fc',
    packColor: '#3730a3',
    trimColor: '#c4b5fd'
  },
  {
    id: 'mk4_solar',
    name: 'MK-IV SOLAR-CORE STRIKER',
    subtitle: '+20 Max Suit HP | +10% Mobility & Thrusters',
    cost: 180,
    unlockLevel: 6,
    bonusHp: 20,
    speedMult: 1.1,
    armorPrimary: '#451a03',
    armorSecondary: '#1c1917',
    armorAccent: '#f59e0b',
    visorColor: '#fde047',
    visorGlow: '#fb923c',
    packColor: '#78350f',
    trimColor: '#fcd34d'
  },
  {
    id: 'mk5_apex',
    name: 'MK-V OBSIDIAN APEX',
    subtitle: '+45 Max Suit HP | +8% Mobility | Cobalt Overdrive',
    cost: 280,
    unlockLevel: 8,
    bonusHp: 45,
    speedMult: 1.08,
    armorPrimary: '#111827',
    armorSecondary: '#030712',
    armorAccent: '#06b6d4',
    visorColor: '#00f5ff',
    visorGlow: '#3b82f6',
    packColor: '#1e3a8a',
    trimColor: '#38bdf8'
  }
];

G0656.UTILS = {
  clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  },
  lerp(a, b, t) {
    return a + (b - a) * t;
  },
  dist(x1, y1, x2, y2) {
    return Math.hypot(x2 - x1, y2 - y1);
  },
  rand(min, max) {
    return min + Math.random() * (max - min);
  },
  randInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  },
  rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
};
