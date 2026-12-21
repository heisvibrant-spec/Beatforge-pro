// ════════════════════════════════════════════════════════
// CHANNEL RACK
// ════════════════════════════════════════════════════════
function buildRack(){
  const rack=document.getElementById('ch-rack'); rack.innerHTML='';
  CHANNELS.forEach((ch,i)=>{
    const row=document.createElement('div');
    row.className='cr-row'+(i===S.selCh?' sel':'');
    row.innerHTML=`
      <div class="cr-stripe" style="background:${ch.color}"></div>
      <div class="cr-btns">
        <button class="csb ${ch.mute?'m-on':''}" data-a="mute" data-i="${i}">M</button>
        <button class="csb ${ch.solo?'s-on':''}" data-a="solo" data-i="${i}">S</button>
      </div>
      <div class="cr-name" style="color:${ch.color}">${ch.name}</div>
      <div class="cr-vol"><input type="range" class="cv-sl" min="0" max="1" step="0.01" value="${ch.vol}" data-i="${i}"></div>
    `;
    row.addEventListener('click',e=>{
      if(e.target.closest('button')||e.target.tagName==='INPUT') return;
      S.selCh=i; buildRack(); buildSeqGrid();
      openSynthEd(i); buildSynthQ();
      document.getElementById('prInst').value=i;
      drawPR();
    });
    row.addEventListener('contextmenu',e=>{
      e.preventDefault();
      showCtx(e.clientX,e.clientY,[
        {label:'Rename',action:()=>{const n=prompt('Channel name:',ch.name);if(n){ch.name=n;buildRack();buildMixer();}}},
        {label:'Duplicate',action:()=>{const nc={...ch,id:CHANNELS.length,name:ch.name+' 2',patterns:ch.patterns.map(p=>[...p]),notes:ch.notes.map(n=>[...n])};CHANNELS.push(nc);S.mixFaders.push(0.85);S.mixPans.push(0);S.mixMutes.push(false);S.mixSolos.push(false);S.fxChains.push([]);S.plTracks.push({chId:nc.id,name:nc.name,color:nc.color,clips:[]});buildRack();buildMixer();notify('Duplicated: '+nc.name);}},
        {sep:true},
        {label:'Delete',action:()=>{if(CHANNELS.length>1){CHANNELS.splice(i,1);CHANNELS.forEach((c,j)=>c.id=j);S.selCh=0;buildRack();buildMixer();notify('Channel deleted');}}}
      ]);
    });
    rack.appendChild(row);
  });
  rack.querySelectorAll('[data-a]').forEach(btn=>{
    btn.addEventListener('click',e=>{
      e.stopPropagation();
      const i=parseInt(btn.dataset.i),a=btn.dataset.a;
      if(a==='mute'){CHANNELS[i].mute=!CHANNELS[i].mute;btn.classList.toggle('m-on',CHANNELS[i].mute);}
      if(a==='solo'){CHANNELS[i].solo=!CHANNELS[i].solo;btn.classList.toggle('s-on',CHANNELS[i].solo);}
    });
  });
  rack.querySelectorAll('.cv-sl').forEach(sl=>{
    sl.addEventListener('input',e=>{e.stopPropagation();CHANNELS[parseInt(sl.dataset.i)].vol=parseFloat(sl.value);});
  });
  // populate piano roll instrument selector
  const prInst=document.getElementById('prInst');
  prInst.innerHTML='';
  CHANNELS.forEach((ch,i)=>{const o=document.createElement('option');o.value=i;o.textContent=ch.name;prInst.appendChild(o);});
  prInst.value=S.selCh;
}

document.getElementById('crAdd').addEventListener('click',()=>{
  const id=CHANNELS.length;
  CHANNELS.push({id,name:`Ch ${id+1}`,color:'#'+(Math.random()*0xffffff|0).toString(16).padStart(6,'0'),type:'drum',vol:0.75,pan:0,mute:false,solo:false,waveform:'sine',attack:0.01,decay:0.1,sustain:0.7,release:0.2,filterCutoff:8000,lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0],patterns:Array.from({length:NUM_PATS},()=>Array(S.steps).fill(false)),notes:Array.from({length:NUM_PATS},()=>[])});
  S.mixFaders.push(0.85);S.mixPans.push(0);S.mixMutes.push(false);S.mixSolos.push(false);S.fxChains.push([]);
  S.plTracks.push({chId:id,name:CHANNELS[id].name,color:CHANNELS[id].color,clips:[]});
  buildRack();buildMixer();notify('Channel added');
});

