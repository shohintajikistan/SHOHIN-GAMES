#pragma once
#include <algorithm>
#include <functional>

namespace shohin {
class FixedTimestep {
public:
    explicit FixedTimestep(double step) : step_(step) {}
    template<class StepFn>
    void advance(double frameSeconds, StepFn&& stepFn) {
        accumulator_ += std::clamp(frameSeconds, 0.0, 0.25);
        while (accumulator_ >= step_) {
            stepFn();
            accumulator_ -= step_;
        }
    }
    double interpolation() const { return accumulator_ / step_; }
private:
    double step_;
    double accumulator_{0.0};
};
}
