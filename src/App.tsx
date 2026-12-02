import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Volume2,
  VolumeX,
  Music,
  SkipForward,
  Timer,
  TimerOff,
  ArrowLeft,
  RotateCcw,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { ALL_PDF_CARDS, DeckFilter, drawRandomRound, GameCard } from './data/cards';
import { CUSTOM_LINK_CONFIG, GAME_SETTINGS } from './config/gameConfig';
import { audioManager } from './audio/audioManager';
import { GeometricCardFrame } from './components/GeometricCardFrame';
import { CrownGraphic } from './components/CrownGraphic';

type GamePhase = 'TITLE_MENU' | 'PLAYING' | 'COUNTDOWN' | 'ROUND_RESULT';

interface RoundSummary {
  crownedPlayer: string;
  topLosses: number;
  wasTie: boolean;
  standings: Array<{ name: string; losses: number }>;
}

const DEFAULT_PLAYERS = ['player #01', 'player #02', 'player #03', 'player #04'];

export default function App() {
  // Game State Machine
  const [phase, setPhase] = useState<GamePhase>('TITLE_MENU');

  // Players & Menu Setup
  const [playerCount, setPlayerCount] = useState<number>(4);
  const [playerNames, setPlayerNames] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('adm_players_v2');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length >= GAME_SETTINGS.MIN_PLAYERS) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage error
    }
    return DEFAULT_PLAYERS;
  });
  const [deckFilter, setDeckFilter] = useState<DeckFilter>('all');

  // Active Round State
  const [roundCards, setRoundCards] = useState<GameCard[]>([]);
  const [cardIndex, setCardIndex] = useState<number>(0);
  const [secondsLeft, setSecondsLeft] = useState<number>(GAME_SETTINGS.WAIT_SECONDS);
  const [voteOpen, setVoteOpen] = useState<boolean>(false);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [selectedLoserFlash, setSelectedLoserFlash] = useState<string | null>(null);

  // Countdown & Final Reveal
  const [countdownStep, setCountdownStep] = useState<number>(1);
  const [roundSummary, setRoundSummary] = useState<RoundSummary | null>(null);

  // Audio & UI Controls
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isMusicOn, setIsMusicOn] = useState<boolean>(true);
  const [isTimerSoundOn, setIsTimerSoundOn] = useState<boolean>(true);
  const [logoError, setLogoError] = useState<boolean>(false);

  const timerRef = useRef<number | null>(null);
  const transitionRef = useRef<number | null>(null);

  const activePlayers = playerNames.slice(0, playerCount).map((name, i) => {
    const clean = name.trim();
    return clean || `player #${String(i + 1).padStart(2, '0')}`;
  });

  const clearAllTimers = useCallback(() => {
    audioManager.stopCountdown15s();
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (transitionRef.current !== null) {
      window.clearTimeout(transitionRef.current);
      transitionRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearAllTimers();
      audioManager.stopBackgroundMusic();
    };
  }, [clearAllTimers]);

  // Persist players
  useEffect(() => {
    try {
      localStorage.setItem('adm_players_v2', JSON.stringify(playerNames));
    } catch {
      // Ignore storage error
    }
  }, [playerNames]);

  // 15-second question timer
  useEffect(() => {
    if (phase !== 'PLAYING') return;

    clearAllTimers();
    setSecondsLeft(GAME_SETTINGS.WAIT_SECONDS);
    setVoteOpen(false);
    setSelectedLoserFlash(null);
    audioManager.startCountdown15s();

    timerRef.current = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          if (timerRef.current !== null) {
            window.clearInterval(timerRef.current);
            timerRef.current = null;
          }
          audioManager.stopCountdown15s();
          setVoteOpen(true);
          audioManager.playTimerReady();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearAllTimers();
  }, [phase, cardIndex, clearAllTimers]);

  // Final 1 -> 2 -> 3 countdown
  useEffect(() => {
    if (phase !== 'COUNTDOWN') return;

    clearAllTimers();
    setCountdownStep(1);
    audioManager.playCountdownTick(1);

    const t2 = window.setTimeout(() => {
      setCountdownStep(2);
      audioManager.playCountdownTick(2);
    }, 850);

    const t3 = window.setTimeout(() => {
      setCountdownStep(3);
      audioManager.playCountdownTick(3);
    }, 1700);

    const tReveal = window.setTimeout(() => {
      setPhase('ROUND_RESULT');
      audioManager.playCrownReveal();
    }, 2600);

    return () => {
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.clearTimeout(tReveal);
    };
  }, [phase, clearAllTimers]);

  const handleChangeCount = (delta: number) => {
    const next = playerCount + delta;
    if (next < GAME_SETTINGS.MIN_PLAYERS || next > GAME_SETTINGS.MAX_PLAYERS) return;

    audioManager.playPlayerClick();
    setPlayerCount(next);
    setPlayerNames((prev) => {
      const copy = [...prev];
      for (let i = 0; i < next; i++) {
        if (!copy[i]) {
          copy[i] = `player #${String(i + 1).padStart(2, '0')}`;
        }
      }
      return copy;
    });
  };

  const handleUpdateName = (index: number, value: string) => {
    setPlayerNames((prev) => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleBlurName = (index: number) => {
    setPlayerNames((prev) => {
      const copy = [...prev];
      if (!copy[index]?.trim()) {
        copy[index] = `player #${String(index + 1).padStart(2, '0')}`;
      }
      return copy;
    });
  };

  const startRound = () => {
    clearAllTimers();
    audioManager.playRandomClick();
    audioManager.startBackgroundMusic();
    audioManager.playCardChange();

    const drawn = drawRandomRound(deckFilter, GAME_SETTINGS.ROUND_SIZE);
    const initialScores: Record<string, number> = {};
    activePlayers.forEach((p) => {
      initialScores[p] = 0;
    });

    setRoundCards(drawn);
    setCardIndex(0);
    setScores(initialScores);
    setRoundSummary(null);
    setPhase('PLAYING');
  };

  const returnToMenu = () => {
    clearAllTimers();
    audioManager.playPlayerClick();
    setPhase('TITLE_MENU');
  };

  const handleSelectLoser = (playerName: string) => {
    if (selectedLoserFlash) return;

    clearAllTimers();
    audioManager.playPlayerClick();
    setSelectedLoserFlash(playerName);

    const updatedScores = {
      ...scores,
      [playerName]: (scores[playerName] || 0) + 1,
    };
    setScores(updatedScores);

    transitionRef.current = window.setTimeout(() => {
      const nextIdx = cardIndex + 1;
      if (nextIdx < roundCards.length) {
        audioManager.playCardChange();
        setCardIndex(nextIdx);
      } else {
        // Compute final standings before countdown
        const standings = Object.entries(updatedScores)
          .map(([name, losses]) => ({ name, losses }))
          .sort((a, b) => b.losses - a.losses);

        const topLosses = standings[0]?.losses ?? 0;
        const tied = standings.filter((s) => s.losses === topLosses);
        const picked = tied[Math.floor(Math.random() * tied.length)];

        setRoundSummary({
          crownedPlayer: picked?.name ?? activePlayers[0],
          topLosses,
          wasTie: tied.length > 1,
          standings,
        });
        setPhase('COUNTDOWN');
      }
    }, 220);
  };

  const handleSkipWait = () => {
    clearAllTimers();
    audioManager.playRandomClick();
    setSecondsLeft(0);
    setVoteOpen(true);
    audioManager.playTimerReady();
  };

  const handleToggleMute = () => {
    const nextMuted = audioManager.toggleMute();
    setIsMuted(nextMuted);
    if (!nextMuted) {
      audioManager.playRandomClick();
    }
  };

  const handleToggleMusic = () => {
    audioManager.playRandomClick();
    const nextMusic = audioManager.toggleMusic();
    setIsMusicOn(nextMusic);
  };

  const handleSkipTrack = () => {
    audioManager.playRandomClick();
    audioManager.skipToRandomTrack();
    setIsMusicOn(true);
  };

  const handleToggleTimerSound = () => {
    audioManager.playRandomClick();
    const nextTimerSound = audioManager.toggleTimerSound();
    setIsTimerSoundOn(nextTimerSound);
  };

  const currentCard = roundCards[cardIndex];
  const progressPercent = (secondsLeft / GAME_SETTINGS.WAIT_SECONDS) * 100;

  return (
    <div className="min-h-screen w-full table-felt-bg flex flex-col items-center justify-between p-3 sm:p-6 relative overflow-hidden">
      {/* Subtle decorative tabletop background card silhouettes */}
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden opacity-15"
        aria-hidden="true"
      >
        <div className="hidden lg:block absolute -left-16 top-24 w-64 h-96 rounded-3xl border-4 border-white/20 -rotate-12" />
        <div className="hidden lg:block absolute -right-12 bottom-16 w-64 h-96 rounded-3xl border-4 border-[#E12D8B]/35 rotate-12" />
      </div>

      {/* Top Game HUD (unobtrusive, pointer-events-none wrapper) */}
      <header className="w-full max-w-[460px] flex items-center justify-between gap-2 z-20 pointer-events-none min-h-[44px]">
        <div className="pointer-events-auto">
          {phase !== 'TITLE_MENU' ? (
            <button
              onClick={returnToMenu}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold transition-colors whitespace-nowrap cursor-pointer min-h-[40px]"
            >
              <ArrowLeft className="w-4 h-4" />
              Menú
            </button>
          ) : (
            <span className="text-xs font-bold text-zinc-400 tracking-wider uppercase px-1">
              61 Cartas · PDF
            </span>
          )}
        </div>

        <div className="text-center">
          {phase === 'PLAYING' && roundCards.length > 0 && (
            <div className="text-xs sm:text-sm font-bold tracking-wider uppercase text-zinc-200 font-mono-num">
              Ronda · {String(cardIndex + 1).padStart(2, '0')} / {roundCards.length}
            </div>
          )}
          {phase === 'COUNTDOWN' && (
            <div className="text-xs font-bold tracking-wider uppercase text-[#E12D8B]">
              Veredicto Final
            </div>
          )}
          {phase === 'ROUND_RESULT' && (
            <div className="text-xs font-bold tracking-wider uppercase text-zinc-300">
              Fin de Ronda
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={handleToggleMusic}
            title={isMusicOn ? 'Pausar música de fondo' : 'Activar música de fondo'}
            aria-label={isMusicOn ? 'Pausar música de fondo' : 'Activar música de fondo'}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isMusicOn && !isMuted
                ? 'bg-white/15 border-white/30 text-white'
                : 'bg-white/5 border-white/15 text-zinc-500'
            }`}
          >
            <Music className="w-4 h-4" />
          </button>
          <button
            onClick={handleSkipTrack}
            title="Siguiente canción aleatoria"
            aria-label="Siguiente canción aleatoria"
            className="w-10 h-10 rounded-xl border bg-white/10 border-white/20 text-white hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
          >
            <SkipForward className="w-4 h-4" />
          </button>
          <button
            onClick={handleToggleTimerSound}
            title={isTimerSoundOn ? 'Desactivar sonido del contador 15s' : 'Activar sonido del contador 15s'}
            aria-label={isTimerSoundOn ? 'Desactivar sonido del contador 15s' : 'Activar sonido del contador 15s'}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              isTimerSoundOn && !isMuted
                ? 'bg-white/15 border-white/30 text-white'
                : 'bg-white/5 border-white/15 text-zinc-500'
            }`}
          >
            {isTimerSoundOn ? <Timer className="w-4 h-4" /> : <TimerOff className="w-4 h-4" />}
          </button>
          <button
            onClick={handleToggleMute}
            title={isMuted ? 'Activar sonido' : 'Silenciar todo'}
            aria-label={isMuted ? 'Activar sonido' : 'Silenciar todo'}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
              !isMuted
                ? 'bg-white/15 border-white/30 text-white'
                : 'bg-red-500/20 border-red-400/40 text-red-300'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Card Table Stage */}
      <main className="w-full max-w-[440px] flex-1 flex items-center justify-center my-3 z-10">
        <AnimatePresence mode="wait">
          {/* ==================== 1. MENÚ PRINCIPAL ==================== */}
          {phase === 'TITLE_MENU' && (
            <motion.div
              key="title-menu"
              initial={{ opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.96 }}
              transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <GeometricCardFrame variant="classic" className="w-full min-h-[78vh]">
                <div className="w-full flex-1 flex flex-col items-center justify-between px-4 py-6 sm:px-6 sm:py-7 gap-4">
                  {/* Logo */}
                  <div className="flex flex-col items-center">
                    {!logoError ? (
                      <img
                        src="/assets/aistudio/logo_d874e12d.png"
                        alt="Amigos de Mierda"
                        referrerPolicy="no-referrer"
                        onError={() => setLogoError(true)}
                        className="w-48 sm:w-52 h-auto object-contain select-none"
                      />
                    ) : (
                      <div className="flex flex-col items-center py-2">
                        <CrownGraphic className="w-20 h-14 mb-1" />
                        <h1 className="font-display text-3xl leading-none tracking-tight text-center uppercase">
                          Amigos de
                          <br />
                          Mierda
                        </h1>
                      </div>
                    )}
                  </div>

                  {/* JUGAR CTA */}
                  <button
                    onClick={startRound}
                    className="font-display bg-[#0A0A0A] text-white border-[3px] border-[#0A0A0A] outline-[3px] outline-[#0A0A0A] outline-offset-[3px] rounded-lg px-9 py-2 text-2xl tracking-wider uppercase hover:bg-zinc-800 active:scale-95 transition-transform cursor-pointer"
                  >
                    JUGAR
                  </button>

                  {/* Cantidad de Amigos */}
                  <div className="flex flex-col items-center gap-2 w-full">
                    <div className="border-2 border-black px-3.5 py-1 text-xs font-extrabold tracking-wider uppercase bg-white">
                      ◆ CANTIDAD DE AMIGOS ◆
                    </div>

                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleChangeCount(-1)}
                        disabled={playerCount <= GAME_SETTINGS.MIN_PLAYERS}
                        aria-label="Restar jugador"
                        className="w-11 h-11 bg-white text-black border-[3px] border-black rounded-xl text-2xl font-bold shadow-[0_3px_0_#000] active:translate-y-0.5 active:shadow-[0_1px_0_#000] disabled:opacity-40 cursor-pointer transition-all"
                      >
                        -
                      </button>
                      <div className="w-16 h-11 border-[3px] border-black flex items-center justify-center text-2xl font-extrabold font-mono-num">
                        {playerCount}
                      </div>
                      <button
                        onClick={() => handleChangeCount(1)}
                        disabled={playerCount >= GAME_SETTINGS.MAX_PLAYERS}
                        aria-label="Agregar jugador"
                        className="w-11 h-11 bg-white text-black border-[3px] border-black rounded-xl text-2xl font-bold shadow-[0_3px_0_#000] active:translate-y-0.5 active:shadow-[0_1px_0_#000] disabled:opacity-40 cursor-pointer transition-all"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Selector de Mazo */}
                  <div className="flex items-center gap-1 p-1 bg-zinc-100 border-2 border-black rounded-xl">
                    {(
                      [
                        { id: 'all', label: `Todas (${ALL_PDF_CARDS.length})` },
                        { id: 'classic', label: 'Clásicas (40)' },
                        { id: 'pink', label: 'Rosas +18 (21)' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          audioManager.playPlayerClick();
                          setDeckFilter(opt.id);
                        }}
                        className={`px-2.5 py-1.5 text-[11px] font-bold rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                          deckFilter === opt.id
                            ? opt.id === 'pink'
                              ? 'bg-[#E12D8B] text-white'
                              : 'bg-black text-white'
                            : 'text-zinc-700 hover:text-black'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  {/* Lista de Jugadores */}
                  <div className="w-full flex flex-col items-center gap-2">
                    <div className="border-2 border-black px-3.5 py-1 text-xs font-extrabold tracking-wider uppercase bg-white">
                      ◆ JUGADORES ◆
                    </div>

                    <div className="w-full flex flex-col gap-2 max-h-[195px] overflow-y-auto px-1 py-1 custom-scroll">
                      {Array.from({ length: playerCount }).map((_, idx) => (
                        <div
                          key={idx}
                          className="flex items-center border-[3px] border-black rounded-[14px] px-2.5 py-1.5 gap-2.5 bg-white"
                        >
                          <div className="bg-black text-white w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold font-mono-num shrink-0">
                            {String(idx + 1).padStart(2, '0')}
                          </div>
                          <input
                            type="text"
                            value={playerNames[idx] ?? `player #${String(idx + 1).padStart(2, '0')}`}
                            onChange={(e) => handleUpdateName(idx, e.target.value)}
                            onBlur={() => handleBlurName(idx)}
                            maxLength={24}
                            aria-label={`Nombre del jugador ${idx + 1}`}
                            className="border-2 border-black rounded-lg px-2.5 py-1 w-full font-bold text-sm focus:outline-none focus:border-[#E12D8B] transition-colors"
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* EMPEZAR CTA */}
                  <div className="w-full flex flex-col items-center pt-1 pb-2">
                    <button
                      onClick={startRound}
                      className="w-[88%] font-display bg-[#0A0A0A] text-white border-[3px] border-[#0A0A0A] outline-[3px] outline-[#0A0A0A] outline-offset-[3px] rounded-lg py-3 text-2xl tracking-wider uppercase hover:bg-zinc-800 active:scale-95 transition-transform cursor-pointer"
                    >
                      EMPEZAR
                    </button>
                  </div>
                </div>
              </GeometricCardFrame>
            </motion.div>
          )}

          {/* ==================== 2. PANTALLA DE JUEGO (1 CARTA POR VEZ) ==================== */}
          {phase === 'PLAYING' && currentCard && (
            <motion.div
              key={`card-${currentCard.id}-${cardIndex}`}
              initial={{ opacity: 0, y: 26, rotate: 2, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, x: -36, rotate: -3, scale: 0.94 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <GeometricCardFrame variant={currentCard.deck} className="w-full min-h-[76vh]">
                <div className="w-full flex-1 flex flex-col justify-between px-5 py-6 sm:px-7 sm:py-7 gap-4">
                  {/* Top card metadata */}
                  <div className="w-full flex items-center justify-between text-xs font-extrabold tracking-wider uppercase text-zinc-500 px-3">
                    <span
                      className={
                        currentCard.deck === 'pink' ? 'text-[#E12D8B]' : 'text-zinc-700'
                      }
                    >
                      {currentCard.deck === 'pink' ? 'Carta Rosa · +18' : 'Carta Clásica'}
                    </span>
                    <span className="font-mono-num text-zinc-800">
                      {String(cardIndex + 1).padStart(2, '0')} / {roundCards.length}
                    </span>
                  </div>

                  {/* Question Text */}
                  <div className="flex-1 flex flex-col items-center justify-center text-center px-2 py-4">
                    <p className="text-2xl sm:text-[1.65rem] font-extrabold leading-snug text-[#0A0A0A] text-balance">
                      {currentCard.text}
                    </p>
                  </div>

                  {/* Bottom Stage: 15s Timer OR Loser Player Selector */}
                  <div className="w-full">
                    {!voteOpen ? (
                      <div className="flex flex-col items-center gap-2.5 pt-2">
                        <div className="w-full flex items-center justify-between text-xs font-bold text-zinc-600">
                          <div className="flex items-center gap-2">
                            <span>Debate entre amigos</span>
                            <button
                              onClick={handleToggleTimerSound}
                              className="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-500 hover:text-black underline underline-offset-2 cursor-pointer"
                            >
                              {isTimerSoundOn && !isMuted ? (
                                <>
                                  <Timer className="w-3 h-3" />
                                  Silenciar contador
                                </>
                              ) : (
                                <>
                                  <TimerOff className="w-3 h-3" />
                                  Activar contador
                                </>
                              )}
                            </button>
                          </div>
                          <span className="font-mono-num text-sm font-extrabold text-black">
                            {secondsLeft}s
                          </span>
                        </div>

                        <div className="w-full h-3 bg-zinc-200 rounded-full overflow-hidden border-2 border-black">
                          <div
                            className={`h-full transition-all duration-1000 ease-linear ${
                              currentCard.deck === 'pink' ? 'bg-[#E12D8B]' : 'bg-black'
                            }`}
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>

                        <button
                          onClick={handleSkipWait}
                          className="text-[11px] font-bold text-zinc-500 hover:text-black underline underline-offset-4 pt-1 cursor-pointer"
                        >
                          Ya decidimos (elegir jugador ahora)
                        </button>
                      </div>
                    ) : (
                      <motion.div
                        initial={{ opacity: 0, y: 12, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="flex flex-col gap-2.5"
                      >
                        <div
                          className={`text-center font-display text-sm sm:text-base tracking-wide uppercase text-white py-2 px-3 rounded-xl ${
                            currentCard.deck === 'pink' ? 'bg-[#E12D8B]' : 'bg-black'
                          }`}
                        >
                          ¿Quién perdió esta pregunta? Presiona al jugador
                        </div>

                        <div className="grid grid-cols-2 gap-2 max-h-[210px] overflow-y-auto p-0.5 custom-scroll">
                          {activePlayers.map((playerName, idx) => {
                            const isFlashing = selectedLoserFlash === playerName;
                            return (
                              <button
                                key={`${playerName}-${idx}`}
                                onClick={() => handleSelectLoser(playerName)}
                                className={`flex items-center gap-2 p-2.5 min-h-[46px] rounded-xl border-[3px] border-black font-bold text-xs sm:text-sm text-left transition-all cursor-pointer ${
                                  isFlashing
                                    ? 'bg-[#E12D8B] text-white scale-95 shadow-none'
                                    : 'bg-white text-black shadow-[0_3px_0_#000] hover:bg-zinc-100 active:translate-y-0.5 active:shadow-[0_1px_0_#000]'
                                }`}
                              >
                                <span
                                  className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-mono-num shrink-0 ${
                                    isFlashing ? 'bg-white text-[#E12D8B]' : 'bg-black text-white'
                                  }`}
                                >
                                  {String(idx + 1).padStart(2, '0')}
                                </span>
                                <span className="truncate">{playerName}</span>
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </div>
                </div>
              </GeometricCardFrame>
            </motion.div>
          )}

          {/* ==================== 3. CONTEO FINAL 1 - 2 - 3 ==================== */}
          {phase === 'COUNTDOWN' && (
            <motion.div
              key="countdown"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full"
            >
              <GeometricCardFrame variant="pink" className="w-full min-h-[72vh]">
                <div className="w-full flex-1 flex flex-col items-center justify-center p-8 text-center gap-5">
                  <p className="text-sm font-extrabold uppercase tracking-widest text-zinc-500">
                    Contando los puntos de mierda...
                  </p>

                  <motion.div
                    key={countdownStep}
                    initial={{ scale: 0.35, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                    className="font-display text-[7.5rem] leading-none text-[#0A0A0A] font-mono-num"
                  >
                    {countdownStep}
                  </motion.div>

                  <p className="text-base font-bold text-[#E12D8B]">
                    ¡Prepárense para conocer al elegido!
                  </p>
                </div>
              </GeometricCardFrame>
            </motion.div>
          )}

          {/* ==================== 4. RESULTADO Y CORONA FINAL ==================== */}
          {phase === 'ROUND_RESULT' && roundSummary && (
            <motion.div
              key="round-result"
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="w-full"
            >
              <GeometricCardFrame variant="classic" className="w-full min-h-[78vh]">
                <div className="w-full flex-1 flex flex-col items-center justify-between px-5 py-6 sm:px-6 sm:py-7 text-center gap-4">
                  {/* Corona de Amigos de Mierda */}
                  <motion.div
                    animate={{ y: [0, -6, 0] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative flex flex-col items-center pt-2"
                  >
                    <CrownGraphic className="w-32 h-22" />
                    <div className="flex items-center gap-1 text-[11px] font-extrabold uppercase tracking-widest text-[#E12D8B] mt-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Corona Oficial</span>
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                  </motion.div>

                  {/* Mensaje Principal */}
                  <div className="space-y-1.5 px-2">
                    <h2 className="font-display text-3xl sm:text-[2rem] leading-tight uppercase text-[#0A0A0A] text-balance">
                      {roundSummary.crownedPlayer} eres el amigo de mierda
                    </h2>
                    <p className="text-xs sm:text-sm font-bold text-zinc-600">
                      Perdió en{' '}
                      <span className="text-[#E12D8B] font-mono-num">
                        {roundSummary.topLosses}
                      </span>{' '}
                      de {roundCards.length} preguntas
                      {roundSummary.wasTie ? ' (definido por desempate)' : ''}
                    </p>
                  </div>

                  {/* Tabla de Puntos */}
                  <div className="w-full border-2 border-black rounded-xl px-3.5 py-2.5 max-h-[150px] overflow-y-auto custom-scroll bg-zinc-50">
                    {roundSummary.standings.map((item, idx) => (
                      <div
                        key={`${item.name}-${idx}`}
                        className="flex items-center justify-between py-1.5 border-b border-zinc-200 last:border-b-0 text-xs sm:text-sm font-bold"
                      >
                        <span className="truncate pr-2">
                          {item.name === roundSummary.crownedPlayer ? '👑 ' : ''}
                          {item.name}
                        </span>
                        <span className="font-mono-num shrink-0 text-zinc-700">
                          {item.losses} pts
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* 3 Botones Finales */}
                  <div className="w-full flex flex-col gap-2.5 pt-1">
                    <button
                      onClick={startRound}
                      className="w-full inline-flex items-center justify-center gap-2 font-display bg-[#E12D8B] text-white border-[3px] border-black rounded-xl py-3 text-lg tracking-wider uppercase shadow-[0_3px_0_#000] hover:bg-[#c82178] active:translate-y-0.5 active:shadow-[0_1px_0_#000] transition-all cursor-pointer"
                    >
                      <RotateCcw className="w-5 h-5" />
                      Siguiente Ronda
                    </button>

                    <button
                      onClick={returnToMenu}
                      className="w-full inline-flex items-center justify-center gap-2 font-display bg-black text-white border-[3px] border-black rounded-xl py-2.5 text-base tracking-wider uppercase hover:bg-zinc-800 active:scale-[0.98] transition-all cursor-pointer"
                    >
                      Ir al Menú
                    </button>

                    <a
                      href={CUSTOM_LINK_CONFIG.url}
                      target={CUSTOM_LINK_CONFIG.openInNewTab ? '_blank' : undefined}
                      rel={CUSTOM_LINK_CONFIG.openInNewTab ? 'noopener noreferrer' : undefined}
                      className="w-full inline-flex items-center justify-center gap-2 font-display bg-white text-[#E12D8B] border-[3px] border-[#E12D8B] rounded-xl py-2.5 text-base tracking-wider uppercase hover:bg-pink-50 active:scale-[0.98] transition-all"
                    >
                      <span>{CUSTOM_LINK_CONFIG.label}</span>
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </GeometricCardFrame>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Bottom Hint Line (Single flat line) */}
      <footer className="w-full max-w-[460px] text-center z-10 py-1">
        <p className="text-[11px] font-semibold text-zinc-500">
          {phase === 'TITLE_MENU' && 'Personaliza amigos · Rondas de 20 cartas aleatorias · Debate de 15s'}
          {phase === 'PLAYING' && 'Lean la carta en voz alta · A los 15s presionen al amigo que perdió'}
          {phase === 'COUNTDOWN' && 'Calculando los resultados de la ronda...'}
          {phase === 'ROUND_RESULT' && 'Juega otra ronda o regresa al menú principal'}
        </p>
      </footer>
    </div>
  );
}
