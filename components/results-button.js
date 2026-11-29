// <results-button> — Figma: Library / Results button
//   Figma property  →  attribute
//   Label           →  label   (optional override; otherwise derived from count)
//   State           →  state   (reflected: "default" | "pressed" | "empty")
//
//   count   number of matching results. 0 → "No sessions" (Empty state), 1 → "1 result",
//           n → "n results". Without a count the label falls back to "Show sessions".
//
// It's a real <button>; listen for "click" on the element.

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host { display: inline-block; }
  button {
    all: unset;
    box-sizing: border-box;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    height: 48px;                               /* no token */
    min-width: 168px;                           /* no token */
    padding: 0 28px;                            /* no token */
    border-radius: var(--radius-full);
    background: var(--surface-accent-primary-default);
    color: var(--content-inverse-primary);
    font-family: var(--action-large-family), system-ui, sans-serif;
    font-weight: var(--action-large-weight);
    font-size: var(--action-large-size);
    line-height: var(--action-large-line-height);
    letter-spacing: var(--action-large-tracking);
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: transform 120ms ease, opacity 150ms ease;
  }
  button:focus-visible { outline: 3px solid var(--border-accent-primary); outline-offset: 3px; }
  :host([data-pressed]) button { transform: scale(0.97); }
  :host([data-empty]) button { opacity: 0.45; }
  @media (prefers-reduced-motion: reduce) { button { transition: none; } }
</style>
<button type="button" part="button"><span class="label"></span></button>`;

export class ResultsButton extends HTMLElement {
  static observedAttributes = ['count', 'label'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(document.importNode(template.content, true));
    this.$button = this.shadowRoot.querySelector('button');
    this.$label = this.shadowRoot.querySelector('.label');
    const press = on => () => { this.toggleAttribute('data-pressed', on); this.#render(); };
    this.$button.addEventListener('pointerdown', press(true));
    for (const t of ['pointerup', 'pointercancel', 'pointerleave']) this.$button.addEventListener(t, press(false));
  }

  get count() {
    const v = this.getAttribute('count');
    return v === null || v === '' ? null : Number(v);
  }
  set count(n) {
    if (n === null || n === undefined) this.removeAttribute('count');
    else this.setAttribute('count', String(n));
  }

  focus(options) { this.$button.focus(options); }

  connectedCallback() { this.#render(); }
  attributeChangedCallback() { this.#render(); }

  #render() {
    const n = this.count;
    const empty = n === 0;
    this.toggleAttribute('data-empty', empty);
    this.$label.textContent = this.getAttribute('label')
      ?? (n === null ? 'Show sessions' : empty ? 'No sessions' : n === 1 ? '1 result' : `${n} results`);
    const state = this.hasAttribute('data-pressed') ? 'pressed' : empty ? 'empty' : 'default';
    if (this.getAttribute('state') !== state) this.setAttribute('state', state);
  }
}

customElements.define('results-button', ResultsButton);
