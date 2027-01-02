# Changelog

## 1.26.0 - 2027-01-02

### Features
- **Expected position**: with `expected` on a cover (a target, a tolerance, a delay and an optional pause), the card says *As expected*, *Expected 50%* or *Not checked* once the cover is still. A position that is missing or only assumed is never judged, and nothing is ever sent (#94).

## 1.25.0 - 2027-01-01

### Features
- **`animations: false`**: stops everything that moves in one card, its animations and its transitions, and keeps its states and its buttons. In YAML and in the visual editor, for the full card and the mini card. Nothing changes without it, and the reduced motion setting of the system still stops them everywhere.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.24.0 - 2026-12-30

### Features
- **Overview in a room of House Card**: the model each device is drawn as can be chosen in the visual editor of House Card, among the pictures of this card.

## 1.23.0 - 2026-12-30

### Features
- **MY position as a favorite**: `my` in `favorites` moves a Somfy cover (Overkiz) to the MY position stored in its motor, and follows it when it changes. On a card of several covers, each goes to its own. Also in the visual editor, and with a name of yours (`{name: Shade, position: my}`).

## 1.22.1 - 2026-12-29

### Fixes
- **Overview in a room of House Card** (`fold`): a single device has the same header as several, with its state, its name and the fold button, instead of a header of its own beside the others. Nothing changes without `fold`.

## 1.22.0 - 2026-12-29

### Features
- **`fold`**: the overview folds on its header, with the button of the mini cards. `auto` unfolds it when a cover is open or moving. House Card (1.12.0 or later) uses it for the open rooms; nothing changes without it.

## 1.21.0 - 2026-12-29

### Features
- **Cover Overview** (`custom:cover-overview-card`): the covers of a room (`area`), of a list (`entities`) or of the whole home, one illustrated tile each, with its buttons and its position as a bar to drag. A tap on the rest of the tile unfolds the full card under its row.
- Its header is illustrated like the other cards' (`illustration: false` for the plain one), with how many covers are open, their average position, **Open all** and **Close all**, which never move a garage door, a gate, a door, a window nor a pool cover.
- A room with a **single cover** gets that cover's own header, with its buttons and its bar, rather than a list of one.
- Its visual editor lists the covers: drag them in the order you want, tap a picture to choose another one, hide one with its eye.
- The page never jumps: a card unfolds under the row of its tile, and the tiles keep their places for a minute after they moved or the card was touched.

## 1.20.0 - 2026-12-28

### Features
- **`room_type`**: choose the place behind the covers of the illustrated header, in YAML or in the visual editor: `none` for a plain wall, or one of 26 rooms (living room, bedroom, kitchen, veranda…) with its walls, its floor and its furniture. Without it, nothing changes.


## 1.19.1 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.

## 1.19.0 - 2026-12-24

### Features

- Curtains, blinds and the other covers of a room have a plain wall behind them in the illustrated header, instead of an office. The covers outdoors keep their place.

## 1.18.0 - 2026-12-24

### Features

- The header puts the cover first: a cover alone is drawn nearly the height of the banner, and up to twice as wide, in front
  of a quiet place. It shared the header with a flowered window, a plant, a car or a parasol.
- Daylight comes from an open shutter, blind, curtain, door or gate.

### Fixes

- The picture fades where the text begins, so that a long title or status stays readable over it.

## 1.17.0 - 2026-12-22

### Features
- `speed` option (`slow`, `medium` or `fast`), for the whole card or per cover and in the visual editor: sent when opening, closing or moving a cover from the buttons, the group buttons, the favorites and the slider, to the covers that can change their speed (Somfy io motors through Overkiz, for example). The other covers, and a card without the option, move as before (#73).

## 1.16.0 - 2026-12-22

### Features
- The illustrated header shows the place around the covers: a room for blinds and curtains, a facade with its flowered window for shutters and awnings, a drive for garage doors, a walled garden for gates, a car park for a barrier, a terrace for a pergola, a tiled roof for roof windows, a garden with its parasol for a pool, a duct for a damper. The covers keep their own pictures, positions and animations, in front.
- The place fades in right of the text, whatever the length of the title and the width of the card.

## 1.15.0 - 2026-12-16

### Features
- Sliding glass door picture with two moving centre panels and a horizontal slider (#69).

## 1.14.5 - 2026-12-15

### Fixes
- Mirror Open and Close for inverted awnings on both cards and homogeneous groups. Keep service calls unchanged.

## 1.14.4 - 2026-12-10

### Fixes
- **Open / Close arrows follow the movement** (full card, mini card, group buttons and automatic schedule): an awning or a window awning, which unrolls downward, shows a down arrow on Open and an up arrow on Close, the way its slider and picture go; a sliding gate and a pergola, whose slider runs sideways, show right / left arrows; curtains, a swing gate and hinged shutters, which part from the middle, show expand / collapse arrows (a matched pair). What rises keeps its up / down arrows, and the buttons still call `open_cover` / `close_cover` (#64).
- **Buttons follow the ha-* look**: Open / Stop / Close, group, pedestrian, tilt, favorite and mini card buttons are outlined on a see-through face instead of filled grey, the active one with an accent outline and icon.
- **Automatic schedule tiles**: neutral background for the next one too (it shows by its accent badge and countdown, the others by a grey badge), 10 px radius like the other tiles and the folded rows.
- **Translations on every card**: a card built before its language file loaded (a masonry or cached view, a cold start of the mobile app) is redrawn in its language once the file is in, a language file that fails to load is fetched again (after 1, 2, 4, 8 and 16 s), and the language picked in Home Assistant is fetched at start with the page's; the visual editor's labels follow too.

## 1.14.3 - 2026-12-10

### Fixes
- Status pill: placed again whenever the card's width changes, even by a fraction of a pixel. The width was rounded, so a card crossing a CSS breakpoint by a quarter of a pixel kept the old placement, the title cut beside the label.

## 1.14.2 - 2026-12-08

### Fixes
- **Centred opening percentage** (`center_value`): the Down / Stop / Up buttons keep the full width of the column instead of shrinking to their text (#62).

## 1.14.1 - 2026-12-03

### Fixes
- **Child devices** (Home Assistant 2026.12 splits multi-outlet and multi-channel devices of Matter, ZHA, HomeKit and UniFi into child devices): an entity whose child device has no area of its own takes the area of its parent device in the area grouping, so it no longer drops out of its room.

## 1.14.0 - 2026-12-03

### Features
- **Slats drawn at their real angle**: when a cover describes its tilt (Home Assistant 2026.12) — its open tilt and closed tilts (`open_tilt_position`, `closed_tilt_positions`: slats closed at 0, at 100 or at both ends, such as 180° slats open at 50) or its slat angles at tilt 0 and 100 (`tilt_start_angle` / `tilt_end_angle`) — the scene shows the slats as open as they really are, the tilt slider keeping the cover's own value. Covers without the description are drawn as before (open at 100, closed at 0).

## 1.13.0 - 2026-11-28

### Features
- Window awning picture (`device_class: window_awning`, or an awning named *Window awning*, *Drop arm*, *Store de fenêtre*, *Fenstermarkise*, *Markisolette*… in any of the card's languages): a drop-arm awning over a window, its striped fabric unrolling from the cassette while its arms swing out, the front bar and scalloped valance coming down and forward as it opens; dragged down like an awning, animated while it moves, the window glowing warm at night in the header (#53).
- Roof window shutter (`roof_shutter`), external venetian blind / BSO (`external_blind`, lamellae turned by the tilt, the sun passing between them), up-and-over and roller garage doors (`garage_tilt`, `garage_roller`) and pool cover pictures (`pool` in perspective, `pool_top` seen from above), each found by the cover's name in any of the card's languages or forced by `device_class`. The new garage doors ask before moving like the sectional one; an open pool cover is shown as a warning.

### Fixes
- A pergola named *Pérgola* (Spanish, Portuguese) and hinged shutters named *Obloane* (Romanian) are now found by their name, as the card's own labels say.

## 1.12.1 - 2026-11-28

### Fixes
- `travel_time`: a card drawn again while a cover moves (a popup opened again, back from another view) no longer starts the course over from 0 %. The course is kept for the whole page and, when the card did not see it start, dated from the moment Home Assistant saw the cover start moving (#51).

## 1.12.0 - 2026-11-27

### Features
- `travel_time` option (card or cover, also in the visual editor): the seconds of a full course, closed to open. While the cover moves, the picture, the slider and the percentage follow the position estimated from the time since it started, for motors that report the position only once stopped (Somfy…) or never — a half-open shutter closing with `travel_time: 10` slides down in 5 s (#49).

## 1.11.5 - 2026-11-27

### Fixes
- Updates of Home Assistant no longer rewrite the whole card: it is brought up to date in place, so the page no longer jumps under you, the animations no longer start over and the focus, hover and inner scroll stay.
- An update that changes nothing on the card no longer redraws it.

## 1.11.4 - 2026-11-27

### Fixes
- Idle states use the theme's secondary text colour (`--secondary-text-color`), like every ha-* card.
- Tiles have the 10 px corner radius shared by the ha-* cards.

## 1.11.3 - 2026-11-24

### Maintenance
- The card source is split into ES modules: `src/` (entry `src/index.js`), cut at its sections, with the translations in one file per language (`i18n/<lang>.js`). `scripts/bundle.mjs` concatenates them back, in their original order, into the same single file and per-language files as before; the tests evaluate that bundle.

## 1.11.2 - 2026-11-22

### Performance
- Card picker: the previews are back (`preview: true`), and light. Each card's preview is drawn only once it scrolls into view of Home Assistant's card picker, which otherwise builds the preview of every card at once: until then it holds Home Assistant's state (no render, no history request, no animation). On a dashboard or in the card editor the card is drawn as before.

## 1.11.1 - 2026-11-22

### Performance
- Card picker: the cards no longer ask Home Assistant for a live preview (`preview: false` in `window.customCards`). The picker drew every card at once (history requests, animations), which made the list slow to open; it now shows each card's description instead.

## 1.11.0 - 2026-11-21

### Features
- A cover of device class `blind` whose slats do not tilt (no tilt feature: a zip screen, a roller blind reported as `blind`, such as Somfy's ExteriorScreen on Overkiz) is drawn as a roller shade instead of a venetian blind, as Home Assistant's more-info dialog tells them apart (#38). A `device_class` set on the card or the cover still draws the picture asked for.

## 1.10.0 - 2026-11-20

### Features
- `show_state` and `center_value` are in the visual editor of both cards (they were YAML only).

### Performance
- A card set on an `area` finds its covers from the entity registry once per registry change, instead of walking every state of Home Assistant on each state change.

## 1.9.0 - 2026-11-18

### Features
- **Automatic schedule** (#33): the time of the next automatic opening and closing, as two tiles under the picture (small ones on the mini card; on a card of several covers, the card's schedule once above them). New options `open_time` and `close_time`, per cover or for the card: a sensor or an `input_datetime` giving a time (`HH:MM`, its next occurrence) or a date and time (a timestamp sensor), or a fixed time. The next action is in the accent colour with its countdown, one gone by is dimmed. `open_condition` / `close_condition` (an on/off entity: `input_boolean`, `binary_sensor`, `schedule`…) strike an action through as *skipped* while off. `show_schedule: false` hides it; all of them are in the visual editors, times follow Home Assistant's 12/24 h format, translated in every language of the card.

### Maintenance
- The commitlint config is loaded as an ES module: the `commit-msg` hook failed on every commit, the package being `"type": "module"`.
- The screenshot test only flags orphan captures, so that a capture just added does not fail the branch's first push before the Screenshots workflow renders it.

## 1.8.0 - 2026-11-18

### Features
- **Barrier**: a new picture, a yellow cabinet whose striped arm lifts on its pivot with the position (in the card, the illustrated header and the mini card), red lamp blinking while it moves and glowing at night in the header. A gate (or a cover without a device class) named *Barrier*, *Barrière*, *Schranke*, *Barrera*… in every language of the card is drawn so, or set `device_class: barrier`; it asks before moving, like a gate.
- **Hinged shutters**: two louvred leaves folding out on their hinges with the position, dragged sideways; the window glows warm behind them at night in the header. A shutter named *Hinged shutters*, *Volets battants*, *Klappläden*, *Contraventanas*… is drawn so, or set `device_class: hinged`.
- **Pergola**: posts and a frame whose louvres turn with the tilt (or with the position, for a pergola reporting the louvres' angle as one), the sun shining between them by day. A cover named *Pergola*, *Louvre*, *Bioclimatic*, *Lamellendach*… is drawn so, or set `device_class: pergola`. A pergola that only tilts shows the louvres' angle as its value, and its tilt buttons on the mini card. New option `light` (per cover or for the card, in the visual editor): its LED strip, drawn lit under the frame while it is on.

## 1.7.0 - 2026-11-18

### Features
- **Swing gate**: a new picture with two leaves swinging open on their hinges between two pillars (in the card, the illustrated header and the mini card), dragged sideways along the rail under it, warning lamp blinking while it moves. A gate cover whose name says it swings (*Swing gate*, *Portail battant*, *Flügeltor*… in every language of the card) is drawn so, or set `device_class: swing`.
- **Pedestrian opening** of a gate: a *Pedestrian* button next to Open, asking first like the other buttons. It presses the gate's own pedestrian button or switch, found on its device by its name, or follows `pedestrian`: a position in % (lit while the gate stands there), a button, script or switch to press, or `false` for none; per cover or for the card, and in the visual editor.
- **Mini card of one cover**: no more lone thumbnail; its position and state on the left and its buttons as round ones on the right (pedestrian included), like the other mini cards. The banner still draws the cover.

## 1.6.1 - 2026-11-18

### Fixes
- Illustrated header: `auto` now follows the Home Assistant theme alone — a light theme keeps the day picture after sunset, a dark theme still shows the night one.

## 1.6.0 - 2026-11-17

### Features
- **Illustrated header** on the full and mini cards (90 px): the title on a facade wall, the covers drawn big at the right with their own pictures (per device class), at their position and animated while they move, standing on a 10 px pavement strip edge to edge. The round icon takes the state colour (moving, open, open garage door/gate/door/window, closed, unavailable) and the line under the title gives the state and summary. Night picture after sunset (`sun.sun`) or with the dark theme, forced with `illustration_theme: day | night`; `illustration: false` keeps the classic header. Both options are in the visual editors.
- **State pill on the title line** of the illustrated header (full and mini cards): right after the title, in the round icon's state colour, only when the whole title and its whole label fit there, otherwise on its own line under the subtitle (then kept to one line), and only its dot when even that does not fit in the banner or the card is 200 px wide or less; measured on the rendered card, so that it fits in every language (the subtitle no longer repeats the state). The mini card's expand/collapse button is a 24 px frosted round button in the banner's top-right corner.
- The classic header (`illustration: false`) puts its state pill in the same place, right after the title (under the subtitle when the whole title and label do not fit side by side, only its dot at 200 px or less), instead of at the far right.
- Night picture with the dark theme even while the sun is up

### Fixes
- One cover: the body no longer repeats the header pill. Under the position, "Partly open" for a cover between 0 and 100 % (the pill says "Open"); otherwise the state line, and the big state of a cover without a position, are left to the pill and come back only when the pill keeps just its dot.

## 1.5.1 - 2026-11-16

### Fixes
- The card header badge now uses the project accent colour instead of the aggregated cover state; the status chip in the header still carries the state.

## 1.5.0 - 2026-11-15

### Features
- **No state feedback** (`no_feedback: true`, in the visual editor too): for a cover that never reports its real state — a radio **RTS** motor and the like — the picture and badge now show it **closed** at rest instead of trusting an assumed open; it still animates while it moves and keeps its Open / Stop / Close buttons enabled. Set it per cover or for the whole card ([#21](https://github.com/juju35/ha-cover-card/issues/21), suggested by @mielikki33).

### Fixes
- **Tile button alignment**: in a grid of tiles (`columns: 2` or `3`), the Open / Stop / Close rows now line up across tiles even when one cover shows a position and another only a word ([#21](https://github.com/juju35/ha-cover-card/issues/21), reported by @mielikki33).

## 1.4.0 - 2026-11-15

### Features
- The folded row's Open / Stop / Close buttons are now larger (32 px instead of 30 px), an easier touch target on phones ([#19](https://github.com/juju35/ha-cover-card/issues/19), suggested by @mielikki33).

## 1.3.0 - 2026-11-15

### Features
- **Invert the position** (`invert: true`, in the visual editor too): reverses the position axis for covers whose integration reports it the wrong way round — often awnings that read 100 % when retracted. The picture, the slider and the percentage use `100 − current_position`, and `set_cover_position` is sent reversed; set it per cover or for the whole card. The Open / Stop / Close buttons are unchanged ([#15](https://github.com/juju35/ha-cover-card/issues/15), reported by @ctournayre).

### Fixes
- **Awning badge**: the small icon was the retracted cassette when the awning was open and the unrolled fabric when it was closed, the opposite of the drawn picture. It now opens with the unrolled fabric, like the scene ([#15](https://github.com/juju35/ha-cover-card/issues/15), reported by @ctournayre).

## 1.2.0 - 2026-11-15

### Features
- **Centre the position value** (`center_value: true`): the big opening percentage and its state line are centred under the picture instead of left-aligned ([#12](https://github.com/juju35/ha-cover-card/issues/12), suggested by @thomasfav28).
- **Hide the state line** (`show_state: false`): removes the coloured dot and state text shown next to the position value, when the folded row already shows the state ([#12](https://github.com/juju35/ha-cover-card/issues/12), suggested by @thomasfav28).
- A foldable row now leaves a little more room around its position slider (left padding and a wider gap), so it is easier to reach ([#12](https://github.com/juju35/ha-cover-card/issues/12), suggested by @thomasfav28).

## 1.1.1 - 2026-11-14

### Fixes
- **Mini card visual editor**: `show_group_controls` (Open all / Stop / Close all buttons) can now be set in the mini card's editor too, since its detailed view shows the full card with them; the README lists it for both cards.

## 1.1.0 - 2026-11-13

### Features
- **Grid of tiles** (`columns: 2` or `3`, in the visual editor too): a card of several covers shows them as unfolded tiles side by side instead of foldable rows, each with its picture and position slider, its state, full-size Open / Stop / Close buttons, its tilt and its favorites; the tiles go one per line when the card is too narrow. `columns: 1` (the default) keeps the foldable rows. On the mini card it applies to its detailed view ([#7](https://github.com/juju35/ha-cover-card/issues/7), suggested by @mielikki33).

## 1.0.1 - 2026-11-13

### Fixes
- Folding back on a tap elsewhere now works on iOS (Safari and the companion app): a tap on something that is not clickable sent no click to the page, so the unfolded covers, the popup and the detailed view of the mini card stayed open. The press and the release are caught instead; a slider dragged out of the card and a scroll do not fold anything.
- Leaving the card (another dashboard view, a conditional card hidden) brings it back in its default state: covers folded, popup closed, mini card compact.
- **Clicks lost under an update**: Home Assistant updates the card several times a second. When an update rewrote the card between the press and the release, the element pressed was replaced and the click landed on the card itself, doing nothing (a cover row, a group button or a favorite that did not react; the sliders were already protected). The card is no longer rewritten while a press is in progress; the pending update is drawn right after the click, or after the release when no click follows.
- **Focus ring after a mouse click**: the focus was put back on the clicked element after each update, which drew the focus ring. It is now kept across updates for the keyboard only.

## 1.0.0 - 2026-11-13

### Features
- **Cover Card** (`custom:cover-card`) and **Cover Mini Card** (`custom:cover-mini-card`) for the `cover` domain, whatever the integration: one cover, a list of covers or every cover of an area.
- A drawn scene per device class (roller shutter, venetian blind, roller shade, curtains, awning, garage door, sliding gate, door, roof window, damper) that follows the position and the tilt, and is itself the position slider (pointer and keyboard), dragged the way the cover opens: up, down for an awning, sideways for curtains and a sliding gate.
- An animation per kind of cover while it opens or closes (rolling slats, swaying folds and valance, blinking warning lamps, flowing air), with the target position marked on the rail; `prefers-reduced-motion` honoured.
- Tilt slider and buttons, Open / Stop / Close buttons, favorite positions (position, tilt or both), group buttons and foldable rows, all following each cover's `supported_features`.
- Confirmation before opening, closing or moving a garage door, a gate or a door (`confirm: true` for every cover, `false` never), unavailable covers greyed with disabled controls, mini card detail button, visual editors, Sections view sizes.
- 22 languages; English in the bundle, every other language loaded on demand.
