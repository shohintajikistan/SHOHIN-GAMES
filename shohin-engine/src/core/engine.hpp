#pragma once
#include "fixed_timestep.hpp"

namespace shohin {
class Engine {
public:
    void initialize();
    void tick(double frameSeconds);
private:
    FixedTimestep simulation_{1.0 / 60.0};
};
}
