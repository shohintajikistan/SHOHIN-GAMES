# SHOHIN ENGINE

Native Android 3D engine foundation for SHOHIN GAMES.

## Architecture
- C++20 core, Android NDK, CMake
- Vulkan renderer when supported; OpenGL ES 3.0 fallback
- GLM math, Jolt Physics, TinyGLTF (GLB/glTF), Dear ImGui developer tools
- Fixed-step simulation; render interpolation
- LOD, frustum culling, instancing, compressed textures and dynamic resolution

## Current milestone
This repository now contains the engine architecture and a browser-based visual arena preview. The preview is a design/prototyping build, not the native engine runtime. Native Android rendering, physics integration, GLB loading and APK packaging are subsequent implementation milestones.

## Build direction
Use Android Studio/Gradle with the Android NDK and CMake. Keep third-party dependencies pinned and build them for Android ABIs. Never assume Vulkan is available: query device support and select OpenGL ES 3.0 if Vulkan is unavailable.

## Performance baseline
- Fixed simulation step: 1/60 s
- Frame pacing: display-driven
- Dynamic resolution: adaptive render scale, bounded by device limits
- Asset streaming: load large textures and GLB assets incrementally
