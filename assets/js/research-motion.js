(() => {
  "use strict";
  const canvases=[...document.querySelectorAll("canvas[data-rr-shape]")];
  if(!canvases.length)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const palette={
    teal:["#e7fff8","#7df5de","#17b8b7","#145d73"],
    blue:["#e8f6ff","#98cfff","#4988e8","#24427f"],
    gold:["#fff8db","#ffe1a4","#dda04d","#814c1c"],
    violet:["#fff1ff","#d6c5ff","#9a83ef","#4a3295"]
  };
  const cvNodes=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1],[0,0,0]];
  const cvFaces=[];for(const x of [0,1])for(const y of [2,3])for(const z of [4,5])cvFaces.push([x,y,z]);
  const cvEdges=[];
  for(let i=0;i<6;i++){cvEdges.push([i,6]);for(let j=i+1;j<6;j++)if(Math.hypot(...cvNodes[i].map((v,k)=>v-cvNodes[j][k]))<1.5)cvEdges.push([i,j]);}
  // Seven connected hexagons, duplicated at two heights to illustrate stacking.
  // The diagram is not a relaxed material structure.
  const layerNodes=[],layerEdges=[],layerIndex=new Map(),edgeSet=new Set();
  const centers=[[0,0],...Array.from({length:6},(_,i)=>[Math.sqrt(3)*Math.cos(i*TAU/6+Math.PI/6),Math.sqrt(3)*Math.sin(i*TAU/6+Math.PI/6)])];
  function hexVertex(x,y){
    const key=[x,y].map(v=>Math.round(v*10000)).join(",");
    if(!layerIndex.has(key)){layerIndex.set(key,layerNodes.length);layerNodes.push([x,y,0]);}
    return layerIndex.get(key);
  }
  // Neighbouring centers lie at 30 degrees relative to flat hexagon vertices.
  for(const [cx,cy] of centers){
    const ring=Array.from({length:6},(_,i)=>hexVertex(cx+Math.cos(i*TAU/6),cy+Math.sin(i*TAU/6)));
    ring.forEach((a,i)=>{const b=ring[(i+1)%6],key=[Math.min(a,b),Math.max(a,b)].join(",");if(!edgeSet.has(key)){edgeSet.add(key);layerEdges.push([a,b]);}});
  }
  const phi=(1+Math.sqrt(5))/2,clusterNodes=[[0,0,0]];
  for(const a of [-1,1])for(const b of [-1,1])clusterNodes.push([0,a*.55,b*phi*.55],[a*.55,b*phi*.55,0],[b*phi*.55,0,a*.55]);
  const clusterEdges=[];
  for(let i=0;i<clusterNodes.length;i++)for(let j=i+1;j<clusterNodes.length;j++)if(Math.hypot(...clusterNodes[i].map((v,k)=>v-clusterNodes[j][k]))<1.16)clusterEdges.push([i,j]);

  function projection(s,scale){
    const cos=Math.cos(s.yaw),sin=Math.sin(s.yaw),cp=Math.cos(s.pitch),sp=Math.sin(s.pitch);
    return (p)=>{
      const [x,y,z]=p,a=x*cos-y*sin,b=x*sin+y*cos;
      const depth=b*cp+z*sp, perspective=1/(1-depth*.055);
      return {x:s.w*.5+a*scale*perspective,y:s.h*.50+(b*sp-z*cp)*scale*perspective,d:depth,k:perspective};
    };
  }
  function drawLine(c,a,b,color,width){c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.strokeStyle=color;c.lineWidth=width;c.lineCap="round";c.stroke();}
  function ball(c,p,r,kind){
    r*=p.k;
    const g=c.createRadialGradient(p.x-r*.36,p.y-r*.42,r*.03,p.x,p.y,r);
    palette[kind].forEach((color,i)=>g.addColorStop([0,.23,.65,1][i],color));
    c.fillStyle=g;c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.fill();c.strokeStyle="#ecf8ff75";c.lineWidth=.55;c.stroke();
  }
  function render(s){
    const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);
    const kind=s.kind;let nodes,edges,colors,faces=[],scale,radius;
    if(kind==="cv"){
      nodes=cvNodes;edges=cvEdges;faces=cvFaces;colors=nodes.map((_,i)=>i===6?"gold":i<2?"teal":"violet");
      scale=Math.min(w,h)*.32;radius=scale*.125;
    }else if(kind==="pubs"){
      const separation=.48+.04*Math.sin(s.time*1.5);
      nodes=layerNodes.map(([x,y])=>[x,y,-separation]).concat(layerNodes.map(([x,y])=>[x+.14,y+.06,separation]));
      edges=layerEdges.concat(layerEdges.map(([a,b])=>[a+layerNodes.length,b+layerNodes.length]));
      colors=nodes.map((_,i)=>i<layerNodes.length?"teal":i%2?"gold":"blue");
      scale=Math.min(w,h)*.145;radius=scale*.17;
    }else{
      nodes=clusterNodes;edges=clusterEdges;colors=nodes.map((_,i)=>i===0||i%4===0?"teal":"gold");
      scale=Math.min(w,h)*.33;radius=scale*.155;
    }
    const project=projection(s,scale),points=nodes.map(project),objects=[];
    // A subtle reference grid below the atoms reinforces the 3D perspective.
    const grid=kind==="pubs"?2.8:1.55,z=kind==="pubs"?-.96:-1.35;
    for(let i=0;i<=6;i++){
      const a=-grid+2*grid*i/6;
      drawLine(c,project([a,-grid,z]),project([a,grid,z]),"#a2c0e125",.65);
      drawLine(c,project([-grid,a,z]),project([grid,a,z]),"#a2c0e125",.65);
    }
    faces.forEach(ids=>{const ps=ids.map(i=>points[i]);objects.push({kind:"face",ps,d:ps.reduce((sum,p)=>sum+p.d,0)/3});});
    edges.forEach(([i,j])=>{const a=points[i],b=points[j];objects.push({kind:"edge",a,b,d:(a.d+b.d)/2});});
    points.forEach((p,i)=>objects.push({kind:"atom",p,i,d:p.d}));
    objects.sort((a,b)=>a.d-b.d);
    for(const o of objects){
      if(o.kind==="face"){
        c.beginPath();o.ps.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));c.closePath();
        c.fillStyle="#b0a3ff20";c.fill();c.lineWidth=.7;c.strokeStyle="#b8bcff65";c.stroke();
      }else if(o.kind==="edge"){
        drawLine(c,o.a,o.b,"#9bc3e380",Math.max(1,radius*.22));
        drawLine(c,o.a,o.b,"#d2f5fc70",Math.max(.45,radius*.07));
      }else ball(c,o.p,radius,colors[o.i]);
    }
    s.dirty=false;
  }
  const scenes=canvases.map(canvas=>{
    const ctx=canvas.getContext("2d");if(!ctx)return null;
    const s={canvas,ctx,kind:canvas.dataset.rrShape,w:1,h:1,yaw:-.57,pitch:.58,time:0,playing:!reduced.matches,dirty:true,drag:false,visible:true};
    const button=canvas.closest(".rr-shape-panel").querySelector(".rr-shape-toggle");
    const sync=()=>{button.textContent=s.playing?"Pause":"Play";button.setAttribute("aria-label",(s.playing?"Pause ":"Play ")+({cv:"atomic symmetry",pubs:"layered materials",port:"metal cluster"}[s.kind])+" rotation");};
    button.addEventListener("click",()=>{s.playing=!s.playing;sync();});
    reduced.addEventListener?.("change",e=>{if(e.matches){s.playing=false;sync();}});
    sync();
    function resize(){
      const b=canvas.getBoundingClientRect();if(b.width<1||b.height<1)return;
      const dpr=Math.min(window.devicePixelRatio||1,2);
      s.w=b.width;s.h=b.height;canvas.width=Math.round(b.width*dpr);canvas.height=Math.round(b.height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);s.dirty=true;
    }
    if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);else window.addEventListener("resize",resize);
    if("IntersectionObserver" in window)new IntersectionObserver(entries=>{s.visible=entries[0].isIntersecting;s.dirty=true;},{rootMargin:"60px"}).observe(canvas);
    resize();
    let x=0,y=0;
    canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;s.drag=true;x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener("pointermove",e=>{if(!s.drag)return;s.yaw+=(e.clientX-x)*.01;s.pitch=clamp(s.pitch+(e.clientY-y)*.008,.16,1.32);x=e.clientX;y=e.clientY;s.dirty=true;});
    for(const name of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(name,()=>{s.drag=false;});
    canvas.addEventListener("keydown",e=>{if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;e.preventDefault();if(e.key==="ArrowLeft")s.yaw-=.15;if(e.key==="ArrowRight")s.yaw+=.15;if(e.key==="ArrowUp")s.pitch=clamp(s.pitch-.12,.16,1.32);if(e.key==="ArrowDown")s.pitch=clamp(s.pitch+.12,.16,1.32);s.dirty=true;});
    return s;
  }).filter(Boolean);
  let last=0;
  function tick(now){
    const delta=last?Math.min(.05,(now-last)/1000):0;last=now;
    if(!document.hidden)for(const s of scenes){
      if(!s.visible)continue;
      if(s.playing&&!s.drag){s.time+=delta;s.yaw+=delta*.33;s.dirty=true;}
      if(s.dirty)render(s);
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
