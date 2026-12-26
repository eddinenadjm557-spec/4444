# SOVARION™ — World Hegemony

**A browser-based global grand-strategy simulation.**

SOVARION is an ambitious strategy game project about governing a nation and shaping a changing world. It combines national management, economics, diplomacy, research, public policy, and military strategy in one interactive simulation.

> **Project status:** Early development. Features and game data are prototypes and are not a representation of live real-world conditions.

## Vision

- Explore an interactive world map and inspect countries.
- Lead a nation through policy, public services, budgets, and national development.
- Manage production, trade, infrastructure, and research.
- Build diplomatic relationships, negotiate agreements, and form alliances.
- Organize land, air, and naval forces in an abstract strategy simulation.
- Experience a changing world through simulated events and news.
- Play solo against computer-controlled countries, with multiplayer planned for a later phase.

## First playable milestone

The initial browser prototype focuses on:
1. A responsive strategy command interface.
2. A world map with selectable countries.
3. A starter national dashboard for Algeria.
4. A turn-based monthly simulation loop.
5. Basic policy actions, economy indicators, and event feed.

## Run locally

This project is designed to run in a modern browser without a build step.

1. Download or clone this repository.
2. Open `index.html` in a modern browser.
3. Internet access is currently required for the map geography data and web fonts loaded from public CDNs.

## Technology

- HTML5
- CSS
- Vanilla JavaScript
- D3-geo and TopoJSON for map projection and geography rendering

## Development roadmap

- [x] Create project repository and initial product direction
- [x] Build responsive command-center interface
- [x] Add interactive world map and country selection
- [x] Add turn-based national simulation
- [ ] Expand economy, diplomacy, government, and research systems
- [ ] Add regional maps and detailed country profiles
- [x] Add local-browser save support
- [ ] Design multiplayer architecture

## Current country data panel

Selecting a country on the map or in the country directory now opens a national profile with its available Arabic/common and official names, ISO-3 code, capital, region, currencies, languages, population field, and the source dataset's independence classification. Population values currently come from the country metadata dataset and do not include a verified reference year in this prototype; the interface labels that limitation. Country metadata is distinct from the illustrative simulation indicators (budget, GDP, stability, approval, and power), which are not live official statistics.

## Political and global media prototype

- A political governance tab with illustrative decisions covering electoral reform, parliamentary dialogue, local administration, and judicial independence.
- A global news panel that queries the GDELT article index for politics, elections, diplomacy, parliaments, economic policy, climate/energy, crises, and human rights.
- Article cards show publisher metadata, available article images, publication/seen timestamps, and links to the original publisher. Related YouTube searches are provided as discovery links; videos are not hosted by this project.
- Headline narration uses the browser/device speech synthesis voices. Available languages and voice quality depend on the user's installed browser/OS voices. This is local text-to-speech, not a cloud AI voice service, and it does not translate article text.
- Live news requires an internet connection and may be unavailable due to provider limits, CORS, or network restrictions. News is external reporting, not verified game events. Always inspect the original source.

## World leadership and government reference

- The leadership module attempts to load the public Govpedia JSON dataset at `https://govpedia.org/data/govpedia.json`.
- It displays available heads of state, heads of government, political parties, cabinet members, government-system labels, source links, and per-country check dates/verification labels when supplied by the dataset.
- Parliament and election details are shown only when present in the source record; IPU Parline and official institutional links are provided for further verification.
- Leader portraits are not fabricated. A user-triggered lookup can request a possible Wikipedia page thumbnail; the result is explicitly marked as requiring identity verification.
- Institutional directory links include the UN, African Union, EU, Arab League, NATO, OIC, WTO, and IPU.
- Govpedia states that its data is reusable under CC BY 4.0 with attribution. Its own methodology distinguishes verified, sourced, disputed, and unverified claims; coverage and completeness vary by country. Always follow the linked official source for consequential facts.

## Abstract arms procurement and trade simulation

- The market includes broad equipment classes such as personal equipment, armoured vehicles, heavy vehicles, artillery, aircraft, helicopters, unmanned systems, naval platforms, air/missile defence, strategic systems, communications, cyber defence, logistics, training, and medical support.
- Players can buy/import, sell/export, manage inventory, and review a transaction log. Purchases debit the national game treasury; sales credit it.
- Prices, stock, and all transactions are fictional game values. A compliance confirmation is required for each transaction. No real-world supplier, weapon specification, manufacturing procedure, or operational use guidance is provided.

## Design principles

- Strategy-first gameplay rather than combat-only gameplay.
- Clear, readable interface on desktop and mobile.
- Transparent distinction between illustrative game data and verified real-world facts.
- Fictionalized simulation outcomes; no real-world operational weapon instructions.

## Contributing

The project is under active development. Issues and constructive suggestions are welcome.

## License

No open-source license has been selected yet. All rights are reserved by the repository owner unless a license is added later.


## Interactive World Force Command

- Six command screens: overview, land, air, naval, arsenal, and operations.
- Player force units can be selected from the world map, moved by dragging on the command panel, or sent toward a destination selected directly on the zoomable world map.
- Animated route lines, gradual movement, arrival events, readiness, exercises, logistics, relief orders, and a local event log.
- Player force flags follow the currently selected country.
- Equipment categories and purchase costs are fictional gameplay values; force positions are simulation markers, not real military deployments.
- This remains a local single-player prototype. Multiplayer servers, persistent online accounts, and verified live force inventories are not implemented.


## Operational realism systems (simulation)

The force-command prototype now models unit condition as separate gameplay variables: readiness, supply, maintenance, morale, experience, and fatigue. Movement duration depends on route distance and unit condition; movement consumes supply and increases fatigue, and an exhausted unit halts. Training improves experience modestly while consuming supply and increasing fatigue. Maintenance, resupply, and rest have distinct effects and costs. These values are fictional balancing parameters, not verified military statistics or real deployment data.


## Sourced country indicators

The national profile can request annual country indicators from the World Bank API: GDP (current US dollars), population, annual consumer-price inflation, unemployment, and life expectancy. Each available card shows its observation year and links directly to the World Bank API record. Values are not real-time; the latest year varies by indicator and country. These sourced indicators are kept separate from fictional game-economy values. Network access is required, and missing observations are shown as unavailable rather than fabricated.


## Global resources, mining and international institutions

- Added a dedicated resources and international governance screen, loaded as a modular browser subsystem.
- The mining simulation includes six resource categories (iron, copper, gold, phosphate, lithium, and rare-earth elements), fictional exploration sites, equipment purchasing, extraction cycles, stockpiles, exports, treasury costs, and a simplified environmental-impact score.
- Resource locations, reserve ratings, production quantities, and in-game prices are explicitly illustrative. They are not geological survey results, commercial reserve estimates, or live commodity prices.
- The equipment catalogue covers generic excavation, hauling, preliminary processing, geological survey, and environmental monitoring. It does not provide industrial operating instructions.
- The force movement panel reads the existing player force-command state and links players to the established map-based destination workflow. Force markers remain fictional simulation positions.
- The international directory links to official websites for the UN, UN Security Council, African Union, League of Arab States, European Union, WTO, IMF, World Bank, WHO, and OIC.
- A draft-resolution and voting mechanic creates fictional in-game outcomes. It is not connected to the UN or any real institution and has no legal effect.
- Selecting another country updates the mining screen's country context without asserting that the illustrative deposits exist there.


## Living World simulation layer

- Added a persistent local campaign clock with manual month stepping and optional 1×, 2×, 4×, and 8× automatic progression while the browser tab remains open.
- Added causal event chains for energy pressure, elections, drought, university discoveries, trade agreements, urban growth, and market volatility. Follow-up events are scheduled for later campaign months and apply linked changes to city services, employment, company health, education, innovation, preparedness, and soft power.
- Added fictional independent companies, city-service indicators, civil preparedness, university/innovation investment, cultural diplomacy, and an information-confidence panel.
- Player actions debit the existing national treasury through the game's shared economy API. The engine is connected to the existing monthly advance action.
- The generated companies, city indicators, causal events, and intelligence-style reports are fictional local simulation data. They are not live reporting, verified city statistics, real private-sector records, or real intelligence. The game tab must remain open for automatic time progression; state is saved locally in the browser.


## Global Arsenal

- Expanded the fictional procurement catalogue across land, air, naval, strategic warning and communications, cyber defence, logistics, maintenance, training, and medical support categories.
- Added a persistent national asset ledger with readiness, maintenance, fuel, crew training, personnel availability, abstract acquisition source and non-real logistics labels.
- Added maintenance, resupply, training, and stand-down actions, plus monthly upkeep effects linked to the campaign clock.
- All prices, stock quantities, readiness values, and locations are fictional gameplay abstractions; no operational weapon specifications, targeting guidance, real unit locations, or real procurement channels are included.


## World Command Map and Adaptive Graphics

- Added quick-access navigation from the strategic world map to force command, the national arsenal, diplomacy, the living-world simulation, global economy/research, and the command center.
- Added mouse-wheel zoom, drag panning, zoom-in/out/reset controls, and keyboard shortcuts (+ / - / 0) for the existing D3 world map.
- Exposed a map camera API for zooming and focusing a country by ISO code.
- Added user-selectable graphics preference presets (Low, Medium, High, Ultra), display target preferences (Auto, Full HD, QHD, 4K UHD), interface effects, and reduced-motion support. Settings persist in local browser storage.
- Important limitation: the current world map is a responsive SVG/D3 2D map. The resolution selector records a display target preference; it does not force native 4K rendering. Genuine photorealistic 3D terrain, PBR assets, animated 3D vehicles, province-level geographic data, and GPU performance profiling require a dedicated 3D renderer, licensed asset pipeline, and additional geographic data. They are not represented as completed features.
