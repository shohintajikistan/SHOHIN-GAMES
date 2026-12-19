import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const canvas = document.createElement('canvas');
document.body.insertBefore(canvas, document.body.firstChild);
const renderer = new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.6));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fc9ed);
scene.fog = new THREE.Fog(0x8fc9ed,650,3600);
const camera = new THREE.PerspectiveCamera(58,innerWidth/innerHeight,.1,7000);
camera.position.set(0,20,-48);
scene.add(new THREE.HemisphereLight(0xd9efff,0x526844,2.0));
const sun = new THREE.DirectionalLight(0xfff1d5,3.1); sun.position.set(-180,280,-100); sun.castShadow=true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const grass=mat(0x568d48), grass2=mat(0x61964f), asphalt=mat(0x303840), concrete=mat(0x92999b), white=mat(0xf3f1df), yellow=mat(0xf1bd43), blue=mat(0x1f6e9a,.35,.25);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(7000,7000),grass);ground.rotation.x=-Math.PI/2;ground.position.y=-.18;ground.receiveShadow=true;scene.add(ground);
for(let i=0;i<14;i++){const patch=new THREE.Mesh(new THREE.PlaneGeometry(260,700),grass2);patch.rotation.x=-Math.PI/2;patch.position.set((i%2?1:-1)*(240+i*85),-.16,-i*390);scene.add(patch)}
const runway=new THREE.Group();scene.add(runway);
const slab=(w,h,l,m,x,y,z,parent=runway)=>{const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,l),m);o.position.set(x,y,z);o.receiveShadow=true;o.castShadow=true;parent.add(o);return o};
slab(92,.25,2600,asphalt,0,0,0);
slab(108,.12,2600,concrete,-100, -.04,0);slab(108,.12,2600,concrete,100,-.04,0);
slab(5,.04,2580,white,-43,.15,0);slab(5,.04,2580,white,43,.15,0);
for(let z=-1250;z<1300;z+=95)slab(1.8,.045,38,white,0,.16,z);
for(const end of [-1,1]){for(let i=0;i<10;i++)slab(3,.05,52,white,end*(12+i*7),.16,end*1245)}
// Wide apron and taxi lane: the first small-airport infrastructure.
slab(330,.18,180,concrete,0,-.02,-1450);
slab(18,.12,420,asphalt,125,-.01,-1180);
for(let z=-1370;z<-980;z+=42){slab(2,.04,18,yellow,125,.08,z)}
// Simple painted parking stand boxes.
for(let i=0;i<3;i++){const z=-1510-i*48;slab(2,.04,34,yellow, -65,.13,z);slab(2,.04,34,yellow,65,.13,z)}
// Runway side lights, sparse to keep mobile rendering light.
for(let z=-1250;z<=1250;z+=100){for(const x of [-49,49]){const light=new THREE.Mesh(new THREE.SphereGeometry(1.15,8,6),mat(0xd9efff,.2));light.position.set(x,.8,z);scene.add(light)}}

const plane=new THREE.Group();scene.add(plane);
const fuselage=new THREE.Mesh(new THREE.CylinderGeometry(.48,.72,12,16),mat(0xe4e9ed,.42,.2));fuselage.rotation.x=Math.PI/2;fuselage.position.z=0;fuselage.castShadow=true;plane.add(fuselage);
const nose=new THREE.Mesh(new THREE.SphereGeometry(.49,16,12),mat(0xf2f5f6,.3));nose.scale.set(1,.8,1.35);nose.position.z=6;plane.add(nose);
const wing=new THREE.Mesh(new THREE.BoxGeometry(19,.22,2.6),mat(0xc6d0d7,.4,.25));wing.position.set(0,-.1,.1);wing.castShadow=true;plane.add(wing);
const tail=new THREE.Mesh(new THREE.BoxGeometry(6,.16,1.3),mat(0xc6d0d7,.4,.2));tail.position.set(0,.25,-4.8);plane.add(tail);
const fin=new THREE.Mesh(new THREE.BoxGeometry(.22,2,1.6),blue);fin.position.set(0,1,-4.8);plane.add(fin);
const cockpit=new THREE.Mesh(new THREE.SphereGeometry(.5,16,12),mat(0x244b61,.22,.3));cockpit.scale.set(1,.55,1.7);cockpit.position.set(0,.37,3.5);plane.add(cockpit);
for(const x of [-1,1]){const engine=new THREE.Mesh(new THREE.CylinderGeometry(.48,.48,2.1,12),mat(0x687782,.4,.4));engine.rotation.x=Math.PI/2;engine.position.set(x*5,-.5,-.2);plane.add(engine)}
plane.scale.setScalar(.9);

const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
for(let i=0;i<26;i++){const c=new THREE.Group();const x=(Math.sin(i*18.2)*.5+.5)*3200-1600,z=(Math.cos(i*7.1)*.5+.5)*3200-1600;c.position.set(x,190+(i%5)*24,z);for(let j=0;j<4;j++){const p=new THREE.Mesh(new THREE.SphereGeometry(18+j%2*8,10,8),cloudMat);p.position.set(j*20,Math.sin(j)*5,0);c.add(p)}scene.add(c)}
const controls={left:false,right:false,up:false,down:false};
for(const [id,key] of Object.entries({left:'left',right:'right',up:'up',down:'down'})){const el=document.getElementById(id);const on=e=>{e.preventDefault();controls[key]=true;el.classList.add('on')};const off=e=>{e.preventDefault();controls[key]=false;el.classList.remove('on')};el.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,off))}
const throttle=document.getElementById('throttle');
let core;
const phaseText=['САМОЛЁТ НА СТОЯНКЕ','РАЗБЕГ ПО ПОЛОСЕ','В ПОЛЁТЕ','ПОСАДКА'];
async function boot(){try{const mod=await import('./airport-core.js');core=await mod.default();core._airport_reset();document.getElementById('start').onclick=()=>{document.getElementById('launch').style.display='none'};animate()}catch(err){document.getElementById('phase').textContent='ОШИБКА ЗАГРУЗКИ ЯДРА';console.error(err)}}
let last=performance.now(),camTarget=new THREE.Vector3(),desired=new THREE.Vector3();
function animate(now=performance.now()){requestAnimationFrame(animate);if(!core)return;const dt=Math.min((now-last)/1000,.05);last=now;
const steer=(controls.right?1:0)-(controls.left?1:0),pitch=(controls.up?1:0)-(controls.down?1:0);
core._airport_step(dt,Number(throttle.value),steer,pitch,0);
const x=core._airport_x(),y=core._airport_y(),z=core._airport_z(),heading=core._airport_heading();
plane.position.set(x,y+1.1,z);plane.rotation.set(-core._airport_pitch(),heading,core._airport_roll());
camTarget.set(x,y+3,z);desired.set(x-Math.sin(heading)*42,y+17,z-Math.cos(heading)*42);camera.position.lerp(desired,1-Math.exp(-dt*2.4));camera.lookAt(camTarget);
const speed=core._airport_speed(),fuel=core._airport_fuel(),money=core._airport_money(),flights=core._airport_flights(),phase=core._airport_phase();
document.getElementById('phase').textContent=phaseText[phase]||phaseText[0];
document.getElementById('stats').textContent='💰 $'+Math.floor(money).toLocaleString('en-US')+' · ✈ '+flights+' рейсов · ⛽ '+Math.floor(fuel)+'% · '+Math.round(speed*3.6)+' км/ч';
renderer.render(scene,camera)}
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.6))});
boot();
