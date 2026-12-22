export function create({ctx:g,keys:k,pressed:p,tone,save,load,status}){
const W=320,H=180,levels=[
['GREENFIELD',2400,[[0,320],[365,650],[700,990],[1050,1390],[1450,1770],[1830,2400]],[[180,112,76],[410,104,76],[550,76,65],[750,110,80],[900,80,65],[1130,106,90],[1290,78,65],[1510,110,80],[1660,78,65],[1900,110,80],[2060,82,90]],[[580,24],[1350,24],[2130,30]],[1080,1860],[240,490,810,1190,1600,1990,2210],['#b9cfab','#a2b995','#89a581','#465c40','#71894c','#60744b','#d9e4c7']],
['CRYSTAL CAVE',2000,[[0,280],[335,610],[670,960],[1020,1290],[1350,1610],[1670,2000]],[[120,108,80],[210,78,58],[380,104,78],[520,78,62],[740,112,78],[870,82,64],[1110,103,95],[1390,110,76],[1500,80,64],[1740,100,100]],[[450,36],[900,24],[1200,36],[1550,30],[1890,24]],[1050,1700],[208,550,800,1140,1460,1810],['#374459','#465470','#586c82','#283344','#88b7c1','#43596c','#cddde0']],
['EMBER KEEP',2080,[[0,300],[355,640],[700,980],[1040,1320],[1380,2080]],[[140,104,84],[395,112,80],[535,80,64],[760,105,82],[900,78,65],[1110,100,76],[1250,82,60],[1460,105,90],[1600,79,65]],[[258,24],[560,30],[932,24],[1220,30],[1530,36]],[1060],[220,480,850,1170,1590],['#c99d85','#b77e72','#a56860','#663e43','#d0a36f','#8e5d54','#f0d5ae']]
];
let stage,end,blocks,spikes,flags,pal,x,y,vx,vy,on,face,cam,coins,enemies,score=0,lives=3,mode='title',inv,time,checkpoint,buffer,coyote,boss,shots,total=0,record=load()||{},best=Number(record.best3)||0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),controls='A:ジャンプ B:ダッシュ START:一時停止';
function enter(s){
stage=s;const [name,len,ground,ledges,sp,fl,foes,colors]=levels[s];
end=len;spikes=sp;flags=fl;pal=colors;
blocks=[...ground.map(([a,b])=>[a,152,b-a,28]),...ledges.map(a=>[...a,10])];
coins=ledges.flatMap(([a,b,w])=>[.25,.5,.75].map(t=>({x:a+w*t,y:b-12,got:false})));
enemies=foes.map((x,i)=>({x,home:x,d:1,dead:false,hop:i%2===1,y:138}));
checkpoint=30;time=0;boss=null;shots=[];respawn();inv=0;
status('STAGE '+(s+1)+' / '+name+'  '+controls);
}
function respawn(){x=checkpoint;y=136;vx=vy=0;on=true;face=1;cam=clamp(x-110,0,end-W);buffer=coyote=0}
function start(){score=total=0;lives=3;enter(0);mode='play';tone(440,.1)}
function hurt(force=false){if(inv>0&&!force)return false;lives--;tone(110,.25);
if(!lives){mode='over';return true}
respawn();inv=1.5;shots=[];if(boss){boss.t=0;boss.fired=false}return true}
function finish(){
let n=coins.filter(c=>c.got).length;total+=n;if(n===coins.length)score+=200;
if(stage<2){mode='next';tone(784,.3);return}
mode='win';score+=lives*100;best=Math.max(best,score);
record={...record,best3:best};status(save(record)?'ALL CLEAR / BEST SAVED':'ALL CLEAR / SAVE FAILED');tone(988,.4)
}
function beginBoss(){boss={x:end-150,hp:3,t:0,flash:0,fired:false};checkpoint=end-300;cam=end-W;status('BOSS: 緑の時に頭を3回踏む');tone(147,.2)}
function step(dt){
time+=dt;inv=Math.max(0,inv-dt);buffer=Math.max(0,buffer-dt);
coyote=on ? .08 :Math.max(0,coyote-dt);
let d=!!k.right-!!k.left;if(d)face=d;
vx+=(d*(k.b?150:92)-vx)*Math.min(1,dt*13);
if(buffer>0&&(on||coyote>0)){vy=-330;on=false;buffer=coyote=0;tone(520,.07)}
let old=y+16;x=clamp(x+vx*dt,boss?end-312:0,end-12);vy+=620*dt;let fall=vy;y+=vy*dt;on=false;
if(vy>=0){let top=Infinity;for(const [a,b,w] of blocks)if(x+12>a&&x<a+w&&old<=b+.1&&y+16>=b)top=Math.min(top,b);if(top<Infinity){y=top-16;vy=0;on=true}}
if(y>190){hurt(true);return}
for(const c of coins)if(!c.got&&Math.abs(x+6-c.x)<12&&Math.abs(y+8-c.y)<15){c.got=true;score+=10;tone(880,.06)}
for(const a of flags)if(x>=a&&checkpoint<a){checkpoint=a;tone(740,.15);status('CHECKPOINT!')}
for(const [a,w] of spikes)if(x+10>a&&x+2<a+w&&y+16>144&&y<152&&hurt())return;
for(const e of enemies){
if(e.dead)continue;e.y=138-(e.hop?Math.max(0,Math.sin(time*3+e.home))*34:0);
e.x+=e.d*35*dt;if(Math.abs(e.x-e.home)>28)e.d*=-1;
if(x+12>e.x&&x<e.x+14&&y+16>e.y&&y<e.y+14){
if(fall>0&&old<=e.y+3){e.dead=true;vy=-150;on=false;coyote=0;score+=30;tone(330,.09)}else if(hurt())return}}
if(stage===2&&x>=end-300&&!boss)beginBoss();
if(boss){
let b=boss;b.t+=dt;b.flash=Math.max(0,b.flash-dt);
if(b.t>=3.4){b.t-=3.4;b.fired=false}
if(b.t<1.35)b.x=clamp(b.x+Math.sign(x+6-b.x-16)*50*dt,end-230,end-42);
if(b.t>=.75&&!b.fired){b.fired=true;shots.push({x:b.x+16,d:x<b.x?-1:1});tone(180,.15)}
for(let s of shots)s.x+=s.d*115*dt;
shots=shots.filter(s=>s.x>end-W&&s.x<end);
let open=b.t>=1.35;
if(x+12>b.x&&x<b.x+32&&y+16>=120&&y<152){
if(fall>0&&old<=124&&open&&!b.flash){b.hp--;b.flash=.8;score+=100;vy=-260;on=false;coyote=0;y=104;tone(250,.16);if(!b.hp){finish();return}}
else if(!b.flash&&hurt())return}
for(const s of shots)if(x+12>s.x-4&&x<s.x+4&&y+16>144&&y<152&&hurt())return;
}
cam=boss?end-W:clamp(x-110,0,end-W);
if(stage<2&&x>end-70)finish();
}
function update(dt){
if(p.select){mode='title';return}
if(mode==='title'||mode==='over'||mode==='win'){if(p.start||p.a)start();return}
if(mode==='next'){if(p.start||p.a){lives=Math.min(3,lives+1);enter(stage+1);mode='play'}return}
if(p.start){mode=mode==='pause'?'play':'pause';return}
if(mode!=='play')return;
if(p.a)buffer=.12;
let n=Math.max(1,Math.ceil(dt*60));for(let i=0;i<n&&mode==='play';i++)step(dt/n);
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function text(s,x,y,size=12,c='#263e32'){g.fillStyle=c;g.font=size+'px monospace';g.fillText(s,x,y)}
function tri(x,y,w,h,c){g.fillStyle=c;g.beginPath();g.moveTo(x,y);g.lineTo(x+w/2,y-h);g.lineTo(x+w,y);g.fill()}
function draw(){
const [sky,far,near,soil,grass,detail,hud]=pal;
rect(0,0,W,H,sky);
for(let i=0;i<5;i++){let a=i*100-(cam*.25)%100;rect(a,48,70,104,far);rect(a+14,35,42,13,far);if(stage===1)tri(a+14,35,42,-36,far)}
for(let i=0;i<4;i++){let a=i*120-(cam*.5)%120;rect(a,110,80,42,near);rect(a+15,95,50,15,near);if(stage===2)for(let j=0;j<3;j++)rect(a+j*27,87,13,15,near)}
for(const [a,b,w,h] of blocks)if(a+w>=cam&&a<=cam+W){rect(a-cam,b,w,h,soil);rect(a-cam,b,w,4,grass);for(let j=8;j<w;j+=16)if(a+j>=cam-8&&a+j<cam+W)rect(a+j-cam,b+8,5,3,detail)}
for(const c of coins)if(!c.got){rect(c.x-cam-3,c.y-5,6,10,'#a77932');rect(c.x-cam-2,c.y-4,2,7,'#f2d37b')}
for(const [a,w] of spikes)for(let j=0;j<w;j+=6)tri(a+j-cam,152,6,8,'#ad5550');
for(const a of flags){rect(a-cam,116,2,36,soil);rect(a+2-cam,116,13,9,checkpoint>=a?'#34764d':'#c5a165')}
for(const e of enemies)if(!e.dead){let a=e.x-cam,b=e.y,col=e.hop?'#73568c':'#764b42';rect(a,b+4,14,10,col);rect(a+2,b+1,10,5,col);rect(a+3,b+5,2,2,'#fff');rect(a+9,b+5,2,2,'#fff')}
if(stage<2){rect(end-55-cam,62,3,90,soil);rect(end-52-cam,64,22,15,'#a44f43')}
if(boss&&boss.hp){let a=boss.x-cam,open=boss.t>=1.35,col=boss.flash?'#eee':open?'#477f57':boss.t<.75?'#c49142':'#98464a';rect(a,120,32,32,col);rect(a+3,116,8,7,col);rect(a+21,116,8,7,col);rect(a+6,129,5,5,'#fff');rect(a+21,129,5,5,'#fff');rect(a+8,141,16,3,soil);for(let i=0;i<3;i++)rect(122+i*26,26,22,5,i<boss.hp?'#b84b47':'#554852');text(open?'STOMP!':'WATCH OUT',116,44,11,'#402d2c')}
for(const s of shots){rect(s.x-cam-4,144,8,8,'#b9403c');rect(s.x-cam-2,146,4,4,'#ffca75')}
if(!inv||Math.floor(inv*12)%2){let a=x-cam,f=on&&Math.abs(vx)>8?Math.floor(time*12)%2*3:0;rect(a+2,y,8,5,'#694b36');rect(a+3,y+4,7,5,'#e7c69a');rect(a+2,y+9,9,5,'#345f69');rect(a+2,y+14-f,4,2+f,'#34433b');rect(a+8,y+11+f,4,5-f,'#34433b');rect(a+(face>0?8:3),y+5,2,2,'#263e32')}
rect(0,0,W,20,hud);text((stage+1)+'/3 S '+score+' L '+lives+' C '+coins.filter(c=>c.got).length+'/'+coins.length,6,14);rect(262,8,50,4,'#93a58a');rect(262,8,50*x/end,4,'#34433b');
if(mode!=='play'){rect(20,38,280,111,hud);rect(20,38,280,3,soil);let title={title:'TINY ADVENTURE',pause:'PAUSE',over:'GAME OVER',next:'STAGE CLEAR!',win:'ALL CLEAR!'}[mode];text(title,36,64,20);text(mode==='title'?'3 STAGES / v1.0':mode==='win'?'COINS '+total+'/90':levels[stage][0],36,82);text('BEST '+best+'  SCORE '+score,36,99);text(mode==='pause'?'START: RESUME':mode==='next'?'A / START: NEXT':'A / START: PLAY',36,120,12);text('SELECT: TITLE',36,137,10)}
}
enter(0);return {update,draw};
}
