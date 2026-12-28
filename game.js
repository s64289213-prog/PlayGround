import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const canvas=document.querySelector('#scene');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.setSize(innerWidth,innerHeight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
const scene=new THREE.Scene();scene.background=new THREE.Color(0x9cb5b0);scene.fog=new THREE.FogExp2(0x9cb5b0,.0085);
const camera=new THREE.PerspectiveCamera(54,innerWidth/innerHeight,.1,420);
const clock=new THREE.Clock();
const hemi=new THREE.HemisphereLight(0xffe6c1,0x59645b,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd49a,3.2);sun.position.set(-38,62,18);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-55;sun.shadow.camera.right=55;sun.shadow.camera.top=60;sun.shadow.camera.bottom=-60;sun.shadow.bias=-.00015;scene.add(sun);
const fill=new THREE.DirectionalLight(0xa6c9d2,.6);fill.position.set(45,24,-50);scene.add(fill);
const mats={road:new THREE.MeshStandardMaterial({color:0x343a38,roughness:.95}),sidewalk:new THREE.MeshStandardMaterial({color:0x968e7b,roughness:1}),concrete:new THREE.MeshStandardMaterial({color:0xb8aa8d,roughness:.95}),white:new THREE.MeshStandardMaterial({color:0xf0e8d5,roughness:.56}),rubber:new THREE.MeshStandardMaterial({color:0x171a18,roughness:.9}),glass:new THREE.MeshPhysicalMaterial({color:0x8db1b0,roughness:.22,metalness:.18,transparent:true,opacity:.8}),darkGlass:new THREE.MeshPhysicalMaterial({color:0x243b3b,roughness:.2,metalness:.3}),gold:new THREE.MeshStandardMaterial({color:0xd9a657,roughness:.44,metalness:.25}),lamp:new THREE.MeshBasicMaterial({color:0xffe6a3}),metal:new THREE.MeshStandardMaterial({color:0x59605a,metalness:.7,roughness:.38})};
const boxGeo=new THREE.BoxGeometry(1,1,1),cylGeo=new THREE.CylinderGeometry(.5,.5,1,12),sphereGeo=new THREE.SphereGeometry(1,12,8);
function box(parent,mat,pos,scale,cast=true){const m=new THREE.Mesh(boxGeo,mat);m.position.set(...pos);m.scale.set(...scale);m.castShadow=cast;m.receiveShadow=true;parent.add(m);return m}
function cylinder(parent,mat,pos,rTop,rBottom,height,segments=12,rotX=0){const m=new THREE.Mesh(new THREE.CylinderGeometry(rTop,rBottom,height,segments),mat);m.position.set(...pos);m.rotation.x=rotX;m.castShadow=true;parent.add(m);return m}
function seeded(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function mat(color,roughness=.82,metalness=0){return new THREE.MeshStandardMaterial({color,roughness,metalness})}
function signTexture(text,bg='#b64f35',fg='#fff0c8'){const c=document.createElement('canvas');c.width=512;c.height=128;const x=c.getContext('2d');x.fillStyle=bg;x.fillRect(0,0,512,128);x.fillStyle='#e3b969';x.fillRect(0,0,512,5);x.fillRect(0,123,512,5);x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font='bold 54px "Noto Nastaliq Urdu",serif';x.fillText(text,256,69);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return new THREE.MeshStandardMaterial({map:t,roughness:.65})}
const signs=[signTexture('کراچی چائے','#87452e'),signTexture('جنرل اسٹور','#466457'),signTexture('موٹر ورکشاپ','#805b32'),signTexture('کپڑے گھر','#744c61'),signTexture('تازہ نان','#a75a31'),signTexture('گلزار بازار','#375b59')];
const buildingColors=[0xc9a879,0xb99470,0xd1c2a4,0x9f775e,0xb7aa8b,0xd6c6a5,0xa88f72,0xd1ab7f];
const accentColors=[0x3e5a50,0x9a4933,0x405765,0xb8883f,0x734957,0x5b6250];
const city=new THREE.Group();scene.add(city);
// street bed, side lanes, pavements and worn lane markings
box(city,mats.road,[0,-.17,-40],[17,.34,240],false);
box(city,mats.sidewalk,[-10,-.06,-40],[3,.22,240],false);box(city,mats.sidewalk,[10,-.06,-40],[3,.22,240],false);
box(city,mat(0x202827),[-11.8,-.12,-40],[.7,.32,240],false);box(city,mat(0x202827),[11.8,-.12,-40],[.7,.32,240],false);
for(let z=-155;z<80;z+=13){box(city,mat(0xd0c3a9,.9),[0,.01,z],[.12,.025,5.2],false);box(city,mat(0x9a8b76),[-9.98,.08,z],[.045,.04,1.3],false);box(city,mat(0x9a8b76),[9.98,.08,z],[.045,.04,1.3],false)}
// cross-street openings and far horizon blocks
for(let z=-12;z>-155;z-=36){box(city,mats.road,[0,-.15,z],[78,.3,7],false);for(let x=-32;x<36;x+=8)box(city,mat(0xe4ddca),[x,.015,z],[3,.03,.13],false)}
// distant skyline
for(let i=0;i<20;i++){const x=(i-10)*12,z=-172-seeded(i)*24,h=9+seeded(i+44)*25;const b=box(city,mat(buildingColors[i%8]),[x,h/2,z],[9,h,11],false);b.castShadow=false;box(city,mat(0x575e56),[x,h+.35,z],[9.4,.7,11.4],false)}
// dense mixed-use shop fronts, balconies and rooftops
for(let side of [-1,1])for(let i=0;i<16;i++){
 const z=8-i*11.3+(seeded(i+side*22)-.5)*2;const x=side*(15.9+seeded(i+8)*2.1),w=7+seeded(i+30)*3.3,depth=8+seeded(i+11)*5,h=9+seeded(i+41)*8;
 const base=buildingColors[Math.floor(seeded(i+4)*buildingColors.length)],accent=accentColors[Math.floor(seeded(i+17)*accentColors.length)],g=new THREE.Group();city.add(g);
 box(g,mat(base),[x,h/2,z],[w,h,depth]);box(g,mat(0x82735e),[x,h+.18,z],[w+.35,.36,depth+.3]);
 // front face storefront shutters, awnings, sign panels
 const front=x-side*(w/2+.065);const shopMat=mat(accent,.76);
 box(g,shopMat,[front,.95,z],[.18,1.7,depth*.72]);box(g,mat(0x252b28),[front-side*.11,1.18,z],[.06,1.15,depth*.47]);
 const awn=mat(accent);box(g,awn,[front-side*.65,2.22,z],[1.3,.25,depth*.86]);
 const label=new THREE.Mesh(boxGeo,signs[(i+(side===1?2:0))%signs.length]);label.position.set(front-side*.16,3.02,z);label.scale.set(.11,1.1,depth*.67);g.add(label);
 // varied upper windows and balconies
 for(let row=0;row<Math.floor((h-4)/3.2);row++)for(let col=-1;col<=1;col++){
  const zz=z+col*depth*.24;const yy=4.5+row*3.1;if(yy>h-1)continue;
  box(g,mats.darkGlass,[front-side*.03,yy,zz],[.11,1.22,1.4]);box(g,mat(0x8a816d),[front-side*.11,yy-.67,zz],[.18,.12,1.65]);
  if((i+row+col)%3===0){box(g,mat(accent),[front-side*.28,yy+.54,zz],[.54,.08,1.68]);for(let k=-2;k<=2;k++)cylinder(g,mats.metal,[front-side*.31,yy+.2,zz+k*.29],.018,.018,.7,6)}
 }
 // rooftop tanks, vents and stair headhouses
 if(i%2===0){box(g,mat(0xc7b99b),[x,h+1.1,z],[2.5,2.2,2.4]);cylinder(g,mat(0x69746b),[x+w*.27,h+1.2,z+depth*.22],.85,.85,1.4,16);box(g,mat(0x665c4d),[x-w*.25,h+.6,z-depth*.18],[1.5,1.2,1.6])}
 // hanging fabric shade and sidewalk crate
 if(i%3===0){box(g,mat(0x9c4835),[front-side*1.1,2.55,z],[2.1,.12,depth*.48]);box(g,mat(0x6a4830),[front-side*1.3,.38,z+side*depth*.35],[.7,.7,.7])}
}
// Street furniture, workshops, trees, poles and dense overhead utility lines
for(let side of [-1,1])for(let i=0;i<18;i++){
 const z=5-i*10.4,x=side*(10.9+seeded(i*7+side)*.55),g=new THREE.Group();city.add(g);
 if(i%4===0){ // chai cart and striped parasol
  box(g,mat(0x84633e),[x,.68,z],[1.35,1.05,1.2]);box(g,mat(0x3e4e41),[x,.22,z],[1.55,.18,1.4]);cylinder(g,mat(0x333632),[x,.11,z],.13,.13,.12,12,Math.PI/2);
  cylinder(g,mat(0x734533),[x,2.22,z],.07,.07,2.2);const canopy=new THREE.Mesh(new THREE.ConeGeometry(1.45,.65,8),mat(i%2?0xa64d38:0xe6c489));canopy.position.set(x,2.6,z);canopy.castShadow=true;city.add(canopy);
  for(let k=0;k<3;k++)cylinder(g,mat(0xc5b58c),[x-.38+k*.38,1.27,z-.35],.1,.1,.15,10);
 }else if(i%4===1){ // little mechanic bay with wheels
  box(g,mat(0x524b3b),[x,.62,z],[1.8,1.2,1.5]);for(let k=0;k<3;k++)cylinder(g,mats.rubber,[x-.7+k*.65,.22,z-.84],.36,.36,.19,16,Math.PI/2);box(g,mat(0xd0a74e),[x,.8,z-.79],[.5,.4,.06]);
 }else if(i%4===2){ // leafy street tree
  cylinder(g,mat(0x604a36),[x,1.8,z],.18,.27,3.6,8);for(let n=0;n<4;n++){const crown=new THREE.Mesh(sphereGeo,mat([0x58674b,0x69734d,0x738056][(i+n)%3]));crown.position.set(x+(seeded(i+n)*.9-.45),3.7+seeded(i+n+8)*.7,z+(seeded(i+n+13)*.9-.45));crown.scale.set(1.1,1,1.15);crown.castShadow=true;g.add(crown)}
 }else{ // bollards and colorful produce boxes
  for(let k=0;k<4;k++){cylinder(g,mat(k===0?0xc88045:0x555e53),[x-.7+k*.45,.45,z],.1,.14,.9,8);if(k<2)box(g,mat(k?0x9c4835:0x677447),[x+.45,.45,z-1.05-k*.34],[.48,.6,.48])}
 }
 // electric poles: timber shaft, ceramic crossbar and sagging three-wire spans
 if(i%2===0){const px=side*12.7,pz=z-4;cylinder(city,mat(0x544d42),[px,5.1,pz],.12,.17,10.2,8);box(city,mat(0x514b43),[px,9.7,pz],[.15,.16,1.7]);
   for(let q=-1;q<=1;q++){const wire=new THREE.Mesh(new THREE.CylinderGeometry(.018,.018,11,5),mat(0x262b29));wire.position.set(px+side*5.5,9.35-Math.abs(q)*.25,pz+q*.5);wire.rotation.z=Math.PI/2;city.add(wire)}
   for(let q=-1;q<=1;q++){const ins=new THREE.Mesh(new THREE.SphereGeometry(.09,7,5),mat(0xddd0ae));ins.position.set(px,9.86,pz+q*.52);city.add(ins)}
 }
}
// Tiny road grit catches sunlight without obscuring driving
const dustGeo=new THREE.BufferGeometry(),dustCount=310,dustPos=new Float32Array(dustCount*3);for(let i=0;i<dustCount;i++){dustPos[i*3]=(seeded(i+300)-.5)*34;dustPos[i*3+1]=.4+seeded(i+500)*7;dustPos[i*3+2]=-190+seeded(i+700)*220}dustGeo.setAttribute('position',new THREE.BufferAttribute(dustPos,3));const dust=new THREE.Points(dustGeo,new THREE.PointsMaterial({color:0xf2d6a5,size:.075,transparent:true,opacity:.26,depthWrite:false}));scene.add(dust);
// Non-player traffic uses the same modular vehicle pieces as the player's car
function makeCar(color=0x5d805f,scale=1,kind='sedan'){
 const g=new THREE.Group(),paint=mat(color,.3,.28),trim=mat(0x242a27,.4,.45),wheelMat=mat(0x181b1a,.85),glass=mat(0x263e40,.2,.3),chrome=mat(0xb9b8a8,.24,.8);
 const length=kind==='bus'?5.8:kind==='rickshaw'?2.7:4.15,width=kind==='bus'?2.25:kind==='rickshaw'?1.5:1.9;
 box(g,paint,[0,.72,0],[width, .68,length]);
 if(kind==='bus'){box(g,paint,[0,1.45,-.05],[width*.91,.95,length*.78]);box(g,glass,[0,1.55,-.05],[width*.93,.64,length*.7]);for(let z=-2.2;z<2.3;z+=.55)box(g,mat(0x31504d),[-width*.47,1.52,z],[.05,.65,.38]);box(g,trim,[0,.3,0],[width+.06,.18,length*.92]);}
 else if(kind==='rickshaw'){box(g,paint,[0,1.25,-.1],[width*.88,.82,length*.58]);box(g,glass,[0,1.42,-.14],[width*.83,.45,length*.45]);box(g,mat(0x241e18),[0,1.69,-.1],[width*1.02,.16,length*.69]);box(g,mat(0x272d29),[0,1.11,.78],[width*.86,.64,.04]);}
 else{box(g,paint,[0,1.25,-.22],[width*.85,.55,length*.51]);box(g,glass,[0,1.29,-.21],[width*.82,.42,length*.48]);box(g,paint,[0,1.08,.64],[width*.83,.18,.65]);box(g,paint,[0,1.08,-.78],[width*.83,.18,.42]);}
 // bumpers and lamps
 box(g,trim,[0,.42,-length*.49],[width*1.04,.18,.13]);box(g,trim,[0,.42,length*.49],[width*1.04,.18,.13]);for(let s of [-1,1]){box(g,mat(0xffe6b5,.2),[s*width*.36,.78,-length*.5],[.32,.19,.09]);box(g,mat(0xc64534),[s*width*.36,.78,length*.5],[.28,.17,.08]);if(kind!=='rickshaw'){box(g,chrome,[s*width*.51,.8,-.4],[.12,.12,.17]);box(g,chrome,[s*width*.51,.8,.42],[.12,.12,.17])}}
 const wheelZ=kind==='rickshaw'?[.68]:[-length*.31,length*.31];for(let z of wheelZ)for(let s of [-1,1]){const wh=new THREE.Mesh(new THREE.CylinderGeometry(.35,.35,.22,16),wheelMat);wh.rotation.z=Math.PI/2;wh.position.set(s*(width/2+.01),.38,z);wh.castShadow=true;g.add(wh);cylinder(g,chrome,[s*(width/2+.13),.38,z],.15,.15,.035,12,Math.PI/2)}
 g.scale.setScalar(scale);g.userData={length,width};return g;
}
const player=makeCar(0x346353);player.position.set(0,0,9);scene.add(player);
const traffic=[];const trafficColors=[0xc3aa71,0x8c3931,0x467077,0x454947,0xc0c1ad,0x7d573a];
for(let i=0;i<15;i++){const kind=i%8===0?'bus':i%4===0?'rickshaw':'sedan',v=makeCar(kind==='rickshaw'?0x29917b:kind==='bus'?0x9b4533:trafficColors[i%trafficColors.length],kind==='bus'?.9:.82,kind);v.position.set((i%2===0?-1:1)*(i%3===0?4.6:2.1),0,-12-i*13.8);v.rotation.y=i%2===0?Math.PI:0;scene.add(v);traffic.push({mesh:v,dir:i%2===0?-1:1,speed:5+seeded(i+22)*5,home:v.position.z})}
// Motorbikes, a familiar two-wheeler silhouette with rider helmet
function makeBike(color=0x9d3e2e){const g=new THREE.Group(),frame=mat(color,.4,.2),black=mat(0x191c1b,.8),rider=mat(0x3d4d47);for(let z of [-.68,.7]){const w=new THREE.Mesh(new THREE.TorusGeometry(.29,.075,8,14),black);w.rotation.y=Math.PI/2;w.position.set(0,.35,z);g.add(w)}box(g,frame,[0,.7,0],[.28,.28,.8]);box(g,black,[0,.95,.25],[.38,.16,.48]);cylinder(g,rider,[0,1.35,-.1],.2,.23,.7,10);const head=new THREE.Mesh(sphereGeo,mat(0x283a3b,.3));head.position.set(0,1.82,-.24);head.scale.set(.23,.24,.23);g.add(head);box(g,mat(0xd9d3be),[0,1.84,-.43],[.38,.12,.13]);return g}
for(let i=0;i<9;i++){const b=makeBike([0x8a392c,0x356b58,0xb28a43,0x405e75][i%4]);b.position.set(i%2?3.9:-3.9,0,-8-i*20);b.rotation.y=i%2?Math.PI:0;scene.add(b);traffic.push({mesh:b,dir:i%2?1:-1,speed:7+seeded(i+50)*4,home:b.position.z,bike:true})}
// Walking residents on the pavements, kept clear of the driving lanes
const walkers=[];const clothes=[0x554c3e,0x6d4234,0x485c50,0x534b63,0x967447,0x3d595d];
for(let i=0;i<18;i++){const g=new THREE.Group(),shirt=mat(clothes[i%clothes.length]),trouser=mat(i%3===0?0x3e4541:0x74654f);const x=(i%2?1:-1)*(8.3+seeded(i+120)*1.5),z=5-seeded(i+88)*170;
 cylinder(g,trouser,[0,.51,0],.22,.24,.8,8);box(g,shirt,[0,1.14,0],[.5,.65,.3]);const head=new THREE.Mesh(sphereGeo,mat(0x9b6b4c));head.position.y=1.65;head.scale.set(.19,.23,.19);g.add(head);if(i%3===0){const shawl=box(g,mat(0xd0b890),[0,1.34,.19],[.48,.46,.05]);shawl.rotation.x=-.15}g.position.set(x,0,z);scene.add(g);walkers.push({mesh:g,baseX:x,phase:seeded(i+41)*8,amp:.4+seeded(i+56)*.4,dir:i%2?1:-1})}
// Checkpoints: four short, distinct jobs make this a complete playable loop
const missions=[
 {title:'بازار کا راستہ',desc:'Deliver the parcel to Saddar Bazaar',x:0,z:-45,street:'BURNS ROAD',line:'بھائی، جلدی کرو، ہمیں بازار پہنچنا ہے!'},
 {title:'سواری کا انتظار',desc:'Pick up a passenger near the old cinema',x:-5.5,z:-91,street:'M.A. JINNAH ROAD',line:'چلو، آج شہر کا چکر لگاتے ہیں!'},
 {title:'گاڑی کی مرمت',desc:'Visit the mechanic workshop in Kharadar',x:5.5,z:-136,street:'KHARADAR LANE',line:'گاڑی ذرا ورکشاپ پر روکنا۔'},
 {title:'شہر کی سیر',desc:'Explore the waterfront road and find the view',x:0,z:-181,street:'NAPIER QUARTER',line:'یہ شہر کبھی سونا نہیں ہوتا۔'}
];let missionIndex=0,missionStart=0,gameStarted=false,paused=false,camMode=0,lastTime=0,keys={};let velocity=0,yaw=0,steer=0,distTravelled=0,soundOn=false;
const checkpoint=new THREE.Group();scene.add(checkpoint);
const halo=new THREE.Mesh(new THREE.TorusGeometry(2.4,.11,10,42),new THREE.MeshBasicMaterial({color:0xf2bd62,transparent:true,opacity:.9}));halo.rotation.x=Math.PI/2;halo.position.y=.23;checkpoint.add(halo);
const beacon=new THREE.Mesh(new THREE.CylinderGeometry(.13,.5,7,12,1,true),new THREE.MeshBasicMaterial({color:0xf6c56e,transparent:true,opacity:.13,side:THREE.DoubleSide,depthWrite:false}));beacon.position.y=4;checkpoint.add(beacon);
const targetDot=new THREE.Mesh(new THREE.SphereGeometry(.38,16,12),new THREE.MeshStandardMaterial({color:0xffe6a3,emissive:0xa56c26,emissiveIntensity:1.6,roughness:.25}));targetDot.position.y=1.2;checkpoint.add(targetDot);
function setMission(){const m=missions[missionIndex];checkpoint.position.set(m.x,.1,m.z);document.querySelector('#mission-title').textContent=m.title;document.querySelector('#mission-description').textContent=m.desc;document.querySelector('#street-name').textContent=m.street;document.querySelector('#subtitle').textContent='"'+m.line+'"';document.querySelector('.mission-no').textContent=String(missionIndex+1).padStart(2,'0')+' / 04';document.querySelector('#progress-fill').style.width='24%';missionStart=distTravelled}
setMission();
const keyMap={ArrowUp:'forward',KeyW:'forward',ArrowDown:'back',KeyS:'back',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'brake'};
addEventListener('keydown',e=>{if(keyMap[e.code]){keys[keyMap[e.code]]=true;e.preventDefault()}if(e.code==='KeyC')camMode=(camMode+1)%3;if(e.code==='Escape'){paused=!paused;document.querySelector('#pause-indicator').classList.toggle('show',paused)}});
addEventListener('keyup',e=>{if(keyMap[e.code])keys[keyMap[e.code]]=false});
document.querySelectorAll('.touch-controls button').forEach(button=>{const key=button.dataset.control;button.addEventListener('pointerdown',e=>{e.preventDefault();button.setPointerCapture(e.pointerId);keys[key]=true});for(const ev of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(ev,()=>keys[key]=false)});
document.querySelector('#start-button').addEventListener('click',()=>{gameStarted=true;document.querySelector('#start-overlay').classList.add('hidden');lastTime=performance.now()});
document.querySelector('#sound-toggle').addEventListener('click',e=>{soundOn=!soundOn;e.currentTarget.innerHTML=(soundOn?'♫':'♪')+' <small>'+(soundOn?'SOUND ON':'SOUND OFF')+'</small>'});
function completeMission(){missionIndex=(missionIndex+1)%missions.length;document.querySelector('#mission-toast').classList.add('show');setTimeout(()=>document.querySelector('#mission-toast').classList.remove('show'),2500);setMission();}
function approach(a,b){return a+(b-a)*.07}
function animate(now){requestAnimationFrame(animate);const dt=Math.min(.04,clock.getDelta());if(paused){renderer.render(scene,camera);return}
 const gas=keys.forward?1:0,back=keys.back?1:0,brake=keys.brake?1:0;
 if(gameStarted){if(gas)velocity=Math.min(23,velocity+dt*7.2);else if(back)velocity=Math.max(-7,velocity-dt*5.2);else velocity*=Math.pow(.985,dt*60);if(brake)velocity*=Math.pow(.84,dt*60);
 const steering=(keys.left?1:0)-(keys.right?1:0);steer=approach(steer,steering,.18);if(Math.abs(velocity)>.18)yaw+=steer*dt*(.68+Math.min(Math.abs(velocity)/11,.85))*(velocity<0?-1:1);
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw);player.position.x+=fx*velocity*dt;player.position.z+=fz*velocity*dt;player.position.x=THREE.MathUtils.clamp(player.position.x,-8.25,8.25);player.rotation.y=yaw;distTravelled+=Math.abs(velocity*dt);
 // Traffic streams past in both directions with gentle lane wandering.
 for(const v of traffic){const m=v.mesh;m.position.z+=v.dir*v.speed*dt;if(m.position.z>20)m.position.z=-196;if(m.position.z<-198)m.position.z=18;const side=v.bike?3.9:(Math.abs(m.position.x)>3.5?4.7:2.1);m.position.x=approach(m.position.x,(v.dir<0?1:-1)*side,.012);if(Math.abs(m.position.z-player.position.z)<3.2&&Math.abs(m.position.x-player.position.x)<1.9){velocity*=.94}}
 for(const w of walkers){w.phase+=dt*(1.1+Math.abs(velocity)*.04);w.mesh.position.x=w.baseX+Math.sin(w.phase*.3)*w.amp;w.mesh.position.z+=Math.sin(w.phase)*dt*.12*w.dir;w.mesh.rotation.y=Math.sin(w.phase*.3)*.2}
 const m=missions[missionIndex],d=Math.hypot(m.x-player.position.x,m.z-player.position.z);checkpoint.rotation.y+=dt*.32;halo.rotation.z+=dt*.3;document.querySelector('#speed').textContent=String(Math.round(Math.abs(velocity)*3.6)).padStart(2,'0');document.querySelector('#gear').textContent=velocity<-.2?'R':velocity>.5?String(Math.min(5,Math.floor(velocity/4.5)+1)):'N';document.querySelector('#mission-distance').textContent=(d/1000).toFixed(2)+' KM';document.querySelector('#progress-fill').style.width=Math.max(8,Math.min(100,100-d/1.2))+'%';if(d<3.2)completeMission();
 }
 const target=new THREE.Vector3(player.position.x,0,player.position.z);
 const followDistance=camMode===0?10:camMode===1?6:15,followHeight=camMode===0?5.4:camMode===1?3.2:8;
 const camPos=new THREE.Vector3(player.position.x+Math.sin(yaw)*followDistance,followHeight,player.position.z+Math.cos(yaw)*followDistance);
 camera.position.lerp(camPos,1-Math.pow(.0008,dt));camera.lookAt(player.position.x-Math.sin(yaw)*2,1.05,player.position.z-Math.cos(yaw)*2);
 const marker=missions[missionIndex];const mapPlayer=document.querySelector('.map-player');mapPlayer.setAttribute('cx',37+THREE.MathUtils.clamp((player.position.x+8)*4.5,0,90));mapPlayer.setAttribute('cy',102-THREE.MathUtils.clamp((9-player.position.z)*.35,0,83));
 renderer.render(scene,camera);
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.8))}
addEventListener('resize',resize);
// Soft sunlit ground layer underneath the roads and lots.
const ground=new THREE.Mesh(new THREE.PlaneGeometry(260,300),mat(0x978c73,1));ground.rotation.x=-Math.PI/2;ground.position.set(0,-.43,-48);ground.receiveShadow=true;scene.add(ground);
// A subtle warm sky glow and sun disc near the hazy horizon.
const sunDisc=new THREE.Mesh(new THREE.SphereGeometry(3.2,20,16),new THREE.MeshBasicMaterial({color:0xffdfaa,transparent:true,opacity:.45}));sunDisc.position.set(-49,31,-157);scene.add(sunDisc);
camera.position.set(0,6.2,19);camera.lookAt(0,1,0);
requestAnimationFrame(animate);
