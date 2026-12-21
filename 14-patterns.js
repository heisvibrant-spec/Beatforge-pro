// ════════════════════════════════════════════════════════
// PATTERNS
// ════════════════════════════════════════════════════════
function buildPatList(){
  const list=document.getElementById('pat-list'); list.innerHTML='';
  S.patterns.forEach((p,i)=>{
    const el=document.createElement('div');
    el.className='pat-item'+(i===S.activePat?' active':'');
    el.innerHTML=`<div class="pat-dot" style="background:${i===S.activePat?'var(--accent)':'var(--muted)'}"></div><span>${p.name}</span>`;
    el.addEventListener('click',()=>{S.activePat=i;buildPatList();buildSeqGrid();drawPR();notify(`Pattern: ${p.name}`);});
    el.addEventListener('dblclick',()=>{const n=prompt('Pattern name:',p.name);if(n){p.name=n;buildPatList();}});
    el.addEventListener('contextmenu',e=>{
      e.preventDefault();
      showCtx(e.clientX,e.clientY,[
        {label:'Rename',action:()=>{const n=prompt('Pattern name:',p.name);if(n){p.name=n;buildPatList();}}},
        {label:'Duplicate',action:()=>{S.patterns.push({name:p.name+' 2'});CHANNELS.forEach(ch=>{ch.patterns.push([...ch.patterns[i]]);ch.notes.push([...ch.notes[i]]);});buildPatList();notify('Pattern duplicated');}},
        {sep:true},
        {label:'Clear pattern',action:()=>{CHANNELS.forEach(ch=>ch.patterns[i].fill(false));buildSeqGrid();notify('Pattern cleared');}},
        {label:'Delete',action:()=>{if(S.patterns.length>1){S.patterns.splice(i,1);CHANNELS.forEach(ch=>{ch.patterns.splice(i,1);ch.notes.splice(i,1);});S.activePat=0;buildPatList();buildSeqGrid();}}}
      ]);
    });
    list.appendChild(el);
  });
}
document.getElementById('btnAddPat').addEventListener('click',()=>{
  S.patterns.push({name:`Pattern ${S.patterns.length+1}`});
  CHANNELS.forEach(ch=>{ch.patterns.push(Array(S.steps).fill(false));ch.notes.push([]);});
  S.activePat=S.patterns.length-1; buildPatList(); buildSeqGrid(); drawPR(); notify('New pattern');
});

