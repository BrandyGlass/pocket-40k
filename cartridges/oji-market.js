function model(o){
let h=Array.from(o.keys()).filter(i=>o[i]>0),w=h.map(i=>1/o[i]),s=w.reduce((a,b)=>a+b,0),p=w.map(x=>x/s),rank=h.map((i,j)=>[i,p[j]]).sort((a,b)=>o[a[0]]-o[b[0]]),n=h.length,M=[[],[],[]],wide=new Map;
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){
 let m=1<<h[i]|1<<h[j],v=p[i]*p[j]*(1/(1-p[i])+1/(1-p[j]));
 M[0].push([m,v]);wide.set(m,0)
}
for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)for(let k=j+1;k<n;k++){
 let t=[i,j,k],m=t.reduce((a,b)=>a|1<<h[b],0),v=0;
 for(let a of t)for(let b of t)if(a!==b){let c=i+j+k-a-b;v+=p[a]*p[b]*p[c]/((1-p[a])*(1-p[a]-p[b]))}
 M[2].push([m,v]);for(let b of t){let q=m^(1<<h[b]);wide.set(q,wide.get(q)+v)}
}
M[1]=[...wide];M.forEach(a=>a.sort((a,b)=>b[1]-a[1]));
let gap=rank.findIndex(([i],j)=>j&&o[i]/o[rank[j-1][0]]>=1.8);
return {h,rank,M,gap}
}
const types=['馬連','ワイド','3連複'],modes=['上位指定','個別選択','ボックス','1頭軸流し','2頭軸流し'],venues='札幌 函館 福島 新潟 東京 中山 中京 京都 阪神 小倉'.split(' '),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),day=d=>{let t=new Date;t.setDate(t.getDate()+d);return [t.getFullYear(),t.getMonth()+1,t.getDate()].map((a,i)=>i?('0'+a).slice(-2):a).join('/')},yen=v=>v.toLocaleString('ja-JP'),bit=i=>1<<i,has=(m,i)=>!!(m&bit(i)),fmt=m=>Array.from({length:18},(_,i)=>i).filter(i=>has(m,i)).map(i=>i+1).join('-'),cnt=m=>{let n=0;while(m){m&=m-1;n++}return n},digits=(v,n)=>String(v).padStart(n,'0'),odd=v=>v===0?'取消':v==null?'--':(v/10).toFixed(1);
function tickets(list,c){
let [mode,num,amount,axis,others,manual]=c;
if(mode===0)return list.slice(0,num);
if(mode===1){let set=new Set(manual);return list.filter(([m])=>set.has(m))}
if(mode>=3&&cnt(axis)!==mode-2)return [];
return list.filter(([m])=>(m&axis)===axis&&(m&~(axis|others))===0)
}
export function create({ctx:g,keys:k,pressed:p,save,load,tone}){
let page='home',cur=0,idx=0,dig=3,num=10,dirty=false,o=[],data=null,plans=[null,null,null],ty=0,c,sel=0,offset=0,memo='',timer=0,hold='',left=0,meta=[0,5,1],history=load()?.history||[],rec=0,res=0,amount=0,ad=3,filter=0;
const bg='#d1e0a5',ink='#283c2c',soft='#bacb91';
function t(s,x,y,size=12,color=ink){g.fillStyle=color;g.font=size+'px sans-serif';g.fillText(String(s),x,y)}
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function title(s){rect(0,0,320,23,ink);t(s,8,16,13,bg)}
function row(s,y,i,x=6,w=308){if(cur===i)rect(x,y-13,w,16,ink);t(s,x+5,y,12,cur===i?bg:ink)}
function foot(s){rect(0,160,320,20,ink);g.font='11px sans-serif';t(s,6,174,g.measureText(s).width>308?10:11,bg)}
function toast(s){memo=s;timer=2.2;tone(260,.06)}
function go(s,i=0){page=s;cur=i;offset=0;memo='';tone(660,.025)}
function enter(i){idx=clamp(i,0,17);num=o[idx]||10;dig=3;dirty=false}
function change(v,d,n,step){let a=digits(v,n).split('');a[d]=(Number(a[d])+step+10)%10;return +a.join('')}
function commit(){if(num<10){toast('1.0以上 / 取消はSELECT');return false}o[idx]=num;dirty=false;return true}
function analyze(){if(dirty&&!commit())return;let a=Array.from({length:o.length},(_,i)=>o[i]);if(a.includes(undefined)||a.filter(v=>v>0).length<3){toast('3頭以上・途中の未入力を確認');return}if(!data||String(data.o)!==String(a)){data=model(a);data.o=a;plans=[null,null,null]}go('menu')}
if(!Array.isArray(history))history=[];
const list=()=>data.M[ty], picks=()=>tickets(list(),c),fresh=()=>[0,Math.min(3,list().length),100,0,0,[]];
function configure(i){ty=i;c=plans[i]?structuredClone(plans[i].c):fresh();go('config')}
function menu(){const lines=['市場構造・支持率',...types.map((s,i)=>s+'      '+(plans[i]?plans[i].b.length+'点 / '+yen(plans[i].b.length*plans[i].c[2])+'円':'未設定')),'レース情報・保存'];return lines}
const total=a=>a.reduce((s,v)=>s+(v?v.b.length*v.c[2]:0),0);
function persist(a){if(!save({history:a})){toast('保存失敗：端末の空き容量を確認');return false}history=a;return true}
function saveRace(){
if(!plans.some(Boolean)){toast('買い目を1つ以上確定');return}
let r={d:day(meta[0]),v:meta[1],r:meta[2],o:o.slice(),p:structuredClone(plans),a:[null,null,null]};
if(persist([r,...history]))go('history')
}
function move(d,max){cur=clamp(cur+d,0,Math.max(0,max-1))}
function scroll(n,size=7){offset=clamp(cur-size+1,0,Math.max(0,n-size));if(cur<offset)offset=cur}
function priceRows(a,mark){scroll(a.length,7);for(let i=offset;i<Math.min(offset+7,a.length);i++){
let [m,v]=a[i];row((mark?.(m)||'  ')+' '+fmt(m),39+(i-offset)*17,i,6,308);t((v*100).toFixed(2)+'%',240,39+(i-offset)*17,12,cur===i?bg:ink)
}}
function update(dt){
timer=Math.max(0,timer-dt);
let held=['up','down','left','right'].find(x=>k[x]||p[x]),q='';
if(held!==hold){hold=held;left=.32;q=held}else if(held){left-=dt;if(left<=0){q=held;left=.075}}if(p[held]){q=held;left=.32}
let d=q==='up'?-1:q==='down'?1:0,h=q==='left'?-1:q==='right'?1:0,a=p.a,b=p.b,start=p.start,select=p.select;
switch(page){
case 'home':move(d,2);if(a||start){if(cur===0){o=[];data=null;plans=[null,null,null];enter(0);go('input')}else go('history')}break;
case 'input':
if(h)dig=clamp(dig+h,0,4);
if(d){num=change(num,dig,5,-d);dirty=true}
if(b){if(idx===0)go('home');else enter(idx-1);break}
if(select){o[idx]=0;dirty=false;if(idx<17)enter(idx+1);else enter(idx)}
else if(a&&commit()){if(idx<17)enter(idx+1)}
if(start)analyze();break;
case 'menu':
move(d,5);if(b){go('input');enter(Math.min(o.length,18)-1);break}
if(select&&cur>=1&&cur<=3)plans[cur-1]=null;
if(a){if(cur===0)go('support');else if(cur===4){if(plans.some(Boolean)){meta[0]=0;go('meta');}else toast('買い目を確定してから保存')}else configure(cur-1)}
break;
case 'support':move(d,data.rank.length);if(b||a||start)go('menu');break;
case 'config':
move(d,4);if(b){go('menu',ty+1);break}
if(cur===0&&h){c[0]=clamp(c[0]+h,0,ty===2?4:3);c[3]=c[4]=0;c[5]=[]}
if(cur===1&&c[0]===0&&h)c[1]=clamp(c[1]+h,1,list().length);
if(cur===2&&h)c[2]=clamp(c[2]+h*100,100,10000);
if(a&&cur===1&&c[0]!==0)go('pick');
if(start||a&&cur===3){if(picks().length)go('review');else toast('有効な買い目がありません')}
break;
case 'pick':
if(c[0]===1){move(d+h*7,list().length);if(a){let m=list()[cur][0],i=c[5].indexOf(m);if(i<0)c[5].push(m);else c[5].splice(i,1)}}
else{let n=data.h.length;move(d*3+h,n);let m=bit(data.h[cur]);if(a){c[3]&=~m;c[4]^=m}
if(select&&c[0]>=3){if(c[3]&m)c[3]&=~m;else if(cnt(c[3])<c[0]-2){c[4]&=~m;c[3]|=m}else toast('軸は'+(c[0]-2)+'頭まで')}}
if(b||start)go('config',1);break;
case 'review':
move(d+h*7,picks().length);if(b)go('config',3);
else if(a){plans[ty]={c:structuredClone(c),b:picks().map(v=>v[0])};go('menu',ty+1)}break;
case 'meta':
move(d,4);if(h&&cur<3)meta[cur]=clamp(meta[cur]+h,[-365,0,1][cur],[0,9,12][cur]);if(b)go('menu',4);else if(a&&cur===3)saveRace();break;
case 'history':
if(select)filter=(filter+1)%4;move(d+h*6,history.length);if(b)go('home',1);else if(a&&history[cur]){rec=cur;go('record')}break;
case 'record':
move(d,4);if(b)go('history',rec);else if(a&&cur<3&&history[rec].p[cur]){res=cur;go('recordview')}else if(a&&cur===3)go('delete',0);break;
case 'recordview':
move(d+h*7,history[rec].p[res].b.length);if(b)go('record',res);else if(a||start){amount=history[rec].a[res]||0;ad=5;go('result')}break;
case 'delete':
move(d,2);if(b||a&&cur===0)go('record',3);else if(a&&cur===1){if(persist(history.filter((_,i)=>i!==rec)))go('history')}break;
case 'result':
if(h)ad=clamp(ad+h,0,7);if(d)amount=change(amount,ad,8,-d);
if(b)go('recordview');else if(a||select){let v=structuredClone(history);v[rec].a[res]=select?null:amount;if(persist(v))go('record',res)}
break;
}}
function draw(){
rect(0,0,320,180,bg);
switch(page){
case 'home':title('OJI 8BIT MARKET   /   PK-002');t('競馬市場分析',12,54,22);row('新規分析',91,0);row('記録一覧  '+history.length+'件',119,1);t('単勝オッズ / 購入なしの研究用',12,147);foot('↑↓ 選択   A 決定');break;
case 'input':
title('単勝オッズ入力   '+(idx+1)+'番 / '+o.filter(x=>x>0).length+'頭入力');
for(let i=0;i<18;i++){let x=6+i%3*104,y=28+Math.floor(i/3)*17;rect(x,y,100,15,i===idx?ink:soft);t(digits(i+1,2)+'  '+odd(o[i]),x+5,y+12,12,i===idx?bg:ink)}
t((idx+1)+'番',10,145,14);let v=digits(num,5);
for(let i=0;i<5;i++){let x=100+i*22+(i===4?9:0);rect(x,130,20,23,dig===i?ink:soft);t(v[i],x+4,147,18,dig===i?bg:ink)}t('.',186,147,18);
foot('←→桁 ↑↓数字 A次 B前 SEL取消 START分析');break;
case 'menu':title('市場分析   '+data.h.length+'頭 / 合計 '+yen(total(plans))+'円');menu().forEach((s,i)=>row(s,43+i*23,i));foot('A 決定 / B 入力 / SELECT 選択券種解除');break;
case 'support':
let j=data.gap,titleText=j<1||j>6?'混戦型':j<=3?j+'強型':'上位集団型';
title('市場構造  '+titleText);t(j>0?j+'人気の後に断層 '+(o[data.rank[j][0]]/o[data.rank[j-1][0]]).toFixed(2)+'倍':'1.8倍以上の断層なし',8,39);
scroll(data.rank.length,6);
data.rank.slice(offset,offset+6).forEach(([i,v],n)=>{let y=57+n*17;row((offset+n+1)+'位  '+(i+1)+'番    '+odd(o[i])+'倍',y,n+offset);rect(176,y-10,v*100,9,'#65844a');t((v*100).toFixed(1)+'%',264,y,11,cur===n+offset?bg:ink)});
foot('↑↓ スクロール   B / A 戻る');break;
case 'config':
title(types[ty]+' / 買い目設定');
row('方式      ◀ '+modes[c[0]]+' ▶',45,0);
row(c[0]===0?'点数      ◀ '+c[1]+'点 ▶':'馬・組み合わせ選択   '+picks().length+'点',70,1);
row('1点      ◀ '+yen(c[2])+'円 ▶',95,2);
row('買い目確認  '+picks().length+'点 '+yen(picks().length*c[2])+'円',120,3);
t('モデル推定値・収益性は未検証',10,148);foot('↑↓ 選択  ←→変更  A決定  B戻る');break;
case 'pick':
title(types[ty]+' / '+modes[c[0]]+'   '+picks().length+'点');
if(c[0]===1)priceRows(list(),m=>c[5].includes(m)?'✓':'□');
else data.h.forEach((i,j)=>{let x=6+j%3*104,y=30+Math.floor(j/3)*20;rect(x,y,100,18,cur===j?ink:soft);t((has(c[3],i)?'軸':has(c[4],i)?'●':'□')+' '+(i+1)+'番',x+5,y+14,13,cur===j?bg:ink)});
foot(c[0]===1?'↑↓移動 ←→頁 A選択 START/B戻る':c[0]===2?'十字移動 A選択 START/B戻る':'十字移動 A相手 SELECT軸 START/B戻る');break;
case 'review':
let ps=picks();title(types[ty]+' '+ps.length+'点 / '+yen(ps.length*c[2])+'円');priceRows(ps);foot('モデル% / ↑↓・←→頁 A確定 B戻る');break;
case 'meta':title('記録情報 / '+total(plans)+'円');
['日付  ◀ '+day(meta[0])+' ▶','場所  ◀ '+venues[meta[1]]+' ▶','レース  ◀ '+meta[2]+'R ▶','研究記録を保存'].forEach((v,i)=>row(v,44+i*27,i));
foot('↑↓ 選択 ←→変更 A保存 B戻る');break;
case 'history':
let spent=0,returned=0;history.forEach(r=>r.p.forEach((v,i)=>{if(v&&r.a[i]!=null&&(!filter||i===filter-1)){spent+=v.b.length*v.c[2];returned+=r.a[i]}}));
title('研究記録 '+history.length+'件');t((filter?types[filter-1]:'全券種')+' 確定分回収率 '+(spent?(100*returned/spent).toFixed(1)+'%':'--'),8,40);
scroll(history.length,6);history.slice(offset,offset+6).forEach((r,i)=>row(r.d.slice(5)+' '+venues[r.v]+r.r+'R  '+yen(total(r.p))+'円',58+i*17,offset+i));
if(!history.length)t('記録なし',10,72);foot('↑↓選択 A詳細 SELECT集計切替 B戻る');break;
case 'record':
let r=history[rec];title(r.d+' '+venues[r.v]+r.r+'R');r.p.forEach((v,i)=>row(types[i]+' '+(v?v.b.length+'点 '+yen(v.b.length*v.c[2])+'円 → '+(r.a[i]==null?'未確定':yen(r.a[i])+'円'):'未設定'),46+i*25,i));row('記録削除',121,3);
t('各券種の合計払戻を記録',10,147);foot('↑↓ 選択 A詳細 B戻る');break;
case 'recordview':
let vv=history[rec].p[res];title(types[res]+' '+modes[vv.c[0]]+' / '+vv.b.length+'点');scroll(vv.b.length,7);vv.b.slice(offset,offset+7).forEach((m,i)=>row(fmt(m)+'    '+yen(vv.c[2])+'円',39+i*17,offset+i));foot('↑↓・←→頁 A払戻入力 B戻る');break;
case 'delete':title('記録を削除しますか？');row('いいえ',69,0);row('削除する',99,1);foot('A 決定 B戻る');break;
case 'result':
title(types[res]+' / 合計払戻（円）');t('研究上の払戻総額を入力',10,57,14);
for(let i=0;i<8;i++){let x=14+i*36;rect(x,79,32,37,ad===i?ink:soft);t(digits(amount,8)[i],x+8,105,24,ad===i?bg:ink)}
t('外れは0円 / 未購入・未確定はSELECT',10,144);foot('←→桁 ↑↓数字 A保存 B戻る');break;
}
if(timer&&memo){rect(4,158,312,20,'#623c31');t(memo,9,172,11,'#fff')}
}
return {update,draw}
}
