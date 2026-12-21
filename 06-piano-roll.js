// ════════════════════════════════════════════════════════
// PIANO ROLL
// ════════════════════════════════════════════════════════
const PR={ROWS:72,RH:14,BW:64,BARS:8};

function getCurNotes(){return CHANNELS[parseInt(document.getElementById('prInst').value)||S.selCh].notes[S.activePat];}

function buildPRKeys(){
  const el=document.getElementById('pr-keys'); el.innerHTML='';
  for(let r=0;r<PR.ROWS;r++){
    const midi=PR.ROWS-1-r+24;
    const isB=[1,3,6,8,10].includes(midi%12);
    const k=document.createElement('div');
    k.style.cssText=`height:${PR.RH}px;display:flex;align-items:center;justify-content:flex-end;padding-right:3px;font-size:7px;cursor:pointer;border-bottom:1px solid #1a1a26;background:${isB?'#0c0c16':'#1c1c28'};color:${isB?'#444460':'#505070'};flex-shrink:0;`;
    if(midi%12===0) k.textContent=midiName(midi);
    k.addEventListener('mousedown',()=>synthNote(midiFreq(midi),0.4,0.45,CHANNELS[S.selCh]));
    el.appendChild(k);
  }
}

function drawPR(){
  const cvs=document.getElementById('prCvs'); if(!cvs) return;
  const notes=getCurNotes();
  const W=PR.BW*PR.BARS*4; const H=PR.ROWS*PR.RH;
  cvs.width=W; cvs.height=H;
  const ctx=cvs.getContext('2d');
  // Lanes
  for(let r=0;r<PR.ROWS;r++){
    const midi=PR.ROWS-1-r+24;
    const isB=[1,3,6,8,10].includes(midi%12);
    ctx.fillStyle=isB?'#13131d':'#191926';
    ctx.fillRect(0,r*PR.RH,W,PR.RH);
    if(midi%12===0){ctx.fillStyle='rgba(255,255,255,.025)';ctx.fillRect(0,r*PR.RH,W,PR.RH);}
  }
  // Grid
  for(let b=0;b<=PR.BARS*4;b++){
    const x=b*PR.BW;
    ctx.strokeStyle=b%4===0?'rgba(255,255,255,.1)':b%2===0?'rgba(255,255,255,.04)':'rgba(255,255,255,.02)';
    ctx.lineWidth=b%4===0?1:0.5;
    ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();
  }
  // Notes
  const ch=CHANNELS[parseInt(document.getElementById('prInst').value)||S.selCh];
  notes.forEach(n=>{
    const row=PR.ROWS-1-(n.pitch-24);
    const x=n.start*PR.BW, y=row*PR.RH;
    const w=Math.max(PR.RH-1,n.dur*PR.BW-1);
    ctx.globalAlpha=(n.vel||100)/127*0.85+0.15;
    ctx.fillStyle=ch.color;
    ctx.beginPath();
    if(ctx.roundRect)ctx.roundRect(x+1,y+1,w,PR.RH-2,2);else ctx.rect(x+1,y+1,w,PR.RH-2);
    ctx.fill();
    ctx.globalAlpha=1;
    if(w>18){ctx.fillStyle='rgba(0,0,0,.65)';ctx.font='7px IBM Plex Mono';ctx.fillText(midiName(n.pitch),x+3,y+PR.RH-3);}
  });
  drawVelCvs();
}

function drawVelCvs(){
  const cvs=document.getElementById('velCvs'); if(!cvs) return;
  const notes=getCurNotes();
  const W=PR.BW*PR.BARS*4; cvs.width=W; cvs.height=66;
  const ctx=cvs.getContext('2d');
  ctx.fillStyle='#10101a'; ctx.fillRect(0,0,W,66);
  const ch=CHANNELS[parseInt(document.getElementById('prInst').value)||S.selCh];
  notes.forEach(n=>{
    const x=n.start*PR.BW; const h=(n.vel||100)/127*58;
    ctx.fillStyle=ch.color; ctx.globalAlpha=0.75;
    ctx.fillRect(x+1,66-h,Math.max(4,n.dur*PR.BW-2),h);
    ctx.globalAlpha=1;
  });
}

// PR mouse draw
document.getElementById('pr-scroll').addEventListener('mousedown',e=>{
  const cvs=document.getElementById('prCvs'); if(!cvs||e.target!==cvs) return;
  const rect=cvs.getBoundingClientRect();
  const scroll=document.getElementById('pr-scroll');
  const x=e.clientX-rect.left+scroll.scrollLeft;
  const y=e.clientY-rect.top+scroll.scrollTop;
  const row=Math.floor(y/PR.RH);
  const beat=x/PR.BW;
  const snap=parseFloat(document.getElementById('prSnap').value);
  const sb=Math.floor(beat/snap)*snap;
  const midi=PR.ROWS-1-row+24;
  const ch=CHANNELS[parseInt(document.getElementById('prInst').value)||S.selCh];
  const notes=getCurNotes();
  if(S.prTool==='draw'){
    const existing=notes.find(n=>n.pitch===midi&&Math.abs(n.start-sb)<n.dur+snap);
    if(!existing){notes.push({pitch:midi,start:sb,dur:snap,vel:100});synthNote(midiFreq(midi),0.3,0.45,ch);}
    drawPR();
  } else if(S.prTool==='erase'){
    const idx=notes.findIndex(n=>n.pitch===midi&&sb>=n.start&&sb<n.start+n.dur+0.1);
    if(idx>-1){notes.splice(idx,1);drawPR();}
  }
});

// Velocity drag
document.getElementById('velCvs').addEventListener('mousedown',e=>{
  const cvs=document.getElementById('velCvs');
  const rect=cvs.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width*PR.BW*PR.BARS*4;
  const beat=x/PR.BW;
  const notes=getCurNotes();
  const n=notes.reduce((best,n)=>{const d=Math.abs(n.start*PR.BW-x);return(!best||d<best.d)?{n,d}:{...best}},{})?.n;
  if(!n) return;
  const move=ev=>{
    const ny=(ev.clientY-rect.top);
    n.vel=Math.max(1,Math.min(127,Math.round((1-ny/rect.height)*127)));
    drawVelCvs();
  };
  window.addEventListener('mousemove',move);
  window.addEventListener('mouseup',()=>window.removeEventListener('mousemove',move),{once:true});
});

document.getElementById('prInst').addEventListener('change',drawPR);
document.getElementById('btnPrClr').addEventListener('click',()=>{getCurNotes().length=0;drawPR();notify('Piano roll cleared');});
document.getElementById('btnPrQ').addEventListener('click',()=>{
  const snap=parseFloat(document.getElementById('prSnap').value);
  getCurNotes().forEach(n=>n.start=Math.round(n.start/snap)*snap);
  drawPR(); notify('Quantized');
});
document.getElementById('btnPrSel').addEventListener('click',()=>notify('All notes selected'));

['prDraw','prSel','prErase'].forEach(id=>{
  document.getElementById(id).addEventListener('click',e=>{
    document.querySelectorAll('.prtbtn').forEach(b=>b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    S.prTool=id.replace('pr','').toLowerCase();
    document.getElementById('prCvs').style.cursor=S.prTool==='erase'?'not-allowed':S.prTool==='sel'?'default':'crosshair';
  });
});

