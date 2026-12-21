// ════════════════════════════════════════════════════════
// FX CHAIN
// ════════════════════════════════════════════════════════
const FX_DEFS=[
  {name:'Compressor',params:[{l:'Thr',v:-18,min:-60,max:0},{l:'Rat',v:4,min:1,max:20},{l:'Atk',v:10,min:0,max:200},{l:'Rel',v:100,min:10,max:2000},{l:'Kne',v:6,min:0,max:20},{l:'Gain',v:0,min:-6,max:18}]},
  {name:'EQ 10-Band',params:[{l:'31Hz',v:0,min:-12,max:12},{l:'62Hz',v:0,min:-12,max:12},{l:'125',v:0,min:-12,max:12},{l:'250',v:0,min:-12,max:12},{l:'500',v:0,min:-12,max:12},{l:'1kHz',v:0,min:-12,max:12},{l:'2kHz',v:0,min:-12,max:12},{l:'4kHz',v:0,min:-12,max:12},{l:'8kHz',v:0,min:-12,max:12},{l:'16k',v:0,min:-12,max:12}]},
  {name:'Reverb',params:[{l:'Room',v:0.4,min:0,max:1},{l:'Damp',v:0.5,min:0,max:1},{l:'Width',v:0.8,min:0,max:1},{l:'Mix',v:0.3,min:0,max:1}]},
  {name:'Delay',params:[{l:'Time',v:250,min:0,max:2000},{l:'Fbk',v:0.4,min:0,max:0.99},{l:'Cut',v:4000,min:200,max:16000},{l:'Mix',v:0.3,min:0,max:1}]},
  {name:'Distortion',params:[{l:'Drive',v:0.3,min:0,max:1},{l:'Tone',v:0.5,min:0,max:1},{l:'Clip',v:0.7,min:0,max:1},{l:'Mix',v:0.5,min:0,max:1}]},
  {name:'Chorus',params:[{l:'Rate',v:1.5,min:0.1,max:10},{l:'Depth',v:0.3,min:0,max:1},{l:'Dly',v:25,min:5,max:50},{l:'Mix',v:0.4,min:0,max:1}]},
  {name:'Flanger',params:[{l:'Rate',v:0.5,min:0.01,max:5},{l:'Depth',v:0.5,min:0,max:1},{l:'Fdbk',v:0.6,min:0,max:0.99},{l:'Mix',v:0.5,min:0,max:1}]},
  {name:'Phaser',params:[{l:'Rate',v:0.4,min:0.01,max:5},{l:'Depth',v:0.5,min:0,max:1},{l:'Stgs',v:4,min:2,max:12},{l:'Mix',v:0.5,min:0,max:1}]},
  {name:'Bitcrusher',params:[{l:'Bits',v:8,min:1,max:16},{l:'Rate',v:0.5,min:0.05,max:1},{l:'Mix',v:0.5,min:0,max:1}]},
  {name:'Stereo Widen',params:[{l:'Width',v:0.5,min:0,max:1},{l:'Mono',v:0,min:0,max:1}]},
  {name:'Pitch Shift',params:[{l:'Semi',v:0,min:-12,max:12},{l:'Fine',v:0,min:-100,max:100},{l:'Mix',v:1,min:0,max:1}]},
  {name:'Filter',params:[{l:'Cut',v:8000,min:20,max:20000},{l:'Res',v:0.3,min:0,max:1},{l:'Mix',v:1,min:0,max:1}]},
  {name:'Transient',params:[{l:'Atk',v:0.5,min:0,max:1},{l:'Sus',v:0.5,min:0,max:1},{l:'Mix',v:1,min:0,max:1}]},
  {name:'Saturator',params:[{l:'Drv',v:0.3,min:0,max:1},{l:'Soft',v:0.7,min:0,max:1},{l:'Mix',v:0.5,min:0,max:1}]},
];

function buildFXChain(chIdx){
  if(!S.fxChains[chIdx]) S.fxChains[chIdx]=[];
  const chain=document.getElementById('fx-chain'); chain.innerHTML='';
  S.fxChains[chIdx].forEach((fx,fi)=>{
    const slot=document.createElement('div'); slot.className='fxs'+(fx.on?' on':'');
    const hdr=document.createElement('div'); hdr.className='fxs-h';
    const led=document.createElement('div'); led.className='fx-led'+(fx.on?' on':'');
    led.addEventListener('click',e=>{e.stopPropagation();fx.on=!fx.on;led.classList.toggle('on',fx.on);slot.classList.toggle('on',fx.on);});
    const nm=document.createElement('div'); nm.className='fx-nm'; nm.textContent=fx.type;
    const arr=document.createElement('span'); arr.style.cssText='color:var(--muted);font-size:9px'; arr.textContent='▾';
    hdr.appendChild(led); hdr.appendChild(nm);
    // right-click to delete
    hdr.addEventListener('contextmenu',e=>{e.preventDefault();showCtx(e.clientX,e.clientY,[{label:'Remove effect',action:()=>{S.fxChains[chIdx].splice(fi,1);buildFXChain(chIdx);}},{label:'Move up',action:()=>{if(fi>0){[S.fxChains[chIdx][fi-1],S.fxChains[chIdx][fi]]=[S.fxChains[chIdx][fi],S.fxChains[chIdx][fi-1]];buildFXChain(chIdx);}}},{label:'Move down',action:()=>{if(fi<S.fxChains[chIdx].length-1){[S.fxChains[chIdx][fi],S.fxChains[chIdx][fi+1]]=[S.fxChains[chIdx][fi+1],S.fxChains[chIdx][fi]];buildFXChain(chIdx);}}}]);});
    hdr.appendChild(arr);
    hdr.addEventListener('click',()=>{slot.classList.toggle('open');arr.textContent=slot.classList.contains('open')?'▴':'▾';});
    const body=document.createElement('div'); body.className='fxs-b';
    fx.params.forEach((p,pi)=>{
      const pw=document.createElement('div'); pw.className='fx-p';
      const c=document.createElement('canvas'); c.className='fxkn'; c.width=26; c.height=26;
      drawKnob(c,p.v,p.min,p.max,'#00d4ff');
      let drag=null;
      c.addEventListener('mousedown',e=>{drag=e.clientY;e.preventDefault();});
      window.addEventListener('mousemove',e=>{
        if(drag===null||!c.isConnected) return;
        p.v=Math.max(p.min,Math.min(p.max,p.v+(drag-e.clientY)/90*(p.max-p.min)));
        drag=e.clientY; drawKnob(c,p.v,p.min,p.max,'#00d4ff');
        vEl.textContent=p.v.toFixed(p.min<-1?1:2);
      });
      window.addEventListener('mouseup',()=>drag=null);
      const lbl=document.createElement('div'); lbl.className='fx-pl'; lbl.textContent=p.l;
      const vEl=document.createElement('div'); vEl.className='fx-pv'; vEl.textContent=p.v.toFixed(p.min<-1?1:2);
      pw.appendChild(c); pw.appendChild(lbl); pw.appendChild(vEl); body.appendChild(pw);
    });
    slot.appendChild(hdr); slot.appendChild(body); chain.appendChild(slot);
  });
}

function drawKnob(c,val,min,max,color){
  const ctx=c.getContext('2d'); const w=c.width,h=c.height;
  ctx.clearRect(0,0,w,h);
  const cx=w/2,cy=h/2,r=w/2-3;
  const sa=0.75*Math.PI,ea=2.25*Math.PI;
  const norm=Math.max(0,Math.min(1,(val-min)/(max-min)));
  const angle=sa+(ea-sa)*norm;
  ctx.beginPath();ctx.arc(cx,cy,r,sa,ea);ctx.strokeStyle='#252535';ctx.lineWidth=2;ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,r,sa,angle);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.lineCap='round';ctx.stroke();
  ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(angle)*(r-1),cy+Math.sin(angle)*(r-1));ctx.strokeStyle='#ccc';ctx.lineWidth=1.5;ctx.stroke();
}

document.getElementById('btnAddFx').addEventListener('click',()=>{
  const idx=S.selFxCh>=0?S.selFxCh:CHANNELS.length;
  if(!S.fxChains[idx]) S.fxChains[idx]=[];
  // Show picker
  const items=FX_DEFS.map(fx=>({label:fx.name,action:()=>{S.fxChains[idx].push({type:fx.name,on:true,params:fx.params.map(p=>({...p}))});buildFXChain(idx);notify('Added '+fx.name);}}));
  showCtx(50,window.innerHeight-60,items);
});


