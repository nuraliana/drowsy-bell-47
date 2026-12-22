// main.js — boot, the render loop, and wiring between room, puzzles and panels.

import { drawRoom, VIEW } from "./room.js";
import { Inventory } from "./inventory.js";
import {
  freshState,
  hotspotAt,
  interact,
  attemptKeypad,
  attemptDial,
  swingPainting,
  CLOCK_STOPPED_TIME,
  CLOCK_TRUE_TIME,
} from "./puzzles.js";
import { buildKeypad, buildDial, buildNote, buildPainting } from "./panels.js";
import { HintKeeper } from "./hints.js";
import { OPENING_LINE, LINES, ENDING_GRADES } from "./story.js";
import { sfx, setSoundEnabled, soundEnabled, startClockTicks, stopClockTicks } from "./audio.js";

const canvas = document.getElementById("room");
const ctx = canvas.getContext("2d");
const narration = document.getElementById("narration-text");
const tooltip = document.getElementById("tooltip");
const clockChip = document.getElementById("clock-chip");
const panelVeil = document.getElementById("panel-veil");
const panelTitle = document.getElementById("panel-title");
const panelBody = document.getElementById("panel-body");

let state = freshState();
let inventory = null;
let hints = new HintKeeper();
let startedAt = null;
let panelCleanup = null;
let doorOpenAmount = 0;
let handsAnim = null; // {from, to, start} while the clock sweeps to true time

function say(text) {
  narration.textContent = text;
}

function makeInventory() {
  inventory = new Inventory(
    document.getElementById("inventory-slots"),
    document.getElementById("selected-note"),
    (selected) => {
      if (selected === "note") openPanel("note");
    }
  );
}

const effects = {
  pickup: () => sfx.pickup(),
  unlock: () => sfx.unlock(),
  refused: () => sfx.refused(),
  screw: () => sfx.screw(),
  paper: () => sfx.paper(),
  chain: () => sfx.chainFall(),
  clockStarts: () => {
    handsAnim = { start: performance.now(), dur: 2600 };
    setTimeout(() => {
      sfx.bell();
      startClockTicks();
      clockChip.textContent = "9:41";
    }, 2400);
  },
  escape: () => {
    sfx.doorCreak();
    stopClockTicks();
    setTimeout(showEnding, 1500);
  },
};

function puzzleCtx() {
  return { state, inventory, say, openPanel, effects };
}

function openPanel(kind) {
  closePanel();
  const titles = {
    keypad: "The keypad",
    dial: "The dial safe",
    note: "The clockmaker's note",
    painting: "The painting, closely",
  };
  panelTitle.textContent = titles[kind] || "";
  if (kind === "keypad") {
    panelCleanup = buildKeypad(panelBody, {
      alreadyOpen: state.keypadOpen,
      onAttempt: (digits) => {
        const ok = attemptKeypad(state, digits, puzzleCtx());
        if (ok) {
          hints.progress();
          setTimeout(closePanel, 900);
        }
        return ok;
      },
    });
  } else if (kind === "dial") {
    panelCleanup = buildDial(panelBody, {
      alreadyOpen: state.safeOpen,
      onAttempt: (chosen) => {
        const ok = attemptDial(state, chosen, puzzleCtx());
        if (ok) {
          hints.progress();
          setTimeout(closePanel, 1100);
        }
        return ok;
      },
    });
  } else if (kind === "note") {
    panelCleanup = buildNote(panelBody);
  } else if (kind === "painting") {
    panelCleanup = buildPainting(panelBody, {
      onSwing: () => {
        if (swingPainting(state, puzzleCtx())) hints.progress();
        closePanel();
      },
    });
  }
  panelVeil.hidden = false;
}

function closePanel() {
  if (panelCleanup) panelCleanup();
  panelCleanup = null;
  panelVeil.hidden = true;
}

document.getElementById("panel-close").addEventListener("click", closePanel);
panelVeil.addEventListener("click", (ev) => {
  if (ev.target === panelVeil) closePanel();
});
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape") closePanel();
  if (ev.key.toLowerCase() === "h" && panelVeil.hidden) askHint();
});

// ---- pointer input ----------------------------------------------------------

function canvasPoint(ev) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((ev.clientX - rect.left) / rect.width) * VIEW.w,
    y: ((ev.clientY - rect.top) / rect.height) * VIEW.h,
    clientX: ev.clientX - rect.left,
    clientY: ev.clientY - rect.top,
  };
}

canvas.addEventListener("pointermove", (ev) => {
  const p = canvasPoint(ev);
  const spot = state.escaped ? null : hotspotAt(state, p.x, p.y);
  canvas.classList.toggle("hot", Boolean(spot));
  if (spot) {
    tooltip.hidden = false;
    tooltip.textContent = spot.label;
    tooltip.style.left = `${p.clientX}px`;
    tooltip.style.top = `${p.clientY}px`;
  } else {
    tooltip.hidden = true;
  }
});

canvas.addEventListener("pointerleave", () => {
  tooltip.hidden = true;
  canvas.classList.remove("hot");
});

canvas.addEventListener("click", (ev) => {
  if (!startedAt || state.escaped) return;
  const p = canvasPoint(ev);
  const spot = hotspotAt(state, p.x, p.y);
  if (!spot) {
    say(LINES.lookRoom);
    return;
  }
  const progressed = interact(spot.id, puzzleCtx());
  if (progressed) hints.progress();
  inventory.clearSelection();
});

// ---- HUD --------------------------------------------------------------------

function askHint() {
  if (!startedAt || state.escaped) return;
  const { text, spent } = hints.ask(state);
  if (!spent) {
    say(LINES.hintTooSoon);
    sfx.click();
  } else {
    say("Hint: " + text);
    sfx.paper();
  }
}

document.getElementById("hint-button").addEventListener("click", askHint);

const soundButton = document.getElementById("sound-button");
soundButton.addEventListener("click", () => {
  setSoundEnabled(!soundEnabled());
  soundButton.textContent = soundEnabled() ? "Sound on" : "Sound off";
  soundButton.setAttribute("aria-pressed", String(soundEnabled()));
});

// ---- intro / ending -----------------------------------------------------------

function begin() {
  document.getElementById("intro-veil").style.display = "none";
  startedAt = Date.now();
  hints = new HintKeeper();
  say(OPENING_LINE);
  sfx.click();
}

document.getElementById("begin-button").addEventListener("click", begin);

function showEnding() {
  const seconds = Math.round((Date.now() - startedAt) / 1000);
  const grade = ENDING_GRADES.find((g) => seconds <= g.maxSeconds);
  document.getElementById("ending-title").textContent = grade.title;
  document.getElementById("ending-text").textContent = grade.text;
  const mins = Math.floor(seconds / 60);
  const secs = String(seconds % 60).padStart(2, "0");
  document.getElementById("ending-stats").innerHTML = `
    <dt>Time in the room</dt><dd>${mins}:${secs}</dd>
    <dt>Moves</dt><dd>${state.moves}</dd>
    <dt>Hints taken</dt><dd>${hints.used}</dd>
    <dt>Locks opened</dt><dd>3 of 3</dd>`;
  document.getElementById("ending-veil").hidden = false;
  sfx.bell();
}

document.getElementById("again-button").addEventListener("click", () => {
  state = freshState();
  doorOpenAmount = 0;
  handsAnim = null;
  clockChip.textContent = "11:58";
  document.getElementById("ending-veil").hidden = true;
  makeInventory();
  startedAt = Date.now();
  hints = new HintKeeper();
  say(OPENING_LINE);
});

// ---- render loop --------------------------------------------------------------

function currentHands(now) {
  if (!state.clockRunning) return CLOCK_STOPPED_TIME;
  if (!handsAnim) return CLOCK_TRUE_TIME;
  const k = Math.min(1, (now - handsAnim.start) / handsAnim.dur);
  const ease = 1 - Math.pow(1 - k, 3);
  // sweep backwards from 11:58 to 9:41 (137 minutes of clock time)
  const total = 137 * ease;
  let minutes = CLOCK_STOPPED_TIME.hour * 60 + CLOCK_STOPPED_TIME.minute - total;
  if (minutes < 0) minutes += 720;
  return { hour: Math.floor(minutes / 60), minute: minutes % 60 };
}

function frame(now) {
  if (state.escaped && doorOpenAmount < 1) {
    doorOpenAmount = Math.min(1, doorOpenAmount + 0.008);
  }
  const swing = state.clockRunning ? Math.sin(now * 0.00314) * 0.32 : 0.18;
  const flicker = 0.92 + 0.08 * Math.sin(now * 0.011) * Math.sin(now * 0.0047 + 1.3);
  drawRoom(ctx, state, {
    t: now,
    swing,
    flicker,
    hands: currentHands(now),
    doorOpenAmount,
  });
  requestAnimationFrame(frame);
}

// ---- screenshot staging -------------------------------------------------------
// Reachable game states, staged for the maker's screenshots (see shots.json).
// #cover, #keypad, #dial, #escape — each is a state real play passes through.

function stage(name) {
  document.getElementById("intro-veil").style.display = "none";
  startedAt = Date.now() - 1000 * 60 * 6;
  if (name === "cover" || name === "keypad" || name === "dial" || name === "escape") {
    state.rugLifted = true;
    state.drawerOpen = true;
    state.ventOpen = true;
    inventory.add("brassKey");
    inventory.markUsed("brassKey");
    inventory.add("screwdriver");
    inventory.add("note");
    inventory.add("cog");
  }
  if (name === "cover") {
    say("One room, one door, three locks. The painting knows more than it says.");
  }
  if (name === "keypad" || name === "escape") {
    state.cogFitted = true;
    state.clockRunning = true;
    inventory.markUsed("cog");
    clockChip.textContent = "9:41";
  }
  if (name === "dial") {
    state.paintingAside = true;
    openPanel("dial");
    say(LINES.safeLocked);
  }
  if (name === "keypad") {
    state.paintingAside = true;
    state.safeOpen = true;
    inventory.add("ironKey");
    openPanel("keypad");
    say(LINES.keypadHint);
  }
  if (name === "escape") {
    state.paintingAside = true;
    state.safeOpen = true;
    state.chainOpen = true;
    state.keypadOpen = true;
    state.escaped = true;
    doorOpenAmount = 1;
    inventory.add("ironKey");
    inventory.markUsed("ironKey");
    say(LINES.escaped);
  }
}

makeInventory();
const stageName = location.hash.replace("#", "");
if (stageName) stage(stageName);
requestAnimationFrame(frame);
