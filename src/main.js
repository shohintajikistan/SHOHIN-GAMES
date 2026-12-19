import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';
const $=id=>document.getElementById(id);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;document.body.insertBefore(renderer.domElement,document.body.firstChild);
const camera=new THREE.PerspectiveCamera(60,innerWidth/innerHeight,.1,12000);
const controls={left:false,right:false,up:false,down:false};
for(const k of Object.keys(controls)){const el=$(k);const on=e=>{e.preventDefault();controls[k]=true},off=e=>{e.preventDefault();controls[k]=false};el.addEventListener('pointerdown',on);['pointerup','pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,off))}
const throttle=$('throttle');let active=null,scene=null,clock=new THREE.Clock();
function setHud(name,phase,stats,hint){$('gameName').textContent=name;$('phase').textContent=phase;$('stats').innerHTML=stats;$('hint').textContent=hint}
async function start(which){try{$('error').style.display='none';if(active?.dispose)active.dispose();scene=new THREE.Scene();camera.position.set(0,20,-45);$('menu').style.display='none';$('gameHud').style.display='flex';$('back').style.display='block';$('controls').style.display=which==='flight'?'flex':'none';$('folderToggle').style.display=which==='airport'?'block':'none';$('actions').classList.remove('open');throttle.value=which==='flight'?'0.58':'0';
const module=which==='flight'?await import('./flight.js'):await import('./airport.js');
active=await module.createGame({THREE,scene,camera,renderer,controls,throttle,hud:setHud,ui:$});clock.getDelta();animate();}catch(e){console.error(e);$('error').textContent='Не удалось запустить игру: '+(e?.message||e);$('error').style.display='block';$('menu').style.display='grid';$('gameHud').style.display='none';$('back').style.display='none'}}
function animate(){if(!active)return;requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.05);active.update(dt);renderer.render(scene,camera)}
$('folderToggle').onclick=()=>{$('actions').classList.toggle('open')};
$('openFlight').onclick=()=>start('flight');$('openAirport').onclick=()=>start('airport');
$('back').onclick=()=>{if(active?.dispose)active.dispose();active=null;scene=null;$('menu').style.display='grid';$('gameHud').style.display='none';$('back').style.display='none';$('controls').style.display='none';$('actions').classList.remove('open');$('folderToggle').style.display='none';$('hint').textContent=''};
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));if(active?.resize)active.resize()});
