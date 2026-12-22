// audio.js — every sound is synthesised live; the game ships no audio files.

let ctx = null;
let master = null;
let enabled = true;
let tickTimer = null;

export function setSoundEnabled(on) {
  enabled = on;
  if (master) master.gain.value = on ? 0.9 : 0;
}

export function soundEnabled() {
  return enabled;
}

function ensureContext() {
  if (ctx) {
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = enabled ? 0.9 : 0;
  master.connect(ctx.destination);
  return ctx;
}

function tone({ freq, end, type = "sine", dur = 0.18, gain = 0.16, delay = 0 }) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(20, end), t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(g).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.08, gain = 0.12, delay = 0, lowpass = 2400 }) {
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const frames = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, frames, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / frames);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = lowpass;
  const g = ac.createGain();
  g.gain.value = gain;
  src.connect(filter).connect(g).connect(master);
  src.start(t0);
}

export const sfx = {
  click() {
    tone({ freq: 1400, end: 900, type: "triangle", dur: 0.05, gain: 0.05 });
  },
  pickup() {
    tone({ freq: 660, dur: 0.1, gain: 0.1 });
    tone({ freq: 990, dur: 0.14, gain: 0.1, delay: 0.07 });
  },
  unlock() {
    noiseBurst({ dur: 0.05, gain: 0.1, lowpass: 3200 });
    tone({ freq: 320, end: 180, type: "square", dur: 0.12, gain: 0.05, delay: 0.03 });
    tone({ freq: 880, dur: 0.2, gain: 0.08, delay: 0.12 });
  },
  refused() {
    tone({ freq: 160, end: 120, type: "sawtooth", dur: 0.22, gain: 0.07 });
  },
  keyBeep() {
    tone({ freq: 1180, dur: 0.07, gain: 0.07, type: "square" });
  },
  dialTick() {
    noiseBurst({ dur: 0.03, gain: 0.09, lowpass: 4200 });
    tone({ freq: 2100, dur: 0.03, gain: 0.03 });
  },
  chainFall() {
    for (let i = 0; i < 7; i++) {
      noiseBurst({ dur: 0.06, gain: 0.1, delay: i * 0.055, lowpass: 5200 });
      tone({ freq: 2400 - i * 180, dur: 0.08, gain: 0.04, delay: i * 0.055 });
    }
  },
  bell() {
    // A struck bell: inharmonic partials over a slow decay.
    const partials = [
      [392, 0.22], [587, 0.13], [784, 0.1], [1046, 0.06], [1568, 0.03],
    ];
    for (const [freq, gain] of partials) {
      tone({ freq, dur: 2.6, gain, type: "sine" });
    }
    noiseBurst({ dur: 0.04, gain: 0.05, lowpass: 6000 });
  },
  doorCreak() {
    tone({ freq: 90, end: 55, type: "sawtooth", dur: 1.1, gain: 0.05 });
    tone({ freq: 180, end: 240, type: "triangle", dur: 0.9, gain: 0.03, delay: 0.15 });
    noiseBurst({ dur: 0.7, gain: 0.03, lowpass: 500 });
  },
  paper() {
    noiseBurst({ dur: 0.16, gain: 0.05, lowpass: 3600 });
  },
  screw() {
    for (let i = 0; i < 4; i++) {
      tone({ freq: 900 + i * 140, dur: 0.05, gain: 0.045, delay: i * 0.09, type: "triangle" });
    }
  },
};

// The workshop's heartbeat: a soft tick-tock once the clock runs true.
export function startClockTicks() {
  if (tickTimer) return;
  let high = true;
  tickTimer = setInterval(() => {
    tone({ freq: high ? 1900 : 1500, dur: 0.03, gain: 0.025 });
    high = !high;
  }, 1000);
}

export function stopClockTicks() {
  if (tickTimer) clearInterval(tickTimer);
  tickTimer = null;
}
