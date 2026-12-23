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
// Context-sensitive two-line guide; leave odds entry exactly as it was.
function guide(a,b){rect(0,131,320,29,soft);t(a,8,143,12);t(b,8,156,11)}
function toast(s){memo=s;timer=2.2;tone(260,.06)}
function go(s,i=0){page=s;cur=i;offset=0;memo='';tone(660,.025)}
function enter(i){idx=clamp(i,0,17);num=o[idx]||10;dig=3;dirty=false}
function change(v,d,n,step){let a=digits(v,n).split('');a[d]=(Number(a[d])+step+10)%10;return +a.join('')}
function commit(){if(num<10){toast('1.0以上 / 取消はSELECT');return false}o[idx]=num;dirty=false;return true}
function analyze(){if(dirty&&!commit())return;let a=Array.from({length:o.length},(_,i)=>o[i]);if(a.includes(undefined)||a.filter(v=>v>0).length<3){toast('3頭以上・途中の未入力を確認');return}if(!data||String(data.o)!==String(a)){data=model(a);data.o=a;plans=[null,null,null]}go('menu')}
if(!Array.isArray(history))history=[];
const list=()=>data.M[ty], picks=()=>tickets(list(),c),fresh=()=>[0,Math.min(3,list().length),100,0,0,[]];
function configure(i){ty=i;c=plans[i]?structuredClone(plans[i].c):fresh();go('config')}
function menu(){const lines=['市場構造・支持率を見る',...types.map((s,i)=>s+'  '+(plans[i]?'✓ '+plans[i].b.length+'点 / '+yen(plans[i].b.length*plans[i].c[2])+'円':'買い目を作る')),'レース情報・保存'];return lines}
const total=a=>a.reduce((s,v)=>s+(v?v.b.length*v.c[2]:0),0);
function persist(a){if(!save({history:a})){toast('保存失敗：端末の空き容量を確認');return false}history=a;return true}
function saveRace(){
if(!plans.some(Boolean)){toast('買い目を1つ以上確定');return}
let r={d:day(meta[0]),v:meta[1],r:meta[2],o:o.slice(),p:structuredClone(plans),a:[null,null,null]};
if(persist([r,...history]))go('history')
}
function move(d,max){cur=clamp(cur+d,0,Math.max(0,max-1))}
function scroll(n,size=7){offset=clamp(cur-size+1,0,Math.max(0,n-size));if(cur<offset)offset=cur}
function priceRows(a,mark){scroll(a.length,6);for(let i=offset;i<Math.min(offset+6,a.length);i++){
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
if(start||a&&cur===3){if(picks().length)go('review');else toast('先に馬・組み合わせを選択')}
else if(a){if(cur===1&&c[0]!==0)go('pick');else move(1,4)}
break;
case 'pick':
if(a||select)memo='';
if(c[0]===1){move(d+h*6,list().length);if(a){let m=list()[cur][0],i=c[5].indexOf(m);if(i<0)c[5].push(m);else c[5].splice(i,1)}}
else{let n=data.h.length;move(d*3+h,n);let m=bit(data.h[cur]);if(a){c[3]&=~m;c[4]^=m}
if(select&&c[0]>=3){if(c[3]&m)c[3]&=~m;else if(cnt(c[3])<c[0]-2){c[4]&=~m;c[3]|=m}else toast('軸は'+(c[0]-2)+'頭まで')}}
if(b)go('config',1);
else if(start){if(picks().length)go('config',2);else toast(c[0]===1?'組み合わせを1点以上選んでください':c[0]>=3?'軸と相手馬の頭数を確認してください':'馬を'+(ty===2?3:2)+'頭以上選んでください')}break;
case 'review':
move(d+h*6,picks().length);if(b)go('config',3);
else if(a){plans[ty]={c:structuredClone(c),b:picks().map(v=>v[0])};go('menu',ty+1)}break;
case 'meta':
move(d,4);if(h&&cur<3)meta[cur]=clamp(meta[cur]+h,[-365,0,1][cur],[0,9,12][cur]);if(b)go('menu',4);else if(a){if(cur===3)saveRace();else move(1,4)}break;
case 'history':
if(select)filter=(filter+1)%4;move(d+h*6,history.length);if(b)go('home',1);else if(a&&history[cur]){rec=cur;go('record')}break;
case 'record':
move(d,4);if(b)go('history',rec);else if(a&&cur<3&&history[rec].p[cur]){res=cur;go('recordview')}else if(a&&cur===3)go('delete',0);break;
case 'recordview':
move(d+h*6,history[rec].p[res].b.length);if(b)go('record',res);else if(a||start){amount=history[rec].a[res]||0;ad=5;go('result')}break;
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
case 'home':title('OJI 8BIT MARKET / PK-002  v0.1.1');t('競馬市場分析',12,54,22);row('新規分析',91,0);row('記録一覧  '+history.length+'件',119,1);t('単勝オッズ / 購入なしの研究用',12,147);foot('↑↓ 選択   A 決定');break;
case 'input':
title('単勝オッズ入力   '+(idx+1)+'番 / '+o.filter(x=>x>0).length+'頭入力');
for(let i=0;i<18;i++){let x=6+i%3*104,y=28+Math.floor(i/3)*17;rect(x,y,100,15,i===idx?ink:soft);t(digits(i+1,2)+'  '+odd(o[i]),x+5,y+12,12,i===idx?bg:ink)}
t((idx+1)+'番',10,145,14);let v=digits(num,5);
for(let i=0;i<5;i++){let x=100+i*22+(i===4?9:0);rect(x,130,20,23,dig===i?ink:soft);t(v[i],x+4,147,18,dig===i?bg:ink)}t('.',186,147,18);
foot('←→桁 ↑↓数字 A次 B前 SEL取消 START分析');break;
case 'menu':
title('分析完了  '+data.h.length+'頭 / 合計 '+yen(total(plans))+'円');
menu().forEach((s,i)=>row(s,40+i*21,i));
if(cur===0)guide('市場の人気・強弱を確認できます','Aで分析を見る / ↓で券種を選ぶ');
else if(cur===4)guide('買い目をまとめて記録します',plans.some(Boolean)?'Aで日付・競馬場・レースを設定':'先に券種を選んで買い目を確定');
else guide(['馬連：1・2着の2頭（順不同）','ワイド：3着以内の2頭','3連複：3着以内の3頭（順不同）'][cur-1],plans[cur-1]?'Aで変更 / SELECTで解除':'Aで買い方・点数・金額を設定');
foot('↑↓ 選ぶ   A 開く   B オッズ修正');break;
case 'support':
let j=data.gap,titleText=j<1||j>6?'混戦型':j<=3?j+'強型':'上位集団型';
title('市場構造  '+titleText);t(j>0?j+'人気の後に断層 '+(o[data.rank[j][0]]/o[data.rank[j-1][0]]).toFixed(2)+'倍':'1.8倍以上の断層なし',8,39);
scroll(data.rank.length,5);
data.rank.slice(offset,offset+5).forEach(([i,v],n)=>{let y=57+n*17;row((offset+n+1)+'位  '+(i+1)+'番    '+odd(o[i])+'倍',y,n+offset);rect(176,y-10,v*100,9,'#65844a');t((v*100).toFixed(1)+'%',264,y,11,cur===n+offset?bg:ink)});
guide('支持率は単勝オッズから推定','↑↓で全馬を確認 / A・Bで券種選択へ');foot('↑↓ スクロール   A / B 戻る');break;
case 'config':
title(types[ty]+' / 買い目設定');
let count=picks().length;
row('買い方    ◀ '+modes[c[0]]+' ▶',43,0);
row(c[0]===0?'点数       ◀ '+c[1]+'点 ▶':'馬・組み合わせを選ぶ  '+count+'点 →',67,1);
row('1点金額  ◀ '+yen(c[2])+'円 ▶',91,2);
row('確認する →  '+count+'点 / '+yen(count*c[2])+'円',115,3);
if(cur===0)guide(['推定確率が高い組を上から選ぶ','組み合わせを1点ずつ選ぶ','選んだ馬の全組み合わせ','軸1頭と相手馬を選ぶ','軸2頭と相手馬を選ぶ'][c[0]],'←→で買い方を変更 / Aで次へ');
else if(cur===1)guide(c[0]===0?'何点にするか決める':'Aで選択画面を開く',c[0]===0?'←→で点数を変更 / Aで次へ':count?'↓で金額へ / Aで選び直す':'点数は選んだ馬・組から自動計算');
else if(cur===2)guide('1点あたりの研究金額を決める','←→で金額を変更 / Aで次へ');
else guide(count?'Aで組み合わせの一覧へ':'先に馬・組み合わせを選択','モデル推定値・収益性は未検証');
foot('↑↓ 選ぶ   ←→ 変更   A 次へ   B 戻る');break;
case 'pick':
title(types[ty]+' / '+modes[c[0]]+'   '+picks().length+'点');
if(c[0]===1)priceRows(list(),m=>c[5].includes(m)?'✓':'□');
else data.h.forEach((i,j)=>{let x=6+j%3*104,y=27+Math.floor(j/3)*17;rect(x,y,100,15,cur===j?ink:soft);t((has(c[3],i)?'軸':has(c[4],i)?'●':'□')+' '+(i+1)+'番',x+5,y+12,12,cur===j?bg:ink)});
if(c[0]===1)guide('Aで組み合わせを選択・解除','選択 '+c[5].length+'点 / STARTで金額へ');
else if(c[0]===2)guide('Aでボックスの馬を選択・解除','選択 '+cnt(c[4])+'頭 / '+picks().length+'点');
else guide('SELECTで軸・Aで相手を選択','軸 '+cnt(c[3])+'/'+(c[0]-2)+'頭  相手 '+cnt(c[4])+'頭 / '+picks().length+'点');
foot(c[0]===1?'↑↓移動 ←→頁 START次 B戻る':'十字移動 START次へ B戻る');break;
case 'review':
let ps=picks();title(types[ty]+' '+ps.length+'点 / '+yen(ps.length*c[2])+'円');priceRows(ps);guide('Aでこの買い目を確定 / Bで修正','右の%はモデル推定値（利益率ではない）');foot('↑↓ 移動 ←→ 頁   A 確定   B 修正');break;
case 'meta':title('記録情報 / '+yen(total(plans))+'円');
['日付  ◀ '+day(meta[0])+' ▶','場所  ◀ '+venues[meta[1]]+' ▶','レース  ◀ '+meta[2]+'R ▶','研究記録を保存 →'].forEach((v,i)=>row(v,43+i*24,i));
guide(['記録する日付を左右で変更','競馬場を左右で選ぶ','レース番号を左右で選ぶ','Aで端末に記録を保存'][cur],cur===3?'保存後、記録一覧から払戻を入力':'←→で変更 / Aで次の項目へ');
foot('↑↓ 選ぶ ←→ 変更 A 次へ B 戻る');break;
case 'history':
let spent=0,returned=0;history.forEach(r=>r.p.forEach((v,i)=>{if(v&&r.a[i]!=null&&(!filter||i===filter-1)){spent+=v.b.length*v.c[2];returned+=r.a[i]}}));
title('研究記録 '+history.length+'件');t((filter?types[filter-1]:'全券種')+' 確定分回収率 '+(spent?(100*returned/spent).toFixed(1)+'%':'--'),8,40);
scroll(history.length,6);history.slice(offset,offset+6).forEach((r,i)=>row(r.d.slice(5)+' '+venues[r.v]+r.r+'R  '+yen(total(r.p))+'円',58+i*17,offset+i));
if(!history.length){t('まだ記録がありません',10,72);t('Bで戻り、新規分析から記録できます',10,94,11)}foot('↑↓選ぶ A詳細 SELECT集計 B戻る');break;
case 'record':
let r=history[rec];title(r.d+' '+venues[r.v]+r.r+'R');r.p.forEach((v,i)=>row(types[i]+' '+(v?v.b.length+'点 '+yen(v.b.length*v.c[2])+'円 → '+(r.a[i]==null?'未確定':yen(r.a[i])+'円'):'未設定'),46+i*25,i));row('記録削除',121,3);
guide(cur===3?'不要な記録を削除':r.p[cur]?'Aで買い目の確認・払戻入力':'この券種の買い目は未設定','Bで記録一覧へ戻る');foot('↑↓ 選ぶ  A 開く  B 戻る');break;
case 'recordview':
let vv=history[rec].p[res];title(types[res]+' '+modes[vv.c[0]]+' / '+vv.b.length+'点');scroll(vv.b.length,6);vv.b.slice(offset,offset+6).forEach((m,i)=>row(fmt(m)+'    '+yen(vv.c[2])+'円',39+i*17,offset+i));guide('Aでこの券種の合計払戻を入力','上下で買い目を確認');foot('↑↓移動 ←→頁 A払戻入力 B戻る');break;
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
