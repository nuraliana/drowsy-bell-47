// inventory.js — what you carry, drawn as little brass-and-ink icons.

import { ITEM_DEFS } from "./story.js";

const ICONS = {
  brassKey: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="15" cy="15" r="8" fill="none" stroke="#e8b34b" stroke-width="4"/>
      <line x1="21" y1="21" x2="40" y2="40" stroke="#e8b34b" stroke-width="5" stroke-linecap="round"/>
      <line x1="33" y1="33" x2="40" y2="29" stroke="#e8b34b" stroke-width="4" stroke-linecap="round"/>
      <line x1="38" y1="38" x2="44" y2="34" stroke="#e8b34b" stroke-width="4" stroke-linecap="round"/>
    </svg>`,
  screwdriver: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <rect x="6" y="6" width="16" height="10" rx="4" transform="rotate(45 14 11)" fill="#b04a3a"/>
      <line x1="20" y1="20" x2="38" y2="38" stroke="#cfd6e4" stroke-width="5" stroke-linecap="round"/>
      <path d="M38 38 l6 6 M41 35 l3 9 M35 41 l9 3" stroke="#cfd6e4" stroke-width="3" stroke-linecap="round"/>
    </svg>`,
  cog: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <g fill="#c9a24f">
        <path d="M24 4 l3 7 7-3 -1 8 8 1 -5 6 5 6 -8 1 1 8 -7-3 -3 7 -3-7 -7 3 1-8 -8-1 5-6 -5-6 8-1 -1-8 7 3 z"/>
      </g>
      <circle cx="24" cy="24" r="8" fill="#2a2138"/>
      <path d="M28 17 a8 8 0 1 0 3 12 a10 10 0 0 1 -3 -12z" fill="#f6d488"/>
    </svg>`,
  ironKey: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <circle cx="14" cy="14" r="9" fill="none" stroke="#9aa3b5" stroke-width="5"/>
      <line x1="21" y1="21" x2="41" y2="41" stroke="#9aa3b5" stroke-width="6" stroke-linecap="round"/>
      <line x1="34" y1="34" x2="42" y2="31" stroke="#9aa3b5" stroke-width="5" stroke-linecap="round"/>
      <line x1="39" y1="39" x2="45" y2="36" stroke="#9aa3b5" stroke-width="5" stroke-linecap="round"/>
    </svg>`,
  note: `
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path d="M12 6 h18 l8 8 v28 h-26 z" fill="#efe3c2"/>
      <path d="M30 6 v8 h8" fill="#d9c491"/>
      <path d="M17 20 h16 M17 26 h16 M17 32 h10" stroke="#7a5f30" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,
};

export function itemIcon(id) {
  return ICONS[id] || "";
}

export class Inventory {
  constructor(slotsEl, noteEl, onSelect) {
    this.slotsEl = slotsEl;
    this.noteEl = noteEl;
    this.onSelect = onSelect;
    this.items = []; // [{id, used}]
    this.selected = null;
    this.render();
  }

  has(id) {
    return this.items.some((item) => item.id === id);
  }

  add(id) {
    if (!this.has(id)) this.items.push({ id, used: false });
    this.render();
  }

  markUsed(id) {
    const item = this.items.find((entry) => entry.id === id);
    if (item) item.used = true;
    if (this.selected === id) this.selected = null;
    this.render();
  }

  select(id) {
    this.selected = this.selected === id ? null : id;
    this.render();
    if (this.onSelect) this.onSelect(this.selected);
  }

  clearSelection() {
    this.selected = null;
    this.render();
  }

  render() {
    this.slotsEl.innerHTML = "";
    const capacity = 5;
    for (let i = 0; i < capacity; i++) {
      const item = this.items[i];
      const slot = document.createElement("button");
      slot.type = "button";
      if (!item) {
        slot.className = "slot empty";
        slot.disabled = true;
        slot.innerHTML = `<span class="slot-name">—</span>`;
      } else {
        const def = ITEM_DEFS[item.id];
        slot.className =
          "slot" +
          (this.selected === item.id ? " selected" : "") +
          (item.used ? " used" : "");
        slot.title = `${def.name} — ${def.blurb}`;
        slot.innerHTML = `${itemIcon(item.id)}<span class="slot-name">${def.name}</span>`;
        slot.addEventListener("click", () => this.select(item.id));
      }
      this.slotsEl.appendChild(slot);
    }
    if (this.selected) {
      const def = ITEM_DEFS[this.selected];
      this.noteEl.textContent = `Using: ${def.name} — click where it belongs.`;
    } else if (this.items.length === 0) {
      this.noteEl.textContent = "Empty pockets. The room provides.";
    } else {
      this.noteEl.textContent = "";
    }
  }
}
