window.G0656 = window.G0656 || {};

G0656.LEVELS = (function () {
  function baseFloor(w, h) {
    return [
      { x: 0, y: h - 50, w: w, h: 50, oneWay: false }, // Floor
      { x: 0, y: 0, w: 30, h: h, oneWay: false }, // Left wall
      { x: w - 30, y: 0, w: 30, h: h, oneWay: false } // Right wall
    ];
  }

  return [
    // LEVEL 1 – MINE TRAINING
    {
      id: 1,
      name: 'MINE TRAINING',
      depth: '-180 m',
      description: 'Learn suit mobility, Energy Blaster combat, and calibrate your first Cobalt Hypsometer.',
      theme: { bgTop: '#0b101b', bgBottom: '#131d31', rock: '#1e293b', ore: '#22d3ee', accent: '#2563eb' },
      worldW: 1900,
      worldH: 760,
      spawn: { x: 90, y: 630 },
      basePressure: 101,
      pressureDrift: 0,
      boilerDrift: 0.4,
      hasBoiler: false,
      hasChutes: false,
      tremorInterval: 0,
      startCells: 3,
      rewardShards: 40,
      unlockWeapon: 'plasma_launcher',
      platforms: [
        ...baseFloor(1900, 760),
        { x: 380, y: 635, w: 180, h: 20, oneWay: true },
        { x: 640, y: 565, w: 220, h: 20, oneWay: true },
        { x: 940, y: 625, w: 200, h: 20, oneWay: true },
        { x: 1220, y: 550, w: 260, h: 20, oneWay: true },
        { x: 1540, y: 630, w: 260, h: 20, oneWay: true }
      ],
      movingPlatforms: [],
      ladders: [
        { x: 1245, y: 550, h: 160 }
      ],
      hypsometers: [
        { x: 1360, y: 550, elevation: -180 }
      ],
      boilers: [],
      chutes: [],
      tremorNodes: [],
      pickups: [
        { kind: 'shard', x: 470, y: 610 },
        { kind: 'shard', x: 740, y: 540 },
        { kind: 'med', x: 1040, y: 600 },
        { kind: 'shard', x: 1650, y: 605 }
      ],
      enemies: [
        { type: 'creature', x: 750, y: 530, diff: 0.8, patrol: 80 },
        { type: 'creature', x: 1050, y: 675, diff: 0.85, patrol: 140 },
        { type: 'creature', x: 1640, y: 675, diff: 0.9, patrol: 120 }
      ],
      extraction: { x: 1760, y: 710 },
      requireAllEnemies: true
    },

    // LEVEL 2 – UNDERGROUND ATTACK
    {
      id: 2,
      name: 'UNDERGROUND ATTACK',
      depth: '-340 m',
      description: 'Climb vertical mine shafts, fend off security robots, and measure two elevation checkpoints.',
      theme: { bgTop: '#090e17', bgBottom: '#101b2e', rock: '#202a3c', ore: '#38bdf8', accent: '#1d4ed8' },
      worldW: 2300,
      worldH: 880,
      spawn: { x: 80, y: 750 },
      basePressure: 104,
      pressureDrift: 0,
      boilerDrift: 0.6,
      hasBoiler: false,
      hasChutes: false,
      tremorInterval: 0,
      startCells: 3,
      rewardShards: 55,
      unlockWeapon: null,
      platforms: [
        ...baseFloor(2300, 880),
        { x: 300, y: 745, w: 220, h: 20, oneWay: true },
        { x: 580, y: 660, w: 240, h: 20, oneWay: true },
        { x: 520, y: 490, w: 280, h: 20, oneWay: true },
        { x: 920, y: 580, w: 260, h: 20, oneWay: true },
        { x: 1260, y: 680, w: 260, h: 20, oneWay: true },
        { x: 1420, y: 500, w: 300, h: 20, oneWay: true },
        { x: 1800, y: 650, w: 240, h: 20, oneWay: true },
        { x: 1960, y: 745, w: 240, h: 20, oneWay: true }
      ],
      movingPlatforms: [],
      ladders: [
        { x: 620, y: 490, h: 170 },
        { x: 1455, y: 500, h: 330 }
      ],
      hypsometers: [
        { x: 690, y: 490, elevation: -310 },
        { x: 1620, y: 500, elevation: -340 }
      ],
      boilers: [],
      chutes: [],
      tremorNodes: [],
      pickups: [
        { kind: 'shard', x: 400, y: 720 },
        { kind: 'med', x: 760, y: 465 },
        { kind: 'cell', x: 1050, y: 555 },
        { kind: 'shard', x: 1550, y: 475 }
      ],
      enemies: [
        { type: 'creature', x: 420, y: 795, diff: 0.95, patrol: 150 },
        { type: 'robot', x: 670, y: 600, diff: 0.95, patrol: 90 },
        { type: 'creature', x: 1020, y: 545, diff: 1.0, patrol: 100 },
        { type: 'robot', x: 1380, y: 620, diff: 1.0, patrol: 100 },
        { type: 'drone', x: 1640, y: 380, diff: 0.95, patrol: 160 },
        { type: 'robot', x: 1920, y: 770, diff: 1.0, patrol: 150 }
      ],
      extraction: { x: 2150, y: 830 },
      requireAllEnemies: true
    },

    // LEVEL 3 – COBALT CREATURE ZONE
    {
      id: 3,
      name: 'COBALT CREATURE ZONE',
      depth: '-520 m',
      description: 'Ride industrial lifts, keep boiling tubes in the optimal band, and purge cobalt swarms.',
      theme: { bgTop: '#060d14', bgBottom: '#0c1f2c', rock: '#182838', ore: '#00f5ff', accent: '#0284c7' },
      worldW: 2500,
      worldH: 900,
      spawn: { x: 80, y: 770 },
      basePressure: 108,
      pressureDrift: 1.5,
      boilerDrift: 2.2,
      hasBoiler: true,
      hasChutes: false,
      tremorInterval: 0,
      startCells: 3,
      rewardShards: 70,
      unlockWeapon: 'electric_shock',
      platforms: [
        ...baseFloor(2500, 900),
        { x: 260, y: 765, w: 220, h: 20, oneWay: true },
        { x: 540, y: 685, w: 260, h: 20, oneWay: true },
        { x: 1120, y: 630, w: 280, h: 20, oneWay: true },
        { x: 1160, y: 450, w: 240, h: 20, oneWay: true },
        { x: 1750, y: 580, w: 280, h: 20, oneWay: true },
        { x: 2080, y: 760, w: 260, h: 20, oneWay: true }
      ],
      movingPlatforms: [
        { x: 840, y: 660, w: 140, h: 18, axis: 'x', range: 110, speed: 1.4 },
        { x: 1460, y: 590, w: 140, h: 18, axis: 'y', range: 95, speed: 1.5 }
      ],
      ladders: [
        { x: 1210, y: 450, h: 180 }
      ],
      hypsometers: [
        { x: 1290, y: 450, elevation: -495 },
        { x: 1920, y: 580, elevation: -520 }
      ],
      boilers: [
        { x: 670, y: 685 },
        { x: 1810, y: 580 }
      ],
      chutes: [],
      tremorNodes: [],
      pickups: [
        { kind: 'cell', x: 350, y: 740 },
        { kind: 'med', x: 1260, y: 605 },
        { kind: 'shard', x: 1360, y: 425 },
        { kind: 'cell', x: 2150, y: 675 }
      ],
      enemies: [
        { type: 'creature', x: 420, y: 815, diff: 1.05, patrol: 150 },
        { type: 'creature', x: 680, y: 650, diff: 1.1, patrol: 90 },
        { type: 'drone', x: 960, y: 490, diff: 1.05, patrol: 160 },
        { type: 'creature', x: 1280, y: 815, diff: 1.1, patrol: 200 },
        { type: 'drone', x: 1550, y: 420, diff: 1.1, patrol: 150 },
        { type: 'robot', x: 1880, y: 520, diff: 1.1, patrol: 100 },
        { type: 'creature', x: 2200, y: 815, diff: 1.15, patrol: 150 }
      ],
      extraction: { x: 2370, y: 850 },
      requireAllEnemies: true
    },

    // LEVEL 4 – DUAL CHUTE DEFENSE
    {
      id: 4,
      name: 'DUAL CHUTE DEFENSE',
      depth: '-710 m',
      description: 'Balance ore throughput between Chute A and Chute B while defending against security robots.',
      theme: { bgTop: '#0d0f18', bgBottom: '#1a2238', rock: '#283248', ore: '#3b82f6', accent: '#6366f1' },
      worldW: 2500,
      worldH: 900,
      spawn: { x: 120, y: 770 },
      basePressure: 112,
      pressureDrift: 2.0,
      boilerDrift: 2.5,
      hasBoiler: true,
      hasChutes: true,
      chuteDrift: 4.5,
      tremorInterval: 0,
      startCells: 4,
      rewardShards: 85,
      unlockWeapon: 'magnetic_pulse',
      platforms: [
        ...baseFloor(2500, 900),
        { x: 350, y: 760, w: 300, h: 20, oneWay: true },
        { x: 760, y: 670, w: 340, h: 20, oneWay: true },
        { x: 1180, y: 670, w: 340, h: 20, oneWay: true },
        { x: 960, y: 500, w: 380, h: 20, oneWay: true },
        { x: 1620, y: 760, w: 320, h: 20, oneWay: true },
        { x: 1960, y: 670, w: 300, h: 20, oneWay: true }
      ],
      movingPlatforms: [],
      ladders: [
        { x: 1020, y: 500, h: 170 },
        { x: 1270, y: 500, h: 170 }
      ],
      hypsometers: [
        { x: 1150, y: 500, elevation: -690 },
        { x: 2130, y: 670, elevation: -710 }
      ],
      boilers: [
        { x: 500, y: 760 }
      ],
      chutes: [
        { x: 860, y: 670, label: 'A', side: 'A' },
        { x: 1420, y: 670, label: 'B', side: 'B' }
      ],
      tremorNodes: [],
      pickups: [
        { kind: 'cell', x: 420, y: 735 },
        { kind: 'med', x: 1150, y: 645 },
        { kind: 'shard', x: 1740, y: 725 },
        { kind: 'cell', x: 2030, y: 615 }
      ],
      enemies: [
        { type: 'robot', x: 520, y: 790, diff: 1.15, patrol: 160 },
        { type: 'drone', x: 860, y: 490, diff: 1.15, patrol: 180 },
        { type: 'robot', x: 1360, y: 610, diff: 1.2, patrol: 120 },
        { type: 'creature', x: 1140, y: 815, diff: 1.2, patrol: 200 },
        { type: 'robot', x: 1760, y: 690, diff: 1.2, patrol: 120 },
        { type: 'drone', x: 2050, y: 460, diff: 1.2, patrol: 160 },
        { type: 'robot', x: 2150, y: 790, diff: 1.25, patrol: 140 }
      ],
      extraction: { x: 2380, y: 850 },
      requireAllEnemies: true
    },

    // LEVEL 5 – MAGNETIC ZONE
    {
      id: 5,
      name: 'MAGNETIC ZONE',
      depth: '-940 m',
      description: 'Survive magnetic ore tremors, dampen Mag-Nodes, and defeat the Mag-Flux Sentinel.',
      theme: { bgTop: '#0d091a', bgBottom: '#1c1238', rock: '#272042', ore: '#a855f7', accent: '#8b5cf6' },
      worldW: 2650,
      worldH: 920,
      spawn: { x: 90, y: 790 },
      basePressure: 116,
      pressureDrift: 2.5,
      boilerDrift: 2.8,
      hasBoiler: true,
      hasChutes: true,
      chuteDrift: 5.0,
      tremorInterval: 17,
      startCells: 4,
      rewardShards: 110,
      unlockWeapon: null,
      platforms: [
        ...baseFloor(2650, 920),
        { x: 300, y: 780, w: 260, h: 20, oneWay: true },
        { x: 640, y: 690, w: 280, h: 20, oneWay: true },
        { x: 1020, y: 600, w: 320, h: 20, oneWay: true },
        { x: 1440, y: 690, w: 300, h: 20, oneWay: true },
        { x: 1960, y: 780, w: 280, h: 20, oneWay: true },
        { x: 2240, y: 685, w: 280, h: 20, oneWay: true }
      ],
      movingPlatforms: [
        { x: 1760, y: 685, w: 140, h: 18, axis: 'x', range: 80, speed: 1.5 }
      ],
      ladders: [
        { x: 1050, y: 600, h: 270 }
      ],
      hypsometers: [
        { x: 1190, y: 600, elevation: -915 },
        { x: 2380, y: 685, elevation: -940 }
      ],
      boilers: [
        { x: 760, y: 690 }
      ],
      chutes: [
        { x: 430, y: 780, label: 'A', side: 'A' },
        { x: 1580, y: 690, label: 'B', side: 'B' }
      ],
      tremorNodes: [
        { x: 880, y: 870 },
        { x: 1700, y: 870 }
      ],
      pickups: [
        { kind: 'cell', x: 360, y: 755 },
        { kind: 'med', x: 1120, y: 575 },
        { kind: 'cell', x: 1620, y: 665 },
        { kind: 'med', x: 2060, y: 715 }
      ],
      enemies: [
        { type: 'robot', x: 520, y: 810, diff: 1.25, patrol: 150 },
        { type: 'mag_guardian', x: 960, y: 460, diff: 1.2, patrol: 180 },
        { type: 'drone', x: 1360, y: 500, diff: 1.25, patrol: 160 },
        { type: 'mag_guardian', x: 1680, y: 500, diff: 1.25, patrol: 160 },
        { type: 'boss_mag_sentinel', x: 2320, y: 500, diff: 1.2, patrol: 200 }
      ],
      extraction: { x: 2530, y: 870 },
      requireAllEnemies: true
    },

    // LEVEL 6 – DEEP MINE ESCAPE
    {
      id: 6,
      name: 'DEEP MINE ESCAPE',
      depth: '-1,280 m',
      description: 'Ascend deep multi-tier vertical shafts under tight survival resources and relentless patrols.',
      theme: { bgTop: '#05080f', bgBottom: '#0f1b2d', rock: '#1b263b', ore: '#22d3ee', accent: '#0ea5e9' },
      worldW: 2750,
      worldH: 1050,
      spawn: { x: 80, y: 920 },
      basePressure: 122,
      pressureDrift: 3.0,
      boilerDrift: 3.2,
      hasBoiler: true,
      hasChutes: true,
      chuteDrift: 5.5,
      tremorInterval: 16,
      startCells: 3,
      rewardShards: 125,
      unlockWeapon: 'cobalt_cannon',
      platforms: [
        ...baseFloor(2750, 1050),
        { x: 260, y: 905, w: 220, h: 20, oneWay: true },
        { x: 540, y: 815, w: 240, h: 20, oneWay: true },
        { x: 460, y: 635, w: 280, h: 20, oneWay: true },
        { x: 860, y: 710, w: 280, h: 20, oneWay: true },
        { x: 1240, y: 610, w: 300, h: 20, oneWay: true },
        { x: 1220, y: 420, w: 300, h: 20, oneWay: true },
        { x: 1680, y: 530, w: 280, h: 20, oneWay: true },
        { x: 2050, y: 650, w: 280, h: 20, oneWay: true },
        { x: 2300, y: 905, w: 300, h: 20, oneWay: true }
      ],
      movingPlatforms: [
        { x: 1030, y: 860, w: 130, h: 18, axis: 'y', range: 110, speed: 1.6 },
        { x: 1890, y: 450, w: 130, h: 18, axis: 'x', range: 95, speed: 1.7 }
      ],
      ladders: [
        { x: 580, y: 635, h: 180 },
        { x: 1280, y: 420, h: 580 },
        { x: 2320, y: 650, h: 255 }
      ],
      hypsometers: [
        { x: 600, y: 635, elevation: -1190 },
        { x: 1410, y: 420, elevation: -1240 },
        { x: 2450, y: 905, elevation: -1280 }
      ],
      boilers: [
        { x: 980, y: 710 },
        { x: 1820, y: 530 }
      ],
      chutes: [
        { x: 370, y: 905, label: 'A', side: 'A' },
        { x: 2180, y: 650, label: 'B', side: 'B' }
      ],
      tremorNodes: [
        { x: 1120, y: 1000 },
        { x: 2020, y: 1000 }
      ],
      pickups: [
        { kind: 'cell', x: 510, y: 610 },
        { kind: 'med', x: 1360, y: 585 },
        { kind: 'shard', x: 1480, y: 395 },
        { kind: 'cell', x: 2350, y: 775 }
      ],
      enemies: [
        { type: 'creature', x: 440, y: 960, diff: 1.3, patrol: 150 },
        { type: 'robot', x: 670, y: 755, diff: 1.3, patrol: 100 },
        { type: 'mag_guardian', x: 960, y: 480, diff: 1.3, patrol: 160 },
        { type: 'heavy_machine', x: 1420, y: 935, diff: 1.25, patrol: 180 },
        { type: 'drone', x: 1740, y: 380, diff: 1.35, patrol: 170 },
        { type: 'elite', x: 2120, y: 585, diff: 1.3, patrol: 110 },
        { type: 'robot', x: 2430, y: 940, diff: 1.35, patrol: 140 }
      ],
      extraction: { x: 2630, y: 1000 },
      requireAllEnemies: true
    },

    // LEVEL 7 – PRESSURE CHAMBER
    {
      id: 7,
      name: 'PRESSURE CHAMBER',
      depth: '-1,610 m',
      description: 'Extreme barometric surges destabilize boiling tubes. Recalibrate arrays and neutralize heavy mechs.',
      theme: { bgTop: '#0c0a14', bgBottom: '#23162a', rock: '#2d2438', ore: '#38bdf8', accent: '#f59e0b' },
      worldW: 2800,
      worldH: 960,
      spawn: { x: 90, y: 830 },
      basePressure: 132,
      pressureDrift: 7.5,
      boilerDrift: 4.2,
      hasBoiler: true,
      hasChutes: true,
      chuteDrift: 6.2,
      tremorInterval: 15,
      startCells: 4,
      rewardShards: 145,
      unlockWeapon: null,
      platforms: [
        ...baseFloor(2800, 960),
        { x: 280, y: 820, w: 280, h: 20, oneWay: true },
        { x: 660, y: 730, w: 300, h: 20, oneWay: true },
        { x: 1040, y: 630, w: 320, h: 20, oneWay: true },
        { x: 1460, y: 540, w: 300, h: 20, oneWay: true },
        { x: 1840, y: 650, w: 320, h: 20, oneWay: true },
        { x: 2220, y: 820, w: 300, h: 20, oneWay: true }
      ],
      movingPlatforms: [
        { x: 1480, y: 790, w: 140, h: 18, axis: 'x', range: 120, speed: 1.8 }
      ],
      ladders: [
        { x: 1080, y: 630, h: 280 },
        { x: 1500, y: 540, h: 370 },
        { x: 1880, y: 650, h: 260 }
      ],
      hypsometers: [
        { x: 780, y: 730, elevation: -1540 },
        { x: 1620, y: 540, elevation: -1580 },
        { x: 2380, y: 820, elevation: -1610 }
      ],
      boilers: [
        { x: 420, y: 820 },
        { x: 1200, y: 630 },
        { x: 2010, y: 650 }
      ],
      chutes: [
        { x: 920, y: 730, label: 'A', side: 'A' },
        { x: 1900, y: 650, label: 'B', side: 'B' }
      ],
      tremorNodes: [
        { x: 1000, y: 910 },
        { x: 2100, y: 910 }
      ],
      pickups: [
        { kind: 'cell', x: 330, y: 795 },
        { kind: 'med', x: 1140, y: 605 },
        { kind: 'cell', x: 1700, y: 515 },
        { kind: 'med', x: 2290, y: 725 }
      ],
      enemies: [
        { type: 'heavy_machine', x: 640, y: 845, diff: 1.35, patrol: 160 },
        { type: 'drone', x: 900, y: 500, diff: 1.4, patrol: 180 },
        { type: 'elite', x: 1220, y: 565, diff: 1.35, patrol: 120 },
        { type: 'mag_guardian', x: 1660, y: 390, diff: 1.4, patrol: 170 },
        { type: 'heavy_machine', x: 1960, y: 845, diff: 1.4, patrol: 180 },
        { type: 'elite', x: 2340, y: 685, diff: 1.4, patrol: 120 }
      ],
      extraction: { x: 2680, y: 910 },
      requireAllEnemies: true
    },

    // LEVEL 8 – ORE GUARDIAN
    {
      id: 8,
      name: 'ORE GUARDIAN',
      depth: '-1,980 m',
      description: 'Tectonic seismic waves intensify. Manage dual chutes and defeat the Magnetic Ore Guardian.',
      theme: { bgTop: '#090714', bgBottom: '#1a1033', rock: '#241c3d', ore: '#c084fc', accent: '#7c3aed' },
      worldW: 2800,
      worldH: 960,
      spawn: { x: 90, y: 830 },
      basePressure: 138,
      pressureDrift: 8.0,
      boilerDrift: 4.5,
      hasBoiler: true,
      hasChutes: true,
      chuteDrift: 6.5,
      tremorInterval: 13.5,
      startCells: 4,
      rewardShards: 180,
      unlockWeapon: null,
      platforms: [
        ...baseFloor(2800, 960),
        { x: 300, y: 820, w: 280, h: 20, oneWay: true },
        { x: 680, y: 730, w: 300, h: 20, oneWay: true },
        { x: 1080, y: 630, w: 320, h: 20, oneWay: true },
        { x: 1520, y: 720, w: 300, h: 20, oneWay: true },
        { x: 1960, y: 820, w: 280, h: 20, oneWay: true },
        { x: 2320, y: 725, w: 280, h: 20, oneWay: true }
      ],
      movingPlatforms: [],
      ladders: [
        { x: 1120, y: 630, h: 280 },
        { x: 2350, y: 725, h: 185 }
      ],
      hypsometers: [
        { x: 1240, y: 630, elevation: -1940 },
        { x: 2460, y: 725, elevation: -1980 }
      ],
      boilers: [
        { x: 460, y: 820 },
        { x: 1680, y: 720 }
      ],
      chutes: [
        { x: 820, y: 730, label: 'A', side: 'A' },
        { x: 2080, y: 820, label: 'B', side: 'B' }
      ],
      tremorNodes: [
        { x: 920, y: 910 },
        { x: 1880, y: 910 }
      ],
      pickups: [
        { kind: 'cell', x: 360, y: 795 },
        { kind: 'med', x: 1180, y: 605 },
        { kind: 'cell', x: 1600, y: 695 },
        { kind: 'med', x: 2200, y: 885 }
      ],
      enemies: [
        { type: 'mag_guardian', x: 640, y: 540, diff: 1.45, patrol: 180 },
        { type: 'robot', x: 920, y: 850, diff: 1.45, patrol: 150 },
        { type: 'heavy_machine', x: 1460, y: 845, diff: 1.45, patrol: 170 },
        { type: 'elite', x: 1740, y: 655, diff: 1.45, patrol: 110 },
        { type: 'boss_ore_guardian', x: 2360, y: 510, diff: 1.45, patrol: 220 }
      ],
      extraction: { x: 2680, y: 910 },
      requireAllEnemies: true
    },

    // LEVEL 9 – CRITICAL DEPTH
    {
      id: 9,
      name: 'CRITICAL DEPTH',
      depth: '-2,450 m',
      description: 'All survival systems under siege. Stabilize 3 hypsometers and crush the Deep-Shaft Warden.',
      theme: { bgTop: '#08050d', bgBottom: '#1d0e21', rock: '#291a2e', ore: '#22d3ee', accent: '#ef4444' },
      worldW: 3000,
      worldH: 1020,
      spawn: { x: 90, y: 890 },
      basePressure: 146,
      pressureDrift: 9.5,
      boilerDrift: 5.0,
      hasBoiler: true,
      hasChutes: true,
      chuteDrift: 7.2,
      tremorInterval: 12,
      startCells: 4,
      rewardShards: 220,
      unlockWeapon: null,
      platforms: [
        ...baseFloor(3000, 1020),
        { x: 280, y: 880, w: 260, h: 20, oneWay: true },
        { x: 620, y: 790, w: 280, h: 20, oneWay: true },
        { x: 580, y: 600, w: 280, h: 20, oneWay: true },
        { x: 980, y: 690, w: 300, h: 20, oneWay: true },
        { x: 1380, y: 590, w: 300, h: 20, oneWay: true },
        { x: 1780, y: 690, w: 300, h: 20, oneWay: true },
        { x: 2180, y: 880, w: 280, h: 20, oneWay: true },
        { x: 2500, y: 740, w: 300, h: 20, oneWay: true }
      ],
      movingPlatforms: [
        { x: 1420, y: 840, w: 140, h: 18, axis: 'x', range: 130, speed: 1.9 }
      ],
      ladders: [
        { x: 660, y: 600, h: 190 },
        { x: 1420, y: 590, h: 380 },
        { x: 2540, y: 740, h: 230 }
      ],
      hypsometers: [
        { x: 720, y: 600, elevation: -2320 },
        { x: 1540, y: 590, elevation: -2390 },
        { x: 2660, y: 740, elevation: -2450 }
      ],
      boilers: [
        { x: 400, y: 880 },
        { x: 1120, y: 690 },
        { x: 2320, y: 880 }
      ],
      chutes: [
        { x: 1020, y: 690, label: 'A', side: 'A' },
        { x: 1920, y: 690, label: 'B', side: 'B' }
      ],
      tremorNodes: [
        { x: 960, y: 970 },
        { x: 1860, y: 970 },
        { x: 2480, y: 970 }
      ],
      pickups: [
        { kind: 'cell', x: 340, y: 855 },
        { kind: 'med', x: 800, y: 575 },
        { kind: 'cell', x: 1620, y: 565 },
        { kind: 'med', x: 2240, y: 765 }
      ],
      enemies: [
        { type: 'elite', x: 640, y: 905, diff: 1.5, patrol: 150 },
        { type: 'mag_guardian', x: 940, y: 500, diff: 1.5, patrol: 180 },
        { type: 'heavy_machine', x: 1260, y: 905, diff: 1.5, patrol: 180 },
        { type: 'drone', x: 1680, y: 450, diff: 1.55, patrol: 190 },
        { type: 'elite', x: 1920, y: 625, diff: 1.55, patrol: 120 },
        { type: 'mag_guardian', x: 2260, y: 530, diff: 1.55, patrol: 170 },
        { type: 'boss_elite_warden', x: 2560, y: 860, diff: 1.55, patrol: 200 }
      ],
      extraction: { x: 2880, y: 970 },
      requireAllEnemies: true
    },

    // LEVEL 10 – COBALT CORE
    {
      id: 10,
      name: 'COBALT CORE',
      depth: '-3,000 m',
      description: 'The deepest cobalt chamber. Master every G0656 system and destroy the Cobalt Core Guardian!',
      theme: { bgTop: '#030814', bgBottom: '#0a1f3d', rock: '#152542', ore: '#00f5ff', accent: '#22d3ee' },
      worldW: 3100,
      worldH: 1020,
      spawn: { x: 90, y: 890 },
      basePressure: 154,
      pressureDrift: 11.0,
      boilerDrift: 5.4,
      hasBoiler: true,
      hasChutes: true,
      chuteDrift: 7.5,
      tremorInterval: 11.5,
      startCells: 5,
      rewardShards: 350,
      unlockWeapon: null,
      platforms: [
        ...baseFloor(3100, 1020),
        { x: 280, y: 880, w: 260, h: 20, oneWay: true },
        { x: 640, y: 790, w: 300, h: 20, oneWay: true },
        { x: 1020, y: 680, w: 320, h: 20, oneWay: true },
        { x: 1440, y: 580, w: 320, h: 20, oneWay: true },
        { x: 1860, y: 690, w: 300, h: 20, oneWay: true },
        { x: 2180, y: 880, w: 280, h: 20, oneWay: true },
        { x: 2520, y: 720, w: 320, h: 20, oneWay: true }
      ],
      movingPlatforms: [
        { x: 1500, y: 840, w: 150, h: 18, axis: 'x', range: 130, speed: 2.0 },
        { x: 2300, y: 600, w: 140, h: 18, axis: 'y', range: 85, speed: 1.8 }
      ],
      ladders: [
        { x: 1060, y: 680, h: 290 },
        { x: 1480, y: 580, h: 390 },
        { x: 2560, y: 720, h: 250 }
      ],
      hypsometers: [
        { x: 760, y: 790, elevation: -2780 },
        { x: 1600, y: 580, elevation: -2900 },
        { x: 2680, y: 720, elevation: -3000 }
      ],
      boilers: [
        { x: 410, y: 880 },
        { x: 1200, y: 680 },
        { x: 2020, y: 690 }
      ],
      chutes: [
        { x: 880, y: 790, label: 'A', side: 'A' },
        { x: 2300, y: 880, label: 'B', side: 'B' }
      ],
      tremorNodes: [
        { x: 980, y: 970 },
        { x: 1960, y: 970 },
        { x: 2620, y: 970 }
      ],
      pickups: [
        { kind: 'cell', x: 340, y: 855 },
        { kind: 'med', x: 1120, y: 655 },
        { kind: 'cell', x: 1700, y: 555 },
        { kind: 'med', x: 2100, y: 945 },
        { kind: 'cell', x: 2560, y: 695 }
      ],
      enemies: [
        { type: 'heavy_machine', x: 640, y: 905, diff: 1.6, patrol: 160 },
        { type: 'mag_guardian', x: 960, y: 510, diff: 1.6, patrol: 180 },
        { type: 'elite', x: 1240, y: 615, diff: 1.6, patrol: 120 },
        { type: 'drone', x: 1640, y: 420, diff: 1.6, patrol: 200 },
        { type: 'elite', x: 1960, y: 905, diff: 1.6, patrol: 170 },
        { type: 'boss_cobalt_core', x: 2620, y: 480, diff: 1.65, patrol: 240 }
      ],
      extraction: { x: 2980, y: 970 },
      requireAllEnemies: true
    }
  ];
})();
