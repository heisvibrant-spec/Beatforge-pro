// ════════════════════════════════════════════════════════
// SYNTH EDITOR
// ════════════════════════════════════════════════════════
function openSynthEd(ci){
  const ch=CHANNELS[ci];
  document.getElementById('sedTitle').textContent=`Synthesizer — ${ch.name}`;
  document.getElementById('synth-ed').classList.add('open');
  buildOSCPanel(ch); buildENVPanel(ch); buildLFOPanel(ch); buildARPPanel(ch); buildFX2Panel(ch);
}
document.getElementById('sedClose').addEventListener('click',()=>document.getElementById('synth-ed').classList.remove('open'));
document.querySelectorAll('.stab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    document.querySelectorAll('.stab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('.sp').forEach(t=>t.classList.remove('active'));
    tab.classList.add('active');
    document.getElementById('st-'+tab.dataset.st).classList.add('active');
  });
});

function mkSK(label,val,min,max,cb,color='#ffcc00'){
  const w=document.createElement('div'); w.className='skw';
  const c=document.createElement('canvas'); c.width=32; c.height=32;
  drawKnob(c,val,min,max,color);
  let drag=null, cv=val;
  c.addEventListener('mousedown',e=>{drag=e.clientY;e.preventDefault();});
  window.addEventListener('mousemove',e=>{
    if(drag===null||!c.isConnected) return;
    cv=Math.max(min,Math.min(max,cv+(drag-e.clientY)/90*(max-min)));
    drag=e.clientY; drawKnob(c,cv,min,max,color); vEl.textContent=cv.toFixed(2); cb(cv);
  });
  window.addEventListener('mouseup',()=>drag=null);
  c.addEventListener('dblclick',()=>{const n=parseFloat(prompt(`${label} (${min}–${max}):`,cv));if(!isNaN(n)){cv=Math.max(min,Math.min(max,n));drawKnob(c,cv,min,max,color);vEl.textContent=cv.toFixed(2);cb(cv);}});
  const lbl=document.createElement('div'); lbl.className='skl'; lbl.textContent=label;
  const vEl=document.createElement('div'); vEl.className='skv'; vEl.textContent=val.toFixed(2);
  w.appendChild(c); w.appendChild(lbl); w.appendChild(vEl); return w;
}

function buildOSCPanel(ch){
  const p=document.getElementById('st-osc'); p.innerHTML='';
  ['OSC 1','OSC 2','NOISE'].forEach((title,oi)=>{
    const b=document.createElement('div'); b.className='sosc';
    b.innerHTML=`<h4>${title}</h4>`;
    const wr=document.createElement('div'); wr.className='owrow';
    const waves=oi===2?['WHITE','PINK','BROWN']:['SINE','SQR','SAW','TRI'];
    waves.forEach(w=>{
      const btn=document.createElement('button'); btn.className='owbtn';
      const isActive=(oi===0&&ch.waveform===w.toLowerCase().replace('sqr','square').replace('saw','sawtooth').replace('tri','triangle'))||
                     (oi===1&&w==='SAW')||(oi===2&&w==='WHITE');
      if(isActive) btn.classList.add('active');
      btn.textContent=w;
      btn.addEventListener('click',()=>{
        wr.querySelectorAll('.owbtn').forEach(x=>x.classList.remove('active'));
        btn.classList.add('active');
        if(oi===0){const map={SINE:'sine',SQR:'square',SAW:'sawtooth',TRI:'triangle'};ch.waveform=map[w]||'sine';}
      });
      wr.appendChild(btn);
    });
    b.appendChild(wr);
    const kg=document.createElement('div'); kg.className='skg';
    if(oi===0){
      kg.appendChild(mkSK('TUNE',0,-12,12,()=>{},'#ffcc00'));
      kg.appendChild(mkSK('FINE',0,-100,100,()=>{},'#ffcc00'));
      kg.appendChild(mkSK('VOL',ch.vol,0,1,v=>{ch.vol=v;},'#ffcc00'));
      kg.appendChild(mkSK('CUT',ch.filterCutoff,20,20000,v=>{ch.filterCutoff=v;},'#ff6b35'));
      kg.appendChild(mkSK('RES',0.3,0,1,()=>{},'#ff6b35'));
      kg.appendChild(mkSK('DRIVE',0,0,1,()=>{},'#ff3e8a'));
    } else if(oi===1){
      kg.appendChild(mkSK('TUNE',-12,-24,24,()=>{},'#a8ff3e'));
      kg.appendChild(mkSK('FINE',0,-100,100,()=>{},'#a8ff3e'));
      kg.appendChild(mkSK('VOL',0,0,1,()=>{},'#a8ff3e'));
      kg.appendChild(mkSK('MIX',0.5,0,1,()=>{},'#00d4ff'));
    } else {
      kg.appendChild(mkSK('VOL',0,0,1,()=>{},'#ff3e8a'));
      kg.appendChild(mkSK('COLOR',0.5,0,1,()=>{},'#ff3e8a'));
    }
    b.appendChild(kg); p.appendChild(b);
  });
}

function mkEnvBlock(title,a,d,s,r,color,onA,onD,onS,onR){
  const b=document.createElement('div'); b.className='senv';
  b.innerHTML=`<h4>${title}</h4>`;
  const cvs=document.createElement('canvas'); cvs.className='envc'; cvs.width=160; cvs.height=55;
  const vals={a,d,s,r};
  const redraw=()=>{
    const ctx=cvs.getContext('2d'); ctx.clearRect(0,0,160,55);
    ctx.fillStyle='#0b0b14'; ctx.fillRect(0,0,160,55);
    const aw=vals.a*30,dw=vals.d*30,rw=vals.r*30;
    ctx.beginPath();ctx.moveTo(2,53);ctx.lineTo(2+aw,3);ctx.lineTo(2+aw+dw,3+(1-vals.s)*46);ctx.lineTo(2+aw+dw+32,3+(1-vals.s)*46);ctx.lineTo(2+aw+dw+32+rw,53);
    ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle=color+'18';ctx.lineTo(2,53);ctx.closePath();ctx.fill();
  };
  redraw();
  const kg=document.createElement('div'); kg.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-top:5px';
  [{l:'ATK',k:'a',min:0.001,max:4,cb:onA},{l:'DEC',k:'d',min:0.001,max:2,cb:onD},{l:'SUS',k:'s',min:0,max:1,cb:onS},{l:'REL',k:'r',min:0.001,max:4,cb:onR}].forEach(ep=>{
    const kw=mkSK(ep.l,vals[ep.k],ep.min,ep.max,v=>{vals[ep.k]=v;ep.cb&&ep.cb(v);redraw();},color);
    kg.appendChild(kw);
  });
  b.appendChild(cvs); b.appendChild(kg); return b;
}

function buildENVPanel(ch){
  const p=document.getElementById('st-env'); p.innerHTML='';
  p.appendChild(mkEnvBlock('AMP',ch.attack,ch.decay,ch.sustain,ch.release,'#ffcc00',v=>ch.attack=v,v=>ch.decay=v,v=>ch.sustain=v,v=>ch.release=v));
  p.appendChild(mkEnvBlock('FILTER',0.01,0.3,0.5,0.4,'#ff6b35',null,null,null,null));
  p.appendChild(mkEnvBlock('PITCH',0.001,0.1,0,0.1,'#00d4ff',null,null,null,null));
}

function buildLFOPanel(ch){
  const p=document.getElementById('st-lfo'); p.innerHTML='';
  ['LFO 1','LFO 2'].forEach((title,li)=>{
    const b=document.createElement('div'); b.className='slfo';
    b.innerHTML=`<h4>${title}</h4>`;
    const wr=document.createElement('div'); wr.className='owrow'; wr.style.marginBottom='6px';
    ['SIN','SQR','SAW','TRI','RND'].forEach(w=>{const btn=document.createElement('button');btn.className='owbtn'+(w==='SIN'?' active':'');btn.textContent=w;btn.addEventListener('click',()=>{wr.querySelectorAll('.owbtn').forEach(x=>x.classList.remove('active'));btn.classList.add('active');});wr.appendChild(btn);});
    b.appendChild(wr);
    const kg=document.createElement('div'); kg.className='skg';
    kg.appendChild(mkSK('RATE',li===0?ch.lfoRate:2,0.01,20,v=>{if(li===0)ch.lfoRate=v;},'#a8ff3e'));
    kg.appendChild(mkSK('DEPTH',li===0?ch.lfoDepth:0,0,1,v=>{if(li===0)ch.lfoDepth=v;},'#a8ff3e'));
    kg.appendChild(mkSK('DELAY',0,0,4,()=>{},'#a8ff3e'));
    kg.appendChild(mkSK('PHASE',0,0,1,()=>{},'#00d4ff'));
    b.appendChild(kg);
    const dests=['PITCH','FILTER','AMP','PAN'];
    const dr=document.createElement('div'); dr.style.cssText='display:flex;gap:2px;flex-wrap:wrap;margin-top:5px';
    dests.forEach(d=>{const btn=document.createElement('button');btn.className='owbtn';btn.style.fontSize='8px';btn.textContent=d;btn.addEventListener('click',()=>{btn.classList.toggle('active');notify(`LFO ${li+1} → ${d}`);});dr.appendChild(btn);});
    b.appendChild(dr); p.appendChild(b);
  });
}

function buildARPPanel(ch){
  const p=document.getElementById('st-arp'); p.innerHTML='';
  const b=document.createElement('div'); b.className='sarp';
  b.innerHTML=`<h4>ARPEGGIATOR</h4>`;
  const onBtn=document.createElement('button'); onBtn.className='owbtn'+(ch.arpOn?' active':'');
  onBtn.textContent=ch.arpOn?'ON':'OFF';
  onBtn.addEventListener('click',()=>{ch.arpOn=!ch.arpOn;onBtn.textContent=ch.arpOn?'ON':'OFF';onBtn.classList.toggle('active',ch.arpOn);});
  b.appendChild(onBtn);
  const kg=document.createElement('div'); kg.className='skg'; kg.style.marginTop='6px';
  kg.appendChild(mkSK('RATE',4,1,16,()=>{},'#ff6b35'));
  kg.appendChild(mkSK('GATE',0.5,0.1,1,()=>{},'#ff6b35'));
  kg.appendChild(mkSK('OCT',1,1,4,()=>{},'#ffcc00'));
  kg.appendChild(mkSK('STEPS',8,2,32,()=>{},'#a8ff3e'));
  b.appendChild(kg);
  const modes=['UP','DOWN','UP-DN','RND','CHORD'];
  const mr=document.createElement('div'); mr.style.cssText='display:flex;gap:2px;flex-wrap:wrap;margin-top:6px';
  modes.forEach(m=>{const btn=document.createElement('button');btn.className='owbtn'+(m==='UP'?' active':'');btn.style.fontSize='8px';btn.textContent=m;btn.addEventListener('click',()=>{mr.querySelectorAll('.owbtn').forEach(x=>x.classList.remove('active'));btn.classList.add('active');});mr.appendChild(btn);});
  b.appendChild(mr);
  const pat=document.createElement('div'); pat.className='arp-pat';
  for(let i=0;i<16;i++){const s=document.createElement('div');s.className='arp-s';s.style.background=ch.arpPat[i%ch.arpPat.length]?'#ff6b35':'#252535';s.addEventListener('click',()=>{const idx=i%ch.arpPat.length;ch.arpPat[idx]=!ch.arpPat[idx];s.style.background=ch.arpPat[idx]?'#ff6b35':'#252535';});pat.appendChild(s);}
  b.appendChild(pat);

  const cb=document.createElement('div'); cb.className='sarp';
  cb.innerHTML='<h4>CHORD</h4>';
  const cr=document.createElement('div'); cr.style.cssText='display:flex;gap:2px;flex-wrap:wrap;margin-top:4px';
  ['MAJ','MIN','7','MAJ7','DIM','AUG','SUS2','SUS4','9','m9'].forEach(c=>{const btn=document.createElement('button');btn.className='owbtn';btn.style.fontSize='8px';btn.textContent=c;btn.addEventListener('click',()=>notify(`Chord: ${c}`));cr.appendChild(btn);});
  cb.appendChild(cr);
  p.appendChild(b); p.appendChild(cb);
}

function buildFX2Panel(ch){
  const p=document.getElementById('st-fx2'); p.innerHTML='';
  [['DISTORTION','#ff3e8a',['DRIVE','CLIP','TONE','MIX']],['REVERB','#a8ff3e',['ROOM','DAMP','WIDE','MIX']],['DELAY','#00d4ff',['TIME','FBK','CUT','MIX']],['CHORUS','#ffcc00',['RATE','DEPTH','DLY','MIX']]].forEach(([title,color,params])=>{
    const b=document.createElement('div'); b.className='sosc';
    b.innerHTML=`<h4>${title}</h4>`;
    const kg=document.createElement('div'); kg.className='skg';
    const defaults=[0.2,0.7,0.5,0.4];
    params.forEach((lbl,i)=>kg.appendChild(mkSK(lbl,defaults[i]||0.5,0,1,()=>{},color)));
    b.appendChild(kg); p.appendChild(b);
  });
}

// Synth Quick Panel (right sidebar)
function buildSynthQ(){
  const ch=CHANNELS[S.selCh];
  document.getElementById('sqTitle').textContent=`Synth — ${ch.name}`;
  const p=document.getElementById('synth-q'); p.innerHTML='';
  // Waveform
  const wb=document.createElement('div'); wb.className='sq-block';
  wb.innerHTML='<h4>Waveform</h4>';
  const wr=document.createElement('div'); wr.className='wave-row';
  ['sine','square','sawtooth','triangle'].forEach(w=>{
    const btn=document.createElement('button'); btn.className='wbtn'+(ch.waveform===w?' active':'');
    btn.textContent=w.slice(0,3).toUpperCase();
    btn.addEventListener('click',()=>{ch.waveform=w;wr.querySelectorAll('.wbtn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');});
    wr.appendChild(btn);
  });
  wb.appendChild(wr); p.appendChild(wb);
  // Envelope
  const eb=document.createElement('div'); eb.className='sq-block';
  eb.innerHTML='<h4>Envelope</h4>';
  const er=document.createElement('div'); er.className='env-row';
  [{l:'ATK',k:'attack',min:0.001,max:4},{l:'DEC',k:'decay',min:0.001,max:2},{l:'SUS',k:'sustain',min:0,max:1},{l:'REL',k:'release',min:0.001,max:4}].forEach(ep=>{
    const es=document.createElement('div'); es.className='env-sl';
    const lbl=document.createElement('label'); lbl.textContent=ep.l;
    const sl=document.createElement('input'); sl.type='range'; sl.min=ep.min; sl.max=ep.max; sl.step=(ep.max-ep.min)/100; sl.value=ch[ep.k];
    sl.style.accentColor='#ffcc00';
    sl.addEventListener('input',()=>ch[ep.k]=parseFloat(sl.value));
    es.appendChild(lbl); es.appendChild(sl); er.appendChild(es);
  });
  eb.appendChild(er); p.appendChild(eb);
  // Filter
  const fb=document.createElement('div'); fb.className='sq-block';
  fb.innerHTML='<h4>Filter</h4>';
  const fr=document.createElement('div'); fr.style.cssText='display:flex;flex-direction:column;gap:4px';
  [{l:'Cutoff',k:'filterCutoff',min:20,max:20000},{l:'LFO Rate',k:'lfoRate',min:0.01,max:20},{l:'LFO Depth',k:'lfoDepth',min:0,max:1}].forEach(fp=>{
    const row=document.createElement('div'); row.style.cssText='display:flex;align-items:center;gap:5px';
    const lbl=document.createElement('label'); lbl.style.cssText='font-size:9px;color:var(--muted);width:55px'; lbl.textContent=fp.l;
    const sl=document.createElement('input'); sl.type='range'; sl.min=fp.min; sl.max=fp.max; sl.step=(fp.max-fp.min)/100; sl.value=ch[fp.k];
    sl.style.cssText='flex:1;accent-color:#ff6b35';
    sl.addEventListener('input',()=>ch[fp.k]=parseFloat(sl.value));
    row.appendChild(lbl); row.appendChild(sl); fr.appendChild(row);
  });
  fb.appendChild(fr); p.appendChild(fb);
  // Open full editor button
  const ob=document.createElement('button'); ob.className='btn'; ob.style.cssText='width:100%;font-size:10px;background:var(--accent);color:#000;border-color:var(--accent)';
  ob.textContent='Open Full Synth Editor ↗';
  ob.addEventListener('click',()=>openSynthEd(S.selCh));
  p.appendChild(ob);
}

