// The painter: every room is drawn from scratch on canvas — wooden walls,
// brass, moonlight, the sea — plus Mira herself, the hotspots' glow,
// the dialogue bar, the inventory strip and the title/win/lose overlays.
import { FIELD, SCENE, DIALOGUE, INVENTORY, PALETTE, FONT, UI_FONT, DAWN_SECONDS } from './config.js';
import { ITEMS, SCREEN_TITLE, SCREEN_WON, SCREEN_LOST } from './world.js';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
}

function glowCircle(ctx, x, y, r, color, alpha) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.globalAlpha = 1;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = FIELD.width;
  canvas.height = FIELD.height;

  function vignette() {
    const g = ctx.createRadialGradient(640, 300, 220, 640, 300, 780);
    g.addColorStop(0, 'rgba(0,0,0,0)');
    g.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, SCENE.height);
  }

  function woodWall(base) {
    const g = ctx.createLinearGradient(0, 0, 0, SCENE.height);
    g.addColorStop(0, base);
    g.addColorStop(1, '#241a10');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, SCENE.height);
    ctx.strokeStyle = 'rgba(0,0,0,0.25)';
    ctx.lineWidth = 2;
    for (let x = 0; x <= FIELD.width; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, SCENE.height);
      ctx.stroke();
    }
    ctx.fillStyle = '#2c2113';
    ctx.fillRect(0, 500, FIELD.width, 92);
    ctx.fillStyle = '#1d150c';
    ctx.fillRect(0, 500, FIELD.width, 6);
  }

  function stoneWall() {
    const g = ctx.createLinearGradient(0, 0, 0, SCENE.height);
    g.addColorStop(0, '#3d3d48');
    g.addColorStop(1, '#232330');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, SCENE.height);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    for (let y = 0; y < SCENE.height; y += 64) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
      for (let x = (y / 64) % 2 === 0 ? 0 : 90; x < FIELD.width; x += 180) {
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + 64);
        ctx.stroke();
      }
    }
    ctx.fillStyle = '#1a1a24';
    ctx.fillRect(0, 500, FIELD.width, 92);
  }

  function moonWindow(x, y, r) {
    ctx.save();
    ctx.fillStyle = '#0a1428';
    ellipse(ctx, x, y, r, r);
    ctx.fill();
    ctx.clip();
    glowCircle(ctx, x - r * 0.3, y - r * 0.3, r * 0.9, '#e8f2ff', 0.9);
    ctx.fillStyle = '#f4ead2';
    ellipse(ctx, x - r * 0.28, y - r * 0.3, r * 0.32, r * 0.32);
    ctx.fill();
    ctx.fillStyle = 'rgba(200,210,220,0.5)';
    ellipse(ctx, x - r * 0.38, y - r * 0.2, r * 0.08, r * 0.08);
    ctx.fill();
    ellipse(ctx, x - r * 0.18, y - r * 0.38, r * 0.06, r * 0.06);
    ctx.fill();
    ctx.fillStyle = '#16324a';
    ctx.fillRect(x - r, y + r * 0.45, r * 2, r * 0.55);
    ctx.restore();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 8;
    ellipse(ctx, x, y, r, r);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - r, y);
    ctx.lineTo(x + r, y);
    ctx.moveTo(x, y - r);
    ctx.lineTo(x, y + r);
    ctx.stroke();
  }

  // Mira, the young keeper: a blue cloak, a hood, a small hand-lantern.
  function drawMira(x, y, t, lit) {
    const bob = Math.sin(t * 1.6) * 2;
    ctx.save();
    ctx.translate(x, y + bob);
    // Cloak
    const g = ctx.createLinearGradient(0, -110, 0, 90);
    g.addColorStop(0, PALETTE.miraCloak);
    g.addColorStop(1, PALETTE.miraCloakDark);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(-34, 90);
    ctx.quadraticCurveTo(-52, 10, -26, -78);
    ctx.quadraticCurveTo(0, -100, 26, -78);
    ctx.quadraticCurveTo(52, 10, 34, 90);
    ctx.closePath();
    ctx.fill();
    // Hood and face
    ctx.fillStyle = PALETTE.miraCloak;
    ellipse(ctx, 0, -88, 26, 28);
    ctx.fill();
    ctx.fillStyle = PALETTE.miraSkin;
    ellipse(ctx, 2, -84, 15, 17);
    ctx.fill();
    ctx.fillStyle = '#2a1c10';
    ellipse(ctx, -3, -88, 3, 4);
    ctx.fill();
    ellipse(ctx, 9, -88, 3, 4);
    ctx.fill();
    // Hand lantern, swinging gently
    const swing = Math.sin(t * 1.2) * 6;
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(30, -30);
    ctx.lineTo(44 + swing, -8);
    ctx.stroke();
    const flicker = lit ? 0.9 + Math.sin(t * 9) * 0.1 : 0.55 + Math.sin(t * 3) * 0.08;
    glowCircle(ctx, 46 + swing, 2, 26, '#ffb347', flicker);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(40 + swing, -8, 12, 20);
    ctx.fillStyle = '#ffe9a8';
    ctx.fillRect(43 + swing, -4, 6, 12);
    ctx.restore();
  }

  function drawHotspotGlow(hotspot, t) {
    if (!hotspot.glow) return;
    const pulse = 0.16 + Math.sin(t * 2.4) * 0.07;
    const cx = hotspot.x + hotspot.w / 2;
    const cy = hotspot.y + hotspot.h / 2;
    glowCircle(ctx, cx, cy, Math.max(hotspot.w, hotspot.h) * 0.75, '#f2c94c', pulse);
    ctx.strokeStyle = 'rgba(242,201,76,0.55)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    roundRect(ctx, hotspot.x, hotspot.y, hotspot.w, hotspot.h, 10);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function drawHoverLabel(world) {
    const h = world.hover;
    if (!h) return;
    ctx.font = `600 17px ${UI_FONT}`;
    const label = h.label + (world.selected && h.use ? ` — use ${ITEMS[world.selected].name}` : '');
    const w = ctx.measureText(label).width + 24;
    const x = Math.min(Math.max(10, (h.x + h.w / 2) - w / 2), FIELD.width - w - 10);
    const y = Math.max(8, h.y - 34);
    ctx.fillStyle = 'rgba(20,14,8,0.9)';
    roundRect(ctx, x, y, w, 28, 8);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 1;
    roundRect(ctx, x, y, w, 28, 8);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x + 12, y + 15);
  }

  // ---- rooms ----
  function paintWorkshop(world, t) {
    woodWall('#4a3420');
    // Round window with the moon
    moonWindow(1060, 165, 95);
    // Shelf with jars
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(700, 150, 200, 14);
    ctx.fillStyle = '#6b7c8a';
    roundRect(ctx, 720, 110, 34, 40, 6);
    ctx.fill();
    ctx.fillStyle = '#8a6d3b';
    roundRect(ctx, 770, 105, 34, 45, 6);
    ctx.fill();
    ctx.fillStyle = '#4a6fa5';
    roundRect(ctx, 820, 112, 34, 38, 6);
    ctx.fill();
    // Workbench
    ctx.fillStyle = PALETTE.wood;
    ctx.fillRect(240, 460, 340, 26);
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(255, 486, 18, 106);
    ctx.fillRect(547, 486, 18, 106);
    ctx.fillStyle = '#6e6e78';
    ctx.fillRect(300, 440, 60, 20);
    ctx.fillStyle = '#8a8a94';
    ctx.fillRect(480, 445, 50, 15);
    // Oil can, if not yet taken
    if (!world.inventory.includes('oil')) {
      ctx.fillStyle = '#8a6d3b';
      roundRect(ctx, 320, 400, 70, 60, 8);
      ctx.fill();
      ctx.fillStyle = '#6b5326';
      ctx.fillRect(380, 415, 34, 12);
      ctx.beginPath();
      ctx.moveTo(320, 410);
      ctx.lineTo(300, 385);
      ctx.lineTo(312, 380);
      ctx.lineTo(330, 402);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(340, 390, 26, 12);
    }
    // Matchbox, if not yet taken
    if (!world.inventory.includes('matches')) {
      ctx.fillStyle = '#b3402e';
      roundRect(ctx, 450, 425, 70, 34, 4);
      ctx.fill();
      ctx.fillStyle = '#f4ead2';
      ctx.font = `bold 11px ${UI_FONT}`;
      ctx.textAlign = 'center';
      ctx.fillText('MATCHES', 485, 446);
    }
    // Stair door
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(1090, 210, 130, 300);
    ctx.fillStyle = '#2c2113';
    ctx.fillRect(1105, 225, 100, 270);
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 1195, 360, 7, 7);
    ctx.fill();
    // Hanging lamp
    ctx.strokeStyle = '#1d150c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(640, 0);
    ctx.lineTo(640, 90);
    ctx.stroke();
    glowCircle(ctx, 640, 120, 70, '#ffb347', 0.5 + Math.sin(t * 2) * 0.06);
    ctx.fillStyle = PALETTE.brass;
    ctx.beginPath();
    ctx.moveTo(624, 100);
    ctx.lineTo(656, 100);
    ctx.lineTo(648, 140);
    ctx.lineTo(632, 140);
    ctx.closePath();
    ctx.fill();
  }

  function paintStairs(world, t) {
    stoneWall();
    // Winding staircase
    ctx.fillStyle = '#2c2c38';
    for (let i = 0; i < 7; i += 1) {
      const y = 500 - i * 62;
      const x = 620 + i * 62;
      ctx.fillRect(Math.min(x, 1180), y, 180, 18);
    }
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(620, 500);
    ctx.quadraticCurveTo(900, 300, 1150, 140);
    ctx.stroke();
    // Portrait of Grandfather Elias
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(176, 116, 158, 198);
    ctx.fillStyle = '#2a3a4a';
    ctx.fillRect(186, 126, 138, 178);
    ctx.fillStyle = PALETTE.miraSkin;
    ellipse(ctx, 255, 200, 34, 40);
    ctx.fill();
    ctx.fillStyle = '#d8d8d8';
    ellipse(ctx, 255, 168, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#3a2a1a';
    ctx.fillRect(205, 250, 100, 54);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText('Elias, Keeper', 255, 330);
    // Brass key on its hook, if not yet taken
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(665, 150);
    ctx.lineTo(665, 175);
    ctx.stroke();
    if (!world.inventory.includes('key')) {
      ctx.strokeStyle = PALETTE.brassLight;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(665, 195, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(665, 207);
      ctx.lineTo(665, 235);
      ctx.moveTo(665, 225);
      ctx.lineTo(678, 225);
      ctx.moveTo(665, 235);
      ctx.lineTo(678, 235);
      ctx.stroke();
    }
    // Shelf with the cloth
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(860, 440, 160, 12);
    if (!world.inventory.includes('cloth')) {
      ctx.fillStyle = '#7fa8c9';
      ctx.beginPath();
      ctx.moveTo(880, 440);
      ctx.quadraticCurveTo(935, 400, 990, 440);
      ctx.lineTo(990, 440);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#5a7d9c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(895, 430);
      ctx.quadraticCurveTo(935, 410, 975, 430);
      ctx.stroke();
    }
    // Doors
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(1080, 130, 140, 320);
    ctx.fillStyle = '#2c2113';
    ctx.fillRect(1095, 145, 110, 290);
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 1180, 290, 7, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(60, 380, 140, 170);
    ctx.fillStyle = '#2c2113';
    ctx.fillRect(75, 395, 110, 140);
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 160, 465, 7, 7);
    ctx.fill();
    // Wall candle
    glowCircle(ctx, 480, 180, 46, '#ffb347', 0.4 + Math.sin(t * 5) * 0.05);
    ctx.fillStyle = '#f4ead2';
    ctx.fillRect(476, 180, 8, 30);
  }

  function paintLantern(world, t) {
    // Night sky and sea through the glass walls
    const g = ctx.createLinearGradient(0, 0, 0, SCENE.height);
    g.addColorStop(0, '#0a1428');
    g.addColorStop(0.6, '#12283f');
    g.addColorStop(1, '#0d1f33');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, SCENE.height);
    // Stars
    ctx.fillStyle = 'rgba(244,234,210,0.8)';
    for (let i = 0; i < 26; i += 1) {
      const sx = (i * 173) % 1280;
      const sy = (i * 97) % 220;
      ctx.fillRect(sx, sy, 2, 2);
    }
    // Moon
    glowCircle(ctx, 1080, 110, 90, '#e8f2ff', 0.7);
    ctx.fillStyle = '#f4ead2';
    ellipse(ctx, 1080, 110, 34, 34);
    ctx.fill();
    // Sea
    ctx.fillStyle = '#16324a';
    ctx.fillRect(0, 420, FIELD.width, 172);
    ctx.strokeStyle = 'rgba(159,216,232,0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 5; i += 1) {
      const y = 450 + i * 28;
      ctx.beginPath();
      ctx.moveTo(0, y);
      for (let x = 0; x <= 1280; x += 40) {
        ctx.lineTo(x, y + Math.sin(x * 0.02 + t * 1.4 + i) * 4);
      }
      ctx.stroke();
    }
    // A tiny ship, waiting in the dark
    ctx.fillStyle = '#0d0f16';
    ctx.beginPath();
    ctx.moveTo(180, 500);
    ctx.lineTo(260, 500);
    ctx.lineTo(240, 470);
    ctx.lineTo(200, 470);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(216, 440, 6, 34);
    // Floor
    ctx.fillStyle = '#2a2a35';
    ctx.fillRect(0, 500, FIELD.width, 92);
    // The great lamp: brass housing on a pedestal
    ctx.fillStyle = '#3a3a48';
    ctx.fillRect(560, 500, 160, 92);
    ctx.fillStyle = PALETTE.brass;
    ctx.fillRect(545, 470, 190, 34);
    const lit = world.flags.lit;
    const flicker = lit ? 0.85 + Math.sin(t * 9) * 0.08 + Math.sin(t * 23) * 0.05 : 0;
    if (lit) glowCircle(ctx, 640, 380, 220, '#ffb347', flicker * 0.55);
    // Lamp glass
    ctx.fillStyle = lit ? 'rgba(255,233,168,0.95)' : 'rgba(40,44,54,0.9)';
    roundRect(ctx, 575, 300, 130, 170, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 6;
    roundRect(ctx, 575, 300, 130, 170, 12);
    ctx.stroke();
    // Wick / flame
    if (lit) {
      ctx.fillStyle = PALETTE.flameCore;
      ctx.beginPath();
      ctx.moveTo(640, 330);
      ctx.quadraticCurveTo(624, 380, 640, 420);
      ctx.quadraticCurveTo(656, 380, 640, 330);
      ctx.fill();
      ctx.fillStyle = PALETTE.flame;
      ctx.beginPath();
      ctx.moveTo(640, 345);
      ctx.quadraticCurveTo(630, 385, 640, 410);
      ctx.quadraticCurveTo(650, 385, 640, 345);
      ctx.fill();
    } else if (world.flags.filled) {
      ctx.fillStyle = 'rgba(138,109,59,0.8)';
      ctx.fillRect(595, 420, 90, 30);
    }
    // Lock on the housing, until unlocked
    if (!world.flags.unlocked) {
      ctx.fillStyle = PALETTE.brass;
      roundRect(ctx, 622, 480, 36, 30, 6);
      ctx.fill();
      ctx.strokeStyle = '#6b5326';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(640, 480, 12, Math.PI, 0);
      ctx.stroke();
    }
    // The lens above the lamp
    const lensDirty = !world.flags.cleaned;
    ctx.fillStyle = lensDirty ? 'rgba(30,30,34,0.95)' : 'rgba(159,216,232,0.85)';
    ellipse(ctx, 640, 185, 80, 60);
    ctx.fill();
    ctx.strokeStyle = PALETTE.brass;
    ctx.lineWidth = 8;
    ellipse(ctx, 640, 185, 80, 60);
    ctx.stroke();
    if (lensDirty) {
      ctx.strokeStyle = 'rgba(0,0,0,0.5)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 4; i += 1) {
        ctx.beginPath();
        ctx.moveTo(580 + i * 40, 140);
        ctx.lineTo(600 + i * 40, 230);
        ctx.stroke();
      }
    } else if (lit) {
      glowCircle(ctx, 640, 185, 90, '#ffe9a8', 0.6);
    }
    // The sweeping beam, once the lamp is lit
    if (lit) {
      const angle = world.beamAngle;
      const bx = 640 + Math.cos(angle) * 420;
      const by = 185 + Math.sin(angle) * 120;
      const beam = ctx.createLinearGradient(640, 185, bx, by);
      beam.addColorStop(0, 'rgba(255,233,168,0.5)');
      beam.addColorStop(1, 'rgba(255,233,168,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(640, 185);
      ctx.lineTo(bx + 60, by + 40);
      ctx.lineTo(bx - 60, by - 40);
      ctx.closePath();
      ctx.fill();
    }
    // Brass crank
    ctx.fillStyle = PALETTE.brass;
    ellipse(ctx, 960, 440, 46, 46);
    ctx.fill();
    ctx.strokeStyle = '#6b5326';
    ctx.lineWidth = 5;
    ellipse(ctx, 960, 440, 46, 46);
    ctx.stroke();
    const crankAngle = world.flags.cranked ? t * 2 : 0.6;
    ctx.beginPath();
    ctx.moveTo(960, 440);
    ctx.lineTo(960 + Math.cos(crankAngle) * 58, 440 + Math.sin(crankAngle) * 58);
    ctx.stroke();
    ctx.fillStyle = '#6b5326';
    ellipse(ctx, 960, 440, 10, 10);
    ctx.fill();
    // Hatch down
    ctx.fillStyle = PALETTE.woodDark;
    ctx.fillRect(1050, 430, 150, 120);
    ctx.fillStyle = '#1d150c';
    ctx.fillRect(1065, 445, 120, 90);
  }

  function paintRoom(world, t) {
    if (world.room === 'workshop') paintWorkshop(world, t);
    else if (world.room === 'stairs') paintStairs(world, t);
    else paintLantern(world, t);
    // Dust motes over everything
    ctx.fillStyle = 'rgba(242,201,76,0.5)';
    for (const d of world.dust) {
      ctx.globalAlpha = 0.25 + 0.25 * Math.sin(t + d.phase);
      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // Hotspot glows, then Mira, then the hover label
    for (const h of world.hotspots || []) drawHotspotGlow(h, t);
    const mira = (world.hotspots || []).find((h) => h.id === 'mira');
    if (mira) drawMira(mira.x + mira.w / 2, mira.y + mira.h - 6, t, world.flags.lit);
    vignette();
  }

  function paintParticles(world) {
    for (const p of world.particles) {
      ctx.globalAlpha = Math.max(0, p.life / p.max);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.font = `bold 22px ${UI_FONT}`;
    ctx.textAlign = 'center';
    for (const p of world.popups) {
      ctx.globalAlpha = Math.min(1, p.life);
      ctx.fillStyle = p.color;
      ctx.fillText(p.text, p.x, p.y);
    }
    ctx.globalAlpha = 1;
  }

  function paintHud(world) {
    const mm = Math.floor(world.timeLeft / 60);
    const ss = String(Math.floor(world.timeLeft % 60)).padStart(2, '0');
    ctx.font = `600 18px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(13,15,22,0.85)';
    roundRect(ctx, 10, 8, 300, 34, 8);
    ctx.fill();
    ctx.fillStyle = world.timeLeft < 60 ? PALETTE.danger : PALETTE.text;
    ctx.fillText(`🌙 Dawn in ${mm}:${ss}`, 22, 26);
    ctx.fillStyle = 'rgba(13,15,22,0.85)';
    roundRect(ctx, FIELD.width - 320, 8, 310, 34, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.textAlign = 'right';
    ctx.fillText(`Score ${world.score}   ★ ${world.steps}/5 steps`, FIELD.width - 22, 26);
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `15px ${UI_FONT}`;
    ctx.fillText(world.roomName || '', 22, 58);
  }

  function paintDialogue(world) {
    ctx.fillStyle = PALETTE.dialogueBg;
    ctx.fillRect(0, DIALOGUE.y, FIELD.width, DIALOGUE.height);
    ctx.strokeStyle = PALETTE.dialogueBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, DIALOGUE.y);
    ctx.lineTo(FIELD.width, DIALOGUE.y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = `bold 15px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${world.dialogue.speaker}:`, 22, DIALOGUE.y + 16);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 18px ${FONT}`;
    ctx.fillText(world.dialogue.text, 22, DIALOGUE.y + 42);
  }

  // Inventory icons are drawn, not emoji: headless browsers often lack
  // the colour-emoji font, and a drawn icon always renders the same.
  function drawItemIcon(id, cx, cy) {
    ctx.save();
    ctx.translate(cx, cy);
    if (id === 'oil') {
      ctx.fillStyle = '#8a6d3b';
      roundRect(ctx, -13, -8, 26, 22, 5);
      ctx.fill();
      ctx.fillStyle = '#6b5326';
      ctx.beginPath();
      ctx.moveTo(-13, -2);
      ctx.lineTo(-22, -12);
      ctx.lineTo(-18, -15);
      ctx.lineTo(-8, -6);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#d9a441';
      ctx.fillRect(-4, -14, 10, 7);
      ctx.fillStyle = '#f2c94c';
      ctx.fillRect(-9, -2, 18, 3);
    } else if (id === 'matches') {
      ctx.fillStyle = '#b3402e';
      roundRect(ctx, -14, -10, 28, 20, 3);
      ctx.fill();
      ctx.fillStyle = '#f4ead2';
      ctx.fillRect(-14, -3, 28, 7);
      ctx.fillStyle = '#8a2a1e';
      ctx.font = 'bold 7px sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MATCH', 0, 2);
      ctx.strokeStyle = '#d9c9a0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(8, -10);
      ctx.lineTo(14, -18);
      ctx.stroke();
      ctx.fillStyle = '#ffb347';
      ellipse(ctx, 15, -19, 3, 3);
      ctx.fill();
    } else if (id === 'key') {
      ctx.strokeStyle = '#d9a441';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(-6, 0, 8, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(2, 0);
      ctx.lineTo(16, 0);
      ctx.moveTo(11, 0);
      ctx.lineTo(11, 7);
      ctx.moveTo(16, 0);
      ctx.lineTo(16, 7);
      ctx.stroke();
    } else if (id === 'cloth') {
      ctx.fillStyle = '#7fa8c9';
      roundRect(ctx, -14, -10, 28, 20, 5);
      ctx.fill();
      ctx.strokeStyle = '#5a7d9c';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-14, -2);
      ctx.quadraticCurveTo(0, 4, 14, -2);
      ctx.moveTo(-14, 5);
      ctx.quadraticCurveTo(0, 10, 14, 5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintInventory(world) {
    ctx.fillStyle = PALETTE.panel;
    ctx.fillRect(0, INVENTORY.y, FIELD.width, INVENTORY.height);
    ctx.strokeStyle = PALETTE.dialogueBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, INVENTORY.y);
    ctx.lineTo(FIELD.width, INVENTORY.y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `600 13px ${UI_FONT}`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(world.selected ? `SATCHEL — holding ${ITEMS[world.selected].name}` : 'SATCHEL', 22, INVENTORY.y + 30);
    let x = 280;
    for (const id of world.inventory) {
      const item = ITEMS[id];
      const selected = world.selected === id;
      ctx.fillStyle = selected ? '#3a2f1a' : '#2c2416';
      roundRect(ctx, x, INVENTORY.y + 6, INVENTORY.slot, INVENTORY.slot - 12, 8);
      ctx.fill();
      ctx.strokeStyle = selected ? PALETTE.brassLight : PALETTE.dialogueBorder;
      ctx.lineWidth = selected ? 3 : 1;
      roundRect(ctx, x, INVENTORY.y + 6, INVENTORY.slot, INVENTORY.slot - 12, 8);
      ctx.stroke();
      drawItemIcon(id, x + INVENTORY.slot / 2, INVENTORY.y + 30);
      x += INVENTORY.slot + INVENTORY.gap;
    }
    if (world.inventory.length === 0) {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `italic 15px ${FONT}`;
      ctx.fillText('Empty — click things in the room to pick them up.', x, INVENTORY.y + 30);
    } else {
      ctx.fillStyle = PALETTE.muted;
      ctx.font = `13px ${UI_FONT}`;
      ctx.textAlign = 'right';
      ctx.fillText('Click an object to select it, then click where to use it.  M: mute', FIELD.width - 22, INVENTORY.y + 30);
      ctx.textAlign = 'left';
    }
  }

  function paintTitle(world, best) {
    ctx.fillStyle = 'rgba(10,12,20,0.5)';
    ctx.fillRect(0, 0, FIELD.width, SCENE.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = `bold 54px ${FONT}`;
    ctx.fillText('Mira and the', 640, 200);
    ctx.fillText('Clockwork Lighthouse', 640, 264);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 22px ${FONT}`;
    ctx.fillText('A point-and-click tale of one dark lamp, one brave keeper,', 640, 330);
    ctx.fillText('and the five small deeds that bring the light home.', 640, 362);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = `17px ${UI_FONT}`;
    ctx.fillText('Click things to look, take and use them. Click Mira for a hint.', 640, 420);
    ctx.fillText('Relight the lamp before dawn — 5 minutes. Best score: ' + best, 640, 448);
    const pulse = 0.6 + Math.sin(world.time * 3) * 0.4;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = `bold 24px ${UI_FONT}`;
    ctx.fillText('— Click anywhere to begin —', 640, 510);
    ctx.globalAlpha = 1;
  }

  function paintEnd(world, best, won) {
    ctx.fillStyle = won ? 'rgba(20,26,10,0.55)' : 'rgba(16,8,8,0.6)';
    ctx.fillRect(0, 0, FIELD.width, SCENE.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = won ? PALETTE.flameCore : PALETTE.danger;
    ctx.font = `bold 52px ${FONT}`;
    ctx.fillText(won ? 'The Light Is Back!' : 'Dawn Broke Dark', 640, 220);
    ctx.fillStyle = PALETTE.text;
    ctx.font = `italic 22px ${FONT}`;
    if (won) {
      ctx.fillText('The beam sweeps the black sea, and the ships turn for home.', 640, 290);
      ctx.fillText('Mira did it — with a key, a cloth, oil, a match, and a crank.', 640, 324);
    } else {
      ctx.fillText('The ships turned away from a dark tower. But tomorrow night,', 640, 290);
      ctx.fillText('the lamp will be ready — and so will Mira.', 640, 324);
    }
    ctx.fillStyle = PALETTE.brassLight;
    ctx.font = `bold 26px ${UI_FONT}`;
    ctx.fillText(`Score ${world.score}   ·   Best ${Math.max(best, world.score)}`, 640, 400);
    const pulse = 0.6 + Math.sin(world.time * 3) * 0.4;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.text;
    ctx.font = `20px ${UI_FONT}`;
    ctx.fillText('— Click anywhere to play again —', 640, 470);
    ctx.globalAlpha = 1;
  }

  return {
    draw(world, screen, best) {
      const t = world.time;
      ctx.save();
      if (world.shake > 0) {
        ctx.translate((Math.random() - 0.5) * world.shake, (Math.random() - 0.5) * world.shake);
      }
      world.hotspots = world.hotspots || [];
      paintRoom(world, t);
      paintParticles(world);
      ctx.restore();
      paintHud(world);
      paintDialogue(world);
      paintInventory(world);
      drawHoverLabel(world);
      if (screen === SCREEN_TITLE) paintTitle(world, best);
      else if (screen === SCREEN_WON) paintEnd(world, best, true);
      else if (screen === SCREEN_LOST) paintEnd(world, best, false);
    },
  };
}
