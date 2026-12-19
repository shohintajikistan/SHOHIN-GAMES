import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const canvas=document.createElement('canvas');document.body.insertBefore(canvas,document.body.firstChild);
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8fc9ed);scene.fog=new THREE.Fog(0x8fc9ed,650,3600);
const camera=new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,7000);camera.position.set(0,20,-48);
scene.add(new THREE.HemisphereLight(0xd9efff,0x526844,2));const sun=new THREE.DirectionalLight(0xfff1d5,3);sun.position.set(-180,280,-100);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);scene.add(sun);
const mat=(c,r=.85,m=0)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const grass=mat(0x568d48),grass2=mat(0x61964f),asphalt=mat(0x303840),concrete=mat(0x92999b),white=mat(0xf3f1df),yellow=mat(0xf1bd43),blue=mat(0x1f6e9a,.35,.25),glass=mat(0x3d7185,.25,.25),roof=mat(0xd5dadd,.6);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;scene.add(ground);
for(let i=0;i<14;i++){const p=new THREE.Mesh(new THREE.PlaneGeometry(260,700),grass2);p.rotation.x=-Math.PI/2;p.position.set((i%2?1:-1)*(240+i*85),-.16,-i*390);scene.add(p)}
const slab=(w,h,l,m,x,y,z,parent=scene)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);o.position.set(x,y,z);o.castShadow=true;o.receiveShadow=true;parent.add(o);return o};
slab(92,.25,2600,asphalt,0,0,0);slab(108,.12,2600,concrete,-100,-.04,0);slab(108,.12,2600,concrete,100,-.04,0);slab(5,.04,2580,white,-43,.15,0);slab(5,.04,2580,white,43,.15,0);
for(let z=-1250;z<1300;z+=95)slab(1.8,.045,38,white,0,.16,z);
for(const e of [-1,1])for(let i=0;i<10;i++)slab(3,.05,52,white,e*(12+i*7),.16,e*1245);
// Apron and taxiway beside the runway.
slab(360,.18,250,concrete,-210,-.02,-760);slab(18,.12,500,asphalt,-20,-.01,-590);
for(let z=-870;z<-430;z+=42)slab(2,.04,18,yellow,-20,.08,z);
for(let i=0;i<4;i++){let z=-840+i*58;slab(2,.04,34,yellow,-280,.13,z);slab(2,.04,34,yellow,-140,.13,z)}
for(let z=-1250;z<=1250;z+=100)for(const x of [-49,49]){const l=new THREE.Mesh(new THREE.SphereGeometry(1,8,6),mat(0xd9efff,.2));l.position.set(x,.8,z);scene.add(l)}
// Starter passenger terminal, apron service block and control tower.
const airportBuildings=new THREE.Group();scene.add(airportBuildings);
const terminal=new THREE.Group();airportBuildings.add(terminal);
slab(250,17,54,roof,-300,8.5,-920,terminal);slab(244,8,4,glass,-300,7,-892,terminal);slab(244,8,4,glass,-300,7,-948,terminal);slab(260,2,62,roof,-300,18,-920,terminal);
for(let i=0;i<12;i++)slab(1.2,7,1,white,-420+i*22,7,-889,terminal);
slab(45,30,42,concrete,-465,15,-1010,terminal);slab(49,2,46,roof,-465,31,-1010,terminal);
const tower=new THREE.Group();airportBuildings.add(tower);slab(12,42,12,concrete,-455,21,-950,tower);slab(22,8,22,glass,-455,45,-950,tower);slab(26,2,26,roof,-455,50,-950,tower);
const hangar=new THREE.Group();airportBuildings.add(hangar);slab(100,24,80,concrete,85,12,-930,hangar);slab(106,3,86,roof,85,25,-930,hangar);slab(4,17,65,blue,34,9,-930,hangar);
const plane=new THREE.Group();scene.add(plane);
function makePlane(target,color=0xe4e9ed){const body=mat(color,.42,.18);const fus=new THREE.Mesh(new THREE.CylinderGeometry(.48,.72,12,16),body);fus.rotation.x=Math.PI/2;target.add(fus);const nose=new THREE.Mesh(new THREE.SphereGeometry(.49,16,12),body);nose.scale.set(1,.8,1.35);nose.position.z=6;target.add(nose);const wings=new THREE.Mesh(new THREE.BoxGeometry(19,.22,2.6),mat(0xc6d0d7,.4,.2));wings.position.set(0,-.1,.1);target.add(wings);const tail=new THREE.Mesh(new THREE.BoxGeometry(6,.16,1.3),body);tail.position.set(0,.25,-4.8);target.add(tail);const fin=new THREE.Mesh(new THREE.BoxGeometry(.22,2,1.6),blue);fin.position.set(0,1,-4.8);target.add(fin);const cockpit=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),glass);cockpit.scale.set(1,.55,1.7);cockpit.position.set(0,.37,3.5);target.add(cockpit);for(const x of [-1,1]){const engine=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,2.1,12),mat(0x687782,.4,.4));engine.rotation.x=Math.PI/2;engine.position.set(x*5,-.5,-.2);target.add(engine)}target.scale.setScalar(.9)}
makePlane(plane);
const parked=[];
function rebuildFleet(level){for(const p of parked)scene.remove(p);parked.length=0;for(let i=0;i<level;i++){const p=new THREE.Group();makePlane(p,i%2?0xe9e5d7:0xd7e7ee);p.position.set(-280+i*58,1,-840-(i%2)*48);p.rotation.y=Math.PI;scene.add(p);parked.push(p)}}
let builtLevels=[-1,-1,-1,-1];
function rebuildBuildings(tLevel,rLevel,fLevel,routeLevel){if(builtLevels[0]===tLevel&&builtLevels[1]===rLevel&&builtLevels[2]===fLevel&&builtLevels[3]===routeLevel)return;builtLevels=[tLevel,rLevel,fLevel,routeLevel];terminal.scale.set(1+tLevel*.13,1+tLevel*.08,1+tLevel*.12);tower.scale.set(1,1+tLevel*.12,1);hangar.scale.set(1+fLevel*.18,1,1);rebuildFleet(fLevel);if(rLevel>0){/* longer threshold markings visually signal runway works */}}
const cloudMat=mat(0xffffff);for(let i=0;i<22;i++){const c=new THREE.Group();c.position.set((Math.sin(i*18.2)*.5+.5)*3200-1600,190+(i%5)*24,(Math.cos(i*7.1)*.5+.5)*3200-1600);for(let j=0;j<4;j++){const p=new THREE.Mesh(new THREE.SphereGeometry(18+(j%2)*8,10,8),cloudMat);p.position.set(j*20,Math.sin(j)*5,0);c.add(p)}scene.add(c)}
const controls={left:false,right:false,up:false,down:false};for(const [id,key] of Object.entries({left:'left',right:'right',up:'up',down:'down'})){const el=document.getElementById(id);const on=e=>{e.preventDefault();controls[key]=true;el.classList.add('on')};const off=e=>{e.preventDefault();controls[key]=false;el.classList.remove('on')};el.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,off))}
const throttle=document.getElementById('throttle'),phaseText=['САМОЛЁТ НА СТОЯНКЕ','РАЗБЕГ ПО ПОЛОСЕ','В ПОЛЁТЕ','ПОСАДКА'];let core,last=performance.now(),camTarget=new THREE.Vector3(),desired=new THREE.Vector3();
const buttons=[['terminalBuy',0,'Терминал'],['runwayBuy',1,'Полоса'],['fleetBuy',2,'Флот'],['routeBuy',3,'Маршруты']];
const cost=(type,level)=>[1200+level*900,1800+level*1600,2200+level*2000,3200+level*2400][type];
function buy(type){if(!core)return;const ok=core._airport_buy(type);if(ok)updateShop();else{const b=document.getElementById(buttons[type][0]);b.animate([{transform:'translateX(0)'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'translateX(0)'}],{duration:180})}}
buttons.forEach(([id,type])=>document.getElementById(id).onclick=()=>buy(type));
function updateShop(){if(!core)return;const levels=[core._airport_terminal(),core._airport_runway(),core._airport_fleet(),core._airport_routes()],max=[5,4,5,5];buttons.forEach(([id,type,label])=>{const b=document.getElementById(id),lv=levels[type];b.textContent=['🏢','🛫','✈','🌍'][type]+' '+label+' · '+(lv>=max[type]?'МАКС': '$'+cost(type,lv)+' · ур. '+lv);b.disabled=lv>=max[type]});rebuildBuildings(...levels)}
function enterMode(mode){
 if(!core){document.getElementById('loadError').style.display='block';return}
 document.getElementById('launch').style.display='none';
 document.getElementById('controls').style.display=mode==='pilot'?'flex':'none';
 document.getElementById('build').style.display=mode==='manager'?'grid':'none';
 document.getElementById('hint').textContent=mode==='pilot'?'Газ — разгон · ▲ — поднять нос · ◀ ▶ — поворот':'РЕЖИМ УПРАВЛЕНИЯ АЭРОПОРТОМ · строй и улучшай';
 document.getElementById('phase').textContent=mode==='pilot'?'РЕЖИМ ПИЛОТА':'УПРАВЛЕНИЕ АЭРОПОРТОМ';
}
document.getElementById('pilotMode').onclick=()=>enterMode('pilot');
document.getElementById('managerMode').onclick=()=>enterMode('manager');
async function boot(){try{
 const mod=await import('../airport-core.js');
 core=await mod.default();
 if(!core)throw new Error('WebAssembly module did not initialize');
 core._airport_reset();
 updateShop();
 animate();
}catch(e){
 document.getElementById('phase').textContent='ОШИБКА ЗАГРУЗКИ ЯДРА';
 document.getElementById('loadError').style.display='block';
 document.getElementById('loadError').textContent='Ошибка: '+(e&&e.message?e.message:String(e));
 console.error('SHOHIN airport core:',e);
}}
function animate(now=performance.now()){requestAnimationFrame(animate);if(!core)return;const dt=Math.min((now-last)/1000,.05);last=now;const steer=(controls.right?1:0)-(controls.left?1:0),pitch=(controls.up?1:0)-(controls.down?1:0);core._airport_step(dt,Number(throttle.value),steer,pitch,0);
const x=core._airport_x(),y=core._airport_y(),z=core._airport_z(),heading=core._airport_heading();plane.position.set(x,y+1.1,z);plane.rotation.set(-core._airport_pitch(),heading,core._airport_roll());camTarget.set(x,y+3,z);desired.set(x-Math.sin(heading)*42,y+17,z-Math.cos(heading)*42);camera.position.lerp(desired,1-Math.exp(-dt*2.4));camera.lookAt(camTarget);
const speed=core._airport_speed(),fuel=core._airport_fuel(),money=core._airport_money(),flights=core._airport_flights(),phase=core._airport_phase();document.getElementById('phase').textContent=phaseText[phase]||phaseText[0];document.getElementById('stats').innerHTML='💰 $'+Math.floor(money).toLocaleString('en-US')+'<br>✈ '+flights+' рейсов · ⛽ '+Math.floor(fuel)+'% · '+Math.round(speed*3.6)+' км/ч';updateShop();renderer.render(scene,camera)}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5))});boot();