// center_value (issue #62): centring the opening percentage leaves the Down / Stop / Up buttons as wide as without it —
// the row spans the whole info column, the value alone is centred.
// Rendered in Chromium when Playwright and its browser are installed (or CHROMIUM_PATH); skipped otherwise.
import assert from "node:assert/strict";
import { test } from "node:test";
import { areas, devices, entities, states } from "../scripts/mock-states.mjs";
import { source } from "./source.mjs";

let chromium;
try {
  ({ chromium } = await import("playwright"));
} catch {}
const browser = await chromium?.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {}).catch(() => null);
test.after(() => browser?.close());

const HA_CARD = `customElements.define("ha-card", class extends HTMLElement { constructor() { super();
  this.attachShadow({ mode: "open" }).innerHTML = "<style>:host{display:block;border:1px solid #ddd;overflow:hidden}</style><slot></slot>"; } });`;

test("center_value: the buttons keep the full width of the column, the value is centred", { skip: !browser && "no Chromium" }, async () => {
  const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
  try {
    await page.setContent('<!doctype html><body style="margin:0;font-family:Arial,sans-serif"></body>');
    await page.addScriptTag({ content: HA_CARD });
    await page.addScriptTag({ content: source });
    const runs = await page.evaluate(
      async ({ states, entities, devices, areas }) => {
        const hass = { states, entities, devices, areas, language: "en", locale: { language: "en" }, themes: {}, callService() {} };
        const cards = [];
        for (const [type, config] of [
          ["cover-card", { entity: "cover.living_room_bay_window" }],
          ["cover-mini-card", { entity: "cover.living_room_bay_window" }],
        ]) {
          for (const width of [260, 420]) {
            for (const center of [false, true]) {
              const box = document.body.appendChild(document.createElement("div"));
              box.style.width = `${width}px`;
              const card = box.appendChild(document.createElement(type));
              card.setConfig({ type: `custom:${type}`, ...config, center_value: center });
              card.hass = hass;
              cards.push({ name: `${type} ${width}`, center, card });
            }
          }
        }
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        // The mini card in its detailed view (a click on its zoom button would fold the others back).
        for (const { card } of cards) card._setZoom?.(true);
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        return cards.map(({ name, center, card }) => {
          const sr = card.shadowRoot;
          const info = sr.querySelector(".info").getBoundingClientRect();
          const controls = sr.querySelector(".controls").getBoundingClientRect();
          const pos = sr.querySelector(".pos").getBoundingClientRect();
          return {
            name,
            center,
            info: [Math.round(info.left), Math.round(info.width)],
            controls: [Math.round(controls.left), Math.round(controls.width)],
            buttons: [...sr.querySelectorAll(".controls .btn")].map((b) => Math.round(b.getBoundingClientRect().width)),
            posOffset: Math.round(pos.left + pos.width / 2 - (info.left + info.width / 2)),
          };
        });
      },
      { states, entities, devices, areas },
    );
    for (const r of runs) {
      assert.deepEqual(r.controls, r.info, `${r.name} center=${r.center}: the buttons span the info column`);
      if (r.center) assert.ok(Math.abs(r.posOffset) <= 1, `${r.name}: value centred (${r.posOffset} px off)`);
    }
    for (const plain of runs.filter((r) => !r.center)) {
      const centred = runs.find((r) => r.center && r.name === plain.name);
      assert.deepEqual(centred.buttons, plain.buttons, `${plain.name}: same button widths with center_value`);
    }
  } finally {
    await page.close();
  }
});
