(() => {
  "use strict";
  const root = document.querySelector(".rr-home");
  if (!root) return;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const clamp = (v,a,b) => Math.max(a,Math.min(b,v));
  const TAU = Math.PI * 2;
  function scene(id, yaw, pitch) {
    const canvas = document.getElementById(id);
    if (!canvas) return null;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;
    const s={canvas,ctx,yaw,pitch,w:1,h:1,visible:true,dirty:true,drag:false};
    const resize=()=>{
      const r=canvas.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
      if(r.width<1||r.height<1)return;
      s.w=r.width;s.h=r.height;
      canvas.width=Math.round(r.width*dpr);canvas.height=Math.round(r.height*dpr);
      ctx.setTransform(dpr,0,0,dpr,0,0);s.dirty=true;
    };
    if("ResizeObserver" in window)new ResizeObserver(resize).observe(canvas);
    else window.addEventListener("resize",resize);
    resize();
    if("IntersectionObserver" in window)new IntersectionObserver(entries=>{
      s.visible=entries[0].isIntersecting;s.dirty=true;
    },{rootMargin:"80px"}).observe(canvas);
    let x=0,y=0;
    canvas.addEventListener("pointerdown",e=>{
      if(e.button!==0)return;
      s.drag=true;x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove",e=>{
      if(!s.drag)return;
      s.yaw+=(e.clientX-x)*.009;s.pitch=clamp(s.pitch+(e.clientY-y)*.008,.18,1.30);
      x=e.clientX;y=e.clientY;s.dirty=true;
    });
    for(const type of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(type,()=>{s.drag=false;});
    return s;
  }
  // Orthographic camera. x and y are collective coordinates, z is height.
  function projector(s,scale,cx,cy) {
    const c=Math.cos(s.yaw), q=Math.sin(s.yaw), cp=Math.cos(s.pitch), sp=Math.sin(s.pitch);
    return (x,y,z)=>{
      const a=x*c-y*q, b=x*q+y*c;
      return {x:cx+a*scale,y:cy+(b*sp-z*cp)*scale,d:b*cp+z*sp};
    };
  }
  function path(c,points,fill,stroke,width=1) {
    c.beginPath();points.forEach((p,i)=>i?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y));
    if(fill){c.closePath();c.fillStyle=fill;c.fill();}
    if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
  }
  const surface=scene("rr-energy-canvas",-.76,.68), md=scene("rr-md-canvas",-.55,.48);
  const energyButton=document.getElementById("rr-energy-toggle");
  const mdButton=document.getElementById("rr-md-toggle");
  const resetButton=document.getElementById("rr-md-reset");
  const speedSelect=document.getElementById("rr-md-speed");
  let rotate=!reduced.matches, running=!reduced.matches;
  function sync(){
    if(energyButton){energyButton.textContent=rotate?"Pause rotation":"Rotate surface";energyButton.setAttribute("aria-label",rotate?"Pause surface rotation":"Start surface rotation");}
    if(mdButton)mdButton.textContent=running?"Pause":"Play";
  }
  energyButton?.addEventListener("click",()=>{rotate=!rotate;sync();});
  mdButton?.addEventListener("click",()=>{running=!running;sync();});
  reduced.addEventListener?.("change",e=>{if(e.matches){rotate=false;running=false;sync();}});
  sync();
  // An analytic landscape with three basins. This is not DFT data.
  const N=28, vertices=[], cells=[];
  let lo=Infinity,hi=-Infinity;
  function potential(x,y){
    return .22*(x*x+y*y)+.12*Math.sin(2.4*x)*Math.cos(2.1*y)
      -2.7*Math.exp(-((x+.95)**2/.70+(y-.55)**2/.76))
      -2.15*Math.exp(-((x-1.04)**2/.80+(y+.78)**2/.55))
      -1.45*Math.exp(-((x-.15)**2/.55+(y-1.05)**2/.48));
  }
  for(let i=0;i<=N;i++)for(let j=0;j<=N;j++){
    const x=-2.1+4.2*i/N,y=-2.1+4.2*j/N,e=potential(x,y);
    lo=Math.min(lo,e);hi=Math.max(hi,e);vertices.push({x,y,e});
  }
  const palette=[[71,67,204],[37,143,205],[46,214,200],[255,218,133]];
  function colour(t){
    const f=clamp(t,0,.99999)*3,i=Math.floor(f),a=f-i;
    return "rgb("+palette[i].map((v,j)=>Math.round(v+(palette[i+1][j]-v)*a)).join(",")+")";
  }
  vertices.forEach(v=>{v.t=(v.e-lo)/(hi-lo);v.z=.10+v.t*1.85;});
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const k=i*(N+1)+j, ids=[k,k+N+1,k+N+2,k+1];
    cells.push({ids,fill:colour(ids.reduce((sum,id)=>sum+vertices[id].t,0)/4)});
  }
  function drawSurface(s){
    const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);
    const project=projector(s,Math.min(w/7.1,h/5.25),w*.50,h*.57);
    // Basal grid and axes provide a stable reference for the rotating surface.
    for(let i=0;i<=8;i++){
      const v=-2.2+4.4*i/8;
      path(c,[project(v,-2.2,0),project(v,2.2,0)],null,"#6685aa35",.7);
      path(c,[project(-2.2,v,0),project(2.2,v,0)],null,"#6685aa35",.7);
    }
    const origin=project(-2.2,-2.2,0), axes=[[-2.2,-2.2,2.15,"E"],[2.45,-2.2,0,"q₁"],[-2.2,2.45,0,"q₂"]];
    axes.forEach(([x,y,z])=>path(c,[origin,project(x,y,z)],null,"#a8c6e17d",1.2));
    const pts=vertices.map(v=>project(v.x,v.y,v.z));
    const order=cells.map(cell=>({cell,d:cell.ids.reduce((sum,id)=>sum+pts[id].d,0)/4})).sort((a,b)=>a.d-b.d);
    order.forEach(({cell})=>path(c,cell.ids.map(id=>pts[id]),cell.fill,"rgba(12,34,66,.32)",.55));
    c.font="600 "+Math.max(11,w*.029)+"px system-ui";c.textAlign="center";c.fillStyle="#d0e4fa";
    axes.forEach(([x,y,z,label])=>{const p=project(x,y,z);c.fillText(label,clamp(p.x,14,w-14),clamp(p.y-5,15,h-10));});
    s.dirty=false;
  }
  // 13-particle LJ cluster in reduced units (m = sigma = epsilon = 1).
  // Pair potential 4(r^-12 - r^-6). Velocity Verlet, fixed dt.
  const dt=.003, mass=1, count=13;
  let particles=[], step=0,U=0, accumulator=0;
  function initialize(){
    const phi=(1+Math.sqrt(5))/2, radius=1.12/2;
    const coords=[[0,0,0]];
    for(const a of [-1,1])for(const b of [-1,1]){
      coords.push([0,a*radius,b*phi*radius],[a*radius,b*phi*radius,0],[b*phi*radius,0,a*radius]);
    }
    let seed=2026;
    const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    particles=coords.map((r,i)=>({r:[...r],v:[0,1,2].map(()=>.55*(rand()-.5)),f:[0,0,0],i}));
    for(let k=0;k<3;k++){const mean=particles.reduce((sum,p)=>sum+p.v[k],0)/count;particles.forEach(p=>p.v[k]-=mean);}
    step=0;accumulator=0;forces();updateStats();if(md)md.dirty=true;
  }
  function forces(){
    U=0;particles.forEach(p=>p.f.fill(0));
    for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
      const a=particles[i],b=particles[j],d=a.r.map((v,k)=>v-b.r[k]);
      const r2=d.reduce((s,v)=>s+v*v,0), inv2=1/r2, inv6=inv2**3, inv12=inv6*inv6;
      U+=4*(inv12-inv6);
      const mag=24*inv2*(2*inv12-inv6);
      for(let k=0;k<3;k++){const f=mag*d[k];a.f[k]+=f;b.f[k]-=f;}
    }
  }
  function integrate(){
    particles.forEach(p=>{for(let k=0;k<3;k++){p.v[k]+=.5*dt*p.f[k]/mass;p.r[k]+=dt*p.v[k];}});
    forces();
    particles.forEach(p=>{for(let k=0;k<3;k++)p.v[k]+=.5*dt*p.f[k]/mass;});
    step++;
    if(!Number.isFinite(U)||particles.some(p=>p.r.some(v=>!Number.isFinite(v)))){running=false;initialize();sync();}
  }
  function updateStats(){
    const K=.5*mass*particles.reduce((sum,p)=>sum+p.v.reduce((a,v)=>a+v*v,0),0);
    document.getElementById("rr-md-step").textContent=step.toLocaleString("en-US");
    document.getElementById("rr-md-energy").textContent=U.toFixed(2);
    document.getElementById("rr-md-temp").textContent=(2*K/(3*count-3)).toFixed(3);
  }
  function drawMD(s){
    const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);
    const scale=Math.min(w,h)*.255;
    const project=projector(s,scale,w*.50,h*.51);
    const shadow=c.createRadialGradient(w*.5,h*.76,0,w*.5,h*.76,w*.31);shadow.addColorStop(0,"#5d90b92d");shadow.addColorStop(1,"#5d90b900");
    c.fillStyle=shadow;c.fillRect(0,0,w,h);
    // Neighbour connectors are drawn for r < 1.38, not chemical bonds.
    const pts=particles.map(p=>project(...p.r)), objects=[];
    for(let i=0;i<count;i++)for(let j=i+1;j<count;j++){
      const d=Math.hypot(...particles[i].r.map((v,k)=>v-particles[j].r[k]));
      if(d<1.38)objects.push({kind:"bond",a:pts[i],b:pts[j],d:(pts[i].d+pts[j].d)/2});
    }
    pts.forEach((p,i)=>objects.push({kind:"atom",p,i,d:p.d}));
    objects.sort((a,b)=>a.d-b.d);
    const radius=scale*.255;
    objects.forEach(o=>{
      if(o.kind==="bond"){
        c.lineCap="round";path(c,[o.a,o.b],null,"#afc4d46b",radius*.32);path(c,[o.a,o.b],null,"#d1edf394",radius*.115);
      }else{
        const {p,i}=o,r=radius*(1+.05*clamp(p.d,-1,1));
        const g=c.createRadialGradient(p.x-r*.35,p.y-r*.42,r*.04,p.x,p.y,r);
        // All particles share the same model species; centre highlight is solely visual.
        g.addColorStop(0,"#fff9d7");g.addColorStop(.27,i===0?"#baf8ee":"#ffda8d");g.addColorStop(.65,i===0?"#26bdc2":"#d9953c");g.addColorStop(1,i===0?"#12747f":"#784519");
        c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.fillStyle=g;c.fill();c.strokeStyle="#fff5cf55";c.lineWidth=.65;c.stroke();
      }
    });
    s.dirty=false;
  }
  if(md){initialize();resetButton?.addEventListener("click",()=>initialize());}
  // Three intentionally illustrative representations of the scientific workflow.
  const workflow = [
    {s:scene("rr-dft-canvas",-.65,.55),button:"rr-dft-toggle",label:"electron-density animation",draw:drawDensity},
    {s:scene("rr-ml-canvas",-.57,.50),button:"rr-ml-toggle",label:"graph animation",draw:drawGraph},
    {s:scene("rr-search-canvas",-.8,.68),button:"rr-search-toggle",label:"structure-search animation",draw:drawSearch}
  ].filter(v=>v.s);
  for(const item of workflow){
    item.playing=!reduced.matches;item.t=0;
    const button=document.getElementById(item.button);
    const syncItem=()=>{
      if(button){button.textContent=item.playing?"Pause":"Play";button.setAttribute("aria-label",(item.playing?"Pause ":"Play ")+item.label);}
    };
    button?.addEventListener("click",()=>{item.playing=!item.playing;syncItem();});
    reduced.addEventListener?.("change",e=>{if(e.matches){item.playing=false;syncItem();}});
    item.s.canvas.addEventListener("keydown",e=>{
      if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key))return;
      e.preventDefault();
      if(e.key==="ArrowLeft")item.s.yaw-=.15;
      if(e.key==="ArrowRight")item.s.yaw+=.15;
      if(e.key==="ArrowUp")item.s.pitch=clamp(item.s.pitch-.12,.18,1.30);
      if(e.key==="ArrowDown")item.s.pitch=clamp(item.s.pitch+.12,.18,1.30);
      item.s.dirty=true;
    });
    syncItem();
  }
  function sphere(c,p,r,kind="gold"){
    const colors=kind==="cyan"?["#efffff","#68f4dc","#1ca7ac","#14526b"]:kind==="violet"?["#fff4ff","#c4b2ff","#9272ed","#402a86"]:["#fff9dd","#ffdd9a","#e7a44f","#80501b"];
    const g=c.createRadialGradient(p.x-r*.37,p.y-r*.42,.03*r,p.x,p.y,r);
    colors.forEach((col,i)=>g.addColorStop([0,.25,.64,1][i],col));
    c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.fillStyle=g;c.fill();c.lineWidth=.65;c.strokeStyle="#ffffff55";c.stroke();
  }
  function drawDensity(s,t){
    const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);
    const scale=Math.min(w/4.9,h/3.6),project=projector(s,scale,w*.5,h*.52);
    // Conceptual two-centre envelope (not a DFT orbital or calculated isosurface).
    // A cyan translucent shell makes the two golden nuclei visible inside.
    const n=24,m=24,points=[],faces=[];
    const breath=1+.025*Math.sin(t*2.2);
    for(let i=0;i<=n;i++){
      const u=-1+2*i/n,x=1.94*u;
      const width=Math.sqrt(Math.max(.0001,1-u*u))*(.45+.67*Math.exp(-(((Math.abs(u)-.52)/.36)**2)))*breath;
      for(let j=0;j<=m;j++){
        const theta=TAU*j/m;
        points.push(project(x,width*Math.cos(theta),width*Math.sin(theta)));
      }
    }
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const k=i*(m+1)+j,face=[points[k],points[k+m+1],points[k+m+2],points[k+1]];
      faces.push({face,d:face.reduce((sum,p)=>sum+p.d,0)/4});
    }
    const nuclei=[project(-.94,0,0),project(.94,0,0)];
    const objects=faces.map(f=>({...f,kind:"shell"})).concat(nuclei.map(p=>({kind:"nucleus",p,d:p.d})));
    objects.sort((a,b)=>a.d-b.d);
    for(const o of objects){
      if(o.kind==="nucleus")sphere(c,o.p,scale*.20);
      else{
        const tone=clamp((o.d+2.2)/4.4,0,1);
        path(c,o.face,"rgba(46,210,207,"+(.075+tone*.085)+")","rgba(113,241,235,.24)",.55);
      }
    }
    // Frame a clean x direction without implying numerical coordinates.
    const a=project(-2.1,0,0),b=project(2.1,0,0);
    path(c,[a,b],null,"#d1e7ef32",.7);
  }
  const graphNodes=[[0,0,0],[-1.16,.2,.63],[.81,.9,.78],[.2,-1.16,.69],
    [-.4,1.12,-.66],[1.16,-.3,-.5],[-.88,-.83,-.65],[.14,.05,1.49],[.1,.3,-1.42]];
  const graphEdges=graphNodes.slice(1).map((_,i)=>[i+1,0]).concat([[1,3],[2,4],[3,5],[4,8],[5,8],[6,1],[6,3],[7,1],[7,2],[7,3]]);
  function drawGraph(s,t){
    const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);
    const scale=Math.min(w/3.65,h/3.35),project=projector(s,scale,w*.5,h*.51);
    const pts=graphNodes.map(p=>project(...p)),objects=[];
    graphEdges.forEach(([i,j],idx)=>{
      const a=pts[i],b=pts[j];objects.push({kind:"edge",a,b,d:(a.d+b.d)/2});
      const f=(t*.49+idx*.151)%1,p={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,d:a.d+(b.d-a.d)*f};
      objects.push({kind:"message",p,d:p.d});
    });
    pts.forEach((p,i)=>objects.push({kind:"node",p,i,d:p.d}));
    objects.sort((a,b)=>a.d-b.d);
    for(const o of objects){
      if(o.kind==="edge"){path(c,[o.a,o.b],null,"#a4aeeb6a",1.15);}
      else if(o.kind==="message"){
        c.save();c.shadowBlur=10;c.shadowColor="#80fce9";c.beginPath();c.arc(o.p.x,o.p.y,scale*.048,0,TAU);c.fillStyle="#a3fff2";c.fill();c.restore();
      }else sphere(c,o.p,scale*(o.i===0?.19:.135),o.i===0?"cyan":"violet");
    }
  }
  // Demonstrate three candidate structures descending the same analytic model
  // potential used in the hero. The two coordinates represent abstract modes.
  function descent(x,y){
    const route=[];const e=.0001;
    for(let i=0;i<75;i++){
      route.push({x,y,z:.10+(potential(x,y)-lo)/(hi-lo)*1.85+.045});
      const dx=(potential(x+e,y)-potential(x-e,y))/(2*e);
      const dy=(potential(x,y+e)-potential(x,y-e))/(2*e);
      x=clamp(x-.055*dx,-2.08,2.08);y=clamp(y-.055*dy,-2.08,2.08);
    }
    return route;
  }
  const routes=[descent(-1.95,-1.5),descent(1.8,1.6),descent(-1.6,1.86)];
  function drawSearch(s,t){
    const {ctx:c,w,h}=s;c.clearRect(0,0,w,h);
    const scale=Math.min(w/6.5,h/4.85),project=projector(s,scale,w*.5,h*.62);
    for(let i=0;i<=6;i++){
      const a=-2.1+4.2*i/6;
      path(c,[project(a,-2.1,0),project(a,2.1,0)],null,"#7795bd35",.6);
      path(c,[project(-2.1,a,0),project(2.1,a,0)],null,"#7795bd35",.6);
    }
    const pts=vertices.map(v=>project(v.x,v.y,v.z));
    const order=cells.map(cell=>({cell,d:cell.ids.reduce((sum,id)=>sum+pts[id].d,0)/4})).sort((a,b)=>a.d-b.d);
    order.forEach(({cell})=>path(c,cell.ids.map(id=>pts[id]),cell.fill,"#10294b60",.42));
    const markers=[];
    const phase=(t%11)/11;
    for(const route of routes){
      const idx=Math.min(route.length-1,Math.floor(phase*96));
      const projected=route.slice(0,idx+1).map(p=>project(p.x,p.y,p.z));
      if(projected.length>1){path(c,projected,null,"#092744b0",3.1);path(c,projected,null,"#9bfff2",1.4);}
      markers.push(projected[projected.length-1]);
    }
    markers.sort((a,b)=>a.d-b.d).forEach(p=>sphere(c,p,Math.max(3.6,scale*.088)));
  }
  function renderWorkflow(delta){
    for(const item of workflow){
      const s=item.s;if(!s.visible)continue;
      if(item.playing&&!s.drag){item.t+=delta;s.yaw+=delta*.18;s.dirty=true;}
      if(s.dirty){item.draw(s,item.t);s.dirty=false;}
    }
  }

  let prev=0,lastStats=0;
  function tick(now){
    const delta=prev?Math.min(.05,(now-prev)/1000):0;prev=now;
    if(!document.hidden){
      renderWorkflow(delta);
      if(surface&&surface.visible){
        if(rotate&&!surface.drag){surface.yaw+=delta*.23;surface.dirty=true;}
        if(surface.dirty)drawSurface(surface);
      }
      if(md&&md.visible){
        if(running){
          // Simulation time is mapped to wall time for a steady playback rate.
          accumulator+=delta*.18*Number(speedSelect?.value||1);
          while(accumulator>=dt){integrate();accumulator-=dt;}
          if(!md.drag)md.yaw+=delta*.18;
          md.dirty=true;
        }
        if(md.dirty)drawMD(md);
        if(now-lastStats>160){updateStats();lastStats=now;}
      }
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
})();
