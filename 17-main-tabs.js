// ════════════════════════════════════════════════════════
// MAIN TABS
// ════════════════════════════════════════════════════════
document.querySelectorAll('.tbtab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    document.querySelectorAll('.tbtab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('.tc[id^="main-"]').forEach(c=>c.classList.remove('active'));
    tab.classList.add('active');
    const tc=document.getElementById('main-'+tab.dataset.main);
    if(tc) tc.classList.add('active');
    const m=tab.dataset.main;
    if(m==='master') setTimeout(()=>{drawEQ();drawComp();},40);
    if(m==='auto') setTimeout(()=>drawAutoCanvas(),40);
    if(m==='piano'){buildPRKeys();drawPR();}
    if(m==='playlist') buildPlaylist();
    if(m==='mixer') buildMixer();
  });
});
document.querySelectorAll('.ltab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    document.querySelectorAll('.ltab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('#lpanel .tc').forEach(c=>c.classList.remove('active'));
    tab.classList.add('active'); document.getElementById('lt-'+tab.dataset.lt).classList.add('active');
  });
});
document.querySelectorAll('.rtab').forEach(tab=>{
  tab.addEventListener('click',()=>{
    document.querySelectorAll('.rtab').forEach(t=>t.classList.remove('active'));
    document.querySelectorAll('#rpanel .tc').forEach(c=>c.classList.remove('active'));
    tab.classList.add('active'); document.getElementById('rt-'+tab.dataset.rt).classList.add('active');
  });
});

