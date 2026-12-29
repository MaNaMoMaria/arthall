/* The open space. Works float in a slow ring, at true relative size (1 unit = 1 metre), with nothing behind them but air. */
import * as THREE from './vendor/three.module.min.js';
const TAU=Math.PI*2,near=(a,b)=>a+Math.round((b-a)/TAU)*TAU; /* the turn of a that lies closest to b */
export function createSpace(el,{works,air,night,rtl,calm,start=0,onStop,onOpen}){
  const R=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));el.append(R.domElement);
  const scene=new THREE.Scene,cam=new THREE.PerspectiveCamera(40,1,.05,300),bin=[],keep=x=>(bin.push(x),x),fogTo=new THREE.Color(air),dir=rtl?-1:1;scene.fog=new THREE.Fog(air,1,10);
  const c0=document.createElement('canvas');c0.width=256;c0.height=64;{const x=c0.getContext('2d');x.scale(1,.25);const g=x.createRadialGradient(128,128,4,128,128,126);g.addColorStop(0,'rgba(0,0,0,.95)');g.addColorStop(.45,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256)}
  const soft=keep(new THREE.CanvasTexture(c0)),tint=new THREE.Color,day=new THREE.Color('#fff'),dark=new THREE.Color('#e6e1d9');let alive=true;
  /* small textures for the ring, so that a hundred works still fit on a phone */
  const small=async src=>{const im=new Image;im.src=src;await im.decode();const k=Math.min(1,640/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k);c.height=Math.max(1,im.height*k);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);return tex(new THREE.CanvasTexture(c))},tex=t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
  const items=works.map((w,i)=>{
    const g=new THREE.Group,flat=o=>keep(new THREE.MeshBasicMaterial(o)),edge=[.8,.8,1,.6,.7,.7].map(k=>flat({color:new THREE.Color('#d8d2c8').multiplyScalar(k)})),pm=flat({color:'#cfc9c0'}),sm=flat({map:soft,transparent:true,depthWrite:false,fog:false});
    const body=new THREE.Mesh(keep(new THREE.BoxGeometry(w.w,w.h,.045)),edge),im=new THREE.Mesh(keep(new THREE.PlaneGeometry(w.w,w.h)),pm),sh=new THREE.Mesh(keep(new THREE.PlaneGeometry(w.w*1.15,Math.min(.2,w.w*.17))),sm);
    im.position.z=.0235;im.userData.i=i;sh.position.y=-w.h/2-.17;g.add(body,im,sh);scene.add(g);
    const o={w,g,im,pm,sm,mats:[...edge,pm],a:0,A:0,vis:0,V:1,lo:null,hi:null,wait:i*.045,seed:i*2.4};
    small(w.thumb).then(t=>{if(!alive)return t.dispose();keep(t);o.lo=t;if(!o.hi){pm.map=t;pm.needsUpdate=true}},()=>{});return o;
  });
  let list=[],at=0,rad=0,RAD=0,rot=0,ROT=0,dist=9,DIST=9,shift=0,SHIFT=0,rise=0,RISE=0,spin=0,k=night?1:0,kt=k,raf=0,last=0,odd=false,first=true,mx=0,my=0,MX=0,MY=0;
  const lay=()=>{const GAP=.42,sum=list.reduce((s,o)=>s+o.w.w+GAP,0);RAD=list.length<2?0:Math.max(sum/TAU,.75+Math.max(...list.map(o=>o.w.w))*.5);let run=0;for(const o of list){const a=dir*(run+(o.w.w-(list[0]?.w.w||0))/2)/sum*TAU;o.A=near(a,o.a);run+=o.w.w+GAP}};
  const frame=()=>{
    const v=Math.tan(cam.fov*Math.PI/360),tall=cam.aspect<1,o=list[at-1];
    if(o){DIST=Math.max(.8,o.w.h*(tall?2:1.62)/(2*v),(o.w.w+(tall?.16:.9))/(2*v*cam.aspect));SHIFT=tall?.08:.03;RISE=(DIST+2*RAD)*v*(tall?.4:.26)}
    else{const H=Math.max(.3,...list.map(o=>o.w.h)),W=list.reduce((s,o)=>s+o.w.w,0)/(list.length||1);DIST=Math.max(H/(tall?.36:.46)/(2*v),W/(tall?.46:.3)/(2*v*cam.aspect));SHIFT=tall?.1:.09;RISE=(DIST+2*RAD)*v*(tall?.4:.3)}
  };
  const big=o=>{for(const p of items)if(p!==o&&p.hi){p.pm.map=p.lo;p.pm.needsUpdate=true;p.hi.dispose();p.hi=null}if(!o||o.hi)return;new THREE.TextureLoader().load(o.w.src,t=>{if(!alive||list[at-1]!==o)return t.dispose();o.hi=tex(t);o.pm.map=t;o.pm.needsUpdate=true})};
  const go=i=>{const n=list.length;at=n?i<0?n:i>n?1:i:0;spin=0;const o=list[at-1];if(o)ROT=near(-o.A,rot);frame();big(o);onStop?.(at)};
  const front=()=>{let b=0,m=9;list.forEach((o,i)=>{const d=Math.abs(near(o.A+ROT,0));if(d<m){m=d;b=i}});return b+1};
  const step=s=>{if(!list.length)return;if(!at)return go(front());go(at+s<1?list.length:at+s>list.length?1:at+s)};
  const only=ids=>{const s=ids&&new Set(ids);list=items.filter(o=>!s||s.has(o.w.id));for(const o of items)o.V=list.includes(o)?1:0;lay();if(list.length)ROT=near(0,rot);go(0)};
  const tick=now=>{
    raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000||0);
    const still=!down&&Math.abs(ROT-rot)<.002&&Math.abs(DIST-dist)<.004&&Math.abs(spin)<.01&&k===kt;if(still&&(odd=!odd))return;last=now; /* half the frames are enough while the works only float */
    const e=f=>1-Math.exp(-dt*f);if(k!==kt)k=Math.abs(kt-k)<.01?kt:k+(kt-k)*e(5);
    if(!down){ROT+=spin*dt;spin*=Math.exp(-dt*2.2);if(!at&&!calm&&list.length>2)ROT-=dir*dt*.05}
    const q=calm?1:e(at?3.4:4);rot+=(ROT-rot)*(down?1:q);dist+=(DIST-dist)*q;shift+=(SHIFT-shift)*q;rise+=(RISE-rise)*q;rad+=(RAD-rad)*q;mx+=(MX-mx)*e(3);my+=(MY-my)*e(3);
    if(first){first=false;rot=ROT;shift=SHIFT;rise=RISE;rad=RAD;dist=calm?DIST:DIST*1.35;for(const o of items)o.a=o.A}
    tint.copy(day).lerp(dark,k);scene.fog.color.lerp(fogTo,calm?1:e(5));
    for(const o of items){
      o.wait-=dt;if(o.wait<=0||calm)o.vis+=(o.V-o.vis)*(calm?1:e(3.2));if(Math.abs(o.V-o.vis)<.004)o.vis=o.V;o.a+=(o.A-o.a)*q;o.g.visible=o.vis>.01;if(!o.g.visible)continue;
      const a=o.a+rot,back=(1-Math.cos(a))/2,s=now/1000,b=calm?0:1;
      o.g.position.set(Math.sin(a)*rad,rise*back+b*Math.sin(s*.6+o.seed)*.014+(1-o.vis)*-.25,-2*back*rad-(1-o.vis)*2.2);o.g.rotation.set(b*Math.sin(s*.43+o.seed)*.008,Math.sin(a)*.62+b*Math.sin(s*.5+o.seed*1.7)*.03,0);
      const t=o.vis<1;for(const m of o.mats){m.opacity=o.vis;if(m.transparent!==t){m.transparent=t;m.needsUpdate=true}}
      if(o.pm.map)o.pm.color.copy(tint);o.sm.opacity=o.vis*(1-back*.75)*(.3+.3*k);
    }
    const wob=at?.045:.12;cam.position.set(mx*dist*wob,my*dist*wob*.5,dist);cam.lookAt(0,0,-rad*.25);scene.fog.near=dist+rad*.1;scene.fog.far=dist+Math.max(.6,rad*2)*(at?1.12:1.45);
    const w=el.clientWidth,h=el.clientHeight;cam.setViewOffset(w,h,0,Math.round(h*shift),w,h);R.render(scene,cam);
  };
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?46:36;cam.updateProjectionMatrix();frame()},ro=new ResizeObserver(size);
  const ray=new THREE.Raycaster,hit=e=>{const r=el.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);const o=ray.intersectObjects(list.map(o=>o.im))[0]?.object.userData.i;return o==null?0:list.indexOf(items[o])+1};
  let down=null;const c=R.domElement;c.style.cssText='display:block;touch-action:none;cursor:grab';
  c.onpointerdown=e=>{down={x:e.clientX,y:e.clientY,r:ROT,lx:e.clientX,lt:e.timeStamp,moved:false};spin=0;c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{
    if(e.pointerType==='mouse'){MX=e.clientX/innerWidth*2-1;MY=1-e.clientY/innerHeight*2}
    if(!down){if(e.pointerType==='mouse')c.style.cursor=hit(e)?'pointer':'grab';return}
    const x=e.clientX-down.x;if(Math.hypot(x,e.clientY-down.y)>7)down.moved=true;if(!down.moved||list.length<2)return;
    const turn=2*Math.tan(cam.fov*Math.PI/360)*dist/el.clientHeight/Math.max(.5,rad);ROT=rot=down.r+x*turn;const dt=e.timeStamp-down.lt;if(dt>0)spin=spin*.6+(e.clientX-down.lx)*turn/dt*1000*.4;down.lx=e.clientX;down.lt=e.timeStamp;
  };
  c.onpointerup=e=>{const d=down;down=null;if(!d)return;if(d.moved){if(e.timeStamp-d.lt>90)spin=0;spin=Math.max(-5,Math.min(5,spin));if(at){ROT+=Math.max(-.6,Math.min(.6,spin*.12));let n=front();const x=e.clientX-d.x;if(n===at&&Math.abs(x)>50)return step(x*dir<0?1:-1);go(n)}return}const i=hit(e);if(!i)return at?go(0):0;at===i?onOpen?.(list[i-1].w.id):go(i)};c.onpointercancel=()=>{down=null;if(at)go(at)};
  only(null);size();if(start)go(start);ro.observe(el);raf=requestAnimationFrame(tick);
  return{go,step,only,get at(){return at},get count(){return list.length},get order(){return list.map(o=>o.w.id)},setAir:(x,n)=>{fogTo.set(x);kt=n?1:0},destroy(){alive=false;cancelAnimationFrame(raf);ro.disconnect();for(const o of items)o.hi?.dispose();for(const x of bin)x.dispose?.();R.dispose();R.forceContextLoss();c.remove()}};
}
