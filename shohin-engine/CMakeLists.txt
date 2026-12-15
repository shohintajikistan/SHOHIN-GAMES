cmake_minimum_required(VERSION 3.22.1)
project(shohin_engine LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 20)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(CMAKE_CXX_EXTENSIONS OFF)

add_library(shohin_engine SHARED
    src/main.cpp
    src/core/engine.cpp
    src/core/fixed_timestep.cpp
)

target_include_directories(shohin_engine PRIVATE src)
target_compile_options(shohin_engine PRIVATE -Wall -Wextra -Wpedantic)

if(ANDROID)
    find_library(android-lib android REQUIRED)
    find_library(log-lib log REQUIRED)
    target_link_libraries(shohin_engine PRIVATE ${android-lib} ${log-lib})
endif()

# Third-party libraries are added as pinned submodules/subdirectories in later milestones:
# GLM, Jolt Physics, TinyGLTF, Dear ImGui.
