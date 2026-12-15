#include "core/engine.hpp"

#if defined(__ANDROID__)
#include <android/log.h>
#define SHOHIN_LOGI(...) __android_log_print(ANDROID_LOG_INFO, "SHOHIN_ENGINE", __VA_ARGS__)
#else
#include <cstdio>
#define SHOHIN_LOGI(...) std::printf(__VA_ARGS__)
#endif

extern "C" {
#if defined(__ANDROID__)
__attribute__((visibility("default")))
#endif
void shohin_engine_start() {
    shohin::Engine engine;
    engine.initialize();
    SHOHIN_LOGI("SHOHIN ENGINE core initialized");
}
}
