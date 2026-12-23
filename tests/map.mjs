import assert from 'node:assert/strict';
import {vertices,points,pairs,analyze,initial,rotate,scale,multiply,apply} from '../docs/map/model.mjs';
assert.equal(new Set(pairs).size,10);
const demo=new Set(initial);
assert.equal(analyze(demo).steps.at(-1).dist.E,3);
demo.delete('CD');
assert.deepEqual(analyze(demo).rows.filter(r=>!r.implies).map(r=>r.v),['C']);
let trees=0;
for(let mask=0;mask<1024;mask++){
  const edges=new Set(pairs.filter((e,i)=>mask&(1<<i)));
  const {steps,tree,rows}=analyze(edges);
  trees+=Number(tree);
  const d=Object.fromEntries(vertices.map(v=>[v,v==='A'?0:Infinity]));
  for(let i=0;i<4;i++)for(const [a,b] of edges){
    d[a]=Math.min(d[a],d[b]+1);
    d[b]=Math.min(d[b],d[a]+1);
  }
  const last=steps.at(-1);
  assert.equal(last.queue.length,0);
  assert.equal(new Set(steps.map(s=>s.current)).size,steps.length);
  for(const v of vertices) assert.equal(last.dist[v]??Infinity,d[v]);
  for(const step of steps)for(const [v,u] of Object.entries(step.parent)){
    assert.ok(edges.has(u+v)||edges.has(v+u));
    assert.equal(step.dist[v],step.dist[u]+1);
  }
  for(const r of rows)assert.equal(r.implies,!(r.p&&!r.q));
}
assert.equal(trees,125);
for(const k of [1,2])for(const v of Object.values(points)){
  for(const [a,b] of [[rotate,scale(k)],[scale(k),rotate]])
    assert.deepEqual(apply(multiply(a,b),v).map(x=>x||0),apply(a,apply(b,v)).map(x=>x||0));
}
assert.deepEqual(apply(multiply(scale(2),rotate),points.E),[-2,3]);
assert.deepEqual(apply(multiply(rotate,scale(2)),points.E),[-1,6]);
