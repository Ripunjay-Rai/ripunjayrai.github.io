(() => {
  "use strict";
  const canvas = document.querySelector(".rr-home-backdrop");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const root = document.documentElement;
  let w=0,h=0,dpr=1,queued=false;
  const colors = {mint:[26,165,157],violet:[110,92,211],peach:[224,144,95],blue:[84,126,205]};
  const rgba=(rgb,a)=>"rgba("+rgb.join(",")+","+a+")";
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  function project(p, scene) {
    const [x,y,z]=p, ca=Math.cos(scene.yaw),sa=Math.sin(scene.yaw), cb=Math.cos(scene.pitch),sb=Math.sin(scene.pitch);
    const X=ca*x+sa*z, Z=-sa*x+ca*z, Y=cb*y-sb*Z, depth=sb*y+cb*Z;
    const k=5/(5-depth);
    return {x:scene.x+X*scene.scale*k,y:scene.y+Y*scene.scale*k,z:depth,k};
  }
  function line(a,b,color,alpha=.5,width=1) {
    ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);
    ctx.strokeStyle=rgba(color,alpha);ctx.lineWidth=width;ctx.stroke();
  }
  function atom(p,r,color) {
    r=Math.max(2,r*p.k);
    const g=ctx.createRadialGradient(p.x-r*.35,p.y-r*.4,r*.05,p.x,p.y,r);
    g.addColorStop(0,"rgba(255,255,255,.92)");
    g.addColorStop(.35,rgba(color,.57));g.addColorStop(.84,rgba(color,.82));g.addColorStop(1,rgba(color,.46));
    ctx.fillStyle=g;ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();
    ctx.strokeStyle=rgba(color,.45);ctx.lineWidth=.7;ctx.stroke();
  }
  function drawGraph(points,bonds,scene,radius,alpha=.5) {
    const projected=points.map(p=>project(p,scene));
    bonds.forEach(([a,b])=>line(projected[a],projected[b],points[a][3]||colors.violet,alpha,1.25));
    projected.map((p,i)=>({p,i})).sort((a,b)=>a.p.z-b.p.z).forEach(({p,i})=>atom(p,radius,points[i][3]||colors.mint));
  }
  // Two offset hexagonal sheets: schematic layered materials.
  const sheet=[],sheetEdges=[];
  for(let layer=0;layer<2;layer++){
    for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++){
      const x=(col+row*.5)*.42,z=row*.37;
      sheet.push([x,layer*.52-.26,z,layer?colors.violet:colors.mint]);
    }
  }
  for(let i=0;i<sheet.length;i++)for(let j=i+1;j<sheet.length;j++){
    if(Math.abs(sheet[i][1]-sheet[j][1])<.1 && dist(sheet[i],sheet[j])<.46)sheetEdges.push([i,j]);
  }
  // Icosahedral 13-site motif: a schematic metal cluster, not a computed geometry.
  const phi=(1+Math.sqrt(5))/2, cluster=[[0,0,0,colors.peach]];
  for(const a of [-1,1])for(const b of [-1,1]){
    cluster.push([0,a*.48,b*phi*.48,colors.mint],[a*.48,b*phi*.48,0,colors.violet],[b*phi*.48,0,a*.48,colors.blue]);
  }
  const clusterEdges=[];
  for(let i=0;i<cluster.length;i++)for(let j=i+1;j<cluster.length;j++)if(dist(cluster[i],cluster[j])<1.02)clusterEdges.push([i,j]);
  // Layered neural network, with a staggered depth dimension and sparse edges.
  const neurons=[],neuronEdges=[],layers=[3,5,5,2];let offset=0;
  layers.forEach((n,col)=>{
    for(let i=0;i<n;i++)neurons.push([(col-1.5)*.77,(i-(n-1)/2)*.38,Math.sin(i*1.8+col)*.28,col%2?colors.violet:colors.mint]);
    if(col)for(let i=0;i<layers[col-1];i++)for(let j=0;j<n;j++){
      if((i+j+col)%3!==0)neuronEdges.push([offset-layers[col-1]+i,offset+j]);
    }
    offset+=n;
  });
  function surface(scene){
    const n=13, grid=[];
    for(let i=0;i<n;i++){grid[i]=[];for(let j=0;j<n;j++){
      const x=(i/(n-1)-.5)*2.6,z=(j/(n-1)-.5)*2.1;
      const y=-.48*Math.exp(-((x+.5)**2+(z-.15)**2)*3)-.34*Math.exp(-((x-.65)**2+(z+.42)**2)*4)+.18*(x*x+z*z);
      grid[i][j]=project([x,y,z],scene);
    }}
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const p=grid[i][j];if(i+1<n)line(p,grid[i+1][j],colors.violet,.36,.85);
      if(j+1<n)line(p,grid[i][j+1],colors.mint,.42,.85);
    }
  }
  function draw(){
    queued=false;
    if(!w||!h)return;
    ctx.clearRect(0,0,w,h);
    const mobile=w<640, s=Math.min(w*.126,h*.20,170);
    const drift=motion.matches?0:Math.sin(scrollY*.0023)*.16;
    const lift=motion.matches?0:Math.sin(scrollY*.0014)*h*.045;
    const scene=(x,y,scale,yaw,pitch)=>({x:w*x,y:h*y+lift,scale,yaw:yaw+drift,pitch});
    if(mobile){
      drawGraph(cluster,clusterEdges,scene(.10,.23,s*1.45,.75,-.30),s*.09);
      drawGraph(neurons,neuronEdges,scene(.91,.64,s*1.25,-.37,.15),s*.07,.43);
      surface(scene(.12,.88,s*1.25,-.50,.78));
    }else{
      drawGraph(cluster,clusterEdges,scene(.028,.40,s*.98,.65,-.34),s*.086);
      drawGraph(neurons,neuronEdges,scene(.91,.24,s*.88,-.38,.13),s*.053,.37);
      drawGraph(sheet,sheetEdges,scene(.20,.83,s*1.10,.35,.76),s*.042,.40);
      surface(scene(.79,.81,s*1.1,-.53,.70));
      drawGraph(cluster,clusterEdges,scene(.99,.95,s*.62,-.55,-.47),s*.053,.36);
    }
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(draw);}}
  function resize(){
    w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,1.75);
    canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);schedule();
  }
  window.addEventListener("resize",resize,{passive:true});
  window.addEventListener("scroll",()=>{if(!motion.matches)schedule();},{passive:true});
  if(motion.addEventListener)motion.addEventListener("change",schedule);
  new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:["data-theme"]});
  resize();
})();