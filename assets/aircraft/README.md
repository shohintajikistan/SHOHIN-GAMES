# Aircraft assets

Place each aircraft model in its own subfolder. Preferred format: optimized GLB (glTF 2.0).

Example:
- `aircraft/a320/model.glb`
- `aircraft/a320/textures/`
- `aircraft/b737/model.glb`

Keep models mobile-friendly: compressed textures, sensible polygon counts, and shared materials where possible. Aircraft logic stays in `src/airport/aircraft/`; this folder is for visual assets only.
