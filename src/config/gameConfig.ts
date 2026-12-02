/**
 * ============================================================================
 * CONFIGURACIÓN PRINCIPAL DEL JUEGO (MÚSICA, EFECTOS DE SONIDO Y ENLACE FINAL)
 * ============================================================================
 * - bgMusicPlaylist: Canciones de fondo que se reproducen en orden aleatorio
 *   (suena una completa hasta terminar y luego elige otra al azar).
 * - timerCountdownUrl: Audio del contador de 15 segundos (suena muy flojito).
 * - clickSoundUrls: Clips individuales recortados del audio largo de clics,
 *   elegidos aleatoriamente cada vez que haces clic.
 * - CUSTOM_LINK_CONFIG: Enlace del botón final de ronda.
 */

export const GAME_SETTINGS = {
  /** Cantidad de cartas por cada ronda */
  ROUND_SIZE: 20,
  /** Segundos antes de mostrar la selección del jugador que perdió */
  WAIT_SECONDS: 15,
  /** Límites de jugadores */
  MIN_PLAYERS: 3,
  MAX_PLAYERS: 10,
} as const;

export const AUDIO_CONFIG = {
  /** Lista de canciones de fondo (reproducción aleatoria continua al terminar cada una) */
  bgMusicPlaylist: [
    '/assets/aistudio/AJR_-_World_s_Smallest_Violin__Official_Video___165kbpsk__1790395871211_fec11325.m4a',
    '/assets/aistudio/BONSAI__Videolyric__-_Alan_Sutton_y_las_criaturitas_de_la_ansiedad__158kbpsk__1787969303955_c065ed85.m4a',
    '/assets/aistudio/BoyWithUke_-_Blue__Lyric_Video___130kbpsk__1796179480465_dc312b02.m4a',
    '/assets/aistudio/BoyWithUke_-_Ghost__Lyrics___72kbpsk__1796179503581_e2df8f22.m4a',
    '/assets/aistudio/Call_Of_The_Night_________Losstime__Creepy_Nuts_AMV__161kbpsk__1788152377302_ee378c44.m4a',
    '/assets/aistudio/Cancion_de_Hola_soy_German_Feeling_Every_Sunset_Heartless__Traducida_al_Espa_ol___78kbpsk__1796179739390_39eaeb35.m4a',
    '/assets/aistudio/Check_Up__79kbpsk__1796179523714_20276a0c.m4a',
    '/assets/aistudio/FIFTY_FIFTY_-_Cupid__Twin_Version___Lyrics___130kbpsk__1796179425849_bf8956e4.m4a',
    '/assets/aistudio/Good_Kid_-_Cicada__Official_Video___145kbpsk__1790826659889_a051183f.m4a',
    '/assets/aistudio/Imposter_Syndrome_-_Sidney_Gish__Lyrics___143kbpsk__1790395911227_c0dbfade.m4a',
    '/assets/aistudio/Invierno_del_92__160k__1783093424634_050b0a67.oga',
    '/assets/aistudio/Jorge_Rivera-Herrans__Anna_Lea_-_Would_You_Fall_In_Love_With_Me_Again__Lyrics___130kbpsk__1796179445467_879321cf.m4a',
    '/assets/aistudio/La_La_Love_You__Axolotes_Mexicanos_-_El_Fin_Del_Mundo____Letra__115kbpsk__1795485669310_a8d23d29.m4a',
    '/assets/aistudio/She___Him_-_I_Thought_I_Saw_Your_Face_Today__Sub._Espa_ol___Lyrics___146kbpsk__1790395945311_3f735cf6.m4a',
  ],
  /** Volumen de la música de fondo (0.0 a 1.0) */
  bgMusicVolume: 0.32,

  /** Sonido del contador de 15 segundos (configurado muy flojito) */
  timerCountdownUrl:
    '/assets/aistudio/15_Seconds___Countdown_Timer_With_Sound_Effects_4k_____No_Copyright____130kbpsk__1796179293831_57d24c87.m4a',
  /** Volumen muy bajo para el contador de 15 segundos */
  timerCountdownVolume: 0.12,

  /** Sonidos individuales recortados del audio largo de clics (se eligen al azar) */
  clickSoundUrls: [
    '/assets/audio/clicks/click_01.mp3',
    '/assets/audio/clicks/click_02.mp3',
    '/assets/audio/clicks/click_03.mp3',
    '/assets/audio/clicks/click_04.mp3',
    '/assets/audio/clicks/click_05.mp3',
    '/assets/audio/clicks/click_06.mp3',
    '/assets/audio/clicks/click_07.mp3',
    '/assets/audio/clicks/click_08.mp3',
    '/assets/audio/clicks/click_09.mp3',
    '/assets/audio/clicks/click_10.mp3',
  ],
  clickVolume: 0.65,

  /** Efectos opcionales adicionales (si están vacíos usan sintetizador Web Audio) */
  cardChangeUrl: '',
  timerReadyUrl: '',
  countdownTickUrl: '',
  crownRevealUrl: '',
};

export const CUSTOM_LINK_CONFIG = {
  /** Texto del botón de enlace al final de la ronda */
  label: 'VER RETO / ENLACE',
  /** Enlace configurado al final de cada ronda */
  url: 'https://youtu.be/QDia3e12czc?is=s39VGoILebXQzEmx',
  /** Abrir en una pestaña nueva */
  openInNewTab: true,
};
