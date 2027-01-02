# ha-cover-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-cover-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-cover-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-cover-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-cover-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-cover-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-cover-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-cover-card)](https://github.com/juju35/ha-cover-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-cover-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/icon.svg" alt="Cover Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-cover-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/overkiz.png" alt="Overkiz" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/shelly.png" alt="Shelly" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/zwave_js.png" alt="Z-Wave" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/zha.png" alt="ZHA" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/knx.png" alt="KNX" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/velux.png" alt="Velux" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/motion_blinds.png" alt="Motion Blinds" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/matter.png" alt="Matter" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/tuya.png" alt="Tuya" width="64">&nbsp;&nbsp;
  <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/switchbot.png" alt="SwitchBot" width="64">&nbsp;&nbsp;
  <a href="https://www.niceforyou.com/"><img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/nice_go.png" alt="Nice G.O." width="64"></a>&nbsp;&nbsp;
  <a href="https://www.somfy.com/"><img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/somfy_mylink.png" alt="Somfy MyLink" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.renson.net/"><img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/renson.png" alt="Renson" width="64"></a>&nbsp;&nbsp;
  <a href="https://www.hunterdouglas.com/"><img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/hunterdouglas_powerview.png" alt="Hunter Douglas PowerView" width="64"></a>
</p>

Lovelace cards for Home Assistant to control **covers of any integration**: roller shutters, hinged shutters, roof window shutters, venetian blinds, external venetian blinds, roller shades, curtains, awnings, window awnings, pergolas, sectional, up-and-over and roller garage doors, sliding and swing gates, barriers, doors, roof windows, dampers and pool covers. Each cover is drawn as a little animated scene that follows its device class and position, and the picture itself is the position slider: drag it the way the cover opens (up for a shutter, down for an awning, sideways for curtains and a sliding gate).

The cards read the `cover` domain only, so they work with every integration that provides covers (Somfy, Shelly, Z-Wave, Zigbee, KNX, template covers…). What they show follows the features each cover reports: no position slider for a cover that cannot be set to a position, a tilt slider only for slats that tilt, no Stop button for a cover that cannot stop.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-cover-card&category=plugin)

| Cover Card | Cover Mini Card |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card.png" alt="cover card" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card.png" alt="cover mini card" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-blind-dark.png" alt="cover card with tilt, dark" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-all-dark.png" alt="cover mini card of every kind of cover, dark" width="400"> |

## Features

- Two cards: a full **Cover Card** (`custom:cover-card`) and a compact **Cover Mini Card** (`custom:cover-mini-card`)
- One cover, a list of covers, or **every cover of an area** (`area`), mixed freely
- A drawn scene per device class: roller shutter, hinged shutters, roof window shutter, venetian blind, external venetian blind, roller shade, curtains, awning, window awning, pergola, sectional garage door, up-and-over garage door, roller garage door, sliding gate, swing gate, barrier, door, roof window, damper and pool cover (a cover without a device class is a roller shutter; a gate whose name says it swings — *Swing gate*, *Portail battant*, *Flügeltor*… — is a swing gate; a blind whose slats do not tilt — a zip screen, a roller blind reported as `blind` — is a roller shade; `device_class` draws another one)
- **Sliding glass door** (#69): choose `device_class: sliding_window` for a four-panel bay. The two middle panes slide apart over the fixed outer panes. The opening follows the cover position from 0% (closed) to 100% (open). Existing window pictures stay unchanged.
- **The picture is the position slider**: drag it (mouse, touch or pen) the way the cover moves (up for what rises, down for an awning that unrolls, sideways for curtains and a sliding gate, whose rail lies under the picture and leaves vertical swipes to the page) or use the arrow keys, Page Up / Down, Home and End; the position is sent once you let go, and the picture holds it until the cover reports its new state
- While a cover moves, its scene **animates its own way** (rolling slats, swaying folds, blinking warning lamp, flowing air…) and a mark on the rail shows where it is going
- **Tilt** slider and buttons for slats that tilt (venetian blinds, some shutters and awnings), shown only when the cover supports it; the slats are drawn as open as the cover says they are — its open and closed tilts or its slat angles when its integration describes them (`open_tilt_position`, `closed_tilt_positions`, `tilt_start_angle` / `tilt_end_angle`, Home Assistant 2026.12), else open at 100 and closed at 0
- Open / Stop / Close buttons for the features each cover supports; Open is disabled once fully open, Close once fully closed (unless the cover only assumes its state, as a radio motor that reports nothing back), and the button of the way the cover moves gets the accent color
- **Favorite positions**: one-tap buttons for a position, a tilt or both (`favorites`), per cover or for the whole group, the **MY** position of Somfy motors (Overkiz) included; the favorite reached is lit
- Several covers: **Open all / Stop / Close all** buttons for the covers that support them, and one foldable row per cover (folded rows unfold to the full detail, a click elsewhere folds them back), or a **grid of unfolded tiles** on 2 or 3 columns (`columns`), each with its picture slider and full-size buttons
- **Pedestrian opening** of a gate (sliding or swing): a *Pedestrian* button next to Open, which presses the gate's own pedestrian button (found on its device by its name, as Nice, BFT or CAME controllers and many relay boards expose it) or moves the gate to a position (`pedestrian: 30`), or runs a script or a switch (`pedestrian: script.gate_walk`); lit while the gate stands at its pedestrian position, asking first like the other buttons
- **Barrier** (a gate, or a cover without a device class, named *Barrier*, *Barrière*, *Schranke*, *Barrera*, *Sbarra*, *Slagboom*…): its striped arm lifts on its pivot with the position, its red lamp blinks while it moves and glows at night in the header; it asks before moving, like a gate
- **Hinged shutters** (a shutter, or a cover without a device class, named *Hinged*, *Volets battants*, *Klappläden*, *Contraventanas*, *Luiken*, *Okiennice*…): both leaves fold out on their hinges with the position, dragged sideways, and the window glows warm behind them at night in the header
- **Window awning** (an awning, or a cover without a device class, named *Window awning*, *Drop arm*, *Store de fenêtre*, *Store à projection*, *Fenstermarkise*, *Markisolette*, *Toldo de ventana*…): its striped fabric unrolls from the cassette above the window while its arms swing out from beside the frame, so the front bar and its scalloped valance come down and forward as it opens, dragged down like an awning; the window glows warm behind it at night in the header
- **Roof window shutter** (a shutter, or a cover without a device class, named after a roof window: *Velux*, *Roof window*, *Fenêtre de toit*, *Dachfenster*, *Skylight*…): dark slats rolling down over a roof window in the tiles
- **External venetian blind** (a blind or a shutter, or a cover without a device class, named *BSO*, *Brise-soleil*, *External blind*, *Raffstore*, *Außenjalousie*, *Frangisole*…): wide anthracite lamellae in their side guides, stacked up into the box as it opens and turned by the tilt, the sun passing between them onto the window by day
- **Up-and-over and roller garage doors** (a garage door named *Up-and-over*, *Basculante*, *Schwingtor*, *Kanteldeur*… or *Roller*, *Enroulable*, *Rolltor*…): the single leaf swings up, its lower edge rising, or the slats roll up into the box above the opening; they ask before moving, like any garage door
- **Pool cover** (any cover but a door, gate, garage door, window or damper named *Pool*, *Piscine*, *Piscina*, *Zwembad*, *Basen*…): the slats roll back over the water to the roller bench, drawn in perspective (`device_class: pool_top` draws it seen from above); an open pool cover is shown as a warning, like an open garage door
- **Pergola** (a cover named *Pergola*, *Louvre*, *Bioclimatic*, *Lamellendach*…, whatever its device class but a door, gate, garage or damper): its louvres turn with the tilt (with the position for a pergola that reports the louvres' angle as one), the sun shines between them by day; a pergola that only tilts shows the louvres' angle as its value and its tilt buttons on the mini card too; the LED strip under its frame lights the terrace while its `light` is on
- **Automatic schedule**: the time of the next automatic opening and closing (`open_time`, `close_time`), read from a sensor (a template giving `HH:MM`, a timestamp sensor) or an `input_datetime`, as two tiles under the picture; the next one in the accent color with its countdown, one already gone by dimmed, and one turned off by its condition (`open_condition`, `close_condition`: an `input_boolean`, a `binary_sensor` or a `schedule` at off) struck through as *skipped*
- Confirmation before opening, closing or moving a garage door, a gate or a door, by its buttons, the group buttons, a favorite or its slider, in a popup at the top of the card; `confirm: true` asks for every cover, `confirm: false` never
- **Illustrated header** (full and mini card, 90 px): the title at the left, the covers at the right with their own pictures, in front of a quiet place (a facade, a plain wall indoors, a drive, a garden, a roof, a pool side) — one alone is drawn nearly the height of the banner, and wider (shutter, blind, shade, curtains, awning, window awning, garage door, gate, pool cover, door, roof window, damper — up to three, fewer on a narrow card), at their position and animated while they move, standing on a pavement strip edge to edge. The round icon of the kind of cover takes the state color (blue while moving, green open, orange for an open garage door, gate, door or window, grey closed, red unavailable), and the line under the title gives the state and a summary ("2 open · 3 covers · average 53%"). Night picture with a dark Home Assistant theme, forced with `illustration_theme`; `illustration: false` brings back the classic header with its status chip
- Unavailable covers are greyed, their buttons and sliders disabled; a missing entity is reported in its row
- Detail button on the mini card (top right): it switches the mini card to the full card's content and back; a click anywhere outside the card brings the compact view back
- Click a position, a thumbnail, the header icon or the status chip to open the Home Assistant more-info dialog
- Sections view: the full card takes 12 columns by default and at least 6, the mini card 6; narrow widths keep the icons of the buttons
- Keyboard and screen readers: sliders with their orientation, range and value, buttons with names, foldable rows that tell whether they are unfolded
- Visual editor in the dashboard UI for both cards (no YAML needed)
- Light and dark mode, `prefers-reduced-motion` honoured, English, French, German, Spanish, Serbian (Cyrillic and Latin), Italian, Dutch, European Portuguese, Polish, Romanian, Danish, Swedish, Bulgarian, Russian, Ukrainian, Hungarian, Slovak, Czech, Slovenian, Latvian and Greek
- Single file, no external dependency

### Cover Overview

`custom:cover-overview-card` — The covers of `entities`, else of `area`, else of the whole home, one illustrated tile each.

- **On a tile**: the cover drawn at its position, its position as a bar to drag, and its buttons (a garage door, a gate or a door asks for a second tap, or as `confirm` says); a tap on the rest unfolds the **full card** under its row, folded back by its cross, Escape, a second tap or a click elsewhere; a long press opens the device's dialog
- **Illustrated header**, like the other cards': the covers in their place, open ones first, how many are open, their average position, and **Open all** / **Close all**; `illustration: false` for the plain header
- **Open all and Close all** never move a garage door, a gate, a barrier, a door, a window nor a pool cover
- **A single device** gets a header of its own, with its buttons, rather than a list of one
- **Its visual editor** lists the devices: drag them in the order you want (or move them with ↑ and ↓), tap a picture to choose another one, hide one with its eye

| Overview | Unfolded |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-tiles.png" alt="The overview" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-open.png" alt="A device unfolded" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-tiles-dark.png" alt="The overview, dark theme" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-open-dark.png" alt="A device unfolded, dark theme" width="400"> |

| `illustration: false` | A single device |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-plain.png" alt="The overview without its picture" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-single.png" alt="A single device" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-plain-dark.png" alt="The overview without its picture, dark theme" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/overview-single-dark.png" alt="A single device, dark theme" width="400"> |

## Supported integrations

Every integration that provides `cover` entities: the cards use only the cover services (`open_cover`, `close_cover`, `stop_cover`, `set_cover_position`, the tilt services) and the standard attributes (`current_position`, `current_tilt_position`, `supported_features`, `device_class`). For example:

| Integration | Typical covers |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/overkiz.png" alt="" width="16"> [Overkiz](https://www.home-assistant.io/integrations/overkiz/) (Somfy TaHoma), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/somfy_mylink.png" alt="" width="16"> [Somfy MyLink](https://www.home-assistant.io/integrations/somfy_mylink/) | Roller shutters, awnings, blinds, garage doors, gates |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/shelly.png" alt="" width="16"> [Shelly](https://www.home-assistant.io/integrations/shelly/) | Roller shutters and blinds on Shelly 2PM / Plus 2PM (position and tilt) |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/zwave_js.png" alt="" width="16"> [Z-Wave](https://www.home-assistant.io/integrations/zwave_js/), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/zha.png" alt="" width="16"> [ZHA](https://www.home-assistant.io/integrations/zha/), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/zigbee2mqtt.png" alt="" width="16"> [Zigbee2MQTT](https://www.zigbee2mqtt.io/) / <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/mqtt.png" alt="" width="16"> [MQTT](https://www.home-assistant.io/integrations/cover.mqtt/) | Shutter and blind modules, curtain motors, garage door openers |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/knx.png" alt="" width="16"> [KNX](https://www.home-assistant.io/integrations/knx/), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/velux.png" alt="" width="16"> [Velux](https://www.home-assistant.io/integrations/velux/), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/motion_blinds.png" alt="" width="16"> [Motion Blinds](https://www.home-assistant.io/integrations/motion_blinds/), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/matter.png" alt="" width="16"> [IKEA / Matter](https://www.home-assistant.io/integrations/matter/) | Shutters, roof windows, blinds and shades |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/tuya.png" alt="" width="16"> [Tuya](https://www.home-assistant.io/integrations/tuya/), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/switchbot.png" alt="" width="16"> [SwitchBot](https://www.home-assistant.io/integrations/switchbot/) | Curtain robots, blinds, gate and garage openers |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/home_assistant.png" alt="" width="16"> [Template](https://www.home-assistant.io/integrations/cover.template/), <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/images/home_assistant.png" alt="" width="16"> [Group](https://www.home-assistant.io/integrations/group/) | Any cover you build, cover groups |

The picture follows the cover's `device_class`; set one in **Settings → Entities → (the cover) → Show as**, or draw another picture with the `device_class` option of the card.

## Prerequisites

Home Assistant 2024.8 or later.

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-cover-card&category=plugin)

Then click **Install**, and reload your browser when the Marketplace asks you to. The resource is `/local/community/ha-cover-card/cover-card.js`.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-cover-card` — Type: **Dashboard**
3. Open **Cover Card** and click **Install**
4. Clear your browser cache and refresh

### Manual

1. Download `cover-card.js` and the `cover-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-cover-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → ⋮ → Resources** → Add resource:
   - URL: `/local/cover-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| Cover Card | `custom:cover-card` |
| Cover Mini Card | `custom:cover-mini-card` |

### Visual editor

Edit a dashboard, click **Add card** and search for **Cover Card** or **Cover Mini Card**. The full card starts with your first cover, the mini card with the area that has the most covers. Pick covers and/or an area, an optional title, the picture, favorite positions (pick or type them), the number of columns, the parts to show, when to ask for confirmation and the language. The preview updates live, and options left at their default are kept out of the generated YAML. Per-cover options (`name`, `device_class`, `favorites` of one cover) are set in YAML; the editor keeps them.

### Minimal

```yaml
type: custom:cover-card
entity: cover.living_room_bay_window
```

```yaml
type: custom:cover-mini-card
area: living_room
```

### Full options

```yaml
type: custom:cover-card
title: Ground floor
area: living_room
entities:
  - cover.kitchen_shade
  - entity: cover.office_blind
    name: Office
    favorites:
      - name: Reading
        position: 15
        tilt: 45
      - name: Privacy
        position: 0
        tilt: 10
  - entity: cover.garage_door
    device_class: garage
favorites:
  - 0
  - 50
  - 100
show_controls: true
show_group_controls: true
show_tilt: true
show_favorites: true
open_time: sensor.covers_next_opening
close_time: sensor.covers_next_closing
open_condition: input_boolean.covers_auto_open
show_schedule: true
expanded: false
columns: 1
confirm: true
language: fr
```

```yaml
type: custom:cover-mini-card
title: Every shutter
entities:
  - cover.living_room_bay_window
  - cover.living_room_patio_door
  - cover.bedroom_curtains
favorites: [25, 75, my]        # my: the MY position of each Somfy motor (Overkiz)
zoom: true
```

### Options reference

| Option | Card | Default | Description |
|---|---|---|---|
| `entity` | both | — | One cover |
| `entities` | both | — | Covers: entity ids, or objects with `entity` and the per-cover options below |
| `area` | both | — | An area (its id or its name): every cover of the area is added, after `entity` and `entities` (hidden entities left out) |
| `title` | both | Cover name, area name or "Covers" | Card title |
| `illustration` | both | `true` | Illustrated header: the covers, large, in front of a quiet place, the state-colored icon. `false` shows the classic header (tinted icon, title, status chip) |
| `animations` | both | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | both | `auto` | Day or night picture of the illustrated header: `auto` (follows the Home Assistant theme: night with a dark theme, day with a light theme), `day` or `night` forces it |
| `room_type` | both | — | The place behind the covers of the illustrated header. Not set: the usual one, by kind of cover. A gate, a garage door or a pergola stays outdoors, whatever the room. `none`: a plain wall; or a room, with its walls, its floor and its furniture: `living`, `kitchen`, `dining`, `bedroom`, `kids`, `nursery`, `teen`, `guest`, `bathroom`, `toilets`, `hallway`, `entry`, `office`, `laundry`, `garage`, `workshop`, `cellar`, `attic`, `cinema`, `gym`, `games`, `loggia`, `veranda`, `terrace`, `garden`, `pool` |
| `show_title` | both | `true` | Show the title in the header |
| `show_subtitle` | both | `true` | Show the subtitle (kind of cover and area, or the number of covers and their average position) |
| `device_class` | both | Device class of each cover | Picture to draw for every cover: `shutter`, `hinged` (hinged shutters), `roof_shutter` (a roof window shutter), `blind`, `external_blind` (an external venetian blind, BSO), `shade`, `curtain`, `awning`, `window_awning` (a drop-arm window awning), `pergola`, `garage`, `garage_tilt` (an up-and-over garage door), `garage_roller` (a roller garage door), `gate`, `swing` (a swing gate), `barrier`, `door`, `window`, `damper`, `pool` (a pool cover in perspective) or `pool_top` (a pool cover seen from above) |
| `pedestrian` | both | The gate's own pedestrian button | Pedestrian opening of a gate: a position in % (`30`), or a `button`, `script` or `switch` to press; `false` removes the button. Unset, the card looks for a pedestrian button or switch on the gate's device |
| `light` | both | — | Light (or switch) of a pergola, its LED strip: drawn lit under the louvres while it is on |
| `invert` | both | `false` | Reverse the position axis for covers whose integration reports it the wrong way round (often awnings): the picture, the slider and the percentage use `100 − current_position`, and `set_cover_position` is sent reversed. Set per cover (in its `entities` object) or for the whole card. The Open / Stop / Close buttons are unchanged |
| `no_feedback` | both | `false` | For a cover that never reports its real state (a radio **RTS** motor and the like): at rest it is drawn and badged **closed**, since its open/closed state is only assumed. While it moves it still animates, and the Open / Stop / Close buttons stay enabled. Set per cover (in its `entities` object) or for the whole card. Covers that report a position are unaffected |
| `travel_time` | both | — | Seconds for a full course, closed to open (`20`): while the cover moves, the picture, the slider and the percentage follow the position estimated from the time since it started — for motors that report the position only once stopped (Somfy…) or never (`no_feedback`). A half-open cover closing with `travel_time: 10` slides down in 5 s; a position reported on the way restarts the estimate from it, the real position is shown again once it stops. Set per cover (in its `entities` object) or for the whole card |
| `expected` | both | — | **YAML only.** With a single cover: where it should be, to compare with where it is (see [Expected position](#expected-position)) |
| `speed` | both | Device default | Speed sent when opening, closing or moving a cover (buttons, group buttons, favorites, pedestrian position and slider): `slow`, `medium` (or `normal`) or `fast`. Only a cover that can change its speed gets it, when its `supported_speeds` attribute lists that speed (Somfy io motors through Overkiz: `slow` and `fast`); the others move as before. Needs a Home Assistant version whose *Open cover* action has a *Speed* field. Set per cover (in its `entities` object) or for the whole card |
| `favorites` | both | — | Favorite positions: numbers (a position in %), `my` (the **MY** position stored in a Somfy motor, read from the *My position* number Overkiz gives the cover: each cover goes to its own, and the button follows it when you change it; nothing for a cover that has none) or objects with `name`, `position` (a number or `my`) and/or `tilt`. With one cover they are its favorites; with several, they move every cover that can take them |
| `show_controls` | both | `true` | Open / Stop / Close buttons (and the tilt buttons) |
| `show_group_controls` | both | `true` | Open all / Stop / Close all buttons above the rows of several covers (on the mini card, in its detailed view) |
| `show_tilt` | both | `true` | Tilt slider and buttons, for the covers that support tilt |
| `show_favorites` | both | `true` | Favorite position buttons |
| `open_time` | both | — | Time of the next automatic opening: an entity whose state is a time (`07:42`, a template sensor or a time-only `input_datetime`: its next occurrence, today or tomorrow) or a date and time (a timestamp sensor, an `input_datetime` with a date), or a fixed time written as is (`"07:30"`). Shown as a tile with the closing one (see below); set per cover (in its `entities` object) or for the whole card — on a card of several covers, the card's schedule is shown once, above them |
| `close_time` | both | — | Time of the next automatic closing, same forms as `open_time` |
| `open_condition` | both | — | An on/off entity (`input_boolean`, `binary_sensor`, `schedule`…) telling whether the automatic opening will happen: while it is `off`, the opening is shown struck through as *skipped* (and is never the next one) |
| `close_condition` | both | — | Same as `open_condition`, for the automatic closing |
| `show_schedule` | both | `true` | Automatic schedule tiles (when `open_time` or `close_time` is set): the next action in the accent color with its countdown, one gone by dimmed, one skipped struck through |
| `center_value` | both | `false` | Centre the opening percentage (and its state line) under the picture instead of left-aligning it |
| `show_state` | both | `true` | Show the coloured dot and state text next to the opening percentage. `false` hides it (the folded row keeps showing the state) |
| `expanded` | both | `false` | Unfold every row of a card of several covers (otherwise click a row to unfold it; a click elsewhere folds it back) |
| `columns` | both | `1` | Layout of a card of several covers: `1` shows a foldable row per cover; `2` or `3` show the covers as a grid of unfolded tiles (picture and position slider, state, full-size Open / Stop / Close buttons, tilt and favorites) on that many columns, one per line when the card is too narrow. On the mini card it applies to its detailed view. In a Sections view, give the card enough width (12 columns for `2`) |
| `confirm` | both | Garage doors, gates and doors | Ask in a popup before opening, closing or moving a cover (buttons, group buttons, favorites and slider; Stop never asks). Unset, it asks when a garage door, a gate or a door is among the covers moved; `true` asks for every cover, `false` never |
| `zoom` | mini | `true` | Detail button at the top right of the mini card: it shows the full card's content (with the same options, all of them also set in the mini card's visual editor) and switches back to the compact view; a click outside the card also brings the compact view back. `false` removes the button |
| `language` | both | Auto | Force language: `fr`, `en`, `de`, `es`, `sr`, `sr-Latn`, `it`, `nl`, `pt`, `pl`, `ro`, `da`, `sv`, `bg`, `ru`, `uk`, `hu`, `sk`, `cs`, `sl`, `lv` or `el` (auto-detects from Home Assistant) |

Per-cover options, in an object of `entities`:

| Option | Description |
|---|---|
| `entity` | The cover (required) |
| `name` | Name shown instead of the friendly name |
| `device_class` | Picture of this cover (same values as above) |
| `no_feedback` | Draw this cover closed at rest when it reports no real state (a radio RTS motor); same as the card option above |
| `travel_time` | Seconds for a full course of this cover, to animate it while it moves (same as above) |
| `expected` | Where this cover should be (see [Expected position](#expected-position)) |
| `speed` | Speed of this cover: `slow`, `medium` or `fast` (same as above) |
| `pedestrian` | Pedestrian opening of this gate (same values as above) |
| `light` | Light of this pergola (same as above) |
| `favorites` | Favorite positions of this cover (same form as above), shown in its detail |
| `open_time`, `close_time`, `open_condition`, `close_condition` | Automatic schedule of this cover (same forms as above), shown in its detail; when it sets a time, it replaces the card's for this cover |

### Expected position

With `expected`, the card says whether a cover arrived where it should, without sending anything:

```yaml
type: custom:cover-card
entities:
  - entity: cover.living_room
    expected:
      entity: input_number.living_room_target   # a number from 0 to 100, as the card shows the position
      tolerance: 3                               # points, 3 by default
      delay: 30                                  # seconds after the cover stopped or the target changed, 30 by default
      pause: input_boolean.shutters_by_hand      # on: no comparison
```

| Mark | When |
|---|---|
| **As expected** | The position is within the tolerance |
| **Expected 50%** | It is further away, in amber |
| **Not checked** | The cover moves or stopped less than `delay` ago, its position is missing or only assumed (`no_feedback`, `assumed_state`), the target is no number, or `pause` is on |

`expected: input_number.living_room_target` is enough with the default values.

### Cover Overview options

```yaml
type: custom:cover-overview-card
area: living_room

# The covers of a list, in its order
type: custom:cover-overview-card
title: Front of the house
entities:
  - cover.bay_window
  - entity: cover.kitchen
    name: Kitchen
    device_class: hinged
    invert: true
```

| Option | Type | Default | Description |
|---|---|---|---|
| `area` | string | the whole home | The room whose devices are shown |
| `entities` | list | the ones found | The devices shown, in this order. An item is an entity id, or an object with `entity` and its options, which its unfolded card then has too: `name`, `hidden: true` (kept in the list, not shown), `device_class` (its picture), `invert`, `no_feedback`, `travel_time`, `favorites`, `confirm`… |
| `exclude` | list | | Devices left out of the ones found (YAML only) |
| `title` | string | the room's name | Card title |
| `sort` | string | `state`, or `config` with `entities` | `state` (the moving and open ones first), `config` (the order of the list) or `name`. The tiles keep their places for a minute after they moved or the card was touched, and while one is unfolded: never under a finger about to tap again. |
| `columns` | number | `2` | Tiles in a row, 1 to 4; one on a very narrow card |
| `fold` | boolean / `auto` | — | Folds the card on its header, with the button of the mini cards: `true` folded, `false` unfolded, `auto` unfolded when a cover is open or moving, or something is wrong. A single device then has the header of a list. Not set, nothing folds. **YAML only** |
| `illustration` | boolean | `true` | The illustrated header (`false`: the plain header) |
| `animations` | boolean | `true` | The animations and the transitions: `false` stops everything that moves in this card, as the reduced motion setting of the system does for all of them |
| `illustration_theme` | string | `auto` | `auto` (night with a dark theme), `day` or `night` |
| `room_type` | string | `default` | The room of the header, as on the other cards |
| `language` | string | Home Assistant's | The card's language |

## Screenshots

### Cover Card

One cover: its scene and position slider, the state, the buttons and its favorite positions (here `favorites: [25, 50, 75]`):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card.png" alt="cover card" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-dark.png" alt="cover card dark" width="420"> |

A venetian blind adds its tilt slider and buttons; favorites can set a position and a tilt together, and the one reached is lit:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-blind.png" alt="cover card with tilt" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-blind-dark.png" alt="cover card with tilt dark" width="420"> |

Every cover of an area (`area: living_room`): Open all / Stop / Close all, group favorites, and a foldable row per cover, the first one unfolded here:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-area.png" alt="cover card of an area" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-area-dark.png" alt="cover card of an area dark" width="420"> |

The same area as a grid of unfolded tiles (`columns: 2`): every cover keeps its picture slider and full-size buttons:

```yaml
type: custom:cover-card
area: living_room
columns: 2
```

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-columns.png" alt="cover card with a grid of tiles" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-columns-dark.png" alt="cover card with a grid of tiles dark" width="420"> |

A garage door, a gate or a door asks before it opens or closes, in a popup at the top of the card (here a garage door, which reports no position: its state is written in big):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-garage.png" alt="confirmation popup" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-garage-dark.png" alt="confirmation popup dark" width="420"> |

A swing gate: its two leaves narrow as they swing open on their hinges, dragged sideways along the rail under the picture; the gate's own pedestrian button is found on its device and shown next to Open:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-swing.png" alt="swing gate with its pedestrian button" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-swing-dark.png" alt="swing gate with its pedestrian button dark" width="420"> |

A barrier: its striped arm lifts on its pivot; it has no position, so the header pill tells its state:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-barrier.png" alt="barrier" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-barrier-dark.png" alt="barrier dark" width="420"> |

Hinged shutters: both leaves fold out on their hinges, dragged sideways along the rail under the picture:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-hinged.png" alt="hinged shutters" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-hinged-dark.png" alt="hinged shutters dark" width="420"> |

A window awning: its fabric unrolls from the cassette while its arms swing out, dragged down like an awning:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-window-awning.png" alt="window awning" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-window-awning-dark.png" alt="window awning dark" width="420"> |

An external venetian blind (BSO): its lamellae stack up with the position slider and turn with the tilt slider, the sun passing between them:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-external-blind.png" alt="external venetian blind" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-external-blind-dark.png" alt="external venetian blind dark" width="420"> |

A pool cover: its slats roll back over the water to the roller bench, an open cover shown as a warning:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-pool.png" alt="pool cover" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-pool-dark.png" alt="pool cover dark" width="420"> |

A bioclimatic pergola that only tilts: its louvres turn with the tilt slider, the louvres' angle as its value, the LED strip of its `light` lit under the frame:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-pergola.png" alt="pergola" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-pergola-dark.png" alt="pergola dark" width="420"> |

The automatic schedule (`open_time`, `close_time`): the opening of the day done and dimmed, the closing to come in the accent color with its countdown. Times follow Home Assistant's time format (12 or 24 hours):

```yaml
type: custom:cover-card
entity: cover.living_room_bay_window
open_time: sensor.bay_window_opening   # a timestamp sensor
close_time: sensor.bay_window_closing  # a template sensor giving "18:05"
```

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-schedule.png" alt="automatic schedule" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-schedule-dark.png" alt="automatic schedule dark" width="420"> |

The opening percentage and its state line centred beside the picture (`center_value: true`); the buttons keep the full width of the column:

```yaml
type: custom:cover-card
entity: cover.living_room_bay_window
center_value: true
```

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-centered.png" alt="centred opening percentage" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-centered-dark.png" alt="centred opening percentage dark" width="420"> |

An unavailable cover: red chip, greyed picture, disabled buttons and slider:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-unavailable.png" alt="unavailable cover" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/card-unavailable-dark.png" alt="unavailable cover dark" width="420"> |

### Cover Mini Card

A group at a glance: a thumbnail per cover with its position or state, and the buttons for all of them:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card.png" alt="cover mini card" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-dark.png" alt="cover mini card dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-room.png" alt="curtains in a bedroom, room_type: bedroom" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-room-dark.png" alt="curtains in a bedroom, room_type: bedroom, dark" width="400"> |

A single cover: its position and state, and its own buttons as round ones (here a swing gate, with its pedestrian opening):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-swing.png" alt="mini card of a swing gate" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-swing-dark.png" alt="mini card of a swing gate dark" width="400"> |

A barrier, hinged shutters and a pergola on their own (the pergola's tilt buttons on the mini card):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-barrier.png" alt="mini card of a barrier" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-barrier-dark.png" alt="mini card of a barrier dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-hinged.png" alt="mini card of hinged shutters" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-hinged-dark.png" alt="mini card of hinged shutters dark" width="400"> |

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-pergola.png" alt="mini card of a pergola" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-pergola-dark.png" alt="mini card of a pergola dark" width="400"> |

The automatic schedule on the mini card, with an opening turned off by its condition (`open_condition` at off, here a day off at home) shown as skipped:

```yaml
type: custom:cover-mini-card
entity: cover.living_room_bay_window
open_time: sensor.bay_window_next_opening
close_time: sensor.bay_window_closing
open_condition: input_boolean.covers_auto_open
```

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-schedule.png" alt="mini card with its automatic schedule" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-schedule-dark.png" alt="mini card with its automatic schedule dark" width="400"> |

Every kind of cover, each drawn with its own scene:

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-all.png" alt="every kind of cover" width="460"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-all-dark.png" alt="every kind of cover dark" width="460"> |

The detail button switches the mini card to the full card (a click outside the card brings the compact view back):

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-zoomed.png" alt="mini card zoomed in" width="420"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/mini-card-zoomed-dark.png" alt="mini card zoomed in dark" width="420"> |

### Animations

Each kind of cover moves its own way while it opens or closes, and settles back to a still picture once stopped. Every animation honours `prefers-reduced-motion`.

While a roller shutter closes, its aluminium slats roll down out of the box and the edge steps toward the sill; the knob of the slider pulses in the moving color.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/shutter-closing.gif" alt="Roller shutter closing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/shutter-closing-dark.gif" alt="Roller shutter closing dark" width="400"> |

Opening, the slats roll the other way and the edge climbs back into the box.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/shutter-opening.gif" alt="Roller shutter opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/shutter-opening-dark.gif" alt="Roller shutter opening dark" width="400"> |

A venetian blind lifts its tilted slats with the bottom rail; the slats keep the angle of the tilt.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/blind-opening.gif" alt="Venetian blind opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/blind-opening-dark.gif" alt="Venetian blind opening dark" width="400"> |

A roller shade unrolls its linen fabric; the weighted bottom bar sways a little as it goes.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/shade-closing.gif" alt="Roller shade closing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/shade-closing-dark.gif" alt="Roller shade closing dark" width="400"> |

Curtains draw aside on their rod, their folds swaying as they move.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/curtain-opening.gif" alt="Curtains opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/curtain-opening-dark.gif" alt="Curtains opening dark" width="400"> |

An awning unrolls its striped fabric over the window, the scalloped valance fluttering.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/awning-opening.gif" alt="Awning opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/awning-opening-dark.gif" alt="Awning opening dark" width="400"> |

A window awning swings its arms out, the front bar coming down and forward, its valance fluttering.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/window-awning-opening.gif" alt="Window awning opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/window-awning-opening-dark.gif" alt="Window awning opening dark" width="400"> |

A garage door rises section by section under the roof, while the warning lamp above it blinks.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/garage-opening.gif" alt="Garage door opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/garage-opening-dark.gif" alt="Garage door opening dark" width="400"> |

A sliding gate comes out from behind its pillar, warning lamp blinking.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/gate-closing.gif" alt="Sliding gate closing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/gate-closing-dark.gif" alt="Sliding gate closing dark" width="400"> |

A swing gate opens both leaves on their hinges, warning lamp blinking.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/swing-opening.gif" alt="Swing gate opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/swing-opening-dark.gif" alt="Swing gate opening dark" width="400"> |

A barrier lifts its arm, its red lamp blinking.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/barrier-opening.gif" alt="Barrier opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/barrier-opening-dark.gif" alt="Barrier opening dark" width="400"> |

Hinged shutters fold their two leaves out on their hinges.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/hinged-opening.gif" alt="Hinged shutters opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/hinged-opening-dark.gif" alt="Hinged shutters opening dark" width="400"> |

A roof window shutter rolls down over the glass, an external venetian blind stacks its lamellae up into its box.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/roof-shutter-closing.gif" alt="Roof window shutter closing" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/roof-shutter-closing-dark.gif" alt="Roof window shutter closing dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/external-blind-opening.gif" alt="External venetian blind opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/external-blind-opening-dark.gif" alt="External venetian blind opening dark" width="400"> |

An up-and-over garage door swings its leaf up, a roller garage door rolls its slats into the box, warning lamps blinking.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/garage-tilt-opening.gif" alt="Up-and-over garage door opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/garage-tilt-opening-dark.gif" alt="Up-and-over garage door opening dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/garage-roller-opening.gif" alt="Roller garage door opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/garage-roller-opening-dark.gif" alt="Roller garage door opening dark" width="400"> |

A pool cover rolls its slats back to the bench, in perspective or seen from above (`device_class: pool_top`).

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/pool-opening.gif" alt="Pool cover opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/pool-opening-dark.gif" alt="Pool cover opening dark" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/pool-top-opening.gif" alt="Pool cover seen from above opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/pool-top-opening-dark.gif" alt="Pool cover seen from above opening dark" width="400"> |

A pergola turns its louvres open, the sun coming in between them.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/pergola-opening.gif" alt="Pergola tilting open" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/pergola-opening-dark.gif" alt="Pergola tilting open dark" width="400"> |

A motorized door swings in, under its blinking lamp.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/door-opening.gif" alt="Door opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/door-opening-dark.gif" alt="Door opening dark" width="400"> |

A roof window tilts its sash out of the tiles, showing the opening beneath.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/window-opening.gif" alt="Roof window opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/window-opening-dark.gif" alt="Roof window opening dark" width="400"> |

A damper turns its blade edge-on and the air starts flowing through the duct.

| Light | Dark |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/damper-opening.gif" alt="Damper opening" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-cover-card/main/screenshots/damper-opening-dark.gif" alt="Damper opening dark" width="400"> |

## How it works

- **Position**: 0 % is closed and 100 % open, as in Home Assistant. The slider follows the moving edge of the picture: the top is open for what rises (shutter, blind, shade, garage door, and by convention door, roof window and damper), the bottom for an awning, the right for curtains, a sliding gate and a swing gate. The arrows of the Open / Close buttons (and of the automatic schedule) go the same way: up / down for what rises, down / up for an awning, right / left for a sliding gate and a pergola, expand / collapse for curtains, a swing gate and hinged shutters; the buttons always send `open_cover` / `close_cover`. A cover without `current_position` is drawn fully open or closed by its state, and half-way while it moves. Some integrations report the position the other way round (an awning that reads 100 % when retracted): set `invert` on that cover to mirror the picture, the slider and the percentage back. A cover that reports no real state at all (a radio RTS motor): set `no_feedback` on it to draw it closed at rest instead of trusting an assumed open.
- **Features**: buttons, sliders and favorites follow `supported_features` (open, close, set position, stop, and the four tilt features). A cover without `supported_features` (an old template cover) gets open, close and stop, plus position and tilt when it reports them.
- **Colors**: moving is blue, open is green (orange for a garage door, gate, door or window), closed is grey and unavailable red; the header and the summary take the state of the group.
- **Redraws**: the card is redrawn only when one of its covers changes, never while a slider is held.

## Development

```bash
npm install
npm run build        # bundles src/cover-card.js into dist/cover-card.js and its translation files
npm run check        # builds and checks the card (run in CI)
npm test             # unit tests (and the browser tests when Chromium is installed)
npm run screenshots  # renders the cards (and one GIF per animation, needs ffmpeg) with mock data into screenshots/
```

The source is split into ES modules under `src/` (entry `src/index.js`); `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from.

### Releasing

1. Bump `version` in `package.json` (and `package-lock.json`, with `npm install`)
2. Add a `## <version>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-cover-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog section as notes, and attaches `cover-card.js` and its translation files

## Translations

The cards auto-detect the language from your Home Assistant settings. English is in the card file; every other language is a small file next to it, loaded only when needed. Currently supported:

| Language | Code |
|---|---|
| English | `en` |
| Français | `fr` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (European; also used for `pt-BR`) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

Icons from [Material Design Icons](https://pictogrammers.com/library/mdi/) (Apache License 2.0). The pictures of the covers are drawn by the card.

## License

[MIT](https://github.com/juju35/ha-cover-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
