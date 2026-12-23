import fs from 'node:fs';import assert from 'node:assert/strict';
let code=fs.readFileSync('cartridges/oji-market.js','utf8');
let source=code.replace('return {update,draw}', 'return {update,draw,state:()=>structuredClone({page,cur,idx,dig,num,o,data,plans,ty,c,meta,history,rec,res,amount,ad,memo,study,marks,group,finish}),model,tickets,research,markedLists,seedConfig,markStats,construction}');
const {create}=await import('data:text/javascript;base64,'+Buffer.from(source).toString('base64'));
let store=null,fail=false,k={},p={},g;
let ctx={fillRect(){},fillText(){},measureText:s=>({width:s.length*11})};
function boot(){g=create({ctx,keys:k,pressed:p,tone(){},load:()=>structuredClone(store),save:v=>{if(fail)return false;store=structuredClone(v);return true}})}
boot();let {model,tickets,research,markedLists,seedConfig,markStats,construction}=g;
const approx=(a,b)=>assert(Math.abs(a-b)<1e-10);
for(let n=3;n<=18;n++){
 let o=Array.from({length:n},(_,i)=>10+(i*17)%77),{h,rank,M}=model(o);
 assert.equal(h.length,n);approx(rank.reduce((s,v)=>s+v[1],0),1);
 assert.equal(M[0].length,n*(n-1)/2);assert.equal(M[1].length,M[0].length);assert.equal(M[2].length,n*(n-1)*(n-2)/6);
 M.forEach((v,i)=>{approx(v.reduce((s,a)=>s+a[1],0),i===1?3:1);assert.equal(new Set(v.map(a=>a[0])).size,v.length)});
 let win=o.map(x=>1/x),sum=win.reduce((a,b)=>a+b);win=win.map(x=>x/sum);
 let map=new Map(M[0]);for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)approx(map.get((1<<i)|(1<<j)),win[i]*win[j]*(1/(1-win[i])+1/(1-win[j])));
}
console.log('PASS unchanged base model, all 3–18 sizes');
const groups=[[15,5],[15,6],[15,7],[15,8],[25,5],[25,6],[25,7],[25,8],[25,9],[25,10],[35,7],[35,8],[35,9],[35,10],[45,9],[45,10]];
for(let id=0;id<groups.length;id++){
 let [f,n]=groups[id],o=Array.from({length:18},(_,i)=>i<n?Math.min(300,f+i*13):300+i*12);
 o[n-1]=300;
 const m=model(o),s=research(o,m.rank);assert.equal(s.id,id);assert.equal(s.n,n);assert.equal(s.f,f);
 assert(s.auto.filter(Boolean).length<=5);assert(s.auto.filter(x=>x===1).length<=1);
 if([6,11,15].includes(id))assert.equal(s.auto.filter(Boolean).length,0);
 let ml=markedLists(m.M,s.auto),mask=s.auto.reduce((v,x,i)=>v|(x?1<<i:0),0);
 ml.forEach(l=>assert(l.every(([m])=>(m&~mask)===0)));
 let c=[2,3,100,0,0,[]];seedConfig(c,m.rank,s.auto);assert.equal(c[4],mask);
 for(let mode=3;mode<=4;mode++){c=[mode,3,100,0,0,[]];seedConfig(c,m.rank,s.auto);assert.equal(c[3]&c[4],0);assert.equal(c[3]|c[4],mask)}
}
const classId=o=>research(o,model(o).rank).id;
assert.equal(classId([19,100,300,301]),0);
assert.equal(classId([20,100,300,301]),4);
assert.equal(classId([29,100,300,301]),4);
assert.equal(classId([30,100,300,301]),10);
assert.equal(classId([39,100,300,301]),10);
assert.equal(classId([40,100,300,301]),14);
assert.equal(research([20,0,30,40,50,60],model([20,0,30,40,50,60]).rank).auto[2],1);
let v=[15,23,30,40,50,60,70,80,400];let m=model(v);assert.equal(research(v,m.rank).auto[0],0);assert.equal(research(v,m.rank).auto[2],1);
console.log('PASS 16 classes, exact boundaries, scratches, hold classes, not favorite-ranked, mark-seeded combinations');
function frame(key={},press={},dt=1/60){for(let x in k)delete k[x];Object.assign(k,key);for(let x in p)delete p[x];Object.assign(p,press);g.update(dt);g.draw();return g.state()}
function tap(x,n=1){let s;for(let i=0;i<n;i++){s=frame({[x]:true},{[x]:true});frame()}return s}
const st=()=>g.state(),page=x=>assert.equal(st().page,x);
tap('a');page('input');tap('start');page('input');
tap('up');tap('a');tap('select');for(let i=2;i<=5;i++){tap('up',i);tap('a')}
assert.deepEqual(st().o,[20,0,30,40,50,60]);tap('start');page('marks');assert.equal(st().study.id,4);assert.equal(st().marks[2],1);
let auto=st().marks;tap('a');page('markedit');tap('down');tap('a');page('marks');assert.notDeepEqual(st().marks,auto);tap('select');assert.deepEqual(st().marks,auto);
tap('start');page('menu');tap('a');page('support');tap('b');page('menu');
tap('down');tap('a');page('config');tap('a');tap('a');tap('a');tap('a');page('review');tap('a');page('menu');assert.equal(st().plans[0].b.length,3);
tap('down');tap('a');tap('right',2);tap('a');tap('a');page('pick');assert.equal(st().c[4],61);tap('a');tap('start');page('config');assert.equal(st().cur,2);tap('a');tap('a');page('review');tap('a');assert.equal(st().plans[1].b.length,6);
tap('down');tap('a');tap('right',4);tap('a');tap('a');page('pick');assert.equal(st().c[3],5);assert.equal(st().c[4],56);tap('start');page('config');tap('a',2);page('review');tap('a');page('menu');assert.equal(st().plans[2].b.length,3);
tap('down');tap('a');page('meta');tap('a',3);fail=true;tap('a');page('meta');assert.equal(store,null);fail=false;tap('a');page('history');assert.deepEqual(store.history[0].rd.auto,auto);assert.deepEqual(store.history[0].p.map(x=>x.b.length),[3,6,3]);
boot();tap('down');tap('a');page('history');tap('a');page('record');tap('a');page('recordview');tap('a');page('result');tap('up',8);tap('a');page('record');assert.equal(store.history[0].a[0],800);
tap('down',3);tap('a');page('finish');tap('right',2);tap('a');tap('right',1);tap('a');tap('right',3);tap('a');tap('a');page('record');assert.deepEqual(store.history[0].f,[2,0,3]);
let stat=markStats(store.history,-1);assert.deepEqual(stat,{done:1,num:1,hit:1,base:1,cover:1,cn:1});tap('b');page('history');tap('start');page('stats');tap('right',5);assert.equal(st().group,4);tap('b');page('history');
tap('a');tap('down',4);tap('a');page('delete');tap('a');page('record');tap('a');tap('down');tap('a');page('history');assert.equal(store.history.length,0);
console.log('PASS full UI marks/auto/manual/3 types/save/reload/payout/finish/stats/delete');
boot();tap('a');for(let i=0;i<7;i++){tap('up',i%7+1);tap('a')}tap('start');page('marks');assert.equal(st().study.id,6);assert(!st().marks.some(Boolean));tap('start');page('menu');tap('down');tap('a');page('config');tap('start');page('config');assert(st().memo.includes('印'));tap('b');tap('down',3);tap('a');page('meta');tap('a',4);page('history');assert(store.history[0].p.every(x=>x===null));
console.log('PASS hold class, zero-ticket guard and research-only save');
boot();tap('a');frame({up:true},{up:true});for(let i=0;i<30;i++)frame({up:true});assert(st().num!==20);console.log('PASS input repeat');
let baseRecord={d:'2026/12/01',v:5,r:1,o:[20,30,40],p:[{c:[0,1,100,0,0,[]],b:[3]},null,null],a:[null,null,null]};
store={history:[baseRecord]};boot();tap('down');tap('a');tap('a');page('record');tap('a');page('recordview');tap('a');page('result');tap('a');assert.equal(store.history[0].a[0],0);assert(!store.history[0].rd);
assert.equal(markStats(store.history,-1).done,0);
let old={...baseRecord,rd:{v:1,id:4,auto:[0,1,2]},f:[1,0,2]},newer={...old,rd:{...old.rd,id:5,auto:[1,0,2]}};
assert.equal(markStats([newer,old],-1).done,1);assert.equal(markStats([newer,old],4).done,1);assert.equal(markStats([newer,old],5).done,0);
console.log('PASS legacy record compatibility and duplicate race handling');
function suggest(o,ty,mutate){let d=model(o),s=research(o,d.rank),m=s.auto.slice();if(mutate)mutate(m);return construction(o,d.rank,d.gap,m,s.auto,ty)}
assert.deepEqual(suggest([15,35,50,70,95,400],1),{mode:3,axis:1,others:30});
assert.equal(suggest([15,35,50,70,95,400],2).axis,1);
let second=[20,25,60,90,120,400];
assert.deepEqual(suggest(second,1),{mode:3,axis:2,others:29});
assert.deepEqual(suggest(second,2),{mode:4,axis:3,others:28});
assert.deepEqual(suggest([20,25,30,70,90,400],1),{mode:2,axis:0,others:7});
assert.equal(suggest([10,31,40,50,60,70,80,90,100,400],1).mode,-1);
assert.equal(suggest([20,30,40,50,60,70,80],1,m=>{m[1]=1;m[2]=2;m[3]=3}).mode,-1);
assert.equal(suggest(second,2,m=>{m.fill(0);m[0]=1;m[1]=2}).mode,-1);
assert.equal(suggest([20,25,30,70,90,400],1,m=>{m[0]=0}).mode,-1);
console.log('PASS flow, second favorite axis, two axes, BOX, evidence conflict, hold and insufficient marks');
store=null;boot();tap('a');tap('up');tap('a'); // 2.0
tap('up');tap('right');tap('up',5);tap('a'); // 2.5
tap('up',5);tap('a'); // 6.0
tap('up',8);tap('a'); // 9.0
tap('up');tap('left');tap('up');tap('a'); // 12.0
assert.deepEqual(st().o,[20,25,60,90,120]);tap('start');page('marks');assert.equal(st().data.ca[1].axis,2);tap('start');tap('down',2);tap('a');page('config');tap('select');assert.equal(st().c[0],3);assert.equal(st().c[3],2);assert.equal(st().c[4],29);tap('a',2);page('pick');tap('start');page('config');tap('a',2);page('review');tap('a');page('menu');assert.equal(st().plans[1].b.length,4);
tap('down');tap('a');page('config');tap('select');assert.equal(st().c[0],4);assert.equal(st().c[3],3);assert.equal(st().c[4],28);tap('left');assert.equal(st().c[0],3); // manual override remains available
console.log('PASS controller suggestion application, alternate axes and manual override');
