// ---------------------------------------------------------------------------
// The illustrated header's picture: the place around the covers
// ---------------------------------------------------------------------------

const sceneR = (x, y, w, h, fill, r = 0, extra = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"${r ? ` rx="${r}"` : ""} ${extra}/>`;
const sceneP = (d, fill, extra = "") => `<path d="${d}" fill="${fill}" ${extra}/>`;
const sceneL = (d, stroke, w = 1, extra = "") =>
  `<path d="${d}" stroke="${stroke}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
const sceneO = (x, y, r, fill, extra = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const sceneSeq = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
const sceneCloud = (x, y, s, fill, line) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g fill="${fill}"><circle cx="-17" cy="0" r="7.5"/><circle cx="-8" cy="-7" r="9.5"/><circle cx="5" cy="-10" r="12"/><circle cx="17" cy="-3" r="9"/><circle cx="25" cy="2" r="5.6"/><rect x="-25" y="-2" width="56" height="9.6" rx="4.8"/></g>` +
  `${sceneL("M-7 3a7 7 0 0 1 9 -5M9 4a8 8 0 0 1 9 -6", line, 1.5, 'opacity=".75"')}</g>`;
// The sun or the moon, without ids: two cards on a page never share one.
const sceneOrb = (x, y, r, night) =>
  night
    ? sceneO(x, y, r * 2, "#dfe8ff", 'opacity=".16"') + sceneO(x, y, r * 0.8, "#f1ecd2") + sceneO(x - r * 0.25, y - r * 0.2, r * 0.2, "#d6cfae") + sceneO(x + r * 0.3, y + r * 0.2, r * 0.22, "#d6cfae")
    : sceneO(x, y, r * 1.8, "#ffd257", 'opacity=".28"') + sceneO(x, y, r, "#ffb91f") + sceneO(x - r * 0.3, y - r * 0.3, r * 0.45, "#ffd96a", 'opacity=".8"');
const sceneStars = () => `<g fill="#fff" opacity=".8">${[[222, 26, 0.6], [251, 8, 0.9], [279, 20, 0.6], [305, 7, 0.7], [338, 16, 0.9], [362, 30, 0.6], [392, 8, 0.8], [416, 24, 0.7]].map(([x, y, r]) => sceneO(x, y, r, "#fff")).join("")}</g>`;
const sceneTree = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})">${sceneR(-2, -16, 4, 16, k("#8a5a34", "#4a3524"))}${sceneO(0, -28, 12, k("#6fae28", "#2c5a3b"))}${sceneO(-8, -21, 8, k("#7fbf33", "#336845"))}${sceneO(8, -21, 8, k("#7fbf33", "#336845"))}${sceneO(-3, -31, 5, k("#a3d455", "#3f7a52"), 'opacity=".7"')}</g>`;
const sceneBush = (x, y, s, k) => `<g transform="translate(${x} ${y}) scale(${s})">${sceneO(-8, -5, 7, k("#5a9e24", "#204632"))}${sceneO(8, -5, 7, k("#5a9e24", "#204632"))}${sceneO(0, -9, 9, k("#7cbb35", "#2f5c40"))}${sceneR(-15, -6, 30, 6, k("#5a9e24", "#204632"), 3)}</g>`;
const sceneHills = (k) => sceneP("M200 66q50 -16 100 -8t130 -10V80H200Z", k("#c4e4b8", "#24485a")) + sceneP("M200 74q60 -12 120 -4t110 -8V80H200Z", k("#9fd08f", "#23503f"));

// The place of each kind of cover: the room, the facade, the garage's drive, the garden gate, the car park, the terrace, the
// roof, the pool, the duct. Any other kind: the facade.
const PLACES = {
  room: ["blind", "shade", "curtain", "door", "sliding_window"],
  drive: ["garage", "garage_tilt", "garage_roller"],
  gate: ["gate", "swing"],
  park: ["barrier"],
  terrace: ["pergola"],
  roof: ["roof_shutter", "roof", "window"],
  pool: ["pool", "pool_top"],
  duct: ["damper"],
};
export const placeOf = (cls) => Object.keys(PLACES).find((p) => PLACES[p].includes(cls)) ?? "facade";
// The places seen from outside, under the sky.
export const OPEN_AIR = new Set(["drive", "gate", "park", "terrace", "roof", "pool"]);

// 230 × 80 (x 200 to 430), behind the covers, which are drawn over its right part: what matters stands at its left.
const PLACE_SCENES = {
  room: (k) =>
    `${sceneR(224, 10, 32, 24, k("#b98a5c", "#5b4130"), 1)}${sceneR(226.5, 12.5, 27, 19, k("#dff1fb", "#2f4a68"))}${sceneP("M226.5 31.5V27l7 -7l6 5l5 -4l9 7v3.5Z", k("#7fb857", "#2f6b48"))}${sceneO(247, 17, 2.4, "#ffc531")}
     ${sceneR(222, 58, 58, 3.5, k("#c99a68", "#7a5a40"), 1)}${sceneR(225, 61.5, 52, 12.5, k("#b98250", "#6b4d35"), 1)}${sceneL("M251 62v11", k("#94632f", "#4a3524"), 1)}${sceneL("M229 74v6M273 74v6", k("#94632f", "#4a3524"), 2.6)}
     ${sceneO(268, 42, 13, "#ffd98a", `opacity="${k(0.25, 0.4)}"`)}${sceneL("M268 57V47", "#c9a227", 2)}${sceneP("M260 47L264 36H272L276 47Z", k("#ffd98a", "#ffcf6e"))}${sceneR(232, 49, 5, 9, "#e2574c", 0.5)}${sceneR(238, 47, 4, 11, "#4f86c6", 0.5)}${sceneR(243, 50, 5, 8, "#f2b03d", 0.5)}`,
  facade: (k) => {
    const shutter = (x) => sceneR(x, 19, 11, 34, k("#3f8f7a", "#2a5f52"), 1) + sceneL(`M${x + 2} 24h7M${x + 2} 28h7M${x + 2} 32h7M${x + 2} 37h7M${x + 2} 41h7M${x + 2} 45h7M${x + 2} 49h7`, k("#2f7564", "#1f4a40"), 1);
    return `${sceneR(200, 66, 230, 14, k("#d9cbb5", "#57503f"))}${sceneL("M200 73H430M222 66v7M262 66v7M302 66v7M342 66v7M382 66v7M242 73v7M282 73v7M322 73v7M362 73v7M402 73v7", k("#bfae94", "#443e31"), 0.8)}
     ${sceneR(200, 0, 230, 4, k("#a5523a", "#4f2a20"))}${sceneSeq(19, (i) => sceneP(`M${202 + i * 12} 4q6 6 12 0Z`, k("#c96a4c", "#6b3a2c")))}
     ${sceneR(235, 17, 30, 38, k("#fff", "#a5b0bd"), 1)}${sceneR(238, 20, 24, 32, k("#bfe2f7", "#ffd86b"))}${sceneL("M250 20v32M238 35h24", k("#fff", "#a5b0bd"), 2)}${shutter(223)}${shutter(266)}
     ${sceneR(231, 53, 38, 5, k("#8a6038", "#4a3524"), 1)}${sceneSeq(6, (i) => sceneO(234 + i * 6.4, 51.5 - (i % 2) * 1.6, 2.8, ["#ff5f7a", "#ff8a5c", "#ffc0d0"][i % 3]))}`;
  },
  drive: (k) => `${sceneHills(k)}${sceneTree(246, 78, 1.25, k)}${sceneBush(284, 80, 1, k)}${sceneTree(316, 79, 0.8, k)}`,
  gate: (k) =>
    `${sceneHills(k)}${sceneTree(300, 76, 1.1, k)}${sceneBush(326, 80, 0.9, k)}${sceneR(200, 50, 78, 30, k("#e3d5bd", "#57503f"))}${sceneL("M200 57H278M200 64H278M200 71H278M212 50v7M236 50v7M260 50v7M224 57v7M248 57v7M270 57v7M212 64v7M236 64v7M260 64v7M224 71v9M248 71v9M270 71v9", k("#c9b797", "#443e31"), 0.8)}${sceneR(198, 47, 83, 4, k("#c9b797", "#6b6350"), 1)}
     ${sceneR(277, 40, 10, 40, k("#efe4cf", "#6b6350"))}${sceneR(275, 37, 14, 4, k("#c9b797", "#7d745f"), 1)}${sceneO(282, 32, 8, "#ffc531", `opacity="${k(0.18, 0.45)}"`)}${sceneR(279, 28, 6, 9, k("#ffe08a", "#ffd257"), 1.5, 'stroke="#59636f" stroke-width=".8"')}`,
  park: (k) =>
    `${sceneHills(k)}${sceneTree(238, 78, 1.1, k)}${sceneTree(312, 79, 0.75, k)}${sceneL("M270 80V26", "#8b98a8", 2.6)}${sceneR(257, 8, 26, 26, "#1f6fd0", 3, 'stroke="#fff" stroke-width="1.6"')}${sceneL("M266 28V14h5a4.5 4.5 0 0 1 0 9h-5", "#fff", 3)}
     <g transform="translate(284 80) scale(.9)">${sceneP("M0 -4q0 -7 7 -8l7 -7h15l8 7q7 1 7 7v2Z", "#e2502a")}${sceneP("M12 -12l5 -5h5v5ZM24 -17h4.5l5 5h-9.5Z", k("#d8f0ff", "#ffe9a8"))}${sceneO(10, -3, 4.2, "#20262e")}${sceneO(34, -3, 4.2, "#20262e")}${sceneO(10, -3, 1.6, "#aeb8c4")}${sceneO(34, -3, 1.6, "#aeb8c4")}</g>`,
  terrace: (k) =>
    `${sceneHills(k)}${sceneTree(240, 76, 1.2, k)}${sceneBush(276, 78, 1.1, k)}${sceneBush(306, 78, 0.9, k)}${sceneP("M296 80l-2 -13h15l-2 13Z", k("#d0744a", "#8a4a2c"))}${sceneP("M301 67q-9 -8 -8 -20q7 5 8 20q-2 -14 4 -23q4 10 -4 23q3 -12 11 -15q0 10 -11 15", k("#4aa564", "#2f7a4e"))}`,
  roof: (k) =>
    `${sceneP("M200 80L246 8H430V80Z", k("#d0603c", "#6b3426"))}<g opacity=".55">${sceneL("M238 20H430M231 32H430M223 44H430M216 56H430M208 68H430", k("#a8452a", "#4a2218"), 1.4)}${sceneL(sceneSeq(13, (i) => `M${246 + i * 15} 8v12m-7 0v12m7 0v12m-7 0v12m7 0v12m-7 0v12`), k("#a8452a", "#4a2218"), 0.8)}</g>${sceneL("M246 8H430", k("#e88a68", "#8a4a38"), 4)}
     ${sceneR(290, 0, 20, 16, k("#b5573c", "#5b3226"))}${sceneR(287, 0, 26, 3, k("#e3d5bd", "#7d745f"), 1)}`,
  pool: (k) =>
    `${sceneHills(k)}${sceneBush(222, 78, 1, k)}${sceneTree(316, 74, 0.8, k)}${sceneL("M262 80L258 26", "#dfe5ea", 2.4)}${sceneP("M232 34Q238 14 257 18Q278 20 284 38Q270 33 258 33Q244 31 232 34Z", "#ef5b62")}${sceneP("M246 33Q250 18 257 18Q267 20 270 34Q264 33 258 33Q252 32 246 33Z", "#fff")}
     ${sceneL("M276 72H302L312 60M280 72v8M300 72v8", k("#c99a68", "#a57a4e"), 2.6)}${sceneP("M275 68h27l9 -11l3 2l-11 13h-28Z", "#ffc531")}`,
  duct: (k) =>
    `${sceneL("M232 0V22M286 0V22M400 0V22", k("#7b8794", "#59636f"), 2.4)}${sceneR(200, 20, 230, 44, k("#b7c1cc", "#59667a"))}${sceneR(200, 24, 230, 8, k("#e3e9ef", "#7b8797"))}${sceneR(200, 56, 230, 8, k("#98a4b3", "#46525f"))}${[226, 280, 334].map((x) => sceneR(x, 16, 9, 52, k("#8b98a8", "#6b7686"), 1) + sceneO(x + 4.5, 22, 1.3, "#dfe5ea") + sceneO(x + 4.5, 62, 1.3, "#dfe5ea")).join("")}
     ${sceneL("M242 38q6 -4 12 0t12 0M246 48q6 -4 12 0t12 0M296 38q6 -4 12 0t12 0M300 48q6 -4 12 0t12 0", "#3fa7ff", 2, 'opacity=".75"')}`,
};

export const placeSvg = (place, night) => {
  const k = (day, dark) => (night ? dark : day);
  const sky = OPEN_AIR.has(place) ? `${night ? sceneStars() : ""}${sceneOrb(212, 18, 7.5, night)}${sceneCloud(place === "roof" ? 336 : 292, place === "roof" ? -40 : 18, 0.7, k("#fff", "#566b8e"), k("#b7cfe6", "#33456a"))}` : "";
  return `<svg class="place" viewBox="200 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${sky}${PLACE_SCENES[place](k)}</svg>`;
};

// The picture fades in right of the header's text, whatever its length and the card's width: --sf0 and --sf1 are where
// the fade starts and ends in the picture. `limit`: the share of the picture the text may cover at most.
export const fitScene = (root, text, limit) => {
  const banner = root?.querySelector?.(".banner");
  const box = banner?.querySelector?.(".place")?.getBoundingClientRect?.();
  if (!box?.width || !banner.style?.setProperty) return;
  let end = 0;
  for (const n of banner.querySelectorAll(text)) {
    const range = document.createRange();
    range.selectNodeContents(n);
    end = Math.max(end, Math.min(n.getBoundingClientRect().right, range.getBoundingClientRect().right));
  }
  const from = Math.round(Math.min(Math.max(end - box.left - 4, 0), box.width * limit));
  banner.style.setProperty("--sf0", `${from}px`);
  banner.style.setProperty("--sf1", `${from + Math.round(box.width * 0.15)}px`);
};
