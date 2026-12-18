#include "raylib.h"
#include "rlgl.h"
#include <algorithm>
#include <cmath>
#include <vector>

static constexpr int SW=1280, SH=720;
static constexpr float SH_PI=3.14159265f;
static float clampf(float v,float a,float b){return std::max(a,std::min(b,v));}
static float hash2(int x,int z){
 unsigned int n=(unsigned int)(x*374761393u+z*668265263u);
 n=(n^(n>>13))*1274126177u; n^=n>>16;
 return (n&0x00ffffff)/16777215.0f;
}
static float heightAt(float,float){return 0.0f;}
static void drawTerrain(float px,float pz){
 DrawPlane({px,-.15f,pz},{12000,12000},Color{91,151,76,255});
 // Gentle grass variation as broad, low-contrast fields.
 for(int i=-5;i<=5;i++){
  float z=pz+i*420.0f;
  DrawCube({px+((i%2)?260.0f:-260.0f),-.08f,z},3600,.04f,2.0f,Color{97,157,81,255});
 }
}
static void drawRunway(float pz){
 // One very long, straight airport runway, aligned with the flight direction.
 const float centerX=0.0f, width=86.0f, start=pz-5200.0f, finish=pz+5200.0f;
 DrawCube({centerX,.04f,pz},width,.18f,10400.0f,Color{48,54,61,255});
 // Concrete shoulders and crisp edge lines.
 DrawCube({-width*.56f,.035f,pz},9,.12f,10400.0f,Color{119,126,128,255});
 DrawCube({ width*.56f,.035f,pz},9,.12f,10400.0f,Color{119,126,128,255});
 DrawCube({-width*.46f,.15f,pz},.8f,.025f,10360.0f,Color{239,239,225,255});
 DrawCube({ width*.46f,.15f,pz},.8f,.025f,10360.0f,Color{239,239,225,255});
 // Centerline dashes and runway threshold bars.
 for(float z=start+90;z<finish-90;z+=115)
  DrawCube({0,.155f,z},1.25f,.025f,58,Color{246,246,235,255});
 for(int side=-1;side<=1;side+=2){
  for(int i=0;i<8;i++)
   DrawCube({side*(8.0f+i*8.0f),.16f,pz-5000.0f+side*0.0f},3.2f,.03f,55,Color{246,246,235,255});
  for(int i=0;i<8;i++)
   DrawCube({side*(8.0f+i*8.0f),.16f,pz+5000.0f},3.2f,.03f,55,Color{246,246,235,255});
 }
 // Runway number and threshold end bars remain visible near the start.
 for(int i=-3;i<=3;i++)
  DrawCube({i*9.0f,.17f,pz-4750.0f},4.0f,.03f,48,Color{246,246,235,255});
}
static void scenery(float,float){}
static void clouds(float px,float pz){
 for(int i=0;i<24;i++){
  int gx=(int)std::floor(px/260),gz=(int)std::floor(pz/260);
  int ix=gx-5+(i%6),iz=gz-3+(i/6);
  float h=hash2(ix+301,iz-177),x=ix*260+h*130,z=iz*260+hash2(ix,iz+5)*100;
  float y=260+hash2(ix+12,iz+19)*90,s=22+hash2(ix-4,iz+7)*25;
  Color c{244,249,252,235};
  DrawSphere({x,y,z},s,c);DrawSphere({x+s*.78f,y+s*.12f,z+s*.08f},s*.72f,c);
  DrawSphere({x-s*.72f,y+s*.05f,z-s*.1f},s*.66f,c);
  DrawSphere({x+s*.1f,y+s*.38f,z},s*.68f,c);
 }
}
static void plane(Vector3 p,float yaw,float pitch,float roll){
 rlPushMatrix();
 rlTranslatef(p.x,p.y,p.z);rlRotatef(yaw*RAD2DEG,0,1,0);rlRotatef(-pitch*RAD2DEG,1,0,0);rlRotatef(-roll*RAD2DEG,0,0,1);
 Color body{207,218,222,255},wing{183,196,202,255},glass{35,82,105,255};
 DrawCylinderEx({0,-.12f,-6.8f},{0,-.12f,5.5f},.42f,.12f,12,body);
 DrawSphere({0,-.08f,-5.8f},.43f,body);
 DrawSphere({0,.02f,-3.9f},.43f,glass);
 DrawCube({0,-.1f,-.3f},17,.18f,2.1f,wing);
 DrawCube({0,.05f,4.8f},5.2f,.14f,1.05f,wing);
 DrawCube({0,.55f,4.6f},.18f,1.25f,1.15f,wing);
 DrawCube({0,-.02f,6.3f},.12f,.12f,1.1f,Color{190,40,35,255});
 rlPopMatrix();
}
static bool inside(Vector2 p,Rectangle r){return CheckCollisionPointRec(p,r);}
int main(){
 SetConfigFlags(FLAG_MSAA_4X_HINT|FLAG_VSYNC_HINT);InitWindow(SW,SH,"SHOHIN WORLD - Flight");SetTargetFPS(60);
 Vector3 pos{0,125,0};float yaw=0,pitch=.02f,roll=0,speed=72,throttle=.55f,camYaw=0,camPitch=.18f;
 Vector3 camPos{0,145,-42};bool dragging=false;Vector2 prev=GetMousePosition();
 while(!WindowShouldClose()){
  float dt=std::min(GetFrameTime(),.033f);
  Vector2 pointer=GetMousePosition();bool touch=GetTouchPointCount()>0;
  if(touch)pointer=GetTouchPosition(0);
  Rectangle left{26,SH-154,112,112},right{SW-138,SH-154,112,112},up{SW-265,SH-154,112,112},down{SW-265,SH-70,112,52};
  bool leftHeld=IsKeyDown(KEY_A)||IsKeyDown(KEY_LEFT)||(touch&&inside(pointer,left));
  bool rightHeld=IsKeyDown(KEY_D)||IsKeyDown(KEY_RIGHT)||(touch&&inside(pointer,right));
  bool upHeld=IsKeyDown(KEY_W)||IsKeyDown(KEY_UP)||(touch&&inside(pointer,up));
  bool downHeld=IsKeyDown(KEY_S)||IsKeyDown(KEY_DOWN)||(touch&&inside(pointer,down));
  float turn=(rightHeld?1.0f:0.0f)-(leftHeld?1.0f:0.0f);
  float climb=(upHeld?1.0f:0.0f)-(downHeld?1.0f:0.0f);
  if(IsKeyDown(KEY_LEFT_SHIFT))throttle=clampf(throttle+dt*.24f,0,1);
  if(IsKeyDown(KEY_LEFT_CONTROL))throttle=clampf(throttle-dt*.24f,0,1);
  speed+=((35+throttle*105)-speed)*dt*.11f;
  roll+=(turn*.78f-roll)*dt*2.4f;
  yaw+=std::sin(roll)*dt*(.32f+speed*.004f);
  pitch=clampf(pitch+climb*dt*.48f,-.42f,.48f);
  float lift=(speed-45)*.23f;
  pos.y+=(std::sin(pitch)*speed+lift-5.8f)*dt;
  pos.x+=std::sin(yaw)*std::cos(pitch)*speed*dt;
  pos.z+=std::cos(yaw)*std::cos(pitch)*speed*dt;
  pos.y=std::max(18.0f,pos.y);
  if(IsMouseButtonPressed(MOUSE_BUTTON_LEFT)&&!touch){dragging=true;prev=pointer;}
  if(IsMouseButtonReleased(MOUSE_BUTTON_LEFT))dragging=false;
  if(dragging&&IsMouseButtonDown(MOUSE_BUTTON_LEFT)){camYaw-=(pointer.x-prev.x)*.004f;camPitch=clampf(camPitch+(pointer.y-prev.y)*.003f,-.15f,.72f);prev=pointer;}
  float cy=yaw+camYaw,cp=camPitch;
  Vector3 target{pos.x,pos.y+2,pos.z};
  Vector3 desired{pos.x-std::sin(cy)*std::cos(cp)*48,pos.y+12+std::sin(cp)*48,pos.z-std::cos(cy)*std::cos(cp)*48};
  camPos.x+=(desired.x-camPos.x)*dt*2.8f;camPos.y+=(desired.y-camPos.y)*dt*2.8f;camPos.z+=(desired.z-camPos.z)*dt*2.8f;
  Camera3D cam{};cam.position=camPos;cam.target=target;cam.up={0,1,0};cam.fovy=62;cam.projection=CAMERA_PERSPECTIVE;
  BeginDrawing();
  DrawRectangleGradientV(0,0,SW,SH,Color{45,126,190,255},Color{189,220,235,255});
  DrawCircleGradient(SW-175,112,84,Color{255,250,224,255},Color{255,225,164,0});
  BeginMode3D(cam);
  drawTerrain(pos.x,pos.z);drawRunway(pos.z);clouds(pos.x,pos.z);
  plane(pos,yaw,pitch,roll);
  EndMode3D();
  DrawRectangle(15,14,292,76,Fade(Color{5,16,28,255},.78f));
  DrawText("SHOHIN WORLD",29,25,24,RAYWHITE);DrawText("FLAT AIRFIELD  /  LONG STRAIGHT RUNWAY",30,57,12,Color{190,220,236,255});
  DrawRectangle(15,100,210,64,Fade(Color{5,16,28,255},.72f));
  DrawText(TextFormat("SPEED  %03.0f km/h",speed*3.6f),28,111,18,RAYWHITE);
  DrawText(TextFormat("ALTITUDE  %.0f m",pos.y),28,137,14,Color{190,220,236,255});
  DrawRectangle(15,SH-48,420,32,Fade(Color{5,16,28,255},.75f));
  DrawText("TOUCH: LEFT / RIGHT BANK  |  UP / DOWN PITCH",25,SH-39,11,RAYWHITE);
  DrawCircleV({left.x+left.width/2,left.y+left.height/2},53,Fade(Color{13,33,49,255},.48f));
  DrawCircleV({right.x+right.width/2,right.y+right.height/2},53,Fade(Color{13,33,49,255},.48f));
  DrawCircleV({up.x+up.width/2,up.y+up.height/2},53,Fade(Color{13,33,49,255},.48f));
  DrawCircleV({down.x+down.width/2,down.y+down.height/2},26,Fade(Color{13,33,49,255},.48f));
  DrawText("<",left.x+39,left.y+27,48,RAYWHITE);DrawText(">",right.x+38,right.y+27,48,RAYWHITE);
  DrawText("^",up.x+35,up.y+28,48,RAYWHITE);DrawText("v",down.x+17,down.y+8,28,RAYWHITE);
  DrawFPS(SW-85,18);
  EndDrawing();
 }
 CloseWindow();return 0;
}