// ════════════════════════════════════════════════════════
// PROJECT INFO
// ════════════════════════════════════════════════════════
function buildProjInfo(){
  const el=document.getElementById('proj-info'); el.innerHTML='';
  const rows=[['Project','Untitled'],['BPM',S.bpm],['Channels',CHANNELS.length],['Patterns',S.patterns.length],['Pl. Tracks',S.plTracks.length],['Sample Rate','44100 Hz'],['Bit Depth','32-bit float'],['Engine','Web Audio API']];
  rows.forEach(([k,v])=>{
    const row=document.createElement('div'); row.style.cssText='display:flex;justify-content:space-between';
    row.innerHTML=`<span style="color:var(--muted)">${k}</span><span style="color:var(--text)">${v}</span>`;
    el.appendChild(row);
  });
  el.appendChild(document.createElement('hr')).style.cssText='border-color:var(--border);margin:4px 0';
  const saveBtn=document.createElement('button'); saveBtn.className='btn'; saveBtn.style.cssText='width:100%;margin-bottom:4px';saveBtn.textContent='💾 Save Project';
  saveBtn.addEventListener('click',saveProject); el.appendChild(saveBtn);
  const loadBtn=document.createElement('button'); loadBtn.className='btn'; loadBtn.style.cssText='width:100%';loadBtn.textContent='📂 Load Project';
  loadBtn.addEventListener('click',loadProject); el.appendChild(loadBtn);
}

function saveProject(){
  const data=JSON.stringify({channels:CHANNELS,bpm:S.bpm,patterns:S.patterns,plTracks:S.plTracks,activePat:S.activePat});
  const a=document.createElement('a'); a.href='data:application/json,'+encodeURIComponent(data); a.download='beatforge-pro.json'; a.click();
  notify('Project saved!');
}
function loadProject(){
  const inp=document.createElement('input'); inp.type='file'; inp.accept='.json';
  inp.onchange=e=>{
    const r=new FileReader(); r.onload=ev=>{
      try{
        const d=JSON.parse(ev.target.result);
        if(!Array.isArray(d.channels)||!d.channels.length) throw new Error('No channels');
        const oldN=CHANNELS.length, n=d.channels.length;
        CHANNELS.splice(0,oldN,...d.channels);
        // per-channel mixer and FX slots, with the master slot kept last
        [[S.mixFaders,()=>0.85],[S.mixPans,()=>0],[S.mixMutes,()=>false],[S.mixSolos,()=>false],[S.fxChains,()=>[]]].forEach(([arr,def])=>{
          const master=arr.pop();
          arr.length=Math.min(arr.length,n);
          while(arr.length<n) arr.push(def());
          arr.push(master);
        });
        S.bpm=d.bpm||128; document.getElementById('bpmIn').value=S.bpm;
        S.patterns=d.patterns||S.patterns;
        S.plTracks=d.plTracks||S.plTracks;
        S.activePat=S.patterns[d.activePat]?d.activePat:0;
        S.selCh=0;
        buildRack(); buildSeqGrid(); buildPatList(); buildMixer(); buildFXChain(n); buildPlaylist(); buildProjInfo(); drawPR(); notify('Loaded!');
      }catch(ex){notify('Invalid file');}
    }; r.readAsText(e.target.files[0]);
  }; inp.click();
}

