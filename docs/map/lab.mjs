import {vertices,points,pairs,initial,edge,analyze,rotate,scale,multiply,apply} from './model.mjs';
const $=id=>document.getElementById(id);
let edges=new Set(initial),step=0,model,total=0,hits=0,choices;
const path=(a,b,color,width,dash='')=>`<line x1="${a[0]}" y1="${-a[1]}" x2="${b[0]}" y2="${-b[1]}" stroke="${color}" stroke-width="${width}" stroke-dasharray="${dash}"/>`;
function project(unit,m=[[1,0],[0,1]]){
  return Object.fromEntries(vertices.map(v=>[v,apply(m,points[v]).map(x=>x*unit)]));
}
function draw(id,state){
  const coords=project(55);
  let svg='';
  for(const e of edges){
    const [u,v]=e;
    const used=!state||state.parent[v]===u||state.parent[u]===v;
    svg+=path(coords[u],coords[v],used?'#116855':'#657792',used?5:2,used?'':'6 6');
  }
  for(const v of vertices){
    const [x,y]=coords[v];
    const active=state?.current===v,found=!state||v in state.dist;
    svg+=`<circle cx="${x}" cy="${-y}" r="23" fill="${active?'#923716':found?'#173a59':'white'}" stroke="#173a59" stroke-width="2"/>
    <text x="${x}" y="${-y+6}" text-anchor="middle" fill="${found?'white':'#173a59'}" font-size="18">${v}${state?.dist[v]??''}</text>`;
  }
  $(id).innerHTML=svg;
}
function traversal(i){
  step=i;
  const s=model.steps[i],finished=s.queue.length===0;
  draw('tree',s);
  $('next').disabled=$('end').disabled=finished;
  $('state').textContent=`${i}手目　処理した地点：${s.current??'なし'}\n待ち行列：${s.queue.join(' → ')||'空'}\n発見順：${Object.keys(s.dist).join('、')}`;
  const route=['E'];
  while(s.parent[route[0]])route.unshift(s.parent[route[0]]);
  const result=s.dist.E!==undefined?route.join(' → ')+'（'+s.dist.E+'本）':finished?'Eには到達できない':'Eはまだ未発見';
  $('path').textContent=result+(finished?'。探索終了。'+(model.tree?'元の地図は木。':Object.keys(s.dist).length<5?'元の地図は非連結。':'元の地図は連結で閉路あり。'):'');
}
function sample(n){
  let last='';
  if(!n)total=hits=0;
  for(let i=0;i<n;i++){
    last=choices[Math.floor(Math.random()*choices.length)];
    if(edges.has(edge(...last)))hits++;
    total++;
  }
  $('trials').textContent=total?'最後の組 '+last+'　当たり '+hits+'/'+total+'（'+(100*hits/total).toFixed(1)+'%）':'試行前';
}
function count(){
  choices=$('ordered').checked?pairs.flatMap(([a,b])=>[a+b,b+a]):pairs;
  const wins=choices.filter(p=>edges.has(edge(...p)));
  $('pairs').innerHTML=choices.map(p=>`<span>${wins.includes(p)?'●':'○'} ${p}</span>`).join('');
  $('chance').textContent=`当たる確率 ${wins.length}/${choices.length} ＝ ${10*edges.size}%　100回の期待値 ${10*edges.size}回`;
  sample(0);
}
function refresh(){
  model=analyze(edges);
  draw('map');
  const list=key=>model.rows.filter(r=>r[key]).map(r=>r.v).join(', ')||'';
  $('sets').textContent=`P＝{${list('p')}}　Q＝{${list('q')}}\n共通部分 P∩Q＝{${list('and')}}　和集合 P∪Q＝{${list('or')}}`;
  $('truth').innerHTML=model.rows.map(r=>`<tr class="${r.implies?'':'counter'}"><th>${r.v}</th>${['p','q','and','or','implies'].map(k=>'<td>'+(r[k]?'○':'×')+'</td>').join('')}</tr>`).join('');
  const bad=model.rows.filter(r=>!r.implies);
  $('witness').textContent=bad.length?'反例：'+bad.map(r=>r.v).join('、')+'。Pに属し、Qに属さない。':'全地点でP⇒Qが成立。P⊆Q。';
  for(const e of pairs)$(e).checked=edges.has(e);
  count();traversal(0);prepare();
}
function matrix(m){
  return '<span class="matrix">'+m.flat().map(x=>'<span>'+x+'</span>').join('')+'</span>';
}
function prepare(){
  const v=$('point').value,k=Number($('factor').value);
  $('formula').innerHTML='R ＝ '+matrix(rotate)+'　S ＝ '+matrix(scale(k))+'　'+v+'＝('+points[v]+')';
  $('figures').hidden=true;
}
function transform(id,a,b){
  const v=$('point').value,m=multiply(b,a);
  const coords=project(22,m),base=project(22);
  let svg='';
  for(let j=-7;j<=7;j++){
    const z=j*22,c=j?'#d6dfeb':'#71839a';
    svg+=path([-154,z],[154,z],c,1)+path([z,-154],[z,154],c,1);
  }
  for(const [u,w] of edges)svg+=path(base[u],base[w],'#697888',2,'4 4');
  for(const [u,w] of edges)svg+=path(coords[u],coords[w],'#155c68',3);
  const [x,y]=coords[v];
  svg+=path([0,0],[x,y],'#a52b34',4)+`<path d="M-14 -7L0 0L-14 7Z" fill="#a52b34" transform="translate(${x} ${-y}) rotate(${Math.atan2(-y,x)*180/Math.PI})"/>`;
  for(const u of vertices){
    const [p,q]=coords[u];
    svg+=`<circle cx="${p}" cy="${-q}" r="4" fill="${u===v?'#a52b34':'#153d49'}"/><text x="${p+6}" y="${-q-5}" font-size="15" stroke="white" stroke-width="3" paint-order="stroke">${u}</text>`;
  }
  $(id).innerHTML=svg;
  $(id+'Text').innerHTML='合成行列 '+matrix(m)+'<br>'+[points[v],apply(a,points[v]),apply(m,points[v])].map(p=>'('+p+')').join(' → ');
}
$('roads').innerHTML=pairs.map(e=>`<label><input type="checkbox" id="${e}"> ${e}</label>`).join('');
for(const e of pairs)$(e).onchange=()=>{if($(e).checked)edges.add(e);else edges.delete(e);refresh();};
$('reset').onclick=()=>{edges=new Set(initial);refresh();};
$('empty').onclick=()=>{edges.clear();refresh();};
$('ordered').onchange=count;
for(const [id,n] of [['draw',1],['many',100],['zero',0]])$(id).onclick=()=>sample(n);
$('next').onclick=()=>traversal(step+1);
$('start').onclick=()=>traversal(0);
$('end').onclick=()=>traversal(model.steps.length-1);
$('point').onchange=$('factor').onchange=prepare;
$('show').onclick=()=>{
  const s=scale(Number($('factor').value));
  $('figures').hidden=false;
  transform('sr',rotate,s);transform('rs',s,rotate);
};
refresh();
