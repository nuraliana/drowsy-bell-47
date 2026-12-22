// story.js — every word the room says, in one place.

export const OPENING_LINE =
  "Eleven fifty-eight. The workshop ticks around you, patient as a held breath.";

export const LINES = {
  lookRoom:
    "One room, one door, three locks. Everything you need is already here — that is the cruel part.",
  rugFound:
    "The rug's corner curls like it remembers being lifted. Beneath it: a small brass key, still warm.",
  rugEmpty: "Dust, floorboards, and the ghost of a key's outline.",
  drawerLocked:
    "The desk drawer is locked. Something small and brass-shaped would persuade it.",
  drawerOpened:
    "The brass key turns with a sigh. Inside: a screwdriver, and a note in a careful hand.",
  drawerEmpty: "The drawer holds only pencil shavings and the smell of cedar.",
  noteRead:
    "You read the note again. The clockmaker trusted the room to keep his secrets in order.",
  ventScrewed:
    "Four screws, one held breath. Behind the vent grille, wrapped in oiled cloth: a cog with moon-shaped teeth.",
  ventNeedsTool:
    "The vent grille is screwed shut. The screws are small, cross-headed, and smug about it.",
  ventEmpty: "The vent breathes cold air. Whatever it hid, you are carrying.",
  clockStopped:
    "The great clock stopped at 11:58. Its pendulum hangs mid-swing, and one cog is missing from the train.",
  clockNeedsCog:
    "The clock's gear train has a gap exactly one cog wide. The missing teeth look… lunar.",
  cogFitted:
    "The cog seats with a click like a knuckle cracking. The pendulum remembers its job.",
  clockStrikes:
    "The hands shudder, sweep backwards through the dark, and settle. Nine forty-one. The bell tolls once, softly, as if apologising.",
  clockRunning:
    "Nine forty-one, and ticking. Whatever the keypad wants, the clock has already said it out loud.",
  paintingLook:
    "A night landscape: a moon, a star, a bell tower. The paint is newer than the frame. Someone retouched this on purpose.",
  paintingMoved:
    "The painting swings aside on a hinge. Behind it, set into the wall: a dial safe, patient as an eye.",
  safeLocked:
    "A dial safe with six symbols. Three turns, in the right order. The room must be showing you the order somewhere.",
  safeWrong:
    "The dial clicks, considers, and refuses. Somewhere in the room, the right order is hiding in plain sight.",
  safeOpened:
    "Moon, star, bell — the safe exhales. Inside: a heavy iron key, cold as a held grudge.",
  safeEmpty: "The safe is empty except for a faint smell of machine oil.",
  shelfLook:
    "Books on horology, astronomy, and one slim volume: 'On Keeping Things'. Its spine is the only one without dust.",
  bookRead:
    "'A lock is a question the room asks twice,' the book says. 'Answer with what the room shows you, in the order it shows it.'",
  deskLook:
    "A clockmaker's desk: tweezers, a loupe, three dead watches face-down like beetles. And one locked drawer.",
  windowLook:
    "Moonlight through barred glass. The street below is empty; the ninth bell has not rung. Yet.",
  lampLook:
    "The lamp burns low and steady. Its light makes the brass in the room look almost kind.",
  doorLocked:
    "The door wears a chain with an iron padlock, and beside it a keypad blinks, waiting for four digits.",
  chainNeedsKey:
    "The padlock is iron and unimpressed. It wants a heavy key, the kind a safe would keep.",
  chainOpened:
    "The iron key turns. The chain slithers to the floor like something finally allowed to sleep.",
  keypadHint:
    "Four digits. The keypad does not care about birthdays. It cares about the time the room is keeping.",
  keypadWrong:
    "A flat buzz. Wrong digits — or the right digits for a clock that is lying.",
  keypadOpened:
    "Nine-four-one… the keypad sighs green. One lock left, and it is already open.",
  doorStillLocked:
    "The handle turns a quarter inch and stops. Every lock must agree before the door does.",
  escaped:
    "Cold street air. Behind you, very faintly, a clock begins to strike nine.",
  wrongItem:
    "That does not belong there. The room is specific about its answers.",
  itemTaken: "Taken.",
  hintTooSoon:
    "The room has not stalled yet. Look again — something here is showing you more than it seems.",
};

export const NOTE_TEXT = [
  "If you are reading this, the door has done its work.",
  "I hid the moon's teeth where the wall breathes.",
  "Wind the great clock true, and it will tell the keypad its number.",
  "For the safe, trust the painting. I painted the order where everyone looks and nobody sees.",
];

export const ITEM_DEFS = {
  brassKey: {
    name: "Brass key",
    blurb: "Small, warm, recently hidden.",
  },
  screwdriver: {
    name: "Screwdriver",
    blurb: "Cross-headed. The vent's nemesis.",
  },
  cog: {
    name: "Moon cog",
    blurb: "A gear whose teeth are little moons.",
  },
  ironKey: {
    name: "Iron key",
    blurb: "Heavy enough to argue with a padlock.",
  },
  note: {
    name: "Torn note",
    blurb: "The clockmaker's handwriting.",
  },
};

export const ENDING_GRADES = [
  { maxSeconds: 240, title: "Out before the ninth bell — flawlessly", text: "You read the room like its maker. The chain, the code, the dial: each answered in order." },
  { maxSeconds: 480, title: "Out before the ninth bell", text: "Cold street air, and behind you a clock striking nine for nobody." },
  { maxSeconds: Infinity, title: "Out, eventually, before the ninth bell", text: "The bell was patient. So, in the end, were you." },
];
