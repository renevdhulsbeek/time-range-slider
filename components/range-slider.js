// <range-slider> — Figma: Library / Range slider
//   Figma property  →  attribute
//   Pressed         →  pressed     ("none" | "start" | "end", reflected while a handle is held)
//   Show scale      →  show-scale  (default true; set show-scale="false" to hide)
//   Min label       →  min-label   (default: min formatted, e.g. "8:30 AM")
//   Max label       →  max-label   (default: max formatted, e.g. "6:30 PM")
//
// Value attributes (24-hour "HH:MM", event-local time):
//   min, max        track bounds              (default 08:30, 18:30)
//   step            minutes per step          (default 30)
//   min-range       smallest allowed range    (default = step)
//   start, end      current value             (default min, min + 5 h)
//   start-label, end-label   accessible names (default "Start time", "End time")
//
// Events (bubble, composed):
//   input         on every step while dragging or per key press   detail { start, end }
//   change        when a drag ends or after a key press            detail { start, end }
//   activechange  a handle is pressed or keyboard-focused         detail { handle: "start" | "end" | null }
//
// Figma positions the handles with the start-offset / range-width variables. Code calculates
// them from the value, so there is no equivalent here.

import { toMinutes, toHHMM, toLabel } from './shared/time.js';
import './slider-handle.js';

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    position: relative;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
  .track {
    position: relative;
    height: 60px;                               /* no token */
    touch-action: none;
  }
  .rail, .fill {
    position: absolute;
    top: 50%;
    height: 8px;
    margin-top: -4px;
    border-radius: var(--radius-small);
    z-index: 1;
    pointer-events: none;
  }
  .rail { left: 0; right: 0; background: var(--surface-base-tertiary); }
  .fill { background: var(--surface-accent-primary-default); }
  slider-handle {
    position: absolute;
    top: 50%;
    margin: -24px 0 0 -24px;
  }
  slider-handle.top { --slider-handle-knob-z: 4; }
  .scale {
    display: flex;
    justify-content: space-between;
    margin-top: var(--space-2);
    font-family: var(--caption-medium-family), system-ui, sans-serif;
    font-weight: var(--caption-medium-weight);
    font-size: var(--caption-medium-size);
    line-height: var(--caption-medium-line-height);
    letter-spacing: var(--caption-medium-tracking);
    color: var(--content-content-emphasis-secondary);
  }
  /* Labels are centred under each end of the track, so they hang over the edges. */
  .scale span { width: 0; display: flex; justify-content: center; white-space: nowrap; }
  :host([show-scale="false"]) .scale { display: none; }
</style>
<div class="track" part="track">
  <div class="rail" part="rail"></div>
  <div class="fill" part="fill"></div>
  <slider-handle data-handle="start" role="slider" tabindex="0"></slider-handle>
  <slider-handle data-handle="end" role="slider" tabindex="0"></slider-handle>
</div>
<div class="scale" part="scale" aria-hidden="true"><span class="min"></span><span class="max"></span></div>`;

const KEY_STEPS = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -2, PageUp: 2 };

export class RangeSlider extends HTMLElement {
  static observedAttributes = ['min', 'max', 'step', 'min-range', 'start', 'end',
    'min-label', 'max-label', 'start-label', 'end-label'];

  #value = { start: NaN, end: NaN };
  #drag = null;          // { handle, pointerId, offset, startValue }
  #active = null;        // 'start' | 'end' | null

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(document.importNode(template.content, true));
    const $ = s => this.shadowRoot.querySelector(s);
    this.$track = $('.track');
    this.$fill = $('.fill');
    this.$min = $('.scale .min');
    this.$max = $('.scale .max');
    this.$handles = { start: $('[data-handle="start"]'), end: $('[data-handle="end"]') };

    for (const [handle, el] of Object.entries(this.$handles)) {
      el.addEventListener('pointerdown', e => this.#onDown(handle, e));
      el.addEventListener('pointermove', e => this.#onMove(e));
      el.addEventListener('pointerup', e => this.#onUp(e));
      el.addEventListener('pointercancel', e => this.#onUp(e));
      el.addEventListener('lostpointercapture', e => this.#onUp(e));
      el.addEventListener('contextmenu', e => e.preventDefault());
      el.addEventListener('keydown', e => this.#onKey(handle, e));
      el.addEventListener('focus', () => { if (el.matches(':focus-visible')) this.#setActive(handle); });
      el.addEventListener('blur', () => { if (!this.#drag) this.#setActive(null); });
    }
  }

  // ---- public API -------------------------------------------------------

  get min() { return this.#num('min', 510); }
  get max() { return this.#num('max', 1110); }
  get step() { return Number(this.getAttribute('step')) || 30; }
  get minRange() { return Number(this.getAttribute('min-range')) || this.step; }

  /** "HH:MM" */
  get start() { this.#ensure(); return toHHMM(this.#value.start); }
  set start(v) { this.setAttribute('start', typeof v === 'number' ? toHHMM(v) : v); }
  get end() { this.#ensure(); return toHHMM(this.#value.end); }
  set end(v) { this.setAttribute('end', typeof v === 'number' ? toHHMM(v) : v); }
  /** { start: "HH:MM", end: "HH:MM" } */
  get value() { return { start: this.start, end: this.end }; }

  connectedCallback() {
    if (!this.hasAttribute('pressed')) this.setAttribute('pressed', 'none');
    this.#sync();
  }

  attributeChangedCallback() {
    if (this.isConnected) this.#sync();
  }

  // ---- internals --------------------------------------------------------

  #ensure() { if (Number.isNaN(this.#value.start)) this.#sync(); }

  #num(name, fallback) {
    const m = toMinutes(this.getAttribute(name));
    return Number.isFinite(m) ? m : fallback;
  }

  #snap(m) {
    return this.min + Math.round((m - this.min) / this.step) * this.step;
  }

  /** Read attributes, snap and clamp, then render. */
  #sync() {
    const { min, max, minRange } = this;
    let s = this.#snap(this.#num('start', min));
    let e = this.#snap(this.#num('end', Math.min(max, min + 300)));
    s = Math.max(min, Math.min(s, max - minRange));
    e = Math.min(max, Math.max(e, s + minRange));
    this.#value = { start: s, end: e };
    this.#render();
  }

  /** Move one handle to minute m. Returns true if the value changed. */
  #set(handle, m) {
    const { min, max, minRange } = this;
    const { start, end } = this.#value;
    m = this.#snap(m);
    m = handle === 'start' ? Math.max(min, Math.min(m, end - minRange))
                           : Math.min(max, Math.max(m, start + minRange));
    if (m === this.#value[handle]) return false;
    this.#value = { ...this.#value, [handle]: m };
    // Reflect without re-reading (attributeChangedCallback → #sync is idempotent).
    this.setAttribute(handle, toHHMM(m));
    if (navigator.vibrate) { try { navigator.vibrate(6); } catch { /* not allowed */ } }
    this.#emit('input');
    return true;
  }

  #render() {
    const { min, max, minRange } = this;
    const { start, end } = this.#value;
    const pct = m => ((m - min) / (max - min)) * 100;

    this.$handles.start.style.left = `${pct(start)}%`;
    this.$handles.end.style.left = `${pct(end)}%`;
    this.$fill.style.left = `${pct(start)}%`;
    this.$fill.style.width = `${pct(end) - pct(start)}%`;

    this.$min.textContent = this.getAttribute('min-label') ?? toLabel(min);
    this.$max.textContent = this.getAttribute('max-label') ?? toLabel(max);

    const aria = (el, label, lo, hi, now) => {
      el.setAttribute('aria-label', label);
      el.setAttribute('aria-valuemin', lo);
      el.setAttribute('aria-valuemax', hi);
      el.setAttribute('aria-valuenow', now);
      el.setAttribute('aria-valuetext', toLabel(now));
    };
    aria(this.$handles.start, this.getAttribute('start-label') ?? 'Start time', min, end - minRange, start);
    aria(this.$handles.end, this.getAttribute('end-label') ?? 'End time', start + minRange, max, end);
  }

  #emit(type, detail = this.value) {
    this.dispatchEvent(new CustomEvent(type, { detail, bubbles: true, composed: true }));
  }

  #setActive(handle) {
    if (handle === this.#active) return;
    this.#active = handle;
    this.#emit('activechange', { handle });
  }

  #onDown(handle, e) {
    if (this.#drag) return;               // a second finger is ignored while dragging
    e.preventDefault();
    const el = this.$handles[handle];
    el.setPointerCapture(e.pointerId);
    const rect = this.$track.getBoundingClientRect();
    const { min, max } = this;
    const centre = rect.left + rect.width * ((this.#value[handle] - min) / (max - min));
    this.#drag = { handle, pointerId: e.pointerId, offset: e.clientX - centre, startValue: this.start + this.end };
    el.setAttribute('state', 'pressed');
    // The handle touched last sits on top.
    this.$handles.start.classList.toggle('top', handle === 'start');
    this.$handles.end.classList.toggle('top', handle === 'end');
    this.setAttribute('pressed', handle);
    this.#setActive(handle);
  }

  #onMove(e) {
    if (!this.#drag || e.pointerId !== this.#drag.pointerId) return;
    const rect = this.$track.getBoundingClientRect();
    const ratio = (e.clientX - this.#drag.offset - rect.left) / rect.width;
    this.#set(this.#drag.handle, this.min + ratio * (this.max - this.min));
  }

  #onUp(e) {
    if (!this.#drag || e.pointerId !== this.#drag.pointerId) return;
    const { handle, startValue } = this.#drag;
    this.#drag = null;
    this.$handles[handle].removeAttribute('state');
    this.setAttribute('pressed', 'none');
    this.#setActive(null);
    if (startValue !== this.start + this.end) this.#emit('change');
  }

  #onKey(handle, e) {
    const { min, max, step, minRange } = this;
    const { start, end } = this.#value;
    let target;
    if (e.key in KEY_STEPS) target = this.#value[handle] + KEY_STEPS[e.key] * step;
    else if (e.key === 'Home') target = handle === 'start' ? min : start + minRange;
    else if (e.key === 'End') target = handle === 'start' ? end - minRange : max;
    else return;
    e.preventDefault();
    if (this.#set(handle, target)) this.#emit('change');
  }
}

customElements.define('range-slider', RangeSlider);
