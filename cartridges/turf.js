// TURF DAYS • PK-003
const horses=[
 ['アサヒノベル','栗毛','短距離が得意',62,39,45,'#c36534','#873922'],
 ['ユキノシズク','芦毛','長距離が得意',43,62,43,'#eee8d7','#a09cab'],
 ['ヨルノツバサ','黒鹿毛','末脚が武器',47,43,60,'#544351','#302438']
],cups=['若葉賞','あじさい杯','夏空特別','紅葉賞','星月杯','虹の大賞典'],dist=[1600,1200,2000,2400,1400,2000],months=[4,6,8,10,11,12],
training=['坂路','ロング','併せ馬','放牧'],traits=['速力','持久','末脚'],styles=['逃げ','先行','差し'],pts=[10,6,4,2,1],
ink='#182b39',milk='#fff4cf',gold='#ffcd53',jade='#70e5ae',red='#f57a56',sea='#29485a',
silks=['#e6503c','#385ad4','#37a858','#ae50c5','#efa626'];
const cap=x=>Math.max(0,Math.min(x,100)),pick=(i,n)=>(i+n)%n;
function fresh(id){return {id,v:horses[id].slice(3,6),energy:90,week:0,r:0,style:1,places:[],points:0}}
function train(s,i){
 let cost=s.energy<40?5:9;
 if(i===3)s.energy=cap(s.energy+45);
 else{s.v[i]=cap(s.v[i]+cost);s.energy=cap(s.energy-18)}
 s.week++
}
function target(s){return [67,74,81][s.style]-(s.v[1]-50)*.09}
function power(s){
 let [a,b,c]=s.v,w=(dist[s.r]-1200)/1200;
 return a*(.53-.35*w)+b*(.17+.35*w)+c*.30+(s.energy-60)*.21+
 [3-6*w,1,3*w+(c-65)*.08][s.style]
}
function field(s){
 let base=65+s.r*6.5;
 return Array.from({length:5},(_,i)=>i===2?power(s):base+[0,-6,0,4,-3][i]+Math.random()*14-7)
}
function kick(s,at){return at<0?-6:Math.max(-5,7-Math.abs(at-target(s))*.55)}
export function create({ctx:g,pressed:p,save,load,tone}){
 let db=load()||{},s=db.run,screen='title',cursor=0,back='',clock=0,mode=0,race,notice='',ttl=0,failed=false;
 const box=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))},
 txt=(str,x,y,size=11,c=milk,align='left',bold=false)=>{g.fillStyle=c;g.font=(bold?'bold ':'')+size+'px sans-serif';g.textAlign=align;g.fillText(str,Math.round(x),Math.round(y));g.textAlign='left'},
 center=(str,y,size,c,b)=>txt(str,160,y,size,c,'center',b),
 line=(x,y,X,Y,c,w=1)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()},
 beep=(f=600)=>tone(f,.045);
 function store(){db.run=s;failed=!save(db)}
 function go(name,i=0){screen=name;cursor=i;ttl=0;beep()}
 function footer(label){box(0,161,320,19,ink);center(failed?'保存失敗！ 空き容量を確認':label,175,11,failed?red:milk)}
 function header(label,right){box(0,0,320,21,ink);txt(label,7,15,12,milk,'left',true);txt(right,313,15,11,gold,'right')}
 function cloud(x,y){for(let [a,b,w,h] of [[0,5,39,4],[5,2,27,5],[12,-2,12,8],[23,0,6,4]])box(x+a,y+b,w,h,'#fff5d9')}
 function tree(x,y){
 box(x-1,y-12,3,13,'#784737');
 for(let j=0;j<4;j++){let a=4+j*2;box(x-a,y-24+j*4,a*2,6,'#266354');box(x-a,y-24+j*4,a+1,4,'#438863')}
 }
 function view(y,shift=0){
 box(0,0,320,y,'#73cbd5');box(0,y-42,320,24,'#a4dcd5');
 for(let i=0;i<4;i++)cloud((i*101+354-clock*3-shift*.04)%410-45,y-47-i%2*12);
 for(let i=0;i<320;i+=4){
 let x=i+shift*.13,h=28+7*Math.sin(x*.035)+4*Math.sin(x*.11);
 box(i,y-h,4,h,'#639999');h=19+5*Math.sin(x*.045+2);box(i,y-h,4,h,'#4d9271')
 }
 for(let i=0;i<13;i++)tree((i*31+400-shift*.3%400)%400-25,y+2+i%2*4);
 box(0,y,320,180-y,'#8fbf52');
 for(let i=0;i<80;i++)box((i*67+340-shift%340)%340-10,y+3+(i*17)%38,4+i%5,2,i%3?'#77aa48':'#cbdb69');
 }
 function fence(y,shift=0){
 for(let i=0;i<13;i++){let x=i*30-shift%30;box(x,y-3,4,18,'#fff1bf');box(x+3,y-3,2,18,'#bb9660')}
 for(let j of [0,7]){box(0,y+j+2,320,2,'#9c764c');box(0,y+j,320,3,'#fff3c9')}
 }
 function barn(x,y){
 box(x,y,48,24,'#b64e36');for(let i=0;i<46;i+=6)box(x+i,y,2,24,'#da6846');
 box(x+15,y+6,18,18,milk);box(x+17,y+8,14,16,'#633433');
 for(let i=0;i<9;i++){box(x-4+i*2,y-i*2,56-i*4,2,ink);box(x+i*2,y-i*2,48-i*4,2,'#43505b')}
 box(x+22,y-10,5,6,gold);box(x,y+1,48,2,milk)
 }
 // Pixel horse. Feet, head, mane and rider share a local pixel grid.
 function horse(x,y,z,id,run=false,j=-1){
 let a=horses[id],coat=a[5],shade=a[6],dark=id===1?'#6c6171':'#281e2c',phase=Math.floor(clock*11+j+3)%4;
 let q=(u,v,w,h,c)=>box(x+u*z,y+v*z,w*z,h*z,c);
 q(-12,0,23,1,'#396c48');
 let lift=run&&phase%2?1:0;
 function leg(u,r,k){
 let d=run?[[-4,1,4,-1],[1,4,-1,-4],[4,-2,-4,1],[-1,-4,1,4]][k][phase]:r;
 let col=k%2?coat:shade;
 for(let l=0;l<7;l++){let m=Math.round(u+d*l/6+(l<4?0:r*(6-l)));q(m,l-7-lift,2,2,col);if(l===6)q(m,-1-lift,3,1,dark)}
 }
 leg(-7,-1,0);leg(4,1,2);leg(-9,1,1);leg(2,-1,3);
 y-=lift*z;
 for(let t=0;t<6;t++)q(-10-t,-12+Math.floor(t*(run?.35:1))+Math.round(Math.sin(t*.7+clock*4)),3,3,dark);
 q(-10,-12,16,6,shade);q(-9,-13,14,6,coat);q(-11,-11,6,5,coat);q(-8,-7,12,2,shade);q(2,-11,5,6,coat);
 for(let i=0;i<6;i++){q(2+i,-12-i,5,5,coat);q(1+i,-13-i,2,3,dark)}
 q(7,-18,6,5,coat);q(8,-20,1,3,coat);q(11,-20,1,3,shade);q(11,-16,5,4,coat);q(14,-14,3,3,shade);q(15,-13,1,1,dark);q(11,-17,1,1,ink);q(12,-17,1,3,milk);
 q(8,-14,6,1,'#923d2c');q(13,-15,1,3,gold);
 q(-7,-13,9,5,j<0?ink:silks[j]);q(-7,-9,9,1,milk);q(-5,-12,2,2,gold);
 if(j>=0){q(-6,-15,5,3,milk);q(-2,-14,2,5,ink);q(-4,-17,6,3,silks[j]);q(-2,-19,6,3,silks[j]);q(2,-21,4,4,'#ffce94');q(1,-22,5,2,silks[j]);q(2,-23,3,1,milk);q(3,-21,4,1,ink);q(2,-16,5,1,milk)}
 }
 function row(x,y,w,str,active){box(x,y,w,18,active?gold:sea);txt(str,x+w/2,y+13,11,active?ink:milk,'center',true)}
 function meter(x,y,w,v,c){box(x,y,w,5,'#112431');box(x,y,Math.round(w*v/100),5,c)}
 function stats(a){
 for(let i=0;i<3;i++){let x=8+i*104;txt(traits[i],x,106);txt(a[i],x+91,106,12,gold,'right',true);meter(x,110,92,a[i],[red,jade,gold][i])}
 }
 function startRace(){
 race={time:-1.5,at:-1,scores:field(s),pos:[],rank:0};go('race')
 }
 function run(dt){
 let r=race;r.time+=dt;
 let progress=Math.min(100,Math.max(0,r.time*12.5));
 if(p.a&&progress<100&&r.time>=0&&r.at<0){r.at=progress;beep(950)}
 r.pos=r.scores.map((score,i)=>{
 let lead=(i===2?[12,2,-10][s.style]:[8,-8,0,-4,5][i])*Math.sin(progress*Math.PI/100);
 let boost=i===2?kick(s,r.at)*(r.at<0?Math.max(0,(progress-85)/15):Math.min(1,(progress-r.at)/Math.max(.001,100-r.at))):0;
 return (score-(65+6.5*s.r))*progress*.012+lead+boost*1.2
 });
 if(r.time>=8.45){
 r.rank=1+r.pos.filter(x=>x>r.pos[2]).length;
 s.points+=pts[r.rank-1];s.places.push(r.rank);s.r++;s.week=0;s.energy=cap(s.energy+15);
 if(s.r===6)db.best=Math.max(db.best||0,s.points);
 store();go('result');tone(r.rank===1?1020:330,.19)
 }
 }
 function update(dt){
 clock+=dt;ttl-=dt;
 let d=(p.right||p.down?1:0)-(p.left||p.up?1:0),ok=p.a||p.start;
 if(screen==='race'){run(dt);return}
 if(screen==='help'){if(ok||p.b||p.select)screen=back;return}
 if(p.select){back=screen;screen='help';return}
 if(d)beep(420);
 switch(screen){
 case 'title':
 if(s&&d)cursor=1-cursor;
 if(ok){if(s&&!cursor)go(s.r===6?'final':'stable');else go('choose')}
 break;
 case 'choose':
 cursor=pick(cursor+d,3);
 mode=cursor;if(p.b)go('title');else if(ok)go('confirm',s?1:0);
 break;
 case 'confirm':
 if(d)cursor=1-cursor;
 if(p.b||ok&&cursor)go('choose',mode);
 else if(ok){s=fresh(mode);store();go('stable')}
 break;
 case 'stable':
 cursor=pick(cursor+d,4);
 if(p.b)go('title');
 else if(s.week===3){if(ok)go('plan',s.style)}
 else if(ok){
 let prev=s.v[cursor],e=s.energy;train(s,cursor);store();
 notice=cursor===3?'体力 +'+(s.energy-e):traits[cursor]+' +'+(s.v[cursor]-prev);ttl=1;beep(760)
 }
 break;
 case 'plan':
 cursor=pick(cursor+d,3);
 if(p.b)go('stable');else if(ok){s.style=cursor;startRace()}
 break;
 case 'result':if(ok||p.b)go(s.r===6?'final':'stable');break;
 case 'final':if(ok||p.b)go('title',1);break
 }
 }
 function draw(){
 box(0,0,320,180,ink);
 switch(screen){
 case 'title':
 view(100);box(248,14,29,25,'#ffe586');box(252,10,21,33,'#ffe586');barn(231,74);fence(101);
 horse(159,129,3,0,true,2);
 txt('TURF DAYS',11,44,39,ink,'left',true);txt('TURF DAYS',9,41,39,milk,'left',true);
 box(10,49,117,18,ink);txt('牧場の一年',20,62,13,gold,'left',true);txt('PK-003',89,61,9);
 box(0,132,320,29,ink);
 if(s)row(8,137,114,s.r===6?'成績を見る':'つづきから',!cursor);
 row(s?128:8,137,106,'新しく育てる',!s||cursor);
 txt('最高 '+(db.best||0)+' pt',311,150,11,gold,'right');footer('十字キー 選択   A 決定   SELECT 遊び方');break;
 case 'choose':{
 let h=horses[cursor];view(66);fence(68);horse(76,87,3,cursor);header('相棒を選ぼう',cursor+1+' / 3');
 box(141,29,170,54,ink);txt(h[0],150,48,15,gold,'left',true);txt(h[1]+'  /  '+h[2],150,70,11);
 box(0,92,320,69,ink);stats(h.slice(3,6));horses.forEach((a,i)=>row(5+104*i,130,101,a[0],i===cursor));footer('← → 馬を選ぶ   A 決定   B 戻る');break}
 case 'confirm':
 header('入厩の確認','全6戦');center(horses[mode][0],54,18,gold,true);center(s?'前の育成記録を上書きします':'3回の育成ごとにレースへ出走',81,12);
 row(37,111,116,'育てる',!cursor);row(167,111,116,'戻る',cursor);footer('← → 選択   A 決定   B 戻る');break;
 case 'stable':{
 let ready=s.week===3;
 view(65);barn(30,39);fence(65);horse(93,86,3,s.id);
 header(months[s.r]+'月  '+horses[s.id][0],(s.r+1)+'/6戦  '+s.points+' pt');
 box(161,25,153,62,ink);txt(cups[s.r]+'  '+dist[s.r]+'m',170,41,12,gold,'left',true);
 txt('体力 '+s.energy,170,59);meter(225,53,80,s.energy,s.energy<40?red:jade);
 txt(ready?'出走準備完了':'育成 あと'+(3-s.week)+'回',170,78,12);
 box(0,91,320,70,ink);stats(s.v);
 if(ready){row(8,120,304,'作戦を決めて出走  ▶',true)}
 else training.forEach((a,i)=>row(6+i*78,120,74,a,cursor===i));
 let add=cursor===3?Math.min(45,100-s.energy):Math.min(s.energy<40?5:9,100-s.v[cursor]);
 center(ready?'距離のポイント  '+(dist[s.r]<1600?'速力':dist[s.r]>1800?'持久':'バランス'):cursor===3?'体力 +'+add:traits[cursor]+' +'+add+'    体力 −'+Math.min(18,s.energy)+(s.energy<40?'   疲労中':''),154,11,jade);
 if(ttl>0){box(5,25,79,18,ink);txt(notice,10,38,11,gold)}
 footer(ready?'A 作戦へ   B タイトル   SELECT 遊び方':'← → 選択   A 育成   B 戻る   SELECT 説明');break}
 case 'plan':
 header(cups[s.r]+'  '+dist[s.r]+'m','体力 '+s.energy);
 center('作戦を選ぼう',43,15,gold,true);
 styles.forEach((a,i)=>row(8+i*103,55,98,a,i===cursor));
 center(['先頭で粘る。短距離向き','好位から抜け出す。距離を選ばない','後方から追い込む。持久・末脚が鍵'][cursor],95,12);
 box(8,108,304,45,sea);center('緑の帯に白い目印が来たら',126,12,jade);center('A でスパート！  一度だけ',144,13,milk,true);
 footer('← → 作戦   A レース開始   B 戻る');break;
 case 'race':{
 let r=race,t=Math.max(0,r.time),u=Math.min(100,t*12.5),shift=t*112;
 view(46,shift);fence(43,shift);header(cups[s.r]+'  '+styles[s.style],'残り '+Math.ceil(dist[s.r]*(1-u/100))+'m');
 let finish=251+(100-u)*8,lead=Math.max(...r.pos);
 for(let i=0;i<5;i++){
 let y=64+i*20;
 box(0,y-11,320,19,i===2?'#a6ce58':i%2?'#67a452':'#72ae55');
 for(let k=0;k<10;k++)box((k*37+i*19+370-shift%370)%370-12,y+4,10,1,'#50864a');
 box(finish,y-11,3,19,milk)
 }
 for(let i=0;i<5;i++){
 let x=61+u*1.73+(r.pos[i]-lead)*1.5,y=64+i*20;
 horse(x,y,1,i===2?s.id:i%3,true,i);
 if(i===2){box(x-41,y-13,24,11,ink);txt('YOU',x-39,y-4,9,gold,'left',true)}
 }
 box(0,150,320,30,ink);box(10,153,300,7,sea);box(10+(target(s)-6)*3,153,36,7,jade);box(9+u*3,151,3,11,milk);
 if(r.time<0){box(108,74,104,30,ink);center('発走 '+Math.ceil(-r.time*2),95,17,gold,true)}
 center(u===100?'ゴール！':r.time<0?'あなたは中央の緑の勝負服':r.at<0?(Math.abs(u-target(s))<=6?'今だ！ A':'緑の帯で A スパート'):kick(s,r.at)>3?'好タイミング！':r.at<target(s)?'仕掛けが早かった':'仕掛けが遅かった',175,12,gold,true);break}
 case 'result':
 view(72);fence(74);horse(75,95,3,s.id,false,2);header(cups[s.r-1]+'  結果',s.points+' pt');
 box(147,32,164,56,ink);txt(race.rank+'着',159,69,29,gold,'left',true);txt('+'+pts[race.rank-1]+' pt',302,67,15,milk,'right');
 box(0,101,320,60,ink);center(race.at<0?'次は緑の帯で A を押そう':kick(s,race.at)>3?'仕掛けはばっちり！':race.at<target(s)?'もう少し脚をためよう':'次は少し早めに仕掛けよう',123,13,jade);
 center(s.r===6?'全6戦が終了しました':'次走  '+cups[s.r]+'  '+dist[s.r]+'m   /   体力 '+s.energy,146,11);
 footer(s.r===6?'A 年間成績へ':'A 牧場に戻る');break;
 case 'final':
 header('年間成績  /  '+horses[s.id][0],'最高 '+db.best+' pt');
 center(s.points>=40?'★ 年間王者 ★':s.points>=26?'敢闘賞':'挑戦を終えて',47,19,gold,true);
 center(s.points+' pt   /   6戦 '+s.places.filter(x=>x===1).length+'勝',68,13);
 s.places.forEach((v,i)=>{let x=8+i%2*154,y=79+Math.floor(i/2)*20;box(x,y,150,18,sea);txt(cups[i],x+5,y+13);txt(v+'着',x+141,y+13,12,v===1?gold:milk,'right')});
 center('年間王者は40 pt以上',155,11,jade);footer('A タイトルに戻る');break;
 case 'help':
 header('牧場ガイド','全6戦で40 ptを目指そう');
 ['各レース前に3回育成。放牧で体力回復。','体力40未満で成長が鈍り、走りにも影響。','短距離は速力、長距離は持久が大切。','末脚は全距離で有効。差しで特に活躍。','白い目印が緑の帯に入ったら A を1回。','1〜5着の順に 10・6・4・2・1 pt。','育成後・ゴール後に自動保存。'].forEach((v,i)=>txt(v,10,39+i*19,11,i===4?gold:milk));
 footer('A / B 戻る');break
 }
 }
 return {update,draw}
}
