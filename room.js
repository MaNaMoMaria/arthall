/* The 3D exhibition hall. Works hang at true size (1 unit = 1 metre). All light is painted into textures, so it stays quick on phones. */
import * as THREE from './vendor/three.module.min.js';
const H=3.9,EYE=1.52,canvas=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const grain=(x,w,h,n,a)=>{for(let i=0;i<n;i++){const v=Math.random()<.5?0:255;x.fillStyle=`rgba(${v},${v},${v},${Math.random()*a})`;x.fillRect(Math.random()*w,Math.random()*h,1+Math.random()*2,1+Math.random()*2)}};
const smooth=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2;
export function createRoom(el,{works,wall,night,start=0,onStop,onOpen}){
  const R=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});R.setPixelRatio(Math.min(devicePixelRatio,2));el.append(R.domElement);
  const scene=new THREE.Scene,cam=new THREE.PerspectiveCamera(50,1,.05,80),hall=new THREE.Group,bin=[],keep=x=>(bin.push(x),x);
  const mats=[],mat=(o,day,dark)=>{const m=keep(new THREE.MeshBasicMaterial(o));mats.push([m,day,dark]);return m}; /* day and dark are colours or opacities */
  const base=new THREE.Color(wall),warm=new THREE.Color('#ffe3b5'),cool=new THREE.Color('#aeb6c6'),lum=base.r*.3+base.g*.59+base.b*.11;
  const shade=(k,c=base)=>c.clone().multiplyScalar(k),nightly=k=>base.clone().multiply(cool).multiplyScalar(k);
  /* where each work goes: left wall, far wall, right wall */
  const GAP=1.15,len=works.reduce((s,w)=>s+w.w+GAP,0),sides=works.length>3?len*.3:0,W0=[[],[],[]];let run=0;
  for(const w of works){const i=run+w.w/2<sides?0:run+w.w/2<len-sides?1:2;W0[i].push(w);run+=w.w+GAP}
  const L=W0.map(a=>a.reduce((s,w)=>s+w.w+GAP,0)),W=Math.max(6.4,L[1]+1),D=Math.max(7.2,Math.max(L[0],L[2])+3.2);
  const plaster=keep(canvas(1024,512,(x,w,h)=>{let g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,'#fff');g.addColorStop(.45,'#f6f6f6');g.addColorStop(1,'#d2d2d2');x.fillStyle=g;x.fillRect(0,0,w,h);g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.24)');g.addColorStop(.09,'rgba(0,0,0,0)');g.addColorStop(.91,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.24)');x.fillStyle=g;x.fillRect(0,0,w,h);grain(x,w,h,26000,.035)}));
  const glow=keep(canvas(256,256,(x,w)=>{const g=x.createRadialGradient(w/2,w*.3,6,w/2,w*.46,w*.5);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.4,'rgba(255,255,255,.5)');g.addColorStop(.75,'rgba(255,255,255,.12)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,w,w)}));
  const soft=keep(canvas(256,256,(x,w)=>{x.shadowColor='#000';x.shadowBlur=34;x.shadowOffsetX=1000;x.fillRect(48-1000,48,w-96,w-96)}));
  const plane=(w,h,m,g=hall)=>{const o=new THREE.Mesh(keep(new THREE.PlaneGeometry(w,h)),m);g.add(o);return o};
  const box=(w,h,d,c,g=hall,n=.2)=>{const f=[.72,.72,1.25,.45,1,.7].map(k=>mat({},shade(k,new THREE.Color(c)),shade(k*n,new THREE.Color(c)))),o=new THREE.Mesh(keep(new THREE.BoxGeometry(w,h,d)),f);g.add(o);return o};
  const side=(k)=>mat({map:plaster},shade(k),nightly(k*.2));
  const back=plane(W,H,side(1));back.position.set(0,H/2,-D/2);
  const left=plane(D,H,side(.84));left.position.set(-W/2,H/2,0);left.rotation.y=Math.PI/2;
  const right=plane(D,H,side(.92));right.position.set(W/2,H/2,0);right.rotation.y=-Math.PI/2;
  const front=plane(W,H,side(.7));front.position.set(0,H/2,D/2);front.rotation.y=Math.PI;
  const ceil=plane(W,D,mat({},new THREE.Color('#e4e2de').multiplyScalar(.74),new THREE.Color('#0b0b0d')));ceil.position.y=H;ceil.rotation.x=Math.PI/2;
  /* the rozan: an opening in the ceiling that lets the sky in */
  const sw=W*.5,sd=D*.62,sky=keep(canvas(256,512,(x,w,h)=>{const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#fff');g.addColorStop(1,'#dfe7ee');x.fillStyle=g;x.fillRect(0,0,w,h);x.fillStyle='rgba(60,60,64,.55)';for(let i=1;i<5;i++)x.fillRect(0,h*i/5-3,w,6);x.fillRect(w/2-3,0,6,h)}));
  const open=plane(sw,sd,mat({map:sky},new THREE.Color('#fff'),new THREE.Color('#18202f')));open.position.y=H-.006;open.rotation.x=Math.PI/2;
  for(const[x,z,w,d]of[[-sw/2,0,.09,sd],[sw/2,0,.09,sd],[0,-sd/2,sw,.09],[0,sd/2,sw,.09]]){const b=box(w,.2,d,'#c9c6c1');b.position.set(x,H-.1,z)}
  for(const[o,l]of[[back,W],[left,D],[right,D]]){const s=box(l,.1,.025,'#'+shade(.72).getHexString());s.position.copy(o.position).setY(.05);s.rotation.copy(o.rotation)}
  /* works */
  const stops=[],hits=[],loader=new THREE.TextureLoader;let alive=true,dirty=true;
  const put=(w,p,ry)=>{
    const g=new THREE.Group;g.position.copy(p);g.rotation.y=ry;hall.add(g);
    const lp=plane(Math.max(w.w*2.3,1.9),w.h*1.9+1,mat({map:glow,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:base.clone().lerp(warm,.4)},.1,Math.min(.62,.4/Math.max(.35,lum))),g);lp.position.set(0,.18,.004);
    const sh=plane((w.w+.1)*1.6,(w.h+.1)*1.6,mat({map:soft,transparent:true,depthWrite:false},.62,.8),g);sh.position.set(0,-.07,.007);
    const fr=box(w.w+.05,w.h+.05,.045,w.frame||'#262422',g,.55);fr.position.z=.03;
    const pm=mat({},new THREE.Color('#fff'),new THREE.Color('#f3e9da').multiplyScalar(.86)),im=plane(w.w,w.h,pm,g);im.position.z=.0535;im.userData.i=stops.length;hits.push(im);
    pm.visible=false;loader.load(w.src,t=>{if(!alive)return t.dispose();keep(t);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;pm.map=t;pm.visible=true;pm.needsUpdate=true;dirty=true});
    const lamp=box(Math.min(.5,w.w*.55),.028,.035,'#8c8781',g,1);lamp.position.set(0,w.h/2+.15,.17);const arm=box(.014,.014,.16,'#77726c',g,.8);arm.position.set(0,w.h/2+.15,.085);
    const card=plane(.2,.13,mat({map:keep(canvas(400,260,(x)=>{x.fillStyle='#fbfaf8';x.fillRect(0,0,400,260);x.fillStyle='#222';x.direction=w.rtl?'rtl':'ltr';x.textAlign=w.rtl?'right':'left';const X=w.rtl?374:26;x.font='600 31px Figtree,Vazirmatn,sans-serif';x.fillText(w.title,X,64,348);x.font='25px Figtree,Vazirmatn,sans-serif';x.fillStyle='#555';x.fillText(w.line,X,110,348);x.fillText(w.size,X,150,348);x.fillStyle='#222';x.fillText(w.price,X,214,348);if(w.sold){x.fillStyle='#c22a1c';x.beginPath();x.arc(w.rtl?40:360,206,15,0,7);x.fill()}}))},new THREE.Color('#fff'),new THREE.Color('#b9b2a6')),g);card.position.set(w.w/2+.24,-Math.min(w.h/2-.065,.42),.012);
    stops.push({p:p.clone(),n:new THREE.Vector3(Math.sin(ry),0,Math.cos(ry)),w});
  };
  const line=(a,total,f)=>{let x=-total/2;for(const w of a){f(w,x+(w.w+GAP)/2);x+=w.w+GAP}},cy=w=>Math.max(w.h/2+.45,Math.min(H-w.h/2-.4,EYE+.03));
  line(W0[0],L[0],(w,x)=>put(w,new THREE.Vector3(-W/2,cy(w),-x),Math.PI/2));line(W0[1],L[1],(w,x)=>put(w,new THREE.Vector3(x,cy(w),-D/2),0));line(W0[2],L[2],(w,x)=>put(w,new THREE.Vector3(W/2,cy(w),x),-Math.PI/2));
  const BX=W*.12,BZ=-D/2+2;
  const bx=plane(2.7,1.3,mat({map:soft,transparent:true,depthWrite:false},.5,.6));bx.rotation.x=-Math.PI/2;bx.position.set(BX,.004,BZ);
  const seat=box(1.7,.09,.46,'#a99c8b',hall,.24);seat.position.set(BX,.42,BZ);for(const x of[-.66,.66]){const l=box(.06,.38,.4,'#4a4642',hall,.24);l.position.set(BX+x,.19,BZ)}
  /* polished floor: the hall again, upside down, seen through it */
  hall.traverse(o=>o.renderOrder=20);const mirror=hall.clone(true);mirror.scale.y=-1;mirror.traverse(o=>o.renderOrder=0);scene.add(mirror,hall);
  const slab=keep(canvas(1024,1024,(x,w,h)=>{x.fillStyle='#c6c3be';x.fillRect(0,0,w,h);for(let i=0;i<150;i++){const r=40+Math.random()*190,a=Math.random()*w,b=Math.random()*h,g=x.createRadialGradient(a,b,0,a,b,r),v=Math.random()<.5?'255,255,255':'70,66,62';g.addColorStop(0,`rgba(${v},.055)`);g.addColorStop(1,`rgba(${v},0)`);x.fillStyle=g;x.fillRect(0,0,w,h)}grain(x,w,h,30000,.06);x.fillStyle='rgba(60,56,52,.28)';x.fillRect(0,0,w,3);x.fillRect(0,0,3,h)}));slab.wrapS=slab.wrapT=THREE.RepeatWrapping;slab.repeat.set(W/2.4,D/2.4);
  const floor=plane(W,D,mat({map:slab,transparent:true,opacity:.83},new THREE.Color('#d9d6d1'),new THREE.Color('#1d1c1d')),scene);floor.rotation.x=-Math.PI/2;floor.renderOrder=10;
  /* sunlight falling through the opening */
  const sun=mat({map:sky,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,color:'#fff0d8'},.3,.035),pg=keep(new THREE.BufferGeometry),a=Math.min(1.5,W*.2);
  pg.setAttribute('position',new THREE.Float32BufferAttribute([a-1.6,.006,-1.9,a+.5,.006,-2.4,a+1.1,.006,1.7,a-1,.006,2.2],3));pg.setAttribute('uv',new THREE.Float32BufferAttribute([0,1,1,1,1,0,0,0],2));pg.setIndex([0,2,1,0,3,2]);const sp=new THREE.Mesh(pg,sun);sp.renderOrder=11;scene.add(sp);

  let k=night?1:0,kt=k,at=start,from=null,yaw=0,pitch=0,raf=0,last=0;const pos=new THREE.Vector3,tgt=new THREE.Vector3;
  const paintLight=()=>{for(const[m,d,n]of mats)if(typeof d==='number')m.opacity=d+(n-d)*k;else m.color.copy(d).lerp(n,k)};
  const view=i=>{
    if(!i)return[new THREE.Vector3(0,1.62,D/2-.35),new THREE.Vector3(0,cam.aspect<1?1.5:1.42,-D/2)];
    const s=stops[i-1],v=Math.tan(cam.fov*Math.PI/360),tall=cam.aspect<1,d=Math.min((Math.abs(s.n.z)>.5?D:W)-.4,Math.max(1.15,(s.w.h*(tall?1.75:1.72))/(2*v),(s.w.w+(tall?.3:1))/(2*v*cam.aspect)));
    const drop=s.w.h*(tall?.16:.1);return[s.p.clone().addScaledVector(s.n,d).setY(s.p.y-drop),s.p.clone().setY(s.p.y-drop)];
  };
  const go=(i,now)=>{at=Math.max(0,Math.min(stops.length,i));const[p,t]=view(at);if(now){pos.copy(p);tgt.copy(t);from=null}else from={p:pos.clone(),t:tgt.clone(),P:p,T:t,yaw,pitch,s:performance.now(),d:Math.min(2100,900+p.distanceTo(pos)*190)};if(now)yaw=pitch=0;dirty=true;onStop?.(at)};
  const tick=now=>{
    raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;
    if(k!==kt){k+=Math.sign(kt-k)*dt/.9;if(Math.abs(kt-k)<.02||(kt-k)*(kt?1:-1)<0)k=kt;paintLight();dirty=true}
    if(from){const u=Math.min(1,(now-from.s)/from.d),e=smooth(u);pos.lerpVectors(from.p,from.P,e);tgt.lerpVectors(from.t,from.T,e);yaw=from.yaw*(1-e);pitch=from.pitch*(1-e);if(u===1)from=null;dirty=true}
    if(!dirty)return;dirty=false;cam.position.copy(pos);cam.lookAt(tgt);cam.rotateOnWorldAxis(new THREE.Vector3(0,1,0),yaw);cam.rotateX(pitch);R.render(scene,cam);
  };
  const size=()=>{const w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;R.setSize(w,h);cam.aspect=w/h;cam.fov=w<h?62:48;cam.updateProjectionMatrix();go(at,true)},ro=new ResizeObserver(size);
  const ray=new THREE.Raycaster,hit=e=>{const r=el.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),cam);return ray.intersectObjects(hits)[0]?.object.userData.i};
  let down=null,moved=false;const c=R.domElement;c.style.cssText='display:block;touch-action:none;cursor:grab';
  c.onpointerdown=e=>{down=[e.clientX,e.clientY,yaw,pitch];moved=false;c.setPointerCapture(e.pointerId)};
  c.onpointermove=e=>{if(!down){if(e.pointerType==='mouse')c.style.cursor=hit(e)!=null?'pointer':'grab';return}const x=e.clientX-down[0],y=e.clientY-down[1];if(Math.hypot(x,y)>7)moved=true;if(moved&&!from){yaw=Math.max(-2.4,Math.min(2.4,down[2]+x*.0032));pitch=Math.max(-.45,Math.min(.55,down[3]+y*.0024));dirty=true}};
  c.onpointerup=e=>{const d=down;down=null;if(!d||moved)return;const i=hit(e);if(i==null)return;at===i+1&&!from?onOpen?.(stops[i].w.id):go(i+1)};c.onpointercancel=()=>down=null;
  matchMedia('(prefers-reduced-motion:reduce)').matches&&(from=null);
  paintLight();size();ro.observe(el);raf=requestAnimationFrame(tick);
  return{go,step:s=>go(at+s),get at(){return at},count:stops.length,order:stops.map(s=>s.w.id),setNight:n=>{kt=n?1:0},destroy(){alive=false;cancelAnimationFrame(raf);ro.disconnect();for(const x of bin)x.dispose?.();R.dispose();R.forceContextLoss();c.remove()}};
}
