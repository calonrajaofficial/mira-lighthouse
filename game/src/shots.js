// The screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world by calling the same click handlers a
// player would, so the frame is what a real game really looks like —
// and the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WON } from './world.js';

/**
 * Set the world to the named scene (start, play or end; any other name is
 * start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, api) {
  const world = api.state;
  api.reset();
  if (name === 'play') {
    // Mid-game in the lantern room: everything collected, the housing
    // unlocked and the lens cleaned, the lamp still waiting for oil.
    api.clickHotspot(api.hotspots().find((h) => h.id === 'oil'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'matches'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'door'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'key'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'cloth'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'doorUp'));
    world.selected = 'key';
    api.clickHotspot(api.hotspots().find((h) => h.id === 'lantern'));
    world.selected = 'cloth';
    api.clickHotspot(api.hotspots().find((h) => h.id === 'lens'));
    // The player has just picked the oil can again: satchel holds four
    // objects, oil in hand, hovering the great lamp.
    world.selected = 'oil';
    world.hover = api.hotspots().find((h) => h.id === 'lantern') || null;
    world.popups = [];
    world.particles = [];
    api.say('Mira', '"The housing is open and the lens is clean. Oil, then a match — we are almost there."');
    return { screen: SCREEN_PLAY, best: 0 };
  }
  if (name === 'end') {
    // The full win, played through: every step, then the crank.
    // Dawn had 187 seconds left when the crank turned, so the score is
    // 5 steps x 100 plus the time bonus: 874.
    api.clickHotspot(api.hotspots().find((h) => h.id === 'oil'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'matches'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'door'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'key'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'cloth'));
    api.clickHotspot(api.hotspots().find((h) => h.id === 'doorUp'));
    world.selected = 'key';
    api.clickHotspot(api.hotspots().find((h) => h.id === 'lantern'));
    world.selected = 'cloth';
    api.clickHotspot(api.hotspots().find((h) => h.id === 'lens'));
    world.selected = 'oil';
    api.clickHotspot(api.hotspots().find((h) => h.id === 'lantern'));
    world.selected = 'matches';
    api.clickHotspot(api.hotspots().find((h) => h.id === 'lantern'));
    world.timeLeft = 187;
    api.clickHotspot(api.hotspots().find((h) => h.id === 'crank'));
    // Clean staging artefacts: no frozen score popups or sparks in the shot,
    // and the beam sweeping up over the sea.
    world.popups = [];
    world.particles = [];
    world.beamAngle = -0.45;
    return { screen: SCREEN_WON, best: 940 };
  }
  // start: the workshop, title over it, oil and matches already in the
  // satchel so the inventory strip shows two objects.
  api.clickHotspot(api.hotspots().find((h) => h.id === 'oil'));
  api.clickHotspot(api.hotspots().find((h) => h.id === 'matches'));
  world.selected = null;
  world.popups = [];
  world.particles = [];
  world.screen = SCREEN_TITLE;
  api.say('Mira', '"The great lamp has gone dark, and dawn is coming. We must relight it — before the ships reach the rocks."');
  return { screen: SCREEN_TITLE, best: 0 };
}
