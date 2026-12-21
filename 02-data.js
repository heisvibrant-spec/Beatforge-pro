// ════════════════════════════════════════════════════════
// DATA
// ════════════════════════════════════════════════════════
const CHANNELS=[
  {id:0,name:'Kick',      color:'#ff6b35',type:'drum', vol:0.85,pan:0,mute:false,solo:false,waveform:'sine',  attack:0.001,decay:0.1, sustain:0.7,release:0.2,filterCutoff:8000, lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:1,name:'Snare',     color:'#00d4ff',type:'drum', vol:0.80,pan:0,mute:false,solo:false,waveform:'sine',  attack:0.001,decay:0.1, sustain:0.7,release:0.2,filterCutoff:8000, lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:2,name:'Hi-Hat',    color:'#a8ff3e',type:'drum', vol:0.75,pan:0,mute:false,solo:false,waveform:'sine',  attack:0.001,decay:0.05,sustain:0.5,release:0.05,filterCutoff:12000,lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:3,name:'Clap',      color:'#ffcc00',type:'drum', vol:0.75,pan:0,mute:false,solo:false,waveform:'sine',  attack:0.001,decay:0.1, sustain:0.5,release:0.1, filterCutoff:8000, lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:4,name:'Open HH',   color:'#ff3e8a',type:'drum', vol:0.65,pan:0,mute:false,solo:false,waveform:'sine',  attack:0.001,decay:0.2, sustain:0.4,release:0.2, filterCutoff:10000,lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:5,name:'Tom Hi',    color:'#c97eff',type:'drum', vol:0.70,pan:0.3, mute:false,solo:false,waveform:'sine',attack:0.001,decay:0.15,sustain:0.5,release:0.15,filterCutoff:8000, lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:6,name:'Tom Lo',    color:'#ff9f43',type:'drum', vol:0.70,pan:-0.3,mute:false,solo:false,waveform:'sine',attack:0.001,decay:0.2, sustain:0.5,release:0.2, filterCutoff:8000, lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:7,name:'Crash',     color:'#54d8ff',type:'drum', vol:0.60,pan:0,mute:false,solo:false,waveform:'sine',  attack:0.001,decay:0.5, sustain:0.3,release:0.5, filterCutoff:12000,lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
  {id:8,name:'Bass 808',  color:'#ff6b6b',type:'synth',vol:0.80,pan:0,mute:false,solo:false,waveform:'sawtooth',attack:0.01,decay:0.2,sustain:0.6,release:0.3,filterCutoff:600,  lfoRate:1,lfoDepth:0,arpOn:false,arpPat:[1,0,1,0]},
  {id:9,name:'Synth Lead',color:'#b8e800',type:'synth',vol:0.70,pan:0.1,mute:false,solo:false,waveform:'square',attack:0.02,decay:0.1,sustain:0.8,release:0.3,filterCutoff:4000, lfoRate:3,lfoDepth:0.3,arpOn:false,arpPat:[1,0,1,0]},
  {id:10,name:'Pad',      color:'#4dd0e1',type:'synth',vol:0.60,pan:-0.1,mute:false,solo:false,waveform:'sine',attack:0.5,decay:0.3,sustain:0.8,release:0.8,filterCutoff:3000,  lfoRate:0.5,lfoDepth:0.2,arpOn:false,arpPat:[1,0,0,0]},
  {id:11,name:'Perc',     color:'#ffd54f',type:'drum', vol:0.65,pan:0,mute:false,solo:false,waveform:'sine',  attack:0.001,decay:0.1, sustain:0.4,release:0.1, filterCutoff:5000, lfoRate:2,lfoDepth:0,arpOn:false,arpPat:[1,0,0,0]},
];

// Patterns — each channel has its own step array per pattern
const NUM_PATS=8;
CHANNELS.forEach(ch=>{
  ch.patterns=Array.from({length:NUM_PATS},()=>Array(16).fill(false));
  ch.notes=Array.from({length:NUM_PATS},()=>[]); // piano roll notes per pattern
});
// Default beat pattern 0
CHANNELS[0].patterns[0]=[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0].map(Boolean);
CHANNELS[1].patterns[0]=[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0].map(Boolean);
CHANNELS[2].patterns[0]=[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,0].map(Boolean);
CHANNELS[3].patterns[0]=[0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,1].map(Boolean);
CHANNELS[4].patterns[0]=[0,0,0,0,0,0,1,0,0,0,0,0,0,0,1,0].map(Boolean);
CHANNELS[8].notes[0]=[{pitch:36,start:0,dur:0.5,vel:100},{pitch:36,start:1,dur:0.5,vel:95},{pitch:38,start:2,dur:0.5,vel:90},{pitch:36,start:3,dur:0.5,vel:100}];
CHANNELS[9].notes[0]=[{pitch:60,start:0,dur:0.25,vel:100},{pitch:62,start:0.5,dur:0.25,vel:90},{pitch:64,start:1,dur:0.5,vel:95},{pitch:65,start:2,dur:1,vel:100}];
CHANNELS[10].notes[0]=[{pitch:48,start:0,dur:4,vel:80},{pitch:52,start:0,dur:4,vel:75},{pitch:55,start:0,dur:4,vel:70}];

const S={
  playing:false, rec:false, bpm:128, step:0, steps:16, loop:false,
  selCh:0, selFxCh:-1, activePat:0,
  patterns:[{name:'Pattern 1'},{name:'Pattern 2'},{name:'Intro'},{name:'Drop'},{name:'Break'},{name:'Outro'},{name:'Fill A'},{name:'Fill B'}],
  plTool:'draw', plZoom:70, prTool:'draw',
  plTracks:CHANNELS.map((ch,i)=>({chId:i,name:ch.name,color:ch.color,clips:[]})),
  mixFaders:Array(CHANNELS.length+1).fill(0.85),
  mixPans:Array(CHANNELS.length+1).fill(0),
  mixMutes:Array(CHANNELS.length+1).fill(false),
  mixSolos:Array(CHANNELS.length+1).fill(false),
  fxChains:Array(CHANNELS.length+1).fill(null).map(()=>[]),
  eqBands:[{l:'SUB',v:0},{l:'LOW',v:0},{l:'LMD',v:0},{l:'MID',v:0},{l:'HMD',v:0},{l:'HI',v:2}],
  compP:[{l:'THR',v:-18,min:-60,max:0},{l:'RAT',v:4,min:1,max:20},{l:'ATK',v:10,min:0,max:200},{l:'REL',v:100,min:10,max:2000},{l:'KNE',v:6,min:0,max:20},{l:'MKP',v:2,min:0,max:18}],
  limP:[{l:'CEIL',v:-0.3,min:-12,max:0},{l:'REL',v:50,min:1,max:500},{l:'OUT',v:0,min:-12,max:6}],
  autoPoints:[{x:0,y:0.5},{x:0.25,y:0.3},{x:0.5,y:0.7},{x:0.75,y:0.4},{x:1,y:0.6}],
  elapsed:0, startT:0,
  copiedPat:null,
};
// Default playlist clips
S.plTracks[0].clips=[{bar:0,len:2},{bar:4,len:2},{bar:8,len:2}];
S.plTracks[1].clips=[{bar:2,len:2},{bar:6,len:2}];
S.plTracks[8].clips=[{bar:0,len:4},{bar:8,len:4}];
S.plTracks[9].clips=[{bar:4,len:4}];

