#include <algorithm>
#include <cmath>

namespace {
struct FlightState {
  float x = 0.0f;
  float y = 0.0f;
  float z = -420.0f;
  float heading = 0.0f;
  float speed = 0.0f;
  float throttle = 0.0f;
  float pitch = 0.0f;
  float roll = 0.0f;
  float fuel = 100.0f;
  float money = 2500.0f;
  int flights = 0;
  int phase = 0; // 0 parked, 1 taxi/takeoff, 2 airborne, 3 landing
};
FlightState s;
float clampf(float v, float lo, float hi) { return std::max(lo, std::min(hi, v)); }
}

extern "C" {
void airport_reset() { s = FlightState{}; }
void airport_step(float dt, float throttle, float steer, float pitchInput, int brake) {
  dt = clampf(dt, 0.0f, 0.05f);
  s.throttle = clampf(throttle, 0.0f, 1.0f);
  const float targetSpeed = s.throttle * 92.0f;
  const float acceleration = (targetSpeed - s.speed) * (brake ? 2.7f : 0.72f);
  s.speed = clampf(s.speed + acceleration * dt, 0.0f, 105.0f);
  s.heading += steer * (0.18f + s.speed * 0.0025f) * dt;
  s.roll += (steer * 0.32f - s.roll) * dt * 3.0f;
  s.pitch += (pitchInput * 0.34f - s.pitch) * dt * 2.2f;
  if (s.phase < 2 && s.speed > 62.0f) s.phase = 1;
  if (s.phase < 2 && s.speed > 76.0f && s.pitch > 0.08f) {
    s.phase = 2;
    s.flights += 1;
    s.money += 450.0f;
  }
  if (s.phase == 2 && s.speed < 38.0f && s.y < 2.0f) s.phase = 3;
  const float forward = std::cos(s.heading) * s.speed;
  s.x += std::sin(s.heading) * s.speed * dt;
  s.z += forward * dt;
  if (s.phase == 2) {
    s.y += (s.pitch * s.speed * 0.42f - 1.4f) * dt;
    s.y = clampf(s.y, 2.0f, 1800.0f);
  } else {
    s.y += (0.0f - s.y) * dt * 4.0f;
    if (s.y < 0.08f) s.y = 0.0f;
  }
  s.fuel = clampf(s.fuel - s.throttle * dt * 0.0018f, 0.0f, 100.0f);
}
float airport_x() { return s.x; }
float airport_y() { return s.y; }
float airport_z() { return s.z; }
float airport_heading() { return s.heading; }
float airport_speed() { return s.speed; }
float airport_roll() { return s.roll; }
float airport_pitch() { return s.pitch; }
float airport_fuel() { return s.fuel; }
float airport_money() { return s.money; }
int airport_flights() { return s.flights; }
int airport_phase() { return s.phase; }
}
