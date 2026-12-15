#include "engine.hpp"

namespace shohin {
void Engine::initialize() {
    // Renderer/device selection and subsystem startup are implemented in native milestones.
}
void Engine::tick(double frameSeconds) {
    simulation_.advance(frameSeconds, [] {
        // Physics world step will be connected to Jolt here.
    });
}
}
