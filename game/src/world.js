// Mira and the Clockwork Lighthouse — the world: rooms, hotspots, inventory,
// the five-step puzzle, dialogue, the dawn timer and the score.
// A hotspot is { id, x, y, w, h, label, take?, examine, use? }.
// `use` maps an inventory item id to a handler; anything else gets a hint.
import { DAWN_SECONDS, SCORE } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WON = 'won';
export const SCREEN_LOST = 'lost';

export const ITEMS = {
  oil: { id: 'oil', name: 'Oil Can', color: '#8a6d3b', glyph: '🛢' },
  matches: { id: 'matches', name: 'Matchbox', color: '#b3402e', glyph: '🔥' },
  key: { id: 'key', name: 'Brass Key', color: '#d9a441', glyph: '🔑' },
  cloth: { id: 'cloth', name: 'Cleaning Cloth', color: '#7fa8c9', glyph: '🧣' },
};

// Mira's hint, chosen by how far along the puzzle she is.
function hintFor(world) {
  const f = world.flags;
  if (!world.inventory.includes('oil') || !world.inventory.includes('matches')) {
    return 'Mira: "The lamp needs oil and a flame. My workbench holds both — take them before we climb."';
  }
  if (!world.inventory.includes('key') || !world.inventory.includes('cloth')) {
    return 'Mira: "The stairwell hides a brass key and a cloth. The lens has not been cleaned in years."';
  }
  if (!f.unlocked) return 'Mira: "The lantern housing is locked shut. That brass key should fit it."';
  if (!f.cleaned) return 'Mira: "The lens is black with soot. Wipe it clean with the cloth, or the light will never reach the sea."';
  if (!f.filled) return 'Mira: "The lamp is dry as bone. Pour in the oil."';
  if (!f.lit) return 'Mira: "Oil, clean glass… now a match. Strike it and light the wick."';
  return 'Mira: "It burns! Now turn the brass crank — wind the clockwork and let the beam sweep the sea!"';
}

export function createWorld(rng) {
  const world = {
    room: 'workshop',
    screen: SCREEN_TITLE,
    inventory: [],
    selected: null,
    flags: { unlocked: false, cleaned: false, filled: false, lit: false, cranked: false },
    steps: 0,
    score: 0,
    timeLeft: DAWN_SECONDS,
    dialogue: { speaker: 'Mira', text: 'The great lamp has gone dark, and dawn is coming. We must relight it — before the ships reach the rocks.', until: 0 },
    hover: null,
    hoverLabel: '',
    particles: [],
    popups: [],
    dust: [],
    shake: 0,
    beamAngle: 0,
    time: 0,
  };

  // Golden dust motes drifting through every room, seeded so a screenshot
  // seed always paints the same frame.
  const dustRng = rng || createRandom(7);
  for (let i = 0; i < 42; i += 1) {
    world.dust.push({
      x: dustRng() * 1280,
      y: dustRng() * 592,
      r: 1 + dustRng() * 2.2,
      speed: 4 + dustRng() * 10,
      phase: dustRng() * Math.PI * 2,
    });
  }

  function say(speaker, text) {
    world.dialogue = { speaker, text, until: world.time + 6 };
  }

  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const angle = dustRng() * Math.PI * 2;
      const v = speed * (0.4 + dustRng() * 0.8);
      world.particles.push({
        x, y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v - 30,
        life: 0.5 + dustRng() * 0.5,
        max: 1,
        color,
        size: 2 + dustRng() * 3,
      });
    }
  }

  function popup(x, y, text, color) {
    world.popups.push({ x, y, text, color: color || '#f2c94c', life: 1.4 });
  }

  function solveStep(x, y, line) {
    world.steps += 1;
    world.score += SCORE.step;
    popup(x, y, `+${SCORE.step}`, '#f2c94c');
    burst(x, y, '#f2c94c', 16, 140);
    say('Mira', line);
  }

  function take(itemId, x, y) {
    if (world.inventory.includes(itemId)) return 'taken';
    world.inventory.push(itemId);
    world.selected = itemId;
    burst(x, y, '#ffe9a8', 14, 120);
    say('Mira', `"${ITEMS[itemId].name} — into the satchel. ${world.inventory.length === 1 ? 'One thing found.' : 'Good, that may be the very thing.'}"`);
    return 'pickup';
  }

  function useOn(hotspot, itemId, x, y) {
    const f = world.flags;
    const wrong = (line) => {
      world.shake = 6;
      say('Mira', line);
      return 'wrong';
    };
    if (hotspot.id === 'lantern') {
      if (itemId === 'key' && !f.unlocked) {
        f.unlocked = true;
        solveStep(x, y, '"The lock clicks open! The housing swings wide — the lamp waits inside, cold and dry."');
        return 'unlock';
      }
      if (itemId === 'key') return wrong('"Already unlocked. The key has done its work."');
      if (itemId === 'cloth') return wrong('"The cloth is for the lens, not the lamp. Wipe the great glass above."');
      if (itemId === 'oil' && !f.unlocked) return wrong('"The housing is locked shut. I need the brass key first."');
      if (itemId === 'oil' && f.filled) return wrong('"The lamp is full already. No sense in drowning it."');
      if (itemId === 'oil') {
        f.filled = true;
        solveStep(x, y, '"Oil glugs into the lamp… full to the brim. Now it only wants a flame."');
        return 'unlock';
      }
      if (itemId === 'matches' && !f.unlocked) return wrong('"Locked, and a match cannot pick a lock."');
      if (itemId === 'matches' && !f.filled) return wrong('"Nothing to burn yet — the lamp is dry. Fill it with oil first."');
      if (itemId === 'matches' && !f.cleaned) return wrong('"Wait — the lens is still black with soot. Light it now and the beam will die in the glass. Clean it first."');
      if (itemId === 'matches') {
        f.lit = true;
        solveStep(x, y, '"The wick catches! Oh, look — the flame takes hold, gold and hungry. Now the crank, quickly!"');
        burst(x, y, '#ffb347', 30, 200);
        return 'light';
      }
    }
    if (hotspot.id === 'lens') {
      if (itemId === 'cloth' && !f.cleaned) {
        f.cleaned = true;
        solveStep(x, y, '"Soot, salt, ten years of storms — wiped away. The lens shines like a frozen tear. The light will fly now."');
        return 'unlock';
      }
      if (itemId === 'cloth') return wrong('"The lens is already clean enough to see the moon through."');
      return wrong('"Only the cloth can clean this glass — anything else would scratch it."');
    }
    return wrong('"That does not belong there."');
  }

  function clickHotspot(hotspot) {
    const cx = hotspot.x + hotspot.w / 2;
    const cy = hotspot.y + hotspot.h / 2;
    if (hotspot.take && !world.inventory.includes(hotspot.take)) {
      return take(hotspot.take, cx, cy);
    }
    if (hotspot.exit) {
      world.room = hotspot.exit;
      world.selected = null;
      say('Mira', hotspot.exitLine || '');
      return 'click';
    }
    if (hotspot.id === 'mira') {
      say('Mira', hintFor(world).replace(/^Mira: /, ''));
      return 'click';
    }
    if (hotspot.id === 'crank') {
      if (!world.flags.lit) {
        say('Mira', '"Not yet — the crank only turns a lit lamp. The beam needs a flame first."');
        return 'wrong';
      }
      if (!world.flags.cranked) {
        world.flags.cranked = true;
        solveStep(cx, cy, '"The clockwork wakes! Gears turn, the beam swings out over the black sea — the ships will see us!"');
        world.score += Math.round(world.timeLeft * SCORE.timeBonus);
        world.screen = SCREEN_WON;
        return 'win';
      }
      return 'click';
    }
    if (world.selected && hotspot.use) {
      const result = useOn(hotspot, world.selected, cx, cy);
      if (result !== 'wrong') world.selected = null;
      return result;
    }
    if (hotspot.examine) {
      say('Mira', hotspot.examine);
      return 'click';
    }
    return 'click';
  }

  // ---- rooms: every hotspot the player can see, hover and click ----
  const ROOMS = {
    workshop: {
      name: 'The Workshop',
      hotspots: [
        { id: 'oil', x: 300, y: 400, w: 110, h: 80, label: 'Oil Can', take: 'oil', examine: '"Whale oil, the good kind. The lamp drinks a gallon a night."', glow: true },
        { id: 'matches', x: 440, y: 420, w: 90, h: 60, label: 'Matchbox', take: 'matches', examine: '"Matches, dry as tinder. One strike is all a wick needs."', glow: true },
        { id: 'workbench', x: 240, y: 380, w: 340, h: 150, label: 'Workbench', examine: '"My grandfather built this bench. Every tool has its place — and the oil and matches are right where he left them."', glow: false },
        { id: 'window', x: 960, y: 70, w: 120, h: 130, label: 'Round Window', examine: '"The moon is high and the sea is black. Dawn comes in minutes — the ships will be blind without our light."', glow: false },
        { id: 'door', x: 1090, y: 210, w: 130, h: 300, label: 'Stair Door', exit: 'stairs', exitLine: '"Up the winding stair — the lantern room is at the very top."', glow: true },
        { id: 'mira', x: 90, y: 330, w: 110, h: 220, label: 'Mira', examine: '', glow: false },
      ],
    },
    stairs: {
      name: 'The Winding Stair',
      hotspots: [
        { id: 'key', x: 620, y: 150, w: 90, h: 90, label: 'Brass Key', take: 'key', examine: '"The brass key to the lantern housing — it has hung on this hook since my grandfather\'s day."', glow: true },
        { id: 'cloth', x: 880, y: 380, w: 110, h: 70, label: 'Cleaning Cloth', take: 'cloth', examine: '"A soft cloth, folded neat. The lens has not been cleaned in years."', glow: true },
        { id: 'portrait', x: 180, y: 120, w: 150, h: 190, label: 'Old Portrait', examine: '"Grandfather Elias, keeper before me. His eyes say: clean the lens, oil the lamp, light the wick — in that order."', glow: false },
        { id: 'doorUp', x: 1080, y: 130, w: 140, h: 320, label: 'Up to the Lantern', exit: 'lantern', exitLine: '"The lantern room! Mind the last step — it creaks like a guilty conscience."', glow: true },
        { id: 'doorDown', x: 60, y: 380, w: 140, h: 170, label: 'Down to the Workshop', exit: 'workshop', exitLine: '"Back down to the workshop. The oil and matches are waiting, if we still need them."', glow: true },
        { id: 'mira', x: 420, y: 360, w: 110, h: 200, label: 'Mira', examine: '', glow: false },
      ],
    },
    lantern: {
      name: 'The Lantern Room',
      hotspots: [
        { id: 'lantern', x: 520, y: 250, w: 240, h: 260, label: 'The Great Lamp', use: true, examine: '"The great lamp — cold, dry, and locked behind its brass housing. It needs a key, oil, and a flame."', glow: true },
        { id: 'lens', x: 560, y: 120, w: 160, h: 130, label: 'The Lens', use: true, examine: '"The great lens, black with soot. No beam can pass through this — it must be wiped clean."', glow: true },
        { id: 'crank', x: 900, y: 380, w: 120, h: 120, label: 'Brass Crank', examine: '"The brass crank winds the clockwork that turns the beam. It only matters once the lamp is lit."', glow: true },
        { id: 'window', x: 80, y: 90, w: 220, h: 200, label: 'Sea Window', examine: '"Out there, somewhere in the dark, ships are feeling their way toward the rocks. Our light is their only road home."', glow: false },
        { id: 'hatch', x: 1050, y: 430, w: 150, h: 120, label: 'Hatch Down', exit: 'stairs', exitLine: '"Down the stair again — the workshop and the stairwell hold what we still need."', glow: true },
        { id: 'mira', x: 300, y: 360, w: 110, h: 200, label: 'Mira', examine: '', glow: false },
      ],
    },
  };

  function hotspots() {
    return ROOMS[world.room].hotspots;
  }

  function hotspotAt(x, y) {
    const list = hotspots();
    // Smallest hotspot first: an item sitting on the workbench must win
    // over the workbench itself. Mira is always checked last.
    const ordered = list
      .filter((h) => h.id !== 'mira')
      .sort((a, b) => (a.w * a.h) - (b.w * b.h));
    for (const h of ordered) {
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    for (const h of list) {
      if (h.id !== 'mira') continue;
      if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
    }
    return null;
  }

  function reset() {
    world.room = 'workshop';
    world.screen = SCREEN_PLAY;
    world.inventory = [];
    world.selected = null;
    world.flags = { unlocked: false, cleaned: false, filled: false, lit: false, cranked: false };
    world.steps = 0;
    world.score = 0;
    world.timeLeft = DAWN_SECONDS;
    world.particles = [];
    world.popups = [];
    world.shake = 0;
    world.beamAngle = 0; // QA M-3: reset beam sweep on replay
    world.hover = null; // QA M-3: drop stale hovered hotspot on replay
    say('Mira', 'The great lamp has gone dark, and dawn is coming. We must relight it — before the ships reach the rocks.');
  }

  function step(dt) {
    world.time += dt;
    if (world.screen === SCREEN_PLAY) {
      world.timeLeft -= dt;
      if (world.timeLeft <= 0) {
        world.timeLeft = 0;
        world.screen = SCREEN_LOST;
        say('Mira', 'Dawn broke over a dark tower. The ships turned away — this time. We will try again tonight.');
      }
    }
    if (world.flags.lit) world.beamAngle += dt * 0.5;
    for (let i = world.particles.length - 1; i >= 0; i -= 1) {
      const p = world.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 160 * dt;
      p.life -= dt;
      if (p.life <= 0) world.particles.splice(i, 1);
    }
    for (let i = world.popups.length - 1; i >= 0; i -= 1) {
      const p = world.popups[i];
      p.y -= 34 * dt;
      p.life -= dt;
      if (p.life <= 0) world.popups.splice(i, 1);
    }
    for (const d of world.dust) {
      d.y += d.speed * dt;
      d.x += Math.sin(world.time * 0.7 + d.phase) * 6 * dt;
      if (d.y > 592) {
        d.y = -4;
        d.x = dustRng() * 1280; // QA M-4: seeded dust, was Math.random()
      }
    }
    if (world.shake > 0) world.shake = Math.max(0, world.shake - dt * 30);
  }

  return {
    state: world,
    rooms: ROOMS,
    hotspots,
    hotspotAt,
    clickHotspot,
    hintFor,
    say,
    reset,
    step,
    burst,
  };
}
