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
  let prev=0,lastStats=0;
  function tick(now){
    const delta=prev?Math.min(.05,(now-prev)/1000):0;prev=now;
    if(!document.hidden){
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
