// <time-range-sheet> — the bottom sheet from the Figma "Time range" screens, composed from
// <time-stamp>, <range-slider> and <results-button>.
//
// Attributes (times are 24-hour "HH:MM", event-local):
//   min, max, step, min-range       passed to <range-slider> (defaults 08:30, 18:30, 30, step)
//   start, end                      current range
//   default-start, default-end      what Reset restores (defaults: the initial start and end)
//   heading                         sheet title (default "Session time")
//   count                           number of matching sessions; set this from the page
//   open                            boolean; slides the sheet in or out
//
// Events (bubble, composed):
//   rangechange   on every step   detail { start, end }   → recalculate and set `count`
//   apply         results button  detail { start, end }   (the sheet closes itself)
//
// See docs/ for the full component spec.

import { toMinutes, toParts } from './shared/time.js';
import './time-stamp.js';
import './range-slider.js';
import './results-button.js';

const ARROW = `<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6"
  stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>`;

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    width: 100%;
    max-width: 440px;                           /* no token */
  }
  .sheet {
    box-sizing: border-box;
    background: var(--surface-base-primary-default);
    border-radius: var(--radius-xx-large) var(--radius-xx-large) 0 0;
    padding: 10px var(--space-24) var(--space-48);   /* 10px: no token */
    transform: translateY(calc(100% + 1px));
    transition: transform 200ms cubic-bezier(0, 1, 0.16, 1);
    will-change: transform;
  }
  :host([open]) .sheet { transform: none; }
  .grabber {
    width: 36px; height: 5px; border-radius: 3px;   /* no token */
    background: var(--surface-base-quaternary);
    margin: 0 auto 18px;                        /* no token */
  }
  .head {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    margin-bottom: var(--space-40);
  }
  h2 {
    grid-column: 2;
    margin: 0;
    text-align: center;
    color: var(--content-base-primary);
    font-family: var(--title-medium-family), system-ui, sans-serif;
    font-weight: var(--title-medium-weight);
    font-size: var(--title-medium-size);
    line-height: var(--title-medium-line-height);
    letter-spacing: var(--title-medium-tracking);
  }
  .reset {
    all: unset;
    grid-column: 3;
    justify-self: end;
    padding: var(--space-8) 0;
    margin: calc(-1 * var(--space-8)) 0;
    cursor: pointer;
    color: var(--content-accent-primary-default);
    font-family: var(--action-medium-family), system-ui, sans-serif;
    font-weight: var(--action-medium-weight);
    font-size: var(--action-medium-size);
    line-height: var(--action-medium-line-height);
    letter-spacing: var(--action-medium-tracking);
  }
  .reset:focus-visible { outline: 2px solid var(--border-accent-primary); outline-offset: 2px; border-radius: var(--radius-small); }
  .reset:disabled { color: var(--content-content-emphasis-secondary); opacity: 0.5; cursor: default; }
  .times {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;                                  /* no token */
    margin-bottom: 22px;                        /* no token */
  }
  .arrow { width: 18px; height: 18px; flex: none; color: var(--content-base-primary); }
  range-slider { margin: 0 18px; }              /* no token */
  .footer { display: flex; justify-content: center; margin-top: 28px; }   /* no token */
  .sr {
    position: absolute; width: 1px; height: 1px; overflow: hidden;
    clip: rect(0 0 0 0); clip-path: inset(50%); white-space: nowrap;
  }
  @media (prefers-reduced-motion: reduce) {
    /* The spec keeps the slide; production should use a short fade instead. */
  }
</style>
<section class="sheet" part="sheet" aria-labelledby="title">
  <div class="grabber" aria-hidden="true"></div>
  <div class="head">
    <h2 id="title"></h2>
    <button class="reset" type="button">Reset</button>
  </div>
  <div class="times" aria-hidden="true">
    <time-stamp class="start"></time-stamp>${ARROW}<time-stamp class="end"></time-stamp>
  </div>
  <range-slider></range-slider>
  <div class="footer"><results-button></results-button></div>
  <div class="sr" aria-live="polite"></div>
</section>`;

const FORWARD = ['min', 'max', 'step', 'min-range'];

export class TimeRangeSheet extends HTMLElement {
  static observedAttributes = [...FORWARD, 'start', 'end', 'default-start', 'default-end', 'heading', 'count'];

  #announceTimer;

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(document.importNode(template.content, true));
    const $ = s => this.shadowRoot.querySelector(s);
    this.$title = $('#title');
    this.$reset = $('.reset');
    this.$stamps = { start: $('time-stamp.start'), end: $('time-stamp.end') };
    this.$slider = $('range-slider');
    this.$button = $('results-button');
    this.$live = $('.sr');
    for (const el of Object.values(this.$stamps)) el.setAttribute('state', 'default');

    this.$slider.addEventListener('input', e => {
      e.stopPropagation();
      this.#reflectRange(e.detail);
      this.#emit('rangechange');
    });
    this.$slider.addEventListener('change', e => e.stopPropagation());
    this.$slider.addEventListener('activechange', e => {
      e.stopPropagation();
      for (const [k, el] of Object.entries(this.$stamps)) el.setAttribute('state', e.detail.handle === k ? 'active' : 'default');
    });
    this.$reset.addEventListener('click', () => {
      this.start = this.defaultStart;
      this.end = this.defaultEnd;
      this.#emit('rangechange');
    });
    this.$button.addEventListener('click', () => {
      this.#emit('apply');
      this.open = false;
    });
  }

  // ---- public API -------------------------------------------------------

  get start() { return this.$slider.start; }
  set start(v) { this.setAttribute('start', v); }
  get end() { return this.$slider.end; }
  set end(v) { this.setAttribute('end', v); }
  get value() { return this.$slider.value; }

  get defaultStart() { return this.getAttribute('default-start') ?? this._initial?.start; }
  get defaultEnd() { return this.getAttribute('default-end') ?? this._initial?.end; }

  get open() { return this.hasAttribute('open'); }
  set open(v) { this.toggleAttribute('open', Boolean(v)); }

  get count() { return this.$button.count; }
  set count(n) { this.$button.count = n; this.#announce(); }

  connectedCallback() {
    for (const a of FORWARD) this.#forward(a);
    this.#forward('start');
    this.#forward('end');
    this._initial ??= this.$slider.value;
    this.$title.textContent = this.getAttribute('heading') ?? 'Session time';
    this.#reflectRange(this.$slider.value);
  }

  attributeChangedCallback(name, _old, value) {
    if (FORWARD.includes(name) || name === 'start' || name === 'end') {
      this.#forward(name);
      if (this.isConnected) this.#reflectRange(this.$slider.value);
    } else if (name === 'heading') {
      this.$title.textContent = value ?? 'Session time';
    } else if (name === 'count') {
      this.$button.setAttribute('count', value ?? '');
      if (value === null) this.$button.removeAttribute('count');
      this.#announce();
    } else {
      this.#reflectRange(this.$slider.value);
    }
  }

  // ---- internals --------------------------------------------------------

  #forward(name) {
    const v = this.getAttribute(name);
    if (v === null) this.$slider.removeAttribute(name);
    else if (this.$slider.getAttribute(name) !== v) this.$slider.setAttribute(name, v);
  }

  /** Update time stamps, Reset and the host's own start/end attributes from the slider value. */
  #reflectRange({ start, end }) {
    for (const [k, v] of Object.entries({ start, end })) {
      const { time, period } = toParts(toMinutes(v));
      this.$stamps[k].setAttribute('time', time);
      this.$stamps[k].setAttribute('period', period);
      if (this.getAttribute(k) !== v) this.setAttribute(k, v);
    }
    const ds = this.defaultStart, de = this.defaultEnd;
    this.$reset.disabled = ds !== undefined && toMinutes(ds) === toMinutes(start) && toMinutes(de) === toMinutes(end);
  }

  #announce() {
    clearTimeout(this.#announceTimer);
    this.#announceTimer = setTimeout(() => {
      this.$live.textContent = this.$button.shadowRoot.querySelector('.label').textContent;
    }, 600);
  }

  #emit(type) {
    this.dispatchEvent(new CustomEvent(type, { detail: this.value, bubbles: true, composed: true }));
  }
}

customElements.define('time-range-sheet', TimeRangeSheet);
