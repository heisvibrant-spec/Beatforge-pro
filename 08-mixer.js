// ════════════════════════════════════════════════════════
// MIXER
// ════════════════════════════════════════════════════════
function buildMixer(){
  const scroll=document.getElementById('mix-scroll'); scroll.innerHTML='';
  const allChs=[...CHANNELS,{id:CHANNELS.length,name:'MASTER',color:'var(--accent)',type:'master'}];
  allChs.forEach((ch,i)=>{
    const isMaster=i===CHANNELS.length;
    const el=document.createElement('div');
    el.className='mch'+(isMaster?' mst':'')+(i===S.selFxCh?' sel':'');
    const color=isMaster?'var(--accent)':ch.color;
    el.innerHTML=`
      <div class="mch-nm" style="color:${color}">${isMaster?'MASTER':ch.name.slice(0,7).toUpperCase()}</div>
      <div class="mch-btns">
        ${!isMaster?`<button class="mchb ${S.mixMutes[i]?'m-on':''}" data-a="m" data-i="${i}">M</button>
          <button class="mchb ${S.mixSolos[i]?'s-on':''}" data-a="s" data-i="${i}">S</button>
          <button class="mchb" data-a="r" data-i="${i}">R</button>`
        :`<button class="mchb" style="background:var(--accent);color:#000;font-size:7px;width:30px">MST</button>`}
      </div>
      <div class="pan-w">
        <canvas class="pkn" width="26" height="26" data-i="${i}" data-v="${S.mixPans[i]}"></canvas>
        <div class="pan-lbl">PAN</div>
      </div>
      <div class="mfd-wrap">
        <input type="range" class="mfd ${isMaster?'mst-fd':''}" min="0" max="1.2" step="0.01" value="${S.mixFaders[i]}" data-i="${i}">
        <div class="mvu"><div class="mvu-f" style="height:${Math.random()*50+10}%"></div></div>
      </div>
      <div class="db-rd" data-dbi="${i}">${toDb(S.mixFaders[i])}</div>
      ${!isMaster?`<div class="snd-area">
        <div class="snd-row"><span class="snd-lbl">REV</span><input class="snd-sl" type="range" min="0" max="1" step="0.01" value="0"></div>
        <div class="snd-row"><span class="snd-lbl">DLY</span><input class="snd-sl" type="range" min="0" max="1" step="0.01" value="0"></div>
        <div class="snd-row"><span class="snd-lbl">CHO</span><input class="snd-sl" type="range" min="0" max="1" step="0.01" value="0"></div>
      </div>`:''}
    `;
    el.addEventListener('click',ev=>{
      if(ev.target.tagName==='INPUT'||ev.target.tagName==='BUTTON') return;
      S.selFxCh=i;
      document.getElementById('fxTitle').textContent=`FX — ${isMaster?'Master':ch.name}`;
      buildFXChain(i); buildMixer();
    });
    scroll.appendChild(el);
  });
  // Fader events
  scroll.querySelectorAll('.mfd').forEach(sl=>{
    sl.addEventListener('input',()=>{
      const i=parseInt(sl.dataset.i); S.mixFaders[i]=parseFloat(sl.value);
      const dbEl=scroll.querySelector(`[data-dbi="${i}"]`); if(dbEl) dbEl.textContent=toDb(S.mixFaders[i]);
      if(i===CHANNELS.length) MG().gain.value=parseFloat(sl.value);
    });
  });
  // Mute/Solo/Rec
  scroll.querySelectorAll('[data-a]').forEach(btn=>{
    btn.addEventListener('click',e=>{
      e.stopPropagation();
      const i=parseInt(btn.dataset.i),a=btn.dataset.a;
      if(a==='m'){S.mixMutes[i]=!S.mixMutes[i];if(CHANNELS[i])CHANNELS[i].mute=S.mixMutes[i];btn.classList.toggle('m-on',S.mixMutes[i]);}
      if(a==='s'){S.mixSolos[i]=!S.mixSolos[i];if(CHANNELS[i])CHANNELS[i].solo=S.mixSolos[i];btn.classList.toggle('s-on',S.mixSolos[i]);}
      if(a==='r'){btn.classList.toggle('r-on');}
    });
  });
  // Pan knobs
  scroll.querySelectorAll('.pkn').forEach(c=>{
    drawPanKnob(c,parseFloat(c.dataset.v)||0);
    let drag=null;
    c.addEventListener('mousedown',e=>{drag=e.clientY;e.preventDefault();});
    window.addEventListener('mousemove',e=>{
      if(drag===null||!c.isConnected) return;
      const i=parseInt(c.dataset.i);
      S.mixPans[i]=Math.max(-1,Math.min(1,S.mixPans[i]+(drag-e.clientY)/80));
      drag=e.clientY; c.dataset.v=S.mixPans[i]; drawPanKnob(c,S.mixPans[i]);
    });
    window.addEventListener('mouseup',()=>drag=null);
  });
}

function toDb(v){return v===0?'-∞':(20*Math.log10(Math.max(0.0001,v))).toFixed(1)+'dB';}

function drawPanKnob(c,val){
  const ctx=c.getContext('2d'); const w=c.width,h=c.height;
  ctx.clearRect(0,0,w,h);
  const cx=w/2,cy=h/2,r=w/2-3;
  const sa=0.75*Math.PI,ea=2.25*Math.PI;
  const norm=(val+1)/2; const angle=sa+(ea-sa)*norm;
  ctx.beginPath();ctx.arc(cx,cy,r,sa,ea);ctx.strokeStyle='#28283a';ctx.lineWidth=2.5;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,r,sa,angle);ctx.strokeStyle=val>0.05?'#00d4ff':val<-0.05?'#ff6b35':'#8888aa';ctx.lineWidth=2.5;ctx.lineCap='round';ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(angle)*(r-1),cy+Math.sin(angle)*(r-1));ctx.strokeStyle='#ddd';ctx.lineWidth=1.5;ctx.stroke();
}

