cmake_minimum_required(VERSION 3.20)
project(SHOHIN_WORLD LANGUAGES C CXX)

set(CMAKE_CXX_STANDARD 17)
set(CMAKE_CXX_STANDARD_REQUIRED ON)
set(PLATFORM Web CACHE STRING "" FORCE)
set(BUILD_EXAMPLES OFF CACHE BOOL "" FORCE)

include(FetchContent)
FetchContent_Declare(
  raylib
  GIT_REPOSITORY https://github.com/raysan5/raylib.git
  GIT_TAG 5.5
)
FetchContent_MakeAvailable(raylib)

add_executable(index src/main.cpp)
target_link_libraries(index PRIVATE raylib)
set_target_properties(index PROPERTIES SUFFIX ".html")

if(EMSCRIPTEN)
  target_link_options(index PRIVATE
    "-sUSE_GLFW=3"
    "-sASYNCIFY"
    "-sALLOW_MEMORY_GROWTH=1"
    "-sINITIAL_MEMORY=67108864"
    "-sMAXIMUM_MEMORY=536870912"
    "-sMIN_WEBGL_VERSION=2"
    "-sMAX_WEBGL_VERSION=2"
    "-sASSERTIONS=1"
    "--shell-file=${CMAKE_SOURCE_DIR}/shell.html"
  )
endif()
