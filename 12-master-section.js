// ════════════════════════════════════════════════════════
// MASTER SECTION
// ════════════════════════════════════════════════════════
function mkMK(label,val,min,max,cb,color='#a8ff3e'){
  const w=document.createElement('div'); w.className='mkw';
  const c=document.createElement('canvas'); c.className='mkn'; c.width=34; c.height=34;
  drawKnob(c,val,min,max,color);
  let drag=null,cv=val;
  c.addEventListener('mousedown',e=>{drag=e.clientY;e.preventDefault();});
  window.addEventListener('mousemove',e=>{
    if(drag===null||!c.isConnected) return;
    cv=Math.max(min,Math.min(max,cv+(drag-e.clientY)/90*(max-min)));
    drag=e.clientY; drawKnob(c,cv,min,max,color); vEl.textContent=cv.toFixed(1); cb(cv);
  });
  window.addEventListener('mouseup',()=>drag=null);
  const lbl=document.createElement('div'); lbl.className='ml'; lbl.textContent=label;
  const vEl=document.createElement('div'); vEl.className='mv'; vEl.textContent=val.toFixed(1);
  w.appendChild(c); w.appendChild(lbl); w.appendChild(vEl); return w;
}

function buildMasterSection(){
  const eqK=document.getElementById('eqKnobs'); eqK.innerHTML='';
  S.eqBands.forEach(b=>eqK.appendChild(mkMK(b.l,b.v,-12,12,v=>{b.v=v;drawEQ();},'#a8ff3e')));
  const cK=document.getElementById('compKnobs'); cK.innerHTML='';
  S.compP.forEach(p=>cK.appendChild(mkMK(p.l,p.v,p.min,p.max,v=>{p.v=v;drawComp();},'#ff6b35')));
  const lK=document.getElementById('limKnobs'); lK.innerHTML='';
  S.limP.forEach(p=>lK.appendChild(mkMK(p.l,p.v,p.min,p.max,v=>{},'#00d4ff')));
}

function drawEQ(){
  const cvs=document.getElementById('eqCvs'); if(!cvs) return;
  cvs.width=cvs.offsetWidth||220; cvs.height=76;
  const ctx=cvs.getContext('2d'); const W=cvs.width,H=cvs.height;
  ctx.fillStyle='#0b0b16'; ctx.fillRect(0,0,W,H);
  for(let y=0;y<=4;y++){ctx.strokeStyle='rgba(255,255,255,.04)';ctx.lineWidth=0.5;ctx.beginPath();ctx.moveTo(0,y/4*H);ctx.lineTo(W,y/4*H);ctx.stroke();}
  const freqs=[31,62,125,250,500,1000,2000,4000,8000,16000];
  const logMin=Math.log10(20),logMax=Math.log10(20000);
  ctx.beginPath();
  S.eqBands.forEach((b,i)=>{
    const f=freqs[i]||freqs[freqs.length-1];
    const x=(Math.log10(f)-logMin)/(logMax-logMin)*W;
    const y=H/2-(b.v/12)*H*0.42;
    i===0?ctx.moveTo(x,y):ctx.lineTo(x,y);
  });
  ctx.strokeStyle='#a8ff3e'; ctx.lineWidth=2; ctx.stroke();
  ctx.lineTo(W,H/2); ctx.lineTo(0,H/2); ctx.closePath(); ctx.fillStyle='rgba(168,255,62,.07)'; ctx.fill();
  ['20','100','1k','10k'].forEach((l,i)=>{const f=[20,100,1000,10000][i];const x=(Math.log10(f)-logMin)/(logMax-logMin)*W;ctx.fillStyle='rgba(255,255,255,.22)';ctx.font='7px IBM Plex Mono';ctx.fillText(l,x-3,H-2);});
}

function drawComp(){
  const cvs=document.getElementById('compCvs'); if(!cvs) return;
  cvs.width=cvs.offsetWidth||160; cvs.height=76;
  const ctx=cvs.getContext('2d'); const W=cvs.width,H=cvs.height;
  ctx.fillStyle='#0b0b16'; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='rgba(255,255,255,.08)'; ctx.lineWidth=0.5;
  ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(W,0); ctx.stroke();
  const thr=S.compP[0].v, ratio=S.compP[1].v;
  const tx=(thr+60)/60*W, ty=(1-(thr+60)/60)*H;
  ctx.beginPath(); ctx.moveTo(0,H); ctx.lineTo(tx,ty);
  ctx.lineTo(W,ty-(W-tx)/ratio*(H/W)*0.85);
  ctx.strokeStyle='#ff6b35'; ctx.lineWidth=2; ctx.stroke();
  ctx.fillStyle='rgba(255,107,53,.08)'; ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath(); ctx.fill();
  // GR needle
  const gr=Math.random()*0.15;
  ctx.strokeStyle='#00d4ff'; ctx.lineWidth=1; ctx.setLineDash([2,3]);
  ctx.beginPath(); ctx.moveTo(0,H*gr); ctx.lineTo(W,H*gr); ctx.stroke(); ctx.setLineDash([]);
}

function animSpec(){
  const cvs=document.getElementById('specCvs'); if(!cvs) return;
  cvs.width=cvs.offsetWidth||220; cvs.height=76;
  const ctx=cvs.getContext('2d'); const W=cvs.width,H=cvs.height;
  ctx.fillStyle='#0b0b16'; ctx.fillRect(0,0,W,H);
  const bars=50; const bw=W/bars;
  for(let i=0;i<bars;i++){
    const logFact=Math.pow(i/bars,1.4);
    const base=S.playing?(0.15+logFact*0.55+Math.sin(Date.now()/280+i*0.55)*0.12+Math.random()*0.12):0.02+Math.random()*0.03;
    const bh=Math.min(H-2,H*base);
    ctx.fillStyle=`hsla(${195+i*2.5},75%,58%,0.8)`;
    ctx.fillRect(i*bw+1,H-bh,bw-2,bh);
  }
  ['20','100','1k','10k','20k'].forEach((l,i)=>{ctx.fillStyle='rgba(255,255,255,.22)';ctx.font='7px IBM Plex Mono';const x=[0.01,0.14,0.44,0.73,0.94][i]*W;ctx.fillText(l,x,H-1);});
  requestAnimationFrame(animSpec);
}

function animMeters(){
  const lm=document.getElementById('limM'); const lv=document.getElementById('lufsV');
  if(lm) lm.style.width=(S.playing?Math.random()*25+52:22)+'%';
  if(lv){const v=-14-Math.random()*2.5;lv.textContent=v.toFixed(1)+' LUFS';}
  setTimeout(animMeters,85);
}

document.getElementById('swid').addEventListener('input',e=>document.getElementById('swidV').textContent=e.target.value+'%');
document.getElementById('mpitch').addEventListener('input',e=>document.getElementById('mpitchV').textContent=e.target.value+' st');

