#include "raylib.h"
#include <algorithm>
#include <cmath>

static constexpr int SW=1280, SH=720;
static constexpr float TILE=210.0f, PI=3.14159265f;

static float noise(float x,float z){
 return .5f*std::sin(x*.018f+std::sin(z*.011f)*1.7f)+.3f*std::sin(z*.034f+x*.009f)+.2f*std::cos((x+z)*.052f);
}
static float heightAt(float x,float z){
 float v=2.0f*noise(x,z);
 float a=31.0f*std::exp(-std::pow((x-53.0f+18.0f*std::sin(z*.006f))/29.0f,2.0f));
 float b=25.0f*std::exp(-std::pow((x+66.0f+15.0f*std::cos(z*.008f))/25.0f,2.0f));
 float c=17.0f*std::exp(-std::pow((x-4.0f+11.0f*std::sin(z*.013f))/18.0f,2.0f));
 float rock=2.4f*std::sin(x*.12f)*std::cos(z*.105f)*(.3f+std::abs(noise(x*1.7f,z*1.7f)));
 return v+a+b+c+rock;
}
static Color terrainColor(float h,float x,float z){
 float v=noise(x*1.8f,z*1.8f)*9.0f;
 if(h>27)return Color{220,226,225,255};
 if(h>20)return Color{150,151,143,255};
 if(h>12)return Color{128,125,111,255};
 if(h>6)return Color{116,126,88,255};
 return Color{(unsigned char)(104+v),(unsigned char)(125+v),(unsigned char)(76+v),255};
}
static void tri(Vector3 a,Vector3 b,Vector3 c,Color col){DrawTriangle3D(a,b,c,col);}
static void drawTerrain(float cx,float cz){
 const int n=66; const float step=TILE/n,sx=cx-TILE*.5f,sz=cz-TILE*.5f;
 for(int z=0;z<n;z++)for(int x=0;x<n;x++){
  float x0=sx+x*step,z0=sz+z*step,x1=x0+step,z1=z0+step;
  Vector3 a{x0,heightAt(x0,z0),z0},b{x1,heightAt(x1,z0),z0},c{x1,heightAt(x1,z1),z1},d{x0,heightAt(x0,z1),z1};
  Color col=terrainColor((a.y+b.y+c.y+d.y)*.25f,(x0+x1)*.5f,(z0+z1)*.5f);
  tri(a,b,c,col);tri(a,c,d,col);
 }
}
static float roadX(float z){return 7.5f*std::sin(z*.012f)+3.0f*std::sin(z*.031f);}
static void drawRoad(float cz){
 const float start=cz-TILE*.5f,end=cz+TILE*.5f,step=2.2f,half=5.2f;
 for(float z=start;z<end;z+=step){
  float z2=std::min(z+step,end),x=roadX(z),x2=roadX(z2),dx=x2-x,dz=z2-z;
  float len=std::sqrt(dx*dx+dz*dz),nx=dz/len,nz=-dx/len;
  float y1=heightAt(x,z)+.2f,y2=heightAt(x2,z2)+.2f;
  Vector3 a{x+nx*half,y1,z+nz*half},b{x-nx*half,y1,z-nz*half},c{x2-nx*half,y2,z2-nz*half},d{x2+nx*half,y2,z2+nz*half};
  tri(a,b,c,Color{48,54,59,255});tri(a,c,d,Color{48,54,59,255});
  if(std::fmod(std::abs(z),13.0f)<step){
   Vector3 m1{x+nx*.13f,y1+.035f,z+nz*.13f},m2{x-nx*.13f,y1+.035f,z-nz*.13f},m3{x2-nx*.13f,y2+.035f,z2-nz*.13f},m4{x2+nx*.13f,y2+.035f,z2+nz*.13f};
   tri(m1,m2,m3,Color{239,222,167,255});tri(m1,m3,m4,Color{239,222,167,255});
  }
  DrawLine3D({x+nx*half,y1+.04f,z+nz*half},{x2+nx*half,y2+.04f,z2+nz*half},Color{223,218,197,255});
  DrawLine3D({x-nx*half,y1+.04f,z-nz*half},{x2-nx*half,y2+.04f,z2-nz*half},Color{223,218,197,255});
 }
}
static void pine(float x,float z,float s){
 float y=heightAt(x,z);
 DrawCylinder({x,y+.55f*s,z},.13f*s,.19f*s,1.1f*s,7,Color{91,61,39,255});
 DrawCylinder({x,y+1.2f*s,z},.02f,.72f*s,1.45f*s,7,Color{32,78,48,255});
 DrawCylinder({x,y+1.85f*s,z},0,.55f*s,1.25f*s,7,Color{42,99,57,255});
 DrawCylinder({x,y+2.4f*s,z},0,.34f*s,.85f*s,7,Color{55,112,66,255});
}
static void tree(float x,float z,float s){
 float y=heightAt(x,z);
 DrawCylinder({x,y+.8f*s,z},.18f*s,.24f*s,1.6f*s,7,Color{103,70,43,255});
 DrawSphere({x,y+2*s,z},1.05f*s,Color{50,105,54,255});
 DrawSphere({x-.55f*s,y+1.85f*s,z+.2f*s},.68f*s,Color{59,119,61,255});
 DrawSphere({x+.55f*s,y+2*s,z-.1f*s},.7f*s,Color{43,94,49,255});
}
static void house(float x,float z,float s,int k){
 float y=heightAt(x,z),w=3.2f*s,d=2.8f*s;
 Color wall=k%2?Color{205,190,159,255}:Color{190,177,146,255};
 DrawCube({x,y+.95f*s,z},w,1.9f*s,d,wall);
 DrawCube({x,y+2.02f*s,z},w+.35f*s,.25f*s,d+.35f*s,Color{112,73,52,255});
 DrawCube({x,y+2.28f*s,z},w*.58f,.5f*s,d*.58f,Color{128,83,58,255});
 DrawCube({x+.5f*s,y+.55f*s,z+d*.5f+.03f},.58f*s,1.05f*s,.08f,Color{72,49,36,255});
 for(int side=-1;side<=1;side+=2)DrawCube({x+side*w*.27f,y+1.3f*s,z+d*.5f+.035f},.48f*s,.48f*s,.07f,Color{91,151,174,255});
}
static void distantPeaks(float px,float pz){
 for(int i=0;i<22;i++){
  float a=(float)i/22*2*PI,r=185.0f+(i%4)*13.0f,x=px+std::cos(a)*r,z=pz+std::sin(a)*r,h=34.0f+(i*17%31);
  DrawCylinder({x,h*.48f,z},1.5f,h*.55f,h,7,Color{117,126,128,255});
  DrawCylinder({x,h*.91f,z},0,h*.24f,h*.25f,7,Color{211,218,218,255});
 }
}
static void cloud(float x,float y,float z,float s){
 Color c{245,249,251,215};
 DrawSphere({x,y,z},s,c);DrawSphere({x+s*.8f,y+.25f*s,z},s*.78f,c);DrawSphere({x-s*.75f,y+.12f*s,z+.1f*s},s*.7f,c);
}
int main(){
 SetConfigFlags(FLAG_MSAA_4X_HINT);InitWindow(SW,SH,"SHOHIN WORLD | Tajikistan");SetTargetFPS(60);
 Vector3 player{0,0,62};float yaw=0,pitch=.27f,distance=42;bool dragging=false;Vector2 prev=GetMousePosition();
 while(!WindowShouldClose()){
  float dt=std::min(GetFrameTime(),.04f);Vector2 mouse=GetMousePosition();
  if(IsMouseButtonPressed(MOUSE_BUTTON_LEFT)){dragging=true;prev=mouse;}
  if(IsMouseButtonReleased(MOUSE_BUTTON_LEFT))dragging=false;
  if(dragging&&IsMouseButtonDown(MOUSE_BUTTON_LEFT)){float dx=mouse.x-prev.x,dy=mouse.y-prev.y;yaw-=dx*.005f;pitch=std::clamp(pitch+dy*.0035f,-.08f,.78f);prev=mouse;}
  float f=0,s=0;
  if(IsKeyDown(KEY_W)||IsKeyDown(KEY_UP))f+=1;if(IsKeyDown(KEY_S)||IsKeyDown(KEY_DOWN))f-=1;
  if(IsKeyDown(KEY_D)||IsKeyDown(KEY_RIGHT))s+=1;if(IsKeyDown(KEY_A)||IsKeyDown(KEY_LEFT))s-=1;
  float v=31*dt;player.x+=(std::sin(yaw)*f+std::cos(yaw)*s)*v;player.z+=(std::cos(yaw)*f-std::sin(yaw)*s)*v;player.y=heightAt(player.x,player.z);
  if(IsKeyPressed(KEY_EQUAL)||IsKeyPressed(KEY_KP_ADD))distance=std::max(13.0f,distance-4);
  if(IsKeyPressed(KEY_MINUS)||IsKeyPressed(KEY_KP_SUBTRACT))distance=std::min(95.0f,distance+4);
  Camera3D cam{};cam.position={player.x-std::sin(yaw)*std::cos(pitch)*distance,player.y+5+std::sin(pitch)*distance,player.z-std::cos(yaw)*std::cos(pitch)*distance};
  cam.target={player.x,player.y+2,player.z};cam.up={0,1,0};cam.fovy=55;cam.projection=CAMERA_PERSPECTIVE;
  BeginDrawing();DrawRectangleGradientV(0,0,SW,SH,Color{91,157,203,255},Color{207,222,225,255});
  DrawCircleGradient(SW-175,120,54,Color{255,244,202,230},Color{255,221,163,0});
  BeginMode3D(cam);DrawPlane({player.x,-2,player.z},{700,700},Color{100,119,78,255});
  distantPeaks(player.x,player.z);drawTerrain(player.x,player.z);drawRoad(player.z);
  for(int i=0;i<68;i++){float a=i*2.39996f,r=13+(i%9)*5.3f,x=player.x+std::cos(a)*r,z=player.z+std::sin(a)*r;
   if(std::abs(x-roadX(z))>9.5f){if(i%4==0)tree(x,z,.7f+(i%3)*.13f);else pine(x,z,.65f+(i%5)*.12f);}}
  for(int i=0;i<12;i++){float x=player.x-33+(i%4)*8.4f,z=player.z-30+(i/4)*9.0f;if(std::abs(x-roadX(z))>9)house(x,z,.78f+(i%3)*.12f,i);}
  for(int i=0;i<7;i++)cloud(player.x-90+i*31,48+(i%3)*5,player.z-100-(i%2)*28,5.5f+(i%3));
  DrawSphere({player.x,player.y+1.15f,player.z},.55f,Color{32,142,205,255});EndMode3D();
  DrawRectangle(14,14,258,72,Fade(Color{5,18,32,255},.78f));DrawText("SHOHIN WORLD",28,25,22,RAYWHITE);
  DrawText("TAJIKISTAN  |  C++ / RAYLIB",29,55,11,Color{177,215,235,255});
  DrawRectangle(14,SH-54,390,39,Fade(Color{5,18,32,255},.78f));DrawText("DRAG TO LOOK  |  WASD / ARROWS TO MOVE  |  +/- ZOOM",25,SH-41,10,RAYWHITE);
  DrawFPS(SW-90,20);EndDrawing();
 }
 CloseWindow();return 0;
}