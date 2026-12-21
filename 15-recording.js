// ════════════════════════════════════════════════════════
// RECORDING
// ════════════════════════════════════════════════════════
let _mr=null,_rc=[],_rb=null;
document.getElementById('btnMicRec').addEventListener('click',async()=>{
  try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    _rc=[]; _mr=new MediaRecorder(stream);
    _mr.ondataavailable=e=>{if(e.data.size>0)_rc.push(e.data);};
    _mr.onstop=async()=>{
      _rb=new Blob(_rc,{type:'audio/webm'});
      await drawWaveform(_rb);
      document.getElementById('recSt').textContent=`${(_rb.size/1024).toFixed(1)} KB`;
    };
    _mr.start(); document.getElementById('rdot').classList.add('on');
    document.getElementById('recSt').textContent='● REC...'; notify('Recording');
  }catch(e){notify('Mic denied');}
});
document.getElementById('btnMicStop').addEventListener('click',()=>{
  if(_mr&&_mr.state!=='inactive') _mr.stop();
  document.getElementById('rdot').classList.remove('on');
});
document.getElementById('btnMicPlay').addEventListener('click',()=>{
  if(!_rb){notify('No recording');return;}
  new Audio(URL.createObjectURL(_rb)).play();
});
document.getElementById('btnMicDl').addEventListener('click',()=>{
  if(!_rb){notify('No recording');return;}
  _rb=null; _rc=[];
  const cvs=document.getElementById('wvCvs');
  const ctx=cvs.getContext('2d'); ctx.clearRect(0,0,cvs.width,cvs.height);
  document.getElementById('recSt').textContent='No recording';
});

async function drawWaveform(blob){
  const cvs=document.getElementById('wvCvs');
  cvs.width=cvs.offsetWidth||400; cvs.height=38;
  const ctx=cvs.getContext('2d');
  ctx.fillStyle='#1a1a26'; ctx.fillRect(0,0,cvs.width,38);
  try{
    const ab=await blob.arrayBuffer();
    const ab2=await AC().decodeAudioData(ab);
    const d=ab2.getChannelData(0);
    const step=Math.ceil(d.length/cvs.width);
    ctx.strokeStyle='#a8ff3e'; ctx.lineWidth=1; ctx.beginPath();
    for(let i=0;i<cvs.width;i++){
      let mx=0; for(let j=0;j<step;j++) mx=Math.max(mx,Math.abs(d[i*step+j]||0));
      const y=19-mx*17;
      i===0?ctx.moveTo(i,19):ctx.lineTo(i,y);
    }
    ctx.stroke();
  }catch(e){}
}

