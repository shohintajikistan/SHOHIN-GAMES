#include "raylib.h"
#include <algorithm>
#include <cmath>
#include <vector>

static constexpr int SW=1280, SH=720;
static constexpr float PI=3.14159265f;
static float clampf(float v,float a,float b){return std::max(a,std::min(b,v));}
static float hash2(int x,int z){
 unsigned int n=(unsigned int)(x*374761393u+z*668265263u);
 n=(n^(n>>13))*1274126177u; n^=n>>16;
 return (n&0x00ffffff)/16777215.0f;
}
static float noise(float x,float z){
 float a=std::sin(x*.0041f+std::sin(z*.0028f)*1.8f);
 float b=std::cos(z*.0067f-x*.0021f);
 float c=std::sin((x+z)*.013f)*std::cos((x-z)*.009f);
 return a*.48f+b*.30f+c*.22f;
}
static float riverX(float z){return 210*std::sin(z*.00072f)+58*std::sin(z*.0021f);}
static float heightAt(float x,float z){
 float n=noise(x,z);
 float rangeA=180*std::exp(-std::pow((x-(560+170*std::sin(z*.00055f)))/390,2));
 float rangeB=145*std::exp(-std::pow((x-(-570+140*std::sin(z*.0007f+1.4f)))/330,2));
 float rangeC=105*std::exp(-std::pow((x-(1180+110*std::cos(z*.0008f)))/420,2));
 float peaks=(rangeA+rangeB+rangeC)*(0.66f+0.34f*std::abs(std::sin(x*.006f+z*.004f)*std::cos(z*.007f)));
 float foothills=18*n+7*std::sin(x*.012f)*std::cos(z*.009f);
 float valley=38*std::exp(-std::pow((x-riverX(z))/66,2));
 return std::max(-12.0f,foothills+peaks-valley);
}
static Color groundColor(float h,float x,float z){
 float n=noise(x*2,z*2);
 if(h>190)return Color{232,239,240,255};
 if(h>145)return Color{194,204,204,255};
 if(h>95)return Color{125,126,119,255};
 if(h>54)return Color{119,112,88,255};
 float moisture=std::sin(x*.0017f+z*.0011f)+.55f*std::cos(z*.0022f);
 if(moisture>.48f)return Color{48,91,57,255};
 if(moisture<-.9f)return Color{154,139,102,255};
 return Color{(unsigned char)(83+n*8),(unsigned char)(132+n*10),(unsigned char)(73+n*7),255};
}
static void tri(Vector3 a,Vector3 b,Vector3 c,Color col){DrawTriangle3D(a,b,c,col);}
static void drawTerrain(float px,float pz){
 const int N=66; const float span=2400,step=span/N;
 float sx=px-span*.5f,sz=pz-span*.5f;
 for(int z=0;z<N;z++)for(int x=0;x<N;x++){
  float x0=sx+x*step,z0=sz+z*step,x1=x0+step,z1=z0+step;
  Vector3 a{x0,heightAt(x0,z0),z0},b{x1,heightAt(x1,z0),z0};
  Vector3 c{x1,heightAt(x1,z1),z1},d{x0,heightAt(x0,z1),z1};
  Color col=groundColor((a.y+b.y+c.y+d.y)*.25f,(x0+x1)*.5f,(z0+z1)*.5f);
  tri(a,b,c,col);tri(a,c,d,col);
 }
}
static void drawRiver(float pz){
 float start=pz-1250,end=pz+1250;
 for(float z=start;z<end;z+=12){
  float z2=z+12,x=riverX(z),x2=riverX(z2),w=8;
  float y1=heightAt(x,z)+1.3f,y2=heightAt(x2,z2)+1.3f;
  tri({x-w,y1,z},{x+w,y1,z},{x2+w,y2,z2},Color{35,127,178,255});
  tri({x-w,y1,z},{x2+w,y2,z2},{x2-w,y2,z2},Color{61,163,202,255});
  DrawLine3D({x-w,y1+.1f,z},{x2-w,y2+.1f,z2},Color{191,205,170,255});
  DrawLine3D({x+w,y1+.1f,z},{x2+w,y2+.1f,z2},Color{191,205,170,255});
 }
}
static void tree(float x,float z,float s,bool pine){
 float y=heightAt(x,z);
 DrawCylinder({x,y+s*.65f,z},.16f*s,.2f*s,1.3f*s,8,Color{91,66,44,255});
 if(pine){
  DrawCylinder({x,y+1.35f*s,z},0,.72f*s,1.55f*s,8,Color{29,83,49,255});
  DrawCylinder({x,y+2.0f*s,z},0,.57f*s,1.25f*s,8,Color{43,105,59,255});
  DrawCylinder({x,y+2.52f*s,z},0,.39f*s,.88f*s,8,Color{62,124,68,255});
 }else{
  DrawSphere({x,y+2*s,z},1.02f*s,Color{45,103,54,255});
  DrawSphere({x-.58f*s,y+1.9f*s,z+.16f*s},.66f*s,Color{61,122,65,255});
  DrawSphere({x+.52f*s,y+2.08f*s,z-.14f*s},.68f*s,Color{39,91,48,255});
 }
}
static void house(float x,float z,float s,int k){
 float y=heightAt(x,z); Color wall=k%2?Color{211,198,168,255}:Color{188,183,159,255};
 DrawCube({x,y+s,z},4*s,2*s,3.5f*s,wall);
 DrawCube({x,y+2.15f*s,z},4.5f*s,.24f*s,4*s,Color{104,70,52,255});
 DrawCube({x,y+2.45f*s,z},2.7f*s,.5f*s,2.7f*s,Color{125,82,58,255});
 DrawCube({x+.65f*s,y+.7f*s,z+1.8f*s},.55f*s,1.2f*s,.08f,Color{65,48,37,255});
}
static void scenery(float px,float pz){
 int gx=(int)std::floor(px/58),gz=(int)std::floor(pz/58);
 for(int iz=gz-19;iz<=gz+19;iz++)for(int ix=gx-19;ix<=gx+19;ix++){
  float h=hash2(ix,iz),h2=hash2(ix+91,iz-43);
  float x=ix*58+(h-.5f)*34,z=iz*58+(h2-.5f)*34;
  float elev=heightAt(x,z);
  if(elev<82&&std::abs(x-riverX(z))>20&&h>.28f){
   float scale=.8f+hash2(ix+3,iz+11)*1.3f;
   tree(x,z,scale,h2<.72f);
  }
 }
 int hx=(int)std::floor(px/210),hz=(int)std::floor(pz/210);
 for(int iz=hz-7;iz<=hz+7;iz++)for(int ix=hx-7;ix<=hx+7;ix++){
  float h=hash2(ix+103,iz-17);
  float x=ix*210+(h-.5f)*85,z=iz*210+(hash2(ix-22,iz+8)-.5f)*85;
  if(h>.82f&&heightAt(x,z)<45&&std::abs(x-riverX(z))>35)house(x,z,.8f+hash2(ix,iz)*.5f,ix+iz);
 }
}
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
 Matrix old=rlGetMatrixModelview();
 (void)old;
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
  drawTerrain(pos.x,pos.z);drawRiver(pos.z);scenery(pos.x,pos.z);clouds(pos.x,pos.z);
  plane(pos,yaw,pitch,roll);
  EndMode3D();
  DrawRectangle(15,14,292,76,Fade(Color{5,16,28,255},.78f));
  DrawText("SHOHIN WORLD",29,25,24,RAYWHITE);DrawText("TAJIKISTAN  /  FLIGHT SIMULATOR",30,57,12,Color{190,220,236,255});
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