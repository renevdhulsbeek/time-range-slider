// <slider-handle> — Figma: Library / Slider handle
//   Figma property  →  attribute
//   State           →  state  ("default" | "pressed")
//
// Visual only: <range-slider> positions it and handles input.
// The halo sits behind the track and the knob in front of it. To keep that layering across
// the shadow boundary, the host must not create a stacking context (no z-index or transform on it).
// The parent can raise the knob with --slider-handle-knob-z.

const template = document.createElement('template');
template.innerHTML = `
<style>
  :host {
    display: block;
    position: relative;
    width: 48px;                                /* touch target, no token */
    height: 48px;
    border-radius: 50%;
    outline: none;
    cursor: grab;
    touch-action: none;
  }
  :host([state="pressed"]) { cursor: grabbing; }
  .halo, .knob, .dot {
    position: absolute;
    left: 50%;
    top: 50%;
    border-radius: 50%;
    pointer-events: none;
  }
  .halo {
    width: 48px; height: 48px; margin: -24px 0 0 -24px;
    background: var(--surface-base-secondary);
    z-index: var(--slider-handle-halo-z, 0);
    transform: scale(0.3);
    opacity: 0;
    transition: transform 180ms cubic-bezier(0.2, 0.9, 0.3, 1.3), opacity 140ms ease;
  }
  .knob {
    width: 20px; height: 20px; margin: -10px 0 0 -10px;
    background: var(--surface-accent-primary-default);
    z-index: var(--slider-handle-knob-z, 3);
    transition: transform 160ms cubic-bezier(0.2, 0.9, 0.3, 1.3);
  }
  .dot {
    width: 8px; height: 8px; margin: -4px 0 0 -4px;
    background: var(--surface-base-secondary);
    z-index: calc(var(--slider-handle-knob-z, 3) + 1);
    transform: scale(0);
    transition: transform 140ms ease;
  }
  :host([state="pressed"]) .halo { transform: scale(1); opacity: 1; }
  :host([state="pressed"]) .knob { transform: scale(1.1); }   /* 20 → 22 px */
  :host([state="pressed"]) .dot  { transform: scale(1); }
  :host(:focus-visible) .knob {
    box-shadow: 0 0 0 3px var(--surface-base-primary-default), 0 0 0 5px var(--border-accent-primary);
  }
  @media (prefers-reduced-motion: reduce) {
    .halo, .knob, .dot { transition: none; }
  }
</style>
<span class="halo" part="halo"></span><span class="knob" part="knob"></span><span class="dot" part="dot"></span>`;

export class SliderHandle extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' }).append(document.importNode(template.content, true));
  }
}

customElements.define('slider-handle', SliderHandle);
