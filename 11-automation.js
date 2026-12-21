// ════════════════════════════════════════════════════════
// AUTOMATION
// ════════════════════════════════════════════════════════
function buildAutoList(){
  const list=document.getElementById('auto-list'); list.innerHTML='';
  const params=['Master Vol','Master Pitch','Filter Cutoff','BPM','Reverb Mix','Delay Time','EQ Low','EQ High','Pan','Chorus Depth','Distortion'];
  params.forEach((p,i)=>{
    const el=document.createElement('div'); el.className='auto-item'+(i===0?' sel':''); el.textContent=p;
    el.addEventListener('click',()=>{document.querySelectorAll('.auto-item').forEach(x=>x.classList.remove('sel'));el.classList.add('sel');drawAutoCanvas();});
    list.appendChild(el);
  });
}

function drawAutoCanvas(){
  const cvs=document.getElementById('autoCvs'); if(!cvs) return;
  const W=cvs.parentElement.offsetWidth-140||400; const H=cvs.parentElement.offsetHeight||200;
  cvs.width=W; cvs.height=H;
  const ctx=cvs.getContext('2d');
  ctx.fillStyle='#0e0e18'; ctx.fillRect(0,0,W,H);
  // Grid
  for(let i=0;i<=8;i++){ctx.strokeStyle='rgba(255,255,255,.035)';ctx.lineWidth=0.5;ctx.beginPath();ctx.moveTo(i/8*W,0);ctx.lineTo(i/8*W,H);ctx.stroke();}
  for(let i=0;i<=4;i++){ctx.beginPath();ctx.moveTo(0,i/4*H);ctx.lineTo(W,i/4*H);ctx.stroke();}
  // Curve with smooth bezier
  if(S.autoPoints.length>=2){
    ctx.beginPath();
    S.autoPoints.forEach((pt,i)=>{
      const px=pt.x*W, py=pt.y*H;
      if(i===0){ctx.moveTo(px,py);}
      else{
        const prev=S.autoPoints[i-1];
        const cp1x=prev.x*W+(px-prev.x*W)*0.5; const cp1y=prev.y*H;
        const cp2x=prev.x*W+(px-prev.x*W)*0.5; const cp2y=py;
        ctx.bezierCurveTo(cp1x,cp1y,cp2x,cp2y,px,py);
      }
    });
    ctx.strokeStyle='#ff6b35'; ctx.lineWidth=2; ctx.stroke();
    ctx.lineTo(W,H); ctx.lineTo(0,H); ctx.closePath();
    ctx.fillStyle='rgba(255,107,53,.08)'; ctx.fill();
  }
  // Points
  S.autoPoints.forEach(pt=>{
    ctx.beginPath(); ctx.arc(pt.x*W,pt.y*H,5,0,Math.PI*2);
    ctx.fillStyle='#ff6b35'; ctx.fill();
    ctx.strokeStyle='rgba(255,255,255,.8)'; ctx.lineWidth=1.5; ctx.stroke();
  });
  // Labels
  ctx.fillStyle='rgba(255,255,255,.2)'; ctx.font='9px IBM Plex Mono';
  for(let b=0;b<=8;b++) ctx.fillText(String(b+1),b/8*W+2,H-3);
}

document.getElementById('autoCvs').addEventListener('click',e=>{
  const cvs=document.getElementById('autoCvs');
  const rect=cvs.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width; const y=(e.clientY-rect.top)/rect.height;
  if(S.autoPoints.find(p=>Math.hypot(p.x-x,p.y-y)<0.04)) return;
  S.autoPoints.push({x,y}); S.autoPoints.sort((a,b)=>a.x-b.x); drawAutoCanvas();
});
document.getElementById('autoCvs').addEventListener('contextmenu',e=>{
  e.preventDefault();
  const cvs=document.getElementById('autoCvs'); const rect=cvs.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width; const y=(e.clientY-rect.top)/rect.height;
  const idx=S.autoPoints.findIndex(p=>Math.hypot(p.x-x,p.y-y)<0.05);
  if(idx>-1&&S.autoPoints.length>2){S.autoPoints.splice(idx,1);drawAutoCanvas();}
});
document.getElementById('btnAutoClr').addEventListener('click',()=>{S.autoPoints=[{x:0,y:0.5},{x:1,y:0.5}];drawAutoCanvas();});
document.getElementById('btnAutoSmth').addEventListener('click',()=>{
  for(let i=1;i<S.autoPoints.length-1;i++) S.autoPoints[i].y=(S.autoPoints[i-1].y+S.autoPoints[i].y+S.autoPoints[i+1].y)/3;
  drawAutoCanvas(); notify('Smoothed');
});
document.getElementById('btnAutoLin').addEventListener('click',()=>{
  const n=S.autoPoints.length;
  S.autoPoints.forEach((p,i)=>p.y=i/(n-1)); drawAutoCanvas(); notify('Linearized');
});

