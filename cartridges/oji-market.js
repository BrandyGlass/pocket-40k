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
// Research hypotheses v1.0, based on qualitative summaries dated 2016-09-02.
// https://insider-odds.com/datamatome/ (16 categories, articles 3387–3402).
// r=win popularity rank; o=win odds *10. Not measured probabilities or returns.
const rules=[
 ['上位・10倍未満',['o',10,99]],
 ['上位中心',['r',1,9]],
 ['上位＋伏兵候補',['r',1,3],['o',300,499],['r',4,5]],
 ['3〜7人気に注目',['r',3,7]],
 ['2人気を先に評価',['r',2,2],['r',1,5]],
 ['1〜2人気中心',['r',1,6]],
 ['保留・優位不明'],
 ['10〜49.9倍に注目',['o',100,499]],
 ['4〜11人気に注目',['r',4,11]],
 ['30〜49.9倍に注目',['o',300,499]],
 ['2人気を先に評価',['r',2,2],['r',1,3]],
 ['保留・優位不明'],
 ['7〜19.9倍に注目',['o',70,199]],
 ['10〜99.9倍に注目',['o',100,999]],
 ['6〜8人気に注目',['r',6,8],['o',100,299]],
 ['保留・大混戦']
];
const labels=['1倍台・5頭以下','1倍台・6頭','1倍台・7頭','1倍台・8頭以上','2倍台・5頭以下','2倍台・6頭','2倍台・7頭','2倍台・8頭','2倍台・9頭','2倍台・10頭以上','3倍台・7頭以下','3倍台・8頭','3倍台・9頭','3倍台・10頭以上','4倍以上・9頭以下','4倍以上・10頭以上'];
// Article 3387–3402: reported average payouts (yen) and payout-record counts.
// The article publication date is 2016-09-02; data period/timing unknown.
const payouts=[
 [796,2387,315.8,7038,1520.6,4266,3612.7,4668,8103.7,4778,14374.7,7162,86861.2,4170],
 [877.4,3264,337.5,9760,1763.8,6258,3980.2,6486,8524.4,6532,13533.1,9795,89814.6,6437],
 [1047.6,2783,357.1,8338,2001.1,5511,5363.8,5553,11564.3,5561,18902.5,8338,152645,5929],
 [1119.4,1830,397.6,5480,2304.4,3655,6527.5,3655,14004.8,3655,29140.1,5480,169995.2,4348],
 [772.8,903,277.7,2669,1450.7,1618,3824.7,1786,7882.7,1806,11970.4,2707,92119,1558],
 [934.7,3264,311.1,9740,1868.8,6222,4350.3,6498,8920.7,6532,14904.4,9792,99623.5,6269],
 [968.4,5688,337,17066,2055.8,11256,5227.2,11370,10544.1,11384,19179.8,17066,129056.4,11940],
 [1090,5176,363.7,15526,2172.3,10344,6198.2,10344,12393.4,10344,24939.3,15526,157973.4,11898],
 [1176.4,2788,388.6,8365,2411.6,5577,6834.9,5577,13904.9,5577,30799.2,8365,200041.1,6803],
 [1168.3,1193,418.8,3576,2499.9,2383,7874.5,2383,15511.4,2383,37696.3,3576,218099.8,3084],
 [925.7,2656,329.8,7970,1940.9,5235,5318.1,5315,10390.6,5317,18302,7975,107963.9,5692],
 [1057.9,3442,356.4,10328,2098.7,6888,5847.1,6888,11680.3,6888,23534.8,10329,145328.5,8172],
 [1120.3,3106,390,9323,2299.9,6213,6758,6213,13526.3,6213,29363.4,9323,177865,7741],
 [1209.8,2225,418.7,6658,2610,4436,8603.4,4436,16836.7,4436,39704.1,6658,242608.9,5744],
 [1086.8,1442,392.9,4323,2419.3,2884,7303.5,2884,14421.3,2884,30222.7,4323,193628.5,3509],
 [1233.7,1474,421.3,4430,2431,2952,8904,2952,17696.1,2952,44218.5,4430,277072.1,4033]
];
const signs=['－','◎','○','▲','△'];
// Exploration only: the mean of winning payouts is NOT a profitable range.
// Symmetric multiplicative band, limited to the five nearest odds for test marks.
function meanBand(o,id){
let avg=payouts[id][0],mid=avg/10,lo=Math.ceil(avg/15),hi=Math.floor(avg*.15);
let ids=Array.from(o.keys()).filter(i=>o[i]>=lo&&o[i]<=hi).sort((i,j)=>Math.abs(Math.log(o[i]/mid))-Math.abs(Math.log(o[j]/mid))||i-j);
let marks=Array(18).fill(0);ids.slice(0,5).forEach((i,j)=>marks[i]=Math.min(j+1,4));
return {avg,lo,hi,ids,marks}
}
function research(o,rank){
let f=o[rank[0][0]],n=o.filter(x=>x>0&&x<=300).length;
let id=f<20?Math.max(0,Math.min(3,n-5)):f<30?4+Math.max(0,Math.min(5,n-5)):f<40?10+Math.max(0,Math.min(3,n-7)):n<10?14:15;
let [reason,...groups]=rules[id],arr=[];
for(let [k,a,b] of groups)rank.forEach(([i],j)=>{let v=k==='r'?j+1:o[i];if(v>=a&&v<=b&&!arr.includes(i))arr.push(i)});
let auto=Array(18).fill(0);arr.slice(0,5).forEach((i,j)=>auto[i]=Math.min(j+1,4));
return {id,n,f,reason,auto,band:meanBand(o,id)}
}
function markedLists(M,marks){
let all=marks.reduce((s,v,i)=>s|(v?1<<i:0),0);
let weight=m=>marks.reduce((s,v,i)=>s+((m&(1<<i))?5-v:0),0);
return M.map(list=>list.filter(([m])=>(m&~all)===0).sort((a,b)=>weight(b[0])-weight(a[0])||b[1]-a[1]))
}
// Structure proposal v1: heuristic only, not a measured edge. Same 1.8 gap as model.
function construction(o,rank,gap,marks,auto,ty){
let horses=rank.map(([i])=>i),chosen=horses.filter(i=>marks[i]),mask=a=>a.reduce((s,i)=>s|1<<i,0),need=ty===2?3:2;
let no={mode:-1,axis:0,others:0};
if(!auto.some(Boolean)||chosen.length<need)return no;
let all=mask(chosen),flow=a=>({mode:a.length===2?4:3,axis:mask(a),others:all&~mask(a)}),box=a=>({mode:2,axis:0,others:mask(a)});
if(gap===1)return marks[horses[0]]?flow([horses[0]]):no;
if(gap===2){
 let top=horses.slice(0,2);if(!top.every(i=>marks[i]))return no;
 if(ty===2)return flow(top);
 let center=top.find(i=>marks[i]===1);
 return center===undefined?box(top):flow([center])
}
if(gap>=3&&gap<=5&&horses.slice(0,gap).every(i=>marks[i]))return box(horses.slice(0,gap));
let lo=o[chosen[0]],hi=o[chosen[chosen.length-1]];
if(chosen.length>=3&&hi/lo<1.8)return box(chosen);
return no
}
function seedConfig(c,rank,marks){
let horses=rank.map(([i])=>i).filter(i=>marks[i]).sort((a,b)=>marks[a]-marks[b]),n=c[0]>=3?c[0]-2:0;
c[3]=c[4]=0;c[5]=[];
if(c[0]>=2){horses.forEach((i,j)=>c[j<n?3:4]|=1<<i)}
}
function markStats(history,group,keyName='auto'){
let seen=new Set,done=0,num=0,hit=0,base=0,cover=0,cn=0;
for(let r of [...history].reverse()){
 if(r.rd?.v!==1||!Array.isArray(r.f)||r.f.length!==3||new Set(r.f).size!==3)continue;
 let key=r.d+'|'+r.v+'|'+r.r;if(seen.has(key))continue;seen.add(key);if(group>=0&&r.rd.id!==group)continue;
 let auto=r.rd[keyName];if(!Array.isArray(auto))continue;done++;let axis=auto.indexOf(1);
 if(axis>=0){num++;if(r.f.includes(axis))hit++;let i=r.o.reduce((a,o,i)=>o>0&&(a<0||o<r.o[a])?i:a,-1);if(r.f.includes(i))base++}
 if(auto.filter(Boolean).length>=3){cn++;if(r.f.every(i=>auto[i]))cover++}
}
return {done,num,hit,base,cover,cn}
}
const adviceText=a=>a.mode<0?'買わないほうがいいかも':a.mode===2?'BOX候補 '+cnt(a.others)+'頭':(a.mode===4?'2頭軸候補 ':'流し候補 軸 ')+fmt(a.axis)+'番';
const types=['馬連','ワイド','3連複'],modes=['印内上位','個別選択','ボックス','1頭軸流し','2頭軸流し'],venues='札幌 函館 福島 新潟 東京 中山 中京 京都 阪神 小倉'.split(' '),clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),day=d=>{let t=new Date;t.setDate(t.getDate()+d);return [t.getFullYear(),t.getMonth()+1,t.getDate()].map((a,i)=>i?('0'+a).slice(-2):a).join('/')},yen=v=>v.toLocaleString('ja-JP'),bit=i=>1<<i,has=(m,i)=>!!(m&bit(i)),fmt=m=>Array.from({length:18},(_,i)=>i).filter(i=>has(m,i)).map(i=>i+1).join('-'),cnt=m=>{let n=0;while(m){m&=m-1;n++}return n},digits=(v,n)=>String(v).padStart(n,'0'),odd=v=>v===0?'取消':v==null?'--':(v/10).toFixed(1);
function tickets(list,c){
let [mode,num,amount,axis,others,manual]=c;
if(mode===0)return list.slice(0,num);
if(mode===1){let set=new Set(manual);return list.filter(([m])=>set.has(m))}
if(mode>=3&&cnt(axis)!==mode-2)return [];
return list.filter(([m])=>(m&axis)===axis&&(m&~(axis|others))===0)
}
export function create({ctx:g,keys:k,pressed:p,save,load,tone}){
let page='home',cur=0,idx=0,dig=3,num=10,dirty=false,o=[],data=null,plans=[null,null,null],ty=0,c,sel=0,offset=0,memo='',timer=0,hold='',left=0,meta=[0,5,1],history=load()?.history||[],rec=0,res=0,amount=0,ad=3,filter=0,marks=[],study=null,group=-1,finish=[],markIdx=0,choice=0,markSource='auto',statSource='auto';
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
function analyze(){if(dirty&&!commit())return;let a=Array.from({length:o.length},(_,i)=>o[i]);if(a.includes(undefined)||a.filter(v=>v>0).length<3){toast('3頭以上・途中の未入力を確認');return}if(!data||String(data.o)!==String(a)){data=model(a);data.o=a;study=research(a,data.rank);study.at=new Date().toISOString();marks=study.auto.slice();markSource='auto';refreshMarks();plans=[null,null,null]}go('marks')}
if(!Array.isArray(history))history=[];
function refreshMarks(){
data.ml=markedLists(data.M,marks);
data.ca=types.map((_,i)=>construction(data.o,data.rank,data.gap,marks,markSource==='band'?[]:study.auto,i));
data.pl=data.M.map((l,i)=>{let set=new Set(data.ml[i].map(v=>v[0]));return [...data.ml[i],...l.filter(v=>!set.has(v[0]))]})
}
const marked=()=>data.ml[ty],list=()=>c?.[0]===1?data.pl[ty]:data.M[ty],picks=()=>tickets(c[0]===0?marked():list(),c),fresh=()=>[0,Math.min(3,marked().length),100,0,0,[]];
function changeMode(d){let next=clamp(c[0]+d,0,ty===2?4:3);if(next===c[0])return;c[0]=next;seedConfig(c,data.rank,marks);if(!next)c[1]=Math.min(Math.max(1,c[1]),marked().length)}
function applyAdvice(){let a=data.ca[ty];if(a.mode<0){toast('買わないほうがいいかも');return}c[0]=a.mode;c[3]=a.axis;c[4]=a.others;c[5]=[];toast('候補を設定しました')}
function selectHint(){return markSource==='band'?(study.auto.some(Boolean)?'研究印に戻す':'印なしに戻す'):study.auto.some(Boolean)?'自動印に戻す':study.band.ids.length?'参考印（仮説）':'候補なし'}
function selectMarks(i){
let band=markSource!=='band'&&!study.auto.some(Boolean);
if(band&&!study.band.ids.length){go('marks',i);toast('自動・参考印なし / Aで手動');return}
marks=(band?study.band.marks:study.auto).slice();markSource=band?'band':'auto';refreshMarks();go('marks',i);
toast(plans.some(Boolean)?'確定済み買い目は維持':band?'参考印を設定（仮説）':marks.some(Boolean)?'自動印を設定しました':'研究印なし（保留）')
}
function changeMark(i,next){let old=marks[i];if(next===old)return;if(next>0&&next<4){let other=marks.indexOf(next);if(other!==-1&&other!==i)marks[other]=old}marks[i]=next;refreshMarks()}

function configure(i){ty=i;c=plans[i]?structuredClone(plans[i].c):fresh();if(!c[0])c[1]=Math.min(Math.max(1,c[1]),marked().length);go('config')}
function menu(){const lines=['市場構造・支持率を見る',...types.map((s,i)=>s+'  '+(plans[i]?'✓ '+plans[i].b.length+'点 / '+yen(plans[i].b.length*plans[i].c[2])+'円':'買い目を作る')),'レース情報・保存','過去データ・平均帯を見る'];return lines}
const total=a=>a.reduce((s,v)=>s+(v?v.b.length*v.c[2]:0),0);
function persist(a){if(!save({history:a})){toast('保存失敗：端末の空き容量を確認');return false}history=a;return true}
function saveRace(){
let r={d:day(meta[0]),v:meta[1],r:meta[2],o:o.slice(),p:structuredClone(plans),a:[null,null,null],rd:{v:1,id:study.id,at:study.at,auto:study.auto.slice(),marks:marks.slice(),band:study.band.marks.slice(),src:markSource,ad:data.ca.map(a=>[a.mode,a.axis,a.others])},f:null};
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
case 'marks':
move(d*3+h,data.rank.length);
if(a){markIdx=cur;choice=marks[data.rank[cur][0]];go('markedit',choice);break}
if(select){selectMarks(cur);break}
if(b){go('input');enter(Math.min(o.length,18)-1)}else if(start)go('menu');
break;
case 'markedit':
move(d+h,5);choice=cur;
if(select)selectMarks(markIdx);else if(b)go('marks',markIdx);else if(a){changeMark(data.rank[markIdx][0],choice);go('marks',markIdx)}break;
case 'menu':
move(d,6);if(b){go('marks');break}
if(select&&cur>=1&&cur<=3)plans[cur-1]=null;
if(a){if(cur===0)go('support');else if(cur===4){meta[0]=0;go('meta')}else if(cur===5)go('past');else configure(cur-1)}
break;
case 'support':move(d,data.rank.length);if(b||a||start)go('menu');break;
case 'past':
if(b)go('menu',5);else if(a||select)go('band');break;
case 'band':
if(b)go('past');
else if(a){if(!study.band.ids.length){toast('該当する馬がいません');break}
marks=study.band.marks.slice();markSource='band';refreshMarks();go('marks');if(plans.some(Boolean))toast('確定済みの買い目は維持します')}
break;
case 'config':
move(d,4);if(b){go('menu',ty+1);break}
if(cur===0&&h)changeMode(h);if(cur===0&&select)applyAdvice()
if(cur===1&&c[0]===0&&h)c[1]=clamp(c[1]+h,Math.min(1,marked().length),marked().length);
if(cur===2&&h)c[2]=clamp(c[2]+h*100,100,10000);
if(start||a&&cur===3){if(picks().length)go('review');else toast(c[0]===0?'印を増やすか、手動の買い方を選択':'先に馬・組み合わせを選択')}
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
if(select)filter=(filter+1)%4;move(d+h*6,history.length);if(b)go('home',1);else if(start){group=-1;statSource='auto';go('stats')}else if(a&&history[cur]){rec=cur;go('record')}break;
case 'record':
move(d,5);if(b)go('history',rec);else if(select){if(history[rec].rd)go('savedmarks');else toast('旧記録に研究印はありません')}else if(a&&cur<3&&history[rec].p[cur]){res=cur;go('recordview')}else if(a&&cur===3){finish=history[rec].f?.slice()||[-1,-1,-1];go('finish')}else if(a&&cur===4)go('delete',0);break;
case 'savedmarks':
move(d+h*6,history[rec].o.filter(x=>x>0).length);if(a||b)go('record',0);break;
case 'finish':
move(d,4);
if(cur<3&&h){let options=[-1,...history[rec].o.map((v,i)=>v>0?i:-1).filter(i=>i>=0)];finish[cur]=options[clamp(options.indexOf(finish[cur])+h,0,options.length-1)]}
if(b)go('record',3);
else if(select){let v=structuredClone(history);v[rec].f=null;if(persist(v))go('record',3)}
else if(a){if(cur<3)move(1,4);else if(finish.some(i=>i<0)||new Set(finish).size!==3)toast('3頭を重複なく選択してください');else{let v=structuredClone(history);v[rec].f=finish.slice();if(persist(v))go('record',3)}}
break;
case 'stats':
if(h)group=clamp(group+h,-1,15);if(select)statSource=statSource==='auto'?'band':'auto';if(a||b||start)go('history');break;
case 'recordview':
move(d+h*6,history[rec].p[res].b.length);if(b)go('record',res);else if(a||start){amount=history[rec].a[res]||0;ad=5;go('result')}break;
case 'delete':
move(d,2);if(b||a&&cur===0)go('record',4);else if(a&&cur===1){if(persist(history.filter((_,i)=>i!==rec)))go('history')}break;
case 'result':
if(h)ad=clamp(ad+h,0,7);if(d)amount=change(amount,ad,8,-d);
if(b)go('recordview');else if(a||select){let v=structuredClone(history);v[rec].a[res]=select?null:amount;if(persist(v))go('record',res)}
break;
}}
function draw(){
rect(0,0,320,180,bg);
switch(page){
case 'home':title('OJI 8BIT MARKET / PK-002  v0.3.1');t('競馬市場分析',12,54,22);row('新規分析',91,0);row('記録一覧  '+history.length+'件',119,1);t('単勝オッズ / 購入なしの研究用',12,147);foot('↑↓ 選択   A 決定');break;
case 'input':
title('単勝オッズ入力   '+(idx+1)+'番 / '+o.filter(x=>x>0).length+'頭入力');
for(let i=0;i<18;i++){let x=6+i%3*104,y=28+Math.floor(i/3)*17;rect(x,y,100,15,i===idx?ink:soft);t(digits(i+1,2)+'  '+odd(o[i]),x+5,y+12,12,i===idx?bg:ink)}
t((idx+1)+'番',10,145,14);let v=digits(num,5);
for(let i=0;i<5;i++){let x=100+i*22+(i===4?9:0);rect(x,130,20,23,dig===i?ink:soft);t(v[i],x+4,147,18,dig===i?bg:ink)}t('.',186,147,18);
foot('←→桁 ↑↓数字 A次 B前 SEL取消 START分析');break;
case 'marks':
title((markSource==='band'?'参考印':'研究印')+'  1人気 '+odd(study.f)+'倍 / 30倍以下 '+study.n+'頭');
t(digits(study.id+1,2)+'/16  '+(markSource==='band'?'平均帯（仮説）':study.reason),8,37,12);
data.rank.forEach(([i],j)=>{let x=6+j%3*104,y=42+Math.floor(j/3)*14.5;rect(x,y,100,13,cur===j?ink:soft);t(signs[marks[i]]+' '+digits(i+1,2)+'番 '+odd(o[i]),x+3,y+10.5,11,cur===j?bg:ink)});
let proposal=data.ca[1],trio=data.ca[2],note=trio.mode===4?'2強候補 '+fmt(trio.axis)+'番':adviceText(proposal);
rect(0,131,320,17,proposal.mode<0?'#d9b779':'#9cb87c');t(note,8,144,13);t('仮説',278,143,11);t('SELECT '+selectHint()+' / START 買い方',8,157,11);
foot('十字移動 A印変更 START買い方 B戻る');break;
case 'markedit':
let horse=data.rank[markIdx][0];title((horse+1)+'番 / 研究印を選ぶ');
['－  印なし','◎  中心候補','○  対抗候補','▲  第3候補','△  相手候補'].forEach((v,i)=>row(v,40+i*21,i));
guide('◎○▲は各1頭・同じ印は入れ替え','SELECT '+selectHint());foot('↑↓ 選ぶ　 A 確定　 B 戻る');break;
case 'menu':
title('分析完了  '+data.h.length+'頭 / 合計 '+yen(total(plans))+'円');
menu().forEach((s,i)=>row(s,39+i*17,i));
if(cur===0)guide('市場の人気・強弱を確認できます','Aで分析を見る / ↓で券種を選ぶ');
else if(cur===4)guide('印と買い目をまとめて記録します','買い目なしでも研究記録できます');
else if(cur===5)guide('16分類の平均配当と参考オッズ帯','Aで過去データを見る');
else guide(['馬連：1・2着の2頭（順不同）','ワイド：3着以内の2頭','3連複：3着以内の3頭（順不同）'][cur-1],plans[cur-1]?'Aで変更 / SELECTで解除':'Aで買い方・点数・金額を設定');
foot('↑↓ 選ぶ   A 開く   B 印を確認');break;
case 'support':
let j=data.gap,titleText=j<1||j>6?'混戦型':j<=3?j+'強型':'上位集団型';
title('市場構造  '+titleText);t(j>0?j+'人気の後に断層 '+(o[data.rank[j][0]]/o[data.rank[j-1][0]]).toFixed(2)+'倍':'1.8倍以上の断層なし',8,39);
scroll(data.rank.length,5);
data.rank.slice(offset,offset+5).forEach(([i,v],n)=>{let y=57+n*17;row((offset+n+1)+'位  '+(i+1)+'番    '+odd(o[i])+'倍',y,n+offset);rect(176,y-10,v*100,9,'#65844a');t((v*100).toFixed(1)+'%',264,y,11,cur===n+offset?bg:ink)});
guide('支持率は単勝オッズから推定','↑↓で全馬を確認 / A・Bで券種選択へ');foot('↑↓ スクロール   A / B 戻る');break;
case 'past':{
title('過去データ '+digits(study.id+1,2)+'/16  '+labels[study.id]);
let v=payouts[study.id];
t('券種',8,34,11);t('平均配当（円）',89,34,11);t('件数',239,34,11);
['単勝','複勝','枠連','馬連','馬単','3連複','3連単'].forEach((name,i)=>{
let y=38+i*15;rect(5,y,310,14,i%2?bg:soft);t(name,9,y+11,11);t(v[i*2].toLocaleString('ja-JP',{minimumFractionDigits:1,maximumFractionDigits:1}),108,y+11,11);t(yen(v[i*2+1]),240,y+11,11)});
t('2016年資料 / ワイド資料なし',8,153,11);
foot('A 平均帯の仮説   B 戻る');break}
case 'band':{
let v=study.band;
title('平均帯（仮説） '+digits(study.id+1,2)+'/16');
t('中心 '+(v.avg/100).toFixed(1)+'倍   '+odd(v.lo)+'〜'+odd(v.hi)+'倍',8,37,12);
let ids=v.ids.slice().sort((a,b)=>data.o[a]-data.o[b]||a-b);
ids.forEach((i,j)=>{let x=6+j%3*104,y=42+Math.floor(j/3)*14.5;rect(x,y,100,13,v.marks[i]?'#9cb87c':soft);t((v.marks[i]?signs[v.marks[i]]:'・')+' '+digits(i+1,2)+'番 '+odd(o[i]),x+3,y+10.5,11)});
if(!ids.length)t('該当する馬がいません',8,68,14);
guide('平均÷1.5〜×1.5 / 近い5頭に印','未検証・勝率や回収率とは別');
foot('A 参考印を使う   B 戻る');break}
case 'config':
title(types[ty]+' / 買い目設定');
let count=picks().length;
row('買い方    ◀ '+modes[c[0]]+' ▶',43,0);
row(c[0]===0?'点数       ◀ '+c[1]+'点 ▶':'馬・組み合わせを選ぶ  '+count+'点 →',67,1);
row('1点金額  ◀ '+yen(c[2])+'円 ▶',91,2);
row('確認する →  '+count+'点 / '+yen(count*c[2])+'円',115,3);
if(cur===0){let a=data.ca[ty];rect(0,131,320,17,a.mode<0?'#d9b779':'#9cb87c');t(adviceText(a),8,144,13);t('仮説',278,143,11);t(a.mode<0?'←→ 手動変更 / A 次へ':'SELECT 候補適用 / ←→ 手動変更',8,157,11)}
else if(cur===1)guide(c[0]===0?(count?'点数を選ぶ':'印が不足しています'):'馬・組み合わせを選ぶ',c[0]===0?'←→ 変更 / A 次へ':count?'A 変更 / ↓ 金額へ':'A 選択');
else if(cur===2)guide('1点あたりの研究金額','←→ 変更 / A 次へ');
else guide(count?'A 買い目を確認':'先に馬・組を選択','モデル推定値・収益性は未検証');
foot('↑↓ 選ぶ   ←→ 変更   A 次へ   B 戻る');break;
case 'pick':
title(types[ty]+' / '+modes[c[0]]+'   '+picks().length+'点');
if(c[0]===1)priceRows(list(),m=>c[5].includes(m)?'✓':'□');
else data.h.forEach((i,j)=>{let x=6+j%3*104,y=27+Math.floor(j/3)*17;rect(x,y,100,15,cur===j?ink:soft);t((has(c[3],i)?'軸':has(c[4],i)?'●':'□')+' '+signs[marks[i]]+' '+(i+1)+'番',x+5,y+12,12,cur===j?bg:ink)});
if(c[0]===1)guide('Aで組み合わせを選択・解除','選択 '+c[5].length+'点 / STARTで金額へ');
else if(c[0]===2)guide('Aでボックスの馬を選択・解除','選択 '+cnt(c[4])+'頭 / '+picks().length+'点');
else guide('SELECTで軸・Aで相手を選択','軸 '+cnt(c[3])+'/'+(c[0]-2)+'頭  相手 '+cnt(c[4])+'頭 / '+picks().length+'点');
foot(c[0]===1?'↑↓移動 ←→頁 START次 B戻る':'十字移動 START次へ B戻る');break;
case 'review':
let ps=picks();title(types[ty]+' '+ps.length+'点 / '+yen(ps.length*c[2])+'円');priceRows(ps);guide('Aでこの買い目を確定 / Bで修正','右の%はモデル推定値（利益率ではない）');foot('↑↓ 移動 ←→ 頁   A 確定   B 修正');break;
case 'meta':title('記録情報 / '+yen(total(plans))+'円');
['日付  ◀ '+day(meta[0])+' ▶','場所  ◀ '+venues[meta[1]]+' ▶','レース  ◀ '+meta[2]+'R ▶','研究記録を保存 →'].forEach((v,i)=>row(v,43+i*24,i));
guide(['記録する日付を左右で変更','競馬場を左右で選ぶ','レース番号を左右で選ぶ','Aで端末に記録を保存'][cur],cur===3?'保存後、記録一覧から着順・払戻を入力':'←→で変更 / Aで次の項目へ');
foot('↑↓ 選ぶ ←→ 変更 A 次へ B 戻る');break;
case 'history':
let spent=0,returned=0;history.forEach(r=>r.p.forEach((v,i)=>{if(v&&r.a[i]!=null&&(!filter||i===filter-1)){spent+=v.b.length*v.c[2];returned+=r.a[i]}}));
title('研究記録 '+history.length+'件');t((filter?types[filter-1]:'全券種')+' 確定分回収率 '+(spent?(100*returned/spent).toFixed(1)+'%':'--'),8,40);
scroll(history.length,6);history.slice(offset,offset+6).forEach((r,i)=>row(r.d.slice(5)+' '+venues[r.v]+r.r+'R  '+yen(total(r.p))+'円',58+i*17,offset+i));
if(!history.length){t('まだ記録がありません',10,72);t('Bで戻り、新規分析から記録できます',10,94,11)}foot('↑↓ A詳細 START印検証 SEL集計 B戻る');break;
case 'record':
let r=history[rec];title(r.d+' '+venues[r.v]+r.r+'R');r.p.forEach((v,i)=>row(types[i]+' '+(v?v.b.length+'点 '+yen(v.b.length*v.c[2])+'円 → '+(r.a[i]==null?'未確定':yen(r.a[i])+'円'):'未設定'),40+i*21,i));
row('着順記録  '+(r.f?r.f.map(i=>i+1).join(' → '):'未入力'),103,3);row('記録削除',124,4);
guide(cur===4?'不要な記録を削除':cur===3?'Aで1〜3着の馬番を記録':r.p[cur]?'Aで買い目の確認・払戻入力':'この券種の買い目は未設定',r.rd?'分類 '+(r.rd.id+1)+'/16  '+labels[r.rd.id]:'Bで記録一覧へ戻る');foot(r.rd?'↑↓ A詳細 SELECT保存印 B戻る':'↑↓ 選ぶ A詳細 B戻る');break;
case 'savedmarks':
let sr=history[rec],rh=sr.o.map((v,i)=>[i,v]).filter(x=>x[1]>0).sort((a,b)=>a[1]-b[1]);title('保存した研究印 / '+digits(sr.rd.id+1,2)+'/16');
t('馬番・単勝   自動印 → 確定印',8,38,12);scroll(rh.length,5);
rh.slice(offset,offset+5).forEach(([i,v],j)=>row(digits(i+1,2)+'番 '+odd(v)+'倍      '+signs[sr.rd.auto[i]]+'   →  '+signs[sr.rd.marks[i]],57+j*17,offset+j));
guide(sr.rd.src==='band'?'平均帯の参考印から変更':'研究印から変更','確定印は保存時の手動変更を反映');foot('↑↓ 確認   A / B 戻る');break;
case 'finish':
title('実際の着順 / 1〜3着');
for(let i=0;i<3;i++)row((i+1)+'着  ◀ '+(finish[i]<0?'未入力':(finish[i]+1)+'番')+' ▶',43+i*24,i);
row('着順を保存 →',115,3);guide('左右で馬番を設定 / Aで次へ','同着など3頭で表せない結果は未入力');foot('↑↓選択 ←→変更 A次 B戻る SEL未確定');break;
case 'stats':
let ss=markStats(history,group,statSource),rate=(a,b)=>b?(100*a/b).toFixed(1)+'% ('+a+'/'+b+')':'-- (0件)';
title((statSource==='band'?'平均帯の検証':'自動印の検証')+'  ◀ '+(group<0?'全分類':digits(group+1,2)+'/16')+' ▶');
t(group<0?'全16分類':labels[group],8,40,13);t('着順登録済：'+ss.done+'レース',8,58);
t('◎ 3着内率       '+rate(ss.hit,ss.num),8,80,13);
t('1人気 3着内率  '+rate(ss.base,ss.num),8,100,13);
t('印内で上位3頭 '+rate(ss.cover,ss.cn),8,120,12);
guide('◎と1人気は同じ対象レースで比較','手動変更前の印で集計・資金収益とは別');foot('←→分類 SELECT方式切替 A/B戻る');break;
case 'recordview':
let vv=history[rec].p[res];title(types[res]+' '+(!history[rec].rd&&vv.c[0]===0?'旧上位指定':modes[vv.c[0]])+' / '+vv.b.length+'点');scroll(vv.b.length,6);vv.b.slice(offset,offset+6).forEach((m,i)=>row(fmt(m)+'    '+yen(vv.c[2])+'円',39+i*17,offset+i));guide('Aでこの券種の合計払戻を入力','上下で買い目を確認');foot('↑↓移動 ←→頁 A払戻入力 B戻る');break;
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
