// panels.js — close-ups: the keypad, the dial safe, the note, the painting.
// Each panel is built fresh when opened and reports back through callbacks.

import { NOTE_TEXT } from "./story.js";
import { drawPaintingScene, drawSymbolGlyph } from "./props.js";
import { sfx } from "./audio.js";

export const DIAL_SYMBOLS = ["moon", "star", "bell", "key", "gear", "eye"];
export const DIAL_ANSWER = ["moon", "star", "bell"];

function symbolSvg(name) {
  const paths = {
    moon: '<path d="M30 6 a18 18 0 1 0 10 26 a22 22 0 0 1 -10 -26z" fill="#f6d488"/>',
    star: '<path d="M24 4 l5.5 13.5 L44 19 l-11 9.5 3.5 14.5 L24 35 l-12.5 8 L15 28.5 4 19 l14.5 -1.5z" fill="#ffe9b0"/>',
    bell: '<path d="M24 6 a13 13 0 0 1 13 13 c0 9 3 13 5 15 H6 c2-2 5-6 5-15 a13 13 0 0 1 13-13z" fill="#e8b34b"/><circle cx="24" cy="40" r="4" fill="#e8b34b"/>',
    key: '<circle cx="16" cy="16" r="9" fill="none" stroke="#e8cf96" stroke-width="5"/><path d="M22 22 L40 40 M33 33 l8-3 M38 38 l6-2" stroke="#e8cf96" stroke-width="5" stroke-linecap="round"/>',
    gear: '<path d="M24 3 l3.5 8 8.5-3-1.5 9 9 2-6 7 6 7-9 2 1.5 9-8.5-3L24 49l-3.5-8-8.5 3L13.5 35l-9-2 6-7-6-7 9-2L12 8l8.5 3z" fill="#c9a24f" transform="scale(0.92) translate(2 2)"/><circle cx="24" cy="24" r="7" fill="#241c10"/>',
    eye: '<path d="M4 24 Q24 6 44 24 Q24 42 4 24z" fill="none" stroke="#e8cf96" stroke-width="4"/><circle cx="24" cy="24" r="7" fill="#e8cf96"/>',
  };
  return `<svg viewBox="0 0 48 48" aria-hidden="true">${paths[name] || ""}</svg>`;
}

// ---- Keypad ---------------------------------------------------------------

export function buildKeypad(body, { alreadyOpen, onAttempt }) {
  body.innerHTML = "";
  const caption = document.createElement("p");
  caption.className = "panel-caption";
  caption.textContent = alreadyOpen
    ? "The display glows green. The keypad has said its piece."
    : "Four digits. The keypad wants the time the room is keeping — the true time, once the clock tells it.";
  body.appendChild(caption);

  const display = document.createElement("div");
  display.className = "keypad-display" + (alreadyOpen ? " open" : "");
  display.textContent = alreadyOpen ? "OPEN" : "----";
  body.appendChild(display);

  let entry = "";
  const grid = document.createElement("div");
  grid.className = "keypad-grid";
  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "C", "0", "↵"];
  const render = () => {
    display.textContent = (entry + "----").slice(0, 4);
  };
  for (const key of keys) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "keypad-key" + (key === "C" || key === "↵" ? " wide" : "");
    btn.textContent = key === "↵" ? "ENTER" : key;
    btn.disabled = alreadyOpen;
    btn.addEventListener("click", () => {
      if (key === "C") {
        entry = "";
        sfx.click();
        render();
      } else if (key === "↵") {
        submit();
      } else if (entry.length < 4) {
        entry += key;
        sfx.keyBeep();
        render();
        if (entry.length === 4) setTimeout(submit, 260);
      }
    });
    grid.appendChild(btn);
  }
  body.appendChild(grid);

  function submit() {
    if (entry.length !== 4) {
      sfx.refused();
      return;
    }
    const ok = onAttempt(entry);
    if (ok) {
      display.className = "keypad-display open";
      display.textContent = "OPEN";
      grid.querySelectorAll("button").forEach((b) => (b.disabled = true));
    } else {
      display.className = "keypad-display error";
      display.textContent = "NO--";
      setTimeout(() => {
        entry = "";
        display.className = "keypad-display";
        render();
      }, 750);
    }
  }

  // physical keyboard support while the panel is open
  const onKey = (ev) => {
    if (alreadyOpen) return;
    if (/^[0-9]$/.test(ev.key) && entry.length < 4) {
      entry += ev.key;
      sfx.keyBeep();
      render();
      if (entry.length === 4) setTimeout(submit, 260);
    } else if (ev.key === "Backspace") {
      entry = entry.slice(0, -1);
      render();
    } else if (ev.key === "Enter") {
      submit();
    }
  };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
}

// ---- Dial safe --------------------------------------------------------------

export function buildDial(body, { alreadyOpen, onAttempt }) {
  body.innerHTML = "";
  const caption = document.createElement("p");
  caption.className = "panel-caption";
  caption.textContent = alreadyOpen
    ? "The safe stands open. It kept one iron key and a smell of machine oil."
    : "Six symbols, three turns. Turn the dial (click, drag, or use the arrows), then press SET for each symbol in the order the room shows you.";
  body.appendChild(caption);

  const wrap = document.createElement("div");
  wrap.className = "dial-wrap";
  body.appendChild(wrap);

  const face = document.createElement("div");
  face.className = "dial-face";
  face.setAttribute("role", "slider");
  face.setAttribute("aria-label", "Safe dial");
  const ring = document.createElement("div");
  ring.className = "dial-ring";
  DIAL_SYMBOLS.forEach((name, i) => {
    const a = (i / DIAL_SYMBOLS.length) * Math.PI * 2;
    const el = document.createElement("div");
    el.className = "dial-symbol";
    el.style.transform = `translate(${Math.sin(a) * 82}px, ${-Math.cos(a) * 82}px)`;
    el.innerHTML = symbolSvg(name);
    ring.appendChild(el);
  });
  const hub = document.createElement("div");
  hub.className = "dial-hub";
  hub.textContent = alreadyOpen ? "OPEN" : "SET ×3";
  const pointer = document.createElement("div");
  pointer.className = "dial-pointer";
  face.append(ring, hub, pointer);
  wrap.appendChild(face);

  const sequence = document.createElement("div");
  sequence.className = "dial-sequence";
  wrap.appendChild(sequence);

  let index = 0; // symbol currently at the pointer
  let chosen = [];
  const render = () => {
    ring.style.transform = `rotate(${-index * 60}deg)`;
    sequence.innerHTML = "";
    for (let i = 0; i < 3; i++) {
      const step = document.createElement("div");
      step.className = "dial-step" + (chosen[i] ? " filled" : "");
      step.innerHTML = chosen[i] ? symbolSvg(chosen[i]) : `${i + 1}`;
      sequence.appendChild(step);
    }
    hub.textContent = alreadyOpen ? "OPEN" : `SET ${chosen.length}/3`;
  };
  render();

  const turn = (dir) => {
    if (alreadyOpen) return;
    index = (index + dir + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
    sfx.dialTick();
    render();
  };

  const controls = document.createElement("div");
  controls.className = "dial-controls";
  const left = document.createElement("button");
  left.type = "button";
  left.textContent = "◀ Turn";
  left.disabled = alreadyOpen;
  left.addEventListener("click", () => turn(-1));
  const set = document.createElement("button");
  set.type = "button";
  set.textContent = "SET symbol";
  set.disabled = alreadyOpen;
  set.addEventListener("click", () => {
    if (alreadyOpen || chosen.length >= 3) return;
    chosen.push(DIAL_SYMBOLS[index]);
    sfx.click();
    render();
    if (chosen.length === 3) {
      const ok = onAttempt([...chosen]);
      if (!ok) {
        setTimeout(() => {
          chosen = [];
          render();
        }, 800);
      }
    }
  });
  const right = document.createElement("button");
  right.type = "button";
  right.textContent = "Turn ▶";
  right.disabled = alreadyOpen;
  right.addEventListener("click", () => turn(1));
  controls.append(left, set, right);
  wrap.appendChild(controls);

  // drag the dial itself
  let dragStart = null;
  face.addEventListener("pointerdown", (ev) => {
    dragStart = ev.clientX;
    face.setPointerCapture(ev.pointerId);
  });
  face.addEventListener("pointermove", (ev) => {
    if (dragStart === null) return;
    const dx = ev.clientX - dragStart;
    if (Math.abs(dx) > 34) {
      turn(dx > 0 ? 1 : -1);
      dragStart = ev.clientX;
    }
  });
  face.addEventListener("pointerup", () => (dragStart = null));
  face.addEventListener("click", (ev) => {
    const rect = face.getBoundingClientRect();
    if (Math.abs(ev.clientX - dragStart) < 4) {
      turn(ev.clientX < rect.left + rect.width / 2 ? -1 : 1);
    }
  });

  const onKey = (ev) => {
    if (ev.key === "ArrowLeft") turn(-1);
    else if (ev.key === "ArrowRight") turn(1);
    else if (ev.key === "Enter") set.click();
  };
  document.addEventListener("keydown", onKey);
  return () => document.removeEventListener("keydown", onKey);
}

// ---- Note & painting close-ups ----------------------------------------------

export function buildNote(body) {
  body.innerHTML = "";
  const paper = document.createElement("div");
  paper.className = "note-paper";
  for (const line of NOTE_TEXT) {
    const p = document.createElement("p");
    p.textContent = line;
    paper.appendChild(p);
  }
  const sign = document.createElement("p");
  sign.className = "note-sign";
  sign.textContent = "— E. Vane, clockmaker";
  paper.appendChild(sign);
  body.appendChild(paper);
  sfx.paper();
  return () => {};
}

export function buildPainting(body, { onSwing }) {
  body.innerHTML = "";
  const frame = document.createElement("div");
  frame.className = "painting-frame";
  const canvas = document.createElement("canvas");
  canvas.width = 640;
  canvas.height = 470;
  const ctx = canvas.getContext("2d");
  drawPaintingScene(ctx, 0, 0, 640, 470);
  // a whisper of craquelure
  ctx.strokeStyle = "rgba(10,10,20,0.18)";
  ctx.lineWidth = 1;
  let seed = 31;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < 26; i++) {
    ctx.beginPath();
    let px = rand() * 640;
    let py = rand() * 470;
    ctx.moveTo(px, py);
    for (let j = 0; j < 4; j++) {
      px += (rand() - 0.5) * 90;
      py += (rand() - 0.5) * 90;
      ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  frame.appendChild(canvas);
  body.appendChild(frame);
  const caption = document.createElement("p");
  caption.className = "panel-caption";
  caption.textContent =
    "A moon, a star, a bell — painted left to right, a little too deliberately. The frame's left edge is worn bright, as if hands swing it often.";
  body.appendChild(caption);
  const swing = document.createElement("button");
  swing.type = "button";
  swing.textContent = "Swing the painting aside";
  swing.addEventListener("click", () => onSwing());
  body.appendChild(swing);
  return () => {};
}

// re-exported so main.js can draw dial symbols on canvas if needed
export { drawSymbolGlyph };
