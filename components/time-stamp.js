// <time-stamp> — Figma: Library / Time stamp
//   Figma property  →  attribute
//   Time            →  time     ("8:30")
//   Period          →  period   ("AM" | "PM")
//   State           →  state    ("default" | "active")

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: inline-flex;
    align-items: baseline;
    justify-content: center;
    gap: 5px;                                   /* no token */
    box-sizing: border-box;
    min-width: 122px;                           /* no token */
    padding: 9px 14px;                          /* no token */
    border-radius: 14px;                        /* no token */
    background: var(--surface-base-secondary);
    font-variant-numeric: tabular-nums;
  }
  .time {
    font-family: var(--title-large-family), system-ui, sans-serif;
    font-weight: var(--title-large-weight);
    font-size: var(--title-large-size);
    line-height: var(--title-large-line-height);
    letter-spacing: var(--title-large-tracking);
  }
  .period {
    font-family: var(--body-medium-family), system-ui, sans-serif;
    font-weight: var(--body-medium-weight);
    font-size: var(--body-medium-size);
    line-height: var(--body-medium-line-height);
    letter-spacing: var(--body-medium-tracking);
  }
  .time, .period {
    color: var(--content-base-primary);
    transition: color 160ms ease;
  }
  :host([state="active"]) .time,
  :host([state="active"]) .period {
    color: var(--content-accent-primary-default);
  }
  @media (prefers-reduced-motion: reduce) {
    .time, .period { transition: none; }
  }
</style>
<span class="time" part="time"></span><span class="period" part="period"></span>`;

export class TimeStamp extends HTMLElement {
  static observedAttributes = ['time', 'period'];

  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(document.importNode(template.content, true));
    this.$time = this.shadowRoot.querySelector('.time');
    this.$period = this.shadowRoot.querySelector('.period');
  }

  connectedCallback() { this.#render(); }
  attributeChangedCallback() { this.#render(); }

  #render() {
    this.$time.textContent = this.getAttribute('time') ?? '';
    this.$period.textContent = this.getAttribute('period') ?? '';
  }
}

customElements.define('time-stamp', TimeStamp);
