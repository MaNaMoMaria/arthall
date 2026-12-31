/* Draws the portfolio as A4 pages on a canvas, so that the browser itself shapes the Persian letters, and wraps the pages in a small PDF. Everything happens on the artist's device. */
const W=1414,H=2000,M=120,PAPER='#f8f7f4',INK='#1d1c1b',SOFT='#6a655f',LINE='#d6d2cb';
const enc=new TextEncoder;
export async function build(o,step=()=>{}){
  const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{alpha:false}),fa=o.fa,start=fa?W-M:M,end=fa?M:W-M,sheets=[],pages=[];
  const head=n=>fa?`500 ${Math.round(n*.66)}px "Noto Nastaliq Urdu"`:`${n}px Gloock`,body=(n,w=400)=>`${w} ${n}px ${fa?'Vazirmatn, Figtree':'Figtree, Vazirmatn'}`,HL=fa?1.62:1.14;
  /* both alphabets, because a title may be written in the other language */
  await Promise.all(['60px Gloock','500 40px "Noto Nastaliq Urdu"','400 30px Figtree','600 30px Figtree','400 30px Vazirmatn','600 30px Vazirmatn'].flatMap(f=>['Aa1','سلام ۱'].map(s=>document.fonts.load(f,s).catch(()=>{}))));
  const wrap=(s,max)=>{const out=[];for(const p of String(s).split('\n')){let l='';for(let w of p.split(/\s+/).filter(Boolean)){while(x.measureText(w).width>max&&w.length>1){let n=w.length;while(n>1&&x.measureText(w.slice(0,n)).width>max)n--;if(l){out.push(l);l=''}out.push(w.slice(0,n));w=w.slice(n)}const q=l?l+' '+w:w;if(x.measureText(q).width>max&&l){out.push(l);l=w}else l=q}if(l)out.push(l)}return out};
  /* writes from the top of the text box downwards and returns where it ends */
  const text=(s,X,y,font,size,lh,col,max,rows=99,align='start')=>{if(!s)return y;x.font=font;x.fillStyle=col;x.textAlign=align;x.direction=fa?'rtl':'ltr';x.textBaseline='alphabetic';let l=wrap(s,max);if(l.length>rows){l=l.slice(0,rows);while(l[rows-1]&&x.measureText(l[rows-1]+'…').width>max)l[rows-1]=l[rows-1].slice(0,-1);l[rows-1]+='…'}for(const r of l){x.fillText(r,X,y+size*lh*.5+size*.34);y+=size*lh}return y};
  const height=(s,font,size,lh,max,rows)=>{if(!s)return 0;x.font=font;return Math.min(rows,wrap(s,max).length)*size*lh};
  const open=async w=>{const b=await w.load();try{return await createImageBitmap(b)}catch{const i=new Image;i.src=URL.createObjectURL(b);await i.decode();URL.revokeObjectURL(i.src);return i}};
  const pic=(im,X,Y,w,h,top)=>{const k=Math.min(w/im.width,h/im.height),a=im.width*k,b=im.height*k,px=X+(w-a)/2,py=top?Y:Y+(h-b)/2;x.save();x.shadowColor='rgba(0,0,0,.34)';x.shadowBlur=36;x.shadowOffsetY=18;x.fillStyle='#fff';x.fillRect(px,py,a,b);x.restore();x.imageSmoothingQuality='high';x.drawImage(im,px,py,a,b);return b};
  const total=1+(o.per===1?o.works.length:Math.ceil(o.works.length/4))+(o.contact.length?1:0);let more=0;
  const page=(bg=PAPER)=>{x.fillStyle=bg;x.fillRect(0,0,W,H)};
  const done=async(links=[],foot=true)=>{if(foot){x.font=body(22);x.fillStyle=SOFT;x.direction=fa?'rtl':'ltr';x.textAlign='start';x.fillText(o.name,start,H-64);x.textAlign='end';x.fillText(o.num(sheets.length+1),end,H-64)}
    const b=await new Promise((y,n)=>c.toBlob(v=>v?y(v):n(Error('page')),'image/jpeg',.84));sheets.push({data:new Uint8Array(await b.arrayBuffer()),links});
    const s=document.createElement('canvas');s.width=240;s.height=339;s.getContext('2d').drawImage(c,0,0,240,339);pages.push(s.toDataURL('image/jpeg',.8));step(sheets.length,Math.max(sheets.length,total+more));await new Promise(r=>setTimeout(r))};
  const light=()=>{const g=x.createRadialGradient(W/2,-100,50,W/2,500,1500);g.addColorStop(0,'rgba(255,248,232,.55)');g.addColorStop(.6,'rgba(255,248,232,.08)');g.addColorStop(1,'rgba(0,0,0,.16)');x.fillStyle=g;x.fillRect(0,0,W,H)};

  /* cover */
  page(o.wall);light();{const im=await open(o.works[0]);pic(im,M+60,190,W-2*M-120,1090);im.close?.()}
  let y=text(o.word,start,1400,body(28),28,1.6,o.ink,W-2*M);y=text(o.name,start,y+4,head(112),fa?74:112,HL+(fa?.35:0),o.ink,W-2*M,2);text(o.about,start,y+18,body(32),32,1.55,o.ink,W-2*M-140,4);await done([],false);

  /* CV: a column for the years, a column for the words */
  if(o.cv){page();y=text(o.cvTitle,start,150,head(72),fa?48:72,HL+(fa?.4:0),INK,W-2*M);y=text(o.cv.line,start,y+14,body(28),28,1.6,SOFT,W-2*M);y=text(o.cv.media,start,y,body(28),28,1.6,SOFT,W-2*M);
    const col=210,tx=fa?start-col:start+col,tw=W-2*M-col,next=async()=>{more++;await done();page();y=150};
    for(const s of o.cv.parts){if(y>H-380)await next();y+=44;x.fillStyle=LINE;x.fillRect(M,y,W-2*M,2);y=text(s.title,start,y+24,body(30,600),30,1.6,INK,W-2*M)+10;
      for(const r of s.rows){const t=o.num(r.text),z=height(t,body(28),28,1.55,tw,8);if(y+z>H-150)await next();text(o.num(r.year),start,y,body(28),28,1.55,SOFT,col-14,1);y=text(t,tx,y,body(28),28,1.55,INK,tw,8)+12}}
    more++;await done()}

  /* works */
  if(o.per===1)for(const w of o.works){page();text(w.group,start,84,body(24),24,1.5,SOFT,W-2*M,1);const mw=W-2*M-180,ts=60,sz=fa?40:ts,tl=HL+(fa?.4:0),meta=[w.meta,w.show].filter(Boolean).join('\n');
      const th=height(w.title,head(ts),sz,tl,W-2*M,2)+height(meta,body(28),28,1.55,W-2*M,4)+height(w.story,body(28),28,1.6,mw,8)+(w.price?66:0)+56,box=H-150-th-150;
      const im=await open(w);const h=pic(im,M,160,W-2*M,box-30);im.close?.();y=160+(box-30+h)/2+54;y=Math.min(y,H-140-th);
      y=text(w.title,start,y,head(ts),sz,tl,INK,W-2*M,2)+8;y=text(meta,start,y,body(28),28,1.55,SOFT,W-2*M,4)+10;y=text(w.story,start,y,body(28),28,1.6,INK,mw,8)+12;text(w.price,start,y,body(34,600),34,1.5,INK,W-2*M,1);await done()}
  else{const cw=(W-2*M-70)/2,ch=(H-2*130-60)/2;for(let i=0;i<o.works.length;i+=4){page();
      for(const[j,w]of o.works.slice(i,i+4).entries()){const left=(j%2===0)!==fa,X=left?M:M+cw+70,Y=130+(j>>1)*(ch+40),a=fa?X+cw:X;const im=await open(w),h=pic(im,X,Y,cw,ch-250);im.close?.();
        let q=Y+(ch-250+h)/2+34;q=text(w.title,a,q,head(38),fa?26:38,HL+(fa?.45:0),INK,cw,1)+4;q=text(w.meta,a,q,body(23),23,1.5,SOFT,cw,2);q=text(w.show,a,q,body(23),23,1.5,SOFT,cw,1);text(w.price,a,q+4,body(25,600),25,1.5,INK,cw,1)}await done()}}

  /* contact, with links that can be tapped */
  if(o.contact.length){page(o.wall);light();y=text(o.contactTitle,start,760,body(28),28,1.6,o.ink,W-2*M);y=text(o.name,start,y+4,head(88),fa?58:88,HL+(fa?.4:0),o.ink,W-2*M,2)+40;const links=[];x.direction='ltr';
    for(const k of o.contact){x.font=body(36);x.fillStyle=o.ink;x.direction='ltr';x.textAlign=fa?'right':'left';const w=Math.min(W-2*M,x.measureText(k.text).width),a=fa?start-w:start;x.fillText(k.text,start,y+40,W-2*M);x.fillRect(a,y+54,w,2);links.push({r:[a,y,a+w,y+66],url:k.url});y+=92}await done(links,false)}
  c.width=c.height=1;return{blob:pdf(sheets,`${o.name} · ${o.word}`),pages};
}
/* the smallest PDF that holds one JPEG per page and its links */
function pdf(sheets,title){
  const parts=[],at=[0];let len=0;const add=v=>{const b=typeof v==='string'?enc.encode(v):v;parts.push(b);len+=b.length},obj=(n,...v)=>{at[n]=len;add(n+' 0 obj\n');v.forEach(add);add('\nendobj\n')},PW=595.28,PH=841.89,k=PW/W,f=v=>v.toFixed(2);
  const hex='FEFF'+[...Array(title.length)].map((_,i)=>title.charCodeAt(i).toString(16).padStart(4,'0')).join('').toUpperCase();
  add('%PDF-1.4\n');add(new Uint8Array([37,226,227,207,211,10]));obj(1,'<</Type/Catalog/Pages 2 0 R/ViewerPreferences<</DisplayDocTitle true>>>>');obj(2,`<</Type/Pages/Count ${sheets.length}/Kids[${sheets.map((_,i)=>4+i*3+' 0 R').join(' ')}]>>`);obj(3,`<</Title<${hex}>/Producer(ArtHall)>>`);
  sheets.forEach((s,i)=>{const n=4+i*3,q=`q ${PW} 0 0 ${PH} 0 0 cm /I Do Q`,an=s.links.map(l=>`<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${f(l.r[0]*k)} ${f(PH-l.r[3]*k)} ${f(l.r[2]*k)} ${f(PH-l.r[1]*k)}]/A<</S/URI/URI(${encodeURI(l.url).replace(/[\\()]/g,'\\$&')})>>>>`).join('');
    obj(n,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${PW} ${PH}]/Resources<</XObject<</I ${n+2} 0 R>>>>/Contents ${n+1} 0 R${an?`/Annots[${an}]`:''}>>`);obj(n+1,`<</Length ${q.length}>>\nstream\n${q}\nendstream`);
    obj(n+2,`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${s.data.length}>>\nstream\n`,s.data,'\nendstream')});
  const x=len;add(`xref\n0 ${at.length}\n0000000000 65535 f \n${at.slice(1).map(v=>String(v).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${at.length}/Root 1 0 R/Info 3 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(parts,{type:'application/pdf'});
}
