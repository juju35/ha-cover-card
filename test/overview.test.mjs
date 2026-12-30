// The overview in a real page: which devices and in which order, its header, its buttons, the unfolded card, no redraw
// for nothing, a single device, and the editor. Needs Chromium (`npx playwright install chromium`).
import assert from "node:assert/strict";
import { after, test } from "node:test";
import { source } from "./source.mjs";

let browser = null;
try {
  const { chromium } = await import("playwright");
  browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
} catch {}
after(() => browser?.close());

const TAG = "cover-overview-card";
const state = (id, value, name, attributes = {}, min = 60) => {
  const at = new Date(Date.now() - min * 60000).toISOString();
  return [id, { entity_id: id, state: value, attributes: { friendly_name: name, ...attributes }, last_changed: at, last_updated: at }];
};
const STATES = [
  state("cover.shutter", "open", "Bay window", { device_class: "shutter", current_position: 60, supported_features: 15 }),
  state("cover.curtain", "closed", "Curtains", { device_class: "curtain", current_position: 0, supported_features: 15 }),
  state("cover.garage", "closed", "Garage door", { device_class: "garage", supported_features: 11 }),
];
const ENTITIES = { "cover.shutter": ["living"], "cover.curtain": ["living"], "cover.garage": ["hall"] };
const home = () => ({
  states: Object.fromEntries(STATES),
  entities: Object.fromEntries(Object.entries(ENTITIES).map(([id, [area, device]]) => [id, { entity_id: id, area_id: area, device_id: device ?? id, platform: "test" }])),
  devices: {},
  areas: { living: { area_id: "living", name: "Living room" }, hall: { area_id: "hall", name: "Hall" } },
  language: "en",
  locale: { language: "en" },
  themes: { darkMode: false },
  config: { unit_system: { temperature: "°C" } },
});

const live = (name, tag, config, run) =>
  test(name, { skip: !browser && "no Chromium" }, async () => {
    const page = await browser.newPage({ viewport: { width: 1000, height: 1600 } });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setContent('<div id="root" style="width: 440px"></div>');
    await page.evaluate(() => customElements.define("ha-card", class extends HTMLElement {
      constructor() {
        super();
        this.attachShadow({ mode: "open" }).innerHTML = "<style>:host { display: block }</style><slot></slot>";
      }
    }));
    await page.addScriptTag({ content: source });
    await page.evaluate(([t, c, hass]) => {
      Object.assign(window, { calls: [], sent: [] });
      Object.assign(hass, { callService: async (...a) => void window.calls.push(a), callWS: async () => ({}), callApi: async () => [] });
      const el = document.createElement(t);
      window.el = el;
      el.addEventListener("config-changed", (ev) => window.sent.push(ev.detail.config));
      el.setConfig({ type: `custom:${t}`, ...c });
      document.querySelector("#root").append(el);
      el.hass = hass;
    }, [tag, config, home()]);
    try {
      await run(page);
      assert.deepEqual(errors, []);
    } finally {
      await page.close();
    }
  });
const ids = (page) => page.evaluate(() => window.el._items.map((x) => x.id));
const calls = (page) => page.evaluate(() => window.calls.splice(0));

live("the devices found, what is active first, an illustrated header unless told otherwise", TAG, {}, async (page) => {
  assert.deepEqual(await ids(page), ["cover.shutter", "cover.garage", "cover.curtain"]);
  assert.equal(await page.locator(".banner").count(), 1);
  assert.equal(await page.locator(".tile").count(), 3);
  assert.equal(await page.locator(".pill").first().innerText(), "1 open");
});

live("the order of the list, names of their own, hidden and unknown ones left out", TAG, { illustration: false, entities: [{ entity: "cover.curtain", name: "Mine <b>", device_class: "blind" }, "cover.nowhere", { entity: "cover.garage", hidden: true }, "cover.shutter"] }, async (page) => {
  assert.deepEqual(await ids(page), ["cover.curtain", "cover.shutter"]);
  assert.equal(await page.locator(".banner").count(), 0);
  assert.equal(await page.locator(".txt b").first().innerText(), "Mine <b>");
});

live("its buttons act without unfolding anything", TAG, { illustration: false }, async (page) => {
  const button = (id, act) => page.locator(`.tile[data-id="${id}"] [data-act="${act}"]`);
  await button("cover.shutter", "close").click();
  assert.deepEqual(await calls(page), [["cover", "close_cover", { entity_id: "cover.shutter" }]]);
  // The garage door takes two taps, and never moves with the others.
  await button("cover.garage", "open").dblclick();
  assert.deepEqual(await calls(page), []);
  // The second click of a double click is not a second tap.
  await page.waitForTimeout(450);
  await button("cover.garage", "open").click();
  assert.deepEqual(await calls(page), [["cover", "open_cover", { entity_id: "cover.garage" }]]);
  await page.locator('.plain [data-act="open"]').click();
  assert.deepEqual(await calls(page), [["cover", "open_cover", { entity_id: ["cover.shutter", "cover.curtain"] }]]);
  // The bar is sent once released.
  const bar = await page.locator('.tile[data-id="cover.shutter"] .bar').boundingBox();
  await page.mouse.move(bar.x + bar.width * 0.6, bar.y + 4);
  await page.mouse.down();
  await page.mouse.move(bar.x + bar.width * 0.25, bar.y + 4, { steps: 5 });
  assert.deepEqual(await calls(page), []);
  await page.mouse.up();
  assert.deepEqual(await calls(page), [["cover", "set_cover_position", { entity_id: "cover.shutter", position: 25 }]]);
  assert.equal(await page.locator(".ovpanel").count(), 0);
});

live("a tap unfolds the full card, kept through the updates; the cross, Escape or a click elsewhere folds it back", TAG, {}, async (page) => {
  const hit = page.locator(".tile .hit").nth(1);
  await hit.click();
  const kept = await page.evaluate(() => {
    const card = window.el.shadowRoot.querySelector(".ovpanel > *");
    window.el.hass = { ...window.el.hass };
    return card === window.el.shadowRoot.querySelector(".ovpanel > *") && card.localName;
  });
  assert.equal(kept, "cover-card");
  await page.locator(".ovclose").click();
  assert.equal(await page.locator(".ovpanel").count(), 0);
  await hit.press("Enter");
  assert.equal(await page.locator(".ovpanel").count(), 1);
  await page.keyboard.press("Escape");
  assert.equal(await page.locator(".ovpanel").count(), 0);
  await hit.click();
  await page.mouse.click(900, 1500);
  assert.equal(await page.locator(".ovpanel").count(), 0);
});

live("nothing is drawn again when nothing shown has changed", TAG, {}, async (page) => {
  const drawn = await page.evaluate(() => {
    let n = 0;
    const draw = window.el._draw;
    window.el._draw = (...a) => {
      n++;
      return draw.apply(window.el, a);
    };
    for (let i = 0; i < 5; i++) window.el.hass = { ...window.el.hass };
    return n;
  });
  assert.equal(drawn, 0);
});

live("a single device is the card itself, unfolded under its own header", TAG, { entities: ["cover.shutter"] }, async (page) => {
  assert.equal(await page.locator(".tile").count(), 0);
  assert.equal(await page.locator(".title").first().innerText(), "Bay window");
  await page.locator(".hit").click({ position: { x: 20, y: 20 } });
  assert.equal(await page.locator(".ovpanel").count(), 1);
});

live("none: says so", TAG, { area: "nowhere" }, async (page) => {
  assert.equal(await page.locator(".none").innerText(), "No cover found");
});

live("the editor: another picture, the order, hidden, then automatic again", `${TAG}-editor`, {}, async (page) => {
  const last = () => page.evaluate(() => window.sent.at(-1).entities);
  await page.locator('[data-act="pick"]').first().click();
  await page.locator('[data-value="hinged"]').first().click();
  assert.deepEqual((await last())[0], { entity: ["cover.shutter", "cover.garage", "cover.curtain"][0], device_class: "hinged" });
  await page.locator(".grip").first().press("ArrowDown");
  assert.equal((await last())[1].entity, ["cover.shutter", "cover.garage", "cover.curtain"][0]);
  await page.locator('[data-act="eye"]').first().click();
  assert.equal((await last())[0].hidden, true);
  await page.locator(".reset").click();
  assert.equal(await last(), undefined);
});

live("a tile near the end of the page unfolds under its row: the page never goes up, nor when it is folded back", TAG, {}, async (page) => {
  await page.setViewportSize({ width: 1000, height: 420 });
  await page.evaluate(() => {
    // As in Safari, nothing keeps in place what is on screen.
    document.documentElement.style.overflowAnchor = "none";
    for (const where of ["afterbegin", "beforeend"]) document.body.insertAdjacentHTML(where, '<div style="height: 900px"></div>');
  });
  const id = await page.locator(".tile").last().getAttribute("data-id");
  const tile = page.locator(`.tile[data-id="${id}"]`);
  const at = () => page.evaluate((id) => {
    const root = window.el.shadowRoot;
    const of = (n) => n?.getBoundingClientRect();
    return { y: Math.round(window.scrollY), tile: of(root.querySelector(`.tile[data-id="${id}"]`)).bottom, panel: of(root.querySelector(".ovpanel"))?.top };
  }, id);
  await page.evaluate((id) => {
    const box = window.el.shadowRoot.querySelector(`.tile[data-id="${id}"]`).getBoundingClientRect();
    window.scrollTo(0, window.scrollY + box.bottom - 300);
  }, id);
  const before = await at();
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(700);
  const open = await at();
  assert.ok(open.y >= before.y, `${before.y} -> ${open.y}`);
  assert.ok(open.panel >= open.tile && open.panel - open.tile < 40, JSON.stringify(open));
  await tile.locator(".hit").click({ position: { x: 90, y: 6 } });
  await page.waitForTimeout(100);
  const folded = await at();
  assert.equal(folded.panel, undefined);
  assert.equal(folded.y, open.y);
  assert.ok(Math.abs(folded.tile - open.tile) < 1);
});

live("a device that changes keeps its place under the finger, then takes its own", TAG, {}, async (page) => {
  const places = await page.evaluate(() => {
    const order = () => window.el._items.map((x) => x.id).join();
    const change = (patch) => {
      const { hass } = window.el;
      window.el.hass = { ...hass, states: { ...hass.states, "cover.curtain": { ...hass.states["cover.curtain"], ...patch } } };
    };
    const before = order();
    window.el.shadowRoot.querySelector("ha-card").dispatchEvent(new Event("pointermove", { bubbles: true, composed: true }));
    change({ state: "opening" });
    const held = order();
    window.el._settled = 0;
    window.el.hass = { ...window.el.hass };
    return { before, held, after: order() };
  });
  assert.equal(places.held, places.before);
  assert.notEqual(places.after, places.before);
});

live("the editor configures the card it draws with once, not at each update", `${TAG}-editor`, {}, async (page) => {
  const times = await page.evaluate(() => {
    let n = 0;
    const probe = window.el._card;
    const set = probe.setConfig;
    probe.setConfig = (...a) => {
      n++;
      return set.apply(probe, a);
    };
    for (let i = 0; i < 5; i++) window.el.hass = { ...window.el._hass };
    return n;
  });
  assert.equal(times, 0);
});

live("Open all asks for a second tap when one of the covers does", TAG, { illustration: false, entities: [{ entity: "cover.shutter", confirm: true }, "cover.curtain"] }, async (page) => {
  const all = page.locator('.plain [data-act="open"]');
  await all.click();
  assert.deepEqual(await calls(page), []);
  await page.waitForTimeout(450);
  await all.click();
  assert.equal((await calls(page)).length, 1);
});

live("the card folds on its header, by itself when nothing is on in it", TAG, { illustration: false, fold: "auto" }, async (page) => {
  const now = () => page.evaluate(() => [window.el.hasAttribute("folded"), window.el.shadowRoot.querySelector(".ovfold")?.getAttribute("aria-expanded"), !!window.el.shadowRoot.querySelector(".tile")?.getBoundingClientRect().height]);
  // Something is on, open or running there
  assert.deepEqual(await now(), [false, "true", true]);
  // A press anywhere on the header, which nothing else takes
  await page.locator(".ovfold").click({ position: { x: 4, y: 4 } });
  assert.deepEqual(await now(), [true, "false", false]);
  await page.evaluate(() => {
    window.el.hass = { ...window.el.hass ?? window.el._hass, themes: { darkMode: true } };
  });
  assert.deepEqual(await now(), [true, "false", false], "as it was left");
  assert.equal(await page.evaluate(() => window.el._awake([{}, {}])), false);
  const set = (fold) => page.evaluate((f) => window.el.setConfig({ ...window.el._config, fold: f }), fold);
  await set(true);
  assert.deepEqual(await now(), [true, "false", false]);
  await set(false);
  assert.deepEqual(await now(), [false, "true", true]);
  await set(undefined);
  assert.deepEqual(await now(), [false, undefined, true], "nothing to fold unless asked");
});

live("a list of one keeps the header of the lists with `fold`, and its own without", TAG, { illustration: false }, async (page) => {
  const read = (fold) => page.evaluate(([tag, more]) => {
    const { hass, _items } = window.el;
    const one = document.createElement(tag);
    one.setConfig({ type: `custom:${tag}`, title: "The list", illustration: false, entities: [_items[0].id], ...more });
    document.body.append(one);
    one.hass = hass;
    const $ = (s) => one.shadowRoot.querySelector(s);
    const seen = [!!$(".lone"), !!$(".ovfold"), $(".head .title")?.textContent ?? null, one.shadowRoot.querySelectorAll(".tile.wide").length, $(".head .sub")?.textContent === one._items[0].name];
    one.remove();
    return seen;
  }, [TAG, fold == null ? {} : { fold }]);
  assert.deepEqual(await read(false), [false, true, "The list", 1, true]);
  assert.deepEqual((await read()).slice(0, 2), [true, false]);
});

live("the drawings of a device, for a page that lets them be chosen: those of the editor, whatever is set", TAG, {}, async (page) => {
  const r = await page.evaluate((entity) => {
    const el = document.querySelector("#root").firstElementChild;
    const read = (more) => el.constructor.pictures({ hass: el._hass, entry: { entity, name: "Here", ...more }, language: "en" });
    const { options, auto, list } = read();
    return { options, auto, list, same: read({ device_class: list.at(-1).value }).auto };
  }, "cover.shutter");
  assert.deepEqual(r.options, ["device_class"]);
  assert.ok(r.auto);
  assert.equal(r.same, r.auto, "the one it has by itself, whatever is set");
  assert.ok(r.list.length > 5 && r.list.every((x) => r.options.includes(x.option) && x.value && x.label && /<(svg|img)/.test(x.art)));
});
