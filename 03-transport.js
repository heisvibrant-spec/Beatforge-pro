// ════════════════════════════════════════════════════════
// TRANSPORT
// ════════════════════════════════════════════════════════
let _seqT=null;

function startPlay(){
  if(S.playing) return;
  AC(); S.playing=true;
  document.getElementById('btnPlay').classList.add('active');
  S.startT=performance.now()-S.elapsed;
  _scheduleSeq();
  requestAnimationFrame(_clockLoop);
}
function stopPlay(){
  S.playing=false;
  document.getElementById('btnPlay').classList.remove('active');
  if(_seqT){clearInterval(_seqT);_seqT=null;}
}
function rewind(){
  stopPlay(); S.step=0; S.elapsed=0;
  document.getElementById('tDisp').textContent='1 : 1 : 000';
  _hilite(-1,0);
  document.getElementById('pl-ph').style.left='0px';
}

function _scheduleSeq(){
  if(_seqT) clearInterval(_seqT);
  const ms=(60/S.bpm/4)*1000;
  _seqT=setInterval(()=>{
    if(!S.playing){clearInterval(_seqT);return;}
    const prev=S.step;
    S.step=(S.step+1)%S.steps;
    _hilite(prev,S.step);
    _fireDrums(S.step);
    _vuTick();
  },ms);
}

function _fireDrums(step){
  const soloOn=CHANNELS.some(c=>c.solo);
  CHANNELS.forEach(ch=>{
    const pat=ch.patterns[S.activePat];
    if(pat&&pat[step]&&!ch.mute&&(!soloOn||ch.solo)){
      playDrum(ch.name, ch.vol*(S.mixFaders[ch.id]||0.85));
    }
  });
}

function _hilite(prev,curr){
  document.querySelectorAll(`.sq-s[data-step="${prev}"]`).forEach(e=>e.classList.remove('cur'));
  document.querySelectorAll(`.sq-s[data-step="${curr}"]`).forEach(e=>e.classList.add('cur'));
}

function _clockLoop(){
  if(!S.playing) return;
  S.elapsed=performance.now()-S.startT;
  const beats=S.elapsed/1000*(S.bpm/60);
  const bar=Math.floor(beats/4)+1, beat=Math.floor(beats%4)+1, tick=Math.floor((beats%1)*1000);
  document.getElementById('tDisp').textContent=`${bar} : ${beat} : ${String(tick).padStart(3,'0')}`;
  const ph=document.getElementById('pl-ph');
  if(ph) ph.style.left=(beats/4*S.plZoom)+'px';
  requestAnimationFrame(_clockLoop);
}

function _vuTick(){
  document.querySelectorAll('.mvu-f').forEach((el,i)=>{
    const ch=CHANNELS[i];
    const active=ch&&ch.patterns[S.activePat]&&ch.patterns[S.activePat][S.step]&&!S.mixMutes[i]&&(!S.mixSolos.some(s=>s)||S.mixSolos[i]);
    const h=active?Math.random()*35+S.mixFaders[i]*50:Math.random()*4+1;
    el.style.height=Math.min(100,h)+'%';
    el.style.background=h>80?'#e53935':h>55?'#ffcc00':'linear-gradient(to top,#a8ff3e,#00d4ff)';
  });
}

// Transport buttons
document.getElementById('btnPlay').addEventListener('click',()=>{AC();S.playing?stopPlay():startPlay();});
document.getElementById('btnStop').addEventListener('click',stopPlay);
document.getElementById('btnRew').addEventListener('click',rewind);
document.getElementById('btnLoop').addEventListener('click',e=>{S.loop=!S.loop;e.currentTarget.classList.toggle('active',S.loop);});
document.getElementById('btnRec').addEventListener('click',e=>e.currentTarget.classList.toggle('rec-on'));
document.getElementById('bpmIn').addEventListener('change',()=>{S.bpm=parseInt(document.getElementById('bpmIn').value)||128;if(S.playing){stopPlay();startPlay();}});
document.getElementById('mVol').addEventListener('input',e=>{MG().gain.value=parseFloat(e.target.value);});

