import {
  FRUIT_PICKUPS,
  FruitPickupType,
  getConfig,
  getLevelVehicles,
  LEVEL_META,
  LEVEL_PICKUPS,
  LevelId,
  SPRITE_CONFIGS,
  VEHICLE_MAP,
  VehicleId,
  VEHICLES,
  WeaponId,
  WEAPONS,
} from './constants';
import {SpriteAnimationState, SpriteRenderer} from './SpriteRenderer';
import {approach, shapeAxis, shapeStick, TouchState} from './TouchControls';
import {drawBackground, gameAudio, InputSnapshot} from './utils/helper';

export interface SpriteBank {
  survivor: SpriteRenderer;
  wild_boar: SpriteRenderer;
  charging_bull: SpriteRenderer;
  enemy_bomber: SpriteRenderer;
  cycle: SpriteRenderer;
  bike: SpriteRenderer;
  car: SpriteRenderer;
  truck: SpriteRenderer;
  helicopter: SpriteRenderer;
  plane: SpriteRenderer;
  camel: SpriteRenderer;
  atv: SpriteRenderer;
  jeep: SpriteRenderer;
  desert_helicopter: SpriteRenderer;
  desert_plane: SpriteRenderer;
  apple: SpriteRenderer;
  citrus: SpriteRenderer;
  berry: SpriteRenderer;
  coconut: SpriteRenderer;
  water: SpriteRenderer;
  dates: SpriteRenderer;
  chicken: SpriteRenderer;
  mango: SpriteRenderer;
  bomb: SpriteRenderer;
}

export function createSpriteBank(): SpriteBank {
  return {
    survivor: new SpriteRenderer(SPRITE_CONFIGS.survivor),
    wild_boar: new SpriteRenderer(SPRITE_CONFIGS.wild_boar),
    charging_bull: new SpriteRenderer(SPRITE_CONFIGS.charging_bull),
    enemy_bomber: new SpriteRenderer(SPRITE_CONFIGS.enemy_bomber),
    cycle: new SpriteRenderer(SPRITE_CONFIGS.cycle),
    bike: new SpriteRenderer(SPRITE_CONFIGS.bike),
    car: new SpriteRenderer(SPRITE_CONFIGS.car),
    truck: new SpriteRenderer(SPRITE_CONFIGS.truck),
    helicopter: new SpriteRenderer(SPRITE_CONFIGS.helicopter),
    plane: new SpriteRenderer(SPRITE_CONFIGS.plane),
    camel: new SpriteRenderer(SPRITE_CONFIGS.camel),
    atv: new SpriteRenderer(SPRITE_CONFIGS.atv),
    jeep: new SpriteRenderer(SPRITE_CONFIGS.jeep),
    desert_helicopter: new SpriteRenderer(SPRITE_CONFIGS.desert_helicopter),
    desert_plane: new SpriteRenderer(SPRITE_CONFIGS.desert_plane),
    apple: new SpriteRenderer(SPRITE_CONFIGS.apple),
    citrus: new SpriteRenderer(SPRITE_CONFIGS.citrus),
    berry: new SpriteRenderer(SPRITE_CONFIGS.berry),
    coconut: new SpriteRenderer(SPRITE_CONFIGS.coconut),
    water: new SpriteRenderer(SPRITE_CONFIGS.water),
    dates: new SpriteRenderer(SPRITE_CONFIGS.dates),
    chicken: new SpriteRenderer(SPRITE_CONFIGS.chicken),
    mango: new SpriteRenderer(SPRITE_CONFIGS.mango),
    bomb: new SpriteRenderer(SPRITE_CONFIGS.bomb),
  };
}

export interface HudSnapshot {
  level: LevelId;
  levelName: string;
  hp: number;
  maxHp: number;
  hasShield: boolean;
  distanceM: number;
  targetDistanceM: number;
  endlessMode: boolean;
  score: number;
  bestScore: number;
  newBest: boolean;
  planesDown: number;
  beastsDefeated: number;
  fruitsEaten: number;
  bombsShot: number;
  activeVehicle: VehicleId;
  unlockedVehicles: VehicleId[];
  totalUnlockableVehicles: number;
  isFlying: boolean;
  activeWeapon: WeaponId;
  rapidFireSec: number;
  powerShotSec: number;
  speedBoostSec: number;
  unlockToast: {vehicleId: VehicleId; title: string; subtitle: string} | null;
  launchText: string;
  nextUnlockLabel: string;
  nextUnlockPct: number;
}

export interface EngineCallbacks {
  onHudUpdate: (snapshot: HudSnapshot) => void;
  onScoreChange: (score: number) => void;
  onLevelComplete: (snapshot: HudSnapshot) => void;
  onVictory: (snapshot: HudSnapshot) => void;
  onGameOver: (snapshot: HudSnapshot) => void;
}

interface Projectile {
  x: number;
  y: number;
  vx: number;
  vy: number;
  weapon: WeaponId;
  damage: number;
  pierceLeft: number;
  hitIds: number[];
  life: number;
  radius: number;
  powered: boolean;
}

type GroundEnemyKind = 'boar' | 'bull';

interface GroundEnemy {
  id: number;
  kind: GroundEnemyKind;
  x: number;
  y: number; // ground contact Y
  vx: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  telegraphTimer: number;
  telegraphDone: boolean;
  drawW: number;
  drawH: number;
  hitboxW: number;
  hitboxH: number;
  anim: SpriteAnimationState;
}

interface BomberPlane {
  id: number;
  x: number;
  y: number;
  vx: number;
  hp: number;
  maxHp: number;
  hitFlash: number;
  bobPhase: number;
  dropCooldown: number;
  warnTimer: number;
  bombsDropped: number;
  maxBombs: number;
  drawW: number;
  drawH: number;
  hitboxW: number;
  hitboxH: number;
  anim: SpriteAnimationState;
}

interface FallingBomb {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetX: number;
  radius: number;
  anim: SpriteAnimationState;
  spin: number;
}

interface FruitItem {
  id: number;
  type: FruitPickupType;
  x: number;
  y: number;
  baseY: number;
  vx: number;
  vy: number;
  bobPhase: number;
  falling: boolean;
  anim: SpriteAnimationState;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  gravity: number;
}

interface ShockRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
}

interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

interface MuzzleFlash {
  x: number;
  y: number;
  angle: number;
  color: string;
  life: number;
  maxLife: number;
}

const WORLD_W = 1376;
const WORLD_H = 768;
const MIN_PLAYER_X = 115;
const MAX_PLAYER_X = 760;
const PLAYER_HOME_X = 285;
const MAX_PARTICLES = 180;

export class AdventureEngine {
  private sprites: SpriteBank;
  private bestScore = 0;
  private startedBest = 0;
  private newBest = false;

  // Run state
  private currentLevel: LevelId = 1;
  private score = 0;
  private distancePx = 0;
  private scrollX = 0;
  private elapsedSec = 0;
  private launchTimer = 0;
  private victoryTriggered = false;
  private endlessMode = false;
  private planesDown = 0;
  private beastsDefeated = 0;
  private fruitsEaten = 0;
  private bombsShot = 0;
  private dustMotes: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    alpha: number;
  }> = [];

  // Player state
  private playerX = PLAYER_HOME_X;
  private playerY = 642; // bottom center on ground, or center when flying
  private playerVx = 0;
  private playerVy = 0;
  private playerGrounded = true;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private hp = 5;
  private maxHp = 5;
  private hasShield = false;
  private invulnTimer = 0;
  private playerHitFlash = 0;
  private shootAnimTimer = 0;
  private playerAnim: SpriteAnimationState = {
    currentAction: 'run',
    currentFrame: 0,
    timer: 0,
  };

  // Vehicle & Weapons
  private activeVehicle: VehicleId = 'foot';
  private unlockedVehicles: Set<VehicleId> = new Set(['foot']);
  private activeWeapon: WeaponId = 'crossbow';
  private fireCooldown = 0;
  private recoilAmt = 0;
  private rapidFireSec = 0;
  private powerShotSec = 0;
  private speedBoostSec = 0;
  private unlockToast: {
    vehicleId: VehicleId;
    title: string;
    subtitle: string;
    timer: number;
  } | null = null;

  // Aiming
  private lastPointerX = 0;
  private lastPointerY = 0;
  private usingMouseAim = false;
  private mouseIdleTimer = 0;
  private aimX = 760;
  private aimY = 480;
  private lockedTargetType: 'none' | 'bomb' | 'plane' | 'beast' = 'none';

  // Keyboard extras (tracked cleanly outside useInput defaults)
  private fireKeyHeld = false;
  private jumpPressedThisStep = false;
  private prevUpHeld = false;
  private prevConfirmHeld = false;

  // Spawners
  private nextEntityId = 1;
  private groundSpawnTimer = 1.6;
  private bomberSpawnTimer = 4.2;
  private fruitSpawnTimer = 2.6;
  private groundWaveCount = 0;

  // Entities
  private projectiles: Projectile[] = [];
  private groundEnemies: GroundEnemy[] = [];
  private bombers: BomberPlane[] = [];
  private bombs: FallingBomb[] = [];
  private fruits: FruitItem[] = [];
  private particles: Particle[] = [];
  private rings: ShockRing[] = [];
  private floatingTexts: FloatingText[] = [];
  private flashes: MuzzleFlash[] = [];

  // Juice
  private shakeTimer = 0;
  private shakeIntensity = 0;
  private hitStopTimer = 0;
  private flashOverlayAlpha = 0;
  private flashOverlayColor = '#fff7e6';
  private hudSyncTimer = 0;
  private stepDustTimer = 0;
  private wingTrailTimer = 0;
  private scoreBroadcast = 0;

  // Demo ambient scene
  private demoBoarX = 1120;
  private demoBomberX = 1240;
  private demoTime = 0;

  constructor(sprites: SpriteBank, initialBestScore: number) {
    this.sprites = sprites;
    this.bestScore = Math.max(0, Math.floor(initialBestScore));
    this.startedBest = this.bestScore;
    this.seedDustMotes();
    this.setupDemo(1);
  }

  private seedDustMotes(): void {
    this.dustMotes = [];
    for (let i = 0; i < 38; i++) {
      this.dustMotes.push({
        x: Math.random() * WORLD_W,
        y: 60 + Math.random() * 640,
        vx: -(70 + Math.random() * 115),
        vy: -12 + Math.random() * 34,
        size: 3 + Math.floor(Math.random() * 4),
        alpha: 0.25 + Math.random() * 0.5,
      });
    }
  }

  public getLevel(): LevelId {
    return this.currentLevel;
  }

  public setPreviewLevel(level: LevelId): void {
    this.currentLevel = level;
    this.setupDemo(level);
  }

  public getBestScore(): number {
    return this.bestScore;
  }

  public getStartedBest(): number {
    return this.startedBest;
  }

  public setFireKeyHeld(held: boolean): void {
    this.fireKeyHeld = held;
  }

  public queueJump(): void {
    this.jumpPressedThisStep = true;
  }

  public swapWeapon(): void {
    this.activeWeapon = this.activeWeapon === 'crossbow' ? 'gun' : 'crossbow';
    gameAudio.playCrispClick();
    this.addFloatingText(
      this.playerX,
      this.getPlayerCenterY() - 56,
      this.activeWeapon === 'crossbow' ? 'CROSSBOW!' : 'RAPID GUN!',
      WEAPONS[this.activeWeapon].color,
      1.0,
    );
  }

  public selectVehicle(id: VehicleId, silent = false): boolean {
    if (!this.unlockedVehicles.has(id)) return false;
    if (this.activeVehicle === id) return true;

    const prevSpec = VEHICLE_MAP[this.activeVehicle];
    const nextSpec = VEHICLE_MAP[id];
    const groundY = getConfig('groundY');

    // Preserve visual center position neatly across ground/flight swaps
    const prevCenterY = prevSpec.isFlying
      ? this.playerY
      : this.playerY - prevSpec.hitboxH / 2;

    this.activeVehicle = id;

    // Upgrade maxHp generously (healing up by any max HP increase!)
    const hpGain = Math.max(0, nextSpec.maxHp - prevSpec.maxHp);
    this.maxHp = nextSpec.maxHp;
    this.hp = Math.min(this.maxHp, Math.max(1, this.hp + hpGain));

    if (nextSpec.isFlying) {
      this.playerY = Math.max(
        getConfig('skyMinY') + 40,
        Math.min(groundY - 120, prevCenterY - 40),
      );
      this.playerVy = -140;
      this.playerGrounded = false;
    } else {
      if (prevSpec.isFlying) {
        // Gentle air drop onto trail with brief grace shield
        this.playerY = Math.min(groundY, prevCenterY + nextSpec.hitboxH / 2);
        this.playerVy = 0;
        this.playerGrounded = this.playerY >= groundY - 1;
        this.invulnTimer = Math.max(this.invulnTimer, 0.8);
      } else {
        this.playerY = Math.min(groundY, this.playerY);
      }
    }

    this.playerAnim = {
      currentAction: nextSpec.isFlying ? 'other' : 'run',
      currentFrame: 0,
      timer: 0,
    };

    // Celebratory swap burst
    this.spawnRing(
      this.playerX,
      this.getPlayerCenterY(),
      nextSpec.drawW * 0.8,
      nextSpec.accent,
      0.32,
    );
    this.spawnBurst(
      this.playerX,
      this.getPlayerCenterY(),
      14,
      nextSpec.accent,
      260,
    );
    if (!silent) {
      gameAudio.playConfirmSelect();
      this.addFloatingText(
        this.playerX,
        this.getPlayerCenterY() - 62,
        nextSpec.name.toUpperCase(),
        nextSpec.accent,
        1.1,
      );
    }
    return true;
  }

  public cycleUnlockedVehicle(): void {
    const levelVehicles = getLevelVehicles(this.currentLevel);
    const unlocked = levelVehicles
      .filter((v) => this.unlockedVehicles.has(v.id))
      .map((v) => v.id);
    if (unlocked.length <= 1) return;
    const idx = unlocked.indexOf(this.activeVehicle);
    const nextId = unlocked[(idx + 1) % unlocked.length];
    this.selectVehicle(nextId);
  }

  public setupDemo(level: LevelId = this.currentLevel): void {
    const groundY = getConfig('groundY');
    this.currentLevel = level;
    this.activeVehicle = level === 2 ? 'camel' : 'foot';
    this.playerX = 320;
    this.playerY = groundY;
    this.playerGrounded = true;
    this.elapsedSec = 0;
    this.playerAnim = {currentAction: 'run', currentFrame: 0, timer: 0};
    this.demoBoarX = 1090;
    this.demoBomberX = 1220;
    this.projectiles = [];
    this.groundEnemies = [];
    this.bombers = [];
    this.bombs = [];
    this.fruits = [];
    this.particles = [];
    this.rings = [];
    this.floatingTexts = [];
    this.flashes = [];
    this.unlockToast = null;
    this.launchTimer = 0;
  }

  public startNewRun(level: LevelId = 1, carryScore = 0): void {
    const groundY = getConfig('groundY');
    this.currentLevel = level;
    this.score = Math.max(0, Math.round(carryScore));
    this.scoreBroadcast = this.score;
    this.startedBest = this.bestScore;
    this.newBest = false;
    this.distancePx = 0;
    this.scrollX = 0;
    this.elapsedSec = 0;
    this.launchTimer = getConfig('launchCountdownSec');
    this.victoryTriggered = false;
    this.endlessMode = false;
    this.planesDown = 0;
    this.beastsDefeated = 0;
    this.fruitsEaten = 0;
    this.bombsShot = 0;

    this.activeVehicle = 'foot';
    this.unlockedVehicles = new Set(['foot']);
    this.activeWeapon = 'crossbow';
    this.fireCooldown = 0;
    this.recoilAmt = 0;
    this.rapidFireSec = 0;
    this.powerShotSec = 0;
    this.speedBoostSec = 0;
    this.unlockToast = null;

    this.playerX = PLAYER_HOME_X;
    this.playerY = groundY;
    this.playerVx = 0;
    this.playerVy = 0;
    this.playerGrounded = true;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.hp = VEHICLE_MAP.foot.maxHp;
    this.maxHp = VEHICLE_MAP.foot.maxHp;
    this.hasShield = false;
    this.invulnTimer = 0;
    this.playerHitFlash = 0;
    this.shootAnimTimer = 0;
    this.playerAnim = {currentAction: 'idle', currentFrame: 0, timer: 0};

    this.fireKeyHeld = false;
    this.jumpPressedThisStep = false;
    this.prevUpHeld = false;
    this.prevConfirmHeld = false;
    this.usingMouseAim = false;
    this.mouseIdleTimer = 0;

    this.groundSpawnTimer = level === 2 ? 0.95 : 1.1;
    this.bomberSpawnTimer = level === 2 ? 3.0 : 3.5;
    this.fruitSpawnTimer = level === 2 ? 1.8 : 2.0;
    this.groundWaveCount = 0;

    this.projectiles = [];
    this.groundEnemies = [];
    this.bombers = [];
    this.bombs = [];
    this.fruits = [];
    this.particles = [];
    this.rings = [];
    this.floatingTexts = [];
    this.flashes = [];
    this.shakeTimer = 0;
    this.shakeIntensity = 0;
    this.hitStopTimer = 0;
    this.flashOverlayAlpha = 0;
    this.hudSyncTimer = 0;

    // Seed an inviting opening sightline: biome heal pickup + approaching boar!
    const openingPickup: FruitPickupType = level === 2 ? 'water' : 'apple';
    this.spawnFruit(openingPickup, 780, groundY - 68, false);
    if (level === 2) {
      this.spawnFruit('mango', 1080, groundY - 125, false);
    }
    this.spawnGroundEnemy('boar', WORLD_W + 60);
  }

  public continueEndless(): void {
    this.endlessMode = true;
    this.invulnTimer = Math.max(this.invulnTimer, 1.0);
    this.addFloatingText(
      this.playerX + 40,
      this.getPlayerCenterY() - 60,
      this.currentLevel === 2 ? 'ENDLESS DESERT!' : 'ENDLESS PATROL!',
      this.currentLevel === 2 ? '#fde047' : '#ffe27a',
      1.35,
    );
  }

  public updateDemo(dt: number): void {
    this.demoTime += dt;
    this.scrollX += (this.currentLevel === 2 ? 128 : 110) * dt;
    this.demoBoarX -= (this.currentLevel === 2 ? 215 : 195) * dt;
    if (this.demoBoarX < -160) this.demoBoarX = WORLD_W + 140;
    this.demoBomberX -= (this.currentLevel === 2 ? 168 : 150) * dt;
    if (this.demoBomberX < -220) this.demoBomberX = WORLD_W + 220;

    if (this.currentLevel === 2) {
      this.updateDustMotes(dt);
      this.playerAnim = this.sprites.camel.getNextState(this.playerAnim, dt);
    } else {
      this.playerAnim = this.sprites.survivor.getNextState(this.playerAnim, dt);
    }
  }

  private updateDustMotes(dt: number): void {
    for (const m of this.dustMotes) {
      m.x += m.vx * dt;
      m.y += m.vy * dt + Math.sin(this.demoTime * 1.8 + m.x * 0.01) * 10 * dt;
      if (m.x < -12) {
        m.x = WORLD_W + 12;
        m.y = 60 + Math.random() * 640;
      }
      if (m.y < 20) m.y = WORLD_H - 40;
      if (m.y > WORLD_H - 10) m.y = 40;
    }
  }

  public update(
    dt: number,
    input: InputSnapshot,
    touch: TouchState,
    assistOn: boolean,
    callbacks: EngineCallbacks,
  ): void {
    const safeDt = Math.min(0.05, Math.max(0, dt));

    // Brief hit-stop freeze for juicy explosions & crushes
    if (this.hitStopTimer > 0) {
      this.hitStopTimer = Math.max(0, this.hitStopTimer - safeDt);
      this.updateShakeAndOverlay(safeDt);
      return;
    }

    this.updateShakeAndOverlay(safeDt);

    // Handle post-start READY / GO! launch countdown
    if (this.launchTimer > 0) {
      this.launchTimer = Math.max(0, this.launchTimer - safeDt);
      if (this.currentLevel === 2) this.updateDustMotes(safeDt);
      this.playerAnim = this.getActivePlayerRenderer().getNextState(
        this.playerAnim,
        safeDt,
      );
      // Allow early release after 0.6s if player presses move/fire/jump
      const earlyInput =
        input.actions.right ||
        input.actions.left ||
        input.actions.up ||
        input.actions.confirm ||
        this.fireKeyHeld ||
        touch.stickActive ||
        touch.held.fire ||
        (touch.taps.jump ?? 0) > 0;
      if (this.launchTimer < getConfig('launchCountdownSec') - 0.6 && earlyInput) {
        this.launchTimer = 0;
      }
      this.hudSyncTimer += safeDt;
      if (this.hudSyncTimer >= 0.05 || this.launchTimer === 0) {
        this.hudSyncTimer = 0;
        callbacks.onHudUpdate(this.getHudSnapshot());
      }
      return;
    }

    this.elapsedSec += safeDt;
    if (this.currentLevel === 2) {
      this.updateDustMotes(safeDt);
    }
    const spec = VEHICLE_MAP[this.activeVehicle];
    const groundY = getConfig('groundY');
    const skyMinY = getConfig('skyMinY');
    const levelSpeedBoost = this.currentLevel === 2 ? 1.1 : 1.0;
    const enemySpeedScale =
      (assistOn ? getConfig('assistEnemySpeedScale') : 1) * levelSpeedBoost;
    const pickupScale = assistOn ? getConfig('assistPickupBonus') : 1;

    // Timers
    if (this.invulnTimer > 0) this.invulnTimer = Math.max(0, this.invulnTimer - safeDt);
    if (this.playerHitFlash > 0) this.playerHitFlash = Math.max(0, this.playerHitFlash - safeDt);
    if (this.shootAnimTimer > 0) this.shootAnimTimer = Math.max(0, this.shootAnimTimer - safeDt);
    if (this.fireCooldown > 0) this.fireCooldown = Math.max(0, this.fireCooldown - safeDt);
    if (this.recoilAmt > 0) this.recoilAmt = Math.max(0, this.recoilAmt - safeDt * 18);
    if (this.rapidFireSec > 0) this.rapidFireSec = Math.max(0, this.rapidFireSec - safeDt);
    if (this.powerShotSec > 0) this.powerShotSec = Math.max(0, this.powerShotSec - safeDt);
    if (this.speedBoostSec > 0) this.speedBoostSec = Math.max(0, this.speedBoostSec - safeDt);
    if (this.unlockToast) {
      this.unlockToast.timer -= safeDt;
      if (this.unlockToast.timer <= 0) this.unlockToast = null;
    }

    // Consume touch taps
    const jumpTap = (touch.taps.jump ?? 0) > 0;
    if (jumpTap) touch.taps.jump = 0;
    const swapTap = (touch.taps.swap ?? 0) > 0;
    if (swapTap) {
      touch.taps.swap = 0;
      this.swapWeapon();
    }

    // Movement Input (analog shaping for touch stick + crisp keyboard parity)
    const kbX = (input.actions.right ? 1 : 0) - (input.actions.left ? 1 : 0);
    const kbY = (input.actions.down ? 1 : 0) - (input.actions.up ? 1 : 0);
    const deadZone = getConfig('touchDeadZone');
    const expo = getConfig('touchSteerExpo');
    let targetMoveX = kbX;
    let targetMoveY = kbY;
    if (touch.stickActive) {
      if (spec.isFlying) {
        const shaped = shapeStick(touch.stickX, touch.stickY, deadZone, expo);
        targetMoveX = shaped.x;
        targetMoveY = shaped.y;
      } else {
        targetMoveX = shapeAxis(touch.stickX, deadZone, expo);
      }
    }

    const boostMult = this.speedBoostSec > 0 ? 1.3 : 1.0;
    const trailSpeed = getConfig('baseTrailSpeed') * spec.speedMult * boostMult;
    const forwardPace =
      targetMoveX < -0.1
        ? 0.42 // Backing up slows forward scroll gracefully while dodging
        : targetMoveX > 0.1
          ? 1.0 + 0.36 * targetMoveX
          : 0.92; // Steady brisk adventure advance along the sunlit trail!
    const currentScrollSpeed = trailSpeed * forwardPace;
    this.scrollX += currentScrollSpeed * safeDt;
    this.distancePx += currentScrollSpeed * safeDt;

    // Horizontal player screen-space positioning
    const playerMoveSpeedX = 340 + 130 * spec.speedMult;
    const desiredVx = targetMoveX * playerMoveSpeedX;
    const rate =
      Math.abs(targetMoveX) > 0.05
        ? getConfig('steerRate')
        : getConfig('steerReturnRate');
    this.playerVx = approach(this.playerVx, desiredVx, rate, safeDt);
    this.playerX += this.playerVx * safeDt;
    // Slight elastic settle toward comfortable left-third home position when idle
    if (Math.abs(targetMoveX) < 0.05 && !touch.stickActive) {
      this.playerX += (PLAYER_HOME_X - this.playerX) * Math.min(1, safeDt * 0.55);
    }
    this.playerX = Math.max(MIN_PLAYER_X, Math.min(MAX_PLAYER_X, this.playerX));

    // Jump edge detection (W / Up / Space / Touch Jump — Enter reserved for Fire!)
    const upEdge =
      (input.actions.up && !this.prevUpHeld) ||
      jumpTap ||
      this.jumpPressedThisStep;
    this.prevUpHeld = input.actions.up;
    this.prevConfirmHeld = false;
    this.jumpPressedThisStep = false;

    if (spec.isFlying) {
      // Smooth 2D Sky Flight (Helicopter & Plane)
      const flySpeedY = spec.id === 'plane' ? 490 : 410;
      const liftNudge = upEdge ? -1 : 0;
      const combinedY = Math.max(-1, Math.min(1, targetMoveY + liftNudge * 0.8));
      const targetVy = combinedY * flySpeedY;
      this.playerVy = approach(this.playerVy, targetVy, 12, safeDt);
      this.playerY += this.playerVy * safeDt;
      const minFlyY = skyMinY + spec.hitboxH / 2;
      const maxFlyY = groundY - spec.hitboxH / 2 - 12;
      if (this.playerY < minFlyY) {
        this.playerY = minFlyY;
        this.playerVy = Math.max(0, this.playerVy);
      } else if (this.playerY > maxFlyY) {
        this.playerY = maxFlyY;
        this.playerVy = Math.min(0, this.playerVy);
      }
      this.playerGrounded = false;

      // Subtle wingtip/rotor exhaust trail
      this.wingTrailTimer += safeDt;
      const isPlaneLike = spec.id === 'plane' || spec.id === 'desert_plane';
      if (this.wingTrailTimer >= (isPlaneLike ? 0.028 : 0.06)) {
        this.wingTrailTimer = 0;
        const trailColor =
          spec.id === 'desert_plane'
            ? '#fef08a'
            : spec.id === 'desert_helicopter'
              ? '#fde68a'
              : spec.id === 'plane'
                ? '#fff7e6'
                : '#a7f3e8';
        this.particles.push({
          x: this.playerX - spec.drawW * 0.42,
          y: this.playerY + (isPlaneLike ? 2 : -4),
          vx: -155 - Math.random() * 60,
          vy: (Math.random() - 0.5) * 28,
          size: isPlaneLike ? 5 : 4,
          color: trailColor,
          life: spec.id === 'desert_plane' ? 0.34 : 0.25,
          maxLife: spec.id === 'desert_plane' ? 0.34 : 0.25,
          gravity: 0,
        });
      }
    } else {
      // Ground gravity, coyote time, and jump buffer
      const coyoteMax = touch.usingTouch ? 0.16 : getConfig('coyoteTimeSec');
      if (this.playerGrounded) {
        this.coyoteTimer = coyoteMax;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - safeDt);
      }

      if (upEdge) {
        this.jumpBufferTimer = getConfig('jumpBufferSec');
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - safeDt);
      }

      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.playerVy = -spec.jumpVel;
        this.playerGrounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        gameAudio.playRetroJump();
        this.spawnDustPuff(
          this.playerX,
          groundY,
          this.currentLevel === 2 ? 9 : 7,
          this.currentLevel === 2 ? '#fde68a' : '#e7d5a8',
        );
      }

      const gravity = getConfig('gravity');
      this.playerVy += gravity * safeDt;
      this.playerY += this.playerVy * safeDt;
      if (this.playerY >= groundY) {
        if (!this.playerGrounded && this.playerVy > 220) {
          gameAudio.playJumpLandingThud();
          this.spawnDustPuff(
            this.playerX,
            groundY,
            this.currentLevel === 2 ? 8 : 6,
            this.currentLevel === 2 ? '#fbbf24' : '#d4b483',
          );
        }
        this.playerY = groundY;
        this.playerVy = 0;
        this.playerGrounded = true;
      }

      // Ground running / hoof / tire dust
      this.stepDustTimer += safeDt;
      if (this.playerGrounded && this.stepDustTimer >= Math.max(0.045, 0.13 / spec.speedMult)) {
        this.stepDustTimer = 0;
        const heavyDust = spec.id === 'truck' || spec.id === 'jeep';
        this.particles.push({
          x: this.playerX - spec.drawW * 0.26,
          y: groundY - 4,
          vx: -115 * spec.speedMult - Math.random() * 55,
          vy: -22 - Math.random() * 44,
          size: heavyDust ? 8 : this.currentLevel === 2 ? 6 : 5,
          color: this.currentLevel === 2 ? '#fde047' : '#e5d3a1',
          life: this.currentLevel === 2 ? 0.32 : 0.28,
          maxLife: this.currentLevel === 2 ? 0.32 : 0.28,
          gravity: 160,
        });
      }
    }

    // Check Vehicle Unlocks & Victory Milestone!
    this.checkMilestones(callbacks);

    // Track Mouse Aiming cleanly
    const p = input.pointer;
    if (
      Math.hypot(p.x - this.lastPointerX, p.y - this.lastPointerY) > 3 &&
      p.x > 0 &&
      p.y > 0
    ) {
      this.lastPointerX = p.x;
      this.lastPointerY = p.y;
      if (!touch.usingTouch) {
        this.usingMouseAim = true;
        this.mouseIdleTimer = 3.2;
      }
    }
    if (touch.usingTouch) {
      this.usingMouseAim = false;
    } else if (this.usingMouseAim && !p.down) {
      this.mouseIdleTimer = Math.max(0, this.mouseIdleTimer - safeDt);
      if (this.mouseIdleTimer <= 0) {
        this.usingMouseAim = false;
      }
    }

    // Update Aim Target (Mouse OR Smart Auto-Aim!)
    const muzzle = this.getMuzzleWorldPos();
    if (this.usingMouseAim) {
      this.aimX = Math.max(20, Math.min(WORLD_W - 20, p.x));
      this.aimY = Math.max(20, Math.min(WORLD_H - 20, p.y));
      this.lockedTargetType = 'none';
    } else {
      const smart = this.computeSmartAutoAimTarget(muzzle.x, muzzle.y);
      this.aimX = smart.x;
      this.aimY = smart.y;
      this.lockedTargetType = smart.kind;
    }

    // Firing (Left Mouse Click/Hold, J / F / Enter key, or Touch Fire HoldButton)
    const wantsFire =
      (!touch.usingTouch && p.down) ||
      this.fireKeyHeld ||
      Boolean(touch.held.fire);
    if (wantsFire && this.fireCooldown <= 0) {
      this.fireWeapon(muzzle.x, muzzle.y, this.aimX, this.aimY);
    }

    // Animate Player / Vehicle Sprite
    const desiredAction = this.pickPlayerAnimAction();
    if (this.playerAnim.currentAction !== desiredAction) {
      this.playerAnim = {currentAction: desiredAction, currentFrame: 0, timer: 0};
    }
    this.playerAnim = this.getActivePlayerRenderer().getNextState(
      this.playerAnim,
      safeDt,
    );

    // Spawn Enemies, Bombers & Biome Pickups (escalated cadence in Level 2 Egypt Desert!)
    const distM = this.getDistanceM();
    const isDesert = this.currentLevel === 2;
    this.groundSpawnTimer -= safeDt;
    if (this.groundSpawnTimer <= 0) {
      this.groundWaveCount++;
      const bullChance = isDesert
        ? distM < 40 ? 0.22 : distM < 200 ? 0.42 : 0.52
        : distM < 40 ? 0.12 : distM < 200 ? 0.34 : 0.45;
      const kind: GroundEnemyKind = Math.random() < bullChance ? 'bull' : 'boar';
      this.spawnGroundEnemy(kind, WORLD_W + 75);
      // Occasionally spawn a trailing pair
      if (distM > (isDesert ? 80 : 120) && Math.random() < (isDesert ? 0.36 : 0.28)) {
        this.spawnGroundEnemy('boar', WORLD_W + 225);
      }
      const baseGap = isDesert
        ? Math.max(0.88, 2.0 - Math.min(1.05, distM / 820))
        : Math.max(1.05, 2.35 - Math.min(1.15, distM / 850));
      this.groundSpawnTimer = baseGap + Math.random() * (isDesert ? 0.55 : 0.65);
    }

    this.bomberSpawnTimer -= safeDt;
    const maxBombers = isDesert ? (distM > 320 ? 2 : 1) : distM > 500 ? 2 : 1;
    if (this.bomberSpawnTimer <= 0 && this.bombers.length < maxBombers) {
      this.spawnBomberPlane(distM);
      const planeGap = isDesert
        ? Math.max(3.1, 5.2 - Math.min(1.9, distM / 420))
        : Math.max(3.6, 6.2 - Math.min(2.2, distM / 450));
      this.bomberSpawnTimer = planeGap + Math.random() * (isDesert ? 1.35 : 1.6);
    }

    this.fruitSpawnTimer -= safeDt;
    if (this.fruitSpawnTimer <= 0 && this.fruits.length < 4) {
      const [healItem, rapidItem, powerItem, shieldItem] = LEVEL_PICKUPS[this.currentLevel];
      const types: FruitPickupType[] =
        this.hp <= Math.ceil(this.maxHp * 0.5)
          ? [healItem, healItem, shieldItem, rapidItem, powerItem]
          : [rapidItem, powerItem, shieldItem, healItem];
      const chosen = types[Math.floor(Math.random() * types.length)];
      const aerial = spec.isFlying && Math.random() < 0.65;
      const fy = aerial
        ? skyMinY + 80 + Math.random() * 240
        : Math.random() < 0.45
          ? groundY - 140 - Math.random() * 55
          : groundY - 62;
      this.spawnFruit(chosen, WORLD_W + 60, fy, false);
      this.fruitSpawnTimer = (isDesert ? 2.85 : 3.2) + Math.random() * 1.6;
    }

    // Update Projectiles & Check Collisions
    this.updateProjectiles(safeDt, currentScrollSpeed);

    // Update Ground Beasts (Wild Pigs & Charging Bulls)
    this.updateGroundEnemies(safeDt, currentScrollSpeed, enemySpeedScale, spec);

    // Update Overhead Bomber Aeroplanes
    this.updateBombers(safeDt, enemySpeedScale);

    // Update Falling Fuse Bombs
    this.updateBombs(safeDt, currentScrollSpeed, enemySpeedScale, groundY);

    // Update Forest Fruits
    this.updateFruits(safeDt, currentScrollSpeed, groundY, pickupScale);

    // Update VFX Particles, Rings, Text & Flashes
    this.updateVfx(safeDt);

    // Keep best score live
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.newBest = true;
    }

    // Emit React HUD updates smoothly (~16Hz) + score changes
    this.hudSyncTimer += safeDt;
    if (this.hudSyncTimer >= 0.06) {
      this.hudSyncTimer = 0;
      if (this.score !== this.scoreBroadcast) {
        this.scoreBroadcast = this.score;
        callbacks.onScoreChange(this.score);
      }
      callbacks.onHudUpdate(this.getHudSnapshot());
    }

    // Check Loss Condition
    if (this.hp <= 0) {
      this.hp = 0;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.newBest = true;
      }
      callbacks.onGameOver(this.getHudSnapshot());
    }
  }

  private checkMilestones(callbacks: EngineCallbacks): void {
    const distM = this.getDistanceM();
    const levelVehicles = getLevelVehicles(this.currentLevel);

    // Check vehicle unlock thresholds in order for the active biome level
    for (const v of levelVehicles) {
      if (v.unlockMeters > 0 && distM >= v.unlockMeters && !this.unlockedVehicles.has(v.id)) {
        this.unlockedVehicles.add(v.id);
        // Auto-equip new ride immediately for instant exhilarating escalation!
        this.selectVehicle(v.id, true);
        this.addScore(150);
        this.unlockToast = {
          vehicleId: v.id,
          title: `${v.name.toUpperCase()} UNLOCKED!`,
          subtitle: `[${v.keyDigit}] ${v.perk}`,
          timer: 3.4,
        };
        this.flashOverlayColor = v.accent;
        this.flashOverlayAlpha = 0.25;
        this.spawnBurst(this.playerX, this.getPlayerCenterY(), 26, '#fde047', 360);
        this.spawnBurst(this.playerX, this.getPlayerCenterY(), 18, v.accent, 310);
        gameAudio.playLevelUpStinger();
      }
    }

    // Chapter completion at 1000m: L1 -> LEVEL_COMPLETE, L2 -> VICTORY!
    const targetM = getConfig('victoryDistanceM');
    if (!this.victoryTriggered && !this.endlessMode && distM >= targetM) {
      this.victoryTriggered = true;
      this.addScore(this.currentLevel === 2 ? 750 : 500);
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.newBest = true;
      }
      if (this.currentLevel === 1) {
        callbacks.onLevelComplete(this.getHudSnapshot());
      } else {
        callbacks.onVictory(this.getHudSnapshot());
      }
    }
  }

  private fireWeapon(mx: number, my: number, tx: number, ty: number): void {
    const weapon = WEAPONS[this.activeWeapon];
    const spec = VEHICLE_MAP[this.activeVehicle];
    const rapidMult = this.rapidFireSec > 0 ? 1 / 1.6 : 1.0;
    const planeRateBonus = spec.firePattern === 'twin_cannon' ? 0.78 : 1.0;
    this.fireCooldown = weapon.cooldownSec * rapidMult * planeRateBonus;
    this.recoilAmt = 1.0;
    this.shootAnimTimer = 0.16;

    const dmgBoost = this.powerShotSec > 0 ? 1.5 : 1.0;
    const dmg = Math.max(1, Math.round(weapon.damage * dmgBoost));
    const baseAngle = Math.atan2(ty - my, tx - mx);

    const spawnShot = (ox: number, oy: number, angleOffset: number) => {
      const ang = baseAngle + angleOffset;
      this.projectiles.push({
        x: mx + ox,
        y: my + oy,
        vx: Math.cos(ang) * weapon.projectileSpeed,
        vy: Math.sin(ang) * weapon.projectileSpeed,
        weapon: weapon.id,
        damage: dmg,
        pierceLeft: weapon.pierce,
        hitIds: [],
        life: 1.8,
        radius: weapon.id === 'crossbow' ? 11 : 8,
        powered: this.powerShotSec > 0,
      });
    };

    if (spec.firePattern === 'twin_angle') {
      spawnShot(0, -8, -0.05);
      spawnShot(0, 8, 0.05);
    } else if (spec.firePattern === 'twin_cannon') {
      spawnShot(2, -10, 0);
      spawnShot(2, 10, 0);
    } else {
      spawnShot(0, 0, 0);
    }

    this.flashes.push({
      x: mx,
      y: my,
      angle: baseAngle,
      color: this.powerShotSec > 0 ? '#f0abfc' : weapon.color,
      life: 0.08,
      maxLife: 0.08,
    });

    // Distinct crisp weapon audio
    if (weapon.id === 'crossbow') {
      gameAudio.playSwordClash();
    } else {
      gameAudio.playGunshotBlast();
    }
  }

  private computeSmartAutoAimTarget(
    mx: number,
    my: number,
  ): {x: number; y: number; kind: 'none' | 'bomb' | 'plane' | 'beast'} {
    // Priority 1: Falling bombs close to player or dangerously mid-air!
    let bestBomb: FallingBomb | null = null;
    let bestBombDist = Infinity;
    for (const b of this.bombs) {
      if (b.x < this.playerX - 60 || b.x > WORLD_W - 20) continue;
      const d = Math.hypot(b.x - mx, b.y - my);
      if (d < 620 && d < bestBombDist) {
        bestBombDist = d;
        bestBomb = b;
      }
    }
    if (bestBomb) return {x: bestBomb.x, y: bestBomb.y, kind: 'bomb'};

    // Priority 2: Overhead enemy bomber aeroplane in view!
    let bestPlane: BomberPlane | null = null;
    let bestPlaneDist = Infinity;
    for (const pl of this.bombers) {
      if (pl.x < 70 || pl.x > WORLD_W - 30) continue;
      const d = Math.hypot(pl.x - mx, pl.y - my);
      if (d < bestPlaneDist) {
        bestPlaneDist = d;
        bestPlane = pl;
      }
    }
    if (bestPlane) return {x: bestPlane.x, y: bestPlane.y, kind: 'plane'};

    // Priority 3: Nearest charging beast ahead!
    let bestBeast: GroundEnemy | null = null;
    let bestBeastDist = Infinity;
    for (const e of this.groundEnemies) {
      if (e.x < this.playerX - 20 || e.x > WORLD_W + 20) continue;
      const d = Math.hypot(e.x - mx, e.y - e.hitboxH * 0.5 - my);
      if (d < bestBeastDist) {
        bestBeastDist = d;
        bestBeast = e;
      }
    }
    if (bestBeast) {
      return {
        x: bestBeast.x,
        y: bestBeast.y - bestBeast.hitboxH * 0.55,
        kind: 'beast',
      };
    }

    return {x: mx + 460, y: my, kind: 'none'};
  }

  private updateProjectiles(dt: number, _scrollSpeed: number): void {
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const pr = this.projectiles[i];
      pr.x += pr.vx * dt;
      pr.y += pr.vy * dt;
      pr.life -= dt;

      if (
        pr.life <= 0 ||
        pr.x < -80 ||
        pr.x > WORLD_W + 100 ||
        pr.y < -80 ||
        pr.y > WORLD_H + 80
      ) {
        this.projectiles.splice(i, 1);
        continue;
      }

      let removed = false;

      // 1. Check falling bombs (shoot bombs mid-air for +50!)
      for (let j = this.bombs.length - 1; j >= 0; j--) {
        const b = this.bombs[j];
        if (Math.hypot(pr.x - b.x, pr.y - b.y) <= pr.radius + b.radius + 10) {
          this.explodeBomb(b.x, b.y, true);
          this.bombs.splice(j, 1);
          this.bombsShot++;
          this.addScore(50);
          this.addFloatingText(b.x, b.y - 18, '+50 SAFE!', '#fde047', 1.05);
          pr.pierceLeft--;
          if (pr.pierceLeft <= 0) {
            this.projectiles.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
      if (removed) continue;

      // 2. Check overhead enemy bomber planes!
      for (let j = this.bombers.length - 1; j >= 0; j--) {
        const pl = this.bombers[j];
        if (pr.hitIds.includes(pl.id)) continue;
        if (
          Math.abs(pr.x - pl.x) <= pl.hitboxW / 2 + pr.radius &&
          Math.abs(pr.y - pl.y) <= pl.hitboxH / 2 + pr.radius
        ) {
          pr.hitIds.push(pl.id);
          pl.hp -= pr.damage;
          pl.hitFlash = 0.1;
          this.spawnBurst(pr.x, pr.y, 7, '#fbbf24', 180);
          if (pl.hp <= 0) {
            this.destroyBomber(pl);
            this.bombers.splice(j, 1);
          } else {
            gameAudio.playMeleePunch();
          }
          pr.pierceLeft--;
          if (pr.pierceLeft <= 0) {
            this.projectiles.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
      if (removed) continue;

      // 3. Check ground beasts (wild pigs & charging bulls)
      for (let j = this.groundEnemies.length - 1; j >= 0; j--) {
        const en = this.groundEnemies[j];
        if (pr.hitIds.includes(en.id)) continue;
        const ecx = en.x;
        const ecy = en.y - en.hitboxH / 2;
        if (
          Math.abs(pr.x - ecx) <= en.hitboxW / 2 + pr.radius &&
          Math.abs(pr.y - ecy) <= en.hitboxH / 2 + pr.radius
        ) {
          pr.hitIds.push(en.id);
          en.hp -= pr.damage;
          en.hitFlash = 0.1;
          this.spawnBurst(pr.x, pr.y, 6, '#ffe27a', 170);
          if (en.hp <= 0) {
            this.defeatGroundEnemy(en, false);
            this.groundEnemies.splice(j, 1);
          } else {
            gameAudio.playMeleePunch();
          }
          pr.pierceLeft--;
          if (pr.pierceLeft <= 0) {
            this.projectiles.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
    }
  }

  private updateGroundEnemies(
    dt: number,
    scrollSpeed: number,
    enemySpeedScale: number,
    playerSpec: (typeof VEHICLES)[number],
  ): void {
    const pbox = this.getPlayerHitbox();
    for (let i = this.groundEnemies.length - 1; i >= 0; i--) {
      const en = this.groundEnemies[i];
      if (en.hitFlash > 0) en.hitFlash = Math.max(0, en.hitFlash - dt);

      if (en.kind === 'bull' && !en.telegraphDone && en.x < WORLD_W - 140) {
        // Brief paw-the-ground telegraph before heavy charge!
        en.telegraphTimer += dt;
        en.x -= scrollSpeed * 0.45 * dt;
        if (Math.random() < 0.35) {
          this.particles.push({
            x: en.x - 14,
            y: en.y - 6,
            vx: -40 - Math.random() * 50,
            vy: -30 - Math.random() * 50,
            size: 6,
            color: '#d4b483',
            life: 0.25,
            maxLife: 0.25,
            gravity: 220,
          });
        }
        en.anim = this.sprites.charging_bull.getNextState(
          {...en.anim, currentAction: 'idle'},
          dt,
        );
        if (en.telegraphTimer >= 0.42) {
          en.telegraphDone = true;
          this.triggerShake(0.18, 5);
          this.spawnDustPuff(en.x + 28, en.y, 10, '#e5d3a1');
        }
      } else {
        const baseCharge = en.kind === 'bull' ? 235 : 210;
        en.vx = -(baseCharge + scrollSpeed * 0.55) * enemySpeedScale;
        en.x += en.vx * dt;
        const closeToPlayer = Math.abs(en.x - this.playerX) < 260;
        const nextAct = closeToPlayer ? 'attack' : 'run';
        const renderer =
          en.kind === 'bull'
            ? this.sprites.charging_bull
            : this.sprites.wild_boar;
        if (en.anim.currentAction !== nextAct) {
          en.anim = {currentAction: nextAct, currentFrame: 0, timer: 0};
        }
        en.anim = renderer.getNextState(en.anim, dt);
      }

      if (en.x < -190) {
        this.groundEnemies.splice(i, 1);
        continue;
      }

      // Check collision against player/vehicle
      const eLeft = en.x - en.hitboxW / 2;
      const eRight = en.x + en.hitboxW / 2;
      const eTop = en.y - en.hitboxH;
      const eBottom = en.y;

      const overlap =
        pbox.right > eLeft &&
        pbox.left < eRight &&
        pbox.bottom > eTop &&
        pbox.top < eBottom;

      if (overlap) {
        const canCrush =
          (en.kind === 'boar' && playerSpec.canCrushBoar) ||
          (en.kind === 'bull' && playerSpec.canCrushBull);
        if (canCrush) {
          this.defeatGroundEnemy(en, true);
          this.groundEnemies.splice(i, 1);
          this.triggerShake(en.kind === 'bull' ? 0.25 : 0.14, en.kind === 'bull' ? 9 : 5);
          if (en.kind === 'bull') this.hitStopTimer = 0.045;
        } else {
          this.damagePlayer(1, en.x, en.y - en.hitboxH * 0.5);
          this.defeatGroundEnemy(en, false);
          this.groundEnemies.splice(i, 1);
        }
      }
    }
  }

  private updateBombers(dt: number, enemySpeedScale: number): void {
    const groundY = getConfig('groundY');
    for (let i = this.bombers.length - 1; i >= 0; i--) {
      const pl = this.bombers[i];
      pl.bobPhase += dt * 3.1;
      pl.x += pl.vx * enemySpeedScale * dt;
      pl.y += Math.sin(pl.bobPhase) * 24 * dt;
      if (pl.hitFlash > 0) pl.hitFlash = Math.max(0, pl.hitFlash - dt);

      // Smoke trail when damaged below 50% HP!
      if (pl.hp <= pl.maxHp * 0.5 && Math.random() < 0.45) {
        this.particles.push({
          x: pl.x + 28,
          y: pl.y - 6,
          vx: 40 + Math.random() * 40,
          vy: -30 - Math.random() * 35,
          size: 7 + Math.random() * 4,
          color: Math.random() < 0.35 ? '#fb923c' : '#4b5563',
          life: 0.4,
          maxLife: 0.4,
          gravity: -20,
        });
      }

      // Drop fuse bombs on parabolic arc with crisp warning reticle!
      if (
        pl.bombsDropped < pl.maxBombs &&
        pl.x > 160 &&
        pl.x < WORLD_W - 140
      ) {
        pl.dropCooldown -= dt;
        if (pl.dropCooldown <= 0.45 && pl.dropCooldown > 0) {
          pl.warnTimer = 0.45;
        } else if (pl.dropCooldown <= 0) {
          const dropVx = pl.vx * 0.32;
          // Predict approximate ground landing X for crisp impact ring
          const fallH = Math.max(40, groundY - pl.y);
          const fallTime = Math.sqrt((2 * fallH) / 560);
          const targetX = Math.max(60, Math.min(WORLD_W - 60, pl.x + dropVx * fallTime));
          this.bombs.push({
            id: this.nextEntityId++,
            x: pl.x,
            y: pl.y + 24,
            vx: dropVx,
            vy: 40,
            targetX,
            radius: 21,
            spin: 0,
            anim: {currentAction: 'idle', currentFrame: 0, timer: 0},
          });
          pl.bombsDropped++;
          pl.dropCooldown = 1.9 + Math.random() * 0.6;
          pl.warnTimer = 0;
        }
      }

      const desiredAct = pl.warnTimer > 0 ? 'other' : 'idle';
      if (pl.anim.currentAction !== desiredAct) {
        pl.anim = {currentAction: desiredAct, currentFrame: 0, timer: 0};
      }
      pl.anim = this.sprites.enemy_bomber.getNextState(pl.anim, dt);

      // Plane collision with flying player!
      const spec = VEHICLE_MAP[this.activeVehicle];
      if (spec.isFlying) {
        const pbox = this.getPlayerHitbox();
        const hitPlane =
          pbox.right > pl.x - pl.hitboxW / 2 &&
          pbox.left < pl.x + pl.hitboxW / 2 &&
          pbox.bottom > pl.y - pl.hitboxH / 2 &&
          pbox.top < pl.y + pl.hitboxH / 2;
        if (hitPlane) {
          this.damagePlayer(1, pl.x, pl.y);
          this.destroyBomber(pl);
          this.bombers.splice(i, 1);
          continue;
        }
      }

      if (pl.x < -210) {
        this.bombers.splice(i, 1);
      }
    }
  }

  private updateBombs(
    dt: number,
    _scrollSpeed: number,
    enemySpeedScale: number,
    groundY: number,
  ): void {
    const pbox = this.getPlayerHitbox();
    for (let i = this.bombs.length - 1; i >= 0; i--) {
      const b = this.bombs[i];
      b.vy += 560 * enemySpeedScale * dt;
      b.x += b.vx * enemySpeedScale * dt;
      b.y += b.vy * dt;
      b.spin += dt * 4.5;
      b.anim = this.sprites.bomb.getNextState(b.anim, dt);

      // Fuse sparks trailing upward
      if (Math.random() < 0.5) {
        this.particles.push({
          x: b.x + (Math.random() - 0.5) * 6,
          y: b.y - 20,
          vx: (Math.random() - 0.5) * 60,
          vy: -40 - Math.random() * 50,
          size: 4,
          color: Math.random() < 0.5 ? '#fde047' : '#fb923c',
          life: 0.2,
          maxLife: 0.2,
          gravity: 100,
        });
      }

      // Hit player mid-air or ground?
      const hitPlayer =
        pbox.right > b.x - b.radius &&
        pbox.left < b.x + b.radius &&
        pbox.bottom > b.y - b.radius &&
        pbox.top < b.y + b.radius;
      if (hitPlayer) {
        this.explodeBomb(b.x, b.y, false);
        this.damagePlayer(1, b.x, b.y);
        this.bombs.splice(i, 1);
        continue;
      }

      // Hit ground!
      if (b.y >= groundY - 8) {
        this.explodeBomb(b.x, groundY - 8, false);
        // Ground blast radius check
        const pcx = (pbox.left + pbox.right) / 2;
        const pcy = (pbox.top + pbox.bottom) / 2;
        if (Math.hypot(pcx - b.x, pcy - (groundY - 18)) < 88) {
          this.damagePlayer(1, b.x, groundY - 18);
        }
        this.bombs.splice(i, 1);
      }
    }
  }

  private updateFruits(
    dt: number,
    scrollSpeed: number,
    groundY: number,
    pickupScale: number,
  ): void {
    const pbox = this.getPlayerHitbox();
    for (let i = this.fruits.length - 1; i >= 0; i--) {
      const f = this.fruits[i];
      f.bobPhase += dt * 4.2;
      if (f.falling) {
        f.vy += 320 * dt;
        f.y += f.vy * dt;
        f.x -= scrollSpeed * 0.28 * dt;
        if (f.y >= groundY - 56) {
          f.y = groundY - 56;
          f.baseY = f.y;
          f.vy = 0;
          f.falling = false;
        }
      } else {
        f.x -= scrollSpeed * 0.72 * dt;
        f.y = f.baseY + Math.sin(f.bobPhase) * 9;
      }

      const renderer = this.sprites[f.type];
      f.anim = renderer.getNextState(f.anim, dt);

      const pickR = 36 * pickupScale;
      const hit =
        pbox.right + pickR * 0.45 > f.x - pickR &&
        pbox.left - pickR * 0.45 < f.x + pickR &&
        pbox.bottom + pickR * 0.45 > f.y - pickR &&
        pbox.top - pickR * 0.45 < f.y + pickR;

      if (hit) {
        this.collectFruit(f);
        this.fruits.splice(i, 1);
        continue;
      }

      if (f.x < -100) {
        this.fruits.splice(i, 1);
      }
    }
  }

  private collectFruit(f: FruitItem): void {
    this.fruitsEaten++;
    const spec = FRUIT_PICKUPS[f.type];
    const buffSec = getConfig('fruitBuffDurationSec');
    gameAudio.playCoinPickup();
    this.spawnRing(f.x, f.y, 68, spec.color, 0.34);
    this.spawnBurst(f.x, f.y, 14, spec.color, 220);

    switch (spec.effect) {
      case 'heal':
        if (this.hp < this.maxHp) {
          this.hp = Math.min(this.maxHp, this.hp + 1);
          this.addFloatingText(
            f.x,
            f.y - 24,
            spec.shortBadge,
            f.type === 'water' ? '#7dd3fc' : '#86efac',
            1.15,
          );
        } else {
          this.addScore(50);
          this.addFloatingText(
            f.x,
            f.y - 24,
            f.type === 'water' ? '+50 WATER!' : '+50 MAX HP!',
            '#fde047',
            1.1,
          );
        }
        break;
      case 'rapid':
        this.rapidFireSec = buffSec;
        this.addScore(60);
        this.addFloatingText(
          f.x,
          f.y - 24,
          spec.shortBadge,
          f.type === 'dates' ? '#fde047' : '#fb923c',
          1.2,
        );
        gameAudio.playPowerupChime();
        break;
      case 'power':
        this.powerShotSec = buffSec;
        this.addScore(150);
        this.addFloatingText(
          f.x,
          f.y - 24,
          spec.shortBadge,
          f.type === 'chicken' ? '#fdba74' : '#f0abfc',
          1.22,
        );
        gameAudio.playPowerupChime();
        break;
      case 'shield':
        this.hasShield = true;
        this.speedBoostSec = buffSec;
        this.addScore(75);
        this.addFloatingText(
          f.x,
          f.y - 24,
          spec.shortBadge,
          f.type === 'mango' ? '#fef08a' : '#5eead4',
          1.2,
        );
        gameAudio.playPowerupChime();
        break;
    }
  }

  private defeatGroundEnemy(en: GroundEnemy, crushed: boolean): void {
    this.beastsDefeated++;
    const pts = en.kind === 'bull' ? 160 : 80;
    const bonus = crushed ? 40 : 0;
    this.addScore(pts + bonus);
    const label = crushed ? `CRUSH! +${pts + bonus}` : `+${pts}`;
    this.addFloatingText(
      en.x,
      en.y - en.hitboxH - 12,
      label,
      crushed ? '#60a5fa' : '#ffe27a',
      crushed ? 1.25 : 1.05,
    );
    this.spawnBurst(
      en.x,
      en.y - en.hitboxH * 0.5,
      en.kind === 'bull' ? 18 : 12,
      en.kind === 'bull' ? '#f87171' : '#f59e0b',
      250,
    );
    this.spawnRing(en.x, en.y - en.hitboxH * 0.5, en.kind === 'bull' ? 76 : 52, '#ffe27a', 0.28);
    gameAudio.playMeleePunch();
  }

  private destroyBomber(pl: BomberPlane): void {
    this.planesDown++;
    this.addScore(400);
    this.hitStopTimer = 0.055;
    this.triggerShake(0.36, 12);
    this.flashOverlayColor = '#fb923c';
    this.flashOverlayAlpha = 0.22;
    this.spawnBurst(pl.x, pl.y, 28, '#fb923c', 380);
    this.spawnBurst(pl.x, pl.y, 20, '#fde047', 310);
    this.spawnBurst(pl.x, pl.y, 12, '#4b5563', 210);
    this.spawnRing(pl.x, pl.y, 130, '#fde047', 0.45);
    this.addFloatingText(pl.x, pl.y - 24, '+400 BOOM!', '#fde047', 1.4);
    gameAudio.playChiptuneExplosion();

    // Guaranteed celebratory biome pickup drop from downed bomber aeroplane!
    const dropTypes = LEVEL_PICKUPS[this.currentLevel];
    const pick = dropTypes[Math.floor(Math.random() * dropTypes.length)];
    this.spawnFruit(pick, pl.x, pl.y + 12, true);
  }

  private explodeBomb(x: number, y: number, shotMidAir: boolean): void {
    this.spawnBurst(x, y, 16, shotMidAir ? '#fde047' : '#fb923c', 260);
    this.spawnBurst(x, y, 10, '#ef4444', 190);
    this.spawnRing(x, y, shotMidAir ? 66 : 92, shotMidAir ? '#fde047' : '#ef4444', 0.34);
    this.triggerShake(shotMidAir ? 0.12 : 0.24, shotMidAir ? 4 : 8);
    gameAudio.playChiptuneExplosion();
  }

  private damagePlayer(amount: number, hitX: number, hitY: number): void {
    if (this.invulnTimer > 0) return;

    if (this.hasShield) {
      this.hasShield = false;
      this.invulnTimer = 1.0;
      const shieldCol = this.currentLevel === 2 ? '#fde047' : '#5eead4';
      this.spawnRing(this.playerX, this.getPlayerCenterY(), 88, shieldCol, 0.38);
      this.spawnBurst(hitX, hitY, 16, shieldCol, 240);
      this.addFloatingText(
        this.playerX,
        this.getPlayerCenterY() - 56,
        'BLOCKED!',
        shieldCol,
        1.2,
      );
      gameAudio.playShieldBlock();
      return;
    }

    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 1.15;
    this.playerHitFlash = 0.28;
    this.flashOverlayColor = '#ef4444';
    this.flashOverlayAlpha = 0.26;
    this.triggerShake(0.28, 10);
    this.spawnBurst(hitX, hitY, 14, '#ef4444', 230);
    this.addFloatingText(
      this.playerX,
      this.getPlayerCenterY() - 54,
      `-${amount} HP`,
      '#fca5a5',
      1.2,
    );
    gameAudio.playErrorBuzz();
  }

  private spawnGroundEnemy(kind: GroundEnemyKind, x: number): void {
    const groundY = getConfig('groundY');
    if (kind === 'bull') {
      this.groundEnemies.push({
        id: this.nextEntityId++,
        kind: 'bull',
        x,
        y: groundY,
        vx: -230,
        hp: 5,
        maxHp: 5,
        hitFlash: 0,
        telegraphTimer: 0,
        telegraphDone: false,
        drawW: 162,
        drawH: 92,
        hitboxW: 118,
        hitboxH: 76,
        anim: {currentAction: 'run', currentFrame: 0, timer: 0},
      });
    } else {
      this.groundEnemies.push({
        id: this.nextEntityId++,
        kind: 'boar',
        x,
        y: groundY,
        vx: -210,
        hp: 2,
        maxHp: 2,
        hitFlash: 0,
        telegraphTimer: 0,
        telegraphDone: true,
        drawW: 114,
        drawH: 72,
        hitboxW: 84,
        hitboxH: 56,
        anim: {currentAction: 'run', currentFrame: 0, timer: 0},
      });
    }
  }

  private spawnBomberPlane(distM: number): void {
    const hp = Math.min(10, 6 + Math.floor(distM / 220));
    const y = 128 + Math.random() * 108;
    this.bombers.push({
      id: this.nextEntityId++,
      x: WORLD_W + 130,
      y,
      vx: -(165 + Math.min(75, distM / 14)),
      hp,
      maxHp: hp,
      hitFlash: 0,
      bobPhase: Math.random() * Math.PI * 2,
      dropCooldown: 1.0 + Math.random() * 0.5,
      warnTimer: 0,
      bombsDropped: 0,
      maxBombs: distM > 350 ? 3 : 2,
      drawW: 176,
      drawH: 80,
      hitboxW: 132,
      hitboxH: 56,
      anim: {currentAction: 'idle', currentFrame: 0, timer: 0},
    });
  }

  private spawnFruit(
    type: FruitPickupType,
    x: number,
    y: number,
    falling: boolean,
  ): void {
    this.fruits.push({
      id: this.nextEntityId++,
      type,
      x,
      y,
      baseY: y,
      vx: 0,
      vy: falling ? -120 : 0,
      bobPhase: Math.random() * Math.PI * 2,
      falling,
      anim: {currentAction: 'idle', currentFrame: 0, timer: 0},
    });
  }

  private addScore(points: number): void {
    this.score += Math.max(0, Math.round(points));
  }

  private addFloatingText(
    x: number,
    y: number,
    text: string,
    color: string,
    scale = 1,
  ): void {
    this.floatingTexts.push({
      x,
      y,
      vy: -68,
      text,
      color,
      life: 0.95,
      maxLife: 0.95,
      scale,
    });
  }

  private spawnBurst(
    x: number,
    y: number,
    count: number,
    color: string,
    speed: number,
  ): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
      const ang = Math.random() * Math.PI * 2;
      const spd = speed * (0.35 + Math.random() * 0.8);
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        size: 5 + Math.random() * 6,
        color,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        gravity: 420,
      });
    }
  }

  private spawnDustPuff(x: number, y: number, count: number, color: string): void {
    for (let i = 0; i < count; i++) {
      if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
      this.particles.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y - 4,
        vx: (Math.random() - 0.5) * 140 - 40,
        vy: -30 - Math.random() * 90,
        size: 5 + Math.random() * 5,
        color,
        life: 0.26 + Math.random() * 0.16,
        maxLife: 0.42,
        gravity: 160,
      });
    }
  }

  private spawnRing(
    x: number,
    y: number,
    maxRadius: number,
    color: string,
    dur: number,
  ): void {
    this.rings.push({x, y, radius: 10, maxRadius, color, life: dur, maxLife: dur});
  }

  private triggerShake(dur: number, intensity: number): void {
    this.shakeTimer = Math.max(this.shakeTimer, dur);
    this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
  }

  private updateShakeAndOverlay(dt: number): void {
    if (this.shakeTimer > 0) {
      this.shakeTimer = Math.max(0, this.shakeTimer - dt);
      if (this.shakeTimer === 0) this.shakeIntensity = 0;
    }
    if (this.flashOverlayAlpha > 0) {
      this.flashOverlayAlpha = Math.max(0, this.flashOverlayAlpha - dt * 1.4);
    }
  }

  private updateVfx(dt: number): void {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      const t = 1 - Math.max(0, r.life / r.maxLife);
      r.radius = 10 + (r.maxRadius - 10) * t;
      if (r.life <= 0) this.rings.splice(i, 1);
    }
    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.vy *= 0.94;
      ft.life -= dt;
      if (ft.life <= 0) this.floatingTexts.splice(i, 1);
    }
    for (let i = this.flashes.length - 1; i >= 0; i--) {
      this.flashes[i].life -= dt;
      if (this.flashes[i].life <= 0) this.flashes.splice(i, 1);
    }
  }

  private getActivePlayerRenderer(): SpriteRenderer {
    switch (this.activeVehicle) {
      case 'foot':
        return this.sprites.survivor;
      case 'cycle':
        return this.sprites.cycle;
      case 'bike':
        return this.sprites.bike;
      case 'car':
        return this.sprites.car;
      case 'truck':
        return this.sprites.truck;
      case 'helicopter':
        return this.sprites.helicopter;
      case 'plane':
        return this.sprites.plane;
      case 'camel':
        return this.sprites.camel;
      case 'atv':
        return this.sprites.atv;
      case 'jeep':
        return this.sprites.jeep;
      case 'desert_helicopter':
        return this.sprites.desert_helicopter;
      case 'desert_plane':
        return this.sprites.desert_plane;
    }
  }

  private pickPlayerAnimAction(): string {
    const spec = VEHICLE_MAP[this.activeVehicle];
    if (spec.isFlying) {
      return this.shootAnimTimer > 0 ? 'other' : 'idle';
    }
    if (this.activeVehicle === 'foot') {
      if (!this.playerGrounded) return 'jump';
      if (this.shootAnimTimer > 0) return 'shoot';
      return 'run';
    }
    return 'run';
  }

  private getPlayerCenterY(): number {
    const spec = VEHICLE_MAP[this.activeVehicle];
    return spec.isFlying ? this.playerY : this.playerY - spec.hitboxH / 2;
  }

  private getPlayerHitbox() {
    const spec = VEHICLE_MAP[this.activeVehicle];
    const halfW = spec.hitboxW / 2;
    if (spec.isFlying) {
      return {
        left: this.playerX - halfW,
        right: this.playerX + halfW,
        top: this.playerY - spec.hitboxH / 2,
        bottom: this.playerY + spec.hitboxH / 2,
      };
    }
    return {
      left: this.playerX - halfW,
      right: this.playerX + halfW,
      top: this.playerY - spec.hitboxH,
      bottom: this.playerY,
    };
  }

  private getMuzzleWorldPos(): {x: number; y: number} {
    const spec = VEHICLE_MAP[this.activeVehicle];
    return {
      x: this.playerX + spec.muzzleOffsetX - this.recoilAmt * 6,
      y: this.playerY + spec.muzzleOffsetY,
    };
  }

  public getDistanceM(): number {
    return Math.floor(this.distancePx / getConfig('pixelsPerMeter'));
  }

  public getHudSnapshot(): HudSnapshot {
    const distM = this.getDistanceM();
    const targetM = getConfig('victoryDistanceM');
    const levelVehicles = getLevelVehicles(this.currentLevel);
    const nextLocked = levelVehicles.find((v) => !this.unlockedVehicles.has(v.id));
    let nextUnlockLabel = 'ALL UNLOCKED!';
    let nextUnlockPct = 100;
    if (nextLocked) {
      const prevSpec = levelVehicles[levelVehicles.indexOf(nextLocked) - 1];
      const baseM = prevSpec ? prevSpec.unlockMeters : 0;
      const span = Math.max(1, nextLocked.unlockMeters - baseM);
      nextUnlockPct = Math.max(
        0,
        Math.min(100, Math.round(((distM - baseM) / span) * 100)),
      );
      nextUnlockLabel = `${nextLocked.shortName} ${nextLocked.unlockMeters}m`;
    }

    let launchText = '';
    if (this.launchTimer > 0) {
      launchText =
        this.launchTimer > 1.0
          ? '3'
          : this.launchTimer > 0.5
            ? '2'
            : this.launchTimer > 0.08
              ? '1'
              : 'GO!';
    }

    return {
      level: this.currentLevel,
      levelName: LEVEL_META[this.currentLevel].name,
      hp: this.hp,
      maxHp: this.maxHp,
      hasShield: this.hasShield,
      distanceM: distM,
      targetDistanceM: targetM,
      endlessMode: this.endlessMode,
      score: this.score,
      bestScore: this.bestScore,
      newBest: this.newBest,
      planesDown: this.planesDown,
      beastsDefeated: this.beastsDefeated,
      fruitsEaten: this.fruitsEaten,
      bombsShot: this.bombsShot,
      activeVehicle: this.activeVehicle,
      unlockedVehicles: levelVehicles
        .filter((v) => this.unlockedVehicles.has(v.id))
        .map((v) => v.id),
      totalUnlockableVehicles: levelVehicles.length - 1,
      isFlying: VEHICLE_MAP[this.activeVehicle].isFlying,
      activeWeapon: this.activeWeapon,
      rapidFireSec: this.rapidFireSec,
      powerShotSec: this.powerShotSec,
      speedBoostSec: this.speedBoostSec,
      unlockToast: this.unlockToast
        ? {
            vehicleId: this.unlockToast.vehicleId,
            title: this.unlockToast.title,
            subtitle: this.unlockToast.subtitle,
          }
        : null,
      launchText,
      nextUnlockLabel,
      nextUnlockPct,
    };
  }

  // ============================================================================
  // RENDERING (Crisp 16-bit Pixel Art Side-View Parallax World)
  // ============================================================================

  public draw(
    ctx: CanvasRenderingContext2D,
    assets: Record<string, HTMLImageElement | null>,
    isPlaying: boolean,
  ): void {
    ctx.save();
    ctx.imageSmoothingEnabled = false;

    // Subtle screen shake
    if (this.shakeTimer > 0 && this.shakeIntensity > 0) {
      const sx = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      const sy = (Math.random() - 0.5) * 2 * this.shakeIntensity;
      ctx.translate(Math.round(sx), Math.round(sy));
    }

    const groundY = getConfig('groundY');
    const meta = LEVEL_META[this.currentLevel];

    // 1. Seamless scrolling biome background (mirrored ping-pong wrap -> zero seams!)
    drawBackground(
      ctx,
      assets[meta.bgKey],
      WORLD_W,
      WORLD_H,
      meta.fallbackSky,
      this.scrollX * 0.48,
      0,
    );

    // Level 2 warm golden sunlit atmospheric wash
    if (this.currentLevel === 2) {
      ctx.save();
      ctx.fillStyle = meta.washColor;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    // 2. Crisp scrolling ground trail motion cues (grass tufts OR desert sand-ripples & signposts!)
    this.drawTrailDetails(ctx, groundY);

    // Ambient golden desert sand-dust motes drifting across the pyramids!
    if (this.currentLevel === 2) {
      this.drawDesertDustMotes(ctx);
    }

    if (!isPlaying && this.elapsedSec === 0) {
      this.drawDemoScene(ctx, assets, groundY);
      this.drawBiomeVignette(ctx);
      ctx.restore();
      return;
    }

    // 3. Bomber ground drop warning markers
    for (const b of this.bombs) {
      this.drawBombGroundMarker(ctx, b.targetX, groundY, Math.max(0, (groundY - b.y) / 480));
    }

    // 4. Forest Fruits
    for (const f of this.fruits) {
      const spec = FRUIT_PICKUPS[f.type];
      ctx.save();
      ctx.fillStyle = spec.glow;
      ctx.beginPath();
      ctx.arc(f.x, f.y, spec.drawSize * 0.46, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const renderer = this.sprites[f.type];
      renderer.draw(
        ctx,
        f.anim,
        f.x - spec.drawSize / 2,
        f.y - spec.drawSize / 2,
        spec.drawSize,
        spec.drawSize,
        assets,
        false,
      );
    }

    // 5. Ground Enemies (Wild Pigs & Charging Bulls)
    for (const en of this.groundEnemies) {
      // Soft grounded shadow
      ctx.save();
      ctx.fillStyle = 'rgba(22, 16, 10, 0.32)';
      ctx.beginPath();
      ctx.ellipse(en.x, groundY + 2, en.hitboxW * 0.5, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      const renderer =
        en.kind === 'bull'
          ? this.sprites.charging_bull
          : this.sprites.wild_boar;

      ctx.save();
      if (en.hitFlash > 0) ctx.globalAlpha = 0.65;
      renderer.draw(
        ctx,
        en.anim,
        en.x - en.drawW / 2,
        en.y - en.drawH,
        en.drawW,
        en.drawH,
        assets,
        false, // Base strips face LEFT
      );
      ctx.restore();

      // Telegraph warning '!' above charging bull
      if (en.kind === 'bull' && !en.telegraphDone) {
        ctx.save();
        ctx.font = "bold 26px 'Press Start 2P', monospace";
        ctx.textAlign = 'center';
        ctx.fillStyle = '#241409';
        ctx.fillText('!', en.x + 2, en.y - en.drawH - 12);
        ctx.fillStyle = '#facc15';
        ctx.fillText('!', en.x, en.y - en.drawH - 14);
        ctx.restore();
      }

      // Compact HP bar when damaged
      if (en.hp < en.maxHp) {
        this.drawMiniHpBar(ctx, en.x, en.y - en.drawH - 8, 56, en.hp, en.maxHp, '#ef4444');
      }
    }

    // 6. Player Survivor / Active Vehicle!
    this.drawPlayer(ctx, assets, groundY);

    // 7. Overhead Enemy Bomber Aeroplanes
    for (const pl of this.bombers) {
      // Warning reticle when about to drop bomb!
      if (pl.warnTimer > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.85)';
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 8]);
        ctx.beginPath();
        ctx.moveTo(pl.x, pl.y + 28);
        ctx.lineTo(pl.x, groundY);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = '#ef4444';
        ctx.font = "bold 16px 'Press Start 2P', monospace";
        ctx.textAlign = 'center';
        ctx.fillText('BOMB!', pl.x, pl.y + 52);
        ctx.restore();
      }

      ctx.save();
      if (pl.hitFlash > 0) ctx.globalAlpha = 0.65;
      this.sprites.enemy_bomber.draw(
        ctx,
        pl.anim,
        pl.x - pl.drawW / 2,
        pl.y - pl.drawH / 2,
        pl.drawW,
        pl.drawH,
        assets,
        false, // Base strips face LEFT
      );
      ctx.restore();

      // Bomber HP bar always visible so players feel great targeting planes!
      this.drawMiniHpBar(ctx, pl.x, pl.y - pl.drawH / 2 - 12, 82, pl.hp, pl.maxHp, '#f97316');
    }

    // 8. Falling Fuse Bombs
    for (const b of this.bombs) {
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(Math.sin(b.spin) * 0.25);
      this.sprites.bomb.draw(ctx, b.anim, -24, -28, 48, 56, assets, false);
      ctx.restore();
      // Subtle shootable highlight ring
      ctx.save();
      ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(b.x, b.y, 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 9. Diegetic Aim Sightline & Crosshair
    if (isPlaying) {
      this.drawAimIndicator(ctx);
    }

    // 10. Projectiles (Crossbow Bolts & Rapid Gun Bullets)
    this.drawProjectiles(ctx);

    // 11. Muzzle flashes, Shock Rings, Particles & Floating Popups
    for (const fl of this.flashes) {
      ctx.save();
      ctx.translate(fl.x, fl.y);
      ctx.rotate(fl.angle);
      ctx.fillStyle = fl.color;
      ctx.fillRect(-2, -10, 22, 20);
      ctx.fillStyle = '#fff7e6';
      ctx.fillRect(0, -5, 14, 10);
      ctx.restore();
    }

    for (const r of this.rings) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, r.life / r.maxLife);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, Math.max(0, r.radius), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    for (const p of this.particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      const s = Math.max(2, Math.round(p.size));
      ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
      ctx.restore();
    }

    for (const ft of this.floatingTexts) {
      const alpha = Math.min(1, (ft.life / ft.maxLife) * 1.6);
      ctx.save();
      ctx.globalAlpha = Math.max(0, alpha);
      const px = Math.round(14 * ft.scale);
      ctx.font = `bold ${px}px 'Press Start 2P', monospace`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#1f1208';
      ctx.fillText(ft.text, Math.round(ft.x) + 2, Math.round(ft.y) + 2);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
      ctx.restore();
    }

    // 12. Soft Biome Atmospheric Vignette
    this.drawBiomeVignette(ctx);

    // 13. Soft Screen Flash Overlay (Unlock / Hit / Bomber Blast)
    if (this.flashOverlayAlpha > 0) {
      ctx.save();
      ctx.globalAlpha = this.flashOverlayAlpha;
      ctx.fillStyle = this.flashOverlayColor;
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawDesertDustMotes(ctx: CanvasRenderingContext2D): void {
    ctx.save();
    for (const m of this.dustMotes) {
      ctx.globalAlpha = m.alpha;
      ctx.fillStyle = m.size > 5 ? '#fef9c3' : '#fde047';
      ctx.fillRect(Math.round(m.x), Math.round(m.y), m.size, Math.max(2, m.size - 1));
    }
    ctx.restore();
  }

  private drawBiomeVignette(ctx: CanvasRenderingContext2D): void {
    const meta = LEVEL_META[this.currentLevel];
    ctx.save();
    const grad = ctx.createRadialGradient(
      WORLD_W / 2,
      WORLD_H / 2,
      WORLD_W * 0.34,
      WORLD_W / 2,
      WORLD_H / 2,
      WORLD_W * 0.62,
    );
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(1, meta.vignetteColor);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.restore();
  }

  private drawPlayer(
    ctx: CanvasRenderingContext2D,
    assets: Record<string, HTMLImageElement | null>,
    groundY: number,
  ): void {
    const spec = VEHICLE_MAP[this.activeVehicle];
    const centerY = this.getPlayerCenterY();

    // Ground contact shadow (shrinks gracefully with jump/flight height!)
    const heightAbove = spec.isFlying
      ? Math.max(0, groundY - this.playerY)
      : Math.max(0, groundY - this.playerY);
    const shadowScale = Math.max(0.28, 1 - heightAbove / 460);
    ctx.save();
    ctx.fillStyle = 'rgba(20, 14, 8, 0.34)';
    ctx.beginPath();
    ctx.ellipse(
      this.playerX,
      groundY + 3,
      spec.hitboxW * 0.54 * shadowScale,
      10 * shadowScale,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.restore();

    // Active Fruit Aura Sparks
    if (this.rapidFireSec > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 146, 60, 0.72)';
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 6]);
      ctx.beginPath();
      ctx.arc(this.playerX, centerY, Math.max(spec.hitboxW, spec.hitboxH) * 0.58, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    if (this.powerShotSec > 0) {
      ctx.save();
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.72)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.playerX, centerY, Math.max(spec.hitboxW, spec.hitboxH) * 0.64, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Coconut (L1) / Golden Mango (L2) Shield Ring!
    if (this.hasShield) {
      ctx.save();
      const isDesert = this.currentLevel === 2;
      ctx.fillStyle = isDesert
        ? 'rgba(253, 224, 71, 0.18)'
        : 'rgba(45, 212, 191, 0.16)';
      ctx.strokeStyle = isDesert ? '#fde047' : '#5eead4';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(
        this.playerX,
        centerY,
        Math.max(0, Math.max(spec.hitboxW, spec.hitboxH) * 0.68),
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Sprite Draw (blink softly during invulnerability frames)
    const blink =
      this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0;
    const renderer = this.getActivePlayerRenderer();
    const flipX =
      spec.id === 'car' &&
      this.playerAnim.currentAction === 'run' &&
      Boolean(spec.flipRunWhenRight);

    ctx.save();
    if (blink) ctx.globalAlpha = 0.5;
    if (this.playerHitFlash > 0) ctx.globalAlpha = 0.65;

    if (spec.isFlying) {
      const tilt = Math.max(-0.22, Math.min(0.22, this.playerVy / 1400));
      ctx.translate(this.playerX, this.playerY);
      ctx.rotate(tilt);
      renderer.draw(
        ctx,
        this.playerAnim,
        -spec.drawW / 2,
        -spec.drawH / 2,
        spec.drawW,
        spec.drawH,
        assets,
        flipX,
      );
    } else {
      renderer.draw(
        ctx,
        this.playerAnim,
        this.playerX - spec.drawW / 2,
        this.playerY - spec.drawH,
        spec.drawW,
        spec.drawH,
        assets,
        flipX,
      );
    }
    ctx.restore();
  }

  private drawProjectiles(ctx: CanvasRenderingContext2D): void {
    for (const pr of this.projectiles) {
      const ang = Math.atan2(pr.vy, pr.vx);
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(ang);
      if (pr.weapon === 'crossbow') {
        // Glowing piercing steel-wood bolt!
        ctx.fillStyle = pr.powered ? '#d946ef' : '#38bdf8';
        ctx.fillRect(-18, -5, 32, 10);
        ctx.fillStyle = '#fff7e6';
        ctx.fillRect(-14, -2, 26, 4);
        // Steel arrowhead
        ctx.fillStyle = '#e2e8f0';
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(8, -7);
        ctx.lineTo(8, 7);
        ctx.closePath();
        ctx.fill();
        // Feather fletching
        ctx.fillStyle = '#facc15';
        ctx.fillRect(-20, -6, 6, 12);
      } else {
        // Fast golden bullet!
        ctx.fillStyle = pr.powered ? '#e879f9' : '#f59e0b';
        ctx.fillRect(-12, -4, 22, 8);
        ctx.fillStyle = '#fff7e6';
        ctx.fillRect(-4, -2, 14, 4);
      }
      ctx.restore();
    }
  }

  private drawAimIndicator(ctx: CanvasRenderingContext2D): void {
    const muzzle = this.getMuzzleWorldPos();
    ctx.save();
    ctx.strokeStyle = this.usingMouseAim
      ? 'rgba(255, 247, 230, 0.32)'
      : 'rgba(253, 224, 71, 0.34)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 10]);
    ctx.beginPath();
    ctx.moveTo(muzzle.x, muzzle.y);
    ctx.lineTo(this.aimX, this.aimY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Crisp pixel reticle at target or cursor
    const color =
      this.lockedTargetType === 'bomb'
        ? '#fde047'
        : this.lockedTargetType === 'plane'
          ? '#fb923c'
          : this.usingMouseAim
            ? '#38bdf8'
            : '#a3e635';
    ctx.strokeStyle = '#1f1208';
    ctx.lineWidth = 5;
    this.strokeReticle(ctx, this.aimX, this.aimY, this.usingMouseAim ? 14 : 18);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    this.strokeReticle(ctx, this.aimX, this.aimY, this.usingMouseAim ? 14 : 18);
    ctx.restore();
  }

  private strokeReticle(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.moveTo(x - r - 6, y);
    ctx.lineTo(x - r + 5, y);
    ctx.moveTo(x + r - 5, y);
    ctx.lineTo(x + r + 6, y);
    ctx.moveTo(x, y - r - 6);
    ctx.lineTo(x, y - r + 5);
    ctx.moveTo(x, y + r - 5);
    ctx.lineTo(x, y + r + 6);
    ctx.stroke();
  }

  private drawBombGroundMarker(
    ctx: CanvasRenderingContext2D,
    tx: number,
    groundY: number,
    normHeight: number,
  ): void {
    const meta = LEVEL_META[this.currentLevel];
    const pulse = 1 + Math.sin(performance.now() * 0.025) * 0.14;
    const r = Math.max(12, 34 * (1 - normHeight * 0.45) * pulse);
    ctx.save();
    ctx.strokeStyle = this.currentLevel === 2 ? '#b45309' : meta.bombMarkerColor;
    ctx.lineWidth = this.currentLevel === 2 ? 5 : 4;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 2, r, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = meta.bombMarkerColor;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.ellipse(tx, groundY + 2, Math.max(6, r - 3), 8, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = meta.bombMarkerFill;
    ctx.fill();
    ctx.restore();
  }

  private drawTrailDetails(ctx: CanvasRenderingContext2D, groundY: number): void {
    const isDesert = this.currentLevel === 2;
    const meta = LEVEL_META[this.currentLevel];
    const tileW = 160;
    const offset = ((this.scrollX % tileW) + tileW) % tileW;
    ctx.save();
    for (let x = -offset; x < WORLD_W + tileW; x += tileW) {
      if (isDesert) {
        // Warm golden ochre sand-ripples & tiny sandstone pebbles!
        ctx.fillStyle = 'rgba(217, 119, 6, 0.22)';
        ctx.fillRect(Math.round(x + 12), groundY + 8, 52, 4);
        ctx.fillStyle = 'rgba(254, 240, 138, 0.45)';
        ctx.fillRect(Math.round(x + 16), groundY + 6, 44, 2);
        // Sandstone pebbles
        ctx.fillStyle = meta.pebbleDark;
        ctx.fillRect(Math.round(x + 92), groundY + 13, 12, 5);
        ctx.fillStyle = meta.pebbleLight;
        ctx.fillRect(Math.round(x + 94), groundY + 11, 8, 3);
        // Tiny golden dust crest along sand ridge
        ctx.fillStyle = '#fde68a';
        ctx.fillRect(Math.round(x + 126), groundY - 2, 16, 2);
      } else {
        // Forest pebbles & grass tufts along trail rim
        ctx.fillStyle = meta.pebbleDark;
        ctx.fillRect(Math.round(x + 28), groundY + 12, 10, 5);
        ctx.fillStyle = meta.pebbleLight;
        ctx.fillRect(Math.round(x + 30), groundY + 11, 6, 3);
        ctx.fillStyle = '#3f6b29';
        ctx.fillRect(Math.round(x + 96), groundY - 6, 4, 8);
        ctx.fillRect(Math.round(x + 102), groundY - 10, 4, 12);
        ctx.fillRect(Math.round(x + 108), groundY - 5, 4, 7);
      }
    }

    // Distance Milestone Signposts matching the active biome!
    const pxPerM = getConfig('pixelsPerMeter');
    const milestones = isDesert
      ? [50, 150, 300, 500, 720, 1000]
      : [50, 150, 280, 420, 580, 760, 1000];
    for (const m of milestones) {
      const worldX = m * pxPerM;
      const screenX = PLAYER_HOME_X + (worldX - this.distancePx);
      if (screenX < -120 || screenX > WORLD_W + 120) continue;
      // Post
      ctx.fillStyle = isDesert ? '#78350f' : '#5c3a21';
      ctx.fillRect(Math.round(screenX - 5), groundY - 88, 10, 88);
      // Plaque
      const isGoal = m === 1000;
      ctx.fillStyle = isGoal ? '#fde047' : isDesert ? '#451a03' : '#3a2415';
      ctx.strokeStyle = isGoal
        ? '#92400e'
        : isDesert
          ? '#fde047'
          : '#ffe27a';
      ctx.lineWidth = 3;
      ctx.fillRect(Math.round(screenX - 42), groundY - 116, 84, 30);
      ctx.strokeRect(Math.round(screenX - 42), groundY - 116, 84, 30);
      ctx.font = "bold 12px 'Press Start 2P', monospace";
      ctx.textAlign = 'center';
      ctx.fillStyle = isGoal ? '#451a03' : isDesert ? '#fef9c3' : '#ffe27a';
      ctx.fillText(isGoal ? 'GOAL!' : `${m}m`, Math.round(screenX), groundY - 96);
    }
    ctx.restore();
  }

  private drawMiniHpBar(
    ctx: CanvasRenderingContext2D,
    cx: number,
    topY: number,
    width: number,
    hp: number,
    maxHp: number,
    fillColor: string,
  ): void {
    const h = 8;
    const x = Math.round(cx - width / 2);
    const y = Math.round(topY);
    const pct = Math.max(0, Math.min(1, hp / Math.max(1, maxHp)));
    ctx.save();
    ctx.fillStyle = '#1f1208';
    ctx.fillRect(x - 2, y - 2, width + 4, h + 4);
    ctx.fillStyle = '#4a1d1d';
    ctx.fillRect(x, y, width, h);
    ctx.fillStyle = fillColor;
    ctx.fillRect(x, y, Math.round(width * pct), h);
    ctx.restore();
  }

  private drawDemoScene(
    ctx: CanvasRenderingContext2D,
    assets: Record<string, HTMLImageElement | null>,
    groundY: number,
  ): void {
    // Live animated preview behind the Cosimic_Orb title card!
    if (this.currentLevel === 2) {
      // Desert Camel hero preview + soaring golden Desert Plane overhead!
      this.sprites.camel.draw(
        ctx,
        this.playerAnim,
        this.playerX - 66,
        groundY - 114,
        132,
        114,
        assets,
        false,
      );
      const planeFlyFrame = Math.floor(this.demoTime * 14) % 16;
      this.sprites.desert_plane.draw(
        ctx,
        {currentAction: 'idle', currentFrame: planeFlyFrame, timer: 0},
        210 + Math.sin(this.demoTime * 1.4) * 35,
        120 + Math.cos(this.demoTime * 2.2) * 10,
        186,
        72,
        assets,
        false,
      );
    } else {
      this.sprites.survivor.draw(
        ctx,
        this.playerAnim,
        this.playerX - 46,
        groundY - 122,
        92,
        122,
        assets,
        false,
      );
    }
    const boarFrame = Math.floor(this.demoTime * 14) % 16;
    this.sprites.wild_boar.draw(
      ctx,
      {currentAction: 'run', currentFrame: boarFrame, timer: 0},
      this.demoBoarX - 58,
      groundY - 72,
      116,
      72,
      assets,
      false,
    );
    const planeFrame = Math.floor(this.demoTime * 12) % 16;
    this.sprites.enemy_bomber.draw(
      ctx,
      {currentAction: 'idle', currentFrame: planeFrame, timer: 0},
      this.demoBomberX - 88,
      152 + Math.sin(this.demoTime * 2.5) * 14,
      176,
      80,
      assets,
      false,
    );
  }
}
