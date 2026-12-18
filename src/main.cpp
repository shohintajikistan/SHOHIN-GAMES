#include "raylib.h"
#include <algorithm>
#include <cmath>

static constexpr int SW=1280, SH=720;
static constexpr float WORLD=1800.0f, PI=3.14159265f;

static float hash2(int x,int z){
 unsigned int n=(unsigned int)(x*374761393u+z*668265263u);
 n=(n^(n>>13))*1274126177u; n^=n>>16;
 return (n&0x00ffffff)/16777215.0f;
}
static float noise(float x,float z){
 return .48f*std::sin(x*.009f+std::sin(z*.006f)*1.6f)
       +.30f*std::sin(z*.018f+x*.004f)
       +.22f*std::cos((x-z)*.031f);
}
static float riverX(float z){
 return 145.0f*std::sin(z*.0017f)+38.0f*std::sin(z*.0051f);
}
static float heightAt(float x,float z){
 float hills=5.5f+5.0f*noise(x,z)+2.2f*std::sin(x*.025f)*std::cos(z*.021f);
 float r1=82.0f*std::exp(-std::pow((x-(440.0f+100.0f*std::sin(z*.0018f)))/155.0f,2.0f));
 float r2=70.0f*std::exp(-std::pow((x-(-480.0f+120.0f*std::sin(z*.0012f+1.7f)))/180.0f,2.0f));
 float r3=48.0f*std::exp(-std::pow((x-(930.0f+90.0f*std::cos(z*.0015f)))/210.0f,2.0f));
 float crags=8.0f*std::abs(std::sin(x*.035f+z*.012f)*std::cos(z*.027f));
 float h=hills+r1+r2+r3+crags*(r1+r2+r3>16.0f?1.0f:.18f);
 float riverCut=18.0f*std::exp(-std::pow((x-riverX(z))/24.0f,2.0f));
 return std::max(-1.0f,h-riverCut);
}
static Color terrainColor(float h,float x,float z){
 float n=noise(x*1.7f,z*1.7f);
 if(h>77.0f)return Color{226,235,239,255};
 if(h>60.0f)return Color{190,198,194,255};
 if(h>43.0f)return Color{127,126,116,255};
 if(h>27.0f)return Color{111,119,83,255};
 float forest=std::sin(x*.0028f+z*.0011f)+.45f*std::cos(z*.003f);
 if(forest>.65f)return Color{57,103,58,255};
 if(forest<-.75f)return Color{143,132,91,255};
 return Color{(unsigned char)(89+n*9),(unsigned char)(133+n*11),(unsigned char)(71+n*7),255};
}
static void tri(Vector3 a,Vector3 b,Vector3 c,Color col){DrawTriangle3D(a,b,c,col);}
static void drawTerrain(float cx,float cz){
 const int n=42; const float step=WORLD/n,sx=cx-WORLD*.5f,sz=cz-WORLD*.5f;
 for(int z=0;z<n;z++)for(int x=0;x<n;x++){
  float x0=sx+x*step,z0=sz+z*step,x1=x0+step,z1=z0+step;
  Vector3 a{x0,heightAt(x0,z0),z0},b{x1,heightAt(x1,z0),z0},c{x1,heightAt(x1,z1),z1},d{x0,heightAt(x0,z1),z1};
  Color col=terrainColor((a.y+b.y+c.y+d.y)*.25f,(x0+x1)*.5f,(z0+z1)*.5f);
  tri(a,b,c,col);tri(a,c,d,col);
 }
}
static float roadX(float z){return -25.0f+24.0f*std::sin(z*.0038f)+10.0f*std::sin(z*.011f);}
static void drawRoad(float cz){
 const float start=cz-WORLD*.5f,end=cz+WORLD*.5f,step=8.0f,half=5.5f;
 for(float z=start;z<end;z+=step){
  float z2=std::min(z+step,end),x=roadX(z),x2=roadX(z2),dx=x2-x,dz=z2-z;
  float len=std::sqrt(dx*dx+dz*dz),nx=dz/len,nz=-dx/len;
  float y1=heightAt(x,z)+.28f,y2=heightAt(x2,z2)+.28f;
  Vector3 a{x+nx*half,y1,z+nz*half},b{x-nx*half,y1,z-nz*half},c{x2-nx*half,y2,z2-nz*half},d{x2+nx*half,y2,z2+nz*half};
  tri(a,b,c,Color{48,54,57,255});tri(a,c,d,Color{48,54,57,255});
  if(std::fmod(std::abs(z),34.0f)<step){
   Vector3 m1{x+nx*.13f,y1+.04f,z+nz*.13f},m2{x-nx*.13f,y1+.04f,z-nz*.13f},m3{x2-nx*.13f,y2+.04f,z2-nz*.13f},m4{x2+nx*.13f,y2+.04f,z2+nz*.13f};
   tri(m1,m2,m3,Color{242,225,174,255});tri(m1,m3,m4,Color{242,225,174,255});
  }
 }
}
static void drawRiver(float cz){
 float start=cz-WORLD*.5f,end=cz+WORLD*.5f;
 for(float z=start;z<end;z+=9.0f){
  float z2=z+9.0f,x=riverX(z),x2=riverX(z2),w=5.5f;
  float y1=heightAt(x,z)+.85f,y2=heightAt(x2,z2)+.85f;
  tri({x-w,y1,z},{x+w,y1,z},{x2+w,y2,z2},Color{38,133,184,255});
  tri({x-w,y1,z},{x2+w,y2,z2},{x2-w,y2,z2},Color{48,158,204,255});
  DrawLine3D({x-w,y1+.06f,z},{x2-w,y2+.06f,z2},Color{168,190,151,255});
  DrawLine3D({x+w,y1+.06f,z},{x2+w,y2+.06f,z2},Color{168,190,151,255});
 }
}
static void pine(float x,float z,float s){
 float y=heightAt(x,z);
 DrawCylinder({x,y+.55f*s,z},.13f*s,.19f*s,1.1f*s,7,Color{91,61,39,255});
 DrawCylinder({x,y+1.2f*s,z},.02f,.72f*s,1.45f*s,7,Color{27,76,43,255});
 DrawCylinder({x,y+1.85f*s,z},0,.55f*s,1.25f*s,7,Color{39,96,52,255});
 DrawCylinder({x,y+2.4f*s,z},0,.34f*s,.85f*s,7,Color{56,115,66,255});
}
static void broadTree(float x,float z,float s){
 float y=heightAt(x,z);
 DrawCylinder({x,y+.8f*s,z},.18f*s,.24f*s,1.6f*s,7,Color{103,70,43,255});
 DrawSphere({x,y+2*s,z},1.05f*s,Color{50,105,54,255});
 DrawSphere({x-.55f*s,y+1.85f*s,z+.2f*s},.68f*s,Color{59,119,61,255});
 DrawSphere({x+.55f*s,y+2*s,z-.1f*s},.7f*s,Color{43,94,49,255});
}
static void house(float x,float z,float s,int k){
 float y=heightAt(x,z),w=3.5f*s,d=3.0f*s;
 Color wall=k%3==0?Color{218,205,174,255}:(k%3==1?Color{194,180,147,255}:Color{210,197,164,255});
 DrawCube({x,y+.95f*s,z},w,1.9f*s,d,wall);
 DrawCube({x,y+2.02f*s,z},w+.4f*s,.25f*s,d+.4f*s,Color{112,73,52,255});
 DrawCube({x,y+2.3f*s,z},w*.6f,.5f*s,d*.62f,Color{130,82,56,255});
 DrawCube({x+.5f*s,y+.55f*s,z+d*.5f+.04f},.58f*s,1.05f*s,.08f,Color{72,49,36,255});
 for(int side=-1;side<=1;side+=2)DrawCube({x+side*w*.27f,y+1.3f*s,z+d*.5f+.045f},.48f*s,.48f*s,.07f,Color{91,151,174,255});
}
static void forestAndVillages(float px,float pz){
 int gx=(int)std::floor(px/48.0f),gz=(int)std::floor(pz/48.0f);
 for(int iz=gz-14;iz<=gz+14;iz++)for(int ix=gx-14;ix<=gx+14;ix++){
  float h=hash2(ix,iz),h2=hash2(ix+71,iz-39);
  float x=ix*48.0f+(h-.5f)*26.0f,z=iz*48.0f+(h2-.5f)*26.0f;
  float ground=heightAt(x,z);
  if(ground<36.0f && std::abs(x-riverX(z))>13.0f && std::abs(x-roadX(z))>13.0f && h>.37f){
   float scale=.75f+hash2(ix+9,iz+12)*.75f;
   if(h2>.72f)broadTree(x,z,scale);else pine(x,z,scale);
  }
 }
 int hx=(int)std::floor(px/175.0f),hz=(int)std::floor(pz/175.0f);
 for(int iz=hz-6;iz<=hz+6;iz++)for(int ix=hx-6;ix<=hx+6;ix++){
  float h=hash2(ix+101,iz-55);
  float x=ix*175.0f+(h-.5f)*65.0f,z=iz*175.0f+(hash2(ix-21,iz+4)-.5f)*65.0f;
  if(h>.80f && heightAt(x,z)<29.0f && std::abs(x-riverX(z))>25.0f && std::abs(x-roadX(z))>12.0f)
   house(x,z,.85f+hash2(ix,iz+12)*.45f,ix+iz);
 }
}
static void clouds(float px,float pz){
 for(int i=0;i<8;i++){
  float x=px-520+i*145.0f,z=pz-540+(i%3)*165.0f,y=125+(i%3)*12,s=15+(i%4)*4;
  Color c{247,250,252,230};
  DrawSphere({x,y,z},s,c);DrawSphere({x+s*.8f,y+s*.18f,z},s*.75f,c);DrawSphere({x-s*.7f,y+s*.1f,z+s*.1f},s*.68f,c);
 }
}
int main(){
 SetConfigFlags(0);InitWindow(SW,SH,"SHOHIN WORLD");SetTargetFPS(60);
 Vector3 player{0,0,0};float yaw=0,pitch=.24f,distance=48;bool dragging=false;Vector2 prev=GetMousePosition();
 while(!WindowShouldClose()){
  float dt=std::min(GetFrameTime(),.04f);Vector2 mouse=GetMousePosition();
  if(IsMouseButtonPressed(MOUSE_BUTTON_LEFT)){dragging=true;prev=mouse;}
  if(IsMouseButtonReleased(MOUSE_BUTTON_LEFT))dragging=false;
  if(dragging&&IsMouseButtonDown(MOUSE_BUTTON_LEFT)){float dx=mouse.x-prev.x,dy=mouse.y-prev.y;yaw-=dx*.005f;pitch=std::clamp(pitch+dy*.0035f,-.08f,.82f);prev=mouse;}
  float f=0,s=0;
  if(IsKeyDown(KEY_W)||IsKeyDown(KEY_UP))f+=1;if(IsKeyDown(KEY_S)||IsKeyDown(KEY_DOWN))f-=1;
  if(IsKeyDown(KEY_D)||IsKeyDown(KEY_RIGHT))s+=1;if(IsKeyDown(KEY_A)||IsKeyDown(KEY_LEFT))s-=1;
  float v=85*dt;player.x+=(std::sin(yaw)*f+std::cos(yaw)*s)*v;player.z+=(std::cos(yaw)*f-std::sin(yaw)*s)*v;player.y=heightAt(player.x,player.z);
  if(IsKeyPressed(KEY_EQUAL)||IsKeyPressed(KEY_KP_ADD))distance=std::max(18.0f,distance-5);
  if(IsKeyPressed(KEY_MINUS)||IsKeyPressed(KEY_KP_SUBTRACT))distance=std::min(145.0f,distance+5);
  Camera3D cam{};cam.position={player.x-std::sin(yaw)*std::cos(pitch)*distance,player.y+7+std::sin(pitch)*distance,player.z-std::cos(yaw)*std::cos(pitch)*distance};
  cam.target={player.x,player.y+2,player.z};cam.up={0,1,0};cam.fovy=58;cam.projection=CAMERA_PERSPECTIVE;
  BeginDrawing();
  DrawRectangleGradientV(0,0,SW,SH,Color{48,139,211,255},Color{174,216,239,255});
  DrawCircleGradient(SW-175,120,72,Color{255,250,218,255},Color{255,223,153,0});
  BeginMode3D(cam);
  DrawPlane({player.x,-2,player.z},{2600,2600},Color{90,124,71,255});
  drawTerrain(player.x,player.z);
  drawRiver(player.z);
  drawRoad(player.z);
  forestAndVillages(player.x,player.z);
  clouds(player.x,player.z);
  DrawSphere({player.x,player.y+1.2f,player.z},.8f,Color{28,143,211,255});
  EndMode3D();
  DrawRectangle(14,14,258,72,Fade(Color{5,18,32,255},.78f));DrawText("SHOHIN WORLD",28,25,22,RAYWHITE);
  DrawText("TAJIKISTAN  |  OPEN LANDSCAPE",29,55,11,Color{177,215,235,255});
  DrawRectangle(14,SH-54,420,39,Fade(Color{5,18,32,255},.78f));DrawText("DRAG TO LOOK  |  WASD / ARROWS MOVE  |  +/- ZOOM",25,SH-41,10,RAYWHITE);
  DrawFPS(SW-90,20);EndDrawing();
 }
 CloseWindow();return 0;
}
