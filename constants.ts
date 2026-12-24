import {SpriteActionConfig} from './SpriteRenderer';

/**
 * Lush 16-bit Pixel-Art Forest Trail Adventure theme palette & typography tokens for Cosimic_Orb.
 */
export type LevelId = 1 | 2;

export const TOTAL_LEVELS = 2;

export const THEME = {
  // Backdrop & Sky
  bgDeep: '#18424c',
  bgSkyTop: '#2cb5f0',
  bgSkyMid: '#68d0f8',
  bgTrailGrass: '#5c913b',
  bgTrailDirt: '#d4ab6a',
  bgTrailDark: '#3f2e18',

  // Carved Timber, Moss & Stone Chrome
  barkDark: '#241409',
  barkMid: '#4a2e1b',
  barkLight: '#7a4d2c',
  parchment: '#f5e6c8',
  parchmentDark: '#d4b483',
  mossDark: '#234224',
  mossMid: '#4c7c44',
  mossBright: '#84cc16',

  // Accents
  aqua: '#2dd4bf',
  aquaBright: '#a7f3e8',
  electricBlue: '#38bdf8',
  appleRed: '#ef4444',
  berryCoral: '#d946ef',
  citrusOrange: '#fb923c',
  gold: '#facc15',
  goldBright: '#ffe27a',
  crimson: '#ef4444',
  emerald: '#10b981',

  // Typography
  textPrimary: '#fff7e6',
  textMuted: '#d6cba8',
  textInk: '#2b1b0e',
  fontDisplay: "'Press Start 2P', 'Silkscreen', 'Courier New', monospace",
  fontBody: "'Silkscreen', 'Courier New', monospace",
} as const;

export const LEVEL_META: Record<
  LevelId,
  {
    id: LevelId;
    badge: string;
    name: string;
    shortName: string;
    targetDistanceM: number;
    bgKey: string;
    bgGradient: string;
    fallbackSky: string;
    accent: string;
    accentLight: string;
    panelBg: string;
    panelBorder: string;
    panelHighlight: string;
    panelShadow: string;
    dustColor: string;
    pebbleDark: string;
    pebbleLight: string;
    bombMarkerColor: string;
    bombMarkerFill: string;
    washColor: string;
    vignetteColor: string;
  }
> = {
  1: {
    id: 1,
    badge: 'L1',
    name: 'Forest Trail',
    shortName: 'Forest',
    targetDistanceM: 1000,
    bgKey: 'forest_trail_bg',
    bgGradient: 'linear-gradient(180deg, #2cb5f0 0%, #18424c 100%)',
    fallbackSky: '#4cc9f0',
    accent: '#84cc16',
    accentLight: '#bef264',
    panelBg: '#3a2415',
    panelBorder: '#211309',
    panelHighlight: '#7d5030',
    panelShadow: '#190e06',
    dustColor: '#e5d3a1',
    pebbleDark: '#9b7b4c',
    pebbleLight: '#c29b61',
    bombMarkerColor: '#ef4444',
    bombMarkerFill: 'rgba(239, 68, 68, 0.22)',
    washColor: 'rgba(0, 0, 0, 0)',
    vignetteColor: 'rgba(18, 38, 24, 0.14)',
  },
  2: {
    id: 2,
    badge: 'L2',
    name: 'Egypt Desert & Pyramids',
    shortName: 'Egypt Desert',
    targetDistanceM: 1000,
    bgKey: 'egypt_desert_bg',
    bgGradient: 'linear-gradient(180deg, #fde047 0%, #f59e0b 48%, #78350f 100%)',
    fallbackSky: '#fde047',
    accent: '#fde047',
    accentLight: '#fef9c3',
    panelBg: '#451a03',
    panelBorder: '#2b1002',
    panelHighlight: '#d97706',
    panelShadow: '#1c0a01',
    dustColor: '#fde68a',
    pebbleDark: '#b45309',
    pebbleLight: '#f59e0b',
    bombMarkerColor: '#f59e0b',
    bombMarkerFill: 'rgba(251, 191, 36, 0.30)',
    washColor: 'rgba(250, 204, 21, 0.10)',
    vignetteColor: 'rgba(146, 64, 14, 0.22)',
  },
};

export const CONFIG = {
  title: {
    value: 'Cosimic_Orb',
    type: 'string',
    label: 'Game Title',
    group: 'GAME',
  },
  baseCanvasWidth: {
    value: 1376,
    type: 'number',
    label: 'Base Canvas Width',
    group: 'GAME',
  },
  baseCanvasHeight: {
    value: 768,
    type: 'number',
    label: 'Base Canvas Height',
    group: 'GAME',
  },
  targetFPS: {
    value: 60,
    type: 'number',
    label: 'Target FPS',
    group: 'SYSTEM',
  },
  stepMs: {
    value: 1000 / 60,
    type: 'number',
    label: 'Step MS',
    group: 'SYSTEM',
  },
  maxSubSteps: {
    value: 5,
    type: 'number',
    label: 'Max Sub Steps',
    group: 'SYSTEM',
  },
  defaultMusicVolume: {
    value: 0.28,
    type: 'number',
    label: 'Default Music Volume',
    group: 'AUDIO',
  },
  defaultSfxVolume: {
    value: 0.56,
    type: 'number',
    label: 'Default SFX Volume',
    group: 'AUDIO',
  },

  // Side-View World & Physics
  groundY: {
    value: 642,
    type: 'number',
    label: 'Trail Ground Y',
    group: 'PHYSICS',
  },
  skyMinY: {
    value: 92,
    type: 'number',
    label: 'Sky Ceiling Y',
    group: 'PHYSICS',
  },
  gravity: {
    value: 1850,
    type: 'number',
    label: 'Gravity',
    group: 'PHYSICS',
  },
  baseTrailSpeed: {
    value: 205,
    type: 'number',
    label: 'Base Scroll Speed (px/s)',
    group: 'PHYSICS',
  },
  pixelsPerMeter: {
    value: 24,
    type: 'number',
    label: 'Pixels Per Meter',
    group: 'PHYSICS',
  },
  victoryDistanceM: {
    value: 1000,
    type: 'number',
    label: 'Victory Distance (m)',
    group: 'RULES',
  },
  launchCountdownSec: {
    value: 1.5,
    type: 'number',
    label: 'Launch Countdown (s)',
    group: 'RULES',
  },
  fruitBuffDurationSec: {
    value: 6.0,
    type: 'number',
    label: 'Fruit Boost Duration (s)',
    group: 'RULES',
  },
  assistEnemySpeedScale: {
    value: 0.85,
    type: 'number',
    label: 'Assist Enemy Speed Scale',
    group: 'RULES',
  },
  assistPickupBonus: {
    value: 1.35,
    type: 'number',
    label: 'Assist Pickup Radius Bonus',
    group: 'RULES',
  },

  // Touch / Analog Controls Tuning
  touchDeadZone: {
    value: 0.14,
    type: 'number',
    label: 'Touch Stick Dead Zone',
    group: 'CONTROLS',
  },
  touchSteerExpo: {
    value: 1.45,
    type: 'number',
    label: 'Touch Stick Expo',
    group: 'CONTROLS',
  },
  steerRate: {
    value: 14,
    type: 'number',
    label: 'Move Response Rate',
    group: 'CONTROLS',
  },
  steerReturnRate: {
    value: 18,
    type: 'number',
    label: 'Move Return Rate',
    group: 'CONTROLS',
  },
  stickRadiusPx: {
    value: 56,
    type: 'number',
    label: 'Touch Stick Radius (px)',
    group: 'CONTROLS',
  },
  coyoteTimeSec: {
    value: 0.12,
    type: 'number',
    label: 'Coyote Time (s)',
    group: 'CONTROLS',
  },
  jumpBufferSec: {
    value: 0.14,
    type: 'number',
    label: 'Jump Buffer (s)',
    group: 'CONTROLS',
  },
};

// Merge customized config values if present (injected by Playground)
const {playgroundConfig} = globalThis as {
  playgroundConfig?: Record<string, unknown>;
};
if (playgroundConfig) {
  for (const [key, value] of Object.entries(playgroundConfig)) {
    if (key in CONFIG) {
      Object.assign(CONFIG[key as keyof typeof CONFIG], {value});
    }
  }
}

export type ConfigKey = keyof typeof CONFIG;

export function getConfig<K extends ConfigKey>(
  key: K,
): (typeof CONFIG)[K]['value'] {
  return CONFIG[key].value;
}

const ASSET_TAG = '?v=adv1';

export const ASSETS_MANIFEST: Record<string, string> = {
  forest_trail_bg: `assets/images/forest_trail_bg.png${ASSET_TAG}`,
  egypt_desert_bg: `assets/images/egypt_desert_bg.png${ASSET_TAG}`,

  // On-foot survivor (faces right)
  survivor_hero_idle: `assets/images/survivor_hero_idle.png${ASSET_TAG}`,
  survivor_hero_run: `assets/images/survivor_hero_run.png${ASSET_TAG}`,
  survivor_hero_jump: `assets/images/survivor_hero_jump.png${ASSET_TAG}`,
  survivor_hero_shoot: `assets/images/survivor_hero_shoot.png${ASSET_TAG}`,

  // Enemies (all face left)
  wild_boar_quad_idle: `assets/images/wild_boar_quad_idle.png${ASSET_TAG}`,
  wild_boar_quad_running: `assets/images/wild_boar_quad_running.png${ASSET_TAG}`,
  wild_boar_attack: `assets/images/wild_boar_attack.png${ASSET_TAG}`,

  charging_bull_quad_idle: `assets/images/charging_bull_quad_idle.png${ASSET_TAG}`,
  charging_bull_quad_running: `assets/images/charging_bull_quad_running.png${ASSET_TAG}`,
  charging_bull_attack: `assets/images/charging_bull_attack.png${ASSET_TAG}`,

  enemy_bomber_plane_idle: `assets/images/enemy_bomber_plane_idle.png${ASSET_TAG}`,
  enemy_bomber_plane_other: `assets/images/enemy_bomber_plane_other.png${ASSET_TAG}`,

  // Level 1 Forest Vehicles (6 unlockable)
  vehicle_cycle_idle: `assets/images/vehicle_cycle_idle.png${ASSET_TAG}`,
  vehicle_cycle_run: `assets/images/vehicle_cycle_run.png${ASSET_TAG}`,

  vehicle_bike_idle: `assets/images/vehicle_bike_idle.png${ASSET_TAG}`,
  vehicle_bike_run: `assets/images/vehicle_bike_run.png${ASSET_TAG}`,

  vehicle_car_idle: `assets/images/vehicle_car_idle.png${ASSET_TAG}`,
  vehicle_car_run: `assets/images/vehicle_car_run.png${ASSET_TAG}`,

  vehicle_monster_truck_idle: `assets/images/vehicle_monster_truck_idle.png${ASSET_TAG}`,
  vehicle_monster_truck_run: `assets/images/vehicle_monster_truck_run.png${ASSET_TAG}`,

  vehicle_helicopter_idle: `assets/images/vehicle_helicopter_idle.png${ASSET_TAG}`,
  vehicle_helicopter_other: `assets/images/vehicle_helicopter_other.png${ASSET_TAG}`,

  vehicle_plane_idle: `assets/images/vehicle_plane_idle.png${ASSET_TAG}`,
  vehicle_plane_other: `assets/images/vehicle_plane_other.png${ASSET_TAG}`,

  // Level 2 Egypt Desert Vehicles (5 unlockable, all face right)
  vehicle_camel_idle: `assets/images/vehicle_camel_idle.png${ASSET_TAG}`,
  vehicle_camel_run: `assets/images/vehicle_camel_run.png${ASSET_TAG}`,

  vehicle_atv_idle: `assets/images/vehicle_atv_idle.png${ASSET_TAG}`,
  vehicle_atv_run: `assets/images/vehicle_atv_run.png${ASSET_TAG}`,

  vehicle_jeep_idle: `assets/images/vehicle_jeep_idle.png${ASSET_TAG}`,
  vehicle_jeep_run: `assets/images/vehicle_jeep_run.png${ASSET_TAG}`,

  vehicle_desert_helicopter_idle: `assets/images/vehicle_desert_helicopter_idle.png${ASSET_TAG}`,
  vehicle_desert_helicopter_other: `assets/images/vehicle_desert_helicopter_other.png${ASSET_TAG}`,

  vehicle_desert_plane_idle: `assets/images/vehicle_desert_plane_idle.png${ASSET_TAG}`,
  vehicle_desert_plane_other: `assets/images/vehicle_desert_plane_other.png${ASSET_TAG}`,

  // Level 1 Forest Fruits & Falling Fuse Bomb
  apple_orb_idle: `assets/images/apple_orb_idle.png${ASSET_TAG}`,
  citrus_orb_idle: `assets/images/citrus_orb_idle.png${ASSET_TAG}`,
  target_orb_magenta_idle: `assets/images/target_orb_magenta_idle.png${ASSET_TAG}`,
  coconut_boost_idle: `assets/images/coconut_boost_idle.png${ASSET_TAG}`,
  bomb_orb_idle: `assets/images/bomb_orb_idle.png${ASSET_TAG}`,

  // Level 2 Egypt Desert Food Boost Pickups
  pickup_water_idle: `assets/images/pickup_water_idle.png${ASSET_TAG}`,
  pickup_dates_idle: `assets/images/pickup_dates_idle.png${ASSET_TAG}`,
  pickup_chicken_idle: `assets/images/pickup_chicken_idle.png${ASSET_TAG}`,
  pickup_mango_idle: `assets/images/pickup_mango_idle.png${ASSET_TAG}`,
};

export const BACKGROUND_MUSIC_URL = `assets/audio/bgm_arcade_loop.mp3${ASSET_TAG}`;
export const HIGH_SCORE_STORAGE_KEY = 'cosimic_orb_adventure_best_v1';

/**
 * Exact spritesheet configurations derived from read_assets_metadata + visual inspection.
 * Grounded entities use anchor: 'grounded' so feet/hooves/wheels contact GROUND_Y cleanly.
 * Flying aircraft, fruits, and bombs force anchor: 'center'.
 */
export const SPRITE_CONFIGS = {
  survivor: {
    idle: {
      imageUrl: ASSETS_MANIFEST.survivor_hero_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 150, y: 56, width: 304, height: 416},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.survivor_hero_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 141, y: 62, width: 238, height: 410},
      anchor: 'grounded',
    },
    jump: {
      imageUrl: ASSETS_MANIFEST.survivor_hero_jump,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: false,
      contentBox: {x: 141, y: 59, width: 315, height: 413},
      anchor: 'grounded',
    },
    shoot: {
      imageUrl: ASSETS_MANIFEST.survivor_hero_shoot,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 18,
      loop: true,
      contentBox: {x: 143, y: 83, width: 329, height: 364},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  wild_boar: {
    idle: {
      imageUrl: ASSETS_MANIFEST.wild_boar_quad_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 40, y: 254, width: 380, height: 215},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.wild_boar_quad_running,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 63, y: 211, width: 409, height: 259},
      anchor: 'grounded',
    },
    attack: {
      imageUrl: ASSETS_MANIFEST.wild_boar_attack,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 43, y: 223, width: 429, height: 247},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  charging_bull: {
    idle: {
      imageUrl: ASSETS_MANIFEST.charging_bull_quad_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 40, y: 237, width: 429, height: 232},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.charging_bull_quad_running,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 70, y: 237, width: 402, height: 233},
      anchor: 'grounded',
    },
    attack: {
      imageUrl: ASSETS_MANIFEST.charging_bull_attack,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 41, y: 256, width: 431, height: 214},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  enemy_bomber: {
    idle: {
      imageUrl: ASSETS_MANIFEST.enemy_bomber_plane_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 12,
      loop: true,
      contentBox: {x: 40, y: 278, width: 423, height: 192},
      anchor: 'center',
    },
    other: {
      imageUrl: ASSETS_MANIFEST.enemy_bomber_plane_other,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 40, y: 281, width: 420, height: 189},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  cycle: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_cycle_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 60, y: 40, width: 410, height: 375},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.vehicle_cycle_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 61, y: 41, width: 411, height: 375},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  bike: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_bike_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 40, y: 67, width: 418, height: 322},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.vehicle_bike_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 40, y: 78, width: 412, height: 310},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  car: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_car_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 40, y: 136, width: 412, height: 217},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.vehicle_car_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 40, y: 119, width: 391, height: 249},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  truck: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_monster_truck_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 40, y: 100, width: 431, height: 279},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.vehicle_monster_truck_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 40, y: 101, width: 431, height: 277},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  helicopter: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_helicopter_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 40, y: 142, width: 392, height: 235},
      anchor: 'center',
    },
    other: {
      imageUrl: ASSETS_MANIFEST.vehicle_helicopter_other,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 40, y: 138, width: 397, height: 241},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  plane: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_plane_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 47, y: 157, width: 425, height: 201},
      anchor: 'center',
    },
    other: {
      imageUrl: ASSETS_MANIFEST.vehicle_plane_other,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 45, y: 156, width: 427, height: 202},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  apple: {
    idle: {
      imageUrl: ASSETS_MANIFEST.apple_orb_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 71, y: 40, width: 377, height: 409},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  citrus: {
    idle: {
      imageUrl: ASSETS_MANIFEST.citrus_orb_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 43, y: 47, width: 429, height: 418},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  berry: {
    idle: {
      imageUrl: ASSETS_MANIFEST.target_orb_magenta_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 59, y: 40, width: 394, height: 405},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  coconut: {
    idle: {
      imageUrl: ASSETS_MANIFEST.coconut_boost_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 42, y: 45, width: 430, height: 424},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  bomb: {
    idle: {
      imageUrl: ASSETS_MANIFEST.bomb_orb_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 12,
      loop: true,
      contentBox: {x: 125, y: 40, width: 264, height: 366},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  // Level 2 Egypt Desert Vehicles (all face right, exact read_assets_metadata bounds)
  camel: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_camel_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 71, y: 81, width: 401, height: 363},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.vehicle_camel_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 54, y: 94, width: 418, height: 342},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  atv: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_atv_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 45, y: 54, width: 427, height: 328},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.vehicle_atv_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 40, y: 97, width: 388, height: 258},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  jeep: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_jeep_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 49, y: 143, width: 423, height: 210},
      anchor: 'grounded',
    },
    run: {
      imageUrl: ASSETS_MANIFEST.vehicle_jeep_run,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 48, y: 144, width: 424, height: 208},
      anchor: 'grounded',
    },
  } satisfies Record<string, SpriteActionConfig>,

  desert_helicopter: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_desert_helicopter_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 40, y: 147, width: 395, height: 210},
      anchor: 'center',
    },
    other: {
      imageUrl: ASSETS_MANIFEST.vehicle_desert_helicopter_other,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 40, y: 148, width: 391, height: 208},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  desert_plane: {
    idle: {
      imageUrl: ASSETS_MANIFEST.vehicle_desert_plane_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 14,
      loop: true,
      contentBox: {x: 55, y: 174, width: 417, height: 161},
      anchor: 'center',
    },
    other: {
      imageUrl: ASSETS_MANIFEST.vehicle_desert_plane_other,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 16,
      loop: true,
      contentBox: {x: 56, y: 174, width: 416, height: 161},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  // Level 2 Egypt Desert Food Boost Pickups
  water: {
    idle: {
      imageUrl: ASSETS_MANIFEST.pickup_water_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 94, y: 38, width: 325, height: 431},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  dates: {
    idle: {
      imageUrl: ASSETS_MANIFEST.pickup_dates_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 105, y: 38, width: 302, height: 432},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  chicken: {
    idle: {
      imageUrl: ASSETS_MANIFEST.pickup_chicken_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 40, y: 157, width: 374, height: 313},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,

  mango: {
    idle: {
      imageUrl: ASSETS_MANIFEST.pickup_mango_idle,
      totalFrames: 16,
      frameWidth: 512,
      frameHeight: 512,
      fps: 8,
      loop: true,
      contentBox: {x: 78, y: 38, width: 385, height: 430},
      anchor: 'center',
    },
  } satisfies Record<string, SpriteActionConfig>,
};

export type VehicleId =
  | 'foot'
  | 'cycle'
  | 'bike'
  | 'car'
  | 'truck'
  | 'helicopter'
  | 'plane'
  | 'camel'
  | 'atv'
  | 'jeep'
  | 'desert_helicopter'
  | 'desert_plane';

export interface VehicleSpec {
  readonly id: VehicleId;
  readonly keyDigit: string;
  readonly name: string;
  readonly shortName: string;
  readonly unlockMeters: number;
  readonly maxHp: number;
  readonly speedMult: number;
  readonly jumpVel: number;
  readonly isFlying: boolean;
  readonly canCrushBoar: boolean;
  readonly canCrushBull: boolean;
  readonly firePattern: 'single' | 'twin_angle' | 'twin_cannon';
  readonly drawW: number;
  readonly drawH: number;
  readonly hitboxW: number;
  readonly hitboxH: number;
  readonly muzzleOffsetX: number;
  readonly muzzleOffsetY: number;
  readonly thumbUrl: string;
  readonly accent: string;
  readonly perk: string;
  /** True if the run spritesheet strip was generated facing left (needs flipX when facing right). */
  readonly flipRunWhenRight?: boolean;
}

export const VEHICLES: readonly VehicleSpec[] = [
  {
    id: 'foot',
    keyDigit: '1',
    name: 'On Foot',
    shortName: 'Foot',
    unlockMeters: 0,
    maxHp: 5,
    speedMult: 1.0,
    jumpVel: 780,
    isFlying: false,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'single',
    drawW: 84,
    drawH: 112,
    hitboxW: 48,
    hitboxH: 92,
    muzzleOffsetX: 30,
    muzzleOffsetY: -50,
    thumbUrl: ASSETS_MANIFEST.survivor_hero_idle,
    accent: '#84cc16',
    perk: 'Nimble Jump',
  },
  {
    id: 'cycle',
    keyDigit: '2',
    name: 'Cycle',
    shortName: 'Cycle',
    unlockMeters: 50,
    maxHp: 5,
    speedMult: 1.35,
    jumpVel: 830,
    isFlying: false,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'single',
    drawW: 114,
    drawH: 104,
    hitboxW: 72,
    hitboxH: 88,
    muzzleOffsetX: 32,
    muzzleOffsetY: -56,
    thumbUrl: ASSETS_MANIFEST.vehicle_cycle_run,
    accent: '#2dd4bf',
    perk: '1.35x Hop',
  },
  {
    id: 'bike',
    keyDigit: '3',
    name: 'Bike',
    shortName: 'Bike',
    unlockMeters: 150,
    maxHp: 6,
    speedMult: 1.65,
    jumpVel: 920,
    isFlying: false,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'single',
    drawW: 128,
    drawH: 98,
    hitboxW: 84,
    hitboxH: 82,
    muzzleOffsetX: 36,
    muzzleOffsetY: -54,
    thumbUrl: ASSETS_MANIFEST.vehicle_bike_run,
    accent: '#fbbf24',
    perk: 'Turbo Jump',
  },
  {
    id: 'car',
    keyDigit: '4',
    name: 'Car',
    shortName: 'Car',
    unlockMeters: 280,
    maxHp: 7,
    speedMult: 1.9,
    jumpVel: 780,
    isFlying: false,
    canCrushBoar: true,
    canCrushBull: false,
    firePattern: 'single',
    drawW: 162,
    drawH: 96,
    hitboxW: 126,
    hitboxH: 76,
    muzzleOffsetX: 48,
    muzzleOffsetY: -56,
    thumbUrl: ASSETS_MANIFEST.vehicle_car_idle,
    accent: '#f87171',
    perk: 'Rams Pigs',
    flipRunWhenRight: true,
  },
  {
    id: 'truck',
    keyDigit: '5',
    name: 'Monster Truck',
    shortName: 'Truck',
    unlockMeters: 420,
    maxHp: 9,
    speedMult: 2.0,
    jumpVel: 810,
    isFlying: false,
    canCrushBoar: true,
    canCrushBull: true,
    firePattern: 'single',
    drawW: 184,
    drawH: 120,
    hitboxW: 146,
    hitboxH: 102,
    muzzleOffsetX: 52,
    muzzleOffsetY: -78,
    thumbUrl: ASSETS_MANIFEST.vehicle_monster_truck_run,
    accent: '#60a5fa',
    perk: 'Crushes All',
  },
  {
    id: 'helicopter',
    keyDigit: '6',
    name: 'Helicopter',
    shortName: 'Heli',
    unlockMeters: 580,
    maxHp: 8,
    speedMult: 1.85,
    jumpVel: 0,
    isFlying: true,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'twin_angle',
    drawW: 170,
    drawH: 102,
    hitboxW: 118,
    hitboxH: 66,
    muzzleOffsetX: 58,
    muzzleOffsetY: 6,
    thumbUrl: ASSETS_MANIFEST.vehicle_helicopter_idle,
    accent: '#34d399',
    perk: 'Sky Flight',
  },
  {
    id: 'plane',
    keyDigit: '7',
    name: 'Plane',
    shortName: 'Plane',
    unlockMeters: 760,
    maxHp: 8,
    speedMult: 2.3,
    jumpVel: 0,
    isFlying: true,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'twin_cannon',
    drawW: 178,
    drawH: 84,
    hitboxW: 126,
    hitboxH: 54,
    muzzleOffsetX: 66,
    muzzleOffsetY: 4,
    thumbUrl: ASSETS_MANIFEST.vehicle_plane_idle,
    accent: '#ffe27a',
    perk: 'Dogfighter',
  },
];

export const VEHICLES_L2: readonly VehicleSpec[] = [
  VEHICLES[0], // Shared nimble On-Foot Survivor
  {
    id: 'camel',
    keyDigit: '2',
    name: 'Camel',
    shortName: 'Camel',
    unlockMeters: 50,
    maxHp: 5,
    speedMult: 1.35,
    jumpVel: 845,
    isFlying: false,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'single',
    drawW: 124,
    drawH: 108,
    hitboxW: 78,
    hitboxH: 92,
    muzzleOffsetX: 34,
    muzzleOffsetY: -62,
    thumbUrl: ASSETS_MANIFEST.vehicle_camel_run,
    accent: '#fde047',
    perk: 'Dune Stride',
  },
  {
    id: 'atv',
    keyDigit: '3',
    name: 'ATV',
    shortName: 'ATV',
    unlockMeters: 150,
    maxHp: 6,
    speedMult: 1.65,
    jumpVel: 930,
    isFlying: false,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'single',
    drawW: 136,
    drawH: 98,
    hitboxW: 90,
    hitboxH: 82,
    muzzleOffsetX: 40,
    muzzleOffsetY: -56,
    thumbUrl: ASSETS_MANIFEST.vehicle_atv_run,
    accent: '#fbbf24',
    perk: 'Dune Turbo',
  },
  {
    id: 'jeep',
    keyDigit: '4',
    name: 'Jeep',
    shortName: 'Jeep',
    unlockMeters: 300,
    maxHp: 8,
    speedMult: 1.9,
    jumpVel: 800,
    isFlying: false,
    canCrushBoar: true,
    canCrushBull: true,
    firePattern: 'single',
    drawW: 176,
    drawH: 88,
    hitboxW: 140,
    hitboxH: 76,
    muzzleOffsetX: 52,
    muzzleOffsetY: -54,
    thumbUrl: ASSETS_MANIFEST.vehicle_jeep_run,
    accent: '#f59e0b',
    perk: 'Crushes All',
  },
  {
    id: 'desert_helicopter',
    keyDigit: '5',
    name: 'Helicopter',
    shortName: 'Heli',
    unlockMeters: 500,
    maxHp: 8,
    speedMult: 1.9,
    jumpVel: 0,
    isFlying: true,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'twin_angle',
    drawW: 178,
    drawH: 96,
    hitboxW: 124,
    hitboxH: 64,
    muzzleOffsetX: 60,
    muzzleOffsetY: 6,
    thumbUrl: ASSETS_MANIFEST.vehicle_desert_helicopter_idle,
    accent: '#5eead4',
    perk: 'Pyramid Flight',
  },
  {
    id: 'desert_plane',
    keyDigit: '6',
    name: 'Plane',
    shortName: 'Plane',
    unlockMeters: 720,
    maxHp: 8,
    speedMult: 2.35,
    jumpVel: 0,
    isFlying: true,
    canCrushBoar: false,
    canCrushBull: false,
    firePattern: 'twin_cannon',
    drawW: 196,
    drawH: 76,
    hitboxW: 136,
    hitboxH: 52,
    muzzleOffsetX: 70,
    muzzleOffsetY: 4,
    thumbUrl: ASSETS_MANIFEST.vehicle_desert_plane_idle,
    accent: '#fef08a',
    perk: 'Sun Dogfighter',
  },
];

export function getLevelVehicles(level: LevelId): readonly VehicleSpec[] {
  return level === 2 ? VEHICLES_L2 : VEHICLES;
}

const ALL_VEHICLE_SPECS: readonly VehicleSpec[] = [
  ...VEHICLES,
  ...VEHICLES_L2.slice(1),
];

export const VEHICLE_MAP: Record<VehicleId, VehicleSpec> = ALL_VEHICLE_SPECS.reduce(
  (acc, v) => {
    acc[v.id] = v;
    return acc;
  },
  {} as Record<VehicleId, VehicleSpec>,
);

export type WeaponId = 'crossbow' | 'gun';

export interface WeaponSpec {
  readonly id: WeaponId;
  readonly label: string;
  readonly shortLabel: string;
  readonly damage: number;
  readonly cooldownSec: number;
  readonly projectileSpeed: number;
  readonly pierce: number;
  readonly color: string;
  readonly coreColor: string;
}

export const WEAPONS: Record<WeaponId, WeaponSpec> = {
  crossbow: {
    id: 'crossbow',
    label: 'Crossbow',
    shortLabel: 'X-BOW',
    damage: 2,
    cooldownSec: 0.27,
    projectileSpeed: 980,
    pierce: 2,
    color: '#38bdf8',
    coreColor: '#fff7e6',
  },
  gun: {
    id: 'gun',
    label: 'Rapid Gun',
    shortLabel: 'GUN',
    damage: 1,
    cooldownSec: 0.13,
    projectileSpeed: 1180,
    pierce: 1,
    color: '#facc15',
    coreColor: '#fff7e6',
  },
};

export type FruitPickupType =
  | 'apple'
  | 'citrus'
  | 'berry'
  | 'coconut'
  | 'water'
  | 'dates'
  | 'chicken'
  | 'mango';

export interface FruitPickupSpec {
  readonly id: FruitPickupType;
  readonly label: string;
  readonly shortBadge: string;
  readonly color: string;
  readonly glow: string;
  readonly drawSize: number;
  readonly effect: 'heal' | 'rapid' | 'power' | 'shield';
}

export const LEVEL_PICKUPS: Record<LevelId, readonly FruitPickupType[]> = {
  1: ['apple', 'citrus', 'berry', 'coconut'],
  2: ['water', 'dates', 'chicken', 'mango'],
};

export const FRUIT_PICKUPS: Record<FruitPickupType, FruitPickupSpec> = {
  // Level 1 Forest Fruits
  apple: {
    id: 'apple',
    label: 'Apple (+1 HP)',
    shortBadge: '+1 HP!',
    color: '#ef4444',
    glow: 'rgba(239, 68, 68, 0.45)',
    drawSize: 52,
    effect: 'heal',
  },
  citrus: {
    id: 'citrus',
    label: 'Citrus (Rapid Fire)',
    shortBadge: 'RAPID FIRE!',
    color: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.5)',
    drawSize: 52,
    effect: 'rapid',
  },
  berry: {
    id: 'berry',
    label: 'Berry (Power Shot)',
    shortBadge: '+150 POWER!',
    color: '#d946ef',
    glow: 'rgba(217, 70, 239, 0.5)',
    drawSize: 52,
    effect: 'power',
  },
  coconut: {
    id: 'coconut',
    label: 'Coconut (Shield+Speed)',
    shortBadge: 'SHIELD+SPD!',
    color: '#2dd4bf',
    glow: 'rgba(45, 212, 191, 0.52)',
    drawSize: 54,
    effect: 'shield',
  },
  // Level 2 Egypt Desert Food Boosts
  water: {
    id: 'water',
    label: 'Water (+1 HP)',
    shortBadge: '+1 HP WATER!',
    color: '#38bdf8',
    glow: 'rgba(56, 189, 248, 0.48)',
    drawSize: 54,
    effect: 'heal',
  },
  dates: {
    id: 'dates',
    label: 'Dates (Rapid Fire)',
    shortBadge: 'TURBO DATES!',
    color: '#f59e0b',
    glow: 'rgba(245, 158, 11, 0.52)',
    drawSize: 54,
    effect: 'rapid',
  },
  chicken: {
    id: 'chicken',
    label: 'Chicken (+150 & Damage)',
    shortBadge: 'CHICKEN POWER!',
    color: '#fb923c',
    glow: 'rgba(251, 146, 60, 0.54)',
    drawSize: 56,
    effect: 'power',
  },
  mango: {
    id: 'mango',
    label: 'Mango (Shield+Speed)',
    shortBadge: 'MANGO SHIELD!',
    color: '#fde047',
    glow: 'rgba(253, 224, 71, 0.55)',
    drawSize: 54,
    effect: 'shield',
  },
};
