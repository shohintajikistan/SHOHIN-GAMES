# Airport gameplay modules

Game logic is split by responsibility. Each module should export a factory or class and receive shared Three.js dependencies explicitly.

Planned modules:
- `aircraft/` — aircraft lifecycle, movement and flight states
- `buildings/` — building placement and interaction
- `terminals/` — terminal assembly, gates and passenger areas
- `ground/` — service vehicles and ground operations
- `environment/` — airport scenery and lighting

Visual models live under `assets/`; gameplay logic lives under `src/`. Keep the current `src/airport.js` entry point working while modules are migrated one at a time.
