// ---------------------------------------------------------------------------
// Overview: the covers of a room, of a list or of the home
// ---------------------------------------------------------------------------
import { F, GUARDED, ICONS, PICTURES, SECURED } from "./core.js";
import { esc, t } from "./helpers.js";
import { areaOf, has, isMoving, isOffline, stateClass, svgIcon } from "./automatic-schedule.js";
import { SCENE_STYLE, coverSvg, moveIcon } from "./pictures.js";
import { SERVICES } from "./styles.js";
import { OPEN_AIR } from "./scene.js";
import { ROOM_TYPES } from "./room-scene.js";
import { BANNER_STYLE } from "./illustrated-header.js";
import { OvCard } from "./overview-base.js";
import { ovEditor } from "./overview-editor.js";

const TONES = { ok: "var(--success-color, #43a047)", warn: "var(--warning-color, #ffa600)", crit: "var(--error-color, #db4437)", active: "var(--info-color, #039be5)", idle: "var(--secondary-text-color, #9e9e9e)" };
const RANKS = { crit: 0, idle: 0, ok: 1, warn: 2, active: 3 };

export class CoverOverviewCard extends OvCard {
  static tag = "cover-overview-card";
  static full = "cover-card";
  static defaults = { illustration: true, animations: true, illustration_theme: "auto", room_type: "default", columns: 2 };
  static styles = `${SCENE_STYLE}${BANNER_STYLE}
    .banner { background: var(--wall); }
    .banner .acts { gap: 8px; }
    .ovscene .bscene { position: absolute; right: 0; bottom: 0; }
    .ovscene .solo { padding-right: 30px; }
    /* Clear of the two buttons. */
    .banner:has(.acts) .bscene { padding-right: 96px; }
    @container (max-width: 519px) { .banner:has(.acts) .bv:nth-of-type(n + 2) { display: none; } }
    .pic .cv { width: 40px; height: 48px; }
    .pic .cv.off .scene { filter: grayscale(1); opacity: .5; }
    .icon { fill: currentColor; }`;

  // The drawings a device of `entities` can have, for a page that lets them be chosen (see the editor).
  static pictures(asked) {
    return CoverOverviewCardEditor.pictures(asked);
  }

  _t(key, vars) {
    return t(this._hass, this._config, key === "ov_title" ? "covers" : /^(illustration|illustration_theme|room_type|animations)$/.test(key) ? `e_${key}` : key, vars);
  }

  _found() {
    return this._domain("cover");
  }

  // The full card reads the cover, with its own options.
  _reader(conf) {
    const { hidden, name, ...rest } = conf;
    const { language, room_type, illustration_theme, animations } = this._config;
    const config = { type: "custom:cover-card", language, room_type, illustration_theme, animations, ...rest };
    const key = JSON.stringify(config);
    const readers = (this._readers ||= new Map());
    let card = readers.get(conf.entity);
    if (card?._ovKey !== key) {
      card = document.createElement("cover-card");
      card.setConfig(config);
      card._ovKey = key;
      readers.set(conf.entity, card);
    }
    card._hass = this._hass;
    return card;
  }

  _item(conf) {
    const card = this._reader(conf);
    const cover = card._items()[0];
    const { s, cls } = cover;
    const off = isOffline(s);
    const pos = card._pos(cover);
    const label = card._stateText(s);
    const shown = card._posOf(cover);
    const partly = !off && !isMoving(s) && pos !== null && pos > 0 && pos < 100;
    const look = card._pictureOf(cover, "cv");
    const tone = stateClass(s, cls);
    // Still open for an inverted cover, which says closed.
    const open = card._shownOpenStill(cover);
    const state = isMoving(s) || off ? label : this._t(open ? "s_open" : "s_closed");
    const sure = conf.confirm === true || (conf.confirm !== false && SECURED.has(cls));
    const button = (k, way) => ({
      k,
      icon: way ? svgIcon(ICONS[moveIcon(way, [cls])]) : "stop",
      label: this._t(k),
      sure: sure && k !== "stop",
      on: isMoving(s) && s.state === (k === "open" ? "opening" : "closing") && k !== "stop" ? true : undefined,
      off: k !== "stop" && !isMoving(s) && s.attributes?.assumed_state !== true && !cover.noFeedback && shown === (k === "open" ? 100 : 0),
    });
    return {
      id: conf.entity,
      conf,
      card,
      cover,
      open,
      area: this._areaOf(conf.entity),
      fullName: cover.name,
      state: partly || (isMoving(s) && pos !== null) ? `${state} · ${card._pct(pos)}` : state,
      label: state,
      sub: [pos !== null && !off ? card._pct(pos) : "", this._hass.areas?.[areaOf(this._hass, conf.entity)]?.name].filter(Boolean).join(" · "),
      tone: TONES[tone === "idle" ? (open ? "ok" : "idle") : tone],
      on: open || isMoving(s),
      na: off,
      rank: off ? 0 : isMoving(s) ? RANKS.active : open ? (GUARDED.has(cls) ? RANKS.warn : RANKS.ok) : 0,
      kindName: this._t(`c_${cls}`),
      pic: `<span class="${look.cls}" style="${look.style}">${coverSvg(cls)}</span>`,
      picKey: [cls, look.cls, look.style],
      actions: off ? [] : [["open", "open"], ["stop", ""], ["close", "close"]].filter(([k]) => has(s, SERVICES[k][1])).map(([k, way]) => button(k, way)),
      bar: !off && pos !== null ? { level: pos / 100, slide: has(s, F.SET_POSITION) && !sure ? this._t("position_of", { name: "" }).trim() : "" } : null,
    };
  }

  // What Open all and Close all move: never a way in, a window nor a pool.
  _group(items, k) {
    return items.filter((x) => !x.na && !GUARDED.has(x.cover.cls) && x.actions.some((a) => a.k === k));
  }

  _summary(items) {
    const { card } = items[0];
    const agg = card._aggregate(items.map((x) => x.cover));
    const pos = items.filter((x) => !x.na).map((x) => card._pos(x.cover)).filter((p) => p !== null);
    const cls = items[0].cover.cls;
    const all = ["open", "close"].filter((k) => this._group(items, k).length > 1);
    return {
      icon: svgIcon(ICONS[cls][agg.open ? 1 : 0]),
      status: agg.text,
      tone: TONES[agg.cls],
      sub: [this._t("n_covers", { n: items.length }), pos.length ? this._t("average", { pct: card._pct(pos.reduce((a, b) => a + b, 0) / pos.length) }) : ""].filter(Boolean).join(" · "),
      all: all.map((k) => ({ k, bare: true, sure: this._group(items, k).some((x) => x.conf.confirm === true), icon: svgIcon(ICONS[moveIcon(k, this._group(items, k).map((x) => x.cover.cls))]), label: this._t(`${k}_all`) })),
    };
  }

  // The first covers in their place, as in the full card's header.
  _scene(items) {
    if (!items.length) return "";
    const lead = items[0].cover.cls;
    const { card } = items[0];
    // Those of the same place side by side: a gate is not drawn beside a curtain.
    const outside = OPEN_AIR.has(card._bannerArt([items[0].cover]).place);
    const { behind, front } = card._bannerArt(outside ? [items[0].cover] : items.filter((x) => !GUARDED.has(x.cover.cls) || x.cover.cls === lead).slice(0, 2).map((x) => x.cover));
    return behind + front;
  }

  _send(items, k) {
    this._call("cover", SERVICES[k][0], { entity_id: items.length === 1 ? items[0].id : items.map((x) => x.id) });
  }

  _act(x, k) {
    this._send([x], k);
  }

  _all(k) {
    this._send(this._group(this._items, k), k);
  }

  _level(x, level) {
    this._call("cover", "set_cover_position", { entity_id: x.id, position: x.card._sendPos(x.cover, Math.round(level * 100)) });
  }

  _full({ conf, name: title }) {
    const { name: own, ...rest } = conf;
    return { ...rest, title: own || title };
  }
}

const choice = (tr, values, prefix) => ({ select: { mode: "dropdown", options: values.map((value) => ({ value, label: tr(`${prefix}${value}`) })) } });

export const CoverOverviewCardEditor = ovEditor({
  card: CoverOverviewCard,
  domains: ["cover"],
  options: ["device_class"],
  choices: (_card, x, tr) => PICTURES.map((value) => ({ option: "device_class", value, label: tr(`c_${value}`), art: `<span class="cv" style="${esc(x.picKey[2])};width:44px;height:52px">${coverSvg(value)}</span>` })),
  styles: SCENE_STYLE,
  fields: (tr) => [
    { name: "title", selector: { text: {} } },
    { name: "area", selector: { area: {} } },
    { name: "sort", selector: choice(tr, ["config", "state", "name"], "ov_sort_") },
    { name: "columns", selector: { number: { min: 1, max: 4, mode: "slider" } } },
    { name: "illustration", selector: { boolean: {} } },
    { name: "animations", selector: { boolean: {} } },
    { name: "illustration_theme", selector: choice(tr, ["auto", "day", "night"], "theme_") },
    { name: "room_type", selector: choice(tr, ["default", ...ROOM_TYPES], "room_") },
  ],
});
