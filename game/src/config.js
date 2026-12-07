// Mira and the Clockwork Lighthouse — every tuning number and colour in one place.
// The scene is a fixed 1280x720 logical area; the renderer scales it to the window,
// so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720 };

// Scene area is the painted room; the dialogue bar and inventory strip sit below it.
export const SCENE = { height: 592 };
export const DIALOGUE = { y: 596, height: 60 };
export const INVENTORY = { y: 660, height: 60, slot: 56, gap: 8 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Seconds before dawn breaks and the game is lost. */
export const DAWN_SECONDS = 300;

/** Points per puzzle step solved, and per second left when the lamp is lit. */
export const SCORE = { step: 100, timeBonus: 2 };

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'mira-lighthouse.best';

export const PALETTE = {
  backdrop: '#0d0f16',
  woodDark: '#3a2a1a',
  wood: '#5a3d24',
  woodLight: '#7d5a34',
  stone: '#4a4a55',
  stoneDark: '#33333d',
  plaster: '#c9b896',
  plasterDark: '#a08e6d',
  brass: '#d9a441',
  brassLight: '#f2c94c',
  glass: '#9fd8e8',
  flame: '#ffb347',
  flameCore: '#ffe9a8',
  text: '#f4ead2',
  muted: '#b8a888',
  dialogueBg: '#1c1710',
  dialogueBorder: '#6b5326',
  panel: '#241d12',
  danger: '#e5534b',
  miraCloak: '#4a6fa5',
  miraCloakDark: '#33507a',
  miraSkin: '#f0c8a0',
  sea: '#16324a',
  night: '#0a1428',
};

export const FONT = 'Georgia, "Times New Roman", serif';
export const UI_FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
