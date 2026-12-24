// ---------------------------------------------------------------------------
// The place behind the covers of the illustrated header
// ---------------------------------------------------------------------------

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

// A cover alone in the header is drawn larger, and wider than its own picture where its kind allows it (a shutter, a gate:
// slats and panels; not a barrier or a person's door).
const WIDER = { hinged: 1.2, window_awning: 1.25, awning: 1.4, pergola: 1.4, garage: 1.35, garage_tilt: 1.35, garage_roller: 1.35, swing: 1.4, barrier: 1, door: 1.05, roof: 1.25, window: 1.25, roof_shutter: 1.25, damper: 1 };
export const widerOf = (cls) => WIDER[cls] ?? 1.5;
