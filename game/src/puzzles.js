// puzzles.js — the chain of locks, and how each answer unlocks the next question.
// Rug key → drawer → screwdriver+note → vent → cog → clock tells 9:41 →
// painting order → dial safe → iron key → chain; keypad takes the clock's time.

import { LAYOUT } from "./room.js";
import { LINES } from "./story.js";

export const KEYPAD_CODE = "0941";
export const CLOCK_TRUE_TIME = { hour: 9, minute: 41 };
export const CLOCK_STOPPED_TIME = { hour: 11, minute: 58 };

export function freshState() {
  return {
    rugLifted: false,
    drawerOpen: false,
    ventOpen: false,
    cogFitted: false,
    clockRunning: false,
    paintingAside: false,
    safeOpen: false,
    chainOpen: false,
    keypadOpen: false,
    escaped: false,
    moves: 0,
  };
}

// Hotspots in canvas coordinates, most specific first.
export function hotspots(state) {
  const L = LAYOUT;
  const spots = [
    { id: "keypad", label: "Keypad", rect: L.keypad },
    { id: "door", label: state.chainOpen && state.keypadOpen ? "The door — open it" : "Chained door", rect: L.door },
    { id: "rug", label: state.rugLifted ? "Rug corner" : "Curled rug corner", rect: { x: L.rug.x + L.rug.w - 150, y: L.rug.y + 18, w: 150, h: L.rug.h - 10 } },
    { id: "desk", label: state.drawerOpen ? "Desk drawer" : "Locked desk drawer", rect: { x: L.desk.x, y: L.desk.y - 30, w: L.desk.w, h: L.desk.h + 30 } },
    { id: "vent", label: state.ventOpen ? "Open vent" : "Vent grille", rect: L.vent },
    { id: "clock", label: state.clockRunning ? "Grandfather clock — 9:41" : "Stopped grandfather clock", rect: L.clock },
    {
      id: state.paintingAside ? "safe" : "painting",
      label: state.paintingAside ? (state.safeOpen ? "Open safe" : "Dial safe") : "Painting: moon, star, bell",
      rect: L.painting,
    },
    { id: "shelf", label: "Bookshelf", rect: L.shelf },
    { id: "window", label: "Barred window", rect: L.window },
  ];
  return spots;
}

export function hotspotAt(state, px, py) {
  for (const spot of hotspots(state)) {
    const r = spot.rect;
    if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return spot;
  }
  return null;
}

// One interaction. ctx: {state, inventory, say, openPanel, effects}
// Returns true when the room changed (progress for the hint keeper).
export function interact(id, ctx) {
  const { state, inventory, say, openPanel, effects } = ctx;
  const selected = inventory.selected;
  state.moves += 1;

  switch (id) {
    case "rug": {
      if (!state.rugLifted) {
        state.rugLifted = true;
        inventory.add("brassKey");
        say(LINES.rugFound);
        effects.pickup();
        return true;
      }
      say(LINES.rugEmpty);
      return false;
    }
    case "desk": {
      if (!state.drawerOpen) {
        if (selected === "brassKey" || inventory.has("brassKey")) {
          state.drawerOpen = true;
          inventory.markUsed("brassKey");
          inventory.add("screwdriver");
          inventory.add("note");
          say(LINES.drawerOpened);
          effects.unlock();
          return true;
        }
        say(LINES.drawerLocked);
        effects.refused();
        return false;
      }
      say(LINES.drawerEmpty);
      return false;
    }
    case "vent": {
      if (!state.ventOpen) {
        if (selected === "screwdriver" || inventory.has("screwdriver")) {
          state.ventOpen = true;
          inventory.add("cog");
          say(LINES.ventScrewed);
          effects.screw();
          return true;
        }
        say(LINES.ventNeedsTool);
        effects.refused();
        return false;
      }
      say(LINES.ventEmpty);
      return false;
    }
    case "clock": {
      if (!state.clockRunning) {
        if (inventory.has("cog") && (selected === "cog" || selected === null)) {
          state.cogFitted = true;
          state.clockRunning = true;
          inventory.markUsed("cog");
          say(LINES.cogFitted + " " + LINES.clockStrikes);
          effects.clockStarts();
          return true;
        }
        say(inventory.has("cog") ? LINES.clockNeedsCog : LINES.clockStopped);
        return false;
      }
      say(LINES.clockRunning);
      return false;
    }
    case "painting": {
      say(LINES.paintingLook);
      openPanel("painting");
      return false;
    }
    case "safe": {
      if (!state.safeOpen) {
        say(LINES.safeLocked);
        openPanel("dial");
        return false;
      }
      say(LINES.safeEmpty);
      return false;
    }
    case "shelf": {
      say(LINES.shelfLook + " " + LINES.bookRead);
      return false;
    }
    case "window": {
      say(LINES.windowLook);
      return false;
    }
    case "keypad": {
      if (!state.keypadOpen) say(LINES.keypadHint);
      openPanel("keypad");
      return false;
    }
    case "door": {
      if (state.chainOpen && state.keypadOpen) {
        state.escaped = true;
        say(LINES.escaped);
        effects.escape();
        return true;
      }
      if (!state.chainOpen) {
        if (selected === "ironKey" || inventory.has("ironKey")) {
          state.chainOpen = true;
          inventory.markUsed("ironKey");
          say(LINES.chainOpened);
          effects.chain();
          return true;
        }
        say(LINES.doorLocked + " " + LINES.chainNeedsKey);
        effects.refused();
        return false;
      }
      say(LINES.doorStillLocked);
      return false;
    }
    default:
      say(LINES.lookRoom);
      return false;
  }
}

// The keypad judges digits; the clock decides whether they were knowable.
export function attemptKeypad(state, digits, ctx) {
  if (digits === KEYPAD_CODE) {
    state.keypadOpen = true;
    ctx.say(LINES.keypadOpened);
    ctx.effects.unlock();
    return true;
  }
  ctx.say(
    state.clockRunning
      ? LINES.keypadWrong
      : "A flat buzz. The clock on the wall is stopped — its time is a lie the keypad refuses."
  );
  ctx.effects.refused();
  return false;
}

export function attemptDial(state, chosen, ctx) {
  const answer = ["moon", "star", "bell"];
  const ok = chosen.length === 3 && chosen.every((symbol, i) => symbol === answer[i]);
  if (ok) {
    state.safeOpen = true;
    ctx.inventory.add("ironKey");
    ctx.say(LINES.safeOpened);
    ctx.effects.unlock();
    return true;
  }
  ctx.say(LINES.safeWrong);
  ctx.effects.refused();
  return false;
}

export function swingPainting(state, ctx) {
  if (!state.paintingAside) {
    state.paintingAside = true;
    ctx.say(LINES.paintingMoved);
    ctx.effects.paper();
    return true;
  }
  return false;
}
