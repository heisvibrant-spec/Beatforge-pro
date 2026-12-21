// ════════════════════════════════════════════════════════
// PLAYLIST
// ════════════════════════════════════════════════════════
function buildPlaylist(){
  const hdrs=document.getElementById('pl-th-list'); hdrs.innerHTML='';
  S.plTracks.forEach((t,i)=>{
    const h=document.createElement('div'); h.className='pl-th';
    h.innerHTML=`<div class="tclr" style="background:${t.color}"></div><div class="tnm">${t.name}</div>`;
    h.addEventListener('contextmenu',e=>{
      e.preventDefault();
      showCtx(e.clientX,e.clientY,[
        {label:'Rename',action:()=>{const n=prompt('Track name:',t.name);if(n){t.name=n;buildPlaylist();}}},
        {label:'Delete track',action:()=>{if(S.plTracks.length>1){S.plTracks.splice(i,1);buildPlaylist();}}}
      ]);
    });
    hdrs.appendChild(h);
  });
  drawPlaylist();
}

function drawPlaylist(){
  const cvs=document.getElementById('plCvs'); if(!cvs) return;
  const TH=34, BARS=32;
  const W=BARS*S.plZoom; const H=S.plTracks.length*TH||1;
  cvs.width=W; cvs.height=H;
  const ctx=cvs.getContext('2d');
  // Backgrounds
  S.plTracks.forEach((_,i)=>{
    ctx.fillStyle=i%2===0?'#14141e':'#111119';
    ctx.fillRect(0,i*TH,W,TH);
  });
  // Bar lines
  for(let b=0;b<=BARS;b++){
    ctx.strokeStyle=b%4===0?'rgba(255,255,255,.07)':'rgba(255,255,255,.025)';
    ctx.lineWidth=b%4===0?1:0.5;
    ctx.beginPath();ctx.moveTo(b*S.plZoom,0);ctx.lineTo(b*S.plZoom,H);ctx.stroke();
  }
  // Clips
  S.plTracks.forEach((t,i)=>{
    t.clips.forEach(clip=>{
      const x=clip.bar*S.plZoom+1, y=i*TH+2;
      const w=clip.len*S.plZoom-2, h=TH-4;
      ctx.fillStyle=t.color+'2a'; ctx.strokeStyle=t.color; ctx.lineWidth=1.5;
      ctx.beginPath();
      if(ctx.roundRect)ctx.roundRect(x,y,w,h,3);else ctx.rect(x,y,w,h);
      ctx.fill(); ctx.stroke();
      // Mini waveform decoration
      ctx.fillStyle=t.color+'88';
      for(let bx=4;bx<w-4;bx+=3){
        const bh=(Math.sin(bx*0.6+i*1.3)*0.35+0.65)*(h-8)*0.65;
        ctx.fillRect(x+bx,y+4+(h-8-bh)/2,2,bh);
      }
      ctx.fillStyle='rgba(255,255,255,.75)'; ctx.font='bold 9px Barlow';
      ctx.fillText(t.name.slice(0,14),x+5,y+h-4);
    });
  });
  // Ruler
  drawRuler(W,BARS);
}

function drawRuler(W,BARS){
  const rcvs=document.getElementById('rulerCvs'); if(!rcvs) return;
  rcvs.width=W; rcvs.height=20;
  const ctx=rcvs.getContext('2d');
  ctx.fillStyle='#1c1c27'; ctx.fillRect(0,0,W,20);
  for(let b=0;b<BARS;b++){
    const x=b*S.plZoom;
    ctx.fillStyle=b%4===0?'var(--text)':'var(--muted)';
    ctx.font=b%4===0?'bold 9px IBM Plex Mono':'9px IBM Plex Mono';
    if(b%4===0||S.plZoom>60) ctx.fillText(b%4===0?String(b/4+1):'·',x+2,13);
    ctx.strokeStyle=b%4===0?'rgba(255,255,255,.12)':'rgba(255,255,255,.04)';
    ctx.lineWidth=0.5; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,20); ctx.stroke();
  }
}

document.getElementById('plCvs').addEventListener('click',e=>{
  const cvs=document.getElementById('plCvs');
  const scroll=document.getElementById('pl-scroll');
  const rect=cvs.getBoundingClientRect();
  const x=e.clientX-rect.left+scroll.scrollLeft;
  const y=e.clientY-rect.top+scroll.scrollTop-20;
  const TH=34;
  const ti=Math.floor(y/TH);
  const bar=Math.floor(x/S.plZoom);
  const snap=parseFloat(document.getElementById('snapSel').value)||1;
  const sb=Math.floor(bar/snap)*snap;
  if(ti<0||ti>=S.plTracks.length) return;
  const t=S.plTracks[ti];
  if(S.plTool==='draw'){
    if(!t.clips.find(c=>sb>=c.bar&&sb<c.bar+c.len)) t.clips.push({bar:sb,len:Math.max(snap*2,2)});
    drawPlaylist();
  } else if(S.plTool==='erase'){
    const idx=t.clips.findIndex(c=>sb>=c.bar&&sb<c.bar+c.len);
    if(idx>-1){t.clips.splice(idx,1);drawPlaylist();}
  }
});

document.getElementById('plCvs').addEventListener('contextmenu',e=>{
  e.preventDefault();
  const cvs=document.getElementById('plCvs');
  const scroll=document.getElementById('pl-scroll');
  const rect=cvs.getBoundingClientRect();
  const x=e.clientX-rect.left+scroll.scrollLeft;
  const y=e.clientY-rect.top+scroll.scrollTop-20;
  const TH=34; const ti=Math.floor(y/TH); const bar=Math.floor(x/S.plZoom);
  if(ti<0||ti>=S.plTracks.length) return;
  const t=S.plTracks[ti];
  const idx=t.clips.findIndex(c=>bar>=c.bar&&bar<c.bar+c.len);
  if(idx>-1){
    showCtx(e.clientX,e.clientY,[
      {label:'Delete clip',action:()=>{t.clips.splice(idx,1);drawPlaylist();}},
      {label:'Duplicate',action:()=>{const c=t.clips[idx];t.clips.push({bar:c.bar+c.len,len:c.len});drawPlaylist();}},
      {label:'Double length',action:()=>{t.clips[idx].len*=2;drawPlaylist();}},
      {label:'Halve length',action:()=>{t.clips[idx].len=Math.max(1,t.clips[idx].len/2);drawPlaylist();}},
      {sep:true},
      {label:'Mute clip',action:()=>{t.clips[idx].muted=!t.clips[idx].muted;drawPlaylist();}}
    ]);
  }
});

document.getElementById('plZoom').addEventListener('input',e=>{S.plZoom=parseInt(e.target.value);drawPlaylist();});
document.getElementById('btnAddPlTr').addEventListener('click',()=>{S.plTracks.push({chId:-1,name:`Track ${S.plTracks.length+1}`,color:'#'+(Math.random()*0xffffff|0).toString(16).padStart(6,'0'),clips:[]});buildPlaylist();});
['plDraw','plSel','plErase'].forEach(id=>{
  document.getElementById(id).addEventListener('click',e=>{
    document.querySelectorAll('.pltbtn').forEach(b=>b.classList.remove('active'));
    e.currentTarget.classList.add('active');
    S.plTool=id.replace('pl','').toLowerCase();
  });
});

