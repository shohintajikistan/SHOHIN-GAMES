#include <algorithm>
#include <cmath>

namespace {
struct FlightState {
  float x=0.0f,y=0.0f,z=-420.0f,heading=0.0f,speed=0.0f,throttle=0.0f,pitch=0.0f,roll=0.0f;
  float fuel=100.0f,money=2500.0f,passiveTimer=0.0f;
  int flights=0,phase=0,terminal=0,runway=0,fleet=0,routes=0;
};
FlightState s;
float clampf(float v,float lo,float hi){return std::max(lo,std::min(hi,v));}
}
extern "C" {
void airport_reset(){s=FlightState{};}
void airport_step(float dt,float throttle,float steer,float pitchInput,int brake){
 dt=clampf(dt,0.0f,0.05f);s.throttle=clampf(throttle,0.0f,1.0f);
 const float targetSpeed=s.throttle*92.0f;
 const float acceleration=(targetSpeed-s.speed)*(brake?2.7f:0.72f);
 s.speed=clampf(s.speed+acceleration*dt,0.0f,105.0f);
 s.heading+=steer*(0.18f+s.speed*0.0025f)*dt;
 s.roll+=(steer*0.32f-s.roll)*dt*3.0f;
 s.pitch+=(pitchInput*0.34f-s.pitch)*dt*2.2f;
 const float takeoffSpeed=76.0f-s.runway*3.0f;
 if(s.phase<2&&s.speed>62.0f)s.phase=1;
 if(s.phase<2&&s.speed>takeoffSpeed&&s.pitch>0.08f){s.phase=2;s.flights++;}
 s.x+=std::sin(s.heading)*s.speed*dt;
 s.z+=std::cos(s.heading)*s.speed*dt;
 if(s.phase==2){
   s.y+=(s.pitch*s.speed*0.42f-1.4f)*dt;
   if(s.y<=2.0f&&(s.pitch<-.04f||s.speed<38.0f)){s.y=0.0f;s.phase=3;}
   s.y=clampf(s.y,0.0f,1800.0f);
 }else{
   s.y+=(0.0f-s.y)*dt*4.0f;if(s.y<0.08f)s.y=0.0f;
 }
 if(s.phase==3&&s.speed<3.0f){s.phase=0;s.money+=450.0f+s.fleet*350.0f+s.routes*500.0f;}
 s.passiveTimer+=dt;
 if(s.passiveTimer>=1.0f){s.money+=(s.terminal*1.0f+s.routes*0.6f);s.passiveTimer-=1.0f;}
 s.fuel=clampf(s.fuel-s.throttle*dt*0.0018f,0.0f,100.0f);
}
int airport_buy(int type){
 int level=0;float cost=0;
 if(type==0){level=s.terminal;cost=1200.0f+level*900.0f;if(level>=5)return 0;}
 else if(type==1){level=s.runway;cost=1800.0f+level*1600.0f;if(level>=4)return 0;}
 else if(type==2){level=s.fleet;cost=2200.0f+level*2000.0f;if(level>=5)return 0;}
 else if(type==3){level=s.routes;cost=3200.0f+level*2400.0f;if(level>=5)return 0;}
 else return 0;
 if(s.money<cost)return 0;s.money-=cost;
 if(type==0)s.terminal++;else if(type==1)s.runway++;else if(type==2)s.fleet++;else s.routes++;
 return 1;
}
float airport_x(){return s.x;}float airport_y(){return s.y;}float airport_z(){return s.z;}
float airport_heading(){return s.heading;}float airport_speed(){return s.speed;}float airport_roll(){return s.roll;}float airport_pitch(){return s.pitch;}
float airport_fuel(){return s.fuel;}float airport_money(){return s.money;}
int airport_flights(){return s.flights;}int airport_phase(){return s.phase;}
int airport_terminal(){return s.terminal;}int airport_runway(){return s.runway;}int airport_fleet(){return s.fleet;}int airport_routes(){return s.routes;}
}