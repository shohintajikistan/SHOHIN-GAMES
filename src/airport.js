import {createAirlineManager} from './modules/airline/airline-manager.js';

export async function createGame({THREE:T,scene,camera,renderer,hud,ui}){
  const airline=createAirlineManager();
  scene.background=new T.Color(0x9bc9e5);scene.fog=new T.Fog(0x9bc9e5,1250,5200);
  scene.add(new T.HemisphereLight(0xe9f5ff,0x52634c,1.65));
  const sun=new T.DirectionalLight(0xffedce,2.25);sun.position.set(-350,550,250);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-900;sun.shadow.camera.right=900;sun.shadow.camera.top=900;sun.shadow.camera.bottom=-900;scene.add(sun);
  const mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const grass=mat(0x65945c),asphalt=mat(0x303a43),concrete=mat(0xaeb6b8),white=mat(0xf6f1df),yellow=mat(0xf4bd43),glass=mat(0x4b91a7,.22,.24),roof=mat(0xdce4e8,.5,.18),blue=mat(0x17648a,.35,.2),dark=mat(0x172630),skin=mat(0xd6a47c),shirt=mat(0x3977a8),pants=mat(0x273548),vest=mat(0xe6a52c),red=mat(0xb83b32);
  // Procedural PBR surface maps: subtle grain keeps large surfaces from looking like flat plastic.
  function surfaceTexture(base,grain,repeatX,repeatY){
    const c=document.createElement('canvas');c.width=512;c.height=512;const q=c.getContext('2d');
    q.fillStyle=base;q.fillRect(0,0,512,512);
    let seed=731;const rand=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
    for(let i=0;i<18000;i++){const a=.025+rand()*.11;q.fillStyle=grain.replace('ALPHA',a.toFixed(3));q.fillRect(rand()*512,rand()*512,1+rand()*3,1+rand()*2)}
    const tex=new T.CanvasTexture(c);tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(repeatX,repeatY);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return tex;
  }
  const asphaltMap=surfaceTexture('#343b40','rgba(8,12,15,ALPHA)',5,48);
  const concreteMap=surfaceTexture('#aeb5b6','rgba(45,55,58,ALPHA)',12,12);
  const grassMap=surfaceTexture('#66875a','rgba(22,48,17,ALPHA)',35,35);
  asphalt.map=asphaltMap;asphalt.roughness=.94;concrete.map=concreteMap;concrete.roughness=.88;grass.map=grassMap;grass.roughness=1;
  glass.color.set(0x9bc5d2);glass.metalness=.32;glass.roughness=.12;glass.transparent=true;glass.opacity=.62;
  roof.roughness=.32;roof.metalness=.22;
  const floor=new T.Mesh(new T.PlaneGeometry(6200,6200),grass);floor.rotation.x=-Math.PI/2;floor.position.y=-.35;floor.receiveShadow=true;scene.add(floor);
  function box(parent,w,h,d,m,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  function cylinder(parent,rt,rb,h,m,x,y,z,n=12){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
  // Twin runways, taxiways and a broad apron.
  for(const x of [-185,185]){box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);for(const side of [-43,43])box(scene,1.8,.06,3860,white,x+side,.22,0);for(let z=-1850;z<1850;z+=55)for(const side of [-49,49]){const l=new T.Mesh(new T.SphereGeometry(.8,7,6),mat(0xfff4c5,.25));l.position.set(x+side,.8,z);scene.add(l)}}
  // Apron stand markings, taxi guidance lines and runway touchdown rubber.
  for(let stand=0;stand<7;stand++){
    const x=-245+stand*68;
    const line=box(scene,1.1,.035,155,yellow,x,.16,-780);line.material=yellow;
    box(scene,38,.04,1.2,white,x,.17,-850);box(scene,38,.04,1.2,white,x,.17,-710);
    for(let side of [-17,17])box(scene,1,.04,140,white,x+side,.17,-780);
    box(scene,18,.08,1.5,mat(0xf3f3e8),x,.2,-858);
  }
  for(const x of [-185,185]){
    for(let z of [-1730,-1690,1690,1730])for(let k=-8;k<=8;k++)box(scene,2,.045,18,white,x+k*4,.205,z);
    for(let z=-420;z<420;z+=38)box(scene,1.1,.045,18,yellow,x,.205,z);
  }
  box(scene,520,.24,440,concrete,-40,-.12,-780);box(scene,90,.22,750,asphalt,-170,0,-380);
  // Terminal with glass concourse, concourse wings, jet bridges and control tower.
  const terminal=new T.Group();scene.add(terminal);
  box(terminal,390,24,82,roof,-70,12,-1040);box(terminal,380,15,5,glass,-70,10,-998);box(terminal,380,15,5,glass,-70,10,-1082);box(terminal,402,3,90,white,-70,25,-1040);
  for(let i=0;i<20;i++){box(terminal,2,11,1,white,-255+i*19,10,-994);box(terminal,2,11,1,white,-255+i*19,10,-1086)}
  box(terminal,130,17,66,blue,-330,8.5,-1040);box(terminal,130,2,68,roof,-330,18,-1040);
  box(terminal,135,17,66,blue,190,8.5,-1040);box(terminal,135,2,68,roof,190,18,-1040);
  for(let i=0;i<5;i++){const gx=-210+i*70;box(scene,34,7,22,blue,gx,3.5,-900);box(scene,26,1,24,roof,gx,7.5,-900);box(scene,6,7,6,glass,gx,4,-884)}
  const tower=new T.Group();scene.add(tower);box(tower,22,52,22,concrete,-430,26,-1020);box(tower,36,11,36,glass,-430,56,-1020);box(tower,40,3,40,roof,-430,63,-1020);cylinder(tower,2,2,13,white,-430,71,-1020,8);
  // Open, visible terminal interior: polished floor, shops, waiting lounge, check-in and boarding gates.
  const terminalRoof=terminal.children.find(o=>o.geometry?.type==='BoxGeometry'&&o.geometry.parameters.width===402);
  if(terminalRoof){terminalRoof.material=new T.MeshStandardMaterial({color:0xdcecf0,roughness:.28,metalness:.12,transparent:true,opacity:.19,side:T.DoubleSide,depthWrite:false});}
  const inside=new T.Group();scene.add(inside);
  const floorMat=mat(0xcbd5d8,.28,.12),counterMat=mat(0x263f50,.35,.18),seatMat=mat(0x17648a,.48),warm=mat(0xe9c27a,.45),screenMat=mat(0x102b3c,.22);
  box(inside,370,.6,72,floorMat,-70,.2,-1040);
  // Ceiling beams and warm terminal lighting.
  for(let x=-245;x<=105;x+=35){box(inside,1.2,18,1.2,white,x,17,-1040);const lamp=new T.Mesh(new T.BoxGeometry(16,.35,1.2),mat(0xffedc6,.25));lamp.position.set(x,20,-1040);inside.add(lamp)}
  // Retail frontage: duty free, cafe, travel shop and local gifts.
  const shopData=[[-220,'DUTY FREE',0xc18b45],[-125,'CAFE',0x397d73],[-30,'TRAVEL',0x47759a],[65,'LOCAL GIFTS',0x9a654e]];
  for(const [x,label,color] of shopData){
    box(inside,78,12,13,mat(color,.55),x,6,-1068);box(inside,74,5,1.2,glass,x,7,-1059);
    box(inside,80,1.5,15,roof,x,13,-1068);box(inside,24,2,1.2,screenMat,x,15,-1058);
    const signCanvas=document.createElement('canvas');signCanvas.width=512;signCanvas.height=128;const sc=signCanvas.getContext('2d');sc.fillStyle='#102b3c';sc.fillRect(0,0,512,128);sc.fillStyle='#f5d58e';sc.font='bold 48px Arial';sc.textAlign='center';sc.fillText(label,256,82);
    const signTex=new T.CanvasTexture(signCanvas);const sign=new T.Mesh(new T.PlaneGeometry(34,8),new T.MeshBasicMaterial({map:signTex,transparent:true}));sign.position.set(x,17,-1057);inside.add(sign);
    for(let j=0;j<4;j++)box(inside,7,3,5,mat(0xb8a58a),x-24+j*16,2.2,-1074);
  }
  // Waiting lounge seating islands with tables and charging pillars.
  for(let row=0;row<3;row++)for(let col=0;col<7;col++){
    const x=-205+col*43,z=-1044+row*17;
    box(inside,13,3,5,seatMat,x,2,z);box(inside,13,3,1.2,blue,x,4,z-2);
    box(inside,5,2,5,warm,x+10,1.5,z+5);
  }
  for(let i=0;i<5;i++){box(inside,2,8,2,white,115,4,-1068+i*13);box(inside,2.4,1,2.4,blue,115,8.5,-1068+i*13)}
  // Check-in hall counters and overhead numbered signs.
  for(let i=0;i<8;i++){
    const x=-225+i*43;
    box(inside,28,4,13,counterMat,x,3,-1007);box(inside,25,1,10,white,x,5.5,-1007);
    box(inside,10,5,1.5,screenMat,x,8,-1007);
    box(inside,28,.8,1.2,yellow,x,10.5,-1007);
  }
  // Queue lanes: posts and red/blue belt ropes guide passengers to counters.
  for(let lane=0;lane<7;lane++){
    const x=-220+lane*43;
    for(let k=0;k<4;k++){cylinder(inside,.45,.55,5,mat(0xb5c0c5),x-13+k*8,2.5,-985,8);if(k<3){const rope=box(inside,8,.22,.22,lane%2?red:blue,x-9+k*8,3.8,-985);rope.rotation.z=.03}}
  }
  // Boarding gates with illuminated gate numbers and glass doors.
  for(let i=0;i<5;i++){
    const x=-190+i*78;
    box(inside,48,10,2,blue,x,5,-1020);box(inside,42,7,1,glass,x,4.5,-1018);
    box(inside,34,2,2,screenMat,x,12,-1018);
    box(inside,22,1,1,yellow,x,13.2,-1017);
    for(let k=0;k<3;k++)box(inside,5,2,5,white,x-12+k*12,1,-1028);
  }
  // Wayfinding signs and flight information monitors inside the concourse.
  for(let i=0;i<4;i++){
    const x=-205+i*110;
    box(inside,34,12,1.2,screenMat,x,22,-1032);
    box(inside,30,1,1.3,yellow,x,29,-1032);
  }
  // Small indoor passenger groups moving between check-in, lounge and gates.
  const indoorPeople=[];
  for(let i=0;i<28;i++){const p=new T.Group();const top=new T.Mesh(new T.CylinderGeometry(.55,.68,2.2,7),i%6===0?vest:shirt);top.position.y=2.1;p.add(top);const head=new T.Mesh(new T.SphereGeometry(.55,8,7),skin);head.position.y=3.65;p.add(head);p.position.set(-225+(i%14)*24,0,-1050+Math.floor(i/14)*29);inside.add(p);indoorPeople.push({p,x:p.position.x,z:p.position.z,phase:i*.7,speed:.5+(i%5)*.09})}
  // City skyline and palms.
  for(let i=0;i<25;i++){const x=-850+(i*83)%1700,z=-1320-(i%4)*110,h=35+(i*37)%125;box(scene,26+(i%3)*8,h,26,mat([0x8799a5,0x9eaaae,0x687f8d][i%3]),x,h/2,z);for(let y=12;y<h-8;y+=18)box(scene,27+(i%3)*8,.8,27,glass,x,y,z)}
  for(let i=0;i<34;i++){const x=-900+(i*57)%1800,z=-600-(i%5)*125;cylinder(scene,1.1,.8,12,mat(0x74543a),x,6,z,7);const crown=new T.Mesh(new T.SphereGeometry(6,7,6),mat(0x28764c));crown.scale.set(.55,1.2,.55);crown.position.set(x,15,z);scene.add(crown)}
  // Aircraft model, facing runway direction.
  // Fine terminal facade rhythm, glass mullions and entrance canopy.
  for(let i=0;i<25;i++){
    const x=-255+i*15.4;
    box(terminal,1.1,15,1.1,mat(0x82949a,.35,.55),x,10,-995);
    box(terminal,1.1,15,1.1,mat(0x82949a,.35,.55),x,10,-1085);
  }
  for(let i=0;i<9;i++){
    const x=-250+i*45;
    cylinder(terminal,1.35,1.55,22,white,x,11,-991,12);
    cylinder(terminal,1.35,1.55,22,white,x,11,-1089,12);
  }
  box(terminal,405,2,18,roof,-70,22,-990);
  box(terminal,405,2,18,roof,-70,22,-1090);
  function makePlane(color=0xf0f2f3,accent=0xc63c32){
    const g=new T.Group();scene.add(g);const fus=mat(color,.31,.22),trim=mat(accent,.34,.18),metal=mat(0x68747b,.38,.62);
    // Smooth tapered fuselage, swept wings and raised tail instead of a simple tube-and-box silhouette.
    const profile=[new T.Vector2(0,0),new T.Vector2(1.15,.15),new T.Vector2(1.85,.8),new T.Vector2(2.15,3),new T.Vector2(2.2,11),new T.Vector2(1.9,15),new T.Vector2(0,17)];
    const hull=new T.Mesh(new T.LatheGeometry(profile,18),fus);hull.rotation.x=Math.PI/2;hull.position.z=-1;g.add(hull);
    const wingShape=new T.Shape();wingShape.moveTo(-2,-5);wingShape.lineTo(-22,-1);wingShape.lineTo(-21,2.5);wingShape.lineTo(-4,1.5);wingShape.lineTo(4,1.5);wingShape.lineTo(21,2.5);wingShape.lineTo(22,-1);wingShape.lineTo(2,-5);wingShape.closePath();
    const wing=new T.Mesh(new T.ShapeGeometry(wingShape),fus);wing.rotation.x=-Math.PI/2;wing.position.y=-.15;g.add(wing);
    const tailShape=new T.Shape();tailShape.moveTo(-1.5,-11);tailShape.lineTo(-7,-9);tailShape.lineTo(-6,-7);tailShape.lineTo(6,-7);tailShape.lineTo(7,-9);tailShape.lineTo(1.5,-11);tailShape.closePath();
    const tailWing=new T.Mesh(new T.ShapeGeometry(tailShape),fus);tailWing.rotation.x=-Math.PI/2;tailWing.position.y=1.5;g.add(tailWing);
    box(g,1,.35,6,trim,0,4,-12);box(g,2.4,.22,3,trim,0,.4,-15);
    for(const x of [-12,12]){
      const eng=new T.Mesh(new T.CylinderGeometry(1.55,1.7,6.8,16),metal);eng.rotation.x=Math.PI/2;eng.position.set(x,-2,-1);g.add(eng);
      const intake=new T.Mesh(new T.CircleGeometry(1.25,16),dark);intake.position.set(x,-2,2.45);g.add(intake);
      const pylon=box(g,1,.8,4,fus,x,-1.15,-1);
      // Main landing gear with twin rubber tyres.
      for(const side of [-1,1]){const strut=new T.Mesh(new T.CylinderGeometry(.16,.2,2.1,8),metal);strut.position.set(x+side*.45,-3.2,-3);g.add(strut);const wheel=new T.Mesh(new T.CylinderGeometry(.68,.68,.42,12),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x+side*.72,-4.15,-3);g.add(wheel)}
    }
    // Nose gear and nose light.
    const noseLeg=new T.Mesh(new T.CylinderGeometry(.13,.17,1.8,8),metal);noseLeg.position.set(0,-3,12);g.add(noseLeg);
    const noseWheel=new T.Mesh(new T.CylinderGeometry(.48,.48,.35,12),dark);noseWheel.rotation.z=Math.PI/2;noseWheel.position.set(0,-3.9,12);g.add(noseWheel);
    const cockpit=new T.Mesh(new T.SphereGeometry(1.45,12,9),glass);cockpit.scale.set(1,.48,.62);cockpit.position.set(0,1.7,15);g.add(cockpit);
    for(const side of [-1,1])for(let z=-9;z<=10;z+=3.2){const win=new T.Mesh(new T.SphereGeometry(.22,7,6),glass);win.position.set(side*2.05,1.05,z);g.add(win)}
    const beacon=new T.Mesh(new T.SphereGeometry(.28,8,6),mat(0xff2929,.2));beacon.position.set(0,2.3,-2);g.add(beacon);
    const navL=new T.Mesh(new T.SphereGeometry(.22,8,6),mat(0x35aaff,.2));navL.position.set(-21,.15,0);g.add(navL);
    const navR=new T.Mesh(new T.SphereGeometry(.22,8,6),mat(0x42e36c,.2));navR.position.set(21,.15,0);g.add(navR);
    return g;
  }
  const fleetColors=[[0xf1f1ed,0xc83a32],[0xe6edf2,0x17648a],[0xf2e9d6,0x9c3131],[0xe8edf0,0x2d6b55],[0xf1f1ed,0x293e69]];
  const planes=fleetColors.map(c=>makePlane(...c));planes.forEach((p,i)=>{p.scale.setScalar(i===0?1.18:1);p.position.set(-185+i*72,2,-810-(i%2)*75);if(i%2)p.rotation.y=Math.PI});
  // Live airport display boards use canvas textures.
  function makeBoard(title,rows,x,z){const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const material=new T.MeshBasicMaterial({map:tex});const mesh=box(scene,70,34,2,dark,x,35,z);mesh.material=material;mesh.rotation.y=0;return{canvas:c,ctx,tex,title,rows,mesh}}
  const arrivalsBoard=makeBoard('ARRIVALS',[], -250,-965),departuresBoard=makeBoard('DEPARTURES',[],110,-965);
  const flightRows=['TAS  TAJIK AIRLINES','DXB  TAJIK AIRLINES','IST  TAJIK AIRLINES','DOH  TAJIK AIRLINES','LHR  TAJIK AIRLINES','ALA  TAJIK AIRLINES'];
  function drawBoard(b,phase){const c=b.canvas,x=b.ctx;x.fillStyle='#071b2a';x.fillRect(0,0,1024,512);x.fillStyle='#f2bd43';x.font='bold 43px Arial';x.fillText(b.title,42,65);x.fillStyle='#8bd3e7';x.font='bold 22px Arial';x.fillText('FLIGHT        DESTINATION       STATUS          TIME',42,112);x.strokeStyle='#355365';for(let i=0;i<5;i++){const y=155+i*68;x.beginPath();x.moveTo(35,y+20);x.lineTo(990,y+20);x.stroke();x.fillStyle='#f5f7f8';x.font='bold 27px Arial';x.fillText(flightRows[(i+phase)%flightRows.length],42,y);x.fillStyle=(i===0?'#83e2a0':'#e5edf0');x.font='24px Arial';x.fillText(b.title==='ARRIVALS'?(i===0?'LANDED':'ON TIME'):(i===0?'BOARDING':'SCHEDULED'),650,y);x.fillText(String(8+i*2).padStart(2,'0')+':'+String((phase*7+i*11)%60).padStart(2,'0'),850,y)}b.tex.needsUpdate=true}
  drawBoard(arrivalsBoard,0);drawBoard(departuresBoard,2);
  // Check-in desks and baggage belts.
  const checkins=[];for(let i=0;i<8;i++){const x=-210+i*39;box(terminal,24,4,13,blue,x,3,-1004);box(terminal,20,2,10,white,x,6,-1004);box(terminal,12,1,1.5,mat(0x182c38),x,7,-1004);checkins.push({x,z:-986})}
  const belt=new T.Group();scene.add(belt);box(belt,92,2,8,dark,-70,1,-930);for(let i=0;i<10;i++)box(belt,6,3,5,yellow,-110+i*9,3,-930);
  // Passenger/staff characters follow individual walking paths through check-in and gate zones.
  const people=[];function person(x,z,kind=0){const g=new T.Group();const sm=kind===1?vest:kind===2?red:shirt;const torso=new T.Mesh(new T.CylinderGeometry(.65,.78,2.4,7),sm);torso.position.y=2.4;g.add(torso);const head=new T.Mesh(new T.SphereGeometry(.62,8,7),skin);head.position.y=4.1;g.add(head);for(const side of [-1,1]){const leg=new T.Mesh(new T.CylinderGeometry(.22,.28,1.8,6),pants);leg.position.set(side*.32,.9,0);g.add(leg);const arm=new T.Mesh(new T.CylinderGeometry(.18,.22,1.6,6),sm);arm.position.set(side*.83,2.5,0);g.add(arm)}g.position.set(x,0,z);scene.add(g);people.push({g,x,z,phase:Math.random()*6.28,kind,route:Math.random()*Math.PI*2,speed:.6+Math.random()*.5})}
  for(let i=0;i<72;i++)person(-330+(i%18)*28,-990+Math.floor(i/18)*28,i%9===0?1:i%13===0?2:0);
  // Jet bridges, service vehicles and baggage carts.
  for(let i=0;i<4;i++){const x=-205+i*100;box(scene,45,5,8,roof,x,10,-885);box(scene,40,5,5,glass,x,14,-885);box(scene,9,11,9,concrete,x+18,5,-885)}
  const vehicle=(x,z,color)=>{const g=new T.Group();scene.add(g);box(g,16,5,8,color,0,3,0);box(g,11,3,7,glass,0,7,0);for(const a of [-5,5])for(const b of [-3,3]){const w=new T.Mesh(new T.CylinderGeometry(1.15,1.15,.65,10),dark);w.rotation.z=Math.PI/2;w.position.set(a,1,b);g.add(w)}g.position.set(x,0,z);return g};
  const tug=vehicle(-150,-760,yellow),shuttle=vehicle(-40,-820,blue),fuel=vehicle(60,-740,white),carts=[vehicle(-110,-700,yellow),vehicle(-70,-680,yellow),vehicle(-30,-660,yellow)];
  for(let z=-1850;z<1850;z+=60)for(const x of [-236,-134,134,236]){const l=new T.Mesh(new T.SphereGeometry(.85,7,6),mat(0xffefbd,.25));l.position.set(x,.9,z);scene.add(l)}
  // Apron floodlight masts and illuminated taxiway guidance markers.
  for(const x of [-330,330])for(const z of [-930,-620,-250,250,620,930]){
    cylinder(scene,.55,.8,34,mat(0x68747b,.4,.55),x,17,z,8);
    const head=new T.Mesh(new T.BoxGeometry(8,2,3),mat(0xf4edcf,.3));head.position.set(x,34,z);scene.add(head);
    const glow=new T.PointLight(0xffedc5,.55,95,2);glow.position.set(x,31,z);scene.add(glow);
  }
  const wind=new T.Group();scene.add(wind);cylinder(wind,.45,.6,24,white,420,12,-900,8);const sock=new T.Mesh(new T.ConeGeometry(2,18,8),red);sock.rotation.z=-Math.PI/2;sock.position.set(429,21,-900);wind.add(sock);
  let money=6500,passengers=0,checkedIn=0,arrivals=0,departures=0,terminalLv=0,gates=0,fleet=0,runways=2,missionIndex=0,routeIndex=0,timer=0,boardTimer=0;
  const routes=[{name:'ТАШКЕНТ',reward:360,cost:0},{name:'ДУБАЙ',reward:520,cost:1800},{name:'СТАМБУЛ',reward:760,cost:4200},{name:'ДОХА',reward:1100,cost:8500},{name:'ЛОНДОН',reward:1600,cost:16000}];
  const costs={terminal:650,gate:900,planeBuy:1800,runway:3200,route:1800};
  function missionText(){const tier=Math.floor(missionIndex/6)+1;const n=missionIndex%6;return [
    'Обслужи '+(2*tier)+' прилёта',
    'Отправь '+(2*tier)+' рейса',
    'Набери '+(40+25*(tier-1))+' пассажиров',
    'Купи '+tier+' самолёт(а)',
    'Открой '+tier+' гейт(а)',
    'Построй '+(2+tier)+' полосы'
  ][n]}
  function earn(amount){money+=Math.round(amount*airline.incomeMultiplier())}
  function completeMission(){const tier=Math.floor(missionIndex/6)+1,idx=missionIndex%6;const goals=[
    ()=>arrivals>=2*tier,()=>departures>=2*tier,()=>passengers>=40+25*(tier-1),
    ()=>fleet>=tier,()=>gates>=tier,()=>runways>=2+tier
  ];if(goals[idx]()){missionIndex++;earn(700);refresh();hud('TAJIK AIRLINES','ЗАДАНИЕ ВЫПОЛНЕНО','Награда +$700','Следующее задание: '+missionText())}}
  function refresh(){
    ui('terminal').textContent='🏢 Терминал · $'+costs.terminal;
    ui('gate').textContent='🛬 Гейт · $'+costs.gate;
    ui('planeBuy').textContent='✈ Самолёт · $'+costs.planeBuy;
    ui('runway').textContent='🛬 Полоса · $'+costs.runway;
    ui('mission').textContent='📋 '+missionText();
    ui('route').textContent=routeIndex<routes.length-1?'🌍 '+routes[routeIndex+1].name+' · 
    hud('ДУШАНБЕ INTERNATIONAL · DYU','TAJIK AIRLINES · LIVE','💰 
  }
  function buy(type){const upgradeType=['security','service','research','marketing'].includes(type);const cost=upgradeType?airline.cost(type):costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}if(upgradeType){const result=airline.upgrade(type,money);money=result.money}else money-=cost;if(type==='security'||type==='service'||type==='research'||type==='marketing'){/* Airline progression is handled by the manager module. */}if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  for(const type of ['security','service','research','marketing'])ui(type).onclick=()=>buy(type);ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'checkin':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
  function setPlaneState(j,state){j.state=state;j.t=0;j.p.rotation.set(0,0,0)}
  const lookAt=new T.Vector3(-50,12,-880);let camYaw=.77,camPitch=.45,drag=null;
  const onDown=e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId)};
  const onMove=e=>{if(!drag)return;camYaw-=(e.clientX-drag.x)*.0045;camPitch=Math.max(.18,Math.min(.82,camPitch+(e.clientY-drag.y)*.003));drag={x:e.clientX,y:e.clientY}};
  const onUp=()=>{drag=null};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointermove',onMove);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',onUp);
  camera.fov=43;camera.updateProjectionMatrix();refresh();
  return{update(dt){timer+=dt;boardTimer+=dt;
    for(let i=0;i<jobs.length;i++){const j=jobs[i];j.t+=dt;const p=j.p;
      if(j.state==='approach'){const q=Math.min(j.t/16,1);p.position.set(-185,115-113*q,-2050+1320*q);p.rotation.x=-.045;if(q>=1){arrivals++;passengers+=Math.round(14*airline.passengerMultiplier());earn(260);setPlaneState(j,'taxi');completeMission()}}
      else if(j.state==='taxi'){const q=Math.min(j.t/7,1);p.position.set(-185+q*75,2,-730-q*70);p.rotation.y=q*.13;if(q>=1)setPlaneState(j,'checkin')}
      else if(j.state==='checkin'){if(j.t>8){checkedIn+=Math.round((12+gates*3)*airline.passengerMultiplier());earn(55+terminalLv*12);setPlaneState(j,'boarding')}}
      else if(j.state==='boarding'){if(j.t>12){passengers+=Math.round((12+gates*3)*airline.passengerMultiplier());earn(90+terminalLv*25);setPlaneState(j,'pushback')}}
      else if(j.state==='pushback'){const q=Math.min(j.t/5,1);p.position.x=-110-q*55;p.rotation.y=-q*.12;if(q>=1)setPlaneState(j,'takeoff')}
      else if(j.state==='takeoff'){const q=Math.min(j.t/17,1);p.position.set(-165,2+160*q,-800+2300*q);p.rotation.x=.12;if(q>=1){departures++;earn(routes[j.route].reward+fleet*50);setPlaneState(j,'return');completeMission()}}
      else if(j.state==='return'){if(j.t>7){j.route=(j.route+1)% (routeIndex+1);setPlaneState(j,'approach')}}
      else if(j.state==='parked'){if(j.t>20)setPlaneState(j,'approach')}
    }
    for(let i=0;i<indoorPeople.length;i++){const q=indoorPeople[i],a=timer*q.speed*.32+q.phase;q.p.position.x=q.x+Math.sin(a)*5;q.p.position.z=q.z+Math.cos(a*.8)*7;q.p.rotation.y=Math.atan2(Math.cos(a*.8),Math.cos(a));}
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'||jobs[i].state==='checkin'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=650,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route','security','service','research','marketing'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
+costs.route:'🌍 Все маршруты открыты';
    for(const type of ['security','service','research','marketing'])ui(type).textContent=({security:'🛂 Безопасность',service:'⭐ Сервис',research:'🔬 Исследования',marketing:'📣 Реклама'})[type]+' · 
    hud('DUBAI INTERNATIONAL · DXB','LIVE AIRPORT','💰 $'+Math.floor(money).toLocaleString()+'<br>👥 '+passengers+' пассажиров<br>🧾 Регистрация: '+checkedIn+'<br>🛬 '+arrivals+' прилётов · 🛫 '+departures+' вылетов<br>✈ '+(2+fleet)+' самолёта · 🌍 '+routes[routeIndex].name,'Регистрация · посадка · руление · взлёт');
  }
  function buy(type){const cost=costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}money-=cost;if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'checkin':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
  function setPlaneState(j,state){j.state=state;j.t=0;j.p.rotation.set(0,0,0)}
  const lookAt=new T.Vector3(-50,12,-880);let camYaw=.77,camPitch=.45,drag=null;
  const onDown=e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId)};
  const onMove=e=>{if(!drag)return;camYaw-=(e.clientX-drag.x)*.0045;camPitch=Math.max(.18,Math.min(.82,camPitch+(e.clientY-drag.y)*.003));drag={x:e.clientX,y:e.clientY}};
  const onUp=()=>{drag=null};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointermove',onMove);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',onUp);
  camera.fov=43;camera.updateProjectionMatrix();refresh();
  return{update(dt){timer+=dt;boardTimer+=dt;
    for(let i=0;i<jobs.length;i++){const j=jobs[i];j.t+=dt;const p=j.p;
      if(j.state==='approach'){const q=Math.min(j.t/16,1);p.position.set(-185,115-113*q,-2050+1320*q);p.rotation.x=-.045;if(q>=1){arrivals++;passengers+=14;money+=260;setPlaneState(j,'taxi');completeMission()}}
      else if(j.state==='taxi'){const q=Math.min(j.t/7,1);p.position.set(-185+q*75,2,-730-q*70);p.rotation.y=q*.13;if(q>=1)setPlaneState(j,'checkin')}
      else if(j.state==='checkin'){if(j.t>8){checkedIn+=12+gates*3;money+=55+terminalLv*12;setPlaneState(j,'boarding')}}
      else if(j.state==='boarding'){if(j.t>12){passengers+=12+gates*3;money+=90+terminalLv*25;setPlaneState(j,'pushback')}}
      else if(j.state==='pushback'){const q=Math.min(j.t/5,1);p.position.x=-110-q*55;p.rotation.y=-q*.12;if(q>=1)setPlaneState(j,'takeoff')}
      else if(j.state==='takeoff'){const q=Math.min(j.t/17,1);p.position.set(-165,2+160*q,-800+2300*q);p.rotation.x=.12;if(q>=1){departures++;money+=routes[j.route].reward+fleet*50;setPlaneState(j,'return');completeMission()}}
      else if(j.state==='return'){if(j.t>7){j.route=(j.route+1)% (routeIndex+1);setPlaneState(j,'approach')}}
      else if(j.state==='parked'){if(j.t>20)setPlaneState(j,'approach')}
    }
    for(let i=0;i<indoorPeople.length;i++){const q=indoorPeople[i],a=timer*q.speed*.32+q.phase;q.p.position.x=q.x+Math.sin(a)*5;q.p.position.z=q.z+Math.cos(a*.8)*7;q.p.rotation.y=Math.atan2(Math.cos(a*.8),Math.cos(a));}
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'||jobs[i].state==='checkin'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=650,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
+airline.cost(type);
    const stats=airline.summary(passengers);
    hud('DUBAI INTERNATIONAL · DXB','LIVE AIRPORT','💰 $'+Math.floor(money).toLocaleString()+'<br>👥 '+passengers+' пассажиров<br>🧾 Регистрация: '+checkedIn+'<br>🛬 '+arrivals+' прилётов · 🛫 '+departures+' вылетов<br>✈ '+(2+fleet)+' самолёта · 🌍 '+routes[routeIndex].name,'Регистрация · посадка · руление · взлёт');
  }
  function buy(type){const cost=costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}money-=cost;if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'checkin':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
  function setPlaneState(j,state){j.state=state;j.t=0;j.p.rotation.set(0,0,0)}
  const lookAt=new T.Vector3(-50,12,-880);let camYaw=.77,camPitch=.45,drag=null;
  const onDown=e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId)};
  const onMove=e=>{if(!drag)return;camYaw-=(e.clientX-drag.x)*.0045;camPitch=Math.max(.18,Math.min(.82,camPitch+(e.clientY-drag.y)*.003));drag={x:e.clientX,y:e.clientY}};
  const onUp=()=>{drag=null};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointermove',onMove);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',onUp);
  camera.fov=43;camera.updateProjectionMatrix();refresh();
  return{update(dt){timer+=dt;boardTimer+=dt;
    for(let i=0;i<jobs.length;i++){const j=jobs[i];j.t+=dt;const p=j.p;
      if(j.state==='approach'){const q=Math.min(j.t/16,1);p.position.set(-185,115-113*q,-2050+1320*q);p.rotation.x=-.045;if(q>=1){arrivals++;passengers+=14;money+=260;setPlaneState(j,'taxi');completeMission()}}
      else if(j.state==='taxi'){const q=Math.min(j.t/7,1);p.position.set(-185+q*75,2,-730-q*70);p.rotation.y=q*.13;if(q>=1)setPlaneState(j,'checkin')}
      else if(j.state==='checkin'){if(j.t>8){checkedIn+=12+gates*3;money+=55+terminalLv*12;setPlaneState(j,'boarding')}}
      else if(j.state==='boarding'){if(j.t>12){passengers+=12+gates*3;money+=90+terminalLv*25;setPlaneState(j,'pushback')}}
      else if(j.state==='pushback'){const q=Math.min(j.t/5,1);p.position.x=-110-q*55;p.rotation.y=-q*.12;if(q>=1)setPlaneState(j,'takeoff')}
      else if(j.state==='takeoff'){const q=Math.min(j.t/17,1);p.position.set(-165,2+160*q,-800+2300*q);p.rotation.x=.12;if(q>=1){departures++;money+=routes[j.route].reward+fleet*50;setPlaneState(j,'return');completeMission()}}
      else if(j.state==='return'){if(j.t>7){j.route=(j.route+1)% (routeIndex+1);setPlaneState(j,'approach')}}
      else if(j.state==='parked'){if(j.t>20)setPlaneState(j,'approach')}
    }
    for(let i=0;i<indoorPeople.length;i++){const q=indoorPeople[i],a=timer*q.speed*.32+q.phase;q.p.position.x=q.x+Math.sin(a)*5;q.p.position.z=q.z+Math.cos(a*.8)*7;q.p.rotation.y=Math.atan2(Math.cos(a*.8),Math.cos(a));}
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'||jobs[i].state==='checkin'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=650,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
+Math.floor(money).toLocaleString()+'<br>👥 '+passengers+' пассажиров / '+stats.capacity+' мест<br>⭐ Сервис: '+stats.satisfaction+'% · 🔬 доход x'+stats.income.toFixed(2)+'<br>🧾 Регистрация: '+checkedIn+'<br>🛬 '+arrivals+' прилётов · 🛫 '+departures+' вылетов<br>✈ '+(2+fleet)+' самолёта · 🌍 '+routes[routeIndex].name,'Развивай Tajik Airlines · обслуживай пассажиров · открывай новые рейсы');
  }
  function buy(type){const cost=costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}money-=cost;if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'checkin':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
  function setPlaneState(j,state){j.state=state;j.t=0;j.p.rotation.set(0,0,0)}
  const lookAt=new T.Vector3(-50,12,-880);let camYaw=.77,camPitch=.45,drag=null;
  const onDown=e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId)};
  const onMove=e=>{if(!drag)return;camYaw-=(e.clientX-drag.x)*.0045;camPitch=Math.max(.18,Math.min(.82,camPitch+(e.clientY-drag.y)*.003));drag={x:e.clientX,y:e.clientY}};
  const onUp=()=>{drag=null};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointermove',onMove);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',onUp);
  camera.fov=43;camera.updateProjectionMatrix();refresh();
  return{update(dt){timer+=dt;boardTimer+=dt;
    for(let i=0;i<jobs.length;i++){const j=jobs[i];j.t+=dt;const p=j.p;
      if(j.state==='approach'){const q=Math.min(j.t/16,1);p.position.set(-185,115-113*q,-2050+1320*q);p.rotation.x=-.045;if(q>=1){arrivals++;passengers+=14;money+=260;setPlaneState(j,'taxi');completeMission()}}
      else if(j.state==='taxi'){const q=Math.min(j.t/7,1);p.position.set(-185+q*75,2,-730-q*70);p.rotation.y=q*.13;if(q>=1)setPlaneState(j,'checkin')}
      else if(j.state==='checkin'){if(j.t>8){checkedIn+=12+gates*3;money+=55+terminalLv*12;setPlaneState(j,'boarding')}}
      else if(j.state==='boarding'){if(j.t>12){passengers+=12+gates*3;money+=90+terminalLv*25;setPlaneState(j,'pushback')}}
      else if(j.state==='pushback'){const q=Math.min(j.t/5,1);p.position.x=-110-q*55;p.rotation.y=-q*.12;if(q>=1)setPlaneState(j,'takeoff')}
      else if(j.state==='takeoff'){const q=Math.min(j.t/17,1);p.position.set(-165,2+160*q,-800+2300*q);p.rotation.x=.12;if(q>=1){departures++;money+=routes[j.route].reward+fleet*50;setPlaneState(j,'return');completeMission()}}
      else if(j.state==='return'){if(j.t>7){j.route=(j.route+1)% (routeIndex+1);setPlaneState(j,'approach')}}
      else if(j.state==='parked'){if(j.t>20)setPlaneState(j,'approach')}
    }
    for(let i=0;i<indoorPeople.length;i++){const q=indoorPeople[i],a=timer*q.speed*.32+q.phase;q.p.position.x=q.x+Math.sin(a)*5;q.p.position.z=q.z+Math.cos(a*.8)*7;q.p.rotation.y=Math.atan2(Math.cos(a*.8),Math.cos(a));}
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'||jobs[i].state==='checkin'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=650,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
+costs.route:'🌍 Все маршруты открыты';
    for(const type of ['security','service','research','marketing'])ui(type).textContent=({security:'🛂 Безопасность',service:'⭐ Сервис',research:'🔬 Исследования',marketing:'📣 Реклама'})[type]+' · 
    hud('DUBAI INTERNATIONAL · DXB','LIVE AIRPORT','💰 $'+Math.floor(money).toLocaleString()+'<br>👥 '+passengers+' пассажиров<br>🧾 Регистрация: '+checkedIn+'<br>🛬 '+arrivals+' прилётов · 🛫 '+departures+' вылетов<br>✈ '+(2+fleet)+' самолёта · 🌍 '+routes[routeIndex].name,'Регистрация · посадка · руление · взлёт');
  }
  function buy(type){const cost=costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}money-=cost;if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'checkin':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
  function setPlaneState(j,state){j.state=state;j.t=0;j.p.rotation.set(0,0,0)}
  const lookAt=new T.Vector3(-50,12,-880);let camYaw=.77,camPitch=.45,drag=null;
  const onDown=e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId)};
  const onMove=e=>{if(!drag)return;camYaw-=(e.clientX-drag.x)*.0045;camPitch=Math.max(.18,Math.min(.82,camPitch+(e.clientY-drag.y)*.003));drag={x:e.clientX,y:e.clientY}};
  const onUp=()=>{drag=null};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointermove',onMove);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',onUp);
  camera.fov=43;camera.updateProjectionMatrix();refresh();
  return{update(dt){timer+=dt;boardTimer+=dt;
    for(let i=0;i<jobs.length;i++){const j=jobs[i];j.t+=dt;const p=j.p;
      if(j.state==='approach'){const q=Math.min(j.t/16,1);p.position.set(-185,115-113*q,-2050+1320*q);p.rotation.x=-.045;if(q>=1){arrivals++;passengers+=14;money+=260;setPlaneState(j,'taxi');completeMission()}}
      else if(j.state==='taxi'){const q=Math.min(j.t/7,1);p.position.set(-185+q*75,2,-730-q*70);p.rotation.y=q*.13;if(q>=1)setPlaneState(j,'checkin')}
      else if(j.state==='checkin'){if(j.t>8){checkedIn+=12+gates*3;money+=55+terminalLv*12;setPlaneState(j,'boarding')}}
      else if(j.state==='boarding'){if(j.t>12){passengers+=12+gates*3;money+=90+terminalLv*25;setPlaneState(j,'pushback')}}
      else if(j.state==='pushback'){const q=Math.min(j.t/5,1);p.position.x=-110-q*55;p.rotation.y=-q*.12;if(q>=1)setPlaneState(j,'takeoff')}
      else if(j.state==='takeoff'){const q=Math.min(j.t/17,1);p.position.set(-165,2+160*q,-800+2300*q);p.rotation.x=.12;if(q>=1){departures++;money+=routes[j.route].reward+fleet*50;setPlaneState(j,'return');completeMission()}}
      else if(j.state==='return'){if(j.t>7){j.route=(j.route+1)% (routeIndex+1);setPlaneState(j,'approach')}}
      else if(j.state==='parked'){if(j.t>20)setPlaneState(j,'approach')}
    }
    for(let i=0;i<indoorPeople.length;i++){const q=indoorPeople[i],a=timer*q.speed*.32+q.phase;q.p.position.x=q.x+Math.sin(a)*5;q.p.position.z=q.z+Math.cos(a*.8)*7;q.p.rotation.y=Math.atan2(Math.cos(a*.8),Math.cos(a));}
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'||jobs[i].state==='checkin'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=650,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
+airline.cost(type);
    const stats=airline.summary(passengers);
    hud('DUBAI INTERNATIONAL · DXB','LIVE AIRPORT','💰 $'+Math.floor(money).toLocaleString()+'<br>👥 '+passengers+' пассажиров<br>🧾 Регистрация: '+checkedIn+'<br>🛬 '+arrivals+' прилётов · 🛫 '+departures+' вылетов<br>✈ '+(2+fleet)+' самолёта · 🌍 '+routes[routeIndex].name,'Регистрация · посадка · руление · взлёт');
  }
  function buy(type){const cost=costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}money-=cost;if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'checkin':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
  function setPlaneState(j,state){j.state=state;j.t=0;j.p.rotation.set(0,0,0)}
  const lookAt=new T.Vector3(-50,12,-880);let camYaw=.77,camPitch=.45,drag=null;
  const onDown=e=>{drag={x:e.clientX,y:e.clientY};renderer.domElement.setPointerCapture?.(e.pointerId)};
  const onMove=e=>{if(!drag)return;camYaw-=(e.clientX-drag.x)*.0045;camPitch=Math.max(.18,Math.min(.82,camPitch+(e.clientY-drag.y)*.003));drag={x:e.clientX,y:e.clientY}};
  const onUp=()=>{drag=null};
  renderer.domElement.addEventListener('pointerdown',onDown);renderer.domElement.addEventListener('pointermove',onMove);renderer.domElement.addEventListener('pointerup',onUp);renderer.domElement.addEventListener('pointercancel',onUp);
  camera.fov=43;camera.updateProjectionMatrix();refresh();
  return{update(dt){timer+=dt;boardTimer+=dt;
    for(let i=0;i<jobs.length;i++){const j=jobs[i];j.t+=dt;const p=j.p;
      if(j.state==='approach'){const q=Math.min(j.t/16,1);p.position.set(-185,115-113*q,-2050+1320*q);p.rotation.x=-.045;if(q>=1){arrivals++;passengers+=14;money+=260;setPlaneState(j,'taxi');completeMission()}}
      else if(j.state==='taxi'){const q=Math.min(j.t/7,1);p.position.set(-185+q*75,2,-730-q*70);p.rotation.y=q*.13;if(q>=1)setPlaneState(j,'checkin')}
      else if(j.state==='checkin'){if(j.t>8){checkedIn+=12+gates*3;money+=55+terminalLv*12;setPlaneState(j,'boarding')}}
      else if(j.state==='boarding'){if(j.t>12){passengers+=12+gates*3;money+=90+terminalLv*25;setPlaneState(j,'pushback')}}
      else if(j.state==='pushback'){const q=Math.min(j.t/5,1);p.position.x=-110-q*55;p.rotation.y=-q*.12;if(q>=1)setPlaneState(j,'takeoff')}
      else if(j.state==='takeoff'){const q=Math.min(j.t/17,1);p.position.set(-165,2+160*q,-800+2300*q);p.rotation.x=.12;if(q>=1){departures++;money+=routes[j.route].reward+fleet*50;setPlaneState(j,'return');completeMission()}}
      else if(j.state==='return'){if(j.t>7){j.route=(j.route+1)% (routeIndex+1);setPlaneState(j,'approach')}}
      else if(j.state==='parked'){if(j.t>20)setPlaneState(j,'approach')}
    }
    for(let i=0;i<indoorPeople.length;i++){const q=indoorPeople[i],a=timer*q.speed*.32+q.phase;q.p.position.x=q.x+Math.sin(a)*5;q.p.position.z=q.z+Math.cos(a*.8)*7;q.p.rotation.y=Math.atan2(Math.cos(a*.8),Math.cos(a));}
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'||jobs[i].state==='checkin'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=650,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
