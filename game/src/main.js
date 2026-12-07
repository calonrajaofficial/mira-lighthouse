// Boot and the one loop: pointer input is read on click, the world advances
// in fixed 1/60 s steps, and the renderer paints what is there. The game
// moves between four screens: title, play, won and lost.
// ?seed=N fixes the dust and glints. ?shot=start|play|end (with &seed=N)
// stages that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
//
// QA FIX (2026-12-07, vs submitted build): soundFor() called
// audio.unlock() for the 'unlock' result — after the audio.js fix that
// name is the gesture-unlock (creates the AudioContext), and the sound
// itself is audio.unlockSound(). Call-site updated accordingly; no other
// logic changed.
import { BEST_KEY, INVENTORY, STEP } from './config.js';
import { createRandom } from './random.js';
import { createAudio } from './audio.js';
import { createWorld, SCREEN_TITLE, SCREEN_PLAY, SCREEN_WON, SCREEN_LOST } from './world.js';
import { createInput } from './input.js';
import { createRenderer } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const api = createWorld(createRandom(seed));
const world = api.state;
const renderer = createRenderer(canvas);
const audio = createAudio();
window.__mira = { api, world };

function readBest() {
  try {
    return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    window.localStorage.setItem(BEST_KEY, String(value));
  } catch {
    // Storage can be off (private windows): the best score then lasts this visit only.
  }
}

function syncView() {
  world.hotspots = api.hotspots();
  world.roomName = api.rooms[world.room].name;
}

function runShot(name) {
  const scene = stageShot(name, api);
  syncView();
  let painted = 0;
  function paint() {
    renderer.draw(world, scene.screen, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let best = readBest();
  let accumulator = 0;
  let last = performance.now();

  function announce(message) {
    status.textContent = message;
  }

  function startGame() {
    api.reset();
    syncView();
    announce('Playing. Relight the lamp before dawn.');
  }

  function endGame(won) {
    if (world.score > best) {
      best = world.score;
      saveBest(best);
    }
    announce(won ? `The light is back! Score ${world.score}.` : `Dawn broke dark. Score ${world.score}.`);
  }

  function soundFor(result) {
    if (result === 'pickup') audio.pickup();
    else if (result === 'unlock') audio.unlockSound();
    else if (result === 'light') audio.light();
    else if (result === 'win') audio.win();
    else if (result === 'wrong') audio.wrong();
    else audio.click();
  }

  function inventoryHit(x, y) {
    if (y < INVENTORY.y || y > INVENTORY.y + INVENTORY.height) return -1;
    let slotX = 280;
    for (let i = 0; i < world.inventory.length; i += 1) {
      if (x >= slotX && x <= slotX + INVENTORY.slot) return i;
      slotX += INVENTORY.slot + INVENTORY.gap;
    }
    return -1;
  }

  function handleClick(point) {
    audio.unlock();
    if (world.screen === SCREEN_TITLE) {
      startGame();
      return;
    }
    if (world.screen === SCREEN_WON) {
      audio.win();
      startGame();
      return;
    }
    if (world.screen === SCREEN_LOST) {
      audio.lose();
      startGame();
      return;
    }
    const slot = inventoryHit(point.x, point.y);
    if (slot >= 0) {
      const id = world.inventory[slot];
      world.selected = world.selected === id ? null : id;
      audio.click();
      return;
    }
    const hotspot = api.hotspotAt(point.x, point.y);
    if (hotspot) {
      const wasWon = world.screen === SCREEN_WON;
      const result = api.clickHotspot(hotspot);
      syncView();
      soundFor(result);
      if (world.screen === SCREEN_WON && !wasWon) endGame(true);
      announce(world.dialogue.text);
    } else {
      world.selected = null;
      audio.click();
    }
  }

  function handleHover(point) {
    if (world.screen !== SCREEN_PLAY) {
      world.hover = null;
      return;
    }
    const hotspot = api.hotspotAt(point.x, point.y);
    if (hotspot !== world.hover) {
      world.hover = hotspot;
      if (hotspot) audio.hover();
    }
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
  }

  function handleKey(key) {
    if (key === 'm') {
      audio.setMuted(!audio.isMuted());
      announce(audio.isMuted() ? 'Sound off.' : 'Sound on.');
    } else if (key === 'r' && (world.screen === SCREEN_WON || world.screen === SCREEN_LOST)) {
      startGame();
    } else if (key === ' ' || key === 'enter') {
      if (world.screen !== SCREEN_PLAY) handleClick({ x: 640, y: 360 });
    }
  }

  createInput(canvas, handleClick, handleHover, handleKey);

  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min((now - last) / 1000, 0.25);
    last = now;
    if (world.screen === SCREEN_PLAY) {
      accumulator += dt;
      while (accumulator >= STEP) {
        api.step(STEP);
        accumulator -= STEP;
        if (world.screen === SCREEN_LOST) {
          endGame(false);
          audio.lose();
          break;
        }
      }
    } else {
      api.step(dt);
    }
    syncView();
    renderer.draw(world, world.screen, best);
  }

  announce('Mira and the Clockwork Lighthouse. Click anywhere to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
