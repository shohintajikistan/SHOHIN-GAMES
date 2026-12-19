export async function createGame({THREE:T,scene,camera,renderer,hud,ui}){
  scene.background=new T.Color(0x9bc9e5);scene.fog=new T.Fog(0x9bc9e5,1250,5200);
  scene.add(new T.HemisphereLight(0xe9f5ff,0x52634c,1.65));
  const sun=new T.DirectionalLight(0xffedce,2.25);sun.position.set(-350,550,250);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-900;sun.shadow.camera.right=900;sun.shadow.camera.top=900;sun.shadow.camera.bottom=-900;scene.add(sun);
  const mat=(c,r=.8,m=0)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m});
  const grass=mat(0x65945c),asphalt=mat(0x303a43),concrete=mat(0xaeb6b8),white=mat(0xf6f1df),yellow=mat(0xf4bd43),glass=mat(0x4b91a7,.22,.24),roof=mat(0xdce4e8,.5,.18),blue=mat(0x17648a,.35,.2),dark=mat(0x172630),skin=mat(0xd6a47c),shirt=mat(0x3977a8),pants=mat(0x273548),vest=mat(0xe6a52c),red=mat(0xb83b32);
  const floor=new T.Mesh(new T.PlaneGeometry(6200,6200),grass);floor.rotation.x=-Math.PI/2;floor.position.y=-.35;floor.receiveShadow=true;scene.add(floor);
  function box(parent,w,h,d,m,x,y,z){const o=new T.Mesh(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
  function cylinder(parent,rt,rb,h,m,x,y,z,n=12){const o=new T.Mesh(new T.CylinderGeometry(rt,rb,h,n),m);o.position.set(x,y,z);o.castShadow=true;parent.add(o);return o}
  // Twin runways, taxiways and a broad apron.
  for(const x of [-185,185]){box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);for(const side of [-43,43])box(scene,1.8,.06,3860,white,x+side,.22,0);for(let z=-1850;z<1850;z+=55)for(const side of [-49,49]){const l=new T.Mesh(new T.SphereGeometry(.8,7,6),mat(0xfff4c5,.25));l.position.set(x+side,.8,z);scene.add(l)}}
  box(scene,520,.24,440,concrete,-40,-.12,-780);box(scene,90,.22,750,asphalt,-170,0,-380);
  // Terminal with glass concourse, concourse wings, jet bridges and control tower.
  const terminal=new T.Group();scene.add(terminal);
  box(terminal,390,24,82,roof,-70,12,-1040);box(terminal,380,15,5,glass,-70,10,-998);box(terminal,380,15,5,glass,-70,10,-1082);box(terminal,402,3,90,white,-70,25,-1040);
  for(let i=0;i<20;i++){box(terminal,2,11,1,white,-255+i*19,10,-994);box(terminal,2,11,1,white,-255+i*19,10,-1086)}
  box(terminal,130,17,66,blue,-330,8.5,-1040);box(terminal,130,2,68,roof,-330,18,-1040);
  box(terminal,135,17,66,blue,190,8.5,-1040);box(terminal,135,2,68,roof,190,18,-1040);
  for(let i=0;i<5;i++){const gx=-210+i*70;box(scene,34,7,22,blue,gx,3.5,-900);box(scene,26,1,24,roof,gx,7.5,-900);box(scene,6,7,6,glass,gx,4,-884)}
  const tower=new T.Group();scene.add(tower);box(tower,22,52,22,concrete,-430,26,-1020);box(tower,36,11,36,glass,-430,56,-1020);box(tower,40,3,40,roof,-430,63,-1020);cylinder(tower,2,2,13,white,-430,71,-1020,8);
  // City skyline and palms.
  for(let i=0;i<25;i++){const x=-850+(i*83)%1700,z=-1320-(i%4)*110,h=35+(i*37)%125;box(scene,26+(i%3)*8,h,26,mat([0x8799a5,0x9eaaae,0x687f8d][i%3]),x,h/2,z);for(let y=12;y<h-8;y+=18)box(scene,27+(i%3)*8,.8,27,glass,x,y,z)}
  for(let i=0;i<34;i++){const x=-900+(i*57)%1800,z=-600-(i%5)*125;cylinder(scene,1.1,.8,12,mat(0x74543a),x,6,z,7);const crown=new T.Mesh(new T.SphereGeometry(6,7,6),mat(0x28764c));crown.scale.set(.55,1.2,.55);crown.position.set(x,15,z);scene.add(crown)}
  // Aircraft model, facing runway direction.
  function makePlane(color=0xf0f2f3,accent=0xc63c32){const g=new T.Group();scene.add(g);const fus=mat(color,.38,.16),trim=mat(accent,.4,.12);const body=new T.Mesh(new T.CylinderGeometry(2.25,2.65,30,16),fus);body.rotation.x=Math.PI/2;g.add(body);const nose=new T.Mesh(new T.SphereGeometry(2.35,14,10),fus);nose.scale.set(1,.8,1.7);nose.position.z=15;g.add(nose);box(g,2.1,.18,3,trim,0,0,-14);box(g,45,.45,7,fus,0,0,-1);box(g,13,.35,5,fus,0,0,-12);box(g,1,6,5,trim,0,3,-12);for(const x of [-12,12]){const eng=new T.Mesh(new T.CylinderGeometry(1.8,1.8,6,12),mat(0x59636a,.45,.45));eng.rotation.x=Math.PI/2;eng.position.set(x,-2,-1);g.add(eng)}const cockpit=new T.Mesh(new T.SphereGeometry(1.7,10,8),glass);cockpit.scale.set(1,.48,.55);cockpit.position.set(0,1.65,16);g.add(cockpit);for(const x of [-1.7,1.7])for(const z of [-9,-4,1,6,11]){const win=new T.Mesh(new T.SphereGeometry(.23,6,5),glass);win.position.set(x,1.1,z);g.add(win)}return g}
  const fleetColors=[[0xf1f1ed,0xc83a32],[0xe6edf2,0x17648a],[0xf2e9d6,0x9c3131],[0xe8edf0,0x2d6b55],[0xf1f1ed,0x293e69]];
  const planes=fleetColors.map(c=>makePlane(...c));planes.forEach((p,i)=>{p.scale.setScalar(i===0?1.18:1);p.position.set(-185+i*72,2,-810-(i%2)*75);if(i%2)p.rotation.y=Math.PI});
  // Live airport display boards use canvas textures.
  function makeBoard(title,rows,x,z){const c=document.createElement('canvas');c.width=1024;c.height=512;const ctx=c.getContext('2d');const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const material=new T.MeshBasicMaterial({map:tex});const mesh=box(scene,70,34,2,dark,x,35,z);mesh.material=material;mesh.rotation.y=0;return{canvas:c,ctx,tex,title,rows,mesh}}
  const arrivalsBoard=makeBoard('ARRIVALS',[], -250,-965),departuresBoard=makeBoard('DEPARTURES',[],110,-965);
  const flightRows=['DOH  QATAR AIRWAYS','DYU  SHOHIN AIR','IST  EMIRATES','LHR  EMIRATES','HND  SKY EAST','KHI  AIR ARABIA'];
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
  const wind=new T.Group();scene.add(wind);cylinder(wind,.45,.6,24,white,420,12,-900,8);const sock=new T.Mesh(new T.ConeGeometry(2,18,8),red);sock.rotation.z=-Math.PI/2;sock.position.set(429,21,-900);wind.add(sock);
  let money=4500,passengers=0,checkedIn=0,arrivals=0,departures=0,terminalLv=0,gates=0,fleet=0,runways=2,missionIndex=0,routeIndex=0,timer=0,boardTimer=0;
  const routes=[{name:'DOHA',reward:360,cost:0},{name:'DUSHANBE',reward:520,cost:1800},{name:'ISTANBUL',reward:760,cost:4200},{name:'LONDON',reward:1100,cost:8500},{name:'TOKYO',reward:1600,cost:16000}];
  const costs={terminal:650,gate:900,planeBuy:1800,runway:3200,route:1800};
  function missionText(){const tier=Math.floor(missionIndex/6)+1;const n=missionIndex%6;return [
    'Обслужи '+(2*tier)+' прилёта',
    'Отправь '+(2*tier)+' рейса',
    'Набери '+(40+25*(tier-1))+' пассажиров',
    'Купи '+tier+' самолёт(а)',
    'Открой '+tier+' гейт(а)',
    'Построй '+(2+tier)+' полосы'
  ][n]}
  function completeMission(){const tier=Math.floor(missionIndex/6)+1,idx=missionIndex%6;const goals=[
    ()=>arrivals>=2*tier,()=>departures>=2*tier,()=>passengers>=40+25*(tier-1),
    ()=>fleet>=tier,()=>gates>=tier,()=>runways>=2+tier
  ];if(goals[idx]()){missionIndex++;money+=700;refresh();hud('DXB OPERATIONS','ЗАДАНИЕ ВЫПОЛНЕНО','Награда +$700','Следующее задание: '+missionText())}}
  function refresh(){
    ui('terminal').textContent='🏢 Терминал · $'+costs.terminal;
    ui('gate').textContent='🛬 Гейт · $'+costs.gate;
    ui('planeBuy').textContent='✈ Самолёт · $'+costs.planeBuy;
    ui('runway').textContent='🛬 Полоса · $'+costs.runway;
    ui('mission').textContent='📋 '+missionText();
    ui('route').textContent=routeIndex<routes.length-1?'🌍 '+routes[routeIndex+1].name+' · $'+costs.route:'🌍 Все маршруты открыты';
    hud('DUBAI INTERNATIONAL · DXB','LIVE AIRPORT','💰 $'+Math.floor(money).toLocaleString()+'<br>👥 '+passengers+' пассажиров<br>🧾 Регистрация: '+checkedIn+'<br>🛬 '+arrivals+' прилётов · 🛫 '+departures+' вылетов<br>✈ '+(2+fleet)+' самолёта · 🌍 '+routes[routeIndex].name,'Регистрация · посадка · руление · взлёт');
  }
  function buy(type){const cost=costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}money-=cost;if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'boarding':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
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
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'||jobs[i].state==='checkin'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=780,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
+Math.floor(money).toLocaleString()+'<br>👥 '+passengers+' пассажиров<br>🧾 Регистрация: '+checkedIn+'<br>🛬 '+arrivals+' прилётов · 🛫 '+departures+' вылетов<br>✈ '+(2+fleet)+' самолёта · 🌍 '+routes[routeIndex].name,'Регистрация · посадка · руление · взлёт')}
  function buy(type){const cost=costs[type];if(money<cost){hud('DXB OPERATIONS','НЕ ХВАТАЕТ СРЕДСТВ','Нужно ещё $'+(cost-money),'Доход поступает за обслуживание рейсов');return}money-=cost;if(type==='terminal'){terminalLv++;box(terminal,42,7,65,roof,-360-terminalLv*22,30,-1040);costs.terminal=Math.round(cost*1.55)}if(type==='gate'){gates++;const x=-200-gates*54;box(scene,48,8,25,blue,x,4,-870);box(scene,40,2,25,roof,x,9,-870);for(let i=0;i<5;i++)person(x-15+i*7,-850,0);costs.gate=Math.round(cost*1.65)}if(type==='planeBuy'){fleet++;const p=makePlane(...fleetColors[fleet%fleetColors.length]);p.position.set(-180+(fleet%4)*100,2,-810-Math.floor(fleet/4)*55);planes.push(p);jobs.push({p,state:'parked',t:0,origin:fleet,route:fleet%(routeIndex+1)});costs.planeBuy=Math.round(cost*1.75)}if(type==='runway'){runways++;const x=runways%2?370:-370;box(scene,92,.35,3900,asphalt,x,0,0);for(let z=-1870;z<1870;z+=88)box(scene,2,.06,38,white,x,.22,z);costs.runway=Math.round(cost*2)}if(type==='route'&&routeIndex<routes.length-1){routeIndex++;costs.route=routes[routeIndex+1]?.cost||25000}refresh();completeMission()}
  ui('terminal').onclick=()=>buy('terminal');ui('gate').onclick=()=>buy('gate');ui('planeBuy').onclick=()=>buy('planeBuy');ui('runway').onclick=()=>buy('runway');ui('route').onclick=()=>routeIndex<routes.length-1?buy('route'):hud('ROUTE NETWORK','ALL DESTINATIONS OPEN','Международная сеть DXB','Продолжай расширять терминал и авиапарк');ui('mission').onclick=()=>hud('DXB MISSIONS','БЕСКОНЕЧНЫЕ ЗАДАНИЯ','🎯 '+missionText()+'<br>🏆 Награда $700','Выполни цель, чтобы открыть следующее задание');
  // Each aircraft has its own independent flight cycle and status.
  const jobs=planes.map((p,i)=>({p,state:i===0?'approach':i===1?'boarding':i===2?'takeoff':'parked',t:i===0?4:i===1?6:i===2?2:8,origin:i,route:i%routes.length}));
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
      else if(j.state==='taxi'){const q=Math.min(j.t/7,1);p.position.set(-185+q*75,2,-730-q*70);p.rotation.y=q*.13;if(q>=1)setPlaneState(j,'boarding')}
      else if(j.state==='boarding'){if(j.t>12){passengers+=12+gates*3;money+=90+terminalLv*25;setPlaneState(j,'pushback')}}
      else if(j.state==='pushback'){const q=Math.min(j.t/5,1);p.position.x=-110-q*55;p.rotation.y=-q*.12;if(q>=1)setPlaneState(j,'takeoff')}
      else if(j.state==='takeoff'){const q=Math.min(j.t/17,1);p.position.set(-165,2+160*q,-800+2300*q);p.rotation.x=.12;if(q>=1){departures++;money+=routes[j.route].reward+fleet*50;setPlaneState(j,'return');completeMission()}}
      else if(j.state==='return'){if(j.t>7){j.route=(j.route+1)% (routeIndex+1);setPlaneState(j,'approach')}}
      else if(j.state==='parked'){if(j.t>20)setPlaneState(j,'approach')}
    }
    for(let i=0;i<people.length;i++){const p=people[i],a=timer*p.speed*.22+p.route;p.g.position.x=p.x+Math.sin(a)*11;p.g.position.z=p.z+Math.cos(a*.83)*15;p.g.rotation.y=Math.atan2(Math.cos(a*.83),Math.cos(a)) ;for(const limb of p.g.children){if(limb.geometry.type==='CylinderGeometry'&&limb.position.y<1.1)limb.rotation.x=Math.sin(timer*5+p.phase)*.3}}
    tug.position.x=-150+Math.sin(timer*.25)*60;tug.position.z=-760+Math.cos(timer*.25)*30;shuttle.position.x=-40+Math.sin(timer*.18)*130;shuttle.position.z=-820+Math.cos(timer*.18)*45;fuel.position.x=60+Math.sin(timer*.2)*35;fuel.position.z=-740+Math.cos(timer*.2)*25;carts.forEach((c,i)=>{c.position.x=-110+i*40+Math.sin(timer*.4+i)*16;c.position.z=-700+i*28+Math.cos(timer*.4+i)*12});
    wind.rotation.y=Math.sin(timer*.5)*.18;planes.slice(0,2).forEach((p,i)=>{if(jobs[i].state==='boarding'){p.position.y=2;p.rotation.y=Math.sin(timer*.25)*.015}});
    if(boardTimer>5){boardTimer=0;drawBoard(arrivalsBoard,Math.floor(timer/5)%6);drawBoard(departuresBoard,(Math.floor(timer/5)+2)%6);refresh()}
    const orbit=780,horizontal=orbit*Math.cos(camPitch);camera.position.set(Math.sin(camYaw)*horizontal,orbit*Math.sin(camPitch),Math.cos(camYaw)*horizontal-880);camera.lookAt(lookAt);
  },dispose(){for(const id of ['terminal','gate','planeBuy','runway','mission','route'])ui(id).onclick=null;renderer.domElement.removeEventListener('pointerdown',onDown);renderer.domElement.removeEventListener('pointermove',onMove);renderer.domElement.removeEventListener('pointerup',onUp);renderer.domElement.removeEventListener('pointercancel',onUp)}};
}
