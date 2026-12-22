// hints.js — help that arrives only once the room has stalled.
// Each stage has three rungs: a nudge, a direction, and the plain answer.

const LADDER = [
  {
    when: (s) => !s.rugLifted,
    rungs: [
      "Something in this room is hiding under something else. Start low.",
      "The rug's corner curls like it remembers being lifted.",
      "Click the rug's curled corner. A brass key is under it.",
    ],
  },
  {
    when: (s) => !s.drawerOpen,
    rungs: [
      "You carry a small brass answer. Where is its question?",
      "The desk drawer has a keyhole the same colour as your key.",
      "Select the brass key, then click the desk drawer.",
    ],
  },
  {
    when: (s) => !s.ventOpen,
    rungs: [
      "The note says the wall breathes. Walls breathe through vents.",
      "You have a screwdriver. The vent grille has four cross-headed screws.",
      "Select the screwdriver, then click the vent above the desk.",
    ],
  },
  {
    when: (s) => !s.clockRunning,
    rungs: [
      "The great clock is missing a piece, and you are carrying a piece.",
      "Moon-shaped teeth, a gap in the gear train. The clock wants its cog back.",
      "Select the moon cog, then click the grandfather clock.",
    ],
  },
  {
    when: (s) => !s.paintingAside,
    rungs: [
      "One lock is still hidden. Paintings in locked rooms are never only paintings.",
      "The frame's edge is worn bright. Hands swing it often.",
      "Click the painting, look at it closely, then swing it aside.",
    ],
  },
  {
    when: (s) => !s.safeOpen,
    rungs: [
      "The safe wants three symbols in an order. The room shows the order in plain sight.",
      "Moon, star, bell — the painting lists them left to right.",
      "Open the safe dial and SET: moon, then star, then bell.",
    ],
  },
  {
    when: (s) => !s.chainOpen,
    rungs: [
      "You carry something heavy and iron. The door wears something heavy and iron.",
      "The padlock wants the iron key from the safe.",
      "Select the iron key, then click the chain on the door.",
    ],
  },
  {
    when: (s) => !s.keypadOpen,
    rungs: [
      "The keypad wants four digits: a time, told truly.",
      "The clock settled at nine forty-one. Digits, in order, with the leading zero.",
      "Click the keypad and enter 0 9 4 1.",
    ],
  },
  {
    when: () => true,
    rungs: [
      "Every lock has agreed. The door is only waiting for your hand.",
      "Click the door handle.",
      "Click the door. Walk out before the ninth bell.",
    ],
  },
];

export class HintKeeper {
  constructor() {
    this.stageIndex = 0;
    this.rung = 0;
    this.used = 0;
    this.lastProgressAt = Date.now();
  }

  progress() {
    this.lastProgressAt = Date.now();
    this.rung = 0;
  }

  stalledFor() {
    return Date.now() - this.lastProgressAt;
  }

  // Returns {text, spent} — spent=false when the room has not stalled yet.
  ask(state) {
    const stage = LADDER.find((entry) => entry.when(state)) || LADDER[LADDER.length - 1];
    if (this.stalledFor() < 45000 && this.rung === 0) {
      return { text: null, spent: false };
    }
    const text = stage.rungs[Math.min(this.rung, stage.rungs.length - 1)];
    this.rung += 1;
    this.used += 1;
    return { text, spent: true };
  }
}
