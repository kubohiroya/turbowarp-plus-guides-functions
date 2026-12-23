export const vertices=[...'ABCDE'];
export const points={A:[-3,0],B:[-1,2],C:[-1,-2],D:[1,0],E:[3,1]};
export const pairs=vertices.flatMap((v,i)=>vertices.slice(i+1).map(w=>v+w));
export const initial=['AB','AC','BD','CD','DE'];
export const edge=(u,v)=>u<v?u+v:v+u;
export function analyze(edges){
  const linked=(u,v)=>edges.has(edge(u,v));
  const rows=vertices.map(v=>{
    const p=linked('A',v),q=linked('D',v);
    return {v,p,q,and:p&&q,or:p||q,implies:!p||q};
  });
  const queue=['A'],dist={A:0},parent={},steps=[];
  const record=current=>steps.push({current,queue:[...queue],dist:{...dist},parent:{...parent}});
  record(null);
  for(let head=0;head<queue.length;head++){
    const u=queue[head];
    for(const v of vertices){
      if(linked(u,v)&&!(v in dist)){
        parent[v]=u;
        dist[v]=dist[u]+1;
        queue.push(v);
      }
    }
    steps.push({current:u,queue:queue.slice(head+1),dist:{...dist},parent:{...parent}});
  }
  return {rows,steps,tree:Object.keys(dist).length===vertices.length&&edges.size===vertices.length-1};
}
export const rotate=[[0,-1],[1,0]];
export const scale=k=>[[k,0],[0,1]];
export const apply=(m,[x,y])=>m.map(([a,b])=>a*x+b*y);
export const multiply=(a,b)=>a.map(([u,v])=>[0,1].map(j=>u*b[0][j]+v*b[1][j]));
