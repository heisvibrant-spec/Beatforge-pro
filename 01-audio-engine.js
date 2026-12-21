// ════════════════════════════════════════════════════════
// AUDIO ENGINE
// ════════════════════════════════════════════════════════
let _ac, _mg;
function AC(){
  if(!_ac) _ac=new(window.AudioContext||window.webkitAudioContext)();
  if(_ac.state==='suspended') _ac.resume();
  return _ac;
}
function MG(){
  if(!_mg){_mg=AC().createGain();_mg.gain.value=0.85;_mg.connect(AC().destination);}
  return _mg;
}

function playDrum(name, vol=0.85){
  const ac=AC(); const t=ac.currentTime;
  const g=ac.createGain(); g.gain.value=vol; g.connect(MG());
  const n=name.toLowerCase();
  if(n.includes('kick')||n.includes('bass drum')||n==='bd'){
    const o=ac.createOscillator(),g2=ac.createGain();
    o.connect(g2);g2.connect(g);
    o.frequency.setValueAtTime(200,t); o.frequency.exponentialRampToValueAtTime(30,t+0.5);
    g2.gain.setValueAtTime(1,t); g2.gain.exponentialRampToValueAtTime(0.001,t+0.5);
    o.start(t); o.stop(t+0.5);
    const nb=ac.createBuffer(1,512,ac.sampleRate),nd=nb.getChannelData(0);
    for(let i=0;i<512;i++) nd[i]=Math.random()*Math.exp(-i/60);
    const ns=ac.createBufferSource(),ng=ac.createGain();
    ns.buffer=nb; ns.connect(ng); ng.connect(g); ng.gain.value=0.35; ns.start(t);
  } else if(n.includes('snare')||n.includes('sd')){
    const len=0.18; const buf=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*0.05));
    const s=ac.createBufferSource(),g2=ac.createGain(),f=ac.createBiquadFilter();
    f.type='bandpass';f.frequency.value=1600;f.Q.value=0.7;
    s.buffer=buf;s.connect(f);f.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.9,t);g2.gain.exponentialRampToValueAtTime(0.001,t+len);s.start(t);
    const o=ac.createOscillator(),g3=ac.createGain();
    o.frequency.value=210;o.connect(g3);g3.connect(g);
    g3.gain.setValueAtTime(0.25,t);g3.gain.exponentialRampToValueAtTime(0.001,t+0.07);
    o.start(t);o.stop(t+0.07);
  } else if(n.includes('open hh')||n.includes('open hat')){
    const len=0.28; const buf=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*0.08));
    const s=ac.createBufferSource(),g2=ac.createGain(),f=ac.createBiquadFilter();
    f.type='highpass';f.frequency.value=7500;
    s.buffer=buf;s.connect(f);f.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.55,t);g2.gain.exponentialRampToValueAtTime(0.001,t+len);s.start(t);
  } else if(n.includes('hat')||n.includes('hh')||n.includes('hi-hat')){
    const len=0.05; const buf=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1);
    const s=ac.createBufferSource(),g2=ac.createGain(),f=ac.createBiquadFilter();
    f.type='highpass';f.frequency.value=8000;
    s.buffer=buf;s.connect(f);f.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.6,t);g2.gain.exponentialRampToValueAtTime(0.001,t+len);s.start(t);
  } else if(n.includes('clap')){
    for(let i=0;i<4;i++){
      const buf=ac.createBuffer(1,ac.sampleRate*0.04,ac.sampleRate),d=buf.getChannelData(0);
      for(let j=0;j<d.length;j++) d[j]=(Math.random()*2-1)*Math.exp(-j/(ac.sampleRate*0.012));
      const s=ac.createBufferSource(),g2=ac.createGain(),f=ac.createBiquadFilter();
      f.type='bandpass';f.frequency.value=1100;f.Q.value=0.5;
      s.buffer=buf;s.connect(f);f.connect(g2);g2.connect(g);
      g2.gain.setValueAtTime(0.7,t+i*0.009);g2.gain.exponentialRampToValueAtTime(0.001,t+i*0.009+0.04);s.start(t+i*0.009);
    }
  } else if(n.includes('tom')){
    const freq=n.includes('lo')||n.includes('low')?75:n.includes('mid')?100:140;
    const o=ac.createOscillator(),g2=ac.createGain();
    o.frequency.setValueAtTime(freq*1.6,t);o.frequency.exponentialRampToValueAtTime(freq*0.6,t+0.28);
    o.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.85,t);g2.gain.exponentialRampToValueAtTime(0.001,t+0.28);
    o.start(t);o.stop(t+0.28);
  } else if(n.includes('crash')||n.includes('cymbal')){
    const len=0.9; const buf=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*0.22));
    const s=ac.createBufferSource(),g2=ac.createGain(),f=ac.createBiquadFilter();
    f.type='highpass';f.frequency.value=5000;
    s.buffer=buf;s.connect(f);f.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.65,t);g2.gain.exponentialRampToValueAtTime(0.001,t+len);s.start(t);
  } else if(n.includes('808')||n.includes('sub')){
    const o=ac.createOscillator(),g2=ac.createGain(),f=ac.createBiquadFilter();
    o.type='sawtooth';f.type='lowpass';f.frequency.value=500;
    o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(40,t+0.45);
    o.connect(f);f.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.85,t);g2.gain.exponentialRampToValueAtTime(0.001,t+0.45);
    o.start(t);o.stop(t+0.45);
  } else if(n.includes('perc')||n.includes('shaker')||n.includes('tamb')){
    const len=0.12; const buf=ac.createBuffer(1,ac.sampleRate*len,ac.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<d.length;i++) d[i]=(Math.random()*2-1)*Math.exp(-i/(ac.sampleRate*0.03));
    const s=ac.createBufferSource(),g2=ac.createGain(),f=ac.createBiquadFilter();
    f.type='bandpass';f.frequency.value=3500;f.Q.value=1.5;
    s.buffer=buf;s.connect(f);f.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.5,t);g2.gain.exponentialRampToValueAtTime(0.001,t+len);s.start(t);
  } else {
    const o=ac.createOscillator(),g2=ac.createGain();
    o.type='triangle';o.frequency.value=220;
    o.connect(g2);g2.connect(g);
    g2.gain.setValueAtTime(0.4,t);g2.gain.exponentialRampToValueAtTime(0.001,t+0.15);
    o.start(t);o.stop(t+0.15);
  }
}

function synthNote(freq, dur=0.4, vol=0.5, ch=null){
  const ac=AC(); const t=ac.currentTime;
  const type=(ch&&ch.waveform)||'sine';
  const atk=(ch&&ch.attack)||0.01;
  const dcy=(ch&&ch.decay)||0.1;
  const sus=(ch&&ch.sustain)||0.7;
  const rel=(ch&&ch.release)||0.2;
  const cut=(ch&&ch.filterCutoff)||8000;
  const o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();
  f.type='lowpass';f.frequency.value=cut;
  o.type=type; o.frequency.value=freq;
  o.connect(f);f.connect(g);g.connect(MG());
  g.gain.setValueAtTime(0,t);
  g.gain.linearRampToValueAtTime(vol,t+atk);
  g.gain.linearRampToValueAtTime(vol*sus,t+atk+dcy);
  g.gain.setValueAtTime(vol*sus,t+Math.max(atk+dcy,dur-rel));
  g.gain.linearRampToValueAtTime(0.0001,t+dur);
  o.start(t);o.stop(t+dur+0.05);
}

const NOTE_NAMES=['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'];
function midiFreq(m){return 440*Math.pow(2,(m-69)/12);}
function midiName(m){return NOTE_NAMES[m%12]+(Math.floor(m/12)-1);}

