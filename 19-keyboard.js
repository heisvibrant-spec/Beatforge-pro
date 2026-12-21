// ════════════════════════════════════════════════════════
// KEYBOARD
// ════════════════════════════════════════════════════════
const KB_MAP={'a':60,'w':61,'s':62,'e':63,'d':64,'f':65,'t':66,'g':67,'y':68,'h':69,'u':70,'j':71,'k':72,'o':73,'l':74,'p':75,';':76};
const held={};
document.addEventListener('keydown',e=>{
  if(e.target.tagName==='INPUT') return;
  if(e.code==='Space'){e.preventDefault();S.playing?stopPlay():startPlay();return;}
  if(e.code==='Enter'){e.preventDefault();rewind();return;}
  if(e.ctrlKey&&e.key==='s'){e.preventDefault();saveProject();return;}
  if(e.ctrlKey&&e.key==='z'){notify('Undo (coming soon)');return;}
  const m=KB_MAP[e.key];
  if(m&&!held[m]&&!e.repeat){held[m]=true;synthNote(midiFreq(m),2,0.5,CHANNELS[S.selCh]);}
});
document.addEventListener('keyup',e=>{const m=KB_MAP[e.key];if(m)delete held[m];});

// CPU meter (simulated)
setInterval(()=>{
  const cpu=S.playing?Math.floor(Math.random()*14+6):Math.floor(Math.random()*3+1);
  document.getElementById('cpuM').textContent=`CPU: ${cpu}%`;
},900);

