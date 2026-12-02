import { jsPDF } from 'jspdf';
import { ALL_PDF_CARDS } from '../data/cards';

export const ARCHITECTURE_STEPS = [
  {
    title: '1. Menú Principal y Configuración de Jugadores',
    detail:
      'Mantiene el diseño de carta blanca con doble marco geométrico y el logo oficial. Permite elegir de 3 a 10 amigos, editar sus nombres (por defecto player #01, player #02...) y elegir el mazo (Todas, Clásicas negras o Picantes rosas). Al presionar JUGAR o EMPEZAR arranca la ronda.',
  },
  {
    title: '2. Barajado 100% Aleatorio y Rondas de 20 Preguntas',
    detail:
      'Cada ronda toma el mazo completo extraído del PDF (61 preguntas únicas: 40 clásicas negras y 20 rosas picantes) y aplica el algoritmo Fisher-Yates para garantizar aleatoriedad real en cada partida, extrayendo exactamente 20 cartas que salen de forma individual una por una.',
  },
  {
    title: '3. Temporizador de 15 Segundos por Carta',
    detail:
      'Al mostrar una carta, inicia una cuenta regresiva visible de 15 segundos para debatir entre amigos. Exactamente a los 15 segundos suena una alerta y se despliega la lista táctil de jugadores con el mensaje: "¿Quién perdió esta pregunta? Presiona al jugador".',
  },
  {
    title: '4. Votación y Cambio Automático a la Siguiente Carta',
    detail:
      'Al presionar al amigo que perdió la pregunta, se reproduce el efecto de sonido de clic, se suma 1 punto negativo en esa ronda y la carta hace una animación de transición para repartir inmediatamente la siguiente pregunta aleatoria.',
  },
  {
    title: '5. Conteo Final (1, 2, 3) y Coronación',
    detail:
      'Al completar la carta 20 de 20, la pantalla muestra un conteo dramático del 1 al 3 con sonido. Al llegar a 3 aparece la Corona de Amigos de Mierda junto al texto "[Nombre del perdedor] eres el amigo de mierda", el desglose de puntos y 3 opciones: Siguiente Ronda, Ir al Menú y un botón de Enlace externo editable en el HTML.',
  },
  {
    title: '6. Sección de Música, Efectos de Sonido y Enlace Personalizado',
    detail:
      'Dentro del código hay un bloque AUDIO_CONFIG donde puedes pegar tus archivos .mp3/.wav (música de fondo, cambio de carta, clic en amigo, fin de 15s, conteo y corona). Si se dejan vacíos, usa un sintetizador Web Audio API integrado. El enlace final está en el atributo href del botón correspondiente.',
  },
];

export function generateStandaloneHtml(): string {
  const cardsJson = JSON.stringify(ALL_PDF_CARDS, null, 2);

  return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no">
<title>Amigos de Mierda — Juego de Cartas</title>
<style>
  /* ==================== RESET Y ESTILOS GENERALES ==================== */
  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
    user-select: none;
  }

  body {
    background-color: #0e0e11;
    background-image:
      radial-gradient(circle at 50% 35%, rgba(225, 45, 139, 0.10) 0%, transparent 55%),
      radial-gradient(rgba(255, 255, 255, 0.06) 1px, transparent 1px);
    background-size: 100% 100%, 24px 24px;
    font-family: 'Arial Black', Impact, system-ui, sans-serif;
    color: #0a0a0a;
    min-height: 100vh;
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 14px;
  }

  .hidden { display: none !important; }

  /* ==================== CONTENEDOR PRINCIPAL CARTA ==================== */
  .app-shell {
    width: 100%;
    max-width: 440px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  .hud-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    color: #fff;
    font-family: system-ui, sans-serif;
    font-size: 0.85rem;
    font-weight: 700;
    padding: 0 4px;
  }

  .hud-btn {
    background: rgba(255, 255, 255, 0.1);
    color: #fff;
    border: 1.5px solid rgba(255, 255, 255, 0.25);
    border-radius: 8px;
    padding: 6px 12px;
    cursor: pointer;
    font-weight: 700;
    transition: transform 0.15s, background 0.15s;
  }
  .hud-btn:hover { background: rgba(255, 255, 255, 0.2); }
  .hud-btn:active { transform: scale(0.95); }

  .card-container {
    background: #fff;
    width: 100%;
    min-height: 82vh;
    border: 6px solid #000;
    border-radius: 20px;
    padding: 9px;
    display: flex;
    flex-direction: column;
    box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
    transition: border-color 0.25s, transform 0.28s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.22s;
  }

  .card-container.pink-card {
    border-color: #E12D8B;
    box-shadow: 0 24px 60px rgba(225, 45, 139, 0.35);
  }

  .card-container.card-enter {
    animation: cardDealIn 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .card-container.card-exit {
    transform: translateX(-40px) rotate(-4deg) scale(0.94);
    opacity: 0;
  }

  @keyframes cardDealIn {
    0% { opacity: 0; transform: translateY(24px) scale(0.92) rotate(2deg); }
    100% { opacity: 1; transform: translateY(0) scale(1) rotate(0deg); }
  }

  .card-inner {
    border: 3px solid #000;
    border-radius: 12px;
    flex: 1;
    padding: 20px 16px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    position: relative;
  }

  .pink-card .card-inner {
    border-color: #E12D8B;
  }

  /* ==================== MENÚ PRINCIPAL ==================== */
  .logo-wrap {
    text-align: center;
    margin-bottom: 6px;
  }
  .logo-img {
    width: 205px;
    height: auto;
    display: block;
    margin: 0 auto;
  }

  .btn-main {
    background: #000;
    color: #fff;
    border: 3px solid #000;
    outline: 3px solid #000;
    outline-offset: 3px;
    border-radius: 8px;
    padding: 10px 30px;
    font-size: 1.35rem;
    letter-spacing: 1px;
    cursor: pointer;
    transition: transform 0.12s, background 0.15s;
  }
  .btn-main:hover { background: #1f1f23; }
  .btn-main:active { transform: scale(0.95); }

  .btn-pink {
    background: #E12D8B;
    border-color: #E12D8B;
    outline-color: #E12D8B;
  }
  .btn-pink:hover { background: #c82178; }

  .btn-outline {
    background: #fff;
    color: #000;
    border: 3px solid #000;
    border-radius: 10px;
    padding: 11px 20px;
    font-size: 1rem;
    cursor: pointer;
    text-decoration: none;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    transition: transform 0.12s, background 0.15s;
  }
  .btn-outline:hover { background: #f4f4f5; }
  .btn-outline:active { transform: scale(0.96); }

  .section-label {
    border: 2px solid #000;
    padding: 4px 14px;
    font-size: 0.82rem;
    margin: 12px 0 8px;
    background: #fff;
    letter-spacing: 0.5px;
  }

  .counter-row {
    display: flex;
    align-items: center;
    gap: 12px;
  }

  .btn-count {
    width: 44px;
    height: 44px;
    background: #fff;
    color: #000;
    border: 3px solid #000;
    border-radius: 10px;
    font-size: 1.5rem;
    box-shadow: 0 3px 0 #000;
    cursor: pointer;
  }
  .btn-count:active {
    transform: translateY(2px);
    box-shadow: 0 1px 0 #000;
  }

  .count-display {
    width: 64px;
    height: 44px;
    border: 3px solid #000;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.45rem;
  }

  .players-list {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-height: 205px;
    overflow-y: auto;
    padding: 4px;
  }

  .player-row {
    display: flex;
    align-items: center;
    border: 3px solid #000;
    border-radius: 14px;
    padding: 4px 8px;
    gap: 10px;
    background: #fff;
  }

  .player-num {
    background: #000;
    color: #fff;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 0.85rem;
    flex-shrink: 0;
  }

  .player-input {
    border: 2px solid #000;
    border-radius: 8px;
    padding: 6px 10px;
    width: 100%;
    font-family: Arial, sans-serif;
    font-weight: bold;
    font-size: 0.98rem;
    outline: none;
  }

  .btn-start {
    width: 88%;
    margin-top: 12px;
    padding: 13px;
    font-size: 1.4rem;
  }

  /* ==================== PANTALLA DE JUEGO (CARTA) ==================== */
  .game-top-meta {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-family: system-ui, sans-serif;
    font-size: 0.82rem;
    font-weight: 800;
    color: #52525b;
    padding: 0 6px;
  }

  .question-stage {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    text-align: center;
    padding: 18px 12px;
  }

  .question-text {
    font-family: system-ui, -apple-system, sans-serif;
    font-weight: 800;
    font-size: 1.55rem;
    line-height: 1.3;
    color: #0a0a0a;
  }

  .timer-box {
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding-top: 10px;
  }

  .timer-label {
    font-family: monospace;
    font-size: 1.15rem;
    font-weight: 700;
  }

  .progress-track {
    width: 100%;
    height: 10px;
    background: #e4e4e7;
    border-radius: 999px;
    overflow: hidden;
    border: 2px solid #000;
  }

  .progress-fill {
    height: 100%;
    background: #000;
    transition: width 1s linear;
  }

  .pink-card .progress-fill { background: #E12D8B; }

  .vote-panel {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
    animation: popUp 0.25s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes popUp {
    0% { opacity: 0; transform: translateY(14px) scale(0.96); }
    100% { opacity: 1; transform: translateY(0) scale(1); }
  }

  .vote-title {
    text-align: center;
    font-size: 0.95rem;
    background: #000;
    color: #fff;
    padding: 8px 12px;
    border-radius: 8px;
  }

  .pink-card .vote-title { background: #E12D8B; }

  .vote-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 8px;
    max-height: 220px;
    overflow-y: auto;
  }

  .vote-player-btn {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px;
    min-height: 46px;
    background: #fff;
    border: 3px solid #000;
    border-radius: 12px;
    font-family: system-ui, sans-serif;
    font-weight: 800;
    font-size: 0.92rem;
    cursor: pointer;
    box-shadow: 0 3px 0 #000;
    transition: transform 0.1s, background 0.15s;
    text-align: left;
  }
  .vote-player-btn:hover { background: #fef2f8; }
  .vote-player-btn:active { transform: translateY(2px); box-shadow: 0 1px 0 #000; }

  /* ==================== CONTEO 1 - 2 - 3 Y CORONA FINAL ==================== */
  .countdown-screen {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    text-align: center;
  }

  .countdown-number {
    font-size: 6.5rem;
    line-height: 1;
    animation: pulseCount 0.7s cubic-bezier(0.16, 1, 0.3, 1);
  }

  @keyframes pulseCount {
    0% { opacity: 0; transform: scale(0.4); }
    60% { opacity: 1; transform: scale(1.15); }
    100% { opacity: 1; transform: scale(1); }
  }

  .result-screen {
    flex: 1;
    width: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    text-align: center;
    padding: 8px 4px;
    animation: popUp 0.35s cubic-bezier(0.16, 1, 0.3, 1);
  }

  .crown-svg {
    width: 120px;
    height: auto;
    animation: floatCrown 2.4s ease-in-out infinite;
  }

  @keyframes floatCrown {
    0%, 100% { transform: translateY(0); }
    50% { transform: translateY(-6px); }
  }

  .loser-headline {
    font-size: 1.7rem;
    line-height: 1.2;
    margin: 8px 0;
  }

  .loser-sub {
    font-family: system-ui, sans-serif;
    font-size: 0.9rem;
    color: #52525b;
    font-weight: 700;
  }

  .scoreboard {
    width: 100%;
    margin: 12px 0;
    border: 2px solid #000;
    border-radius: 12px;
    padding: 8px 12px;
    max-height: 145px;
    overflow-y: auto;
    font-family: system-ui, sans-serif;
    font-size: 0.85rem;
  }

  .score-item {
    display: flex;
    justify-content: space-between;
    padding: 4px 0;
    border-bottom: 1px solid #e4e4e7;
    font-weight: 700;
  }
  .score-item:last-child { border-bottom: none; }

  .result-actions {
    width: 100%;
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
</style>
</head>
<body>

<div class="app-shell">
  <!-- Barra superior HUD -->
  <div class="hud-bar">
    <button id="hudMenuBtn" class="hud-btn hidden" onclick="goToMenu()">← Menú</button>
    <span id="hudRoundText">AMIGOS DE MIERDA</span>
    <button id="hudMuteBtn" class="hud-btn" onclick="toggleAudioMute()">🔊 Sonido</button>
  </div>

  <div class="card-container" id="mainCard">
    <div class="card-inner">

      <!-- ==================== 1. MENÚ PRINCIPAL ==================== -->
      <div id="menuView" style="width:100%; flex:1; display:flex; flex-direction:column; align-items:center; justify-content:space-between;">
        <div class="logo-wrap">
          <!-- Reemplaza src="logo.png" por la ruta de tu logo -->
          <img src="logo.png" alt="Amigos de Mierda" class="logo-img" onerror="this.style.display='none'; document.getElementById('svgFallbackLogo').classList.remove('hidden');">
          <div id="svgFallbackLogo" class="hidden" style="padding:10px 0;">
            <div style="font-size:1.8rem; line-height:1.05;">AMIGOS DE<br>MIERDA</div>
          </div>
        </div>

        <button class="btn-main" onclick="startRound()">JUGAR</button>

        <div class="section-label">◆ CANTIDAD DE AMIGOS ◆</div>
        <div class="counter-row">
          <button class="btn-count" onclick="changeCount(-1)">-</button>
          <div class="count-display" id="countDisplay">4</div>
          <button class="btn-count" onclick="changeCount(1)">+</button>
        </div>

        <div class="section-label">◆ JUGADORES ◆</div>
        <div class="players-list" id="playersList"></div>

        <button class="btn-main btn-start" onclick="startRound()">EMPEZAR</button>
      </div>

      <!-- ==================== 2. PANTALLA DE PREGUNTA ==================== -->
      <div id="gameView" class="hidden" style="width:100%; flex:1; display:flex; flex-direction:column; justify-content:space-between;">
        <div class="game-top-meta">
          <span id="deckTag">CLÁSICA</span>
          <span id="cardCounter">01 / 20</span>
        </div>

        <div class="question-stage">
          <p id="questionText" class="question-text"></p>
        </div>

        <!-- Temporizador de 15 segundos -->
        <div id="timerBox" class="timer-box">
          <div class="timer-label" id="timerLabel">15s para debatir...</div>
          <div class="progress-track">
            <div class="progress-fill" id="timerFill" style="width: 100%;"></div>
          </div>
        </div>

        <!-- Opciones de jugadores (se muestran a los 15 segundos) -->
        <div id="votePanel" class="vote-panel hidden">
          <div class="vote-title">PRESIONA AL JUGADOR QUE PERDIÓ</div>
          <div class="vote-grid" id="voteGrid"></div>
        </div>
      </div>

      <!-- ==================== 3. CONTEO FINAL 1-2-3 ==================== -->
      <div id="countdownView" class="hidden countdown-screen">
        <div style="font-family:system-ui, sans-serif; font-weight:800; color:#52525b;">EL AMIGO DE MIERDA ES...</div>
        <div id="countdownNum" class="countdown-number">1</div>
      </div>

      <!-- ==================== 4. RESULTADO Y CORONA ==================== -->
      <div id="resultView" class="hidden result-screen">
        <svg class="crown-svg" viewBox="0 0 180 115" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M35 38L16 25M28 56L10 52M145 38L164 25M152 56L170 52" stroke="#E12D8B" stroke-width="5" stroke-linecap="round"/>
          <path d="M42 86L34 36L66 58L90 20L114 58L146 36L138 86H42Z" stroke="#0A0A0A" stroke-width="7" stroke-linejoin="round" fill="#fff"/>
          <path d="M36 98C68 93 112 93 144 98" stroke="#0A0A0A" stroke-width="6.5" stroke-linecap="round"/>
          <path d="M90 54L97 64L90 74L83 64L90 54Z" fill="#E12D8B"/>
        </svg>

        <div>
          <h2 id="loserHeadline" class="loser-headline">player #01 eres el amigo de mierda</h2>
          <p id="loserSub" class="loser-sub"></p>
        </div>

        <div class="scoreboard" id="scoreboard"></div>

        <div class="result-actions">
          <button class="btn-main btn-pink" style="width:100%; font-size:1.1rem;" onclick="startRound()">SIGUIENTE RONDA</button>
          <button class="btn-outline" style="width:100%;" onclick="goToMenu()">IR AL MENÚ</button>

          <!-- ======================================================== -->
          <!-- AGREGA AQUÍ TU ENLACE PERSONALIZADO EN EL ATRIBUTO href  -->
          <!-- ======================================================== -->
          <a id="customLinkBtn"
             href="https://youtu.be/QDia3e12czc?is=s39VGoILebXQzEmx"
             target="_blank"
             rel="noopener noreferrer"
             class="btn-outline"
             style="width:100%; border-color:#E12D8B; color:#E12D8B;">
            VER RETO / ENLACE ↗
          </a>
        </div>
      </div>

    </div>
  </div>
</div>

<script>
/* ============================================================================
 * 1. CONFIGURACIÓN DE MÚSICA Y EFECTOS DE SONIDO
 * ============================================================================
 * - bgMusicPlaylist: lista de canciones que suenan aleatoriamente una tras otra.
 * - timerCountdownUrl: audio de 15 segundos (suena muy flojito).
 * - clickSoundUrls: clips de clic recortados que suenan aleatoriamente.
 */
const AUDIO_CONFIG = {
  bgMusicPlaylist: [
    "/assets/aistudio/AJR_-_World_s_Smallest_Violin__Official_Video___165kbpsk__1790395871211_fec11325.m4a",
    "/assets/aistudio/BONSAI__Videolyric__-_Alan_Sutton_y_las_criaturitas_de_la_ansiedad__158kbpsk__1787969303955_c065ed85.m4a",
    "/assets/aistudio/BoyWithUke_-_Blue__Lyric_Video___130kbpsk__1796179480465_dc312b02.m4a",
    "/assets/aistudio/BoyWithUke_-_Ghost__Lyrics___72kbpsk__1796179503581_e2df8f22.m4a",
    "/assets/aistudio/Call_Of_The_Night_________Losstime__Creepy_Nuts_AMV__161kbpsk__1788152377302_ee378c44.m4a",
    "/assets/aistudio/Cancion_de_Hola_soy_German_Feeling_Every_Sunset_Heartless__Traducida_al_Espa_ol___78kbpsk__1796179739390_39eaeb35.m4a",
    "/assets/aistudio/Check_Up__79kbpsk__1796179523714_20276a0c.m4a",
    "/assets/aistudio/FIFTY_FIFTY_-_Cupid__Twin_Version___Lyrics___130kbpsk__1796179425849_bf8956e4.m4a",
    "/assets/aistudio/Good_Kid_-_Cicada__Official_Video___145kbpsk__1790826659889_a051183f.m4a",
    "/assets/aistudio/Imposter_Syndrome_-_Sidney_Gish__Lyrics___143kbpsk__1790395911227_c0dbfade.m4a",
    "/assets/aistudio/Invierno_del_92__160k__1783093424634_050b0a67.oga",
    "/assets/aistudio/Jorge_Rivera-Herrans__Anna_Lea_-_Would_You_Fall_In_Love_With_Me_Again__Lyrics___130kbpsk__1796179445467_879321cf.m4a",
    "/assets/aistudio/La_La_Love_You__Axolotes_Mexicanos_-_El_Fin_Del_Mundo____Letra__115kbpsk__1795485669310_a8d23d29.m4a",
    "/assets/aistudio/She___Him_-_I_Thought_I_Saw_Your_Face_Today__Sub._Espa_ol___Lyrics___146kbpsk__1790395945311_3f735cf6.m4a"
  ],
  bgMusicVolume: 0.32,
  timerCountdownUrl: "/assets/aistudio/15_Seconds___Countdown_Timer_With_Sound_Effects_4k_____No_Copyright____130kbpsk__1796179293831_57d24c87.m4a",
  timerCountdownVolume: 0.12,
  clickSoundUrls: [
    "/assets/audio/clicks/click_01.mp3",
    "/assets/audio/clicks/click_02.mp3",
    "/assets/audio/clicks/click_03.mp3",
    "/assets/audio/clicks/click_04.mp3",
    "/assets/audio/clicks/click_05.mp3",
    "/assets/audio/clicks/click_06.mp3",
    "/assets/audio/clicks/click_07.mp3",
    "/assets/audio/clicks/click_08.mp3",
    "/assets/audio/clicks/click_09.mp3",
    "/assets/audio/clicks/click_10.mp3"
  ],
  cardChangeUrl: "",
  timerReadyUrl: "",
  countdownTickUrl: "",
  crownRevealUrl: ""
};

/* ============================================================================
 * 2. MAZO COMPLETO DE CARTAS DEL PDF (100% ALEATORIAS EN RONDAS DE 20)
 * ============================================================================ */
const ALL_CARDS = ${cardsJson};

const ROUND_SIZE = 20;
const WAIT_SECONDS = 15;

/* Estado de jugadores y partida */
let playerCount = 4;
const minPlayers = 3;
const maxPlayers = 10;
let playerNames = ["player #01", "player #02", "player #03", "player #04"];
let roundDeck = [];
let currentIndex = 0;
let scores = {};
let timerInterval = null;
let countdownTimeout = null;
let isMuted = false;
let timerSoundEnabled = true;
let audioCtx = null;
let bgAudioEl = null;
let timerAudioEl = null;
let currentTrackIdx = -1;
let lastClickIdx = -1;

/* ==================== MOTOR DE AUDIO (MP3 + SYNTH FALLBACK) ==================== */
function getAudioCtx() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function playSound(url, fallbackFn, vol = 0.7) {
  if (isMuted) return;
  if (url) {
    const a = new Audio(url);
    a.volume = vol;
    a.play().catch(() => {});
    return;
  }
  if (fallbackFn) fallbackFn();
}

function playRandomClick() {
  if (isMuted) return;
  const clips = AUDIO_CONFIG.clickSoundUrls;
  if (clips && clips.length > 0) {
    let idx = Math.floor(Math.random() * clips.length);
    if (clips.length > 1 && idx === lastClickIdx) idx = (idx + 1) % clips.length;
    lastClickIdx = idx;
    playSound(clips[idx], null, 0.65);
    return;
  }
  synthBeep(420, 260, 0.08, "triangle", 0.12);
}

function playNextRandomSong() {
  const list = AUDIO_CONFIG.bgMusicPlaylist;
  if (isMuted || !list || list.length === 0) return;
  let idx = Math.floor(Math.random() * list.length);
  if (list.length > 1 && idx === currentTrackIdx) idx = (idx + 1) % list.length;
  currentTrackIdx = idx;
  if (!bgAudioEl) {
    bgAudioEl = new Audio();
    bgAudioEl.addEventListener("ended", playNextRandomSong);
  }
  bgAudioEl.src = list[idx];
  bgAudioEl.volume = AUDIO_CONFIG.bgMusicVolume;
  bgAudioEl.muted = isMuted;
  bgAudioEl.play().catch(() => {});
}

function startBgMusic() {
  if (isMuted) return;
  if (bgAudioEl && bgAudioEl.src) {
    if (bgAudioEl.paused) bgAudioEl.play().catch(() => {});
    return;
  }
  playNextRandomSong();
}

function startTimer15sAudio() {
  stopTimer15sAudio();
  if (isMuted || !timerSoundEnabled || !AUDIO_CONFIG.timerCountdownUrl) return;
  if (!timerAudioEl) timerAudioEl = new Audio(AUDIO_CONFIG.timerCountdownUrl);
  timerAudioEl.currentTime = 0;
  timerAudioEl.volume = AUDIO_CONFIG.timerCountdownVolume;
  timerAudioEl.muted = isMuted || !timerSoundEnabled;
  timerAudioEl.play().catch(() => {});
}

function stopTimer15sAudio() {
  if (timerAudioEl) {
    timerAudioEl.pause();
    try { timerAudioEl.currentTime = 0; } catch (e) {}
  }
}

function toggleAudioMute() {
  isMuted = !isMuted;
  document.getElementById("hudMuteBtn").textContent = isMuted ? "🔇 Silencio" : "🔊 Sonido";
  if (bgAudioEl) bgAudioEl.muted = isMuted;
  if (timerAudioEl) timerAudioEl.muted = isMuted || !timerSoundEnabled;
}

function synthBeep(freqStart, freqEnd, duration, type = "sine", vol = 0.15) {
  const ctx = getAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
  gain.gain.setValueAtTime(vol, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

/* ==================== LÓGICA DEL MENÚ ==================== */
function renderPlayers() {
  const list = document.getElementById("playersList");
  list.innerHTML = "";
  for (let i = 0; i < playerCount; i++) {
    if (!playerNames[i]) {
      playerNames[i] = "player #" + String(i + 1).padStart(2, "0");
    }
    const row = document.createElement("div");
    row.className = "player-row";
    row.innerHTML = \`
      <div class="player-num">\${String(i + 1).padStart(2, "0")}</div>
      <input type="text" class="player-input" value="\${playerNames[i]}" oninput="updateName(\${i}, this.value)">
    \`;
    list.appendChild(row);
  }
  document.getElementById("countDisplay").textContent = playerCount;
}

function changeCount(delta) {
  const next = playerCount + delta;
  if (next >= minPlayers && next <= maxPlayers) {
    playerCount = next;
    renderPlayers();
    playRandomClick();
  }
}

function updateName(index, val) {
  playerNames[index] = val.trim() || "player #" + String(index + 1).padStart(2, "0");
}

/* ==================== FLUJO DE PARTIDA (20 CARTAS RANDOM) ==================== */
function shuffleCards(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function showView(viewId) {
  ["menuView", "gameView", "countdownView", "resultView"].forEach(id => {
    document.getElementById(id).classList.add("hidden");
  });
  document.getElementById(viewId).classList.remove("hidden");
}

function startRound() {
  clearTimers();
  playRandomClick();
  startBgMusic();

  const activePlayers = playerNames.slice(0, playerCount);
  scores = {};
  activePlayers.forEach(name => { scores[name] = 0; });

  roundDeck = shuffleCards(ALL_CARDS).slice(0, ROUND_SIZE);
  currentIndex = 0;

  document.getElementById("hudMenuBtn").classList.remove("hidden");
  showView("gameView");
  showCurrentCard();
}

function showCurrentCard() {
  clearTimers();
  const card = roundDeck[currentIndex];
  const cardEl = document.getElementById("mainCard");

  cardEl.classList.remove("pink-card", "card-exit", "card-enter");
  void cardEl.offsetWidth; // Reinicia animación
  if (card.deck === "pink") cardEl.classList.add("pink-card");
  cardEl.classList.add("card-enter");

  document.getElementById("deckTag").textContent = card.deck === "pink" ? "ROSA +18" : "CLÁSICA";
  document.getElementById("cardCounter").textContent =
    String(currentIndex + 1).padStart(2, "0") + " / " + ROUND_SIZE;
  document.getElementById("hudRoundText").textContent =
    "RONDA · " + String(currentIndex + 1).padStart(2, "0") + "/" + ROUND_SIZE;
  document.getElementById("questionText").textContent = card.text;

  playSound(AUDIO_CONFIG.cardChangeUrl, () => synthBeep(280, 620, 0.12, "sine", 0.12));
  startTimer15sAudio();

  // Temporizador de 15 segundos antes de mostrar opciones de jugadores
  const timerBox = document.getElementById("timerBox");
  const votePanel = document.getElementById("votePanel");
  const timerLabel = document.getElementById("timerLabel");
  const timerFill = document.getElementById("timerFill");

  votePanel.classList.add("hidden");
  timerBox.classList.remove("hidden");

  let remaining = WAIT_SECONDS;
  timerLabel.textContent = remaining + "s para debatir...";
  timerFill.style.width = "100%";

  timerInterval = setInterval(() => {
    remaining--;
    timerFill.style.width = ((remaining / WAIT_SECONDS) * 100) + "%";
    if (remaining > 0) {
      timerLabel.textContent = remaining + "s para debatir...";
    } else {
      clearInterval(timerInterval);
      timerInterval = null;
      revealVoteOptions();
    }
  }, 1000);
}

function revealVoteOptions() {
  stopTimer15sAudio();
  document.getElementById("timerBox").classList.add("hidden");
  const votePanel = document.getElementById("votePanel");
  const voteGrid = document.getElementById("voteGrid");
  voteGrid.innerHTML = "";

  const activePlayers = playerNames.slice(0, playerCount);
  activePlayers.forEach((name, idx) => {
    const btn = document.createElement("button");
    btn.className = "vote-player-btn";
    btn.innerHTML = \`<span class="player-num">\${String(idx + 1).padStart(2, "0")}</span><span>\${name}</span>\`;
    btn.onclick = () => selectLoser(name);
    voteGrid.appendChild(btn);
  });

  votePanel.classList.remove("hidden");
  if (timerSoundEnabled) {
    playSound(AUDIO_CONFIG.timerReadyUrl, () => synthBeep(523, 660, 0.18, "sine", 0.08));
  }
}

function selectLoser(playerName) {
  scores[playerName] = (scores[playerName] || 0) + 1;
  playRandomClick();

  const cardEl = document.getElementById("mainCard");
  cardEl.classList.add("card-exit");

  setTimeout(() => {
    currentIndex++;
    if (currentIndex < roundDeck.length) {
      showCurrentCard();
    } else {
      cardEl.classList.remove("pink-card", "card-exit");
      startFinalCountdown();
    }
  }, 220);
}

/* ==================== CONTEO 1 - 2 - 3 Y RESULTADO FINAL ==================== */
function startFinalCountdown() {
  stopTimer15sAudio();
  showView("countdownView");
  const numEl = document.getElementById("countdownNum");
  let step = 1;

  function tick() {
    numEl.textContent = step;
    numEl.style.animation = "none";
    void numEl.offsetWidth;
    numEl.style.animation = "pulseCount 0.7s cubic-bezier(0.16, 1, 0.3, 1)";
    playSound(AUDIO_CONFIG.countdownTickUrl, () => synthBeep(300 + step * 110, 300 + step * 110, 0.2, "square", 0.1));

    if (step < 3) {
      step++;
      countdownTimeout = setTimeout(tick, 900);
    } else {
      countdownTimeout = setTimeout(showFinalResult, 900);
    }
  }
  tick();
}

function showFinalResult() {
  showView("resultView");
  document.getElementById("hudRoundText").textContent = "FIN DE LA RONDA";

  const entries = Object.entries(scores).sort((a, b) => b[1] - a[1]);
  const topScore = entries[0][1];
  const tied = entries.filter(e => e[1] === topScore);
  const crowned = tied[Math.floor(Math.random() * tied.length)][0];

  document.getElementById("loserHeadline").textContent = crowned + " eres el amigo de mierda";
  document.getElementById("loserSub").textContent =
    "Acumuló " + topScore + " de " + ROUND_SIZE + " preguntas en esta ronda";

  const sb = document.getElementById("scoreboard");
  sb.innerHTML = entries.map(([name, pts], i) => \`
    <div class="score-item">
      <span>\${i === 0 ? "👑 " : ""}\${name}</span>
      <span>\${pts} pts</span>
    </div>
  \`).join("");

  playSound(AUDIO_CONFIG.crownRevealUrl, () => synthBeep(392, 784, 0.35, "triangle", 0.18));
}

function goToMenu() {
  clearTimers();
  playRandomClick();
  const cardEl = document.getElementById("mainCard");
  cardEl.classList.remove("pink-card", "card-exit");
  document.getElementById("hudMenuBtn").classList.add("hidden");
  document.getElementById("hudRoundText").textContent = "AMIGOS DE MIERDA";
  showView("menuView");
}

function clearTimers() {
  stopTimer15sAudio();
  if (timerInterval) { clearInterval(timerInterval); timerInterval = null; }
  if (countdownTimeout) { clearTimeout(countdownTimeout); countdownTimeout = null; }
}

renderPlayers();
</script>
</body>
</html>`;
}

export function downloadStandaloneHtml(): void {
  const html = generateStandaloneHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'amigos-de-mierda.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadGuideAndCodePdf(): void {
  const doc = new jsPDF({ unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const maxWidth = pageWidth - margin * 2;
  let y = 18;

  const ensureSpace = (needed = 8) => {
    if (y + needed > pageHeight - 16) {
      doc.addPage();
      y = 16;
    }
  };

  // Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('AMIGOS DE MIERDA — DETALLE Y CODIGO COMPLETO', margin, y);
  y += 7;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90, 90, 95);
  doc.text(
    'Guia paso a paso de funcionamiento + archivo unico HTML, CSS y JavaScript listo para usar.',
    margin,
    y
  );
  doc.setTextColor(0, 0, 0);
  y += 10;

  // Part 1: Detailed architecture
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('PARTE 1: DETALLE DE TODO LO IMPLEMENTADO', margin, y);
  y += 7;

  ARCHITECTURE_STEPS.forEach((step) => {
    ensureSpace(16);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10.5);
    doc.text(step.title, margin, y);
    y += 5;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const lines = doc.splitTextToSize(step.detail, maxWidth);
    lines.forEach((line: string) => {
      ensureSpace(5);
      doc.text(line, margin, y);
      y += 4.5;
    });
    y += 3;
  });

  // Part 2: Complete HTML + CSS + JS code
  doc.addPage();
  y = 16;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text('PARTE 2: CODIGO COMPLETO (HTML + CSS + JAVASCRIPT)', margin, y);
  y += 6;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(
    'Copia este codigo o usa el boton "Descargar HTML" en la app para obtener amigos-de-mierda.html.',
    margin,
    y
  );
  y += 7;

  const htmlLines = generateStandaloneHtml().split('\n');
  doc.setFont('courier', 'normal');
  doc.setFontSize(7.5);

  htmlLines.forEach((rawLine) => {
    const wrapped = doc.splitTextToSize(rawLine || ' ', maxWidth);
    wrapped.forEach((line: string) => {
      ensureSpace(4);
      doc.text(line, margin, y);
      y += 3.6;
    });
  });

  doc.save('Amigos_de_Mierda_Detalle_y_Codigo.pdf');
}
