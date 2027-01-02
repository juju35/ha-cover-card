import assert from "node:assert/strict";
import { test } from "node:test";
import { click, load, makeHass, newCard, plain } from "./load.mjs";

const cc = load();
// The card's markup, without its style sheets (whose selectors name the same attributes).
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/g, "");
const BAY = "cover.living_room_bay_window";
const BLIND = "cover.office_blind";
const GARAGE = "cover.garage_door";
const AWNING = "cover.terrace_awning";
const GATE = "cover.driveway_gate";

test("position and tilt follow Home Assistant's convention, whole numbers from 0 to 100", () => {
  assert.equal(cc.positionOf({ state: "open", attributes: { current_position: 42.6 } }), 43);
  assert.equal(cc.positionOf({ state: "open", attributes: { current_position: 140 } }), 100);
  assert.equal(cc.positionOf({ state: "closed", attributes: {} }), 0);
  assert.equal(cc.positionOf({ state: "open", attributes: {} }), 100);
  assert.equal(cc.positionOf({ state: "opening", attributes: {} }), null);
  assert.equal(cc.positionOf({ state: "open", attributes: { current_position: null } }), 100);
  assert.equal(cc.tiltOf({ state: "open", attributes: {} }), null);
  assert.equal(cc.tiltOf({ state: "open", attributes: { current_tilt_position: "45" } }), 45);
});

test("slats drawn as open as the cover's tilt description says (Home Assistant 2026.12)", () => {
  const at = (attributes, tilt) => cc.tiltOpenness({ state: "open", attributes }, tilt);
  // No description: open at 100, closed at 0, as before
  assert.equal(at({}, 0), 0);
  assert.equal(at({}, 60), 60);
  assert.equal(at({}, null), null);
  // Open at 50, closed at both ends (BleBox 180° slats)
  const both = { open_tilt_position: 50, closed_tilt_positions: [0, 100] };
  assert.equal(at(both, 50), 100);
  assert.equal(at(both, 0), 0);
  assert.equal(at(both, 100), 0);
  assert.equal(at(both, 75), 50);
  // Open at 0, closed at 100
  assert.equal(at({ open_tilt_position: 0, closed_tilt_positions: [100] }, 25), 75);
  // Slat angles win: -90° at 0, 90° at 100 → flat at both ends, open (0°) at 50
  const angles = { tilt_start_angle: -90, tilt_end_angle: 90, open_tilt_position: 100, closed_tilt_positions: [0] };
  assert.equal(at(angles, 50), 100);
  assert.equal(at(angles, 100), 0);
  assert.equal(at(angles, 25), 50);
});

test("percentages are whole and written the way of the language", () => {
  assert.equal(cc.fmtPct(42.4, "en"), "42%");
  assert.equal(cc.fmtPct(42.6, "fr").replace(/\s/g, " "), "43 %");
  assert.equal(cc.fmtPct(null, "en"), "—");
});

test("features: supported_features, else what the attributes tell", () => {
  assert.equal(cc.featuresOf({ attributes: { supported_features: 11 } }), 11);
  const old = cc.featuresOf({ attributes: { current_position: 10 } });
  assert.ok(old & cc.F.SET_POSITION && old & cc.F.OPEN && !(old & cc.F.OPEN_TILT));
});

test("device class picks the scene, a cover without one is a shutter, an override wins", () => {
  assert.equal(cc.classOf({ attributes: { device_class: "garage" } }), "garage");
  assert.equal(cc.classOf({ attributes: {} }), "shutter");
  assert.equal(cc.classOf({ attributes: { device_class: "garage" } }, "gate"), "gate");
  // A blind without tilt (a zip screen) is drawn as a roller shade; with tilt, or features unknown, a venetian blind.
  assert.equal(cc.classOf({ attributes: { device_class: "blind", supported_features: 15 } }), "shade");
  assert.equal(cc.classOf({ attributes: { device_class: "blind", supported_features: 255 } }), "blind");
  assert.equal(cc.classOf({ attributes: { device_class: "blind", supported_features: 15 | 128 } }), "blind");
  assert.equal(cc.classOf({ attributes: { device_class: "blind" } }), "blind");
  assert.equal(cc.classOf({ attributes: { device_class: "blind", supported_features: 15 } }, "blind"), "blind");
  for (const c of cc.PICTURES) {
    assert.ok(cc.SCENES[c], c);
    assert.equal(cc.ICONS[c].length, 2, c);
    assert.match(cc.coverSvg(c, { slider: true, target: 30 }), /^<svg class="scene [a-z_]+" viewBox="0 0 100 120"[\s\S]*class="target"[\s\S]*<\/svg>$/);
  }
});

test("open is green for a shutter but a warning for a garage door, gate, door or window", () => {
  assert.equal(cc.stateClass({ state: "open" }, "shutter"), "ok");
  for (const c of ["garage", "gate", "door", "window"]) assert.equal(cc.stateClass({ state: "open" }, c), "warn");
  assert.equal(cc.stateClass({ state: "closing" }, "shutter"), "active");
  assert.equal(cc.stateClass({ state: "closed" }, "shutter"), "idle");
  assert.equal(cc.stateClass({ state: "unavailable" }, "shutter"), "crit");
  assert.equal(cc.stateClass(undefined, "shutter"), "crit");
});

test("covers come from entity, entities (ids or objects) and area, without duplicates", () => {
  const hass = makeHass();
  const { items } = cc.itemsOf(hass, { entity: BAY, entities: [BAY, { entity: BLIND, name: "Blind" }], area: "Living room" });
  assert.deepEqual(
    plain(items.map((i) => i.entity)),
    [BAY, BLIND, "cover.living_room_patio_door", "cover.living_room_side_window"],
  );
  assert.equal(items[1].name, "Blind");
  // The area by its id or its name, case aside; its covers by name.
  assert.deepEqual(
    cc.itemsOf(hass, { area: "living_room" }).items.map((i) => i.entity),
    cc.itemsOf(hass, { area: "LIVING ROOM" }).items.map((i) => i.entity),
  );
});

test("area covers: kept per registry, the states read again, a moved device followed", () => {
  const hass = makeHass();
  const ids = () => plain(cc.itemsOf(hass, { area: "living_room" }).items.map((i) => i.entity));
  const all = ids();
  assert.ok(all.length > 1);
  // A cover gone from the states (same registry): no longer listed.
  const gone = all[0];
  const { [gone]: _gone, ...rest } = hass.states;
  assert.ok(!plain(cc.itemsOf({ ...hass, states: rest }, { area: "living_room" }).items.map((i) => i.entity)).includes(gone));
  // A device moved to another area (new device registry): its covers leave the area.
  const dev = hass.entities[all[1]]?.device_id;
  if (dev && !hass.entities[all[1]].area_id) {
    const devices = { ...hass.devices, [dev]: { ...hass.devices[dev], area_id: "elsewhere" } };
    assert.ok(!plain(cc.itemsOf({ ...hass, devices }, { area: "living_room" }).items.map((i) => i.entity)).includes(all[1]));
  }
  assert.deepEqual(ids(), all);
});

test("favorites: numbers or objects, invalid ones dropped", () => {
  assert.deepEqual(JSON.parse(JSON.stringify(cc.favoritesOf([25, "50", { name: "Shade", position: 30, tilt: 120 }, { name: "x" }, "a", null]))), [
    { name: "", position: 25, tilt: null },
    { name: "", position: 50, tilt: null },
    { name: "Shade", position: 30, tilt: 100 },
  ]);
});

test("one cover: header, position, state, picture slider and buttons", () => {
  const card = newCard(cc.CoverCard, { entity: BAY, illustration: false });
  const h = html(card);
  assert.match(h, /<div class="name">Bay window<\/div>/);
  assert.match(h, /<div class="sub">Roller shutter · Living room<\/div>/);
  assert.match(h, /class="chip ok[^"]*"[^>]*><span class="dot"><\/span><span class="t">Open<\/span>/);
  // The classic header has the state pill right after the title, like the banner.
  assert.match(h, /<div class="trow">\s*<div class="name">Bay window<\/div>\s*<span class="chip ok[^>]*>[\s\S]*?<\/span><\/span>\s*<\/div>\s*<div class="sub">/);
  // The header badge carries the project accent, not the state; only the status chip above keeps the state class.
  assert.match(h, /<div class="badge clickable/);
  assert.doesNotMatch(h, /class="badge (ok|idle|active|warn|crit)/);
  assert.match(h, />60%</);
  assert.match(h, /role="slider" tabindex="0" aria-orientation="vertical"[^>]*aria-valuenow="60"/);
  assert.match(h, /style="--p:60;--t:50"/);
  for (const a of ["open", "stop", "close"]) assert.match(h, new RegExp(`data-action="${a}" data-entity="${BAY}"`));
  // No tilt for a shutter without tilt features.
  assert.doesNotMatch(h, /tilt-row/);
});

test("illustrated header: title on the wall, state-colored icon, the covers' own pictures, night by sun or theme", () => {
  const h = html(newCard(cc.CoverCard, { entity: BAY }));
  assert.match(h, /<div class="banner at-facade">/);
  assert.match(h, /<div class="name">Bay window<\/div>/);
  assert.match(h, /<div class="trow">\s*<div class="name">[^<]+<\/div>\s*<span class="chip ok[^>]*><span class="dot"><\/span><span class="t">Open<\/span><\/span>\s*<\/div>\s*<div class="bsub">Roller shutter · Living room<\/div>/);
  // The icon takes the state color (open shutter: ok), unlike the classic header.
  assert.match(h, /<div class="badge ok clickable/);
  assert.match(h, /<div class="bv ok" data-for="cover.living_room_bay_window" style="--p:60;--t:50;--wider:1\.5"><svg class="scene shutter" viewBox="0 0 100 120" preserveAspectRatio="none"/);
  assert.doesNotMatch(h, /class="header"/);
  const moving = html(newCard(cc.CoverCard, { entity: GARAGE }, makeHass({ [GARAGE]: "opening" })));
  assert.match(moving, /class="badge active clickable/);
  assert.match(moving, /class="bv active moving opening"[^>]*><svg class="scene garage"/);
  // The place of the first cover: a facade for a shutter, a drive under the sky for a garage door, a room for a blind.
  assert.match(moving, /class="banner at-drive open-air"/);
  assert.match(html(newCard(cc.CoverCard, { entity: BLIND })), /class="banner at-room"/);
  // At most three covers drawn.
  assert.equal((html(newCard(cc.CoverCard, { entities: [BAY, BLIND, GARAGE, AWNING, GATE] })).match(/class="bv /g) || []).length, 3);
  // Night: forced, else the dark theme alone.
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, illustration_theme: "night" })), /class="banner at-facade night"/);
  assert.match(html(newCard(cc.CoverCard, { entity: BAY }, makeHass({ "sun.sun": "below_horizon" }))), /class="banner at-facade"/, "light theme after sunset: day");
  const dark = makeHass();
  dark.themes = { darkMode: true };
  assert.match(html(newCard(cc.CoverCard, { entity: BAY }, dark)), /class="banner at-facade night"/);
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, illustration_theme: "day" }, dark)), /class="banner at-facade"/);
  const darkSunUp = makeHass({ "sun.sun": "above_horizon" });
  darkSunUp.themes = { darkMode: true };
  assert.match(html(newCard(cc.CoverCard, { entity: BAY }, darkSunUp)), /class="banner at-facade night"/, "dark theme while the sun is up: night");
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, illustration_theme: "day" }, darkSunUp)), /class="banner at-facade"/);
  assert.match(html(newCard(cc.CoverCard, { entity: BAY }, makeHass({ "sun.sun": "above_horizon" }))), /class="banner at-facade"/, "light theme while the sun is up: day");
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, illustration_theme: "night" }, makeHass({ "sun.sun": "above_horizon" }))), /class="banner at-facade night"/);
  // The mini card has the same banner; illustration: false keeps the classic header.
  assert.match(html(newCard(cc.CoverMiniCard, { area: "living_room" })), /<div class="banner at-facade zoomable">[\s\S]*class="zoom"/);
  assert.match(html(newCard(cc.CoverMiniCard, { area: "living_room", illustration: false })), /<div class="header">/);
});

test("buttons call the cover services; open is disabled when fully open, close when fully closed", () => {
  const hass = makeHass({ [BAY]: { current_position: 100 } });
  const card = newCard(cc.CoverCard, { entity: BAY }, hass);
  assert.match(html(card), /data-action="open"[^>]*disabled/);
  assert.doesNotMatch(html(card), /data-action="close"[^>]*disabled/);
  click(card, { action: "close", entity: BAY });
  click(card, { action: "stop", entity: BAY });
  assert.deepEqual(plain(hass.calls), [
    ["cover", "close_cover", { entity_id: BAY }],
    ["cover", "stop_cover", { entity_id: BAY }],
  ]);
});

test("the button of the way the cover moves is lit, and stays usable", () => {
  const card = newCard(cc.CoverCard, { entity: BAY }, makeHass({ [BAY]: "closing" }));
  assert.match(html(card), /class="btn close on" data-action="close"(?![^>]*disabled)/);
  assert.match(html(card), /class="visual active moving closing"/);
  assert.match(html(card), /<span class="t">Closing<\/span>/);
});

test("unsupported features get no button, no slider and no tilt", () => {
  const card = newCard(cc.CoverCard, { entity: "cover.front_door" });
  const h = html(card);
  assert.doesNotMatch(h, /data-action="stop"/);
  assert.doesNotMatch(h, /role="slider"/);
  // Without a position, the state is the header pill's: written big only when the pill keeps just its dot.
  assert.match(h, /class="pos word idle pill-echo clickable"[^>]*>Closed</);
});

test("one cover: the body does not repeat the pill; a cover partly open says so, the state comes back on a narrow card", () => {
  const card = newCard(cc.CoverCard, { entity: BAY });
  const h = html(card);
  assert.match(h, /class="chip ok[^"]*"[^>]*><span class="dot"><\/span><span class="t">Open<\/span>/);
  assert.match(h, /<div class="line state ok"><span class="dot"><\/span><span>Partly open<\/span><\/div>/);
  // Fully closed: the line would say what the pill says.
  const shut = html(newCard(cc.CoverCard, { entity: "cover.living_room_patio_door" }));
  assert.match(shut, /<div class="line state [a-z]+ pill-echo"><span class="dot"><\/span><span>Closed<\/span><\/div>/);
  // Among several covers, each keeps its own state line.
  const many = html(newCard(cc.CoverCard, { entities: [BAY, "cover.living_room_patio_door"], columns: 2 }));
  assert.doesNotMatch(many, /pill-echo/);
  assert.doesNotMatch(many, /Partly open/);
  const css = card.shadowRoot.innerHTML;
  assert.match(css, /\.pill-echo \{ display: none; \}/);
  assert.match(css, /@container cc-card \(max-width: 200px\) \{ \.line\.pill-echo \{ display: flex; \} \.pos\.pill-echo \{ display: block; \} \}/);
  assert.match(css, /@container cc-card \(max-width: 200px\) \{ \.trow \.chip \{ padding: 5px; \} \.trow \.chip \.t \{ display: none; \} \}/);
});

test("tilt: slider and buttons when supported, set_cover_tilt_position on commit", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { entity: BLIND }, hass);
  const h = html(card);
  assert.match(h, /data-slider="tilt" data-entity="cover.office_blind"/);
  assert.match(h, /aria-orientation="horizontal"[^>]*aria-valuenow="45"/);
  for (const a of ["tilt_open", "tilt_stop", "tilt_close"]) assert.match(h, new RegExp(`data-action="${a}"`));
  card._commit(BLIND, "tilt", 70);
  card._commit(BLIND, "pos", 30);
  click(card, { action: "tilt_open", entity: BLIND });
  assert.deepEqual(plain(hass.calls), [
    ["cover", "set_cover_tilt_position", { entity_id: BLIND, tilt_position: 70 }],
    ["cover", "set_cover_position", { entity_id: BLIND, position: 30 }],
    ["cover", "open_cover_tilt", { entity_id: BLIND }],
  ]);
  const off = newCard(cc.CoverCard, { entity: BLIND, show_tilt: false });
  assert.doesNotMatch(html(off), /tilt-row/);
});

test("a position sent shows its target on the rail while the cover gets there", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { entity: BAY }, hass);
  card._commit(BAY, "pos", 20);
  card._hold = null;
  card.hass = makeHass({ [BAY]: { state: "closing", current_position: 55 } });
  assert.match(html(card), /class="target" x="92" y="87\.65"/);
  // Reached: the mark goes.
  card.hass = makeHass({ [BAY]: { state: "open", current_position: 20 } });
  assert.doesNotMatch(html(card), /class="target"/);
});

test("the keyboard moves a slider and sends the value once the keys rest", async () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { entity: BAY }, hass);
  const el = { dataset: { slider: "pos", entity: BAY }, getAttribute: (a) => (a === "aria-valuenow" ? "60" : null) };
  let prevented = 0;
  const key = (k) => card._onSliderKey({ key: k, preventDefault: () => prevented++ }, el);
  key("ArrowUp");
  key("ArrowUp");
  key("PageDown");
  assert.equal(card._kbd.value, 45);
  key("Tab");
  assert.equal(prevented, 3);
  await new Promise((r) => setTimeout(r, 800));
  assert.deepEqual(plain(hass.calls), [["cover", "set_cover_position", { entity_id: BAY, position: 45 }]]);
  key("End");
  assert.equal(card._kbd.value, 100);
  clearTimeout(card._kbd.timer);
});

test("favorites: the reached one is lit, a click sets position and tilt", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { entity: BLIND, favorites: [{ name: "Reading", position: 15, tilt: 45 }, 60] }, hass);
  const h = html(card);
  assert.match(h, /class="btn on" data-action="fav" data-entity="cover.office_blind" data-index="0"[^>]*><svg[\s\S]*?<span>Reading<\/span>/);
  assert.match(h, /class="btn" data-action="fav"[^>]*data-index="1"[^>]*aria-label="Move to 60%"/);
  click(card, { action: "fav", entity: BLIND, index: "0" });
  assert.deepEqual(plain(hass.calls), [
    ["cover", "set_cover_position", { entity_id: BLIND, position: 15 }],
    ["cover", "set_cover_tilt_position", { entity_id: BLIND, tilt_position: 45 }],
  ]);
  // Hidden with show_favorites: false, and none for a cover that cannot be set to a position.
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: BLIND, favorites: [50], show_favorites: false })), /data-action="fav"/);
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: GARAGE, favorites: [50] })), /data-action="fav"/);
});

test("confirm: opening asks first, Cancel does nothing, OK sends; stop never asks", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { entity: GARAGE, confirm: true }, hass);
  click(card, { action: "open", entity: GARAGE });
  assert.match(html(card), /<ha-card class="dialog-open">[\s\S]*Open Garage door\?[\s\S]*data-action="confirm_ok"/);
  click(card, { action: "confirm_cancel" });
  assert.deepEqual(plain(hass.calls), []);
  card._confirmClosedAt = 0;
  click(card, { action: "open", entity: GARAGE });
  click(card, { action: "confirm_ok" });
  card._confirmClosedAt = 0;
  click(card, { action: "stop", entity: GARAGE });
  assert.deepEqual(plain(hass.calls), [
    ["cover", "open_cover", { entity_id: GARAGE }],
    ["cover", "stop_cover", { entity_id: GARAGE }],
  ]);
});

test("several covers: group buttons, foldable rows, folded back by a click elsewhere", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { area: "living_room" }, hass);
  let h = html(card);
  assert.match(h, /<div class="name">Living room<\/div>/);
  assert.match(h, /3 covers · average 53%/);
  assert.match(h, /<span class="t">2 open<\/span>/);
  assert.equal((h.match(/aria-expanded="false"/g) || []).length, 3);
  assert.doesNotMatch(h, /class="hero"/);
  click(card, { action: "toggle", entity: BAY });
  h = html(card);
  assert.match(h, /data-entity="cover.living_room_bay_window" aria-expanded="true"/);
  assert.equal((h.match(/class="hero"/g) || []).length, 1);
  // The row carries the buttons: the unfolded detail does not repeat them.
  assert.equal((h.match(/data-action="open" data-entity="cover.living_room_bay_window"/g) || []).length, 1);
  card.connectedCallback();
  card._outside.tap({ composedPath: () => [] });
  assert.doesNotMatch(html(card), /aria-expanded="true"/);
  // Group actions go to the covers that support them.
  click(card, { action: "close_all" });
  assert.deepEqual(plain(hass.calls), [["cover", "close_cover", { entity_id: ["cover.living_room_bay_window", "cover.living_room_patio_door", "cover.living_room_side_window"] }]]);
  card.disconnectedCallback();
});

test("expanded unfolds every cover; show_group_controls and show_controls hide buttons", () => {
  assert.equal((html(newCard(cc.CoverCard, { area: "living_room", expanded: true })).match(/class="hero"/g) || []).length, 3);
  assert.doesNotMatch(html(newCard(cc.CoverCard, { area: "living_room", show_group_controls: false })), /data-action="open_all"/);
  const bare = html(newCard(cc.CoverCard, { area: "living_room", show_controls: false }));
  assert.doesNotMatch(bare, /data-action="(open|close|stop|open_all)"/);
});

test("columns: 2 or 3 show every cover as an unfolded tile with its own buttons, 1 or anything else foldable rows", () => {
  assert.equal(cc.columnsOf({ columns: 2 }), 2);
  assert.equal(cc.columnsOf({ columns: "3" }), 3);
  for (const columns of [undefined, 1, 4, 0, "x"]) assert.equal(cc.columnsOf({ columns }), 1, String(columns));
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { area: "living_room", columns: 2 }, hass);
  const h = html(card);
  assert.match(h, /<div class="items grid" style="--cc-columns:2">/);
  assert.equal((h.match(/class="tile"/g) || []).length, 3);
  assert.equal((h.match(/class="hero"/g) || []).length, 3);
  assert.doesNotMatch(h, /aria-expanded=/);
  // Each tile has its open / stop / close buttons with their labels (not the small round ones of a row).
  assert.match(h, /<button class="btn open[^"]*" data-action="open" data-entity="cover.living_room_patio_door"[^>]*>[\s\S]*?<span>Open<\/span><\/button>/);
  assert.doesNotMatch(h, /class="btn round small (open|close)/);
  // The group buttons stay above the tiles; a tile's name opens the more-info dialog.
  assert.match(h, /data-action="open_all"[\s\S]*class="items grid"/);
  click(card, { entity: BAY });
  assert.equal(card.events.at(-1).type, "hass-more-info");
  click(card, { action: "close", entity: BAY });
  assert.deepEqual(plain(hass.calls), [["cover", "close_cover", { entity_id: BAY }]]);
  assert.match(html(newCard(cc.CoverCard, { area: "living_room", columns: 3 })), /--cc-columns:3/);
  // One cover: the full card as before, whatever columns says.
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: BAY, columns: 2 })), /class="tile"/);
  assert.match(html(newCard(cc.CoverCard, { area: "living_room", columns: 1 })), /aria-expanded="false"/);
  // The card asks for more height in a grid of tiles than with folded rows.
  assert.ok(newCard(cc.CoverCard, { area: "living_room", columns: 2 }).getCardSize() > newCard(cc.CoverCard, { area: "living_room" }).getCardSize());
});

test("editor: columns is a choice of 1, 2 or 3, left out of the YAML at 1", () => {
  const toggles = cc.CoverCardEditor.toggles;
  assert.equal(cc.toForm({ entity: BAY }, toggles).columns, "1");
  assert.equal(cc.toForm({ entity: BAY, columns: 3 }, toggles).columns, "3");
  assert.deepEqual(plain(cc.fromForm({ entities: [BAY, BLIND], columns: "2" }, {}, toggles)), { entities: [BAY, BLIND], columns: 2 });
  assert.deepEqual(plain(cc.fromForm({ entities: [BAY, BLIND], columns: "1" }, {}, toggles)), { entities: [BAY, BLIND] });
  const ed = new cc.CoverCardEditor();
  const form = { appendChild() {}, addEventListener() {} };
  cc.document.createElement = () => form;
  ed.appendChild = () => {};
  ed.setConfig({ entity: BAY, language: "fr" });
  ed.hass = makeHass();
  assert.ok(form.schema.some((s) => s.name === "columns"));
  assert.equal(form.computeLabel({ name: "columns" }), "Colonnes");
  assert.match(form.computeHelper({ name: "columns" }), /vignettes/);
});

test("card favorites of several covers move all of them that can take a position", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { entities: [BAY, GARAGE, "cover.living_room_patio_door"], favorites: [50] }, hass);
  click(card, { action: "fav_all", index: "0" });
  assert.deepEqual(plain(hass.calls), [["cover", "set_cover_position", { entity_id: [BAY, "cover.living_room_patio_door"], position: 50 }]]);
});

test("mini card: a picture per cover, group buttons, detail button switching to the full card", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverMiniCard, { area: "living_room" }, hass);
  let h = html(card);
  assert.equal((h.match(/class="thumb /g) || []).length, 3);
  assert.match(h, /data-action="open_all"[^>]*><svg[\s\S]*?<span>Open all<\/span>/);
  assert.match(h, /class="zoom" data-action="zoom"/);
  // The thumbnails are no sliders: a click opens more-info.
  assert.doesNotMatch(h, /role="slider"/);
  click(card, { entity: BAY });
  assert.equal(card.events.at(-1).type, "hass-more-info");
  click(card, { action: "zoom" });
  h = html(card);
  assert.match(h, /class="items"/);
  assert.equal(card.getGridOptions().columns, 12);
  card.connectedCallback();
  card._unzoom.tap({ composedPath: () => [] });
  assert.equal(card._zoomed, false);
  card.disconnectedCallback();
  assert.doesNotMatch(html(newCard(cc.CoverMiniCard, { area: "living_room", zoom: false })), /data-action="zoom"/);
  assert.deepEqual(plain(card.getGridOptions()), { columns: 6, min_columns: 6, rows: "auto" });
});

test("a mini card of one cover: its position and state, its own round buttons, no thumbnail", () => {
  const h = html(newCard(cc.CoverMiniCard, { entity: BAY }));
  assert.match(h, /<div class="single">/);
  assert.match(h, /class="sval">60\s?%</);
  assert.match(h, /class="btn round small open" data-action="open"[^>]*aria-label="Open"/);
  assert.doesNotMatch(h, /Open all|class="thumb /);
  // A swing gate with a pedestrian opening keeps its pedestrian button.
  assert.match(html(newCard(cc.CoverMiniCard, { entity: "cover.swing_gate" })), /data-action="pedestrian"/);
});

test("schedule times: a time alone is its next occurrence, a date and time is kept as it is", () => {
  const now = new Date(2026, 5, 15, 15, 20).getTime();
  const at = (v) => cc.whenOf(v, now)?.getTime();
  assert.equal(at("18:05"), new Date(2026, 5, 15, 18, 5).getTime());
  assert.equal(at("18:05:30"), new Date(2026, 5, 15, 18, 5, 30).getTime());
  assert.equal(at("7h42"), new Date(2026, 5, 16, 7, 42).getTime(), "already past today: tomorrow");
  assert.equal(at("2026-06-15 07:42:00"), new Date(2026, 5, 15, 7, 42).getTime(), "an input_datetime with a date");
  assert.equal(at("2026-06-16T06:42:00Z"), Date.UTC(2026, 5, 16, 6, 42));
  for (const v of ["unknown", "unavailable", "", "2026-06-16", "25:00", "12:61", undefined]) assert.equal(cc.whenOf(v, now), null, String(v));
  assert.equal(cc.dayDiff(now, new Date(2026, 5, 16, 0, 10)), 1);
  assert.equal(cc.dayDiff(now, new Date(2026, 5, 15, 23, 59)), 0);
});

test("schedule options: a cover's own, else the card's for its only cover", () => {
  assert.equal(cc.scheduleOf({ entity: BAY }, null), null);
  assert.deepEqual(plain(cc.scheduleOf({}, { close_time: "sensor.c", close_condition: "input_boolean.x" })), {
    open_time: null,
    close_time: "sensor.c",
    open_condition: null,
    close_condition: "input_boolean.x",
  });
  assert.equal(cc.scheduleOf({ open_time: "sensor.o" }, { close_time: "sensor.c" }).close_time, null, "the cover's own wins whole");
});

test("schedule: the next automatic action in the accent with its countdown, a past one dimmed, a skipped one struck", () => {
  const pad = (n) => String(n).padStart(2, "0");
  const hm = (d) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
  // In 2 h 45 min to the second (the countdown rounds up to the minute).
  const soon = new Date(Date.now() + (2 * 60 + 45) * 60000);
  const hms = (d) => `${hm(d)}:${pad(d.getSeconds())}`;
  const iso = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${hm(d)}:00`;
  const earlier = new Date(Date.now() - 60 * 60000);
  const sameDay = earlier.getDate() === new Date().getDate();
  const hass = makeHass({ "sensor.open_at": iso(earlier), "sensor.close_at": hms(soon), "input_boolean.auto_open": "on" });
  const card = newCard(cc.CoverCard, { entity: BAY, open_time: "sensor.open_at", close_time: "sensor.close_at", open_condition: "input_boolean.auto_open" }, hass);
  const h = html(card);
  assert.match(h, /<div class="sched" role="group" aria-label="Automatic schedule">/);
  assert.match(h, /class="slot next">[\s\S]*?Closes <span class="in">· in 2 h 45 min<\/span>/);
  if (sameDay) assert.match(h, /class="slot done">[\s\S]*?Opened</);
  // The opening turned off by its condition: struck through, never the next one.
  const off = html(newCard(cc.CoverCard, { entity: BAY, open_time: "06:00", close_time: hm(soon), open_condition: "input_boolean.auto_open" }, makeHass({ "input_boolean.auto_open": "off" })));
  assert.match(off, /class="slot skip">[\s\S]*?Opens <span class="in">· skipped<\/span>/);
  assert.match(off, /class="slot next">/);
  // Hidden with show_schedule: false, and nothing for a time that cannot be read.
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: BAY, close_time: "18:00", show_schedule: false })), /class="sched/);
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: BAY, close_time: "sensor.nothing" })), /class="sched/);
  // The mini card shows it small; a card of several covers once, above them.
  assert.match(html(newCard(cc.CoverMiniCard, { entity: BAY, close_time: "18:00" })), /class="sched small"/);
  const group = html(newCard(cc.CoverCard, { area: "living_room", close_time: "18:00" }));
  assert.equal(group.match(/class="sched"/g).length, 1);
  // The French words and duration.
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, close_time: hms(soon), language: "fr" })), /Fermeture <span class="in">· dans 2 h 45<\/span>/);
});

test("configuration errors are shown in the card", () => {
  assert.match(html(newCard(cc.CoverCard, {})), /Choose at least one cover/);
  assert.match(html(newCard(cc.CoverCard, { area: "nowhere" })), /Area not found: nowhere/);
  const hass = makeHass();
  hass.areas = { ...hass.areas, empty: { area_id: "empty", name: "Empty room" } };
  assert.match(html(newCard(cc.CoverCard, { area: "empty" }, hass)), /No cover in the area Empty room\./);
  assert.throws(() => new cc.CoverCard().setConfig(null));
  assert.throws(() => new cc.CoverCard().setConfig({ entities: "cover.x" }));
});

test("stub configs: the first cover, the area with most covers", () => {
  const hass = makeHass();
  assert.deepEqual({ ...cc.CoverCard.getStubConfig(hass) }, { entity: BAY });
  assert.deepEqual({ ...cc.CoverMiniCard.getStubConfig(hass) }, { area: "living_room" });
  assert.deepEqual({ ...cc.CoverCard.getStubConfig({ states: {} }) }, {});
});

test("the card is only redrawn when one of its covers changes", () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { entity: BAY }, hass);
  let renders = 0;
  const orig = card._render.bind(card);
  card._render = () => {
    renders++;
    return orig();
  };
  card.hass = { ...hass, states: { ...hass.states, "light.other": { state: "on" } } };
  assert.equal(renders, 0);
  card.hass = makeHass({ [BAY]: { current_position: 10 } });
  assert.equal(renders, 1);
});

test("the language option and Home Assistant's language translate the card", () => {
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, language: "fr" })), /Volet roulant · Living room/);
  assert.match(html(newCard(cc.CoverCard, { entity: BAY }, makeHass({}, "de"))), /<span class="t">Offen<\/span>/);
  assert.match(html(newCard(cc.CoverCard, { entity: BAY }, makeHass({}, "pt-BR"))), /Estore de rolo/);
});

test("every language has every text, with the same placeholders", () => {
  const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  const en = cc.STRINGS.en;
  const langs = Object.keys(cc.STRINGS);
  assert.deepEqual(langs.sort(), ["bg", "cs", "da", "de", "el", "en", "es", "fr", "hu", "it", "lv", "nl", "pl", "pt", "ro", "ru", "sk", "sl", "sr", "sr-Latn", "sv", "uk"]);
  for (const l of langs) {
    assert.deepEqual(Object.keys(cc.STRINGS[l]).sort(), Object.keys(en).sort(), l);
    for (const k of Object.keys(en)) assert.equal(ph(cc.STRINGS[l][k]), ph(en[k]), `${l}.${k}`);
  }
});

test("editor: form data and config, minimal YAML", () => {
  const toggles = cc.CoverCardEditor.toggles;
  const form = cc.toForm({ entities: [BAY, { entity: BLIND, name: "B" }], favorites: [25, { name: "x", position: 10 }] }, toggles);
  assert.deepEqual([...form.entities], [BAY, BLIND]);
  assert.deepEqual([...form.favorites], ["25"]);
  assert.equal(form.device_class, "auto");
  assert.equal(form.show_controls, true);
  const prev = { entities: [BAY, { entity: BLIND, name: "B" }], favorites: [25, { name: "x", position: 10 }] };
  const config = cc.fromForm({ ...form, favorites: ["75", "25", "abc"], show_tilt: false, title: "" }, prev, toggles);
  assert.deepEqual(JSON.parse(JSON.stringify(config)), {
    entities: [BAY, { entity: BLIND, name: "B" }],
    favorites: [25, 75, { name: "x", position: 10 }],
    show_tilt: false,
  });
  assert.deepEqual(JSON.parse(JSON.stringify(cc.fromForm({ entities: [BAY], device_class: "garage" }, {}, toggles))), { entity: BAY, device_class: "garage" });
});

test("editor: labels and helpers in the card's language", () => {
  const ed = new cc.CoverCardEditor();
  const form = { appendChild() {}, addEventListener() {} };
  cc.document.createElement = () => form;
  ed.appendChild = () => {};
  ed.setConfig({ entity: BAY, language: "fr" });
  ed.hass = makeHass();
  assert.equal(form.computeLabel({ name: "show_tilt" }), "Afficher l'inclinaison");
  assert.equal(form.computeHelper({ name: "title" }), undefined);
  assert.match(form.computeHelper({ name: "area" }), /pièce/);
  assert.deepEqual([...form.data.entities], [BAY]);
  assert.ok(form.schema.some((s) => s.name === "device_class"));
});

test("editor: show_state and center_value, left out of the YAML at their defaults", () => {
  const toggles = cc.CoverCardEditor.toggles;
  const names = toggles.map(([name]) => name);
  assert.ok(names.includes("show_state") && names.includes("center_value"));
  assert.deepEqual(plain(cc.fromForm({ entities: [BAY], show_state: true, center_value: false }, {}, toggles)), { entity: BAY });
  assert.deepEqual(plain(cc.fromForm({ entities: [BAY], show_state: false, center_value: true }, {}, toggles)), { entity: BAY, show_state: false, center_value: true });
});

test("mini editor: every option of the full card used by the detailed view, plus zoom", () => {
  const full = cc.CoverCardEditor.toggles.map(([name]) => name);
  const mini = cc.CoverMiniCardEditor.toggles.map(([name]) => name);
  for (const name of full) assert.ok(mini.includes(name), name);
  assert.ok(mini.includes("zoom"));
  const ed = new cc.CoverMiniCardEditor();
  const form = { appendChild() {}, addEventListener() {} };
  cc.document.createElement = () => form;
  ed.appendChild = () => {};
  ed.setConfig({ area: "living_room", language: "fr" });
  ed.hass = makeHass();
  const names = form.schema.flatMap((s) => (s.schema ? s.schema.map((x) => x.name) : [s.name]));
  for (const name of [...full, "columns", "confirm", "favorites"]) assert.ok(names.includes(name), name);
  assert.equal(form.data.show_group_controls, true);
  assert.equal(form.computeLabel({ name: "show_group_controls" }), "Afficher les boutons pour tous les ouvrants");
});

test("the position slider runs the way the scene opens: up, down for an awning, across for curtains and a gate", () => {
  const hass = makeHass({ "cover.driveway_gate": { current_position: 40, supported_features: 15 } });
  const tag = (entity) => html(newCard(cc.CoverCard, { entity }, hass)).match(/<div [^>]*data-slider="pos"[^>]*>/)[0];
  assert.match(tag(BAY), /aria-orientation="vertical"[\s\S]*data-axis="up"/);
  assert.match(tag("cover.terrace_awning"), /aria-orientation="vertical"[\s\S]*data-axis="down"/);
  assert.match(tag("cover.bedroom_curtains"), /aria-orientation="horizontal"[\s\S]*data-axis="across"/);
  assert.match(tag("cover.driveway_gate"), /aria-orientation="horizontal"[\s\S]*data-axis="across"/);
  // The pointer maps the run of the rail (viewBox 100 × 120 drawn at 100 × 120 px here).
  const card = newCard(cc.CoverCard, { entity: BAY }, hass);
  const at = (axis, clientX, clientY) =>
    card._valueAt({ dataset: { slider: "pos", axis }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 100, height: 120 }) }, { clientX, clientY });
  assert.equal(at("up", 0, 18), 100);
  assert.equal(at("up", 0, 106), 0);
  assert.equal(at("down", 0, 20), 0);
  assert.equal(at("down", 0, 74), 100);
  assert.equal(at("across", 14, 0), 0);
  assert.equal(at("across", 86, 0), 100);
  assert.equal(at("across", 50, 0), 50);
});

test("a garage door, a gate or a door asks before moving unless confirm: false; other covers only with confirm: true", () => {
  const hass = makeHass({ "cover.driveway_gate": { current_position: 40, supported_features: 15 } });
  const garage = newCard(cc.CoverCard, { entity: GARAGE }, hass);
  click(garage, { action: "open", entity: GARAGE });
  assert.match(html(garage), /Open Garage door\?/);
  assert.deepEqual(plain(hass.calls), []);
  // Dragging the gate asks too; OK sends the position and marks it on the rail.
  const gate = newCard(cc.CoverCard, { entity: "cover.driveway_gate" }, hass);
  gate._commit("cover.driveway_gate", "pos", 90);
  assert.match(html(gate), /Move Driveway gate to 90%\?/);
  click(gate, { action: "confirm_ok" });
  assert.deepEqual(plain(hass.calls), [["cover", "set_cover_position", { entity_id: "cover.driveway_gate", position: 90 }]]);
  assert.match(html(gate), /class="target"/);
  // confirm: false never asks; a shutter does not ask by default.
  const free = newCard(cc.CoverCard, { entity: GARAGE, confirm: false }, hass);
  click(free, { action: "open", entity: GARAGE });
  const shutter = newCard(cc.CoverCard, { entity: BAY }, hass);
  click(shutter, { action: "close", entity: BAY });
  assert.deepEqual(plain(hass.calls.slice(1)), [
    ["cover", "open_cover", { entity_id: GARAGE }],
    ["cover", "close_cover", { entity_id: BAY }],
  ]);
  // A group holding a garage door asks before opening all of them.
  const group = newCard(cc.CoverCard, { entities: [BAY, GARAGE] }, hass);
  click(group, { action: "open_all" });
  assert.match(html(group), /Open all 2 covers\?/);
});

test("a dropped slider that sends nothing redraws the picture where the cover is", () => {
  const card = newCard(cc.CoverCard, { entity: BAY, confirm: true });
  // Gradient ids change with every drawing.
  const drawn = () => card._html.replace(/cc\d+/g, "cc");
  const before = drawn();
  card._commit(BAY, "pos", 10);
  click(card, { action: "confirm_cancel" });
  assert.equal(drawn(), before);
  assert.deepEqual(plain(card.hass.calls), []);
  card._html = "stale";
  card._commit(BAY, "tilt", 10);
  assert.equal(drawn(), before);
});

test("a cover that assumes its state keeps Open and Close usable", () => {
  const h = html(newCard(cc.CoverCard, { entity: BAY }, makeHass({ [BAY]: { current_position: 100, assumed_state: true } })));
  assert.doesNotMatch(h, /data-action="open"[^>]*disabled/);
});

test("editor: the confirm option is a choice of auto, always and never", () => {
  const toggles = cc.CoverCardEditor.toggles;
  assert.equal(cc.toForm({ entity: BAY }, toggles).confirm, "auto");
  assert.equal(cc.toForm({ entity: BAY, confirm: true }, toggles).confirm, "always");
  assert.equal(cc.toForm({ entity: BAY, confirm: false }, toggles).confirm, "never");
  const yaml = (confirm) => plain(cc.fromForm({ entities: [BAY], confirm }, {}, toggles));
  assert.deepEqual(yaml("auto"), { entity: BAY });
  assert.deepEqual(yaml("always"), { entity: BAY, confirm: true });
  assert.deepEqual(yaml("never"), { entity: BAY, confirm: false });
});

test("folding: a tap elsewhere (pointer), not a press inside released outside; leaving the page folds back", () => {
  const card = newCard(cc.CoverCard, { area: "living_room" });
  card.connectedCallback();
  click(card, { action: "toggle", entity: BAY });
  // Pressed in the card (a slider dragged out of it): nothing folds.
  card._outside.tap({ composedPath: () => [card] });
  assert.match(html(card), /aria-expanded="true"/);
  // A tap on a spot that sends no click (iOS): the pointer alone folds it.
  card._outside.tap({ composedPath: () => [] });
  assert.doesNotMatch(html(card), /aria-expanded="true"/);
  // Left with a cover unfolded and back: folded.
  click(card, { action: "toggle", entity: BAY });
  card.disconnectedCallback();
  card.connectedCallback();
  assert.doesNotMatch(html(card), /aria-expanded="true"/);
  card.disconnectedCallback();
  // The mini card comes back compact.
  const mini = newCard(cc.CoverMiniCard, { area: "living_room" });
  mini.connectedCallback();
  click(mini, { action: "zoom" });
  assert.equal(mini._zoomed, true);
  mini.disconnectedCallback();
  mini.connectedCallback();
  assert.equal(mini._zoomed, false);
  assert.match(html(mini), /data-action="zoom"/);
  mini.disconnectedCallback();
});

test("no rewrite under a press: the click renders at once, a release without a click draws what was held", async () => {
  const hass = makeHass();
  const card = newCard(cc.CoverCard, { area: "living_room" }, hass);
  card.connectedCallback();
  const moved = (pos) => ({ ...hass, states: { ...hass.states, [BAY]: { ...hass.states[BAY], attributes: { ...hass.states[BAY].attributes, current_position: pos } } } });
  const before = html(card);
  card.shadowRoot.listeners.pointerdown({ target: {}, composedPath: () => [] });
  card.hass = moved(12);
  assert.equal(html(card), before, "no rewrite under the pointer");
  click(card, { action: "toggle", entity: BAY });
  assert.notEqual(html(card), before, "the click renders at once");
  assert.match(html(card), /aria-expanded="true"/);
  // Pressed and released elsewhere (no click): the held update is drawn after the release.
  const held = html(card);
  card.shadowRoot.listeners.pointerdown({ target: {}, composedPath: () => [] });
  card.hass = moved(88);
  assert.equal(html(card), held);
  card._onPressEnd();
  await new Promise((r) => setTimeout(r, 0));
  assert.notEqual(html(card), held);
  card.disconnectedCallback();
});

test("the awning picture and badge open with the unrolled fabric (closed is the retracted cassette)", () => {
  const open = html(newCard(cc.CoverCard, { entity: AWNING }, makeHass({ [AWNING]: { state: "open", current_position: 100 } })));
  assert.match(open, /style="--p:100;/);
  assert.ok(open.includes(cc.ICONS.awning[1]) && !open.includes(cc.ICONS.awning[0]), "open badge is the unrolled fabric");
  const closed = html(newCard(cc.CoverCard, { entity: AWNING }, makeHass({ [AWNING]: { state: "closed", current_position: 0 } })));
  assert.ok(closed.includes(cc.ICONS.awning[0]) && !closed.includes(cc.ICONS.awning[1]), "closed badge is the retracted cassette");
});

test("invert mirrors the position for a cover its integration reports the wrong way round", () => {
  // A cover reporting 100 at the retracted (physically closed) end: the picture is drawn and badged closed.
  const hass = makeHass({ [AWNING]: { state: "open", current_position: 100 } });
  const inv = html(newCard(cc.CoverCard, { entity: AWNING, invert: true }, hass));
  assert.match(inv, /style="--p:0;/);
  assert.ok(inv.includes(cc.ICONS.awning[0]) && !inv.includes(cc.ICONS.awning[1]), "inverted badge is the retracted cassette");
  assert.match(inv, />0%</);
  // The position sent back is mirrored too.
  const card = newCard(cc.CoverCard, { entity: AWNING, invert: true }, hass);
  card._commit(AWNING, "pos", 30);
  assert.deepEqual(plain(hass.calls), [["cover", "set_cover_position", { entity_id: AWNING, position: 70 }]]);
});

test("invert can be set per cover, not only for the whole card", () => {
  const hass = makeHass({ [AWNING]: { state: "open", current_position: 100 } });
  const perCover = html(newCard(cc.CoverCard, { entities: [{ entity: AWNING, invert: true }] }, hass));
  assert.match(perCover, /style="--p:0;/);
  const off = html(newCard(cc.CoverCard, { entities: [AWNING] }, hass));
  assert.match(off, /style="--p:100;/);
});

test("invert stays out of the YAML when off, kept when on", () => {
  const toggles = cc.CoverCardEditor.toggles;
  assert.equal(cc.fromForm({ entities: [BAY], invert: false }, {}, toggles).invert, undefined);
  assert.equal(cc.fromForm({ entities: [BAY], invert: true }, {}, toggles).invert, true);
  assert.equal(cc.toForm({ entity: BAY }, toggles).invert, false);
});

// Two shutters that take a speed (Overkiz: slow and fast), the third one does not.
const DOOR = "cover.living_room_patio_door";
const SIDE = "cover.living_room_side_window";
const SPEEDY = { supported_features: 15 | 256, supported_speeds: ["fast", "slow"] };
const speedyHass = () => makeHass({ [BAY]: { state: "open", current_position: 60, ...SPEEDY }, [DOOR]: { state: "open", current_position: 60, ...SPEEDY } });

test("speed goes with open, close and position, never with stop (#73)", () => {
  const hass = speedyHass();
  const card = newCard(cc.CoverCard, { entity: BAY, speed: "slow", favorites: [50] }, hass);
  for (const action of ["open", "close", "stop"]) click(card, { action, entity: BAY });
  click(card, { action: "fav", entity: BAY, index: "0" });
  card._commit(BAY, "position", 30);
  assert.deepEqual(plain(hass.calls), [
    ["cover", "open_cover", { entity_id: BAY, speed: "slow" }],
    ["cover", "close_cover", { entity_id: BAY, speed: "slow" }],
    ["cover", "stop_cover", { entity_id: BAY }],
    ["cover", "set_cover_position", { entity_id: BAY, position: 50, speed: "slow" }],
    ["cover", "set_cover_position", { entity_id: BAY, position: 30, speed: "slow" }],
  ]);
});

test("speed is left out for a cover that cannot take it", () => {
  const sent = (attrs, speed) => {
    const hass = makeHass({ [BAY]: { state: "closed", current_position: 0, ...attrs } });
    click(newCard(cc.CoverCard, { entity: BAY, speed }, hass), { action: "open", entity: BAY });
    return plain(hass.calls)[0][2];
  };
  assert.deepEqual(sent({ supported_features: 15 }, "slow"), { entity_id: BAY });
  assert.deepEqual(sent(SPEEDY, "medium"), { entity_id: BAY });
  assert.deepEqual(sent(SPEEDY, undefined), { entity_id: BAY });
  // "normal" is Home Assistant's medium: sent as such, or left out by a cover that has no such speed.
  assert.deepEqual(sent({ ...SPEEDY, supported_speeds: ["slow", "medium", "fast"] }, "normal"), { entity_id: BAY, speed: "medium" });
  assert.deepEqual(sent(SPEEDY, "normal"), { entity_id: BAY });
});

test("group buttons send one call per speed, a cover's own speed winning over the card's", () => {
  const hass = speedyHass();
  const card = newCard(cc.CoverCard, { entities: [BAY, { entity: DOOR, speed: "fast" }, SIDE], speed: "slow" }, hass);
  click(card, { action: "close_all" });
  assert.deepEqual(plain(hass.calls), [
    ["cover", "close_cover", { entity_id: [BAY], speed: "slow" }],
    ["cover", "close_cover", { entity_id: [DOOR], speed: "fast" }],
    ["cover", "close_cover", { entity_id: [SIDE] }],
  ]);
});

test("speed stays out of the YAML at the device's default", () => {
  const toggles = cc.CoverCardEditor.toggles;
  assert.equal(cc.toForm({ entity: BAY }, toggles).speed, "auto");
  assert.equal(cc.toForm({ entity: BAY, speed: "normal" }, toggles).speed, "medium");
  assert.equal(cc.fromForm({ entities: [BAY], speed: "auto" }, {}, toggles).speed, undefined);
  assert.equal(cc.fromForm({ entities: [BAY], speed: "slow" }, {}, toggles).speed, "slow");
});

test("no_feedback draws a state-less cover closed at rest instead of trusting its assumed open", () => {
  // The driveway gate reports no position and HA assumes it open: without feedback it is drawn closed.
  const on = html(newCard(cc.CoverCard, { entities: [{ entity: "cover.driveway_gate", no_feedback: true }] }));
  assert.match(on, /style="--p:0;/);
  assert.match(on, />Closed</);
  const off = html(newCard(cc.CoverCard, { entities: ["cover.driveway_gate"] }));
  assert.match(off, /style="--p:100;/);
  assert.match(off, />Open</);
});

test("no_feedback keeps its open and close buttons enabled (the assumed state is not trusted)", () => {
  const on = html(newCard(cc.CoverCard, { entity: "cover.driveway_gate", no_feedback: true }));
  // The gate is drawn closed, yet close must stay pressable since the real state is unknown.
  assert.doesNotMatch(on, /data-action="close"[^>]*disabled/);
  assert.doesNotMatch(on, /data-action="open"[^>]*disabled/);
});

test("no_feedback still animates while the cover moves", () => {
  const moving = makeHass({ "cover.driveway_gate": { state: "opening" } });
  const card = newCard(cc.CoverCard, { entity: "cover.driveway_gate", no_feedback: true }, moving);
  const out = html(card);
  // Moving state is kept (the picture animates), not forced to the closed resting picture.
  assert.match(out, /moving opening/);
});

test("travel_time estimates the position of a moving cover from the time since it started", () => {
  // The bay window reports 60 % and starts closing; a full course takes 10 s.
  const hass = makeHass({ [BAY]: { state: "closing", current_position: 60 } });
  const card = newCard(cc.CoverCard, { entity: BAY, travel_time: 10 }, hass);
  assert.match(html(card), /style="--p:60;/);
  assert.match(html(card), /moving closing timed/);
  const back = (ms) => {
    card._moves.get(BAY).t0 -= ms;
    card._update();
  };
  back(3000);
  assert.match(html(card), /style="--p:30;/);
  back(5000); // bounded at the end of the course
  assert.match(html(card), /style="--p:0;/);
  // Reversed on the way: the opening starts from where the estimate left the cover.
  card.hass = makeHass({ [BAY]: { state: "opening", current_position: 60 } });
  card._moves.get(BAY).t0 -= 2000;
  card._update();
  assert.match(html(card), /style="--p:80;/);
  // A new position reported on the way restarts the estimate from it.
  card.hass = makeHass({ [BAY]: { state: "opening", current_position: 20 } });
  assert.match(html(card), /style="--p:20;/);
  // Stopped: the real position, the course forgotten.
  card.hass = makeHass({ [BAY]: { state: "open", current_position: 55 } });
  assert.match(html(card), /style="--p:55;/);
  assert.doesNotMatch(html(card), /timed/);
  assert.equal(card._moves.has(BAY), false);
});

test("travel_time works without any reported position, per cover, and is left out when unset", () => {
  // A gate reporting no position, opening from closed: half-way after half its 20 s course.
  const hass = makeHass({ [GATE]: { state: "opening" } });
  const card = newCard(cc.CoverCard, { entities: [{ entity: GATE, travel_time: 20, no_feedback: true }] }, hass);
  card._moves.get(GATE).t0 -= 10000;
  card._update();
  assert.match(html(card), /style="--p:50;/);
  const plainMove = html(newCard(cc.CoverCard, { entity: GATE }, makeHass({ [GATE]: { state: "opening" } })));
  assert.doesNotMatch(plainMove, /timed/);
  assert.match(plainMove, /style="--p:50;/); // half-way while it moves, as before
  const toggles = cc.CoverCardEditor.toggles;
  assert.equal(cc.fromForm({ entities: [GATE], travel_time: 12 }, {}, toggles).travel_time, 12);
  assert.equal(cc.fromForm({ entities: [GATE], travel_time: "" }, {}, toggles).travel_time, undefined);
});

test("travel_time keeps the course when the card is drawn anew (popup opened again), dated by Home Assistant", () => {
  // A shutter at 40 % opening for 4 s on a 10 s course: a card drawn now shows 80 %, not 40 % again.
  const at = (ms) => new Date(Date.now() - ms).toISOString();
  const hass = makeHass({ [BAY]: { state: "opening", current_position: 40 } });
  hass.states[BAY] = { ...hass.states[BAY], last_changed: at(4000), last_updated: at(4000) };
  cc.TRAVEL_MOVES.clear();
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, travel_time: 10 }, hass)), /style="--p:80;/);
  // The popup closed, opened again a second later: a new card picks the same course up.
  cc.TRAVEL_MOVES.get(BAY).t0 -= 1000;
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, travel_time: 10 }, hass)), /style="--p:90;/);
  // The cover stopped and moved again with no card on the page: a new course, from where it now is.
  const again = makeHass({ [BAY]: { state: "opening", current_position: 40 } });
  again.states[BAY] = { ...again.states[BAY], last_changed: at(0), last_updated: at(0) };
  assert.match(html(newCard(cc.CoverCard, { entity: BAY, travel_time: 10 }, again)), /style="--p:40;/);
  cc.TRAVEL_MOVES.clear();
});

test("no_feedback can be set for the whole card and stays out of the YAML when off", () => {
  const all = html(newCard(cc.CoverCard, { entities: ["cover.driveway_gate"], no_feedback: true }));
  assert.match(all, /style="--p:0;/);
  const toggles = cc.CoverCardEditor.toggles;
  assert.equal(cc.fromForm({ entities: [GATE], no_feedback: false }, {}, toggles).no_feedback, undefined);
  assert.equal(cc.fromForm({ entities: [GATE], no_feedback: true }, {}, toggles).no_feedback, true);
  assert.equal(cc.toForm({ entity: GATE }, toggles).no_feedback, false);
});

test("a gate named as swinging is drawn as a swing gate, slid across, and asks before moving", () => {
  const g = (name) => ({ entity_id: "cover.x", attributes: { device_class: "gate", friendly_name: name } });
  assert.equal(cc.classOf(g("Swing gate")), "swing");
  assert.equal(cc.classOf(g("Portail battant")), "swing");
  assert.equal(cc.classOf(g("Flügeltor Einfahrt")), "swing");
  assert.equal(cc.classOf(g("Driveway gate")), "gate");
  assert.equal(cc.classOf(g("Driveway gate"), "swing"), "swing");
  assert.equal(cc.stateClass({ state: "open" }, "swing"), "warn");
  const card = newCard(cc.CoverCard, { entity: "cover.swing_gate" });
  assert.match(html(card), /class="scene swing"/);
  assert.match(html(card), /data-axis="across"/);
});

test("a gate's pedestrian opening: its own button found on its device, a position or an entity set, or none", () => {
  const hass = makeHass();
  assert.deepEqual(plain(cc.pedestrianOf(hass, "cover.swing_gate", "swing")), { entity: "button.swing_gate_pedestrian" });
  assert.equal(cc.pedestrianOf(hass, "cover.swing_gate", "swing", false), null);
  assert.deepEqual(plain(cc.pedestrianOf(hass, "cover.driveway_gate", "gate", 30)), { position: 30 });
  assert.deepEqual(plain(cc.pedestrianOf(hass, "cover.driveway_gate", "gate", "script.gate_walk")), { entity: "script.gate_walk" });
  assert.equal(cc.pedestrianOf(hass, "cover.driveway_gate", "gate"), null);
  assert.equal(cc.pedestrianOf(hass, "cover.garage_door", "garage"), null);

  // The button asks first, then presses the gate's pedestrian button.
  const card = newCard(cc.CoverCard, { entity: "cover.swing_gate" }, hass);
  assert.match(html(card), /data-action="pedestrian"/);
  click(card, { action: "pedestrian", entity: "cover.swing_gate" });
  assert.match(html(card), /Open Swing gate for a pedestrian\?/);
  click(card, { action: "confirm_ok" });
  assert.deepEqual(plain(hass.calls), [["button", "press", { entity_id: "button.swing_gate_pedestrian" }]]);

  // A position: the gate goes there, and the button is lit once it stands at it.
  const h2 = makeHass({ "cover.driveway_gate": { current_position: 30, supported_features: 15 } });
  const gate = newCard(cc.CoverCard, { entity: "cover.driveway_gate", pedestrian: 30, confirm: false }, h2);
  assert.match(html(gate), /class="btn pedestrian on"/);
  click(gate, { action: "pedestrian", entity: "cover.driveway_gate" });
  assert.deepEqual(plain(h2.calls), [["cover", "set_cover_position", { entity_id: "cover.driveway_gate", position: 30 }]]);
});

test("a barrier, hinged shutters and a pergola are found by their name, in any language", () => {
  const c = (dc, name) => ({ entity_id: "cover.x", attributes: { device_class: dc, friendly_name: name } });
  assert.equal(cc.classOf(c("gate", "Car park barrier")), "barrier");
  assert.equal(cc.classOf(c(undefined, "Barrière parking")), "barrier");
  assert.equal(cc.classOf(c("gate", "Schranke Einfahrt")), "barrier");
  assert.equal(cc.classOf(c("shutter", "Volets battants")), "hinged");
  assert.equal(cc.classOf(c(undefined, "Klappläden Küche")), "hinged");
  assert.equal(cc.classOf(c("shutter", "Living room shutter")), "shutter");
  assert.equal(cc.classOf(c("awning", "Terrace pergola")), "pergola");
  assert.equal(cc.classOf(c(undefined, "Pergola bioclimatique")), "pergola");
  // A gate named as swinging stays a swing gate, a garage door named after a pergola stays a garage door.
  assert.equal(cc.classOf(c("gate", "Portail battant")), "swing");
  assert.equal(cc.classOf(c("garage", "Pergola garage")), "garage");
  for (const p of ["barrier", "hinged", "pergola"]) assert.equal(cc.classOf(c("shutter", "Kitchen"), p), p);
  // A barrier is guarded like a gate.
  assert.equal(cc.stateClass({ state: "open" }, "barrier"), "warn");
});

test("a barrier's arm, hinged shutters' leaves and a pergola's louvres are drawn and dragged their own way", () => {
  const barrier = html(newCard(cc.CoverCard, { entity: "cover.car_park_barrier" }));
  assert.match(barrier, /class="scene barrier"/);
  assert.match(barrier, /class="arm"/);
  const hinged = html(newCard(cc.CoverCard, { entity: "cover.hinged_shutters" }));
  assert.match(hinged, /class="scene hinged"/);
  assert.match(hinged, /data-axis="across"/);
  assert.match(hinged, /--p:80/);
  // A pergola whose louvres only tilt: the louvres' angle drawn and shown as its value, the tilt buttons on the mini
  // card too, the LED strip lit while its light is on.
  const pergola = html(newCard(cc.CoverCard, { entity: "cover.terrace_pergola", light: "light.terrace_pergola_led" }));
  assert.match(pergola, /class="scene pergola"/);
  assert.match(pergola, /--t:55/);
  assert.match(pergola, /class="pos clickable"[^>]*>55\s?%</);
  assert.match(pergola, /class="visual [^"]*\blit\b/);
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: "cover.terrace_pergola" })), /class="visual [^"]*\blit\b/);
  const mini = html(newCard(cc.CoverMiniCard, { entity: "cover.terrace_pergola" }));
  assert.match(mini, /data-action="tilt_open"/);
  assert.match(mini, /class="sval">55\s?%</);
  // In a mini card of several covers too, its thumbnail tells the louvres' angle.
  assert.match(html(newCard(cc.CoverMiniCard, { entities: ["cover.terrace_pergola", BAY] })), /class="tval">55\s?%</);
});

test("a window awning is found by its name, in any language, and drawn coming down as it opens", () => {
  const c = (dc, name) => ({ entity_id: "cover.x", attributes: { device_class: dc, friendly_name: name } });
  for (const name of ["Kitchen window awning", "Store de fenêtre cuisine", "Store à projection", "Fenstermarkise Bad", "Markisolette", "Toldo de ventana", "Markiza okienna", "Оконная маркиза"])
    assert.equal(cc.classOf(c("awning", name)), "window_awning", name);
  assert.equal(cc.classOf(c(undefined, "Drop arm awning")), "window_awning");
  // A terrace awning stays an awning, a window awning reported as a garage door stays a garage door.
  assert.equal(cc.classOf(c("awning", "Terrace awning")), "awning");
  assert.equal(cc.classOf(c("garage", "Window awning")), "garage");
  assert.equal(cc.classOf(c("awning", "Terrace"), "window_awning"), "window_awning");
  const card = html(newCard(cc.CoverCard, { entity: "cover.kitchen_window_awning" }));
  assert.match(card, /class="scene window_awning"/);
  assert.match(card, /class="wa-fabric"/);
  assert.match(card, /data-axis="down"/);
  assert.match(card, /--p:70/);
});

test("roof window shutters, external blinds, garage door kinds and pool covers are found by their name and drawn", () => {
  const c = (dc, name) => ({ entity_id: "cover.x", attributes: { device_class: dc, friendly_name: name } });
  const cases = [
    ["garage_tilt", "garage", ["Up-and-over garage door", "Porte de garage basculante", "Schwingtor", "Kanteldeur", "Brama uchylna"]],
    ["garage_roller", "garage", ["Workshop roller door", "Porte de garage enroulable", "Rolltor", "Brama roletowa"]],
    ["roof_shutter", "shutter", ["Velux shutter", "Volet de fenêtre de toit", "Dakraamrolluik", "Roleta zewnętrzna okna dachowego", "Рольставня мансардного окна"]],
    ["external_blind", "blind", ["BSO bureau", "Brise-soleil orientable", "Raffstore Süd", "Frangisole orientabile", "Фасадные жалюзи"]],
    ["pool", undefined, ["Pool cover", "Volet de piscine", "Zwembadafdekking", "Pokrywa basen"]],
  ];
  for (const [pic, dc, names] of cases) for (const name of names) assert.equal(cc.classOf(c(dc, name)), pic, name);
  // A sectional garage door stays one, a roof window itself stays a roof window, a blind named after a pool stays a pool.
  assert.equal(cc.classOf(c("garage", "Garage door")), "garage");
  assert.equal(cc.classOf(c("window", "Velux")), "window");
  assert.equal(cc.classOf(c("garage", "Pool house garage")), "garage");
  assert.equal(cc.classOf(c("blind", "Pérgola")), "pergola");
  assert.equal(cc.classOf(c("shutter", "Obloane dormitor")), "hinged");
  // The new garage doors ask before moving; an open garage door or pool cover is a warning.
  for (const pic of ["garage_tilt", "garage_roller"]) assert.ok(cc.SECURED.has(pic), pic);
  assert.equal(cc.stateClass({ state: "open" }, "pool"), "warn");
  assert.equal(cc.stateClass({ state: "open" }, "sliding_window"), "warn");
  const drawn = (entity, extra = {}) => html(newCard(cc.CoverCard, { entity, ...extra }));
  assert.match(drawn("cover.up_and_over_door"), /class="scene garage_tilt"/);
  assert.match(drawn("cover.workshop_roller_door"), /class="scene garage_roller"[\s\S]*--p:60/);
  assert.match(drawn("cover.attic_roof_shutter"), /class="scene roof_shutter"[\s\S]*data-axis="up"/);
  assert.match(drawn("cover.office_external_blind"), /class="scene external_blind"[\s\S]*class="sun"/);
  assert.match(drawn("cover.office_external_blind"), /--p:25;--t:60/);
  const sliding = drawn(BAY, { device_class: "sliding_window" });
  assert.match(sliding, /class="scene sliding_window"/);
  assert.match(sliding, /class="slide-left"/);
  assert.match(sliding, /class="slide-right"/);
  assert.match(sliding, /data-axis="across"/);
  assert.match(drawn("cover.pool_cover"), /class="scene pool"[\s\S]*clip-path="url\(#/);
  assert.match(drawn("cover.pool_cover", { device_class: "pool_top" }), /class="scene pool_top"/);
});

test("a pergola without tilt turns its louvres with its position", () => {
  const hass = makeHass({ "cover.terrace_pergola": { current_position: 40, current_tilt_position: undefined, supported_features: 15 } });
  assert.match(html(newCard(cc.CoverCard, { entity: "cover.terrace_pergola" }, hass)), /--p:40;--t:40/);
});

test("the Open / Close icons go the way the slider and the scene go, the actions stay open / close (#64)", () => {
  const hass = makeHass({ [BAY]: { state: "open", current_position: 40, supported_features: 15 } });
  const { ICONS } = cc;
  // The path of the icon of a button (data-action) or of a schedule tile in a card's markup.
  const icon = (h, action) => h.match(new RegExp(`data-action="${action}"[^>]*>\\s*<svg[^>]*><path d="([^"]+)"`))?.[1];
  const ways = {
    up: [ICONS.open, ICONS.close, ["shutter", "roof_shutter", "blind", "external_blind", "shade", "garage", "garage_tilt", "garage_roller", "barrier", "door", "window", "damper", "pool", "pool_top"]],
    down: [ICONS.close, ICONS.open, ["awning", "window_awning"]],
    across: [ICONS.right, ICONS.left, ["gate", "pergola"]],
    split: [ICONS.split, ICONS.join, ["curtain", "swing", "hinged", "sliding_window"]],
  };
  const seen = new Set();
  for (const [way, [open, close, classes]] of Object.entries(ways)) {
    for (const cls of classes) {
      seen.add(cls);
      assert.equal(cc.moveOf(cls), way, cls);
      for (const Card of [cc.CoverCard, cc.CoverMiniCard]) {
        const h = html(newCard(Card, { entity: BAY, device_class: cls }, hass));
        assert.equal(icon(h, "open"), open, `${cls} open (${Card.name})`);
        assert.equal(icon(h, "close"), close, `${cls} close (${Card.name})`);
      }
    }
  }
  assert.deepEqual([...cc.PICTURES].filter((c) => !seen.has(c)), [], "every picture checked");
  // Opening an awning (arrow down) still calls open_cover.
  const card = newCard(cc.CoverCard, { entity: BAY, device_class: "awning", confirm: "never" }, hass);
  click(card, { action: "open", entity: BAY });
  assert.deepEqual(plain(hass.calls.at(-1).slice(0, 2)), ["cover", "open_cover"]);
  // Group buttons: the awnings' way for a group of awnings, the plain up / down for a mixed group.
  const group = (entities) => html(newCard(cc.CoverCard, { entities }, hass));
  assert.equal(icon(group(["cover.terrace_awning", "cover.kitchen_window_awning"]), "open_all"), ICONS.close);
  assert.equal(icon(group([BAY, "cover.terrace_awning"]), "open_all"), ICONS.open);
  // #67: the buttons of inverted awnings, including a homogeneous group.
  for (const Card of [cc.CoverCard, cc.CoverMiniCard]) {
    const inverted = newCard(Card, { entity: BAY, device_class: "awning", invert: true, confirm: "never" }, hass);
    assert.equal(icon(html(inverted), "open"), ICONS.open);
    assert.equal(icon(html(inverted), "close"), ICONS.close);
    click(inverted, { action: "close", entity: BAY });
    assert.deepEqual(plain(hass.calls.at(-1).slice(0, 2)), ["cover", "close_cover"]);
  }
  const awnings = ["cover.terrace_awning", "cover.kitchen_window_awning"].map((entity) => ({ entity, invert: true }));
  assert.equal(icon(group(awnings), "open_all"), ICONS.open);
  assert.equal(icon(group(awnings), "close_all"), ICONS.close);
  assert.equal(icon(group([awnings[0], "cover.kitchen_window_awning"]), "open_all"), ICONS.close);
  // The automatic schedule follows the same way.
  const sched = html(newCard(cc.CoverCard, { entity: "cover.terrace_awning", open_time: "06:00", close_time: "21:00" }, hass));
  const tiles = [...sched.matchAll(/class="slot[^"]*"><span class="pi"><svg[^>]*><path d="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(tiles, [ICONS.sch_close, ICONS.sch_open]);
  assert.equal(cc.moveIcon("sch_open", []), "sch_open");
});

test("charter: no filled button, neutral schedule tiles with a 10 px radius (#64 follow-up)", () => {
  const css = newCard(cc.CoverCard, { entity: BAY, close_time: "18:00" }).shadowRoot.innerHTML;
  const rule = (sel) => css.match(new RegExp(`(?:^|[}\\s])${sel.replace(/[.()]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] ?? "";
  assert.match(rule(".btn"), /background: transparent/);
  assert.match(rule(".btn"), /border: 1px solid/);
  for (const sel of [".btn.primary, .btn.on", ".item .btn", ".tile .btn"]) assert.doesNotMatch(rule(sel), /background/, sel);
  assert.doesNotMatch(rule(".sched .slot.next"), /background/);
  assert.match(rule(".sched .slot"), /border-radius: 10px/);
  assert.match(rule(".item"), /border-radius: 10px/);
});

test("editor: the schema and labels are set again once the language's translations load", () => {
  const ed = new cc.CoverCardEditor();
  const form = { appendChild() {}, addEventListener() {} };
  cc.document.createElement = () => form;
  ed.appendChild = () => {};
  ed.setConfig({ entity: BAY, language: "fr" });
  const hass = makeHass();
  ed.hass = hass;
  const first = form.schema;
  const label = form.computeLabel;
  // A state change with nothing new: the form is left alone.
  ed.hass = hass;
  assert.equal(form.schema, first);
  // The French table filled in after a first render (as when its file loads): new schema and label function.
  const saved = cc.STRINGS.fr.class_auto;
  cc.STRINGS.fr.class_auto = "Automatique (chargé)";
  try {
    ed.hass = hass;
    assert.notEqual(form.schema, first);
    assert.notEqual(form.computeLabel, label);
    assert.ok(JSON.stringify(form.schema).includes("Automatique (chargé)"));
  } finally {
    cc.STRINGS.fr.class_auto = saved;
  }
});

test("room_type: another room behind the cover, a gate stays outdoors but on a plain wall", () => {
  const banner = (config) => html(newCard(cc.CoverCard, config));
  assert.doesNotMatch(banner({ entity: BAY }), /room-backdrop/);
  assert.match(banner({ entity: BAY, room_type: "kitchen" }), /class="banner at-room"[\s\S]*room-furniture/);
  assert.match(banner({ entity: GATE, room_type: "kitchen" }), /class="banner at-gate open-air"/);
  const plainWall = banner({ entity: GATE, room_type: "none" });
  assert.match(plainWall, /class="banner at-room"[\s\S]*room-backdrop/);
  assert.doesNotMatch(plainWall, /room-furniture/);
});

test("favorites: my, the position stored in each Somfy motor", () => {
  const PATIO = "cover.living_room_patio_door";
  const withMy = (values) => {
    const hass = makeHass();
    hass.entities = { ...hass.entities };
    for (const [id, value] of Object.entries(values)) {
      const device_id = `somfy_${id}`;
      const number = `number.${id.slice(6)}_my_position`;
      hass.entities[id] = { ...hass.entities[id], entity_id: id, device_id };
      hass.entities[number] = { entity_id: number, device_id, platform: "overkiz", entity_category: "config" };
      hass.states[number] = { entity_id: number, state: value, attributes: {} };
    }
    return hass;
  };
  // One cover: its button, lit once there, and the call.
  const hass = withMy({ [BAY]: "35" });
  const card = newCard(cc.CoverCard, { entity: BAY, favorites: [50, "my"] }, hass);
  assert.match(html(card), /class="btn" data-action="fav"[^>]*data-index="1"[^>]*aria-label="Move to MY"[\s\S]*?<span>MY<\/span>/);
  click(card, { action: "fav", entity: BAY, index: "1" });
  assert.deepEqual(plain(hass.calls), [["cover", "set_cover_position", { entity_id: BAY, position: 35 }]]);
  // MY changed on the motor: the card follows (60 is where the cover is).
  const moved = newCard(cc.CoverCard, { entity: BAY, favorites: [{ name: "Shade", position: "my" }] }, hass);
  assert.doesNotMatch(html(moved), /class="btn on" data-action="fav"/);
  moved.hass = { ...hass, states: { ...hass.states, "number.living_room_bay_window_my_position": { state: "60", attributes: {} } } };
  assert.match(html(moved), /class="btn on" data-action="fav"[\s\S]*?<span>Shade<\/span>/);
  // Several covers: each at its own, the one without it left alone; the same MY, one call.
  const each = withMy({ [BAY]: "35", [PATIO]: "20" });
  click(newCard(cc.CoverCard, { entities: [BAY, PATIO, "cover.living_room_side_window"], favorites: ["my"] }, each), { action: "fav_all", index: "0" });
  assert.deepEqual(plain(each.calls), [
    ["cover", "set_cover_position", { entity_id: BAY, position: 35 }],
    ["cover", "set_cover_position", { entity_id: PATIO, position: 20 }],
  ]);
  const same = withMy({ [BAY]: "35", [PATIO]: "35" });
  click(newCard(cc.CoverCard, { entities: [BAY, PATIO], favorites: ["my"] }, same), { action: "fav_all", index: "0" });
  assert.deepEqual(plain(same.calls), [["cover", "set_cover_position", { entity_id: [BAY, PATIO], position: 35 }]]);
  // A mirrored cover goes to the very position the motor stores.
  const inv = withMy({ [BAY]: "35" });
  click(newCard(cc.CoverCard, { entity: BAY, invert: true, favorites: ["my"] }, inv), { action: "fav", entity: BAY, index: "0" });
  assert.equal(inv.calls[0][2].position, 35);
  // No MY, or not known: no button.
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: BAY, favorites: ["my"] })), /data-action="fav"/);
  assert.doesNotMatch(html(newCard(cc.CoverCard, { entity: BAY, favorites: ["my"] }, withMy({ [BAY]: "unavailable" }))), /data-action="fav"/);
  // The editor keeps it, after the numbers.
  const toggles = cc.CoverCardEditor.toggles;
  assert.deepEqual([...cc.toForm({ entity: BAY, favorites: [25, "my"] }, toggles).favorites], ["25", "my"]);
  assert.deepEqual(plain(cc.fromForm({ entities: [BAY], favorites: ["my", "75"] }, {}, toggles).favorites), [75, "my"]);
});

test("expected: as expected, apart, or not checked, and nothing sent (#94)", () => {
  const now = Date.parse("2026-06-01T12:00:00Z");
  const ago = (s) => new Date(now - s * 1000).toISOString();
  const cover = (state, attributes = {}, s = 600) => ({ state, attributes, last_changed: ago(s), last_updated: ago(s) });
  const target = (state, s = 600) => ({ state, last_changed: ago(s) });
  const x = cc.expectedOf({ entity: "input_number.target" });
  assert.deepEqual(plain(x), { entity: "input_number.target", tolerance: 3, delay: 30, pause: null });
  const check = (o) => plain(cc.checkPosition(o.x ?? x, { cover: cover("open"), position: 48, target: target("50"), paused: false, noFeedback: false, ...o }, now));
  assert.equal(check({}).kind, "ok");
  assert.equal(check({ position: 47 }).kind, "ok");
  assert.deepEqual(check({ position: 46 }), { kind: "off", target: 50, due: null });
  assert.equal(check({ position: 20 }).kind, "off");
  assert.equal(check({ position: 46, x: cc.expectedOf({ entity: "input_number.target", tolerance: 5 }) }).kind, "ok");
  for (const o of [{ position: null }, { paused: true }, { noFeedback: true }, { cover: cover("opening") }, { cover: cover("unavailable") }, { cover: cover("open", { assumed_state: true }) }, { target: target("unavailable") }, { target: target("") }, { target: target("120") }, { target: undefined }])
    assert.equal(check(o).kind, "none", JSON.stringify(o));
  // Just stopped, or a target just changed: told once the delay is over.
  assert.deepEqual(check({ cover: cover("open", {}, 10) }), { kind: "none", target: null, due: now + 20000 });
  assert.equal(check({ target: target("50", 29) }).due, now + 1000);
  for (const bad of [null, "", "target", { tolerance: 3 }, 50]) assert.equal(cc.expectedOf(bad), null);
});

test("expected on the cards: the single cover, a row and the mini card (#94)", () => {
  const old = "2020-01-01T00:00:00Z";
  const hass = makeHass();
  hass.states = { ...hass.states, [BAY]: { ...hass.states[BAY], state: "open", last_changed: old, last_updated: old, attributes: { ...hass.states[BAY].attributes, current_position: 20 } }, "input_number.target": { entity_id: "input_number.target", state: "50", attributes: {}, last_changed: old } };
  const mark = (config, Card = cc.CoverCard) => /class="check (\w+)"><i><\/i><span>([^<]*)</.exec(html(newCard(Card, config, hass)))?.slice(1).join(" ");
  assert.equal(mark({ entity: BAY, expected: "input_number.target" }), "off Expected 50%");
  assert.equal(mark({ entities: [{ entity: BAY, expected: { entity: "input_number.target", tolerance: 30 } }, BLIND] }), "ok As expected");
  assert.equal(mark({ entity: BAY, expected: "input_number.target" }, cc.CoverMiniCard), "off Expected 50%");
  assert.equal(mark({ entities: [BAY, BLIND], expected: "input_number.target" }), undefined, "one target is not for several covers");
  assert.equal(mark({ entity: BAY }), undefined);
  assert.deepEqual(plain(hass.calls ?? []), []);
});
