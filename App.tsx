// tslint:disable
/* eslint-disable */
import {
  ArrowUp,
  Crosshair,
  Heart,
  HelpCircle,
  Home,
  Lock,
  Menu,
  Play,
  RefreshCw,
  RotateCw,
  Shield,
  Sparkles,
  Trophy,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import React, {useCallback, useEffect, useRef, useState} from 'react';
import {
  ASSETS_MANIFEST,
  BACKGROUND_MUSIC_URL,
  getConfig,
  getLevelVehicles,
  HIGH_SCORE_STORAGE_KEY,
  LEVEL_META,
  LevelId,
  THEME,
  TOTAL_LEVELS,
  VEHICLE_MAP,
  VehicleId,
  WEAPONS,
} from './constants';
import {
  AdventureEngine,
  createSpriteBank,
  HudSnapshot,
} from './gameEngine';
import {
  createTouchState,
  FloatingStick,
  HoldButton,
  TapButton,
  useTouchMode,
  useTouchReset,
} from './TouchControls';
import BackgroundMusic from './utils/BackgroundMusic';
import {
  createFixedStepper,
  gameAudio,
  GameState,
  MenuOverlay,
  Overlay,
  prepareCanvas,
  useAssets,
  useInput,
  usePageVisibility,
} from './utils/helper';
import {
  usePlayground,
  usePlaygroundGameLifecycle,
  usePlaygroundResume,
  useRpc,
} from './utils/usePlayground';

interface CustomWindow extends Window {
  canHandleBackKey?: boolean;
}

function readStoredBestScore(): number {
  try {
    const raw = window.localStorage.getItem(HIGH_SCORE_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

function writeStoredBestScore(score: number) {
  try {
    window.localStorage.setItem(
      HIGH_SCORE_STORAGE_KEY,
      String(Math.max(0, Math.floor(score))),
    );
  } catch {
    // Ignore storage quota or sandbox restrictions.
  }
}

/** Shows frame 0 of a 16-frame horizontal pixel spritesheet cleanly without stretching. */
function PixelSpriteFrame0({
  url,
  className = 'w-6 h-6',
  alt,
  flip = false,
}: {
  url: string;
  className?: string;
  alt: string;
  flip?: boolean;
}) {
  return (
    <div
      role="img"
      aria-label={alt}
      className={`bg-no-repeat shrink-0 ${className}`}
      style={{
        backgroundImage: `url("${url}")`,
        backgroundSize: '1600% 100%',
        backgroundPosition: '0% 0%',
        imageRendering: 'pixelated',
        transform: flip ? 'scaleX(-1)' : undefined,
      }}
    />
  );
}

function LegendThumb({
  url,
  label,
  accent,
  isDesert = false,
}: {
  url: string;
  label: string;
  accent: string;
  isDesert?: boolean;
}) {
  return (
    <div
      className={`flex flex-col items-center gap-0.5 rounded-md border-2 px-1 py-1 ${
        isDesert
          ? 'bg-[#78350f]/80 border-[#f59e0b]'
          : 'bg-[#24160c] border-[#6e4629]'
      }`}>
      <PixelSpriteFrame0 url={url} className="w-7 h-7" alt={label} />
      <span
        className="text-[9px] font-bold leading-none whitespace-nowrap"
        style={{color: accent}}>
        {label}
      </span>
    </div>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stepperRef = useRef<ReturnType<typeof createFixedStepper>>();
  const spritesRef = useRef(createSpriteBank());
  const engineRef = useRef<AdventureEngine | null>(null);
  if (!engineRef.current) {
    engineRef.current = new AdventureEngine(
      spritesRef.current,
      readStoredBestScore(),
    );
  }

  // --- GLOBAL FONT INJECTION (Crisp 16-bit Pixel-Art Typography) ---
  useEffect(() => {
    document.title = getConfig('title');
    const id = 'cosimic-orb-pixel-fonts';
    if (document.getElementById(id)) return;
    const link = document.createElement('link');
    link.id = id;
    link.rel = 'stylesheet';
    link.href =
      'https://fonts.googleapis.com/css2?family=Press+Start+2P&family=Silkscreen:wght@400;700&display=swap';
    document.head.appendChild(link);
  }, []);

  useEffect(() => {
    gameAudio.setVolume(getConfig('defaultSfxVolume'));
  }, []);

  // --- GLOBAL PAUSE & MENU STATE ---
  const lastCancelRef = useRef(false);
  const [isGameMenuOpen, setIsGameMenuOpen] = useState(false);
  const [isHowToPlayOpen, setIsHowToPlayOpen] = useState(false);
  const [sfxMuted, setSfxMuted] = useState(false);
  const [musicMuted, setMusicMuted] = useState(false);
  const [assistOn, setAssistOn] = useState(false);

  const isGameMenuOpenRef = useRef(isGameMenuOpen);
  isGameMenuOpenRef.current = isGameMenuOpen;
  const isHowToPlayOpenRef = useRef(isHowToPlayOpen);
  isHowToPlayOpenRef.current = isHowToPlayOpen;
  const assistOnRef = useRef(assistOn);
  assistOnRef.current = assistOn;

  // --- TOUCH INPUT STATE (useTouchMode active-input detection) ---
  const touchRef = useRef(createTouchState());
  const showTouchControls = useTouchMode(touchRef);

  // --- PLAYGROUND SDK INTEGRATION ---
  const {sdk, isReady} = usePlayground();
  const [exitChat] = useRpc<Record<string, unknown>, void>('ExitChat');

  // --- ASSETS ---
  const {assets, isReady: assetsReady} = useAssets(ASSETS_MANIFEST);
  const isPageVisible = usePageVisibility();

  const canvasWidth = getConfig('baseCanvasWidth');
  const canvasHeight = getConfig('baseCanvasHeight');

  // Do not remove: Playground save/resume
  const {initialLevel, initialScore, persistenceEnabled, autoStartPending} =
    usePlaygroundResume({
      isReady,
      assetsReady,
      onAutoStart: () => {
        if (gameStateRef.current.status === 'START') {
          initGame();
        }
      },
    });

  const clampedInitialLevel: LevelId =
    Math.min(TOTAL_LEVELS, Math.max(1, initialLevel)) === 2 ? 2 : 1;
  const levelStartScoreRef = useRef(initialScore);
  const prevLevelRef = useRef<number>(clampedInitialLevel);
  const runWonRef = useRef(false);

  const [selectedLevel, setSelectedLevel] = useState<LevelId>(clampedInitialLevel);
  const [gameState, setGameState] = useState<GameState>({
    status: 'START',
    score: initialScore,
    level: clampedInitialLevel,
  });

  const [hud, setHud] = useState<HudSnapshot>(() =>
    engineRef.current!.getHudSnapshot(),
  );

  const gameStateRef = useRef(gameState);
  gameStateRef.current = gameState;

  // Keep Start Screen preview synced with initial saved level if present
  useEffect(() => {
    if (gameStateRef.current.status === 'START') {
      engineRef.current?.setPreviewLevel(selectedLevel);
      if (engineRef.current) {
        setHud(engineRef.current.getHudSnapshot());
      }
    }
  }, [selectedLevel]);

  // Reset touch state on status/menu/pad-hide transitions (placed AFTER useState!)
  useTouchReset(touchRef, gameState.status, showTouchControls, isGameMenuOpen);

  useEffect(() => {
    if (gameState.level !== prevLevelRef.current) {
      prevLevelRef.current = gameState.level;
      levelStartScoreRef.current = gameStateRef.current.score;
    }
  }, [gameState.level]);

  useEffect(() => {
    if (gameState.status === 'VICTORY') {
      runWonRef.current = true;
      gameAudio.playVictoryFanfare();
    } else if (gameState.status === 'LEVEL_COMPLETE') {
      gameAudio.playLevelUpStinger();
    } else if (gameState.status === 'GAME_OVER') {
      gameAudio.playDefeatMotif();
    }
  }, [gameState.status]);

  useEffect(() => {
    const canHandleBackKey = gameState.status !== 'START' || isGameMenuOpen;
    (window as CustomWindow).canHandleBackKey = canHandleBackKey;
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(
        {
          type: 'PLAYGROUND_CAN_HANDLE_BACK_KEY',
          value: canHandleBackKey,
        },
        '*',
      );
    }
  }, [gameState.status, isGameMenuOpen]);

  const inputRef = useInput(canvasRef, true, {
    width: canvasWidth,
    height: canvasHeight,
  });

  // --- Core Game Lifecycle ---

  const startRun = useCallback(
    (level: number, score: number) => {
      const targetLevel: LevelId = level >= 2 ? 2 : 1;
      levelStartScoreRef.current = score;
      prevLevelRef.current = targetLevel;
      runWonRef.current = false;
      setSelectedLevel(targetLevel);
      setIsGameMenuOpen(false);
      setIsHowToPlayOpen(false);

      engineRef.current?.startNewRun(targetLevel, score);
      if (engineRef.current) {
        setHud(engineRef.current.getHudSnapshot());
      }
      setGameState({
        status: 'PLAYING',
        level: targetLevel,
        score,
      });

      if (sdk) {
        sdk.startGame();
      }
    },
    [sdk],
  );

  const initGame = useCallback(() => {
    if (persistenceEnabled && !runWonRef.current && gameStateRef.current.status !== 'START') {
      startRun(gameStateRef.current.level, levelStartScoreRef.current);
    } else {
      const target =
        gameStateRef.current.status === 'START'
          ? selectedLevel
          : gameStateRef.current.level;
      startRun(target, 0);
    }
  }, [startRun, persistenceEnabled, selectedLevel]);

  const retryCurrentLevel = useCallback(() => {
    startRun(gameStateRef.current.level, levelStartScoreRef.current);
  }, [startRun]);

  const advanceToLevel2 = useCallback(() => {
    const carryScore = gameStateRef.current.score;
    gameAudio.playConfirmSelect();
    startRun(2, carryScore);
  }, [startRun]);

  const resetGame = useCallback(() => {
    startRun(1, 0);
  }, [startRun]);

  const keepRidingEndless = useCallback(() => {
    gameAudio.playCrispClick();
    engineRef.current?.continueEndless();
    if (engineRef.current) {
      setHud(engineRef.current.getHudSnapshot());
    }
    setGameState((prev) => ({
      ...prev,
      status: 'PLAYING',
    }));
  }, []);

  const quitToMenu = useCallback(() => {
    setIsGameMenuOpen(false);
    setIsHowToPlayOpen(false);
    const previewLv: LevelId = gameStateRef.current.level >= 2 ? 2 : 1;
    setSelectedLevel(previewLv);
    engineRef.current?.setPreviewLevel(previewLv);
    if (engineRef.current) {
      setHud(engineRef.current.getHudSnapshot());
    }
    setGameState((prev) => ({
      ...prev,
      status: 'START',
    }));
  }, []);

  const handleSelectPreviewLevel = useCallback((level: LevelId) => {
    gameAudio.playCrispClick();
    setSelectedLevel(level);
    engineRef.current?.setPreviewLevel(level);
    if (engineRef.current) {
      setHud(engineRef.current.getHudSnapshot());
    }
    setGameState((prev) => ({
      ...prev,
      level,
    }));
  }, []);

  const toggleSfx = useCallback(() => {
    const nextMuted = gameAudio.toggleMute();
    setSfxMuted(nextMuted);
    if (!nextMuted) gameAudio.playCrispClick();
  }, []);

  const toggleMusic = useCallback(() => {
    setMusicMuted((prev) => !prev);
    gameAudio.playCrispClick();
  }, []);

  const toggleAssist = useCallback(() => {
    setAssistOn((prev) => !prev);
    gameAudio.playCrispClick();
  }, []);

  const handleSelectVehicle = useCallback((id: VehicleId) => {
    if (gameStateRef.current.status !== 'PLAYING') return;
    const switched = engineRef.current?.selectVehicle(id);
    if (switched && engineRef.current) {
      setHud(engineRef.current.getHudSnapshot());
    }
  }, []);

  const handleSwapWeapon = useCallback(() => {
    if (gameStateRef.current.status !== 'PLAYING') return;
    engineRef.current?.swapWeapon();
    if (engineRef.current) {
      setHud(engineRef.current.getHudSnapshot());
    }
  }, []);

  // --- PLAYGROUND SDK SCORE & LIFECYCLE REPORTING ---
  usePlaygroundGameLifecycle(gameState, sdk);

  // Auto-start when ?autoplay is in the URL
  const hasAutoplayed = useRef(false);
  useEffect(() => {
    if (
      !hasAutoplayed.current &&
      new URLSearchParams(window.location.search).has('autoplay')
    ) {
      hasAutoplayed.current = true;
      initGame();
    }
  }, [initGame]);

  // Global keyboard shortcuts:
  // J/F/Enter = Fire (auto-aim), Space = Jump, Q/Tab = Swap Weapon,
  // 1-7 = Select Vehicle, V = Cycle Vehicle, P = Pause, M = Mute, R = Restart
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const key = e.key.toLowerCase();

      if (key === 'm' && !e.repeat) {
        const nextMuted = gameAudio.toggleMute();
        setSfxMuted(nextMuted);
        setMusicMuted(nextMuted);
        return;
      }

      if (
        key === 'p' &&
        !e.repeat &&
        gameStateRef.current.status === 'PLAYING'
      ) {
        if (isHowToPlayOpenRef.current) {
          setIsHowToPlayOpen(false);
        } else {
          setIsGameMenuOpen((prev) => !prev);
        }
        return;
      }

      if (
        key === 'r' &&
        !e.repeat &&
        (gameStateRef.current.status === 'PLAYING' ||
          gameStateRef.current.status === 'GAME_OVER')
      ) {
        if (!isGameMenuOpenRef.current && !isHowToPlayOpenRef.current) {
          initGame();
        }
        return;
      }

      if (
        gameStateRef.current.status !== 'PLAYING' ||
        isGameMenuOpenRef.current ||
        isHowToPlayOpenRef.current
      ) {
        return;
      }

      // Spacebar jumps!
      if (e.code === 'Space' && !e.repeat) {
        e.preventDefault();
        engineRef.current?.queueJump();
        return;
      }

      // Firing keys (holdable!)
      if (key === 'j' || key === 'f' || key === 'enter') {
        const active = document.activeElement;
        const isButtonFocused =
          active instanceof HTMLElement && active.tagName === 'BUTTON';
        if (key === 'enter' && isButtonFocused) return;
        engineRef.current?.setFireKeyHeld(true);
        return;
      }

      // Weapon swap
      if ((key === 'q' || key === 'tab') && !e.repeat) {
        e.preventDefault();
        engineRef.current?.swapWeapon();
        if (engineRef.current) {
          setHud(engineRef.current.getHudSnapshot());
        }
        return;
      }

      // Cycle unlocked vehicles
      if (key === 'v' && !e.repeat) {
        engineRef.current?.cycleUnlockedVehicle();
        if (engineRef.current) {
          setHud(engineRef.current.getHudSnapshot());
        }
        return;
      }

      // Direct vehicle selection (1-7 in L1, 1-6 in L2)
      if (key >= '1' && key <= '7' && !e.repeat) {
        const idx = Number.parseInt(key, 10) - 1;
        const levelVehicles = getLevelVehicles(engineRef.current?.getLevel() ?? 1);
        const target = levelVehicles[idx];
        if (target) {
          engineRef.current?.selectVehicle(target.id);
          if (engineRef.current) {
            setHud(engineRef.current.getHudSnapshot());
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (key === 'j' || key === 'f' || key === 'enter') {
        engineRef.current?.setFireKeyHeld(false);
      }
    };

    const onBlur = () => {
      engineRef.current?.setFireKeyHeld(false);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [initGame]);

  // Engine callbacks (stable across frames)
  const callbacksRef = useRef({
    onHudUpdate: (snapshot: HudSnapshot) => {
      setHud(snapshot);
    },
    onScoreChange: (score: number) => {
      if (score > (engineRef.current?.getStartedBest() ?? 0)) {
        writeStoredBestScore(score);
      }
      setGameState((prev) => (prev.score === score ? prev : {...prev, score}));
    },
    onLevelComplete: (snapshot: HudSnapshot) => {
      writeStoredBestScore(snapshot.bestScore);
      setHud(snapshot);
      setGameState((prev) => ({
        ...prev,
        status: 'LEVEL_COMPLETE',
        score: snapshot.score,
        level: 1,
      }));
    },
    onVictory: (snapshot: HudSnapshot) => {
      writeStoredBestScore(snapshot.bestScore);
      setHud(snapshot);
      setGameState((prev) => ({
        ...prev,
        status: 'VICTORY',
        score: snapshot.score,
        level: 2,
      }));
    },
    onGameOver: (snapshot: HudSnapshot) => {
      writeStoredBestScore(snapshot.bestScore);
      setHud(snapshot);
      setGameState((prev) => ({
        ...prev,
        status: 'GAME_OVER',
        score: snapshot.score,
      }));
    },
  });

  // --- Update & Draw (called strictly via refs in animation loop) ---
  const update = (deltaTime: number) => {
    const engine = engineRef.current;
    if (!engine) return;
    if (isGameMenuOpenRef.current || isHowToPlayOpenRef.current) return;

    const status = gameStateRef.current.status;
    if (status === 'START') {
      engine.updateDemo(deltaTime);
      return;
    }
    if (status !== 'PLAYING') return;

    engine.update(
      deltaTime,
      inputRef.current,
      touchRef.current,
      assistOnRef.current,
      callbacksRef.current,
    );
  };

  const draw = (ctx: CanvasRenderingContext2D) => {
    prepareCanvas(ctx, canvasWidth, canvasHeight);
    const engine = engineRef.current;
    if (!engine) return;
    engine.draw(ctx, assets, gameStateRef.current.status === 'PLAYING');
  };

  const updateRef = useRef(update);
  const drawRef = useRef(draw);
  updateRef.current = update;
  drawRef.current = draw;

  const drawCanvasFrame = useCallback(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (ctx) drawRef.current(ctx);
  }, []);

  // --- Global Cancel / Escape Handling ---
  const handleCancelInput = useCallback(() => {
    const input = inputRef.current;
    if (!input) return;
    const cancelPressed = input.actions.cancel;
    if (cancelPressed && !lastCancelRef.current) {
      if (isHowToPlayOpenRef.current) {
        setIsHowToPlayOpen(false);
      } else {
        const currentStatus = gameStateRef.current.status;
        if (currentStatus === 'START') {
          exitChat({}).catch(() => {});
        } else if (currentStatus === 'PLAYING') {
          setIsGameMenuOpen((prev) => !prev);
        } else if (
          currentStatus === 'GAME_OVER' ||
          currentStatus === 'VICTORY' ||
          currentStatus === 'LEVEL_COMPLETE'
        ) {
          quitToMenu();
        }
      }
    }
    lastCancelRef.current = cancelPressed;
  }, [exitChat, inputRef, quitToMenu]);

  // Persistent 60 FPS animation loop
  useEffect(() => {
    if (!isPageVisible) return;

    stepperRef.current = createFixedStepper(
      getConfig('stepMs'),
      getConfig('maxSubSteps'),
    );
    let raf = 0;
    const loop = (time: number) => {
      handleCancelInput();
      stepperRef.current?.(time, (dt) => updateRef.current(dt));
      drawCanvasFrame();
      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [assetsReady, drawCanvasFrame, handleCancelInput, isPageVisible]);

  const isMusicPlaying =
    gameState.status === 'PLAYING' && !isGameMenuOpen && !isHowToPlayOpen;
  const activeLevel: LevelId =
    gameState.status === 'START' ? selectedLevel : hud.level;
  const isDesert = activeLevel === 2;
  const levelMeta = LEVEL_META[activeLevel];
  const levelVehicles = getLevelVehicles(activeLevel);
  const activeWeaponSpec = WEAPONS[hud.activeWeapon];
  const activeVehicleSpec = VEHICLE_MAP[hud.activeVehicle] ?? VEHICLE_MAP.foot;
  const distPct = Math.max(
    0,
    Math.min(100, Math.round((hud.distanceM / Math.max(1, hud.targetDistanceM)) * 100)),
  );

  // Biome-driven palette helper classes (L1 emerald-timber / L2 golden-sandstone yellow!)
  const cardCls = isDesert
    ? 'bg-[#451a03] border-[#fde047] shadow-[inset_0_3px_0_#d97706,0_8px_0_#2b1002]'
    : 'bg-[#3a2415] border-[#211309] shadow-[inset_0_3px_0_#825331,0_8px_0_#190e06]';
  const titleCls = isDesert
    ? 'text-[#fde047] drop-shadow-[0_3px_0_#2b1002]'
    : 'text-[#ffe27a] drop-shadow-[0_3px_0_#211309]';
  const bodyBoxCls = isDesert
    ? 'text-[#451a03] bg-[#fef9c3] border-[#d97706] shadow-[inset_0_2px_0_rgba(255,255,255,0.65)]'
    : 'text-[#2b1b0e] bg-[#f5e6c8] border-[#785130] shadow-[inset_0_2px_0_rgba(255,255,255,0.5)]';
  const primaryBtnCls = isDesert
    ? 'border-[#78350f] bg-[#facc15] hover:bg-[#fde047] text-[#451a03] shadow-[inset_0_2px_0_rgba(255,255,255,0.65),0_4px_0_#78350f]'
    : 'border-[#1e3817] bg-[#59b040] hover:bg-[#6bc94e] text-[#fff7e6] shadow-[inset_0_2px_0_rgba(255,255,255,0.4),0_4px_0_#1e3817]';
  const secondaryBtnCls = isDesert
    ? 'border-[#451a03] bg-[#f59e0b] hover:bg-[#fbbf24] text-[#451a03] shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_4px_0_#2b1002]'
    : 'border-[#5c350a] bg-[#f5b62b] hover:bg-[#ffd059] text-[#2c1a0e] shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_4px_0_#4a2a07]';
  const menuTileCls = isDesert
    ? 'bg-[#78350f] hover:bg-[#92400e] text-[#fef9c3] border-[#f59e0b] shadow-[0_2px_0_#2b1002]'
    : 'bg-[#2a1a0f] hover:bg-[#4a2e1b] text-[#fff7e6] border-[#6e4629] shadow-[0_2px_0_#190e06]';

  return (
    <div
      className={`fixed inset-0 overflow-hidden touch-none flex flex-col items-center justify-between select-none transition-colors duration-300 ${
        isDesert ? 'text-[#fef9c3]' : 'text-[#fff7e6]'
      }`}
      style={{
        background: levelMeta.bgGradient,
        fontFamily: THEME.fontBody,
      }}>
      {!assetsReady && (
        <div
          className={`absolute inset-0 z-50 flex flex-col items-center justify-center gap-4 ${
            isDesert ? 'bg-[#78350f] text-[#fef9c3]' : 'bg-[#18424c] text-[#fff7e6]'
          }`}>
          <div
            className={`w-14 h-14 rounded-xl border-[3px] flex items-center justify-center ${
              isDesert
                ? 'bg-[#451a03] border-[#fde047] shadow-[inset_0_2px_0_#d97706,0_4px_0_#2b1002]'
                : 'bg-[#3a2415] border-[#241409] shadow-[inset_0_2px_0_#7d5030,0_4px_0_#1a0f08]'
            }`}>
            <div className="w-6 h-6 bg-[#fde047] border-2 border-[#f59e0b] animate-bounce" />
          </div>
          <div
            className="text-xs sm:text-sm font-bold tracking-wider uppercase text-[#fde047] drop-shadow-[0_2px_0_#241409]"
            style={{fontFamily: THEME.fontDisplay}}>
            Loading Trail...
          </div>
        </div>
      )}

      <BackgroundMusic
        url={BACKGROUND_MUSIC_URL}
        isPlaying={isMusicPlaying}
        isMuted={musicMuted}
        volume={getConfig('defaultMusicVolume')}
      />

      {/* Compact Biome-Themed Pixel HUD Header (strict 360px portrait zero overflow!) */}
      <header
        className={`w-full max-w-full overflow-x-hidden flex flex-wrap items-center justify-between gap-x-1.5 gap-y-1 px-2 sm:px-3 py-1.5 z-20 shrink-0 border-b-[3px] transition-colors duration-300 ${
          isDesert
            ? 'bg-[#451a03]/95 border-[#f59e0b] shadow-[inset_0_2px_0_#d97706,0_3px_0_rgba(69,26,3,0.65)]'
            : 'bg-[#3a2415]/95 border-[#211309] shadow-[inset_0_2px_0_#7d5030,0_3px_0_rgba(14,24,16,0.45)]'
        }`}>
        <div className="flex flex-wrap items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
          <div
            className={`px-1.5 py-0.5 text-[10px] sm:text-xs font-bold tracking-tight whitespace-nowrap max-[400px]:hidden ${
              isDesert
                ? 'text-[#fde047] drop-shadow-[0_2px_0_#2b1002]'
                : 'text-[#ffe27a] drop-shadow-[0_2px_0_#1f1208]'
            }`}
            style={{fontFamily: THEME.fontDisplay}}>
            {getConfig('title')}
          </div>

          {/* Crisp Chapter Level Badge (L1 / L2) */}
          <div
            className={`px-1.5 py-0.5 rounded border-2 text-[10px] sm:text-xs font-black whitespace-nowrap ${
              isDesert
                ? 'border-[#78350f] bg-[#facc15] text-[#451a03]'
                : 'border-[#1f3b18] bg-[#4f9d3a] text-[#fff7e6]'
            }`}>
            {levelMeta.badge}
          </div>

          {/* HP Hearts + Shield */}
          <div
            className={`px-1.5 py-0.5 rounded border-2 text-[10px] sm:text-xs font-bold whitespace-nowrap flex items-center gap-1 ${
              isDesert
                ? 'border-[#b45309] bg-[#7c2d12] text-[#fef3c7]'
                : 'border-[#7f1d1d] bg-[#361010] text-[#fecaca]'
            }`}>
            <Heart size={11} className="fill-[#ef4444] text-[#ef4444] shrink-0" />
            <span>
              {hud.hp}/{hud.maxHp}
            </span>
            {hud.hasShield && (
              <Shield
                size={11}
                className={
                  isDesert
                    ? 'fill-[#fde047] text-[#fef9c3] shrink-0'
                    : 'fill-[#2dd4bf] text-[#a7f3e8] shrink-0'
                }
              />
            )}
          </div>

          {/* Distance Meter + inline bar */}
          <div
            className={`px-1.5 py-0.5 rounded border-2 text-[10px] sm:text-xs font-bold whitespace-nowrap flex items-center gap-1.5 ${
              isDesert
                ? 'border-[#fde047] bg-[#78350f] text-[#fef08a]'
                : 'border-[#3f6b36] bg-[#1e381b] text-[#bef264]'
            }`}>
            <span>
              {hud.distanceM}
              {hud.endlessMode ? 'm ∞' : `/${hud.targetDistanceM}m`}
            </span>
            {!hud.endlessMode && (
              <div
                className={`hidden sm:block w-12 h-2 rounded-sm border overflow-hidden shrink-0 ${
                  isDesert
                    ? 'bg-[#2b1002] border-[#d97706]'
                    : 'bg-[#0f211c] border-[#3f6b36]'
                }`}>
                <div
                  className="h-full bg-[#fde047] transition-all duration-150"
                  style={{width: `${distPct}%`}}
                />
              </div>
            )}
          </div>

          {/* Score */}
          <div
            className={`px-1.5 py-0.5 rounded border-2 text-[10px] sm:text-xs font-bold whitespace-nowrap ${
              isDesert
                ? 'border-[#d97706] bg-[#2b1002] text-[#fef9c3]'
                : 'border-[#6e4629] bg-[#24160c] text-[#fff7e6]'
            }`}>
            {hud.score.toLocaleString()}
          </div>

          {/* Best Score (compact) */}
          <div
            className={`hidden md:flex px-1.5 py-0.5 rounded border-2 text-[10px] sm:text-xs font-bold whitespace-nowrap items-center gap-1 ${
              isDesert
                ? 'border-[#fde047] bg-[#713f12] text-[#fef08a]'
                : 'border-[#8c6419] bg-[#36250b] text-[#fde047]'
            }`}>
            <Trophy size={11} className="shrink-0" />
            <span>{hud.bestScore.toLocaleString()}</span>
          </div>

          {/* Planes Down */}
          <div
            className={`px-1.5 py-0.5 rounded border-2 text-[10px] sm:text-xs font-bold whitespace-nowrap ${
              isDesert
                ? 'border-[#f59e0b] bg-[#78350f] text-[#fde68a]'
                : 'border-[#9a3412] bg-[#431407] text-[#fdba74]'
            }`}>
            <span className="max-[400px]:hidden">AIR </span>
            {hud.planesDown}
          </div>

          {/* Active Weapon Toggle Pill */}
          <button
            type="button"
            onClick={handleSwapWeapon}
            className={`px-1.5 py-0.5 rounded border-2 text-[10px] sm:text-xs font-bold whitespace-nowrap flex items-center gap-1 cursor-pointer transition-colors ${
              isDesert
                ? 'bg-[#2b1002] hover:bg-[#5c2505]'
                : 'bg-[#162d3a] hover:bg-[#1f4154]'
            }`}
            style={{
              borderColor: isDesert && hud.activeWeapon === 'gun' ? '#fde047' : activeWeaponSpec.color,
              color: isDesert && hud.activeWeapon === 'gun' ? '#fde047' : activeWeaponSpec.color,
            }}>
            <Crosshair size={11} className="shrink-0" />
            <span>{activeWeaponSpec.shortLabel}</span>
          </button>

          {/* Active Pickup Boost Timers */}
          {hud.rapidFireSec > 0 && gameState.status === 'PLAYING' && (
            <div
              className={`px-1.5 py-0.5 rounded border-2 text-[10px] font-bold whitespace-nowrap ${
                isDesert
                  ? 'border-[#fde047] bg-[#78350f] text-[#fef08a]'
                  : 'border-[#fb923c] bg-[#431407] text-[#ffedd5]'
              }`}>
              RF {Math.ceil(hud.rapidFireSec)}s
            </div>
          )}
          {hud.powerShotSec > 0 && gameState.status === 'PLAYING' && (
            <div
              className={`px-1.5 py-0.5 rounded border-2 text-[10px] font-bold whitespace-nowrap ${
                isDesert
                  ? 'border-[#fb923c] bg-[#7c2d12] text-[#ffedd5]'
                  : 'border-[#d946ef] bg-[#3b0764] text-[#fae8ff]'
              }`}>
              PWR {Math.ceil(hud.powerShotSec)}s
            </div>
          )}
          {hud.speedBoostSec > 0 && gameState.status === 'PLAYING' && (
            <div
              className={`px-1.5 py-0.5 rounded border-2 text-[10px] font-bold whitespace-nowrap ${
                isDesert
                  ? 'border-[#fef08a] bg-[#854d0e] text-[#fefce8]'
                  : 'border-[#2dd4bf] bg-[#134e4a] text-[#ccfbf1]'
              }`}>
              SPD {Math.ceil(hud.speedBoostSec)}s
            </div>
          )}
        </div>

        {/* Right Corner: Menu / Sound Toggle Cluster */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              const nextMuted = gameAudio.toggleMute();
              setSfxMuted(nextMuted);
              setMusicMuted(nextMuted);
            }}
            aria-label={sfxMuted ? 'Unmute Sound' : 'Mute Sound'}
            className={`hidden sm:flex min-h-[30px] w-8 items-center justify-center rounded-md border-2 cursor-pointer ${
              isDesert
                ? 'border-[#d97706] bg-[#2b1002] hover:bg-[#78350f] text-[#fde047]'
                : 'border-[#6e4629] bg-[#24160c] hover:bg-[#4a2e1b] text-[#ffe27a]'
            }`}>
            {sfxMuted ? <VolumeX size={13} /> : <Volume2 size={13} />}
          </button>
          <button
            type="button"
            onClick={() => {
              gameAudio.playCrispClick();
              if (gameStateRef.current.status === 'PLAYING') {
                setIsGameMenuOpen((prev) => !prev);
              } else {
                setIsHowToPlayOpen(true);
              }
            }}
            aria-label="Menu"
            data-testid="menu-button"
            className={`shrink-0 min-h-[30px] px-2.5 py-1 rounded-md border-2 active:translate-y-[1px] text-xs font-bold flex items-center gap-1 transition-all cursor-pointer ${
              isDesert
                ? 'border-[#78350f] bg-[#facc15] hover:bg-[#fde047] text-[#451a03] shadow-[inset_0_2px_0_rgba(255,255,255,0.55),0_2px_0_#78350f]'
                : 'border-[#1f3b18] bg-[#4f9d3a] hover:bg-[#62b947] text-[#fff7e6] shadow-[inset_0_2px_0_rgba(255,255,255,0.35),0_2px_0_#1b3315]'
            }`}>
            <Menu size={14} />
            <span className="max-[400px]:hidden">Menu</span>
          </button>
        </div>
      </header>

      {/* Main Responsive Canvas Area (crisp pixel-art scaling!) */}
      <div className="flex-1 w-full min-h-0 relative flex items-center justify-center">
        <canvas
          ref={canvasRef}
          width={canvasWidth}
          height={canvasHeight}
          aria-label={`${getConfig('title')} game arena`}
          style={{
            aspectRatio: `${canvasWidth} / ${canvasHeight}`,
            width: `min(100%, calc(100vh * ${canvasWidth} / ${canvasHeight}))`,
            imageRendering: 'pixelated',
          }}
          className={`h-auto max-w-full max-h-full block cursor-crosshair ${assetsReady ? 'opacity-100' : 'opacity-0'}`}
        />

        {/* Slim Top-Center Vehicle Switcher Dock (0 px² overlap with mobile bottom touch controls!) */}
        {gameState.status === 'PLAYING' && !isGameMenuOpen && (
          <div
            className={`absolute top-1.5 left-1/2 -translate-x-1/2 z-20 max-w-[97%] overflow-x-auto touch-auto flex items-center gap-1 px-1.5 py-1 rounded-lg border-2 shadow-[0_3px_0_rgba(20,12,6,0.5)] ${
              isDesert
                ? 'bg-[#451a03]/92 border-[#f59e0b]'
                : 'bg-[#2c1a0e]/90 border-[#6e4629]'
            }`}>
            {levelVehicles.map((v) => {
              const unlocked = hud.unlockedVehicles.includes(v.id);
              const active = hud.activeVehicle === v.id;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => handleSelectVehicle(v.id)}
                  title={`${v.name} — ${unlocked ? v.perk : `Unlocks at ${v.unlockMeters}m`}`}
                  className={`shrink-0 px-1.5 py-0.5 rounded border-2 flex items-center gap-1 text-[9px] sm:text-[10px] font-bold transition-all whitespace-nowrap ${
                    active
                      ? isDesert
                        ? 'bg-[#fde047] border-[#fefce8] text-[#451a03] shadow-[0_2px_0_#78350f] scale-[1.03]'
                        : 'bg-[#f5b62b] border-[#fff7e6] text-[#2c1a0e] shadow-[0_2px_0_#5c350a] scale-[1.03]'
                      : unlocked
                        ? isDesert
                          ? 'bg-[#78350f] border-[#d97706] text-[#fef9c3] hover:bg-[#92400e] cursor-pointer'
                          : 'bg-[#3a2415] border-[#825331] text-[#fff7e6] hover:bg-[#52341f] cursor-pointer'
                        : isDesert
                          ? 'bg-[#2b1002]/85 border-[#78350f] text-[#b4834e] opacity-80 cursor-not-allowed'
                          : 'bg-[#1f130a]/80 border-[#4a3220] text-[#9c8266] opacity-75 cursor-not-allowed'
                  }`}>
                  <span className="opacity-80">{v.keyDigit}</span>
                  <PixelSpriteFrame0
                    url={v.thumbUrl}
                    className={`w-5 h-5 ${unlocked ? '' : 'grayscale opacity-45'}`}
                    alt={v.shortName}
                  />
                  <span className="hidden sm:inline">{v.shortName}</span>
                  {!unlocked && (
                    <span className="flex items-center gap-0.5 text-[8px] text-[#fde047]">
                      <Lock size={8} />
                      {v.unlockMeters}m
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Celebratory Vehicle Unlock Toast Banner */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.unlockToast && (
            <div
              className={`absolute top-14 left-1/2 -translate-x-1/2 z-[25] pointer-events-none px-4 py-1.5 rounded-lg border-[3px] flex items-center gap-2 animate-bounce ${
                isDesert
                  ? 'bg-[#fde047] border-[#451a03] text-[#451a03] shadow-[0_5px_0_#78350f]'
                  : 'bg-[#f5b62b] border-[#fff7e6] text-[#2c1a0e] shadow-[0_5px_0_#5c350a]'
              }`}>
              <Sparkles size={16} className="shrink-0" />
              <div className="text-center leading-tight">
                <div
                  className="text-[10px] sm:text-xs font-black tracking-wider"
                  style={{fontFamily: THEME.fontDisplay}}>
                  {hud.unlockToast.title}
                </div>
                <div className="text-[9px] font-bold">
                  {hud.unlockToast.subtitle}
                </div>
              </div>
            </div>
          )}

        {/* Post-Start Launch Gap Countdown Badge */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          hud.launchText && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-[25]">
              <div
                className={`text-4xl sm:text-5xl font-black tracking-widest animate-pulse ${
                  isDesert
                    ? 'text-[#fde047] drop-shadow-[0_4px_0_#451a03]'
                    : 'text-[#ffe27a] drop-shadow-[0_4px_0_#241409]'
                }`}
                style={{fontFamily: THEME.fontDisplay}}>
                {hud.launchText}
              </div>
            </div>
          )}

        {/* Subtle Desktop Control Hint Chip (hidden while touch controls active!) */}
        {gameState.status === 'PLAYING' &&
          !isGameMenuOpen &&
          !showTouchControls && (
            <div
              className={`absolute bottom-2.5 left-4 pointer-events-none z-10 flex items-center gap-2 px-2.5 py-1 rounded-lg border-2 text-[10px] font-bold ${
                isDesert
                  ? 'bg-[#451a03]/88 border-[#f59e0b] text-[#fef9c3]'
                  : 'bg-[#2c1a0e]/85 border-[#6e4629] text-[#f5e6c8]'
              }`}>
              <span style={{color: activeVehicleSpec.accent}}>
                {levelMeta.badge}: {activeVehicleSpec.name}
              </span>
              <span className={isDesert ? 'text-[#f59e0b]' : 'text-[#9c8266]'}>|</span>
              <span>
                {hud.isFlying ? 'W/S Fly' : 'Space Jump'} &middot; Click/J Fire &middot; Q Swap &middot; 1-{levelVehicles.length} Ride
              </span>
            </div>
          )}
      </div>

      {/* Two-Thumb Touch Controls (ONLY rendered when active input is touch/pen!) */}
      {showTouchControls &&
        gameState.status === 'PLAYING' &&
        !isGameMenuOpen && (
          <div className="absolute inset-0 z-30 pointer-events-none">
            <FloatingStick
              touch={touchRef}
              radius={getConfig('stickRadiusPx')}
              axis={hud.isFlying ? 'xy' : 'x'}
              biome={activeLevel}
              className="left-8 w-[calc(50%-40px)] max-w-[220px] h-[45%] max-h-[200px] min-h-[120px]"
              style={{bottom: 'calc(28px + env(safe-area-inset-bottom, 0px))'}}
            />
            <div
              className="absolute right-8 flex flex-wrap justify-end items-end gap-3 max-w-[calc(50%-40px)]"
              style={{bottom: 'calc(28px + env(safe-area-inset-bottom, 0px))'}}>
              <TapButton
                touch={touchRef}
                name="swap"
                className={`w-14 h-14 min-w-[48px] min-h-[48px] rounded-full border-[3px] flex flex-col items-center justify-center gap-0.5 text-[9px] font-bold ${
                  isDesert
                    ? 'border-[#fde047] bg-[#92400e]/85 text-[#fef9c3] shadow-[0_3px_0_#451a03]'
                    : 'border-[#a7f3e8] bg-[#164e63]/85 text-[#fff7e6] shadow-[0_3px_0_#083344]'
                }`}>
                <RefreshCw size={17} />
                <span>{activeWeaponSpec.shortLabel}</span>
              </TapButton>
              <TapButton
                touch={touchRef}
                name="jump"
                className={`w-14 h-14 min-w-[48px] min-h-[48px] rounded-full border-[3px] flex flex-col items-center justify-center gap-0.5 text-[9px] font-bold ${
                  isDesert
                    ? 'border-[#fef08a] bg-[#d97706]/85 text-[#451a03] shadow-[0_3px_0_#451a03]'
                    : 'border-[#d9f99d] bg-[#3f6b29]/85 text-[#fff7e6] shadow-[0_3px_0_#1b3315]'
                }`}>
                <ArrowUp size={19} />
                <span>{hud.isFlying ? 'UP' : 'JUMP'}</span>
              </TapButton>
              <HoldButton
                touch={touchRef}
                name="fire"
                className={`w-16 h-16 sm:w-20 sm:h-20 min-w-[48px] min-h-[48px] rounded-full border-[3px] flex flex-col items-center justify-center gap-0.5 text-[10px] font-black tracking-wider ${
                  isDesert
                    ? 'border-[#fffbeb] bg-[#facc15]/90 text-[#451a03] shadow-[inset_0_2px_0_rgba(255,255,255,0.6),0_4px_0_#78350f]'
                    : 'border-[#fff7e6] bg-[#f59e0b]/85 text-[#2c1a0e] shadow-[inset_0_2px_0_rgba(255,255,255,0.45),0_4px_0_#78350f]'
                }`}>
                <Zap size={21} />
                <span>FIRE</span>
              </HoldButton>
            </div>
          </div>
        )}

      {/* START Screen Overlay (Direct Level Select: L1 Forest / L2 Egypt Desert!) */}
      {gameState.status === 'START' && !autoStartPending && assetsReady && (
        <MenuOverlay
          tone="neutral"
          zIndex={40}
          backdropClassName={
            isDesert
              ? 'bg-[#78350f]/35 backdrop-blur-[1px]'
              : 'bg-[#183324]/45 backdrop-blur-[1px]'
          }>
          <div
            className={`w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center border-[4px] rounded-xl p-5 [@media(max-height:450px)]:p-3 gap-2.5 [@media(max-height:450px)]:gap-1.5 transition-colors duration-300 ${cardCls}`}>
            {/* Top Badge Row (hidden on short landscape) */}
            <div className="flex flex-wrap items-center justify-center gap-2 [@media(max-height:450px)]:hidden">
              <span
                className={`px-2.5 py-0.5 rounded border-2 text-[10px] font-bold tracking-wider uppercase ${
                  isDesert
                    ? 'border-[#78350f] bg-[#facc15] text-[#451a03]'
                    : 'border-[#1f3b18] bg-[#4f9d3a] text-[#fff7e6]'
                }`}>
                {isDesert ? 'Camel → Plane · 1000m' : 'Cycle → Plane · 1000m'}
              </span>
              {hud.bestScore > 0 && (
                <span className="px-2.5 py-0.5 rounded border-2 border-[#f59e0b] bg-[#2b1002] text-[10px] font-bold tracking-wider text-[#fde047] flex items-center gap-1">
                  <Trophy size={11} /> BEST {hud.bestScore.toLocaleString()}
                </span>
              )}
            </div>

            <h1
              className={`text-xl sm:text-2xl [@media(max-height:450px)]:text-lg leading-tight font-black text-center py-0.5 ${titleCls}`}
              style={{fontFamily: THEME.fontDisplay}}>
              {getConfig('title')}
            </h1>

            <p
              className={`border-2 rounded-lg px-3 py-1.5 text-[11px] sm:text-xs text-center line-clamp-2 leading-snug max-w-sm ${bodyBoxCls}`}>
              {isDesert
                ? 'Cross the Pyramids on Camel, ATV, Jeep, Heli & Plane with Water, Dates, Chicken & Mango boosts!'
                : 'Fight boars, bulls & bomber planes across Forest & Egypt Desert with 2 full chapters!'}
            </p>

            {/* Compact Biome Chapter Selector Pills */}
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleSelectPreviewLevel(1)}
                className={`min-h-[42px] px-2.5 py-1.5 rounded-lg border-[3px] font-bold text-[11px] sm:text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeLevel === 1
                    ? 'bg-[#4f9d3a] border-[#fef9c3] text-[#fff7e6] shadow-[0_3px_0_#1e3817] scale-[1.02]'
                    : 'bg-[#2a1a0f] border-[#6e4629] text-[#d6cba8] hover:bg-[#3e2918]'
                }`}>
                <span>L1: Forest</span>
              </button>
              <button
                type="button"
                onClick={() => handleSelectPreviewLevel(2)}
                className={`min-h-[42px] px-2.5 py-1.5 rounded-lg border-[3px] font-bold text-[11px] sm:text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                  activeLevel === 2
                    ? 'bg-[#facc15] border-[#fffbeb] text-[#451a03] shadow-[0_3px_0_#78350f] scale-[1.02]'
                    : 'bg-[#451a03]/80 border-[#b45309] text-[#fde68a] hover:bg-[#78350f]'
                }`}>
                <span>L2: Egypt Desert</span>
              </button>
            </div>

            {/* Primary CTA ALWAYS above legend for short-landscape budget */}
            <div className="w-full grid grid-cols-1 [@media(max-height:450px)]:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  initGame();
                }}
                autoFocus
                data-testid="start-button"
                className={`w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-lg border-[3px] font-black text-sm sm:text-base [@media(max-height:450px)]:text-xs tracking-wider active:translate-y-[2px] transition-all flex items-center justify-center gap-2 cursor-pointer ${primaryBtnCls}`}
                style={{fontFamily: THEME.fontDisplay}}>
                <Play size={18} fill="currentColor" />
                {isDesert ? 'PLAY L2' : 'PLAY'}
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className={`w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-lg border-[3px] font-bold text-xs sm:text-sm tracking-wider active:translate-y-[2px] transition-all flex items-center justify-center gap-2 cursor-pointer ${secondaryBtnCls}`}>
                <HelpCircle size={17} />
                How to Play
              </button>
            </div>

            {/* Compact Biome Asset Preview Strip (hidden on short landscape) */}
            {isDesert ? (
              <div className="w-full grid grid-cols-5 gap-1 pt-0.5 [@media(max-height:450px)]:hidden">
                <LegendThumb
                  url={ASSETS_MANIFEST.vehicle_camel_run}
                  label="Camel"
                  accent="#fde047"
                  isDesert
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.vehicle_atv_run}
                  label="ATV"
                  accent="#fbbf24"
                  isDesert
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.vehicle_jeep_run}
                  label="Jeep"
                  accent="#fdba74"
                  isDesert
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.pickup_chicken_idle}
                  label="Chicken"
                  accent="#fef08a"
                  isDesert
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.vehicle_desert_plane_idle}
                  label="Plane!"
                  accent="#fef9c3"
                  isDesert
                />
              </div>
            ) : (
              <div className="w-full grid grid-cols-5 gap-1 pt-0.5 [@media(max-height:450px)]:hidden">
                <LegendThumb
                  url={ASSETS_MANIFEST.survivor_hero_idle}
                  label="Hero"
                  accent="#bef264"
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.wild_boar_quad_running}
                  label="Boar"
                  accent="#fbbf24"
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.charging_bull_quad_running}
                  label="Bull"
                  accent="#f87171"
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.enemy_bomber_plane_idle}
                  label="Bomber"
                  accent="#fb923c"
                />
                <LegendThumb
                  url={ASSETS_MANIFEST.vehicle_plane_idle}
                  label="Plane!"
                  accent="#ffe27a"
                />
              </div>
            )}
          </div>
        </MenuOverlay>
      )}

      {/* GAME MENU Overlay (Pause Screen) */}
      {isGameMenuOpen && gameState.status === 'PLAYING' && (
        <MenuOverlay
          tone="neutral"
          zIndex={40}
          backdropClassName={
            isDesert
              ? 'bg-[#2b1002]/80 backdrop-blur-sm'
              : 'bg-[#181008]/80 backdrop-blur-sm'
          }>
          <div
            className={`w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center border-[4px] rounded-xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-1.5 ${cardCls}`}>
            <h2
              className={`text-xl sm:text-2xl [@media(max-height:450px)]:text-lg leading-tight font-black tracking-wider ${titleCls}`}
              style={{fontFamily: THEME.fontDisplay}}>
              PAUSED
            </h2>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsGameMenuOpen(false);
              }}
              className={`w-full min-h-[48px] px-4 py-2.5 [@media(max-height:450px)]:py-2 rounded-lg border-[3px] font-black text-sm sm:text-base [@media(max-height:450px)]:text-xs tracking-wider active:translate-y-[2px] transition-all flex items-center justify-center gap-2 cursor-pointer ${primaryBtnCls}`}
              style={{fontFamily: THEME.fontDisplay}}>
              <Play size={18} fill="currentColor" />
              RESUME
            </button>

            <div className="w-full grid grid-cols-2 gap-2 [@media(max-height:450px)]:gap-1.5">
              <button
                type="button"
                onClick={toggleSfx}
                className={`min-h-[48px] px-3 py-2 rounded-lg font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-1.5 cursor-pointer ${menuTileCls}`}>
                {sfxMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                SFX: {sfxMuted ? 'Off' : 'On'}
              </button>
              <button
                type="button"
                onClick={toggleMusic}
                className={`min-h-[48px] px-3 py-2 rounded-lg font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-1.5 cursor-pointer ${menuTileCls}`}>
                {musicMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                Music: {musicMuted ? 'Off' : 'On'}
              </button>
              <button
                type="button"
                onClick={toggleAssist}
                className={`min-h-[48px] px-3 py-2 rounded-lg font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                  assistOn
                    ? isDesert
                      ? 'bg-[#a16207] border-[#fef08a] text-[#fefce8] shadow-[0_2px_0_#2b1002]'
                      : 'bg-[#2a5424] border-[#84cc16] text-[#f7fee7] shadow-[0_2px_0_#190e06]'
                    : menuTileCls
                }`}>
                <Shield size={16} />
                Assist: {assistOn ? 'On' : 'Off'}
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  setIsHowToPlayOpen(true);
                }}
                className={`min-h-[48px] px-3 py-2 rounded-lg font-bold text-xs sm:text-sm border-2 flex items-center justify-center gap-1.5 cursor-pointer ${
                  isDesert
                    ? 'bg-[#78350f] hover:bg-[#92400e] text-[#fef08a] border-[#fde047] shadow-[0_2px_0_#2b1002]'
                    : 'bg-[#2a1a0f] hover:bg-[#4a2e1b] text-[#a7f3e8] border-[#2f7d6e] shadow-[0_2px_0_#190e06]'
                }`}>
                <HelpCircle size={16} />
                How to Play
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  retryCurrentLevel();
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg font-bold text-xs sm:text-sm bg-[#8a5715] hover:bg-[#a66b1d] text-[#fff7e6] border-2 border-[#f5b62b] shadow-[0_2px_0_#2b1a07] flex items-center justify-center gap-1.5 cursor-pointer">
                <RotateCw size={16} />
                Try Level Again
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  quitToMenu();
                }}
                className="min-h-[48px] px-3 py-2 rounded-lg font-bold text-xs sm:text-sm bg-[#6b211e] hover:bg-[#872a26] text-[#ffe4e6] border-2 border-[#e05b4f] shadow-[0_2px_0_#290d0b] flex items-center justify-center gap-1.5 cursor-pointer">
                <Home size={16} />
                Quit to Menu
              </button>
            </div>
          </div>
        </MenuOverlay>
      )}

      {/* HOW TO PLAY Overlay */}
      {isHowToPlayOpen && (
        <MenuOverlay
          tone="neutral"
          zIndex={60}
          backdropClassName={
            isDesert
              ? 'bg-[#2b1002]/90 backdrop-blur-sm'
              : 'bg-[#181008]/90 backdrop-blur-sm'
          }>
          <div
            className={`w-full max-w-md max-h-[calc(100dvh-16px)] overflow-y-auto flex flex-col items-center border-[4px] rounded-xl p-5 [@media(max-height:450px)]:p-3 gap-3 [@media(max-height:450px)]:gap-2 ${cardCls}`}>
            <h2
              className={`text-lg sm:text-xl font-black tracking-wider ${titleCls}`}
              style={{fontFamily: THEME.fontDisplay}}>
              HOW TO PLAY
            </h2>

            <div
              className={`w-full space-y-1.5 text-[11px] sm:text-xs border-[3px] rounded-lg p-3 leading-relaxed ${bodyBoxCls}`}>
              <p>
                <strong className="text-[#1f5c4d]">Move &amp; Fly:</strong> A/D or
                Arrows move; Space/W jumps on ground. In Helicopter &amp; Plane,
                W/S or Stick Y flies anywhere in the sky!
              </p>
              <p>
                <strong className="text-[#0c4a6e]">Weapons (Q / Tab):</strong>{' '}
                Crossbow fires piercing bolts; Rapid Gun sprays fast shots to
                blast falling bombs &amp; bomber planes (+400!).
              </p>
              <p>
                <strong className="text-[#1e4620]">L1 Forest (1&ndash;7):</strong>{' '}
                Cycle 50m &middot; Bike 150m &middot; Car 280m &middot; Truck 420m
                &middot; Heli 580m &middot; Plane 760m. Fruits: Apple, Citrus,
                Berry, Coconut.
              </p>
              <p>
                <strong className="text-[#92400e]">L2 Egypt (1&ndash;6):</strong>{' '}
                Camel 50m &middot; ATV 150m &middot; Jeep 300m (crushes all!)
                &middot; Heli 500m &middot; Plane 720m. Food: Water (+1 HP),
                Dates (Turbo), Chicken (Power), Mango (Shield+Speed).
              </p>
            </div>

            <button
              type="button"
              autoFocus
              onClick={() => {
                gameAudio.playCrispClick();
                setIsHowToPlayOpen(false);
              }}
              className={`w-full min-h-[48px] px-4 py-2.5 rounded-lg border-[3px] font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer ${primaryBtnCls}`}
              style={{fontFamily: THEME.fontDisplay}}>
              <X size={18} />
              BACK
            </button>
          </div>
        </MenuOverlay>
      )}

      {/* LEVEL 1 COMPLETE -> Advance to Level 2: Egypt Desert & Pyramids! */}
      {gameState.status === 'LEVEL_COMPLETE' && (
        <Overlay
          title="LEVEL 1 CLEAR!"
          description={`Forest Cleared! Score: ${hud.score.toLocaleString()} carries into Egypt!`}
          actionLabel="PLAY LEVEL 2: EGYPT DESERT"
          onAction={advanceToLevel2}
          icon={<Play size={18} fill="currentColor" />}
          tone="victory">
          <div className="w-full flex flex-col items-center gap-2">
            {hud.newBest && (
              <div className="px-3 py-1 rounded-md border-2 border-[#78350f] bg-[#fde047] text-[#451a03] text-[10px] font-black tracking-widest flex items-center gap-1 shadow-[0_2px_0_#78350f]">
                <Trophy size={13} /> NEW BEST!
              </div>
            )}
            <div className="w-full grid grid-cols-3 gap-1.5 text-center bg-[#451a03] border-2 border-[#fde047] rounded-lg p-2 text-[10px] [@media(max-height:450px)]:hidden">
              <div>
                <div className="text-[#fde68a]">PLANES</div>
                <div className="font-black text-[#fb923c] text-xs">
                  {hud.planesDown}
                </div>
              </div>
              <div>
                <div className="text-[#fde68a]">BEASTS</div>
                <div className="font-black text-[#fef9c3] text-xs">
                  {hud.beastsDefeated}
                </div>
              </div>
              <div>
                <div className="text-[#fde68a]">FRUITS</div>
                <div className="font-black text-[#bef264] text-xs">
                  {hud.fruitsEaten}
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  retryCurrentLevel();
                }}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-[#3a2415] hover:bg-[#52341f] text-[#ffe27a] border-2 border-[#825331] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <RotateCw size={14} />
                Replay L1
              </button>
              <button
                type="button"
                onClick={keepRidingEndless}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-[#1d3320] hover:bg-[#2a4a2e] text-[#fff7e6] border-2 border-[#4f9d3a] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <Sparkles size={14} />
                Keep Riding
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {/* GAME OVER Overlay */}
      {gameState.status === 'GAME_OVER' && (
        <Overlay
          title={isDesert ? 'DESERT FALLEN' : 'TRAIL FALLEN'}
          description={`${levelMeta.badge} ${levelMeta.shortName} · ${hud.distanceM}m · Score: ${hud.score.toLocaleString()}`}
          actionLabel="RETRY LEVEL"
          onAction={() => {
            gameAudio.playCrispClick();
            retryCurrentLevel();
          }}
          icon={<RotateCw size={18} />}
          tone="danger">
          <div className="w-full flex flex-col items-center gap-2">
            {hud.newBest && (
              <div className="px-3 py-1 rounded-md border-2 border-[#5c350a] bg-[#fde047] text-[#451a03] text-[10px] font-black tracking-widest flex items-center gap-1 shadow-[0_2px_0_#4a2a07]">
                <Sparkles size={13} /> NEW BEST!
              </div>
            )}
            <div
              className={`w-full grid grid-cols-3 gap-1.5 text-center border-2 rounded-lg p-2 text-[10px] [@media(max-height:450px)]:hidden ${
                isDesert
                  ? 'bg-[#451a03] border-[#f59e0b]'
                  : 'bg-[#24160c] border-[#6e4629]'
              }`}>
              <div>
                <div className={isDesert ? 'text-[#fde68a]' : 'text-[#c8a464]'}>BEST</div>
                <div className="font-black text-[#fde047] text-xs">
                  {hud.bestScore.toLocaleString()}
                </div>
              </div>
              <div>
                <div className={isDesert ? 'text-[#fde68a]' : 'text-[#c8a464]'}>PLANES</div>
                <div className="font-black text-[#fb923c] text-xs">
                  {hud.planesDown}
                </div>
              </div>
              <div>
                <div className={isDesert ? 'text-[#fde68a]' : 'text-[#c8a464]'}>BEASTS</div>
                <div className="font-black text-[#fca5a5] text-xs">
                  {hud.beastsDefeated}
                </div>
              </div>
              <div>
                <div className={isDesert ? 'text-[#fde68a]' : 'text-[#c8a464]'}>
                  {isDesert ? 'FOOD' : 'FRUITS'}
                </div>
                <div className="font-black text-[#86efac] text-xs">
                  {hud.fruitsEaten}
                </div>
              </div>
              <div>
                <div className={isDesert ? 'text-[#fde68a]' : 'text-[#c8a464]'}>BOMBS</div>
                <div className="font-black text-[#fde047] text-xs">
                  {hud.bombsShot}
                </div>
              </div>
              <div>
                <div className={isDesert ? 'text-[#fde68a]' : 'text-[#c8a464]'}>RIDES</div>
                <div className="font-black text-[#7dd3fc] text-xs">
                  {hud.unlockedVehicles.length - 1}/{hud.totalUnlockableVehicles}
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  startRun(isDesert ? 1 : 2, 0);
                }}
                className={`min-h-[44px] px-3 py-2 rounded-lg border-2 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${
                  isDesert
                    ? 'bg-[#2a5424] hover:bg-[#3a6b30] text-[#fff7e6] border-[#84cc16]'
                    : 'bg-[#78350f] hover:bg-[#92400e] text-[#fde047] border-[#f59e0b]'
                }`}>
                <Play size={14} fill="currentColor" />
                {isDesert ? 'Level 1' : 'Level 2'}
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  quitToMenu();
                }}
                className={`min-h-[44px] px-3 py-2 rounded-lg border-2 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer ${menuTileCls}`}>
                <Home size={14} />
                Main Menu
              </button>
            </div>
          </div>
        </Overlay>
      )}

      {/* VICTORY Overlay (Chapter 2 Egypt Desert & Both Chapters Cleared!) */}
      {gameState.status === 'VICTORY' && (
        <Overlay
          title="VICTORY!"
          description={`Both Chapters Cleared · Final Score: ${hud.score.toLocaleString()}`}
          actionLabel="ENDLESS DESERT"
          onAction={keepRidingEndless}
          icon={<Play size={18} fill="currentColor" />}
          tone="victory">
          <div className="w-full flex flex-col items-center gap-2">
            {hud.newBest && (
              <div className="px-3 py-1 rounded-md border-2 border-[#78350f] bg-[#fde047] text-[#451a03] text-[10px] font-black tracking-widest flex items-center gap-1 shadow-[0_2px_0_#78350f]">
                <Trophy size={13} /> NEW BEST!
              </div>
            )}
            <div className="w-full grid grid-cols-3 gap-1.5 text-center bg-[#451a03] border-2 border-[#fde047] rounded-lg p-2 text-[10px] [@media(max-height:450px)]:hidden">
              <div>
                <div className="text-[#fde68a]">BEST</div>
                <div className="font-black text-[#fde047] text-xs">
                  {hud.bestScore.toLocaleString()}
                </div>
              </div>
              <div>
                <div className="text-[#fde68a]">PLANES</div>
                <div className="font-black text-[#fb923c] text-xs">
                  {hud.planesDown}
                </div>
              </div>
              <div>
                <div className="text-[#fde68a]">BEASTS</div>
                <div className="font-black text-[#fef9c3] text-xs">
                  {hud.beastsDefeated}
                </div>
              </div>
              <div>
                <div className="text-[#fde68a]">FOOD</div>
                <div className="font-black text-[#bef264] text-xs">
                  {hud.fruitsEaten}
                </div>
              </div>
              <div>
                <div className="text-[#fde68a]">BOMBS</div>
                <div className="font-black text-[#fde047] text-xs">
                  {hud.bombsShot}
                </div>
              </div>
              <div>
                <div className="text-[#fde68a]">DISTANCE</div>
                <div className="font-black text-[#7dd3fc] text-xs">
                  {hud.distanceM}m
                </div>
              </div>
            </div>
            <div className="w-full grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  resetGame();
                }}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-[#2a5424] hover:bg-[#3a6b30] text-[#fff7e6] border-2 border-[#84cc16] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <Play size={14} fill="currentColor" />
                Level 1
              </button>
              <button
                type="button"
                onClick={() => {
                  gameAudio.playCrispClick();
                  startRun(2, 0);
                }}
                className="min-h-[44px] px-3 py-2 rounded-lg bg-[#78350f] hover:bg-[#92400e] text-[#fde047] border-2 border-[#fde047] font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer">
                <RotateCw size={14} />
                Play Again
              </button>
            </div>
          </div>
        </Overlay>
      )}
    </div>
  );
}
