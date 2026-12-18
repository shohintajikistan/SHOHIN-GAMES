#include "raylib.h"
#include <algorithm>
#include <cmath>
#include <string>

static constexpr int SCREEN_W = 1280;
static constexpr int SCREEN_H = 720;
static constexpr float WORLD_SIZE = 220.0f;

static float terrainHeight(float x, float z) {
    const float broad = 2.8f * std::sin(x * 0.025f) * std::cos(z * 0.021f);
    const float folds = 1.7f * std::sin((x + z) * 0.043f) + 1.2f * std::cos((x - z) * 0.035f);
    const float ridgeA = 15.0f * std::exp(-std::pow((x - 42.0f + 13.0f * std::sin(z * 0.012f)) / 19.0f, 2.0f));
    const float ridgeB = 10.0f * std::exp(-std::pow((x + 58.0f + 9.0f * std::cos(z * 0.018f)) / 16.0f, 2.0f));
    return broad + folds + ridgeA + ridgeB;
}

static Color groundColor(float h) {
    if (h > 12.0f) return Color{135, 139, 137, 255};
    if (h > 7.0f) return Color{126, 126, 105, 255};
    if (h > 3.0f) return Color{119, 133, 83, 255};
    return Color{105, 126, 72, 255};
}

static void drawTerrain(float centerX, float centerZ) {
    const int cells = 42;
    const float step = WORLD_SIZE / cells;
    const float startX = centerX - WORLD_SIZE * 0.5f;
    const float startZ = centerZ - WORLD_SIZE * 0.5f;
    for (int z = 0; z < cells; ++z) {
        for (int x = 0; x < cells; ++x) {
            const float x0 = startX + x * step;
            const float z0 = startZ + z * step;
            const float x1 = x0 + step;
            const float z1 = z0 + step;
            Vector3 a{x0, terrainHeight(x0, z0), z0};
            Vector3 b{x1, terrainHeight(x1, z0), z0};
            Vector3 c{x1, terrainHeight(x1, z1), z1};
            Vector3 d{x0, terrainHeight(x0, z1), z1};
            const float h = (a.y + b.y + c.y + d.y) * 0.25f;
            const Color col = groundColor(h);
            DrawTriangle3D(a, b, c, col);
            DrawTriangle3D(a, c, d, col);
        }
    }
}

static void drawRoad(float centerZ) {
    const float roadY = terrainHeight(0.0f, centerZ) + 0.22f;
    DrawCube({0.0f, roadY - 0.12f, centerZ}, 9.0f, 0.24f, WORLD_SIZE, Color{55, 61, 64, 255});
    for (float z = centerZ - WORLD_SIZE * 0.5f + 4.0f; z < centerZ + WORLD_SIZE * 0.5f; z += 13.0f) {
        DrawCube({0.0f, roadY + 0.025f, z}, 0.22f, 0.045f, 5.5f, Color{235, 220, 164, 255});
    }
    DrawCube({-4.65f, roadY + 0.015f, centerZ}, 0.18f, 0.04f, WORLD_SIZE, RAYWHITE);
    DrawCube({4.65f, roadY + 0.015f, centerZ}, 0.18f, 0.04f, WORLD_SIZE, RAYWHITE);
}

static void drawTree(float x, float z, float scale) {
    const float y = terrainHeight(x, z);
    DrawCylinder({x, y + 0.65f * scale, z}, 0.16f * scale, 0.22f * scale, 1.3f * scale, 7, Color{100, 68, 42, 255});
    DrawCylinder({x, y + 1.55f * scale, z}, 0.05f, 0.95f * scale, 1.65f * scale, 7, Color{39, 91, 54, 255});
    DrawCylinder({x, y + 2.35f * scale, z}, 0.0f, 0.67f * scale, 1.25f * scale, 7, Color{49, 108, 62, 255});
}

static void drawVillage() {
    for (int i = 0; i < 9; ++i) {
        const float x = -27.0f + (i % 3) * 8.5f;
        const float z = -20.0f + (i / 3) * 8.0f;
        const float y = terrainHeight(x, z);
        DrawCube({x, y + 1.0f, z}, 5.0f, 2.0f, 4.2f, Color{211, 194, 158, 255});
        DrawCube({x, y + 2.35f, z}, 5.8f, 0.8f, 5.0f, Color{115, 73, 53, 255});
        DrawCube({x + 0.6f, y + 0.55f, z + 2.13f}, 0.8f, 1.1f, 0.08f, Color{78, 54, 39, 255});
    }
}

int main() {
    SetConfigFlags(FLAG_MSAA_4X_HINT);
    InitWindow(SCREEN_W, SCREEN_H, "SHOHIN WORLD - Tajikistan");
    SetTargetFPS(60);
    DisableCursor();

    Vector3 player{0.0f, 0.0f, 58.0f};
    float yaw = 0.0f;
    float pitch = 0.28f;
    float distance = 30.0f;
    bool dragging = false;
    Vector2 previous = GetMousePosition();

    while (!WindowShouldClose()) {
        const float dt = std::min(GetFrameTime(), 0.04f);
        const Vector2 mouse = GetMousePosition();
        if (IsMouseButtonPressed(MOUSE_BUTTON_LEFT)) {
            dragging = true;
            previous = mouse;
        }
        if (IsMouseButtonReleased(MOUSE_BUTTON_LEFT)) dragging = false;
        if (dragging && IsMouseButtonDown(MOUSE_BUTTON_LEFT)) {
            const float dx = mouse.x - previous.x;
            const float dy = mouse.y - previous.y;
            if (mouse.x > GetScreenWidth() * 0.38f) {
                yaw -= dx * 0.006f;
                pitch = std::clamp(pitch + dy * 0.004f, -0.05f, 0.9f);
            }
            previous = mouse;
        }

        float forward = 0.0f;
        float sideways = 0.0f;
        if (IsKeyDown(KEY_W) || IsKeyDown(KEY_UP)) forward += 1.0f;
        if (IsKeyDown(KEY_S) || IsKeyDown(KEY_DOWN)) forward -= 1.0f;
        if (IsKeyDown(KEY_D) || IsKeyDown(KEY_RIGHT)) sideways += 1.0f;
        if (IsKeyDown(KEY_A) || IsKeyDown(KEY_LEFT)) sideways -= 1.0f;
        const float speed = 24.0f * dt;
        player.x += (std::sin(yaw) * forward + std::cos(yaw) * sideways) * speed;
        player.z += (std::cos(yaw) * forward - std::sin(yaw) * sideways) * speed;
        player.y = terrainHeight(player.x, player.z);

        if (IsKeyPressed(KEY_EQUAL) || IsKeyPressed(KEY_KP_ADD)) distance = std::max(10.0f, distance - 3.0f);
        if (IsKeyPressed(KEY_MINUS) || IsKeyPressed(KEY_KP_SUBTRACT)) distance = std::min(65.0f, distance + 3.0f);

        Camera3D camera{};
        camera.position = {
            player.x - std::sin(yaw) * std::cos(pitch) * distance,
            player.y + 4.0f + std::sin(pitch) * distance,
            player.z - std::cos(yaw) * std::cos(pitch) * distance
        };
        camera.target = {player.x, player.y + 2.0f, player.z};
        camera.up = {0.0f, 1.0f, 0.0f};
        camera.fovy = 58.0f;
        camera.projection = CAMERA_PERSPECTIVE;

        BeginDrawing();
        ClearBackground(Color{151, 199, 229, 255});
        BeginMode3D(camera);
        DrawPlane({player.x, -1.0f, player.z}, {500.0f, 500.0f}, Color{91, 111, 72, 255});
        drawTerrain(player.x, player.z);
        drawRoad(player.z);
        drawVillage();
        for (int i = 0; i < 26; ++i) {
            const float x = player.x + std::sin(i * 17.31f) * (18.0f + (i % 5) * 7.0f);
            const float z = player.z + std::cos(i * 9.17f) * (25.0f + (i % 4) * 9.0f);
            if (std::abs(x - player.x) > 7.0f) drawTree(x, z, 0.65f + (i % 4) * 0.16f);
        }
        DrawSphere({player.x, player.y + 1.0f, player.z}, 0.45f, Color{34, 145, 218, 255});
        EndMode3D();

        DrawRectangle(14, 14, 238, 66, Fade(Color{4, 18, 34, 255}, 0.82f));
        DrawText("SHOHIN WORLD", 27, 24, 20, RAYWHITE);
        DrawText("TAJIKISTAN  |  C++ / RAYLIB", 28, 51, 10, Color{160, 206, 235, 255});
        DrawRectangle(14, GetScreenHeight() - 48, 320, 34, Fade(Color{4, 18, 34, 255}, 0.78f));
        DrawText("DRAG: LOOK   WASD / ARROWS: MOVE   +/-: ZOOM", 24, GetScreenHeight() - 38, 10, RAYWHITE);
        DrawFPS(GetScreenWidth() - 88, 18);
        EndDrawing();
    }

    CloseWindow();
    return 0;
}
