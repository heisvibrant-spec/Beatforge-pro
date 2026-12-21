// ════════════════════════════════════════════════════════
// STEP SEQUENCER
// ════════════════════════════════════════════════════════
function buildSeqGrid(){
  const grid=document.getElementById('seq-grid'); grid.innerHTML='';
  const n=S.steps;
  CHANNELS.forEach((ch,ci)=>{
    const row=document.createElement('div'); row.className='sq-row';
    const lbl=document.createElement('div'); lbl.className='sq-lbl'; lbl.textContent=ch.name; lbl.style.color=ch.color;
    const sw=document.createElement('div'); sw.className='sq-wrap';
    const pat=ch.patterns[S.activePat];
    for(let s=0;s<n;s++){
      const sq=document.createElement('div');
      sq.className='sq-s '+(pat[s]?'on':'off')+(s%4===0?' b4':'');
      sq.dataset.step=s; sq.dataset.ch=ci;
      if(pat[s]) sq.style.background=ch.color;
      sq.addEventListener('click',()=>{
        pat[s]=!pat[s];
        sq.className='sq-s '+(pat[s]?'on':'off')+(s%4===0?' b4':'');
        sq.style.background=pat[s]?ch.color:'';
        if(pat[s]) playDrum(ch.name,ch.vol*0.7);
      });
      sq.addEventListener('contextmenu',e=>{
        e.preventDefault();
        showCtx(e.clientX,e.clientY,[
          {label:'Accent (hard)',action:()=>notify('Accent set')},
          {label:'Ghost (soft)',action:()=>notify('Ghost note set')},
          {sep:true},
          {label:'Clear this row',action:()=>{pat.fill(false);buildSeqGrid();}},
          {label:'Fill every beat',action:()=>{for(let i=0;i<n;i+=4)pat[i]=true;buildSeqGrid();}},
          {label:'Fill every 8th',action:()=>{for(let i=0;i<n;i+=2)pat[i]=true;buildSeqGrid();}},
        ]);
      });
      sw.appendChild(sq);
    }
    const vw=document.createElement('div'); vw.className='sq-vol';
    const vs=document.createElement('input'); vs.type='range'; vs.min=0; vs.max=1; vs.step=0.05; vs.value=ch.vol;
    vs.addEventListener('input',()=>ch.vol=parseFloat(vs.value));
    vw.appendChild(vs);
    row.appendChild(lbl); row.appendChild(sw); row.appendChild(vw);
    grid.appendChild(row);
  });
}

document.getElementById('seqSteps').addEventListener('change',e=>{
  S.steps=parseInt(e.target.value);
  CHANNELS.forEach(ch=>ch.patterns.forEach(p=>{while(p.length<S.steps)p.push(false);}));
  buildSeqGrid();
});
document.getElementById('btnSqClr').addEventListener('click',()=>{CHANNELS.forEach(ch=>ch.patterns[S.activePat].fill(false));buildSeqGrid();notify('Pattern cleared');});
document.getElementById('btnSqRnd').addEventListener('click',()=>{
  CHANNELS.forEach(ch=>{ch.patterns[S.activePat]=ch.patterns[S.activePat].map((_,i)=>i%4===0?Math.random()<0.7:Math.random()<0.18);});
  buildSeqGrid(); notify('Random pattern!');
});
document.getElementById('btnSqCpy').addEventListener('click',()=>{S.copiedPat=CHANNELS.map(ch=>[...ch.patterns[S.activePat]]);notify('Pattern copied');});
document.getElementById('btnSqPst').addEventListener('click',()=>{
  if(!S.copiedPat){notify('Nothing copied');return;}
  S.copiedPat.forEach((p,i)=>{if(CHANNELS[i])CHANNELS[i].patterns[S.activePat]=[...p];});
  buildSeqGrid(); notify('Pattern pasted');
});


