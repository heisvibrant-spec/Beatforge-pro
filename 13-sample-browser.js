// ════════════════════════════════════════════════════════
// SAMPLE BROWSER
// ════════════════════════════════════════════════════════
const LIBRARY={
  'Kick Drums':['Kick 808','Kick Punchy','Kick Sub','Kick Snap','Kick Layered','Kick Tight','Kick Boomy','Kick Perc','Kick Distorted','Kick Club'],
  'Snares':['Snare Crisp','Snare Rimshot','Snare Brush','Snare Clap','Snare Reverb','Snare Layered','Snare Lo-Fi','Snare Deep'],
  'Hi-Hats':['HH Closed','HH Open','HH Pedal','HH Sizzle','HH Tight','HH Loose','HH Triplet','HH Roll'],
  'Percussion':['Clap','Tom Hi','Tom Mid','Tom Lo','Crash','Ride','Shaker','Tambourine','Clave','Cowbell','Rimshot','Bongo Hi','Bongo Lo'],
  'Bass':['Bass 808','Bass Sub','Bass Moog','Bass Pluck','Bass Wobble','Bass Slap','Bass Walk','Bass Pick','Bass DI'],
  'Synth Leads':['Lead Sharp','Lead Soft','Lead Buzz','Lead Distorted','Lead Pluck','Lead Mono','Lead Poly'],
  'Pads':['Pad Warm','Pad Strings','Pad Choir','Pad Analog','Pad Dark','Pad Bright','Pad Evolving'],
  'Keys':['Piano Grand','Piano Rhodes','Piano Wurly','Organ Full','Organ Perc','Clav','Vibraphone','Marimba'],
  'FX':['Riser Long','Riser Short','Impact','Whoosh Up','Whoosh Dn','Glitch 1','Glitch 2','Zap','Vinyl Crackle','Tape Hiss','Reverse','White Noise'],
  'Loops':['Drum Loop 128','Drum Loop 140','Drum Loop 90','Perc Loop','Bass Loop','Synth Loop','Guitar Loop','Piano Loop','Vocal Chop'],
};

function buildBrowser(){
  const list=document.getElementById('blist'); list.innerHTML='';
  Object.entries(LIBRARY).forEach(([cat,items])=>{
    const div=document.createElement('div'); div.className='bcat';
    const hdr=document.createElement('div'); hdr.className='bcat-h';
    hdr.innerHTML=`<span class="arr">▶</span><span>${cat}</span><span style="margin-left:auto;font-size:9px">${items.length}</span>`;
    hdr.addEventListener('click',()=>div.classList.toggle('open'));
    const its=document.createElement('div'); its.className='bitems';
    items.forEach(item=>{
      const el=document.createElement('div'); el.className='bitem';
      el.innerHTML=`<span style="font-size:10px;color:var(--muted)">♪</span><span>${item}</span>`;
      el.addEventListener('click',()=>{
        document.querySelectorAll('.bitem').forEach(x=>x.classList.remove('pl'));
        el.classList.add('pl');
        playDrum(item.toLowerCase(),0.7);
        setTimeout(()=>el.classList.remove('pl'),600);
      });
      el.addEventListener('dblclick',()=>{
        CHANNELS[S.selCh].name=item; buildRack(); buildMixer();
        notify(`Loaded: ${item}`);
      });
      its.appendChild(el);
    });
    div.appendChild(hdr); div.appendChild(its); list.appendChild(div);
  });
}

document.getElementById('bsearch').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase();
  document.querySelectorAll('.bitem').forEach(el=>{
    el.style.display=el.textContent.toLowerCase().includes(q)?'flex':'none';
  });
  document.querySelectorAll('.bcat').forEach(c=>c.classList.toggle('open',q.length>0));
});

