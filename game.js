(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('world'),ctx=canvas.getContext('2d',{alpha:false});
const W=4200,H=3600,G=420,R=108;
let vw=innerWidth,vh=innerHeight,dpr=1,last=0,playing=false,paused=false,keys={},touch={x:0,y:0},drive={};
const player={x:850,y:770,dir:0,walk:0,inCar:null,jump:0,cloth:0,health:100,cash:1200};
let camera={x:850,y:770},wanted=0,crimeAt=0,missionIndex=0,interactionTarget=null;
const missions=[['شہر میں پہنچیں','صدر بازار کے نشان تک پہنچیں',1250,770,'travel'],['گاڑی لے کر گیراج جائیں','قریب گاڑی میں بیٹھیں اور گیراج جائیں',1880,770,'drive'],['اپنے دوست سے ملاقات کریں','دوست کا انتظار گلی میں ہے',1880,1260,'talk'],['مارکیٹ تک گاڑی چلائیں','لیاری مارکیٹ کے باہر رکیں',2710,1260,'drive'],['پولیس سے بچ کر محفوظ مقام تک پہنچیں','پولیس کی نظر سے دور رہیں',2710,2050,'escape'],['شہر کے دوسرے حصے تک پہنچیں','پل پار کر کے ملیر کی طرف جائیں',3550,2050,'travel'],['دوائی ہسپتال پہنچائیں','عباسی ہسپتال کے نشان پر جائیں',3550,770,'drive'],['بس اسٹاپ سے سواری لیں','بس اڈے پر مسافر سے بات کریں',2720,770,'talk'],['پارک میں سامان واپس کریں','فیملی پارک تک پہنچیں',1250,2050,'travel'],['گھر کا راستہ ڈھونڈیں','اپنے محلے کے دروازے تک جائیں',850,770,'travel']].map(a=>({title:a[0],objective:a[1],x:a[2],y:a[3],kind:a[4]}));
let seed=198612;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296),clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),dist=(x,y,a,b)=>Math.hypot(x-a,y-b);
let buildings=[],people=[],vehicles=[],police=[],decor=[];
const palette=['#d8c6a5','#c6b28e','#c5c8b7','#d1a888','#bcb7a1','#d8d1bc','#b6c1b2','#d2bca0'],shops=['جنرل اسٹور','چائے خانہ','دواخانہ','کراچی بیکری','نور ہوٹل','المدینہ مارکیٹ','موبائل زون','کپڑے گھر','فیملی ریسٹورنٹ','آٹو ورکشاپ','سبزی منڈی','کتاب گھر'];
function resize(){vw=innerWidth;vh=innerHeight;dpr=Math.min(devicePixelRatio||1,1.5);canvas.width=vw*dpr;canvas.height=vh*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}addEventListener('resize',resize);resize();
function createCity(){
 for(let gx=0;gx<10;gx++)for(let gy=0;gy<9;gy++){
  const bx=gx*G+R/2+12,by=gy*G+R/2+12;
  for(let ix=0;ix<2;ix++)for(let iy=0;iy<2;iy++){
   const q=rand();buildings.push({x:bx+ix*145+8+rand()*8,y:by+iy*145+7+rand()*8,w:118+rand()*12,h:112+rand()*12,color:palette[Math.floor(rand()*palette.length)],label:shops[Math.floor(rand()*shops.length)],kind:q>.96?'landmark':'shop',height:q>.74?2:q>.4?1:0});
  }
  if(rand()>.74)decor.push({x:bx+290,y:by+60});
 }
 buildings.push({x:3000,y:222,w:185,h:142,color:'#d8cfb4',label:'مسجد نور',kind:'mosque',height:2},{x:3400,y:1280,w:183,h:132,color:'#d9d3bb',label:'سٹی ہسپتال',kind:'hospital',height:2},{x:2210,y:1275,w:165,h:123,color:'#d8bd9d',label:'پولیس اسٹیشن',kind:'police',height:2},{x:2200,y:2225,w:176,h:130,color:'#c9d2c2',label:'سرکاری اسکول',kind:'school'},{x:720,y:2250,w:185,h:145,color:'#9cae7c',label:'فیملی پارک',kind:'park'});
 for(let i=0;i<38;i++)vehicles.push({x:rand()*W,y:rand()*H,dir:0,vertical:rand()>.5,spd:35+rand()*34,type:['car','rickshaw','bike','bus','taxi'][Math.floor(rand()*5)],color:['#e8e4d7','#3e746b','#b85b45','#c8ae59','#486887'][Math.floor(rand()*5)],lane:rand()>.5?1:-1});
 for(let i=0;i<42;i++)people.push({x:rand()*W,y:rand()*H,dir:rand()*6.28,spd:8+rand()*12,phase:rand()*8,shirt:['#a54b37','#387467','#d5a843','#435d83','#e0d7c3'][Math.floor(rand()*5)],pants:['#333c3d','#564b42','#7c816c'][Math.floor(rand()*3)]});
}createCity();
function toast(t){const e=$('toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove('show'),2300)}
function pos(){return player.inCar||player}
function nearestVehicle(){let best=null,bd=72;for(const v of vehicles){const d=dist(player.x,player.y,v.x,v.y);if(d<bd){bd=d;best=v}}return best}
function targetDistance(){const m=missions[missionIndex],p=pos();return dist(p.x,p.y,m.x,m.y)}
function updateMission(){const m=missions[missionIndex];$('mission-title').textContent=m.title;$('mission-objective').textContent=m.objective;$('mission-step').textContent=String(missionIndex+1).padStart(2,'0')+' / 10';$('mission-progress').style.width=(missionIndex+1)*10+'%'}
function completeMission(){missionIndex++;if(missionIndex>=10){missionIndex=0;toast('تمام مشنز مکمل! آپ شہر کے ہیرو ہیں');player.cash+=3000}else{toast('مشن مکمل ہوگیا  •  +₨ 500');player.cash+=500}updateMission()}
function crime(){wanted=Math.min(5,wanted+1);crimeAt=performance.now();toast('پولیس آپ کا پیچھا کر رہی ہے!');while(police.length<Math.min(7,wanted+1)){const a=rand()*6.28;police.push({x:clamp(player.x+Math.cos(a)*360,30,W-30),y:clamp(player.y+Math.sin(a)*360,30,H-30),spd:65+wanted*12,dir:0})}}
function action(){
 if(!playing)return;
 if(player.inCar){const c=player.inCar;player.x=c.x+25;player.y=c.y+15;c.occupied=false;player.inCar=null;$('speedometer').classList.remove('show');$('drive-pad').classList.remove('active');toast('آپ گاڑی سے باہر آگئے');return}
 const car=nearestVehicle();if(car){car.occupied=true;car.spd=0;player.inCar=car;$('speedometer').classList.add('show');$('drive-pad').classList.add('active');crime();toast('گاڑی میں بیٹھ گئے');return}
 const m=missions[missionIndex],d=targetDistance();if(d<115&&['talk','escape'].includes(m.kind)){completeMission();return}
 if(interactionTarget?.type==='shop'){player.cash=Math.max(0,player.cash-80);toast('خریداری مکمل — پانی اور ناشتہ شامل')}else if(interactionTarget?.type==='npc')toast('السلام علیکم! شہر میں خوش آمدید۔');else toast('قریب کوئی چیز نہیں جس سے بات ہو سکے');
}
function tree(x,y){ctx.fillStyle='#3d533e';ctx.fillRect(x-2,y+1,4,12);ctx.fillStyle='#55754d';ctx.beginPath();ctx.arc(x,y,10,0,7);ctx.fill();ctx.fillStyle='#789364';ctx.beginPath();ctx.arc(x-3,y-3,5,0,7);ctx.fill()}
function drawGround(){
 ctx.fillStyle='#849b70';ctx.fillRect(0,0,vw,vh);ctx.save();ctx.translate(-camera.x+vw/2,-camera.y+vh/2);const l=camera.x-vw/2,t=camera.y-vh/2;
 ctx.fillStyle='#748b65';for(let x=Math.floor(l/54)*54;x<l+vw;x+=54)for(let y=Math.floor(t/54)*54;y<t+vh;y+=54)if(((x/54+y/54)|0)%3===0)ctx.fillRect(x+10,y+13,2,2);
 for(let x=0;x<=W;x+=G){ctx.fillStyle='#b9b19d';ctx.fillRect(x-R/2-10,t-10,R+20,vh+20);ctx.fillStyle='#475052';ctx.fillRect(x-R/2,t-10,R,vh+20);ctx.strokeStyle='#d2c58f66';ctx.lineWidth=2;ctx.setLineDash([17,18]);ctx.beginPath();ctx.moveTo(x,t);ctx.lineTo(x,t+vh);ctx.stroke();ctx.setLineDash([])}
 for(let y=0;y<=H;y+=G){ctx.fillStyle='#b9b19d';ctx.fillRect(l-10,y-R/2-10,vw+20,R+20);ctx.fillStyle='#475052';ctx.fillRect(l-10,y-R/2,vw+20,R);ctx.strokeStyle='#d2c58f66';ctx.setLineDash([17,18]);ctx.beginPath();ctx.moveTo(l,y);ctx.lineTo(l+vw,y);ctx.stroke();ctx.setLineDash([])}
 for(let x=Math.floor(l/G)*G;x<l+vw+G;x+=G)for(let y=Math.floor(t/G)*G;y<t+vh+G;y+=G){ctx.fillStyle='#ddd7c1aa';for(let i=-3;i<=3;i++){ctx.fillRect(x+i*10-3,y-R/2+8,5,20);ctx.fillRect(x+i*10-3,y+R/2-28,5,20)}}
 ctx.fillStyle='#96a47a';ctx.fillRect(8*G+45,0,W-8*G,H);for(let i=0;i<80;i++){ctx.fillStyle=i%4?'#7a966b':'#a2ad80';ctx.beginPath();ctx.arc(3460+(i*137)%740,(i*227)%H,5+i%5,0,7);ctx.fill()}ctx.restore();
}
function drawBuildings(){
 ctx.save();ctx.translate(-camera.x+vw/2,-camera.y+vh/2);const l=camera.x-vw/2-180,t=camera.y-vh/2-180,r=camera.x+vw/2+180,b=camera.y+vh/2+180;
 for(const o of buildings){if(o.x+o.w<l||o.x>r||o.y+o.h<t||o.y>b)continue;const{x,y,w,h}=o;
  if(o.kind==='park'){ctx.fillStyle='#6b8c5c';ctx.beginPath();ctx.roundRect(x,y,w,h,12);ctx.fill();for(let i=0;i<10;i++)tree(x+18+(i*53)%150,y+20+(i*37)%120);ctx.fillStyle='#d9d1b3';ctx.fillRect(x+w*.45,y+10,8,h-20)}
  else{ctx.fillStyle='#28363855';ctx.fillRect(x+6,y+9,w,h);ctx.fillStyle=o.color;ctx.beginPath();ctx.roundRect(x,y,w,h,7);ctx.fill();ctx.fillStyle='#ffffff2a';ctx.fillRect(x+5,y+5,w-10,4);
   if(o.kind==='mosque'){ctx.fillStyle='#c2ab75';for(let i=0;i<3;i++){ctx.beginPath();ctx.arc(x+45+i*48,y+31,21,Math.PI,0);ctx.fill();ctx.fillRect(x+24+i*48,y+31,42,19)}ctx.fillRect(x+w-30,y-35,7,60)}else{ctx.fillStyle=o.kind==='police'?'#34544e':o.kind==='hospital'?'#d9d3bb':'#a8774e';ctx.fillRect(x+7,y+8,w-14,17);if(o.kind==='hospital'){ctx.fillStyle='#b95548';ctx.fillRect(x+w/2-3,y+12,6,18);ctx.fillRect(x+w/2-9,y+18,18,6)}}
   for(let i=0;i<Math.floor((w-18)/25);i++){ctx.fillStyle='#607c78';ctx.fillRect(x+10+i*25,y+34,12,15)}ctx.fillStyle='#456b5f';ctx.fillRect(x+8,y+h-24,w-16,15);ctx.fillStyle='#f3e5c4';ctx.font='10px "Noto Nastaliq Urdu",sans-serif';ctx.textAlign='center';ctx.fillText(o.label,x+w/2,y+h-13);if(o.height){ctx.strokeStyle='#60695c';for(let i=0;i<3;i++){ctx.beginPath();ctx.moveTo(x+12+i*12,y+5);ctx.lineTo(x+12+i*12,y-8);ctx.stroke()}}
  }
 }
 for(const d of decor)if(d.x>l&&d.x<r&&d.y>t&&d.y<b)tree(d.x,d.y);ctx.restore();
}
function drawVehicle(v){
 ctx.save();ctx.translate(v.x,v.y);ctx.rotate(v.dir);const s=v.type==='bus'?1.5:v.type==='bike'?.72:1;ctx.scale(s,1);
 ctx.fillStyle='#18232677';ctx.beginPath();ctx.ellipse(2,5,21,11,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=v.color;ctx.beginPath();ctx.roundRect(-20,-10,40,20,6);ctx.fill();ctx.fillStyle='#bad0c9';ctx.beginPath();ctx.roundRect(-8,-7,15,14,3);ctx.fill();ctx.fillStyle='#283638';ctx.fillRect(-15,-12,7,3);ctx.fillRect(10,-12,7,3);ctx.fillRect(-15,9,7,3);ctx.fillRect(10,9,7,3);ctx.fillStyle='#f4d781';ctx.fillRect(16,-7,3,4);ctx.fillRect(16,3,3,4);ctx.restore();
}
function drawPerson(p,isPlayer=false){
 ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.dir||0);const bob=isPlayer&&Math.hypot(touch.x,touch.y)>.05?Math.sin(p.walk||0)*2:0;
 ctx.fillStyle='#17222655';ctx.beginPath();ctx.ellipse(0,7,8,4,0,0,Math.PI*2);ctx.fill();ctx.fillStyle=p.pants||'#35413c';ctx.fillRect(-5,1+bob,4,10);ctx.fillRect(1,1-bob,4,10);ctx.fillStyle=p.shirt||'#3c7568';ctx.beginPath();ctx.roundRect(-7,-8,14,12,4);ctx.fill();ctx.fillStyle='#c58e68';ctx.beginPath();ctx.arc(0,-11,5,0,Math.PI*2);ctx.fill();if(isPlayer){ctx.fillStyle=['#354b48','#7e5642','#49607d'][player.cloth%3];ctx.fillRect(-7,-8,14,4)}ctx.restore();
}
function drawMarker(){const m=missions[missionIndex],pulse=7+Math.sin(performance.now()/210)*3;ctx.save();ctx.translate(-camera.x+vw/2,-camera.y+vh/2);ctx.strokeStyle='#d5f16a';ctx.lineWidth=3;ctx.beginPath();ctx.arc(m.x,m.y,pulse+7,0,Math.PI*2);ctx.stroke();ctx.fillStyle='#d5f16a';ctx.beginPath();ctx.arc(m.x,m.y,5,0,7);ctx.fill();ctx.restore()}
function drawWorld(){drawGround();drawBuildings();drawMarker();for(const v of vehicles)if(Math.abs(v.x-camera.x)<vw&&Math.abs(v.y-camera.y)<vh)drawVehicle(v);for(const p of people)if(Math.abs(p.x-camera.x)<vw&&Math.abs(p.y-camera.y)<vh)drawPerson(p);for(const p of police){drawVehicle({...p,type:'car',color:'#e4e6d9'});ctx.fillStyle='#d94f46';ctx.fillRect(p.x-5,p.y-17,10,4)}if(!player.inCar)drawPerson(player,true);else drawVehicle(player.inCar)}
function blocked(x,y){for(const b of buildings){if(x>b.x-12&&x<b.x+b.w+12&&y>b.y-12&&y<b.y+b.h+12)return true}return false}
function moveEntity(obj,dx,dy){let nx=clamp(obj.x+dx,18,W-18),ny=clamp(obj.y+dy,18,H-18);if(!blocked(nx,obj.y))obj.x=nx;if(!blocked(obj.x,ny))obj.y=ny}
function update(dt){
 if(!playing||paused)return;const p=pos();let ax=(keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+touch.x,ay=(keys.s||keys.arrowdown?1:0)-(keys.w||keys.arrowup?1:0)+touch.y;let mag=Math.hypot(ax,ay);if(mag>1){ax/=mag;ay/=mag}
 let speed=player.inCar?0:145;if(player.inCar){const c=player.inCar;const turn=(keys.a||keys.arrowleft||drive.left?-1:0)+(keys.d||keys.arrowright||drive.right?1:0);const gas=keys.w||keys.arrowup||drive.gas,brake=keys.s||keys.arrowdown||drive.brake;c.spd=clamp(c.spd+(gas?150:brake?-220:-25)*dt,-60,210);c.dir+=turn*dt*(1.9+Math.abs(c.spd)/140);if(drive.handbrake)c.spd*=Math.pow(.08,dt);moveEntity(c,Math.cos(c.dir)*c.spd*dt,Math.sin(c.dir)*c.spd*dt);player.x=c.x;player.y=c.y;$('speed').textContent=String(Math.round(Math.abs(c.spd)*.48)).padStart(2,'0');speed=0}else if(mag){player.dir=Math.atan2(ay,ax);player.walk+=dt*12;moveEntity(player,ax*speed*dt,ay*speed*dt)}
 for(const v of vehicles){if(v.occupied)continue;v.phase=(v.phase||rand()*8)+dt;if(v.vertical){v.dir=Math.PI/2*v.lane;v.y+=v.spd*dt*v.lane;if(v.y<0)v.y=H;if(v.y>H)v.y=0}else{v.dir=v.lane>0?0:Math.PI;v.x+=v.spd*dt*v.lane;if(v.x<0)v.x=W;if(v.x>W)v.x=0}}
 for(const q of people){q.phase+=dt;if(q.phase>3){q.phase=0;q.dir+=(rand()-.5)*2}const nx=q.x+Math.cos(q.dir)*q.spd*dt,ny=q.y+Math.sin(q.dir)*q.spd*dt;if(!blocked(nx,ny)&&nx>5&&nx<W-5&&ny>5&&ny<H-5){q.x=nx;q.y=ny}else q.dir+=Math.PI*(.5+rand())}
 for(const cop of police){const a=Math.atan2(p.y-cop.y,p.x-cop.x);cop.dir=a;cop.x+=Math.cos(a)*cop.spd*dt;cop.y+=Math.sin(a)*cop.spd*dt;if(dist(cop.x,cop.y,p.x,p.y)<27){player.health=Math.max(0,player.health-8*dt);if(player.health===0){player.health=100;wanted=0;police=[];player.cash=Math.max(0,player.cash-250);toast('آپ محفوظ مقام پر واپس آگئے')}}}
 if(wanted&&performance.now()-crimeAt>18000){wanted=0;police=[];toast('پولیس کا پیچھا ختم ہوگیا')}
 if(targetDistance()<75&&['travel','drive'].includes(missions[missionIndex].kind))completeMission();
 const near=nearestVehicle(),nearNpc=people.find(q=>dist(q.x,q.y,player.x,player.y)<48),nearShop=buildings.find(b=>b.kind==='shop'&&dist(b.x+b.w/2,b.y+b.h/2,player.x,player.y)<90);interactionTarget=nearNpc?{type:'npc'}:nearShop?{type:'shop'}:null;
 const interact=$('interaction');if(near||nearNpc||nearShop){interact.classList.add('show');$('interaction-text').textContent=player.inCar?'باہر نکلیں':near?'گاڑی میں بیٹھیں':nearShop?'دکان':'بات کریں'}else interact.classList.remove('show');
 camera.x+=(p.x-camera.x)*Math.min(1,dt*6);camera.y+=(p.y-camera.y)*Math.min(1,dt*6);
 $('stars').innerHTML=Array.from({length:5},(_,i)=>`<span class="${i<wanted?'active':''}">${i<wanted?'★':'☆'}</span>`).join('');
 const districts=[['صدر بازار',850,770],['لیاری',2200,1250],['ملیر',3500,2000],['کلفٹن',1250,2200],['شہرِ نو',2700,750]];const d=districts.reduce((a,b)=>dist(p.x,p.y,b[1],b[2])<dist(p.x,p.y,a[1],a[2])?b:a);$('district-name').textContent=d[0];drawMinimap();
}
function drawMinimap(){const c=$('minimap'),m=c.getContext('2d'),s=c.width/W;m.clearRect(0,0,c.width,c.height);m.fillStyle='#6f8662';m.fillRect(0,0,c.width,c.height);m.fillStyle='#495457';for(let x=0;x<=W;x+=G)m.fillRect(x*s-3,0,6,c.height);for(let y=0;y<=H;y+=G)m.fillRect(0,y*s,c.width,6);m.fillStyle='#d0bfa1';for(const b of buildings)m.fillRect(b.x*s,b.y*s,Math.max(1,b.w*s),Math.max(1,b.h*s));const miss=missions[missionIndex];m.fillStyle='#d5f16a';m.beginPath();m.arc(miss.x*s,miss.y*s,4,0,7);m.fill();const p=pos();m.fillStyle='#f4f0e2';m.beginPath();m.arc(p.x*s,p.y*s,4,0,7);m.fill();m.strokeStyle='#f4f0e2';m.lineWidth=1;m.beginPath();m.arc(p.x*s,p.y*s,8,0,7);m.stroke()}
function showPanel(title,body){const panel=$('subpanel');panel.innerHTML=`<button class="panel-close" id="panel-close">×</button><div class="panel-kicker">پاکستان سٹی</div><h2>${title}</h2>${body}`;panel.classList.remove('hidden');$('menu-card').classList.add('hidden');$('overlay').classList.remove('hidden');$('panel-close').onclick=closePanel}
function closePanel(){ $('subpanel').classList.add('hidden');if(playing){$('overlay').classList.add('hidden');paused=false}else{$('menu-card').classList.remove('hidden')} }
function openPause(){if(!playing)return;paused=true;showPanel('کھیل روک دیا گیا',`<p>کھیل جاری رکھنے یا شہر کے اختیارات دیکھنے کے لیے منتخب کریں۔</p><button class="panel-action" id="resume-btn">کھیل جاری رکھیں</button><button class="panel-action secondary" id="pause-settings">اختیارات</button><div class="panel-note">آپ کے مشنز خودکار طور پر محفوظ ہیں</div>`);$('resume-btn').onclick=closePanel;$('pause-settings').onclick=()=>showPanel('اختیارات',`<p>موبائل پر بائیں پیڈ سے چلیں، دائیں ایکشن بٹن استعمال کریں۔</p><button class="panel-action" id="resume-settings">واپس کھیل میں</button>`),$('resume-settings')?.addEventListener('click',closePanel)}
function startGame(){playing=true;paused=false;$('overlay').classList.add('hidden');$('menu-card').classList.remove('hidden');$('subpanel').classList.add('hidden');updateMission();toast('خوش آمدید! شہر میں اپنا سفر شروع کریں۔')}
$('start-btn').addEventListener('click',startGame);
$('missions-btn').addEventListener('click',()=>showPanel('دس شہر مشنز',`<ol class="mission-list">${missions.map((m,i)=>`<li><b>${String(i+1).padStart(2,'0')}</b>${m.title}</li>`).join('')}</ol><button class="panel-action" id="panel-ok">واپس</button>`));
$('panel-close')?.addEventListener('click',closePanel);
$('settings-btn').addEventListener('click',()=>showPanel('اختیارات',`<p>WASD یا تیر والے بٹنوں سے حرکت کریں۔ E سے بات، گاڑی اور دکان کا ایکشن کریں۔ M سے نقشہ کھولیں۔</p><button class="panel-action" id="panel-ok">سمجھ گیا</button>`));
$('wardrobe-btn').addEventListener('click',()=>showPanel('لباس منتخب کریں',`<p>اپنے کردار کا انداز بدلیں۔</p><div class="wardrobe-options"><button data-cloth="0">سبز واسکٹ</button><button data-cloth="1">مٹیالا لباس</button><button data-cloth="2">نیلا لباس</button></div><button class="panel-action" id="panel-ok">واپس</button>`));
$('subpanel').addEventListener('click',e=>{if(e.target.id==='panel-ok')closePanel();if(e.target.dataset.cloth!==undefined){player.cloth=Number(e.target.dataset.cloth);toast('لباس تبدیل ہوگیا')}});
$('pause-btn').addEventListener('click',openPause);
function toggleMap(force){const panel=$('map-panel');panel.classList.toggle('open',force===undefined?!panel.classList.contains('open'):force);if(panel.classList.contains('open'))drawMinimap()}
$('map-toggle').addEventListener('click',()=>toggleMap());$('close-map').addEventListener('click',()=>toggleMap(false));
$('action-btn').addEventListener('pointerdown',e=>{e.preventDefault();action()});$('enter-btn').addEventListener('pointerdown',e=>{e.preventDefault();action()});$('jump-btn').addEventListener('pointerdown',e=>{e.preventDefault();player.jump=.25;player.y-=8;setTimeout(()=>{player.y+=8},140)});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(['arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault();keys[k]=true;if(k==='e')action();if(k==='m')toggleMap();if(k==='escape'){if($('map-panel').classList.contains('open'))toggleMap(false);else if(paused)closePanel();else openPause()}});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
const stick=$('stick'),knob=stick.querySelector('i');let stickPointer=null;
stick.addEventListener('pointerdown',e=>{e.preventDefault();stickPointer=e.pointerId;stick.setPointerCapture(e.pointerId);updateStick(e)});
stick.addEventListener('pointermove',e=>{if(e.pointerId===stickPointer)updateStick(e)});
function updateStick(e){const r=stick.getBoundingClientRect(),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),radius=r.width*.31,len=Math.hypot(dx,dy),scale=len>radius?radius/len:1;touch.x=dx/radius*scale;touch.y=dy/radius*scale;knob.style.transform=`translate(${touch.x*radius}px,${touch.y*radius}px)`}
function releaseStick(e){if(e.pointerId===stickPointer){stickPointer=null;touch.x=touch.y=0;knob.style.transform='translate(0,0)'}}stick.addEventListener('pointerup',releaseStick);stick.addEventListener('pointercancel',releaseStick);
document.querySelectorAll('[data-drive]').forEach(btn=>{const name=btn.dataset.drive;btn.addEventListener('pointerdown',e=>{e.preventDefault();drive[name]=true;btn.setPointerCapture(e.pointerId)});const up=()=>drive[name]=false;btn.addEventListener('pointerup',up);btn.addEventListener('pointercancel',up);btn.addEventListener('lostpointercapture',up)});
function frame(now){const dt=Math.min(.04,(now-last)/1000||0);last=now;update(dt);drawWorld();requestAnimationFrame(frame)}
updateMission();requestAnimationFrame(frame);
})();
