export function create({ctx:g,keys:k,pressed:p,tone,save,load,status}){
const W=320,H=180,end=2400;
const ground=[[0,320],[365,650],[700,990],[1050,1390],[1450,1770],[1830,2400]].map(([a,b])=>[a,152,b-a,28]);
const ledges=[[180,112,76,10],[410,104,76,10],[550,96,65,10],[750,110,80,10],[900,96,65,10],[1130,106,90,10],[1290,96,65,10],[1510,110,80,10],[1660,96,65,10],[1900,110,80,10],[2060,96,90,10]];
const blocks=[...ground,...ledges];
let x,y,vx,vy,on,face,cam,coins,enemies,score,lives,mode='title',inv=0,time=0,best=Number(load()?.best)||0;
function reset(){x=30;y=130;vx=vy=0;on=false;face=1;cam=0;score=0;lives=3;inv=0;time=0;coins=ledges.flatMap(([a,b,w])=>[.25,.5,.75].map(t=>({x:a+w*t,y:b-12,got:false})));enemies=[240,490,810,1190,1600,1990,2210].map(x=>({x,home:x,d:1,dead:false}));}
reset();
function start(){reset();mode='play';status('A:ジャンプ B:ダッシュ START:一時停止');tone(440,.1)}
function hurt(){if(inv>0)return;lives--;tone(110,.25);if(!lives){mode='over';return}x=30;y=130;vx=vy=0;on=false;cam=0;inv=1.5}
function update(dt){
if(p.select){mode='title';return}
if(mode==='title'||mode==='over'||mode==='win'){if(p.start||p.a)start();return}
if(p.start){mode=mode==='pause'?'play':'pause';return}
if(mode!=='play')return;
time+=dt;inv=Math.max(0,inv-dt);
let d=!!k.right-!!k.left;if(d)face=d;
let target=d*(k.b?150:92);vx+=(target-vx)*Math.min(1,dt*13);
if(p.a&&on){vy=-330;on=false;tone(520,.07)}
let old=y+16;x=Math.max(0,Math.min(end-12,x+vx*dt));vy+=620*dt;y+=vy*dt;on=false;
if(vy>=0)for(const [a,b,w] of blocks)if(x+12>a&&x<a+w&&old<=b+.1&&y+16>=b){y=b-16;vy=0;on=true;break}
if(y>190){inv=0;hurt();return}
for(const c of coins)if(!c.got&&Math.abs(x+6-c.x)<12&&Math.abs(y+8-c.y)<15){c.got=true;score+=10;tone(880,.06)}
for(const e of enemies){if(e.dead)continue;e.x+=e.d*35*dt;if(Math.abs(e.x-e.home)>28)e.d*=-1;if(x+12>e.x&&x<e.x+14&&y+16>140&&y<152){if(vy>0&&old<=143){e.dead=true;vy=-150;score+=30;tone(330,.09)}else hurt()}}
cam=Math.max(0,Math.min(end-W,x-110));
if(x>2330){mode='win';score+=lives*100;best=Math.max(best,score);save({best});tone(784,.3)}
}
function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
function text(s,x,y,size=12,c='#263e32'){g.fillStyle=c;g.font=size+'px monospace';g.fillText(s,x,y)}
function draw(){
rect(0,0,W,H,'#b9cfab');
for(let i=0;i<9;i++){let a=i*100-(cam*.25)%100;rect(a,48,70,104,'#a2b995');rect(a+14,35,42,13,'#a2b995')}
for(let i=0;i<8;i++){let a=i*120-(cam*.5)%120;rect(a,110,80,42,'#89a581');rect(a+15,95,50,15,'#89a581')}
for(const [a,b,w,h] of blocks){rect(a-cam,b,w,h,'#465c40');rect(a-cam,b,w,4,'#71894c');for(let j=8;j<w;j+=16)rect(a+j-cam,b+8,5,3,'#60744b')}
for(const c of coins)if(!c.got){rect(c.x-cam-3,c.y-5,6,10,'#a77932');rect(c.x-cam-2,c.y-4,2,7,'#f2d37b')}
for(const e of enemies)if(!e.dead){let a=e.x-cam;rect(a,142,14,10,'#764b42');rect(a+2,139,10,5,'#764b42');rect(a+3,143,2,2,'#fff');rect(a+9,143,2,2,'#fff')}
rect(2345-cam,62,3,90,'#465c40');rect(2348-cam,64,22,15,'#a44f43');
if(!inv||Math.floor(inv*12)%2){let a=x-cam;rect(a+2,y,8,5,'#694b36');rect(a+3,y+4,7,5,'#e7c69a');rect(a+2,y+9,9,5,'#345f69');rect(a+2,y+14,4,2,'#34433b');rect(a+8,y+14,4,2,'#34433b');rect(a+(face>0?8:3),y+5,2,2,'#263e32')}
rect(0,0,W,20,'#d9e4c7');text('PK-001  SCORE '+score+'  LIFE '+lives,8,14);rect(252,8,60,4,'#93a58a');rect(252,8,60*x/end,4,'#34433b');
if(mode!=='play'){rect(24,38,272,102,'#d9e4c7');rect(24,38,272,3,'#465c40');let title={title:'TINY ADVENTURE',pause:'PAUSE',over:'GAME OVER',win:'STAGE CLEAR!'}[mode];text(title,42,66,20);text('BEST '+best+'  SCORE '+score,42,88);text(mode==='pause'?'START: RESUME':'A / START: PLAY',42,112);text('SELECT: TITLE',42,128,10)}
}
return {update,draw};
}
