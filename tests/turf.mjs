import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const src=readFileSync('cartridges/turf.js','utf8')
assert(Buffer.byteLength(src)<=32768)
const {create,target,field,kick,train,fresh}=await import('data:text/javascript;base64,'+Buffer.from(src.replace('return {update,draw}','return {update,draw,state:()=>({screen,s,race})}')+'\nexport {target,field,kick,train,fresh}').toString('base64'))
let seed=123
Math.random=()=>((seed=seed*16807%2147483647)/2147483647)
for(let id=0;id<3;id++)for(let at of [0,1]){
 let total=0,wins=0
 for(let i=0;i<500;i++){
 let s=fresh(id)
 for(;s.r<6;s.r++){
 for(let k of [s.r%3,(s.r+1)%3,3])train(s,k)
 let a=field(s),rank=a.filter((v,j)=>j!==2&&v>a[2]+kick(s,at?target(s):-1)).length
 s.points+=[10,6,4,2,1][rank];s.energy=Math.min(100,s.energy+15)
 }
 total+=s.points;wins+=s.points>=40
 }
 console.log(id,at,total/500,wins)
}
for(let id=0;id<3;id++){
 let db,p={},ctx={fillRect(){},fillText(){}},boot=()=>create({ctx,pressed:p,load:()=>structuredClone(db),save:v=>{db=structuredClone(v);return true},tone(){}}),game=boot()
 function key(k){p[k]=true;game.update(.02);game.draw();delete p[k]}
 key('a');for(let j=0;j<id;j++)key('right');key('a');key('a');assert.equal(db.run.id,id)
 for(let i=0;i<6;i++){
 key('select');key('b');key('a');key('right');key('a');key('right');key('right');key('a');game=boot();key('a');key('a');key('a');assert.equal(game.state().screen,'race')
 for(let f=0;f<600&&game.state().screen==='race';f++){
 let {s,race}=game.state();p.a=race.time*12.5>=target(s);game.update(.02);game.draw();delete p.a
 }
 assert.equal(game.state().screen,'result');assert.equal(db.run.r,i+1);key('a')
 }
 assert.equal(game.state().screen,'final');assert.equal(db.best,db.run.points);key('a');key('a');key('a');key('a');assert.equal(game.state().screen,'choose')
}
console.log('PASS all horses, six races, reload, help, best score, overwrite cancel')
