// ---------------------------------------------------------------------------
// The picture of the header: the place of each kind of cover, behind them
// ---------------------------------------------------------------------------
import { decorSvg } from "./scene-furniture.js";
import { dotSvg, facadeSvg, glowSvg, labelSvg, muted, pathSvg, plantSvg, rectSvg, seq } from "./scene-kit.js";

// The place behind the covers, quiet: what matters is drawn over it, at its right. `lit`: one of them is open, daylight (or
// moonlight) comes from it.
const PLACE_DRAWINGS = {
  facade: (k) => facadeSvg(k, false),
  room: (k) => decorSvg(k, "office", -10, undefined, [350, 38, 84, 44]),
  drive: () => "",
  gate: (k) => muted(k, `${dotSvg(222, 70, 12, "#5a9e24")}${dotSvg(238, 72, 10, "#7bbf3a")}${dotSvg(208, 72, 10, "#7bbf3a")}${rectSvg(200, 74, 48, 6, "#5a9e24")}`, k(0.45, 0.55)),
  park: (k) => muted(k, `${pathSvg("M254 80V26", "none", "#8b98a8", 2.6)}${rectSvg(241, 8, 26, 26, "#1f6fd0", 3, 'stroke="#fff" stroke-width="1.6"')}${labelSvg(254, 28, "P", 19, "#fff")}`, k(0.35, 0.45)),
  terrace: (k) => plantSvg(k, 236, 0.45, 1.2),
  pool: (k) => muted(k, `${pathSvg("M236 80L232 26", "none", "#dfe5ea", 2.4)}${pathSvg("M206 34Q212 14 231 18Q252 20 258 38Q244 33 232 33Q218 31 206 34Z", "#e5564a")}${pathSvg("M246 72H272L282 60M250 72v8M270 72v8", "none", "#c99a68", 2.6)}`, k(0.45, 0.5)),
  roof: (k) => {
    const tiles = pathSvg("M238 20H470M231 32H470M223 44H470M216 56H470M208 68H470", "none", "#a8452a", 1.4) + pathSvg(seq(14).map((i) => `M${246 + i * 16} 20v12M${238 + i * 16} 32v12M${246 + i * 16} 44v12M${238 + i * 16} 56v12`).join(""), "none", "#a8452a", 1.2);
    return muted(k, pathSvg("M200 80L250 -30H470V80Z", "#d0603c") + tiles + rectSvg(276, -12, 20, 24, "#b5573c") + rectSvg(273, -14, 26, 3, "#e3d5bd", 1), k(0.22, 0.45));
  },
  duct: (k) => {
    const joints = [226, 286, 404].map((x) => rectSvg(x, 16, 6, 52, "#8d98a6", 1)).join("");
    return muted(k, pathSvg("M240 -30V20M300 -30V20M420 -30V20", "none", "#7b8794", 2.4) + rectSvg(120, 20, 370, 44, "#b7c1cc") + rectSvg(120, 24, 370, 8, "#e3e9ef") + rectSvg(120, 56, 370, 8, "#93a0ae") + joints, k(0.2, 0.35));
  },
};
export const placeScene = (k, { place, lit }) => `${(PLACE_DRAWINGS[place] || PLACE_DRAWINGS.facade)(k)}${lit ? glowSvg(376, 46, 110, k("#fff2b8", "#ffd27a"), k(0.85, 0.3), 78) : ""}`;
